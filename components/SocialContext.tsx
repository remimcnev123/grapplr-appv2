import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import * as SocialService from '@/database/socialService';
import * as SupabaseSocial from '@/database/supabaseSocialService';
import * as BadgesService from '@/database/badgesService';
import { openDatabase } from '@/database/db';

export type SocialStats = {
  followersCount: number;
  followingCount: number;
  friendsCount: number;
};

export type UserBadge = {
  badgeId: string;
  earnedAt: string;
};

export type SocialContextType = {
  socialStats: SocialStats;
  userBadges: UserBadge[];
  isFollowing: (userId: string) => Promise<boolean>;
  followUser: (userId: string) => Promise<void>;
  unfollowUser: (userId: string) => Promise<void>;
  areFriends: (userId: string) => Promise<boolean>;
  searchUsers: (query: string) => Promise<SocialService.UserProfile[]>;
  getUserProfile: (userId: string) => Promise<SocialService.UserProfile | null>;
  getUserStats: (userId: string) => Promise<SocialStats>;
  refreshStats: () => Promise<void>;
  refreshBadges: () => Promise<void>;
  checkBadges: () => Promise<void>;
};

const SocialContext = createContext<SocialContextType | undefined>(undefined);

export function SocialProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [socialStats, setSocialStats] = useState<SocialStats>({
    followersCount: 0,
    followingCount: 0,
    friendsCount: 0
  });
  const [userBadges, setUserBadges] = useState<UserBadge[]>([]);

  // Initialize database and sync user
  useEffect(() => {
    if (user?.id) {
      initializeUser();
      loadStats();
      loadBadges();
    }
  }, [user?.id]);

  const initializeUser = async () => {
    if (!user?.id) return;
    
    try {
      await openDatabase();
      
      // Seed mock users for testing (only on first run)
      const { seedMockUsers } = await import('@/database/seedMockUsers');
      await seedMockUsers();
      
      // Sync current user to social_users table
      await SocialService.createOrUpdateSocialUser({
        userId: user.id,
        name: (user.user_metadata?.name || user.email?.split('@')[0] || 'User'),
        belt: 'White Belt', // TODO: Get from UserContext
        gym: 'BJJ Gym', // TODO: Get from UserContext
        location: 'Location', // TODO: Get from UserContext
        isPublic: true // TODO: Get from UserContext
      });
    } catch (error) {
      console.error('Failed to initialize social user:', error);
    }
  };

  const loadStats = async () => {
    if (!user?.id) return;
    
    try {
      const stats = await SocialService.getSocialStats(user.id);
      setSocialStats(stats);
    } catch (error) {
      console.error('Failed to load social stats:', error);
    }
  };

  const loadBadges = async () => {
    if (!user?.id) return;
    
    try {
      const badges = await BadgesService.getUserBadges(user.id);
      setUserBadges(badges);
    } catch (error) {
      console.error('Failed to load badges:', error);
    }
  };

  const checkBadges = async () => {
    if (!user?.id) return;
    
    try {
      // Check training badges
      await BadgesService.checkAndAwardTrainingBadges(user.id);
      
      // Check social badges
      await BadgesService.checkAndAwardSocialBadges(
        user.id,
        socialStats.followersCount,
        socialStats.friendsCount
      );
      
      // Reload badges
      await loadBadges();
    } catch (error) {
      console.error('Failed to check badges:', error);
    }
  };

  const isFollowingUser = async (targetUserId: string): Promise<boolean> => {
    if (!user?.id) return false;
    try {
      // Try Supabase first for cross-device sync
      return await SupabaseSocial.isFollowing(targetUserId);
    } catch {
      // Fallback to local
      return await SocialService.isFollowing(user.id, targetUserId);
    }
  };

  const followUserFunc = async (targetUserId: string): Promise<void> => {
    if (!user?.id) return;
    
    try {
      // Use Supabase for cross-device sync
      await SupabaseSocial.followUser(targetUserId);
    } catch (error) {
      console.error('Supabase follow error:', error);
      // Fallback to local
      await SocialService.followUser(user.id, targetUserId);
    }
    await loadStats();
    await checkBadges();
  };

  const unfollowUserFunc = async (targetUserId: string): Promise<void> => {
    if (!user?.id) return;
    
    try {
      // Use Supabase for cross-device sync
      await SupabaseSocial.unfollowUser(targetUserId);
    } catch (error) {
      console.error('Supabase unfollow error:', error);
      // Fallback to local
      await SocialService.unfollowUser(user.id, targetUserId);
    }
    await loadStats();
  };

  const areFriendsFunc = async (targetUserId: string): Promise<boolean> => {
    if (!user?.id) return false;
    try {
      return await SupabaseSocial.areFriends(targetUserId);
    } catch {
      return await SocialService.areFriends(user.id, targetUserId);
    }
  };

  const searchUsers = async (query: string): Promise<SocialService.UserProfile[]> => {
    try {
      // Use Supabase for cross-device user discovery
      const supabaseUsers = await SupabaseSocial.searchUsers(query);
      return supabaseUsers.map(u => ({
        id: 0, // Not used
        userId: u.id,
        name: u.name,
        belt: u.belt,
        gym: u.gym,
        location: u.location,
        isPublic: u.isPublic
      }));
    } catch (error) {
      console.error('Supabase search error:', error);
      // Fallback to local
      return await SocialService.searchUsers(query);
    }
  };

  const getUserProfile = async (userId: string): Promise<SocialService.UserProfile | null> => {
    try {
      const supabaseProfile = await SupabaseSocial.getProfile(userId);
      if (supabaseProfile) {
        return {
          id: 0,
          userId: supabaseProfile.id,
          name: supabaseProfile.name,
          belt: supabaseProfile.belt,
          gym: supabaseProfile.gym,
          location: supabaseProfile.location,
          isPublic: supabaseProfile.isPublic
        };
      }
    } catch (error) {
      console.error('Supabase profile error:', error);
    }
    return await SocialService.getUserByUserId(userId);
  };

  const getUserStats = async (userId: string): Promise<SocialStats> => {
    try {
      return await SupabaseSocial.getSocialStats(userId);
    } catch {
      return await SocialService.getSocialStats(userId);
    }
  };

  const refreshStats = async () => {
    await loadStats();
  };

  const refreshBadges = async () => {
    await loadBadges();
  };

  const value: SocialContextType = {
    socialStats,
    userBadges,
    isFollowing: isFollowingUser,
    followUser: followUserFunc,
    unfollowUser: unfollowUserFunc,
    areFriends: areFriendsFunc,
    searchUsers,
    getUserProfile,
    getUserStats,
    refreshStats,
    refreshBadges,
    checkBadges
  };

  return <SocialContext.Provider value={value}>{children}</SocialContext.Provider>;
}

export function useSocial() {
  const ctx = useContext(SocialContext);
  if (!ctx) throw new Error('useSocial must be used within SocialProvider');
  return ctx;
}
