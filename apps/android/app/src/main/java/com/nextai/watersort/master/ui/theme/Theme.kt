package com.nextai.watersort.master.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import com.nextai.watersort.master.domain.model.LiquidColor

/**
 * NextAI Water Sort Master Glassmorphism & 13 Liquid Color Design System (`DESIGN-0001`).
 */
object NextAiPalette {
    val BgPrimary = Color(0xFF090D16)
    val BgSecondary = Color(0xFF161F33)
    val GlassPanel = Color(0xC71E293B)
    val GlassBorder = Color(0x3D94A3B8)
    val TubeGlassStroke = Color(0x8CFFFFFF)
    val TubeGlassHighlight = Color(0x38FFFFFF)
    val MysteryLayerFill = Color(0xFF1E293B)

    val BrandPrimary = Color(0xFFA855F7)
    val BrandSecondary = Color(0xFFEC4899)
    val GoldCoin = Color(0xFFFBBF24)
    val EmeraldSuccess = Color(0xFF10B981)
    val SkyHint = Color(0xFF38BDF8)
    val DangerAlert = Color(0xFFEF4444)

    fun parseHexColor(hex: String): Color {
        val cleaned = hex.trim().removePrefix("#")
        val value = cleaned.toLongOrNull(16) ?: return BrandPrimary
        return if (cleaned.length == 6) {
            Color(0xFF000000L or value)
        } else {
            Color(value)
        }
    }

    fun primaryColorOf(liquid: LiquidColor): Color = parseHexColor(liquid.primaryHex)
    fun meniscusLightColorOf(liquid: LiquidColor): Color = parseHexColor(liquid.colorLightHex)
    fun nutColorOf(liquid: LiquidColor): Color = parseHexColor(liquid.nutHex)
}

private val NextAiDarkColorScheme = darkColorScheme(
    primary = NextAiPalette.BrandPrimary,
    secondary = NextAiPalette.BrandSecondary,
    tertiary = NextAiPalette.SkyHint,
    background = NextAiPalette.BgPrimary,
    surface = NextAiPalette.BgSecondary,
    onPrimary = Color.White,
    onSecondary = Color.White,
    onBackground = Color(0xFFF8FAFC),
    onSurface = Color(0xFFE2E8F0)
)

@Composable
fun NextAiWaterSortTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = NextAiDarkColorScheme,
        content = content
    )
}
