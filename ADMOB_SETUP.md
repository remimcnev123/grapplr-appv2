# AdMob Integration Setup

This app now includes AdMob rewarded ads that users must watch before viewing Analytics & Insights on the dashboard.

## ⚠️ IMPORTANT: Expo Go Limitation

**AdMob WILL NOT work in Expo Go!** You need a **development build** to test ads.

### Current Status
- ✅ **In Expo Go**: Analytics work WITHOUT ads (for development convenience)
- ✅ **In Development Build**: Test ads will show properly
- ✅ **In Production**: Real ads will show

The code is configured to gracefully handle Expo Go by bypassing the ad requirement during development.

## Current Configuration

### Test Mode
The app is currently configured with **Google AdMob test IDs** for development builds. These will show test ads that don't require a real AdMob account.

### Ad Requirements (Development Build or Production Only)
- Users must watch a **30-second rewarded ad** before viewing analytics and insights
- The ad is **unskippable** (standard for rewarded ads)
- After watching, analytics remain visible until the user collapses them

## Production Setup

To use real ads in production, you need to:

### 1. Create an AdMob Account
1. Go to [https://admob.google.com](https://admob.google.com)
2. Sign in with your Google account
3. Create a new app for your Grapplr project

### 2. Get Your AdMob IDs

You'll need **two types of IDs**:

#### A. App IDs (for app.config.js)
- **Android App ID**: Found in AdMob Console > App Settings
- **iOS App ID**: Found in AdMob Console > App Settings

#### B. Ad Unit IDs (for useRewardedAd.ts)
- Create a **Rewarded Ad** unit in AdMob Console
- Get the Ad Unit ID for both Android and iOS

### 3. Update Configuration Files

#### File: `app.config.js`
Replace the test App IDs (lines 57-58):
```javascript
[
  "react-native-google-mobile-ads",
  {
    androidAppId: "ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY", // Your real Android App ID
    iosAppId: "ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY", // Your real iOS App ID
  },
],
```

#### File: `hooks/useRewardedAd.ts`
Replace the ad unit IDs (lines 13-16):
```typescript
const adUnitId = __DEV__ 
  ? TestIds.REWARDED 
  : Platform.select({
      ios: 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY', // Your real iOS Ad Unit ID
      android: 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY', // Your real Android Ad Unit ID
    }) || TestIds.REWARDED;
```

### 4. Create a Development Build (Required for Testing)

Since AdMob doesn't work in Expo Go, you need to create a development build:

#### Option A: Local Development Build
```bash
# Install EAS CLI if you haven't already
npm install -g eas-cli

# Configure your project
eas build:configure

# Build for your platform (requires EAS account - free tier available)
eas build --profile development --platform android
# or
eas build --profile development --platform ios
```

#### Option B: Local Prebuild (for local testing)
```bash
# Generate native code
npx expo prebuild --clean

# Run on Android
npx expo run:android

# Run on iOS (requires macOS)
npx expo run:ios
```

### 5. Testing

#### Expo Go (Current)
- ✅ App runs without crashes
- ⚠️ Analytics show WITHOUT ads (bypassed for development)
- ❌ Cannot test ad functionality

#### Development Build
- ✅ Test ads will automatically show
- ✅ Full ad functionality can be tested
- ✅ Test ads can be closed after a few seconds

#### Production Mode
- ✅ Real ads will show based on your AdMob configuration
- ✅ Rewarded ads typically require watching 15-30 seconds
- ✅ Real revenue generation

## How It Works

1. When the app starts, AdMob is initialized in `app/_layout.tsx`
2. The `useRewardedAd` hook loads a rewarded ad in the background
3. When a user taps "View Analytics & Insights", they see an ad indicator
4. The ad plays full-screen (unskippable for rewarded ads)
5. After completion, the analytics section expands
6. A new ad loads in the background for the next viewing

## Important Notes

- **Test IDs are currently active** - Replace them before publishing to production
- Rewarded ads require users to watch the full ad to earn the reward (viewing analytics)
- Ad loading requires internet connection
- If ads fail to load, users see an error message
- The app uses test IDs when `__DEV__` is true (development builds)

## Ad Policy Compliance

Ensure your AdMob implementation complies with:
- Google AdMob Policies
- Apple App Store Guidelines (for iOS)
- Google Play Store Policies (for Android)

## Troubleshooting

### Ads Not Loading
1. Check internet connection
2. Verify AdMob IDs are correct
3. Check AdMob Console for account status
4. Review console logs for errors

### Test Ads Not Showing
- Ensure you're in development mode (`__DEV__ === true`)
- Check that the package is properly installed
- Verify plugin configuration in `app.config.js`

## Files Modified

- `app.config.js` - AdMob plugin configuration
- `app/_layout.tsx` - AdMob initialization
- `hooks/useRewardedAd.ts` - Rewarded ad hook
- `components/AnalyticsCard.tsx` - Ad requirement integration
- `tsconfig.json` - Added hooks path alias
