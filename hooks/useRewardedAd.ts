import { useState, useEffect } from 'react';
import { Platform } from 'react-native';

// Check if AdMob is available (won't be in Expo Go)
let RewardedAd: any;
let RewardedAdEventType: any;
let TestIds: any;
let AdEventType: any;
let isAdMobAvailable = false;

try {
  const adModule = require('react-native-google-mobile-ads');
  RewardedAd = adModule.RewardedAd;
  RewardedAdEventType = adModule.RewardedAdEventType;
  TestIds = adModule.TestIds;
  AdEventType = adModule.AdEventType;
  isAdMobAvailable = true;
} catch (error) {
  console.log('AdMob module not available. Running in Expo Go mode.');
  isAdMobAvailable = false;
}

// Use test IDs for development, replace with real IDs in production
const getAdUnitId = () => {
  if (!isAdMobAvailable) return null;
  return __DEV__ 
    ? TestIds.REWARDED 
    : Platform.select({
        ios: 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyy', // Replace with your iOS AdMob ID
        android: 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyy', // Replace with your Android AdMob ID
      }) || TestIds.REWARDED;
};

export function useRewardedAd() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rewardedAd] = useState(() => {
    if (!isAdMobAvailable || !RewardedAd) return null;
    const adUnitId = getAdUnitId();
    return adUnitId ? RewardedAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: false,
    }) : null;
  });

  useEffect(() => {
    // Skip if AdMob is not available (Expo Go)
    if (!isAdMobAvailable || !rewardedAd) {
      console.log('AdMob not available - skipping ad setup');
      return;
    }

    // Load the ad when component mounts
    loadAd();

    // Set up event listeners
    const unsubscribeLoaded = rewardedAd.addAdEventListener(
      RewardedAdEventType.LOADED,
      () => {
        setIsLoaded(true);
        setIsLoading(false);
        setError(null);
      }
    );

    const unsubscribeEarned = rewardedAd.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      (reward: any) => {
        console.log('User earned reward:', reward);
      }
    );

    const unsubscribeClosed = rewardedAd.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        // Reload ad after it's closed for next time
        loadAd();
      }
    );

    const unsubscribeError = rewardedAd.addAdEventListener(
      AdEventType.ERROR,
      (error: any) => {
        console.error('Rewarded ad error:', error);
        setError(error.message || 'Failed to load ad');
        setIsLoading(false);
        setIsLoaded(false);
      }
    );

    // Cleanup
    return () => {
      unsubscribeLoaded();
      unsubscribeEarned();
      unsubscribeClosed();
      unsubscribeError();
    };
  }, []);

  const loadAd = () => {
    if (!isAdMobAvailable || !rewardedAd) {
      return; // Skip in Expo Go
    }
    if (!isLoading && !isLoaded) {
      setIsLoading(true);
      setError(null);
      rewardedAd.load();
    }
  };

  const showAd = (): Promise<boolean> => {
    return new Promise((resolve) => {
      // In Expo Go, skip ad and allow access (for development)
      if (!isAdMobAvailable || !rewardedAd) {
        console.log('AdMob not available - bypassing ad requirement for development');
        resolve(true); // Allow access in development
        return;
      }

      if (!isLoaded) {
        setError('Ad not loaded yet. Please try again.');
        resolve(false);
        return;
      }

      // Set up one-time listeners for this ad show
      const unsubscribeEarned = rewardedAd.addAdEventListener(
        RewardedAdEventType.EARNED_REWARD,
        () => {
          unsubscribeEarned();
          resolve(true);
        }
      );

      const unsubscribeClosed = rewardedAd.addAdEventListener(
        AdEventType.CLOSED,
        () => {
          unsubscribeClosed();
          // If ad was closed without earning reward
          resolve(false);
        }
      );

      try {
        rewardedAd.show();
        setIsLoaded(false);
      } catch (error) {
        console.error('Error showing ad:', error);
        setError('Failed to show ad');
        unsubscribeEarned();
        unsubscribeClosed();
        resolve(false);
      }
    });
  };

  return {
    isLoaded,
    isLoading,
    error,
    showAd,
    loadAd,
  };
}
