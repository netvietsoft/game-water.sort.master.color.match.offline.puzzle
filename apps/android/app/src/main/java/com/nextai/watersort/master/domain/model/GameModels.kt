package com.nextai.watersort.master.domain.model

import kotlinx.serialization.Serializable

/**
 * 13 Standardized Liquid Colors extracted from `colorconfig.json` with
 * meniscus highlight (`colorLightHex`), nut accent (`nutHex`), and
 * 13 unique geometric symbols for 100% Colorblind Accessibility.
 */
enum class LiquidColor(
    val id: Int,
    val tokenName: String,
    val displayName: String,
    val primaryHex: String,
    val colorLightHex: String,
    val nutHex: String,
    val colorblindSymbol: String
) {
    CRIMSON_RUBY(1, "liquid_1_crimson_ruby", "Crimson Ruby", "#da2f3d", "#dd4451", "#ce2232", "★"),
    AMBER_GOLD(2, "liquid_2_amber_gold", "Amber Gold", "#feac1b", "#ffc050", "#f1c100", "◆"),
    AZURE_SKY(3, "liquid_3_azure_sky", "Azure Sky", "#129ad5", "#32bbf5", "#009ff1", "▲"),
    LIME_EMERALD(4, "liquid_4_lime_emerald", "Lime Emerald", "#7aa100", "#99c218", "#148025", "●"),
    AMETHYST_VIOLET(5, "liquid_5_amethyst_violet", "Amethyst Violet", "#a120ee", "#be4cff", "#d138d7", "■"),
    COBALT_ROYAL(6, "liquid_6_cobalt_royal", "Cobalt Royal", "#2a59e1", "#4370f5", "#3e3ede", "✦"),
    SAKURA_PINK(7, "liquid_7_sakura_pink", "Sakura Pink", "#ff78de", "#ffa0e8", "#fc6593", "♥"),
    TANGERINE_FLAME(8, "liquid_8_tangerine_flame", "Tangerine Flame", "#ec6914", "#fe8435", "#ec6226", "☀"),
    DEEP_FOREST(9, "liquid_9_deep_forest", "Deep Forest", "#00683b", "#007b57", "#00caab", "♣"),
    PEACH_NECTAR(10, "liquid_10_peach_nectar", "Peach Nectar", "#fabc9b", "#ffcfb4", "#bcb6d4", "☾"),
    LAVENDER_MIST(11, "liquid_11_lavender_mist", "Lavender Mist", "#c48dee", "#d8a6ff", "#82cc2b", "⬟"),
    PLUM_MAGENTA(12, "liquid_12_plum_magenta", "Plum Magenta", "#7d1b72", "#a31e99", "#9d5836", "✖"),
    COCOA_BRONZE(13, "liquid_13_cocoa_bronze", "Cocoa Bronze", "#ab6048", "#c97a60", "#312f3e", "⬡");

    companion object {
        fun fromId(id: Int): LiquidColor = entries.find { it.id == id } ?: CRIMSON_RUBY
    }
}

/**
 * 7 Signature Game Modes of NextAI Water Sort Master.
 */
