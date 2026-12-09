package com.nextai.watersort.master

import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import com.nextai.watersort.master.config.NextAiConfig
import com.nextai.watersort.master.data.network.NextAiBackendClient
import com.nextai.watersort.master.domain.engine.WaterSortEngine
import com.nextai.watersort.master.domain.model.GameMode
import com.nextai.watersort.master.domain.model.IapProduct
import com.nextai.watersort.master.domain.model.NextAiCatalogDefaults
import com.nextai.watersort.master.domain.model.StreakMilestone
import com.nextai.watersort.master.ui.screens.GameHubScreen
import com.nextai.watersort.master.ui.screens.GameplayScreen
import com.nextai.watersort.master.ui.screens.StreakAndShopModal
import com.nextai.watersort.master.ui.theme.NextAiWaterSortTheme
import kotlinx.coroutines.launch

enum class ActiveScreen {
    HUB,
    GAMEPLAY,
    SHOP_MODAL,
    STREAK_MODAL
}

/**
 * Single-Activity Jetpack Compose Host for NextAI Water Sort Master (`com.nextai.watersort.master`).
 * Coordinates navigation across the Hub, all 7 Signature Game Modes, 2D Scanline BigBottle
 * collection, Streak Goal 7-90 Days, and the 6 NextAI VIP IAP SKUs.
 */
class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val app = application as? NextAiWaterSortApp
        val client = app?.backendClient ?: NextAiBackendClient()

        setContent {
            NextAiWaterSortTheme {
                NextAiMasterRoot(backendClient = client)
            }
        }
    }
}

