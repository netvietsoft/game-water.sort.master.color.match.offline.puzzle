package com.nextai.watersort.master.domain.engine

import com.nextai.watersort.master.config.NextAiConfig
import com.nextai.watersort.master.domain.model.BigBottleScanlineSpec
import com.nextai.watersort.master.domain.model.GameBoardState
import com.nextai.watersort.master.domain.model.GameMode
import com.nextai.watersort.master.domain.model.LiquidLayer
import com.nextai.watersort.master.domain.model.NextAiCatalogDefaults
import com.nextai.watersort.master.domain.model.PourMove
import com.nextai.watersort.master.domain.model.TubeObstacle
import com.nextai.watersort.master.domain.model.TubeState
import java.util.ArrayDeque

/**
 * Pure, immutable state machine for NextAI Water Sort Master.
 * Supports all 7 signature game modes, obstacle mechanics (Mystery ?, Ice, Vine, LiftBag,
 * Snake/Fish, Fruit Fizz, Granular Sand), BigBottle scanline collection, and the
 * Breadth-First Search (BFS) Optimal Solver (`findOptimalSolutionBfs` / `getMinSteps`).
 */
object WaterSortEngine {

    const val DEFAULT_MAX_BFS_VISITED = 8000

    /**
     * Checks whether pouring from `sourceTube` into `targetTube` is valid.
     */
    fun canPour(sourceTube: TubeState, targetTube: TubeState): Boolean {
        if (sourceTube.id == targetTube.id) return false
        if (sourceTube.isEmpty || targetTube.isFull) return false
        if (sourceTube.obstacle.isLockedForPourOut) return false
        if (targetTube.obstacle.hasLiftBagCover) return false
        if (sourceTube.isCompletedMonochrome && targetTube.isEmpty) return false

        val sourceTop = sourceTube.topLayer ?: return false
        if (sourceTop.isMysteryHidden || sourceTop.isFrozenIce) return false

        val targetTop = targetTube.topLayer ?: return true
        if (targetTop.isMysteryHidden) return false

        return sourceTop.colorId == targetTop.colorId
    }

    /**
     * Calculates how many contiguous top units will transfer from `sourceTube` to `targetTube`.
     */
    fun calculateTransferUnits(sourceTube: TubeState, targetTube: TubeState): Int {
        if (!canPour(sourceTube, targetTube)) return 0
        val movableUnits = sourceTube.topContiguousCount
        val availableSpace = (targetTube.capacity - targetTube.layers.size).coerceAtLeast(0)
        return minOf(movableUnits, availableSpace)
    }