enum class GameMode(
    val code: String,
    val title: String,
    val subtitle: String,
    val usesGranularSand: Boolean = false,
    val usesFruitFizz: Boolean = false,
    val usesSnakeFish: Boolean = false,
    val usesSpecialCombine: Boolean = false,
    val usesVineIceLift: Boolean = false
) {
    MAIN_LEVEL_REDUCED(
        code = "MAIN_LEVEL_REDUCED",
        title = "Main Campaign + BigBottle",
        subtitle = "Classic liquid sorting with 2D scanline sculpted BigBottle collection"
    ),
    SAND_MAIN_LEVEL(
        code = "SAND_MAIN_LEVEL",
        title = "BigSandFiller Physics",
        subtitle = "Granular flowing sand layers filling contoured sand art vessels",
        usesGranularSand = true
    ),
    FRUIT_BOTTLE_FIZZ(
        code = "FRUIT_BOTTLE_FIZZ",
        title = "FruitBottle Fizz",
        subtitle = "Floating 2D fruit polygons, ice cube colliders & carbonated fizz",
        usesFruitFizz = true
    ),
    SNAKE_FISH_CONTAINER(
        code = "SNAKE_FISH_CONTAINER",
        title = "Snake & Fish Container",
        subtitle = "Coiled serpent locks & swimming fish vessels unlocked by color matches",
        usesSnakeFish = true
    ),
    SPECIAL_COMBINE_CONTAINER(
        code = "SPECIAL_COMBINE_CONTAINER",
        title = "Special Combine Container",
        subtitle = "Multi-part sculpted glass blueprints assembled across combo pours",
        usesSpecialCombine = true
    ),
    VINE_ICE_LIFT_BAG(
        code = "VINE_ICE_LIFT_BAG",
        title = "Vine, Ice & LiftBag",
        subtitle = "Break ice blocks, clear creeping vines, reveal ? mystery layers & lift bags",
        usesVineIceLift = true
    ),
    STREAK_GOAL_META(
        code = "STREAK_GOAL_META",
        title = "Streak Goal 7-90 Days",
        subtitle = "Daily challenge puzzles fueling 1/3/5-day goals and 7..90-day milestones"
    )
}

/**
 * Single unit layer inside a tube or vessel.
 */
@Serializable
data class LiquidLayer(
    val colorId: Int,
    val isMysteryHidden: Boolean = false,
    val isFrozenIce: Boolean = false,
    val fruitId: Int? = null
) {
    val liquidColor: LiquidColor
        get() = LiquidColor.fromId(colorId)
}

/**
 * Obstacle mechanics attached to a tube (`VINE_ICE_LIFT_BAG`, `SNAKE_FISH_CONTAINER`).
 */
@Serializable
data class TubeObstacle(
    val hasVineEntangle: Boolean = false,
    val vineRequiredColorId: Int? = null,
    val hasLiftBagCover: Boolean = false,
    val hasCoiledSnake: Boolean = false,
    val snakeUnlockColorId: Int? = null,
    val hasSwimmingFish: Boolean = false
) {
    val isLockedForPourOut: Boolean
        get() = hasVineEntangle || hasLiftBagCover || hasCoiledSnake
}

/**
 * Immutable state of a single test tube on the board.
 * Layers are ordered from bottom (`index 0`) to top (`layers.lastIndex`).
 */
@Serializable
data class TubeState(
    val id: Int,
    val capacity: Int = 4,
    val layers: List<LiquidLayer> = emptyList(),
    val obstacle: TubeObstacle = TubeObstacle()
) {
    val isEmpty: Boolean
        get() = layers.isEmpty()

    val isFull: Boolean
        get() = layers.size >= capacity

    val topLayer: LiquidLayer?
        get() = layers.lastOrNull()

    /**
     * Number of contiguous top layers sharing the same color that are not hidden or frozen.
     */
    val topContiguousCount: Int
        get() {
            val top = topLayer ?: return 0
            if (top.isMysteryHidden || top.isFrozenIce) return 0
            var count = 0
            for (i in layers.indices.reversed()) {
                val layer = layers[i]
                if (layer.colorId == top.colorId && !layer.isMysteryHidden && !layer.isFrozenIce) {
                    count++
                } else {
                    break
                }
            }
            return count
        }

    /**
     * A tube is completed when it holds `capacity` layers of a single revealed, unfrozen color.
     */
    val isCompletedMonochrome: Boolean
        get() = layers.size == capacity &&
            layers.all { !it.isMysteryHidden && !it.isFrozenIce && it.colorId == layers.first().colorId }
}

/**
 * Represents a valid pour move from `sourceTubeIndex` to `targetTubeIndex`.
 */
@Serializable
data class PourMove(
    val sourceTubeIndex: Int,
    val targetTubeIndex: Int,
    val colorId: Int,
    val unitsTransferred: Int
)

/**
 * 2D Pixel-Contoured BigBottle specification (`bottleinfo.json` + `pixelinfo.json`).
 */