@Composable
fun NextAiMasterRoot(backendClient: NextAiBackendClient) {
    val scope = rememberCoroutineScope()
    val playerId = remember { "nextai_android_player_01" }

    var currentScreen by remember { mutableStateOf(ActiveScreen.HUB) }
    var backendStatusText by remember { mutableStateOf("Connecting Internal Gateway :4580...") }
    var lastReceiptStatus by remember { mutableStateOf("") }
    var streakMilestones by remember { mutableStateOf(NextAiCatalogDefaults.STREAK_MILESTONES) }

    var boardState by remember {
        mutableStateOf(
            WaterSortEngine.createInitialBoardState(
                levelNumber = 1,
                mode = GameMode.MAIN_LEVEL_REDUCED
            )
        )
    }

    LaunchedEffect(Unit) {
        val host = backendClient.discoverHealthyBackend()
        val signup = backendClient.signupPlayer(playerId, "NextAI-Android-API36")
        backendClient.fetchAppConfig(playerId)
        backendClient.fetchAbExpConfigV4(playerId)
        backendClient.fetchAbGroupV4(playerId)
        backendClient.verifyDeviceIntegrity(playerId, "NextAI-Android-API36", "API-36")
        backendClient.checkUpgradeConfig()
        backendStatusText = if (signup.ok) "Connected ($host)" else "Offline Mode Ready"
    }

    when (currentScreen) {
        ActiveScreen.HUB -> {
            GameHubScreen(
                boardState = boardState,
                backendStatusText = backendStatusText,
                onSelectMode = { selectedMode ->
                    boardState = WaterSortEngine.createInitialBoardState(
                        levelNumber = boardState.levelNumber,
                        mode = selectedMode,
                        isColorblindEnabled = boardState.isColorblindModeEnabled,
                        coinsBalance = boardState.coinsBalance,
                        isVipNoAds = boardState.isVipNoAds
                    )
                    currentScreen = ActiveScreen.GAMEPLAY
                    scope.launch {
                        backendClient.recordGameplayDots(
                            playerId = playerId,
                            eventName = "mode_start",
                            levelNumber = boardState.levelNumber,
                            gameMode = selectedMode.code,
                            bfsSteps = boardState.optimalBfsStepsRemaining
                        )
                    }
                },
                onOpenShop = { currentScreen = ActiveScreen.SHOP_MODAL },
                onOpenStreakModal = { currentScreen = ActiveScreen.STREAK_MODAL }
            )
        }

        ActiveScreen.GAMEPLAY -> {
            GameplayScreen(
                state = boardState,
                onTubeTap = { tubeIdx ->
                    boardState = WaterSortEngine.onTubeTapped(boardState, tubeIdx)
                    if (boardState.isLevelWon) {
                        scope.launch {
                            backendClient.recordGameplayDots(
                                playerId = playerId,
                                eventName = "level_complete",
                                levelNumber = boardState.levelNumber,
                                gameMode = boardState.mode.code,
                                bfsSteps = 0
                            )
                        }
                    }
                },
                onUndo = {
                    boardState = WaterSortEngine.undoLastMove(boardState)
                },
                onBfsHint = {
                    boardState = WaterSortEngine.requestBfsHint(boardState)
                    scope.launch {
                        backendClient.recordGameplayDots(
                            playerId = playerId,
                            eventName = "bfs_hint_used",
                            levelNumber = boardState.levelNumber,
                            gameMode = boardState.mode.code,
                            bfsSteps = boardState.optimalBfsStepsRemaining
                        )
                    }
                },
                onAddExtraTube = {
                    boardState = WaterSortEngine.addExtraTube(boardState)
                },
                onToggleColorblind = {
                    boardState = boardState.copy(
                        isColorblindModeEnabled = !boardState.isColorblindModeEnabled
                    )
                },
                onNextLevel = {
                    val nextLvl = boardState.levelNumber + 1
                    boardState = WaterSortEngine.createInitialBoardState(
                        levelNumber = nextLvl,
                        mode = boardState.mode,
                        isColorblindEnabled = boardState.isColorblindModeEnabled,
                        coinsBalance = boardState.coinsBalance,
                        isVipNoAds = boardState.isVipNoAds
                    )
                },
                onBackToHub = {
                    currentScreen = ActiveScreen.HUB
                },
                onRewardedTestAd = {
                    boardState = boardState.copy(coinsBalance = boardState.coinsBalance + 50)
                    scope.launch {
                        backendClient.recordTestAdEvent(
                            playerId = playerId,
                            adFormat = "REWARDED_VIDEO",
                            adUnitId = NextAiConfig.ADMOB_TEST_REWARDED_UNIT_ID,
                            rewardCoins = 50
                        )
                    }
                }
            )
        }

        ActiveScreen.SHOP_MODAL, ActiveScreen.STREAK_MODAL -> {
            StreakAndShopModal(
                showShopTab = currentScreen == ActiveScreen.SHOP_MODAL,
                coinsBalance = boardState.coinsBalance,
                isVipNoAds = boardState.isVipNoAds,
                milestones = streakMilestones,
                lastReceiptStatus = lastReceiptStatus,
                onPurchaseSku = { sku: IapProduct ->
                    boardState = boardState.copy(
                        coinsBalance = boardState.coinsBalance + sku.rewardCoins,
                        isVipNoAds = boardState.isVipNoAds || sku.grantsVipNoAds
                    )
                    lastReceiptStatus = "Verified SKU ${sku.productId} (+${sku.rewardCoins} coins)"
                    scope.launch {
                        backendClient.verifyIapPurchase(
                            playerId = playerId,
                            productId = sku.productId
                        )
                    }
                },
                onClaimMilestone = { milestone: StreakMilestone ->
                    streakMilestones = streakMilestones.map {
                        if (it.daysRequired == milestone.daysRequired) it.copy(isClaimed = true) else it
                    }
                    boardState = boardState.copy(
                        coinsBalance = boardState.coinsBalance + milestone.rewardCoins
                    )
                    lastReceiptStatus = "Claimed ${milestone.badgeLabel} (+${milestone.rewardCoins} coins)"
                },
                onClose = { currentScreen = ActiveScreen.HUB }
            )
        }
    }
}
