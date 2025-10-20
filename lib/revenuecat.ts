import { Platform } from 'react-native';

// RevenueCat Integration Status
// Set to true when you have App Store Connect and Google Play Console accounts
export const REVENUECAT_ENABLED = false;

// RevenueCat API Keys
// NOTE: Replace these with your actual RevenueCat API keys when ready
export const REVENUECAT_CONFIG = {
  // iOS App-specific key
  appleApiKey: 'YOUR_APPLE_API_KEY',
  // Android/Google Play App-specific key
  googleApiKey: 'YOUR_GOOGLE_API_KEY',
};

// Product identifiers (these should match what you set up in App Store Connect / Google Play Console and RevenueCat)
export const SUBSCRIPTION_PRODUCTS = {
  monthly: Platform.select({
    ios: 'grapplr_monthly',
    android: 'grapplr_monthly',
  }),
  yearly: Platform.select({
    ios: 'grapplr_yearly',
    android: 'grapplr_yearly',
  }),
};

// Entitlement identifier (this is what you check to see if user has premium access)
export const ENTITLEMENT_ID = 'premium';

// Offering identifier (optional, used to organize packages in RevenueCat)
export const OFFERING_ID = 'default';
