package com.nextai.watersort.master.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nextai.watersort.master.config.NextAiConfig
import com.nextai.watersort.master.domain.model.GameBoardState
import com.nextai.watersort.master.ui.components.BigBottleScanlineCanvas
import com.nextai.watersort.master.ui.components.TestTubeCanvas
import com.nextai.watersort.master.ui.theme.NextAiPalette

/**
 * Active Gameplay Screen for NextAI Water Sort Master (`com.nextai.watersort.master`).
 * Renders the Top HUD with BFS Optimal Steps (`GetMinSteps`), 2D Scanline `BigBottle`,
 * interactive `TestTubeCanvas` grid, helper boosters (`Undo`, `BFS Hint`, `+1 Tube`,
 * `Colorblind Symbols`), and Official Google AdMob Test Banner strip.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun GameplayScreen(
    state: GameBoardState,
    onTubeTap: (Int) -> Unit,
    onUndo: () -> Unit,
    onBfsHint: () -> Unit,
    onAddExtraTube: () -> Unit,
    onToggleColorblind: () -> Unit,
    onNextLevel: () -> Unit,
    onBackToHub: () -> Unit,
    onRewardedTestAd: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(NextAiPalette.BgPrimary, NextAiPalette.BgSecondary)
                )
            )
            .padding(12.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        // 1. Top HUD Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(NextAiPalette.GlassPanel, RoundedCornerShape(14.dp))
                .border(1.dp, NextAiPalette.GlassBorder, RoundedCornerShape(14.dp))
                .padding(horizontal = 12.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "◀ Hub",
                color = NextAiPalette.SkyHint,
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp,
                modifier = Modifier.clickable { onBackToHub() }
            )
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = "LEVEL ${state.levelNumber} • ${state.mode.title}",
                    color = Color.White,
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp
                )
                val bfsLabel = state.optimalBfsStepsRemaining?.let { "BFS Optimal Steps: $it" }
                    ?: "BFS Solver: Ready"
                Text(
                    text = bfsLabel,
                    color = NextAiPalette.EmeraldSuccess,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold
                )
            }
            Text(
                text = "🪙 ${state.coinsBalance}",
                color = NextAiPalette.GoldCoin,
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp
            )
        }

        Spacer(modifier = Modifier.height(10.dp))

        // 2. Sculpted 2D BigBottle Target Header + Active Hint Banner
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(NextAiPalette.GlassPanel, RoundedCornerShape(14.dp))
                .border(1.dp, NextAiPalette.GlassBorder, RoundedCornerShape(14.dp))
                .padding(10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                BigBottleScanlineCanvas(
                    spec = state.bigBottleSpec,
                    collectedColorIds = state.bigBottleCollectedLayers,
                    mode = state.mode,
                    modifier = Modifier
                        .width(64.dp)
                        .height(82.dp)
                )
                Spacer(modifier = Modifier.width(10.dp))
                Column {
                    Text(
                        text = state.bigBottleSpec.title,
                        color = Color.White,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "Scanline Progress: ${(state.bigBottleFillFraction * 100).toInt()}% (${state.bigBottleCollectedLayers.size}/${state.bigBottleSpec.formalCapacity})",
                        color = Color(0xFFCBD5E1),
                        fontSize = 11.sp
                    )
                    state.activeHintMove?.let { hint ->
                        Text(
                            text = "💡 BFS Hint: Pour Tube #${hint.sourceTubeIndex + 1} ➔ Tube #${hint.targetTubeIndex + 1}",
                            color = NextAiPalette.SkyHint,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }

            Button(
                onClick = onRewardedTestAd,
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0284C7))
            ) {
                Text("+50c Ad", fontSize = 11.sp)
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        // 3. Interactive Test Tubes Grid
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentAlignment = Alignment.Center
        ) {
            FlowRow(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterHorizontally),
                verticalArrangement = Arrangement.spacedBy(18.dp),
                maxItemsInEachRow = 5
            ) {
                state.tubes.forEachIndexed { idx, tube ->
                    val isHintHighlighted = state.activeHintMove?.let {
                        it.sourceTubeIndex == idx || it.targetTubeIndex == idx
                    } == true
                    TestTubeCanvas(
                        tube = tube,
                        isSelected = state.selectedTubeIndex == idx,
                        isHintHighlighted = isHintHighlighted,
                        isColorblindModeEnabled = state.isColorblindModeEnabled,
                        mode = state.mode,
                        onClick = { onTubeTap(idx) }
                    )
                }
            }

            // Victory Overlay Banner
            if (state.isLevelWon) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color(0xEE0F172A), RoundedCornerShape(18.dp))
                        .border(2.dp, NextAiPalette.EmeraldSuccess, RoundedCornerShape(18.dp))
                        .padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = "🎉 LEVEL ${state.levelNumber} COMPLETED!",
                        color = NextAiPalette.EmeraldSuccess,
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "Reward: +${NextAiConfig.REWARD_LEVEL_CLEAR_COINS} Coins & BigBottle Scanline Filled",
                        color = Color.White,
                        fontSize = 13.sp
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Button(
                        onClick = onNextLevel,
                        colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.EmeraldSuccess)
                    ) {
                        Text("NEXT LEVEL ▶", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // 4. Bottom Action Booster Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(NextAiPalette.GlassPanel, RoundedCornerShape(14.dp))
                .border(1.dp, NextAiPalette.GlassBorder, RoundedCornerShape(14.dp))
                .padding(horizontal = 8.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.SpaceEvenly
        ) {
            BoosterChip("↩ Undo (${NextAiConfig.COST_UNDO_COINS}c)", onClick = onUndo)
            BoosterChip("💡 BFS Hint (${NextAiConfig.COST_BFS_HINT_COINS}c)", onClick = onBfsHint)
            BoosterChip("🧪 +1 Tube (${NextAiConfig.COST_EXTRA_TUBE_COINS}c)", onClick = onAddExtraTube)
            BoosterChip(
                label = if (state.isColorblindModeEnabled) "👁 Symbols: ON" else "👁 Symbols: OFF",
                onClick = onToggleColorblind
            )
        }

        Spacer(modifier = Modifier.height(8.dp))

        // 5. Official Google AdMob Test Banner Strip (Hidden if VIP No-Ads Purchased)
        if (!state.isVipNoAds) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFF0F172A), RoundedCornerShape(8.dp))
                    .border(1.dp, Color(0xFF334155), RoundedCornerShape(8.dp))
                    .padding(vertical = 6.dp, horizontal = 10.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "AdMob Official Test Banner • ${NextAiConfig.ADMOB_TEST_BANNER_UNIT_ID}",
                    color = Color(0xFF94A3B8),
                    fontSize = 10.sp
                )
            }
        }
    }
}

@Composable
private fun BoosterChip(label: String, onClick: () -> Unit) {
    Box(
        modifier = Modifier
            .background(Color(0xFF1E293B), RoundedCornerShape(10.dp))
            .border(1.dp, NextAiPalette.GlassBorder, RoundedCornerShape(10.dp))
            .clickable { onClick() }
            .padding(horizontal = 10.dp, vertical = 8.dp)
    ) {
        Text(
            text = label,
            color = Color.White,
            fontSize = 11.sp,
            fontWeight = FontWeight.SemiBold
        )
    }
}
