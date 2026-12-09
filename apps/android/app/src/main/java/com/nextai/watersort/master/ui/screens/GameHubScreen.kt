package com.nextai.watersort.master.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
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
import com.nextai.watersort.master.domain.model.GameMode
import com.nextai.watersort.master.ui.components.BigBottleScanlineCanvas
import com.nextai.watersort.master.ui.theme.NextAiPalette

/**
 * Main Hub screen for NextAI Water Sort Master (`com.nextai.watersort.master`).
 * Displays the 7 Signature Game Modes, live BigBottle scanline preview,
 * NextAI Enterprise Telemetry status, Streak Goal access, and VIP IAP Shop.
 */
@Composable
fun GameHubScreen(
    boardState: GameBoardState,
    backendStatusText: String,
    onSelectMode: (GameMode) -> Unit,
    onOpenShop: () -> Unit,
    onOpenStreakModal: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(NextAiPalette.BgPrimary, NextAiPalette.BgSecondary)
                )
            )
            .padding(16.dp)
    ) {
        // Top NextAI Brand & Economy Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(NextAiPalette.GlassPanel, RoundedCornerShape(16.dp))
                .border(1.dp, NextAiPalette.GlassBorder, RoundedCornerShape(16.dp))
                .padding(horizontal = 14.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(
                    text = "NextAI Water Sort Master",
                    color = Color.White,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "${NextAiConfig.BRAND_DOMAIN_TECH} • $backendStatusText",
                    color = NextAiPalette.SkyHint,
                    fontSize = 11.sp
                )
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .background(Color(0x33FBBF24), RoundedCornerShape(12.dp))
                        .clickable { onOpenShop() }
                        .padding(horizontal = 10.dp, vertical = 6.dp)
                ) {
                    Text(
                        text = "🪙 ${boardState.coinsBalance}",
                        color = NextAiPalette.GoldCoin,
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Sculpted 2D BigBottle Preview + Quick Actions (Streak Goals & VIP Shop)
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(NextAiPalette.GlassPanel, RoundedCornerShape(18.dp))
                .border(1.dp, NextAiPalette.GlassBorder, RoundedCornerShape(18.dp))
                .padding(14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            BigBottleScanlineCanvas(
                spec = boardState.bigBottleSpec,
                collectedColorIds = boardState.bigBottleCollectedLayers,
                mode = boardState.mode,
                modifier = Modifier
                    .width(96.dp)
                    .height(118.dp)
            )
            Spacer(modifier = Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = boardState.bigBottleSpec.title,
                    color = Color.White,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.SemiBold
                )
                Text(
                    text = "Scanline Fill: ${boardState.bigBottleCollectedLayers.size}/${boardState.bigBottleSpec.formalCapacity} units",
                    color = NextAiPalette.EmeraldSuccess,
                    fontSize = 12.sp
                )
                Spacer(modifier = Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = onOpenStreakModal,
                        colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.BrandPrimary)
                    ) {
                        Text("🔥 Streak (${boardState.currentStreakDays}d)", fontSize = 12.sp)
                    }
                    Button(
                        onClick = onOpenShop,
                        colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.BrandSecondary)
                    ) {
                        Text("💎 VIP Shop", fontSize = 12.sp)
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        Text(
            text = "7 SIGNATURE GAME MODES (SELECT TO PLAY)",
            color = Color(0xFF94A3B8),
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold
        )

        Spacer(modifier = Modifier.height(8.dp))

        LazyColumn(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(GameMode.entries) { mode ->
                val isCurrent = mode == boardState.mode
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(
                            if (isCurrent) Color(0x44A855F7) else NextAiPalette.GlassPanel,
                            RoundedCornerShape(14.dp)
                        )
                        .border(
                            width = if (isCurrent) 1.5.dp else 1.dp,
                            color = if (isCurrent) NextAiPalette.BrandPrimary else NextAiPalette.GlassBorder,
                            shape = RoundedCornerShape(14.dp)
                        )
                        .clickable { onSelectMode(mode) }
                        .padding(14.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = mode.title,
                                color = Color.White,
                                fontSize = 15.sp,
                                fontWeight = FontWeight.Bold
                            )
                            Spacer(modifier = Modifier.height(3.dp))
                            Text(
                                text = mode.subtitle,
                                color = Color(0xFFCBD5E1),
                                fontSize = 12.sp
                            )
                        }
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "PLAY ▶",
                            color = NextAiPalette.GoldCoin,
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.sp
                        )
                    }
                }
            }
        }
    }
}
