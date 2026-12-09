package com.nextai.watersort.master.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nextai.watersort.master.domain.model.IapProduct
import com.nextai.watersort.master.domain.model.NextAiCatalogDefaults
import com.nextai.watersort.master.domain.model.StreakMilestone
import com.nextai.watersort.master.ui.theme.NextAiPalette

/**
 * VIP IAP Shop & Streak Goal 7-90 Days Screen (`StreakAndShopModal`).
 * Presents all 6 standardized NextAI IAP SKUs (`nextai_water_remove_ads`..`nextai_water_10000_coin`)
 * verified idempotently via `POST /api/v1/iap/verify`, plus the 7..90-day Streak Goal progression.
 */
@Composable
fun StreakAndShopModal(
    showShopTab: Boolean,
    coinsBalance: Int,
    isVipNoAds: Boolean,
    milestones: List<StreakMilestone>,
    lastReceiptStatus: String,
    onPurchaseSku: (IapProduct) -> Unit,
    onClaimMilestone: (StreakMilestone) -> Unit,
    onClose: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(NextAiPalette.BgPrimary)
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = if (showShopTab) "💎 NextAI VIP Store (6 SKUs)" else "🔥 Streak Goals (1-90 Days)",
                color = Color.White,
                fontSize = 18.sp,
                fontWeight = FontWeight.Bold
            )
            Button(
                onClick = onClose,
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF334155))
            ) {
                Text("Close ✕", fontSize = 12.sp)
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        Text(
            text = "Balance: 🪙 $coinsBalance Coins • VIP No-Ads: ${if (isVipNoAds) "ACTIVE" else "INACTIVE"}",
            color = NextAiPalette.GoldCoin,
            fontSize = 13.sp,
            fontWeight = FontWeight.SemiBold
        )
        if (lastReceiptStatus.isNotEmpty()) {
            Text(
                text = lastReceiptStatus,
                color = NextAiPalette.EmeraldSuccess,
                fontSize = 12.sp
            )
        }

        Spacer(modifier = Modifier.height(12.dp))

        if (showShopTab) {
            LazyColumn(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(NextAiCatalogDefaults.NEXTAI_IAP_CATALOG) { sku ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(NextAiPalette.GlassPanel, RoundedCornerShape(14.dp))
                            .border(1.dp, NextAiPalette.GlassBorder, RoundedCornerShape(14.dp))
                            .padding(14.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "${sku.title} [${sku.badgeText}]",
                                color = Color.White,
                                fontWeight = FontWeight.Bold,
                                fontSize = 14.sp
                            )
                            Text(
                                text = "SKU: ${sku.productId}",
                                color = NextAiPalette.SkyHint,
                                fontSize = 11.sp
                            )
                        }
                        Button(
                            onClick = { onPurchaseSku(sku) },
                            colors = ButtonDefaults.buttonColors(containerColor = NextAiPalette.BrandPrimary)
                        ) {
                            Text("US$${sku.priceUsd}", fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        } else {
            LazyColumn(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(milestones) { milestone ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(NextAiPalette.GlassPanel, RoundedCornerShape(14.dp))
                            .border(1.dp, NextAiPalette.GlassBorder, RoundedCornerShape(14.dp))
                            .padding(14.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(
                                text = "${milestone.badgeLabel} (${milestone.daysRequired} Days)",
                                color = Color.White,
                                fontWeight = FontWeight.Bold,
                                fontSize = 14.sp
                            )
                            Text(
                                text = "Reward: +${milestone.rewardCoins} Gold Coins",
                                color = NextAiPalette.GoldCoin,
                                fontSize = 12.sp
                            )
                        }
                        Button(
                            onClick = { onClaimMilestone(milestone) },
                            enabled = !milestone.isClaimed,
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (milestone.isClaimed) Color.DarkGray else NextAiPalette.EmeraldSuccess
                            )
                        ) {
                            Text(if (milestone.isClaimed) "Claimed ✓" else "Claim +${milestone.rewardCoins}c")
                        }
                    }
                }
            }
        }
    }
}
