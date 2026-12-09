package com.nextai.watersort.master

import android.app.Application
import android.util.Log
import com.nextai.watersort.master.config.NextAiConfig
import com.nextai.watersort.master.data.network.NextAiBackendClient

/**
 * Application entry point for NextAI Water Sort Master (`com.nextai.watersort.master`).
 * Initializes NextAI enterprise configuration, validates 100% Official Google AdMob Test IDs,
 * and configures the self-hosted NextAI Backend Client (`http://10.0.2.2:4580` / `http://127.0.0.1:4580`).
 */
class NextAiWaterSortApp : Application() {

    lateinit var backendClient: NextAiBackendClient
        private set

    override fun onCreate() {
        super.onCreate()
        check(NextAiConfig.verifyOfficialTestAdCompliance()) {
            "Ad configuration must strictly use Google AdMob Official Test IDs (${NextAiConfig.ADMOB_OFFICIAL_TEST_PUBLISHER_PREFIX})."
        }
        backendClient = NextAiBackendClient()
        Log.i(
            TAG,
            "Initialized ${NextAiConfig.APPLICATION_ID} (${NextAiConfig.BRAND_DOMAIN_TECH}) with Official Test App ID ${NextAiConfig.ADMOB_TEST_APP_ID}"
        )
    }

    companion object {
        private const val TAG = "NextAiWaterSortApp"
    }
}
