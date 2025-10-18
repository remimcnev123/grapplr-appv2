import React, { createContext, useContext, useState } from 'react';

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

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  };

  const value: UserContextType = { profile, updateProfile };
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
