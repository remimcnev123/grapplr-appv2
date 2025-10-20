// Expo automatically loads .env files, we just need to access them
module.exports = {
  expo: {
    name: "Grapplr",
    slug: "grapplr",
    scheme: "grapplr",
    version: "0.1.0",
    orientation: "portrait",
    icon: "",
    extra: {
      // Explicitly inject env vars
      openaiApiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY,
      supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
      supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    },
    splash: {
      resizeMode: "contain",
      backgroundColor: "#0B1221",
    },
    updates: {
      fallbackToCacheTimeout: 0,
    },
    assetBundlePatterns: ["**/*"],
    ios: {
      supportsTablet: true,
    },
    android: {
      adaptiveIcon: {
        backgroundColor: "#0B1221",
      },
      package: "com.anonymous.grapplr",
    },
    web: {
      bundler: "metro",
      favicon: "",
    },
    plugins: [
      "expo-router",
      "expo-font",
      [
        "expo-camera",
        {
          cameraPermission: "Allow Grapplr to record your BJJ technique videos for AI analysis",
        },
      ],
      [
        "expo-media-library",
        {
          photosPermission: "Allow Grapplr to access your photo library",
          savePhotosPermission: "Allow Grapplr to save your technique videos",
          isAccessMediaLocationEnabled: true,
        },
      ],
      [
        "react-native-google-mobile-ads",
        {
          androidAppId: "ca-app-pub-3940256099942544~3347511713", // Test ID - Replace with your real AdMob App ID
          iosAppId: "ca-app-pub-3940256099942544~1458002511", // Test ID - Replace with your real AdMob App ID
        },
      ],
    ],
  },
};
