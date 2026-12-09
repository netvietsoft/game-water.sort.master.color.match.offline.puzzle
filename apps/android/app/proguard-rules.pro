-keep class com.nextai.watersort.master.** { *; }
-keepattributes *Annotation*,InnerClasses,Signature

# Google Play Billing Library v9.1.0 ProGuard / R8 Rules
-keep class com.android.vending.billing.** { *; }
-keep class com.android.billingclient.api.** { *; }

# Google Mobile Ads SDK (Official Test IDs Only)
-keep class com.google.android.gms.ads.** { *; }

# Strip debug/verbose logs in release builds to prevent sensitive log exposure
-assumenosideeffects class android.util.Log {
    public static boolean isLoggable(java.lang.String, int);
    public static int v(...);
    public static int d(...);
}