    /**
     * Executes a pour move between `sourceIndex` and `targetIndex` on `state`,
     * returning an updated immutable `GameBoardState`.
     * Automatically triggers:
     * - Mystery `?` layer reveal on the new top layer of `sourceTube`
     * - Ice block breaking when any tube achieves monochrome completion
     * - Vine / LiftBag / Coiled Snake unlocking when matching color tube completes
     * - BigBottle scanline collection (+4 units into `bigBottleCollectedLayers`)
     */
    fun executePour(
        state: GameBoardState,
        sourceIndex: Int,
        targetIndex: Int,
        recalculateBfs: Boolean = true
    ): GameBoardState {
        if (sourceIndex !in state.tubes.indices || targetIndex !in state.tubes.indices) {
            return state.copy(selectedTubeIndex = null)
        }
        val sourceTube = state.tubes[sourceIndex]
        val targetTube = state.tubes[targetIndex]
        val units = calculateTransferUnits(sourceTube, targetTube)
        if (units <= 0) {
            return state.copy(selectedTubeIndex = null)
        }

        val movingColorId = sourceTube.topLayer!!.colorId
        val transferredLayers = sourceTube.layers.takeLast(units)
        val remainingSourceLayers = sourceTube.layers.dropLast(units).toMutableList()

        // Reveal newly exposed top Mystery '?' layer in source tube
        if (remainingSourceLayers.isNotEmpty()) {
            val exposedIdx = remainingSourceLayers.lastIndex
            val exposedLayer = remainingSourceLayers[exposedIdx]
            if (exposedLayer.isMysteryHidden) {
                remainingSourceLayers[exposedIdx] = exposedLayer.copy(isMysteryHidden = false)
            }
        }

        val updatedTargetLayers = targetTube.layers + transferredLayers
        val updatedTargetTube = targetTube.copy(layers = updatedTargetLayers)
        val completedNewMonochrome = !targetTube.isCompletedMonochrome && updatedTargetTube.isCompletedMonochrome

        val updatedTubes = state.tubes.mapIndexed { idx, tube ->
            var nextTube = when (idx) {
                sourceIndex -> tube.copy(layers = remainingSourceLayers)
                targetIndex -> updatedTargetTube
                else -> tube
            }

            if (completedNewMonochrome) {
                // Break one frozen ice layer per tube when a monochrome column completes
                val lastFrozenIdx = nextTube.layers.indexOfLast { it.isFrozenIce }
                if (lastFrozenIdx >= 0) {
                    val thawed = nextTube.layers.toMutableList()
                    thawed[lastFrozenIdx] = thawed[lastFrozenIdx].copy(isFrozenIce = false)
                    nextTube = nextTube.copy(layers = thawed)
                }

                // Clear vine, lift bag, or coiled snake obstacles matching completed color
                val obs = nextTube.obstacle
                val clearVine = obs.hasVineEntangle &&
                    (obs.vineRequiredColorId == null || obs.vineRequiredColorId == movingColorId)
                val clearSnake = obs.hasCoiledSnake &&
                    (obs.snakeUnlockColorId == null || obs.snakeUnlockColorId == movingColorId)

                if (clearVine || clearSnake || obs.hasLiftBagCover) {
                    nextTube = nextTube.copy(
                        obstacle = obs.copy(
                            hasVineEntangle = if (clearVine) false else obs.hasVineEntangle,
                            hasCoiledSnake = if (clearSnake) false else obs.hasCoiledSnake,
                            hasLiftBagCover = false
                        )
                    )
                }
            }
            nextTube
        }

        val updatedBigBottleLayers = if (completedNewMonochrome) {
            val currentSize = state.bigBottleCollectedLayers.size
            val room = (state.bigBottleSpec.formalCapacity - currentSize).coerceAtLeast(0)
            val addCount = minOf(targetTube.capacity, room)
            state.bigBottleCollectedLayers + List(addCount) { movingColorId }
        } else {
            state.bigBottleCollectedLayers
        }

        val moveRecord = PourMove(
            sourceTubeIndex = sourceIndex,
            targetTubeIndex = targetIndex,
            colorId = movingColorId,
            unitsTransferred = units
        )

        val tempState = state.copy(
            tubes = updatedTubes,
            selectedTubeIndex = null,
            moveHistory = state.moveHistory + moveRecord,
            bigBottleCollectedLayers = updatedBigBottleLayers,
            activeHintMove = null,
            coinsBalance = if ( updatedTubes.all { it.isEmpty || it.isCompletedMonochrome } ) {
                state.coinsBalance + NextAiConfig.REWARD_LEVEL_CLEAR_COINS
            } else {
                state.coinsBalance
            }
        )

        return if (recalculateBfs) {
            val bfsSolution = findOptimalSolutionBfs(tempState.tubes)
            tempState.copy(optimalBfsStepsRemaining = bfsSolution?.size)
        } else {
            tempState
        }
    }

    /**
     * Handles a tap on `tubeIndex`: selects tube if none selected, deselects if same,
     * or attempts to pour from `selectedTubeIndex` to `tubeIndex`.
     */
    fun onTubeTapped(state: GameBoardState, tubeIndex: Int): GameBoardState {
        val currentSelected = state.selectedTubeIndex
        if (currentSelected == null) {
            val tapped = state.tubes.getOrNull(tubeIndex) ?: return state
            if (tapped.isEmpty || tapped.obstacle.isLockedForPourOut) return state
            return state.copy(selectedTubeIndex = tubeIndex, activeHintMove = null)
        }
        if (currentSelected == tubeIndex) {
            return state.copy(selectedTubeIndex = null)
        }
        val source = state.tubes[currentSelected]
        val target = state.tubes[tubeIndex]
        return if (canPour(source, target)) {
            executePour(state, currentSelected, tubeIndex)
        } else {
            if (!target.isEmpty && !target.obstacle.isLockedForPourOut) {
                state.copy(selectedTubeIndex = tubeIndex, activeHintMove = null)
            } else {
                state.copy(selectedTubeIndex = null)
            }
        }
    }

