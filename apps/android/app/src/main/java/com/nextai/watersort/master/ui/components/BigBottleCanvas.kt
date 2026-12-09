package com.nextai.watersort.master.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nextai.watersort.master.domain.model.BigBottleScanlineSpec
import com.nextai.watersort.master.domain.model.GameMode
import com.nextai.watersort.master.domain.model.LiquidColor
import com.nextai.watersort.master.domain.model.NextAiCatalogDefaults
import com.nextai.watersort.master.domain.model.TubeState
import com.nextai.watersort.master.ui.theme.NextAiPalette

/**
 * 2D Pixel-Contoured BigBottle Scanline Renderer (`BigBottleCanvas`).
 * Renders sculpted glass bottles using `widthList` scanlines from `pixelinfo.json`
 * (`fillerBottom = 152`..`fillerTop = 521`), granular sand dots for `SAND_MAIN_LEVEL`,
 * floating fruit collider polygons for `FRUIT_BOTTLE_FIZZ`, and meniscus highlights.
 */
@Composable
fun BigBottleScanlineCanvas(
    spec: BigBottleScanlineSpec,
    collectedColorIds: List<Int>,
    mode: GameMode,
    modifier: Modifier = Modifier
) {
    Canvas(modifier = modifier) {
        val centerX = size.width / 2f
        val topPadding = 10f
        val usableHeight = (size.height - topPadding * 2f).coerceAtLeast(40f)
        val scaleX = size.width / 380f
        val scanlineSteps = 48

        // 1. Draw filled scanline bands from bottom (`ratio = 0`) up to collected capacity
        val fillFraction = (collectedColorIds.size.toFloat() / spec.formalCapacity.coerceAtLeast(1)).coerceIn(0f, 1f)
        val filledSteps = (scanlineSteps * fillFraction).toInt()

        for (step in 0 until filledSteps) {
            val r0 = step.toFloat() / scanlineSteps
            val r1 = (step + 1).toFloat() / scanlineSteps
            val yBottom = topPadding + usableHeight * (1f - r0)
            val yTop = topPadding + usableHeight * (1f - r1)

            val wBottom = spec.getContourWidthAtRatio(r0) * scaleX
            val wTop = spec.getContourWidthAtRatio(r1) * scaleX

            val colorIndex = ((r0 * collectedColorIds.size).toInt()).coerceIn(0, (collectedColorIds.size - 1).coerceAtLeast(0))
            val colorId = collectedColorIds.getOrElse(colorIndex) { 1 }
            val liquid = LiquidColor.fromId(colorId)
            val primaryColor = NextAiPalette.primaryColorOf(liquid)

            val bandPath = Path().apply {
                moveTo(centerX - wBottom / 2f, yBottom)
                lineTo(centerX + wBottom / 2f, yBottom)
                lineTo(centerX + wTop / 2f, yTop)
                lineTo(centerX - wTop / 2f, yTop)
                close()
            }
            drawPath(path = bandPath, color = primaryColor)

            // Granular sand particles for `SAND_MAIN_LEVEL`
            if (mode.usesGranularSand && step % 2 == 0) {
                val nutColor = NextAiPalette.nutColorOf(liquid)
                val dotCount = 5
                for (d in 0 until dotCount) {
                    val frac = (d + 0.5f) / dotCount - 0.5f
                    drawCircle(
                        color = nutColor.copy(alpha = 0.75f),
                        radius = 2.2f,
                        center = Offset(centerX + frac * wTop * 0.85f, (yBottom + yTop) / 2f)
                    )
                }
            }
        }

        // 2. Top meniscus highlight (`colorLightHex`) at current liquid surface
        if (filledSteps > 0) {
            val topRatio = filledSteps.toFloat() / scanlineSteps
            val surfaceY = topPadding + usableHeight * (1f - topRatio)
            val surfaceW = spec.getContourWidthAtRatio(topRatio) * scaleX
            val topColor = LiquidColor.fromId(collectedColorIds.last())
            drawOval(
                color = NextAiPalette.meniscusLightColorOf(topColor),
                topLeft = Offset(centerX - surfaceW / 2f, surfaceY - 3.5f),
                size = Size(surfaceW, 7f)
            )
        }

        // 3. Draw contoured outer glass silhouette using `widthList`
        val outlinePath = Path()
        for (step in 0..scanlineSteps) {
            val r = step.toFloat() / scanlineSteps
            val y = topPadding + usableHeight * (1f - r)
            val w = spec.getContourWidthAtRatio(r) * scaleX
            if (step == 0) {
                outlinePath.moveTo(centerX - w / 2f, y)
            } else {
                outlinePath.lineTo(centerX - w / 2f, y)
            }
        }
        for (step in scanlineSteps downTo 0) {
            val r = step.toFloat() / scanlineSteps
            val y = topPadding + usableHeight * (1f - r)
            val w = spec.getContourWidthAtRatio(r) * scaleX
            outlinePath.lineTo(centerX + w / 2f, y)
        }
        outlinePath.close()

        drawPath(
            path = outlinePath,
            color = NextAiPalette.TubeGlassStroke,
            style = Stroke(width = 3f)
        )
    }
}

