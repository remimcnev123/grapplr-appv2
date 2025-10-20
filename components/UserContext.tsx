import React, { createContext, useContext, useState, useEffect } from 'react';
import { getUserProfile, createUserProfile, updateUserProfile as dbUpdateProfile } from '@/database/userService';
import { openDatabase } from '@/database/db';

export type UserProfile = {
  name: string;
  belt: string;
  gym: string;
  location: string;
  joinedDate: string;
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
    joinedDate: 'Oct 2025'
  });

  // Load profile from database on mount
  useEffect(() => {
    let mounted = true;
    
    const init = async () => {
      try {
        await openDatabase();
        const loadedProfile = await getUserProfile();
        
        if (loadedProfile && mounted) {
          setProfile({
            name: loadedProfile.name,
            belt: loadedProfile.belt,
            gym: loadedProfile.gym,
            location: loadedProfile.location,
            joinedDate: loadedProfile.joinedDate
          });
        } else if (!loadedProfile && mounted) {
          // Create default profile if none exists
          await createUserProfile({
            name: 'Demo User',
            belt: 'White Belt - 2 Stripes',
            gym: 'BJJ London',
            location: 'London',
            joinedDate: 'Oct 2025'
          });
        }
      } catch (error) {
        console.error('Failed to load user profile:', error);
      }
    };
    
    init();
    
    return () => {
      mounted = false;
    };
  }, []);

  const updateProfile = async (updates: Partial<UserProfile>) => {
    try {
      await dbUpdateProfile(updates);
      setProfile(prev => ({ ...prev, ...updates }));
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  const value: UserContextType = { profile, updateProfile };
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
