package com.nextai.watersort.master

import com.nextai.watersort.master.config.NextAiConfig
import com.nextai.watersort.master.data.network.NextAiBackendClient
import com.nextai.watersort.master.domain.engine.WaterSortEngine
import com.nextai.watersort.master.domain.model.GameBoardState
import com.nextai.watersort.master.domain.model.GameMode
import com.nextai.watersort.master.domain.model.LiquidColor
import com.nextai.watersort.master.domain.model.LiquidLayer
import com.nextai.watersort.master.domain.model.NextAiCatalogDefaults
import com.nextai.watersort.master.domain.model.TubeObstacle
import com.nextai.watersort.master.domain.model.TubeState
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Unit tests for NextAI Water Sort Master (`com.nextai.watersort.master`).
 * Validates pour rules, win detection, BFS Optimal Solver (`getMinSteps`),
 * BigBottle scanline interpolation, 13-color palette, and Official Google AdMob Test Ad Keys.
 */
class WaterSortEngineTest {

    @Test
    fun `test official Google AdMob test keys and NextAI brand compliance`() {
        assertTrue(NextAiConfig.verifyOfficialTestAdCompliance())
        assertEquals("ca-app-pub-3940256099942544~3347511713", NextAiConfig.ADMOB_TEST_APP_ID)
        assertEquals("ca-app-pub-3940256099942544/6300978111", NextAiConfig.ADMOB_TEST_BANNER_UNIT_ID)
        assertEquals("ca-app-pub-3940256099942544/1033173712", NextAiConfig.ADMOB_TEST_INTERSTITIAL_UNIT_ID)
        assertEquals("ca-app-pub-3940256099942544/5224354917", NextAiConfig.ADMOB_TEST_REWARDED_UNIT_ID)
        assertEquals("nextai.technology", NextAiConfig.BRAND_DOMAIN_TECH)
        assertEquals("nextai.global", NextAiConfig.BRAND_DOMAIN_GLOBAL)
        assertEquals("nextai.solution", NextAiConfig.BRAND_DOMAIN_SOLUTION)
        assertEquals(13, NextAiBackendClient.ALL_INTERNAL_ENDPOINTS.size)
    }

    @Test
    fun `test 13 liquid colors and unique colorblind symbols`() {
        val colors = LiquidColor.entries
        assertEquals(13, colors.size)
        assertEquals("#da2f3d", LiquidColor.CRIMSON_RUBY.primaryHex)
        assertEquals("#ab6048", LiquidColor.COCOA_BRONZE.primaryHex)
        val distinctSymbols = colors.map { it.colorblindSymbol }.toSet()
        assertEquals(13, distinctSymbols.size)
    }

    @Test
    fun `test pour validation and contiguous transfer units`() {
        val tubeA = TubeState(
            id = 0,
            capacity = 4,
            layers = listOf(
                LiquidLayer(colorId = 1),
                LiquidLayer(colorId = 2),
                LiquidLayer(colorId = 2)
            )
        )
        val tubeB = TubeState(
            id = 1,
            capacity = 4,
            layers = listOf(
                LiquidLayer(colorId = 2),
                LiquidLayer(colorId = 2)
            )
        )
        val tubeC = TubeState(
            id = 2,
            capacity = 4,
            layers = listOf(LiquidLayer(colorId = 3))
        )

        assertTrue(WaterSortEngine.canPour(tubeA, tubeB))
        assertEquals(2, WaterSortEngine.calculateTransferUnits(tubeA, tubeB))
        assertFalse(WaterSortEngine.canPour(tubeA, tubeC))
    }

    @Test
    fun `test mystery layer reveal and BigBottle scanline collection on pour`() {
        val tube0 = TubeState(
            id = 0,
            capacity = 4,
            layers = listOf(
                LiquidLayer(colorId = 3, isMysteryHidden = true),
                LiquidLayer(colorId = 1)
            )
        )
        val tube1 = TubeState(
            id = 1,
            capacity = 4,
            layers = listOf(
                LiquidLayer(colorId = 1),
                LiquidLayer(colorId = 1),
                LiquidLayer(colorId = 1)
            )
        )
        val board = GameBoardState(
            levelNumber = 1,
            mode = GameMode.VINE_ICE_LIFT_BAG,
            tubes = listOf(tube0, tube1),
            bigBottleSpec = NextAiCatalogDefaults.DEFAULT_BIG_BOTTLES.first(),
            bigBottleCollectedLayers = emptyList()
        )

        val nextState = WaterSortEngine.executePour(board, sourceIndex = 0, targetIndex = 1)
        // Tube 0's newly exposed top layer should have its '?' mystery flag revealed
        assertFalse(nextState.tubes[0].topLayer!!.isMysteryHidden)
        // Tube 1 completed a full 4-layer monochrome column -> +4 units added to BigBottle
        assertTrue(nextState.tubes[1].isCompletedMonochrome)
        assertEquals(4, nextState.bigBottleCollectedLayers.size)
    }

    @Test
    fun `test BFS optimal solver finds exact shortest solution`() {
        val tube0 = TubeState(
            id = 0,
            capacity = 4,
            layers = listOf(
                LiquidLayer(1),
                LiquidLayer(1),
                LiquidLayer(2),
                LiquidLayer(2)
            )
        )
        val tube1 = TubeState(
            id = 1,
            capacity = 4,
            layers = listOf(
                LiquidLayer(2),
                LiquidLayer(2),
                LiquidLayer(1),
                LiquidLayer(1)
            )
        )
        val tube2 = TubeState(id = 2, capacity = 4, layers = emptyList())

        val tubes = listOf(tube0, tube1, tube2)
        val solution = WaterSortEngine.findOptimalSolutionBfs(tubes)
        assertNotNull(solution)
        assertEquals(3, solution!!.size)
        assertEquals(3, WaterSortEngine.getMinSteps(tubes))
    }

    @Test
    fun `test BigBottle scanline contour interpolation and 6 NextAI IAP SKUs`() {
        val spec = NextAiCatalogDefaults.DEFAULT_BIG_BOTTLES.first()
        val bottomWidth = spec.getContourWidthAtRatio(0f)
        val midWidth = spec.getContourWidthAtRatio(0.4f)
        val topWidth = spec.getContourWidthAtRatio(1f)

        assertTrue(bottomWidth > 100f)
        assertTrue(midWidth > bottomWidth)
        assertTrue(topWidth > 100f)

        val skus = NextAiCatalogDefaults.NEXTAI_IAP_CATALOG
        assertEquals(6, skus.size)
        assertTrue(skus.all { it.productId.startsWith("nextai_water_") })
    }
}