/**
 * Interactive Test Tube Renderer (`TestTubeCanvas`).
 * Renders 4 liquid/sand layers, `color_light` meniscus ellipse, Colorblind geometric symbols,
 * Mystery `?` masks, frozen ice overlays, vine entanglements, coiled snakes, and floating fruit polygons.
 */
@Composable
fun TestTubeCanvas(
    tube: TubeState,
    isSelected: Boolean,
    isHintHighlighted: Boolean,
    isColorblindModeEnabled: Boolean,
    mode: GameMode,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val liftOffsetDp by animateFloatAsState(
        targetValue = if (isSelected) -28f else 0f,
        animationSpec = tween(durationMillis = 220),
        label = "tubeLiftOffset"
    )

    Box(
        modifier = modifier
            .offset(y = liftOffsetDp.dp)
            .width(66.dp)
            .height(176.dp)
            .clickable { onClick() },
        contentAlignment = Alignment.Center
    ) {
        Canvas(modifier = Modifier.fillMaxSize().padding(horizontal = 6.dp, vertical = 8.dp)) {
            val tubeWidth = size.width
            val tubeHeight = size.height
            val layerSlotHeight = (tubeHeight - 18f) / tube.capacity.coerceAtLeast(1)

            // Draw each liquid/sand layer from bottom (0) to top
            tube.layers.forEachIndexed { layerIdx, layer ->
                val bottomY = tubeHeight - 6f - layerIdx * layerSlotHeight
                val topY = bottomY - layerSlotHeight
                val liquid = layer.liquidColor

                val fillColor = when {
                    layer.isMysteryHidden -> NextAiPalette.MysteryLayerFill
                    else -> NextAiPalette.primaryColorOf(liquid)
                }

                drawRoundRect(
                    color = fillColor,
                    topLeft = Offset(3f, topY),
                    size = Size(tubeWidth - 6f, layerSlotHeight + 1.5f),
                    cornerRadius = if (layerIdx == 0) CornerRadius(14f, 14f) else CornerRadius.Zero
                )

                // Meniscus highlight (`color_light`) on every revealed layer surface
                if (!layer.isMysteryHidden) {
                    drawOval(
                        color = NextAiPalette.meniscusLightColorOf(liquid),
                        topLeft = Offset(4f, topY - 2.5f),
                        size = Size(tubeWidth - 8f, 5f)
                    )
                }

                // Granular sand dots if in Sand Mode
                if (mode.usesGranularSand && !layer.isMysteryHidden) {
                    val grainColor = NextAiPalette.nutColorOf(liquid)
                    for (g in 0..3) {
                        drawCircle(
                            color = grainColor.copy(alpha = 0.8f),
                            radius = 2f,
                            center = Offset(10f + g * 11f, (topY + bottomY) / 2f)
                        )
                    }
                }

                // Floating Fruit Polygon collider for `FRUIT_BOTTLE_FIZZ`
                if (mode.usesFruitFizz && !layer.isMysteryHidden && layer.fruitId != null) {
                    val poly = NextAiCatalogDefaults.DEFAULT_FRUIT_POLYGONS.firstOrNull {
                        it.fruitId == layer.fruitId
                    } ?: NextAiCatalogDefaults.DEFAULT_FRUIT_POLYGONS.first()
                    val fruitPath = Path()
                    val cx = tubeWidth / 2f
                    val cy = (topY + bottomY) / 2f
                    poly.vertices.forEachIndexed { vIdx, (vx, vy) ->
                        val px = cx + vx * 0.55f
                        val py = cy + vy * 0.55f
                        if (vIdx == 0) fruitPath.moveTo(px, py) else fruitPath.lineTo(px, py)
                    }
                    fruitPath.close()
                    drawPath(fruitPath, color = Color.White.copy(alpha = 0.55f))
                }

                // Frozen Ice Crystal Frame
                if (layer.isFrozenIce) {
                    drawRect(
                        color = Color(0x99BAE6FD),
                        topLeft = Offset(4f, topY + 2f),
                        size = Size(tubeWidth - 8f, layerSlotHeight - 4f),
                        style = Stroke(width = 2.5f)
                    )
                }
            }

            // Glass tube border & specular vertical highlight
            val strokeColor = when {
                isHintHighlighted -> NextAiPalette.SkyHint
                isSelected -> NextAiPalette.GoldCoin
                tube.isCompletedMonochrome -> NextAiPalette.EmeraldSuccess
                else -> NextAiPalette.TubeGlassStroke
            }

            drawRoundRect(
                color = strokeColor,
                topLeft = Offset(1.5f, 2f),
                size = Size(tubeWidth - 3f, tubeHeight - 4f),
                cornerRadius = CornerRadius(18f, 18f),
                style = Stroke(width = if (isSelected || isHintHighlighted) 3.8f else 2.4f)
            )

            // Specular glass reflection streak
            drawLine(
                color = NextAiPalette.TubeGlassHighlight,
                start = Offset(8f, 12f),
                end = Offset(8f, tubeHeight - 18f),
                strokeWidth = 2.2f
            )

            // Obstacle overlays: Vine Entangle or Coiled Snake
            if (tube.obstacle.hasVineEntangle) {
                drawLine(
                    color = NextAiPalette.EmeraldSuccess,
                    start = Offset(2f, tubeHeight * 0.3f),
                    end = Offset(tubeWidth - 2f, tubeHeight * 0.65f),
                    strokeWidth = 4f
                )
            }
            if (tube.obstacle.hasCoiledSnake) {
                drawLine(
                    color = NextAiPalette.GoldCoin,
                    start = Offset(2f, tubeHeight * 0.45f),
                    end = Offset(tubeWidth - 2f, tubeHeight * 0.25f),
                    strokeWidth = 4.5f
                )
            }
        }

        // Overlay Colorblind Geometric Symbols or '?' Mystery Badges centered on each layer
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(top = 18.dp, bottom = 12.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            for (slot in (tube.capacity - 1) downTo 0) {
                val layer = tube.layers.getOrNull(slot)
                val label = when {
                    layer == null -> ""
                    layer.isMysteryHidden -> "?"
                    layer.isFrozenIce -> "❄${if (isColorblindModeEnabled) layer.liquidColor.colorblindSymbol else ""}"
                    isColorblindModeEnabled -> layer.liquidColor.colorblindSymbol
                    else -> ""
                }
                Box(
                    modifier = Modifier.weight(1f),
                    contentAlignment = Alignment.Center
                ) {
                    if (label.isNotEmpty()) {
                        Text(
                            text = label,
                            color = Color.White,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }
    }
}