    /**
     * Reverts the most recent pour move if available and player has enough coins.
     */
    fun undoLastMove(state: GameBoardState): GameBoardState {
        val lastMove = state.moveHistory.lastOrNull() ?: return state
        if (state.coinsBalance < NextAiConfig.COST_UNDO_COINS) return state

        val sourceTube = state.tubes[lastMove.sourceTubeIndex]
        val targetTube = state.tubes[lastMove.targetTubeIndex]
        if (targetTube.layers.size < lastMove.unitsTransferred) return state

        val restoredLayers = targetTube.layers.takeLast(lastMove.unitsTransferred)
        val updatedTarget = targetTube.copy(
            layers = targetTube.layers.dropLast(lastMove.unitsTransferred)
        )
        val updatedSource = sourceTube.copy(
            layers = sourceTube.layers + restoredLayers
        )

        val updatedTubes = state.tubes.mapIndexed { idx, tube ->
            when (idx) {
                lastMove.sourceTubeIndex -> updatedSource
                lastMove.targetTubeIndex -> updatedTarget
                else -> tube
            }
        }

        val bfsSteps = getMinSteps(updatedTubes)
        return state.copy(
            tubes = updatedTubes,
            selectedTubeIndex = null,
            moveHistory = state.moveHistory.dropLast(1),
            optimalBfsStepsRemaining = bfsSteps,
            activeHintMove = null,
            coinsBalance = state.coinsBalance - NextAiConfig.COST_UNDO_COINS
        )
    }

    /**
     * Adds an extra helper empty tube (`+1 Tube`) in exchange for `600` coins.
     */
    fun addExtraTube(state: GameBoardState): GameBoardState {
        if (state.coinsBalance < NextAiConfig.COST_EXTRA_TUBE_COINS) return state
        if (state.tubes.size >= 14) return state

        val newTube = TubeState(
            id = state.tubes.size,
            capacity = 4,
            layers = emptyList()
        )
        val updatedTubes = state.tubes + newTube
        val bfsSteps = getMinSteps(updatedTubes)
        return state.copy(
            tubes = updatedTubes,
            selectedTubeIndex = null,
            optimalBfsStepsRemaining = bfsSteps,
            activeHintMove = null,
            coinsBalance = state.coinsBalance - NextAiConfig.COST_EXTRA_TUBE_COINS
        )
    }

    /**
     * Computes and highlights the next optimal move using the BFS solver (`GetMinSteps`).
     */
    fun requestBfsHint(state: GameBoardState): GameBoardState {
        if (state.coinsBalance < NextAiConfig.COST_BFS_HINT_COINS) return state
        val solution = findOptimalSolutionBfs(state.tubes) ?: return state
        val firstMove = solution.firstOrNull() ?: return state
        return state.copy(
            selectedTubeIndex = firstMove.sourceTubeIndex,
            activeHintMove = firstMove,
            optimalBfsStepsRemaining = solution.size,
            coinsBalance = state.coinsBalance - NextAiConfig.COST_BFS_HINT_COINS
        )
    }

    /**
     * Returns the minimum number of moves (`GetMinSteps`) required to solve `tubes`,
     * or `null` if no solution is found within `maxVisited` states.
     */
    fun getMinSteps(tubes: List<TubeState>, maxVisited: Int = DEFAULT_MAX_BFS_VISITED): Int? {
        return findOptimalSolutionBfs(tubes, maxVisited)?.size
    }

