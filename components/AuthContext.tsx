import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

type AuthContextType = {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  signUp: (email: string, password: string, name: string) => Promise<{ error: any }>;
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

    if (!error && data.user) {
      // Create user profile in database
      await supabase.from('profiles').insert({
        id: data.user.id,
        name: name,
        belt: 'White Belt',
        gym: 'Grapple house bjj',
        location: 'Manchester',
        joined_date: new Date().toISOString().split('T')[0],
      });
    }

    return { error };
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