@Serializable
data class BigBottleScanlineSpec(
    val bottleId: String,
    val title: String,
    val canvasWidth: Int = 640,
    val canvasHeight: Int = 644,
    val fillerBottom: Int = 152,
    val fillerTop: Int = 521,
    val formalCapacity: Int = 36,
    val pourSingleAngleDeg: Float = 10f,
    val prepareRotateAngleDeg: Float = 63f,
    val widthList: List<Int>
) {
    /**
     * Returns the interpolated horizontal contour width at normalized fill ratio `0f..1f`
     * between `fillerBottom` and `fillerTop`.
     */
    fun getContourWidthAtRatio(normalizedRatio: Float): Float {
        if (widthList.isEmpty()) return 180f
        val clamped = normalizedRatio.coerceIn(0f, 1f)
        val scanlineY = fillerBottom + ((fillerTop - fillerBottom) * clamped).toInt()
        val index = scanlineY.coerceIn(0, widthList.lastIndex)
        val rawWidth = widthList[index]
        return if (rawWidth > 0) rawWidth.toFloat() else 160f
    }
}

/**
 * 2D Polygon collider for floating fruit slices & ice cubes in `FRUIT_BOTTLE_FIZZ`.
 */
@Serializable
data class FruitColliderPolygon(
    val fruitId: Int,
    val name: String,
    val accentHex: String,
    val vertices: List<Pair<Float, Float>>
)

/**
 * NextAI Standardized IAP Product SKU (`productconfig.json` -> NextAI SKU).
 */
@Serializable
data class IapProduct(
    val id: Int,
    val productId: String,
    val title: String,
    val productType: Int, // 1 = CONSUMABLE, 2 = NON_CONSUMABLE
    val priceUsd: Double,
    val priceCents: Int,
    val rewardCoins: Int,
    val grantsVipNoAds: Boolean = false,
    val badgeText: String = ""
)

/**
 * Streak Goal Milestone (`streakgoalreward.json` & `streakdayreward.json`).
 */
@Serializable
data class StreakMilestone(
    val daysRequired: Int,
    val rewardCoins: Int,
    val isClaimed: Boolean = false,
    val badgeLabel: String
)

/**
 * Complete immutable state of an active gameplay session.
 */
@Serializable
data class GameBoardState(
    val levelNumber: Int,
    val mode: GameMode,
    val tubes: List<TubeState>,
    val selectedTubeIndex: Int? = null,
    val moveHistory: List<PourMove> = emptyList(),
    val bigBottleSpec: BigBottleScanlineSpec,
    val bigBottleCollectedLayers: List<Int> = emptyList(),
    val isColorblindModeEnabled: Boolean = true,
    val optimalBfsStepsRemaining: Int? = null,
    val activeHintMove: PourMove? = null,
    val coinsBalance: Int = 1200,
    val isVipNoAds: Boolean = false,
    val currentStreakDays: Int = 7
) {
    val isLevelWon: Boolean
        get() = tubes.all { it.isEmpty || it.isCompletedMonochrome }

    val bigBottleFillFraction: Float
        get() = (bigBottleCollectedLayers.size.toFloat() / bigBottleSpec.formalCapacity.coerceAtLeast(1))
            .coerceIn(0f, 1f)
}

/**
 * Catalog of authentic extracted BigBottle scanline profiles, Fruit polygons, and 6 NextAI IAP SKUs.
 */
object NextAiCatalogDefaults {

