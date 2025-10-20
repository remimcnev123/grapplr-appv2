import React, { createContext, useContext, useEffect, useState } from 'react';
import Purchases, { 
  CustomerInfo, 
  PurchasesOfferings, 
  PurchasesPackage,
  LOG_LEVEL 
} from 'react-native-purchases';
import { Platform, Alert } from 'react-native';
import { REVENUECAT_CONFIG, ENTITLEMENT_ID, REVENUECAT_ENABLED } from '@/lib/revenuecat';
import { useAuth } from './AuthContext';

type RevenueCatContextType = {
  isProUser: boolean;
  customerInfo: CustomerInfo | null;
  offerings: PurchasesOfferings | null;
  isLoading: boolean;
  purchasePackage: (pkg: PurchasesPackage) => Promise<{ success: boolean; error?: any }>;
  restorePurchases: () => Promise<{ success: boolean; error?: any }>;
  getSubscriptionStatus: () => string;
};

const RevenueCatContext = createContext<RevenueCatContextType | undefined>(undefined);

export function RevenueCatProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [isProUser, setIsProUser] = useState(false);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [offerings, setOfferings] = useState<PurchasesOfferings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initRevenueCat = async () => {
      // Skip RevenueCat initialization if disabled
      if (!REVENUECAT_ENABLED) {
        console.log('RevenueCat is disabled. Set REVENUECAT_ENABLED=true in lib/revenuecat.ts when ready.');
        setIsLoading(false);
        return;
      }

      try {
        // Configure RevenueCat
        if (Platform.OS === 'ios') {
          await Purchases.configure({ apiKey: REVENUECAT_CONFIG.appleApiKey });
        } else if (Platform.OS === 'android') {
          await Purchases.configure({ apiKey: REVENUECAT_CONFIG.googleApiKey });
        }

        // Enable debug logs in development
        if (__DEV__) {
          await Purchases.setLogLevel(LOG_LEVEL.DEBUG);
        }

        // Set user ID if logged in
        if (user?.id) {
          await Purchases.logIn(user.id);
        }

        // Get customer info
        const info = await Purchases.getCustomerInfo();
        setCustomerInfo(info);
        setIsProUser(info.entitlements.active[ENTITLEMENT_ID] !== undefined);

        // Get available offerings
        const offerings = await Purchases.getOfferings();
        setOfferings(offerings);

        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing RevenueCat:', error);
        setIsLoading(false);
      }
    };

    initRevenueCat();

    // Listen for purchase updates only if enabled
    if (REVENUECAT_ENABLED) {
      Purchases.addCustomerInfoUpdateListener((info) => {
        setCustomerInfo(info);
        setIsProUser(info.entitlements.active[ENTITLEMENT_ID] !== undefined);
      });
    }

    // Cleanup is handled automatically by RevenueCat
    return () => {};
  }, [user]);

  const purchasePackage = async (pkg: PurchasesPackage): Promise<{ success: boolean; error?: any }> => {
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      setCustomerInfo(customerInfo);
      const isPro = customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
      setIsProUser(isPro);

      if (isPro) {
        Alert.alert(
          '🎉 Welcome to Premium!',
          'You now have access to all premium features.',
          [{ text: 'Awesome!', style: 'default' }]
        );
        return { success: true };
      } else {
        return { success: false, error: 'Purchase completed but entitlement not found' };
      }
    } catch (error: any) {
      if (!error.userCancelled) {
        Alert.alert('Purchase Error', error.message || 'Unable to complete purchase');
      }
      return { success: false, error };
    }
  };

  const restorePurchases = async (): Promise<{ success: boolean; error?: any }> => {
    try {
      const customerInfo = await Purchases.restorePurchases();
      setCustomerInfo(customerInfo);
      const isPro = customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
      setIsProUser(isPro);

      if (isPro) {
        Alert.alert('Success', 'Your purchases have been restored!');
        return { success: true };
      } else {
        Alert.alert('No Purchases Found', 'No previous purchases were found for this account.');
        return { success: false, error: 'No active subscriptions found' };
      }
    } catch (error: any) {
      Alert.alert('Restore Error', error.message || 'Unable to restore purchases');
      return { success: false, error };
    }
  };

  const getSubscriptionStatus = (): string => {
    if (!customerInfo) return 'Free';
    
    const entitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];
    if (!entitlement) return 'Free';

    const expirationDate = entitlement.expirationDate;
    if (!expirationDate) return 'Lifetime';

    const daysUntilExpiration = Math.ceil(
      (new Date(expirationDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntilExpiration <= 0) return 'Expired';
    if (daysUntilExpiration <= 7) return `Expires in ${daysUntilExpiration} days`;
    
    return 'Active';
  };

  const value: RevenueCatContextType = {
    isProUser,
    customerInfo,
    offerings,
    isLoading,
    purchasePackage,
    restorePurchases,
    getSubscriptionStatus,
  };

  return <RevenueCatContext.Provider value={value}>{children}</RevenueCatContext.Provider>;
}

export function useRevenueCat() {
  const context = useContext(RevenueCatContext);
  if (context === undefined) {
    throw new Error('useRevenueCat must be used within a RevenueCatProvider');
  }
  return context;
}