    /**
     * Breadth-First Search (BFS) Optimal Solver (`findOptimalSolutionBfs`).
     * Finds the shortest sequence of valid `PourMove`s from the current `tubes` state
     * to a win state (`all { isEmpty || isCompletedMonochrome }`).
     */
    fun findOptimalSolutionBfs(
        initialTubes: List<TubeState>,
        maxVisited: Int = DEFAULT_MAX_BFS_VISITED
    ): List<PourMove>? {
        // Normalize revealed view for BFS state search
        val normalizedStart = initialTubes.map { tube ->
            tube.copy(
                layers = tube.layers.map { it.copy(isMysteryHidden = false, isFrozenIce = false) },
                obstacle = TubeObstacle()
            )
        }
        if (isSolved(normalizedStart)) return emptyList()

        data class BfsNode(
            val tubes: List<TubeState>,
            val moves: List<PourMove>
        )

        val queue = ArrayDeque<BfsNode>()
        val visited = HashSet<String>()

        queue.add(BfsNode(normalizedStart, emptyList()))
        visited.add(canonicalHash(normalizedStart))

        while (queue.isNotEmpty() && visited.size < maxVisited) {
            val current = queue.removeFirst()
            val tubes = current.tubes

            // Track whether we already tried pouring into an empty tube from a given source
            for (srcIdx in tubes.indices) {
                val src = tubes[srcIdx]
                if (src.isEmpty || src.isCompletedMonochrome) continue

                var pouredToEmptyAlready = false
                for (dstIdx in tubes.indices) {
                    if (srcIdx == dstIdx) continue
                    val dst = tubes[dstIdx]
                    if (dst.isEmpty) {
                        if (pouredToEmptyAlready) continue
                        // Avoid pointless move of a uniform partial column into another empty tube
                        if (src.layers.all { it.colorId == src.topLayer!!.colorId }) continue
                    }

                    if (!canPour(src, dst)) continue
                    val units = calculateTransferUnits(src, dst)
                    if (units <= 0) continue

                    // Prefer pouring full contiguous block when pouring into non-empty tube
                    if (!dst.isEmpty && units < src.topContiguousCount && dst.layers.size + units < dst.capacity) {
                        continue
                    }

                    if (dst.isEmpty) {
                        pouredToEmptyAlready = true
                    }

                    val nextTubes = applyFastPour(tubes, srcIdx, dstIdx, units)
                    val move = PourMove(
                        sourceTubeIndex = srcIdx,
                        targetTubeIndex = dstIdx,
                        colorId = src.topLayer!!.colorId,
                        unitsTransferred = units
                    )
                    val nextMoves = current.moves + move

                    if (isSolved(nextTubes)) {
                        return nextMoves
                    }

                    val hash = canonicalHash(nextTubes)
                    if (visited.add(hash)) {
                        queue.add(BfsNode(nextTubes, nextMoves))
                    }
                }
            }
        }
        return null
    }

    private fun isSolved(tubes: List<TubeState>): Boolean {
        return tubes.all { it.isEmpty || it.isCompletedMonochrome }
    }

    private fun applyFastPour(
        tubes: List<TubeState>,
        srcIdx: Int,
        dstIdx: Int,
        units: Int
    ): List<TubeState> {
        val src = tubes[srcIdx]
        val dst = tubes[dstIdx]
        val moving = src.layers.takeLast(units)
        val nextSrc = src.copy(layers = src.layers.dropLast(units))
        val nextDst = dst.copy(layers = dst.layers + moving)
        return tubes.mapIndexed { idx, t ->
            when (idx) {
                srcIdx -> nextSrc
                dstIdx -> nextDst
                else -> t
            }
        }
    }

    /**
     * Generates a canonical order-independent hash of tube contents so symmetric permutations
     * of empty or identical tubes collapse into a single BFS state.
     */
    fun canonicalHash(tubes: List<TubeState>): String {
        return tubes
            .map { tube ->
                tube.layers.joinToString(",") { "${it.colorId}" }
            }
            .sorted()
            .joinToString("|")
    }