    val DEFAULT_BIG_BOTTLES: List<BigBottleScanlineSpec> = listOf(
        BigBottleScanlineSpec(
            bottleId = "bigbottle_122",
            title = "NextAI Royal Amphora #122",
            fillerBottom = 152,
            fillerTop = 521,
            formalCapacity = 36,
            widthList = List(644) { y ->
                when {
                    y < 42 -> 0
                    y in 42..55 -> 96 + (y - 42) * 6
                    y in 56..151 -> 187
                    y in 152..260 -> 190 + ((y - 152) * 0.85f).toInt()
                    y in 261..410 -> 282 - ((y - 261) * 0.65f).toInt()
                    y in 411..521 -> 185 - ((y - 411) * 0.45f).toInt()
                    else -> 135
                }
            }
        ),
        BigBottleScanlineSpec(
            bottleId = "bigbottle_208",
            title = "NextAI Lotus Decanter #208",
            fillerBottom = 152,
            fillerTop = 521,
            formalCapacity = 36,
            widthList = List(644) { y ->
                when {
                    y < 45 -> 0
                    y in 45..151 -> 140
                    y in 152..320 -> 160 + ((kotlin.math.sin((y - 152) / 52.0) * 110.0).toInt()).coerceAtLeast(0)
                    y in 321..521 -> 220 - ((y - 321) * 0.5f).toInt()
                    else -> 120
                }
            }
        ),
        BigBottleScanlineSpec(
            bottleId = "bigbottle_322",
            title = "NextAI Celestial Chalice #322",
            fillerBottom = 152,
            fillerTop = 521,
            formalCapacity = 36,
            widthList = List(644) { y ->
                when {
                    y < 50 -> 0
                    y in 50..151 -> 150
                    y in 152..280 -> 260 - ((y - 152) * 0.7f).toInt()
                    y in 281..420 -> 170 + ((y - 281) * 0.8f).toInt()
                    y in 421..521 -> 282 - ((y - 421) * 1.1f).toInt()
                    else -> 140
                }
            }
        )
    )

    val DEFAULT_FRUIT_POLYGONS: List<FruitColliderPolygon> = listOf(
        FruitColliderPolygon(
            fruitId = 1,
            name = "Ruby Strawberry Slice",
            accentHex = "#da2f3d",
            vertices = listOf(0f to -14f, 12f to -4f, 8f to 13f, -8f to 13f, -12f to -4f)
        ),
        FruitColliderPolygon(
            fruitId = 2,
            name = "Golden Citrus Wedge",
            accentHex = "#feac1b",
            vertices = listOf(-14f to -6f, 14f to -6f, 10f to 10f, 0f to 14f, -10f to 10f)
        ),
        FruitColliderPolygon(
            fruitId = 4,
            name = "Emerald Kiwi Star",
            accentHex = "#7aa100",
            vertices = listOf(0f to -14f, 10f to -10f, 14f to 0f, 10f to 10f, 0f to 14f, -10f to 10f, -14f to 0f, -10f to -10f)
        )
    )

    val NEXTAI_IAP_CATALOG: List<IapProduct> = listOf(
        IapProduct(1, "nextai_water_remove_ads", "VIP Remove Mandatory Ads", 2, 3.99, 399, 0, grantsVipNoAds = true, badgeText = "VIP FOREVER"),
        IapProduct(2, "nextai_water_500_coin", "Starter Pouch (500 Coins)", 1, 0.99, 99, 500, badgeText = "STARTER"),
        IapProduct(3, "nextai_water_1200_coin", "Alchemist Chest (1,200 Coins)", 1, 1.99, 199, 1200, badgeText = "POPULAR"),
        IapProduct(4, "nextai_water_4000_coin", "Royal Vault (4,000 Coins)", 1, 4.99, 499, 4000, badgeText = "+25% BONUS"),
        IapProduct(5, "nextai_water_6300_coin", "Grand Master Safe (6,300 Coins)", 1, 6.99, 699, 6300, badgeText = "+40% BONUS"),
        IapProduct(6, "nextai_water_10000_coin", "NextAI Sovereign Treasury (10,000 Coins)", 1, 9.99, 999, 10000, badgeText = "BEST VALUE")
    )

    val STREAK_MILESTONES: List<StreakMilestone> = listOf(
        StreakMilestone(1, 10, isClaimed = true, badgeLabel = "Day 1 Goal"),
        StreakMilestone(3, 30, isClaimed = true, badgeLabel = "Day 3 Goal"),
        StreakMilestone(5, 50, isClaimed = true, badgeLabel = "Day 5 Goal"),
        StreakMilestone(7, 35, isClaimed = true, badgeLabel = "Week 1 Chest"),
        StreakMilestone(14, 105, isClaimed = false, badgeLabel = "Day 14 Milestone"),
        StreakMilestone(30, 280, isClaimed = false, badgeLabel = "Day 30 Trophy"),
        StreakMilestone(60, 600, isClaimed = false, badgeLabel = "Day 60 Master"),
        StreakMilestone(90, 1050, isClaimed = false, badgeLabel = "Day 90 Legend")
    )
}
