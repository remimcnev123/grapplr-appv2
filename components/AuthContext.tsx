import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

type AuthContextType = {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  signUp: (email: string, password: string, name: string) => Promise<{ error: any; data: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signInWithGoogle: () => Promise<{ error: any }>;
  signInWithApple: () => Promise<{ error: any }>;
  signInWithFacebook: () => Promise<{ error: any }>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }: { data: { session: Session | null } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: string, session: Session | null) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, name: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name,
        },
      },
    });

    // DO NOT create profile here - it will fail due to RLS
    // Profile must be created AFTER email verification when user has an active session
    // The profile will be created on first login by the respective auth screens

    return { error, data }; // Return both error and data
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signInWithGoogle = async () => {
    console.log('[AuthContext] signInWithGoogle called');
    const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
    console.log('[AuthContext] Google OAuth response:', { data, error });
    return { error };
  };

  const signInWithApple = async () => {
    console.log('[AuthContext] signInWithApple called');
    const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'apple' });
    console.log('[AuthContext] Apple OAuth response:', { data, error });
    return { error };
  };

  const signInWithFacebook = async () => {
    console.log('[AuthContext] signInWithFacebook called');
    const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'facebook' });
    console.log('[AuthContext] Facebook OAuth response:', { data, error });
    return { error };
  };

  const signOut = async () => {
    // Import deleteUserProfile to clear local database
    const { deleteUserProfile } = await import('@/database/userService');
    await deleteUserProfile();
    await supabase.auth.signOut();
  };

  const value: AuthContextType = {
    session,
    user,
    isLoading,
    signUp,
    signIn,
    signInWithGoogle,
    signInWithApple,
    signInWithFacebook,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