    /**
     * Creates a deterministic, solvable initial board state for any of the 7 signature game modes.
     */
    fun createInitialBoardState(
        levelNumber: Int = 1,
        mode: GameMode = GameMode.MAIN_LEVEL_REDUCED,
        isColorblindEnabled: Boolean = true,
        coinsBalance: Int = NextAiConfig.INITIAL_PLAYER_COINS,
        isVipNoAds: Boolean = false
    ): GameBoardState {
        val colorCount = (4 + (levelNumber % 4)).coerceIn(4, 7)
        val emptyTubeCount = 2
        val activeColorIds = (1..colorCount).toList()

        // Start from solved tubes and apply deterministic reverse shuffles so every board is 100% solvable
        val rawColumns = activeColorIds.map { cId -> MutableList(4) { cId } }.toMutableList()
        val seed = levelNumber * 97 + mode.ordinal * 31
        for (step in 0 until (colorCount * 3)) {
            val a = (seed + step * 5) % colorCount
            val b = (seed + step * 11 + 1) % colorCount
            if (a != b) {
                val rowIdx = step % 3 // Swap lower/middle/upper units across columns
                val tmp = rawColumns[a][rowIdx]
                rawColumns[a][rowIdx] = rawColumns[b][(rowIdx + 1) % 4]
                rawColumns[b][(rowIdx + 1) % 4] = tmp
            }
        }

        val filledTubes = rawColumns.mapIndexed { tubeIdx, colorIds ->
            val layers = colorIds.mapIndexed { layerIdx, cId ->
                val isBottomOrMiddle = layerIdx < 2
                LiquidLayer(
                    colorId = cId,
                    isMysteryHidden = mode == GameMode.VINE_ICE_LIFT_BAG && isBottomOrMiddle && (tubeIdx % 2 == 0),
                    isFrozenIce = mode == GameMode.VINE_ICE_LIFT_BAG && layerIdx == 1 && (tubeIdx % 3 == 1),
                    fruitId = if (mode == GameMode.FRUIT_BOTTLE_FIZZ) ((cId % 3) + 1) else null
                )
            }
            val obstacle = when (mode) {
                GameMode.VINE_ICE_LIFT_BAG -> TubeObstacle(
                    hasVineEntangle = tubeIdx == colorCount - 1,
                    vineRequiredColorId = activeColorIds.first(),
                    hasLiftBagCover = false
                )
                GameMode.SNAKE_FISH_CONTAINER -> TubeObstacle(
                    hasCoiledSnake = tubeIdx == colorCount - 1,
                    snakeUnlockColorId = activeColorIds.first(),
                    hasSwimmingFish = tubeIdx % 2 == 0
                )
                else -> TubeObstacle()
            }
            TubeState(
                id = tubeIdx,
                capacity = 4,
                layers = layers,
                obstacle = obstacle
            )
        }

        val emptyTubes = (0 until emptyTubeCount).map { offset ->
            TubeState(
                id = filledTubes.size + offset,
                capacity = 4,
                layers = emptyList()
            )
        }

        val allTubes = filledTubes + emptyTubes
        val bigBottleSpec: BigBottleScanlineSpec = NextAiCatalogDefaults.DEFAULT_BIG_BOTTLES[
            (levelNumber - 1).coerceAtLeast(0) % NextAiCatalogDefaults.DEFAULT_BIG_BOTTLES.size
        ]
        val preCollected = List((levelNumber * 4) % 24) { idx -> (idx % colorCount) + 1 }
        val bfsSteps = getMinSteps(allTubes)

        return GameBoardState(
            levelNumber = levelNumber,
            mode = mode,
            tubes = allTubes,
            selectedTubeIndex = null,
            moveHistory = emptyList(),
            bigBottleSpec = bigBottleSpec,
            bigBottleCollectedLayers = preCollected,
            isColorblindModeEnabled = isColorblindEnabled,
            optimalBfsStepsRemaining = bfsSteps,
            activeHintMove = null,
            coinsBalance = coinsBalance,
            isVipNoAds = isVipNoAds,
            currentStreakDays = 7
        )
    }
}
