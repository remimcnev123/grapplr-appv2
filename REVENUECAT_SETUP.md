# RevenueCat Subscription Setup Guide

This guide will walk you through setting up RevenueCat for monthly (and yearly) subscriptions in your Grapplr app.

## Overview

RevenueCat has been integrated into the app with the following features:
- ✅ Monthly and yearly subscription support
- ✅ Beautiful paywall/subscription screen
- ✅ Automatic subscription status tracking
- ✅ Purchase restoration
- ✅ Cross-platform support (iOS & Android)

## Step 1: Create RevenueCat Account

1. Go to [RevenueCat](https://www.revenuecat.com/) and create a free account
2. Create a new project for your Grapplr app

## Step 2: Configure App Store Connect (iOS)

### Create In-App Purchase Products

1. Log in to [App Store Connect](https://appstoreconnect.apple.com/)
2. Go to your app → **Features** → **In-App Purchases**
3. Click the **+** button to create a new subscription
4. Choose **Auto-Renewable Subscription**
5. Create a **Subscription Group** if you don't have one (e.g., "Premium Subscriptions")

### Monthly Subscription
- **Product ID**: `grapplr_monthly` (must match the config file)
- **Reference Name**: "Grapplr Monthly Premium"
- **Subscription Duration**: 1 Month
- **Price**: Set your desired price (e.g., $9.99)

### Yearly Subscription (Optional)
- **Product ID**: `grapplr_yearly`
- **Reference Name**: "Grapplr Yearly Premium"
- **Subscription Duration**: 1 Year
- **Price**: Set your desired price (e.g., $99.99)

### Get App Store Shared Secret

1. In App Store Connect, go to **Users and Access** → **Integrations** → **App-Specific Shared Secret**
2. Generate or copy your shared secret

## Step 3: Configure Google Play Console (Android)

### Create Subscription Products

1. Log in to [Google Play Console](https://play.google.com/console/)
2. Go to your app → **Monetization** → **Subscriptions**
3. Click **Create subscription**

### Monthly Subscription
- **Product ID**: `grapplr_monthly` (must match the config file)
- **Name**: "Grapplr Monthly Premium"
- **Description**: "Monthly premium subscription"
- **Billing period**: 1 month
- **Price**: Set your desired price

### Yearly Subscription (Optional)
- **Product ID**: `grapplr_yearly`
- **Name**: "Grapplr Yearly Premium"
- **Billing period**: 1 year
- **Price**: Set your desired price

### Enable Google Play Billing

1. Make sure your app is properly configured for billing
2. Set up your merchant account if you haven't already

## Step 4: Configure RevenueCat Dashboard

### Add iOS App

1. In RevenueCat dashboard, go to **Projects** → Your Project → **Apps**
2. Click **+ New** → **Apple App Store**
3. Enter your:
   - **App name**: Grapplr
   - **Bundle ID**: Your iOS bundle ID (from Xcode)
   - **Shared Secret**: Paste from App Store Connect
4. Copy the **iOS API Key** (you'll need this)

### Add Android App

1. Click **+ New** → **Google Play Store**
2. Enter your:
   - **App name**: Grapplr
   - **Package name**: Your Android package name
3. Upload your Google Play service account credentials JSON
4. Copy the **Android API Key** (you'll need this)

### Create Products in RevenueCat

1. Go to **Products** in RevenueCat dashboard
2. Click **+ New**
3. Create products for:
   - **grapplr_monthly**: Link to your App Store and Play Store monthly products
   - **grapplr_yearly**: Link to your App Store and Play Store yearly products

### Create Entitlement

1. Go to **Entitlements**
2. Create a new entitlement called **premium**
3. Attach both products (monthly and yearly) to this entitlement

### Create Offering

1. Go to **Offerings**
2. The **default** offering should already exist
3. Add your products (monthly and yearly) to this offering as packages

## Step 5: Update Your App Configuration

Open `lib/revenuecat.ts` and replace the placeholder API keys:

```typescript
export const REVENUECAT_CONFIG = {
  appleApiKey: 'YOUR_ACTUAL_APPLE_API_KEY_HERE',
  googleApiKey: 'YOUR_ACTUAL_GOOGLE_API_KEY_HERE',
};
```

**IMPORTANT**: 
- Replace `YOUR_ACTUAL_APPLE_API_KEY_HERE` with your iOS API key from RevenueCat
- Replace `YOUR_ACTUAL_GOOGLE_API_KEY_HERE` with your Android API key from RevenueCat
- Keep the product IDs as `grapplr_monthly` and `grapplr_yearly` (or update them everywhere if you choose different IDs)

## Step 6: Test Your Integration

### iOS Testing

1. Create a **Sandbox Tester** account in App Store Connect:
   - Go to **Users and Access** → **Sandbox Testers**
   - Create a test account with a unique email
2. Sign out of your real Apple ID on your test device
3. Run the app and try to purchase
4. When prompted, sign in with your sandbox tester account

### Android Testing

1. Add test users in Google Play Console:
   - Go to **Setup** → **License testing**
   - Add test Gmail accounts
2. Download your app from the Google Play Console (internal testing track)
3. Test purchases with your test account

### Testing Checklist

- [ ] Can view available subscription packages
- [ ] Can purchase monthly subscription
- [ ] App recognizes premium status after purchase
- [ ] Can restore purchases
- [ ] Premium features are unlocked
- [ ] Subscription status shows correctly in settings

## Step 7: Additional Configuration (Optional)

### Customize Subscription Offerings

Edit `app/subscription.tsx` to:
- Change subscription descriptions
- Modify pricing display
- Add/remove features from the list
- Customize UI colors and styles

### Add More Subscription Tiers

1. Create additional products in App Store Connect and Google Play Console
2. Add them to RevenueCat
3. Update `lib/revenuecat.ts` with new product IDs
4. Update the subscription screen to display new tiers

### Enable Revenue Analytics

RevenueCat provides powerful analytics:
- Go to **Charts** in RevenueCat dashboard
- View MRR (Monthly Recurring Revenue)
- Track conversion rates
- Monitor churn rates
- View subscriber lifecycle

## Step 8: Going Live

### Pre-launch Checklist

- [ ] All API keys are properly configured
- [ ] Products are approved in App Store Connect
- [ ] Subscriptions are active in Google Play Console
- [ ] RevenueCat webhooks are configured (optional)
- [ ] Terms of Service and Privacy Policy links are updated in the app
- [ ] Subscription flow tested thoroughly
- [ ] Restore purchases works correctly

### Important Notes

1. **Sandbox vs Production**: RevenueCat automatically detects the environment
2. **App Review**: Make sure to provide a test account for Apple/Google reviewers
3. **Pricing**: You can change prices later, but it may affect existing subscribers
4. **Free Trial**: Consider adding a free trial period to increase conversions

## Usage in Your App

### Check if User is Premium

```typescript
import { useRevenueCat } from '@/components/RevenueCatContext';

function MyComponent() {
  const { isProUser } = useRevenueCat();
  
  if (isProUser) {
    // Show premium features
  } else {
    // Show paywall or limited features
  }
}
```

### Show Subscription Screen

```typescript
import { useRouter } from 'expo-router';

function MyComponent() {
  const router = useRouter();
  
  const showSubscription = () => {
    router.push('/subscription');
  };
}
```

### Access Subscription Status

```typescript
import { useRevenueCat } from '@/components/RevenueCatContext';

function MyComponent() {
  const { getSubscriptionStatus } = useRevenueCat();
  const status = getSubscriptionStatus(); // "Free", "Active", "Expires in X days", etc.
}
```

## Support & Resources

- [RevenueCat Documentation](https://docs.revenuecat.com/)
- [React Native SDK Guide](https://docs.revenuecat.com/docs/reactnative)
- [App Store Connect Help](https://developer.apple.com/app-store-connect/)
- [Google Play Console Help](https://support.google.com/googleplay/android-developer/)

## Troubleshooting

### "No products found"
- Verify product IDs match exactly in all platforms
- Check that products are approved in App Store Connect
- Ensure products are active in Google Play Console

### "Purchase failed"
- Check API keys are correct
- Verify sandbox/test accounts are set up
- Check RevenueCat dashboard for error logs

### "Entitlement not unlocking"
- Verify entitlement ID is "premium" in RevenueCat dashboard
- Check that products are linked to the entitlement
- Look at customer info in RevenueCat dashboard

## Next Steps

1. Configure your actual API keys
2. Test the subscription flow
3. Customize the paywall UI to match your brand
4. Set up RevenueCat webhooks for advanced features
5. Monitor your metrics in the RevenueCat dashboard

Good luck with your subscription setup! 🚀
