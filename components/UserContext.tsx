import React, { createContext, useContext, useState, useEffect } from 'react';
import { getUserProfile, createUserProfile, updateUserProfile as dbUpdateProfile } from '@/database/userService';
import { openDatabase } from '@/database/db';
import { createOrUpdateProfile, getProfile } from '@/database/supabaseSocialService';
import { supabase } from '@/lib/supabase';

export type UserProfile = {
  name: string;
  belt: string;
  gym: string;
  gymId?: string | null; // UUID foreign key to gyms table
  location: string;
  joinedDate: string;
  isPublic: boolean;
  profilePicture?: string; // URI to profile picture
  accountType?: 'grappler' | 'gym'; // Account type
};

export type UserContextType = {
  profile: UserProfile;
  updateProfile: (updates: Partial<UserProfile>) => void;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Demo User',
    belt: 'White Belt - 2 Stripes',
    gym: 'BJJ London',
    location: 'London',
    joinedDate: 'Oct 2025',
    isPublic: true,
    accountType: 'grappler'
  });

  // Load profile from database on mount and when auth state changes
  useEffect(() => {
    let mounted = true;
    
    const init = async () => {
      try {
        await openDatabase();
        
        // Get current authenticated user
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          // User logged out - reset to default profile
          console.log('🔄 User logged out, resetting profile to default');
          if (mounted) {
            setProfile({
              name: 'Demo User',
              belt: 'White Belt - 2 Stripes',
              gym: 'BJJ London',
              location: 'London',
              joinedDate: 'Oct 2025',
              isPublic: true,
              accountType: 'grappler'
            });
          }
          return;
        }
        
        if (user) {
          // Try to load from Supabase first (cross-device sync)
          const supabaseProfile = await getProfile().catch(() => null);
          
          if (supabaseProfile && mounted) {
            // Supabase profile exists - use it
            console.log('📥 Loading profile from Supabase:', { 
              accountType: supabaseProfile.accountType, 
              gym: supabaseProfile.gym,
              gymId: supabaseProfile.gymId 
            });
            setProfile({
              name: supabaseProfile.name,
              belt: supabaseProfile.belt,
              gym: supabaseProfile.gym,
              gymId: supabaseProfile.gymId, // CRITICAL: Load gymId for gym owners
              location: supabaseProfile.location,
              joinedDate: supabaseProfile.joinedDate,
              isPublic: supabaseProfile.isPublic,
              profilePicture: supabaseProfile.profilePicture,
              accountType: supabaseProfile.accountType
            });
            // Also update local SQLite
            await dbUpdateProfile({
              name: supabaseProfile.name,
              belt: supabaseProfile.belt,
              gym: supabaseProfile.gym,
              location: supabaseProfile.location,
              joinedDate: supabaseProfile.joinedDate,
              isPublic: supabaseProfile.isPublic,
              profilePicture: supabaseProfile.profilePicture,
              accountType: supabaseProfile.accountType
            }).catch(() => {});
            return;
          } else {
            // No Supabase profile - migrate from local
            console.log('🔄 Migrating existing user to Supabase...');
            const localProfile = await getUserProfile();
            
            if (localProfile && mounted) {
              // Create Supabase profile from local data
              try {
                await createOrUpdateProfile({
                  name: localProfile.name,
                  belt: localProfile.belt,
                  gym: localProfile.gym,
                  location: localProfile.location,
                  joinedDate: localProfile.joinedDate,
                  isPublic: localProfile.isPublic ?? true,
                  profilePicture: localProfile.profilePicture,
                  accountType: localProfile.accountType || 'grappler'
                });
                console.log('✅ User migrated to Supabase successfully!');
              } catch (error) {
                console.error('❌ Failed to migrate user to Supabase:', error);
              }
              
              // Use local profile
              setProfile({
                name: localProfile.name,
                belt: localProfile.belt,
                gym: localProfile.gym,
                location: localProfile.location,
                joinedDate: localProfile.joinedDate,
                isPublic: localProfile.isPublic ?? true,
                profilePicture: localProfile.profilePicture,
                accountType: localProfile.accountType || 'grappler'
              });
              return;
            }
          }
        }
        
        // Fallback to local SQLite
        const loadedProfile = await getUserProfile();
        
        if (loadedProfile && mounted) {
          setProfile({
            name: loadedProfile.name,
            belt: loadedProfile.belt,
            gym: loadedProfile.gym,
            location: loadedProfile.location,
            joinedDate: loadedProfile.joinedDate,
            isPublic: loadedProfile.isPublic ?? true,
            profilePicture: loadedProfile.profilePicture,
            accountType: loadedProfile.accountType || 'grappler'
          });
        } else if (!loadedProfile && mounted) {
          // Create default grappler profile if none exists
          await createUserProfile({
            name: 'Demo User',
            belt: 'White Belt - 2 Stripes',
            gym: 'BJJ London',
            location: 'London',
            joinedDate: 'Oct 2025',
            isPublic: true,
            accountType: 'grappler'
          });
          // Update state with default profile
          setProfile({
            name: 'Demo User',
            belt: 'White Belt - 2 Stripes',
            gym: 'BJJ London',
            location: 'London',
            joinedDate: 'Oct 2025',
            isPublic: true,
            accountType: 'grappler'
          });
        }
      } catch (error) {
        console.error('Failed to load user profile:', error);
      }
    };
    
    init();
    
    // Listen for auth state changes to reload profile when user changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔄 Auth state changed:', event, session?.user?.email);
      
      // Reload profile when user signs in or changes
      if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        await init();
      }
      
      // Clear profile when user signs out
      if (event === 'SIGNED_OUT') {
        await init(); // Will reset to default profile
      }
    });
    
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const updateProfile = async (updates: Partial<UserProfile>) => {
    try {
      // CRITICAL: Prevent gym owners from changing their linked gym
      // Gym owners are permanently linked to one gym during signup
      if (profile.accountType === 'gym' && updates.gym && updates.gym !== profile.gym) {
        console.warn('Cannot change gym for gym account type. Gym is permanently linked during signup.');
        // Remove gym from updates to prevent change
        const { gym, ...safeUpdates } = updates;
        updates = safeUpdates;
      }

      // Update local SQLite
      await dbUpdateProfile(updates);
      setProfile(prev => ({ ...prev, ...updates }));
      
      // Sync to Supabase for cross-device access
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const updatedProfile = { ...profile, ...updates };
        console.log('💾 Saving profile to Supabase:', {
          accountType: updatedProfile.accountType,
          gym: updatedProfile.gym,
          gymId: updatedProfile.gymId
        });
        await createOrUpdateProfile({
          name: updatedProfile.name,
          belt: updatedProfile.belt,
          gym: updatedProfile.gym,
          gymId: updatedProfile.gymId, // CRITICAL: Save gymId for gym owners
          location: updatedProfile.location,
          joinedDate: updatedProfile.joinedDate,
          isPublic: updatedProfile.isPublic,
          profilePicture: updatedProfile.profilePicture,
          accountType: updatedProfile.accountType || 'grappler'
        }).catch(err => console.error('Supabase sync error:', err));
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  // Account type switching has been disabled. Users must use separate accounts/emails for grappler vs gym.

  const value: UserContextType = { profile, updateProfile };
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
