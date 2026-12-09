package com.nextai.watersort.master.config

/**
 * Central configuration for NextAI Water Sort Master (`com.nextai.watersort.master`).
 * Strictly enforces NextAI enterprise branding and Official Google AdMob Test IDs.
 */
object NextAiConfig {
    // NextAI Enterprise Brand Constants
    const val BRAND_SHORT = "next"
    const val BRAND_ID = "nextai"
    const val BRAND_AI = "next.ai"
    const val BRAND_DOMAIN_TECH = "nextai.technology"
    const val BRAND_DOMAIN_GLOBAL = "nextai.global"
    const val BRAND_DOMAIN_SOLUTION = "nextai.solution"
    const val APPLICATION_ID = "com.nextai.watersort.master"
    const val APP_VERSION = "2.1.2-nextai"
    const val TARGET_SDK_VERSION = 36
    const val COMPILE_SDK_VERSION = 36
    const val PLAY_BILLING_VERSION = "9.1.0"
    const val MEMORY_PAGE_SIZE_BYTES = 16384 // 16 KB page alignment

    // Official Google AdMob Test Identifiers (100% Test Mode Compliance)
    const val ADMOB_OFFICIAL_TEST_PUBLISHER_PREFIX = "ca-app-pub-3940256099942544"
    const val ADMOB_TEST_APP_ID = "ca-app-pub-3940256099942544~3347511713"
    const val ADMOB_TEST_BANNER_UNIT_ID = "ca-app-pub-3940256099942544/6300978111"
    const val ADMOB_TEST_INTERSTITIAL_UNIT_ID = "ca-app-pub-3940256099942544/1033173712"
    const val ADMOB_TEST_REWARDED_UNIT_ID = "ca-app-pub-3940256099942544/5224354917"

    // Strict HTTPS / TLS 1.3 Enterprise Gateway (Zero Cleartext Traffic Compliance)
    const val DEFAULT_BACKEND_PORT = 4580
    const val ENTERPRISE_GATEWAY_URL = "https://api.nextai.technology"
    const val GLOBAL_GATEWAY_URL = "https://api.nextai.global"

    val CANDIDATE_BACKEND_HOSTS: List<String> = listOf(
        ENTERPRISE_GATEWAY_URL,
        GLOBAL_GATEWAY_URL
    )

    // In-Game Economy Sinks & Rewards
    const val COST_UNDO_COINS = 200
    const val COST_BFS_HINT_COINS = 300
    const val COST_EXTRA_TUBE_COINS = 600
    const val REWARD_LEVEL_CLEAR_COINS = 35
    const val REWARD_BIG_BOTTLE_COMPLETE_COINS = 150
    const val INITIAL_PLAYER_COINS = 1200

    /**
     * Verifies that all configured ad identifiers strictly belong to Google's
     * official test publisher account (`ca-app-pub-3940256099942544`).
     */
    fun verifyOfficialTestAdCompliance(): Boolean {
        val allIds = listOf(
            ADMOB_TEST_APP_ID,
            ADMOB_TEST_BANNER_UNIT_ID,
            ADMOB_TEST_INTERSTITIAL_UNIT_ID,
            ADMOB_TEST_REWARDED_UNIT_ID
        )
        return allIds.all { it.startsWith(ADMOB_OFFICIAL_TEST_PUBLISHER_PREFIX) }
    }
}
