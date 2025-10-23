import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SessionsProvider } from '@/components/SessionsContext';
import { CommunityProvider } from '@/components/CommunityContext';
import { ActivityIndicator, View } from 'react-native';
import { UserProvider, useUser } from '@/components/UserContext';
import { ThemeProvider, useTheme } from '@/components/ThemeContext';
import { AuthProvider, useAuth } from '@/components/AuthContext';
import { RevenueCatProvider } from '@/components/RevenueCatContext';
import { SocialProvider } from '@/components/SocialContext';
import React, { useState, useEffect } from 'react';
import { router, useSegments, usePathname } from 'expo-router';

function TabsLayoutInner() {
  const { colors, isDark } = useTheme();
  const pathname = usePathname();
  const { user } = useAuth();
  const hideTabBar = !user || pathname === '/login' || pathname === '/welcome' || pathname === '/gym-auth' || pathname === '/account-type';
  
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Tabs screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: hideTabBar ? { display: 'none' } : { 
          height: 64, 
          paddingBottom: 10,
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border
        },
        tabBarLabelStyle: { fontSize: 12 }
      }}>
        {/* Grappler tabs only - gym has its own layout */}
        <Tabs.Screen name="index" options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="stats-chart" size={size} color={color} />
          )
        }} />
        <Tabs.Screen name="library" options={{
          title: 'Library',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="book" size={size} color={color} />
          )
        }} />
        <Tabs.Screen name="community" options={{
          title: 'Community',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people" size={size} color={color} />
          )
        }} />
        <Tabs.Screen name="profile" options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          )
        }} />
        <Tabs.Screen name="more" options={{
          title: 'More',
          tabBarIcon: ({ color, size}) => (
            <Ionicons name="ellipsis-horizontal" size={size} color={color} />
          )
        }} />
        <Tabs.Screen 
          name="leaderboard" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="log-session" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="settings" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="login" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="ai-analysis" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="subscription" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="analysis-history" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="analysis-results" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="terms" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="privacy" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="badges" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="user-profile" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="analysis-loading" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="messages" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="account-type" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="gym-signup" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="gym-dashboard" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="gym-events" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="gym-features" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="gym-members" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="gym-settings" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="gym-app" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="welcome" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="gym-auth" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="(gym)" 
          options={{ href: null }} 
        />
        <Tabs.Screen 
          name="gym-schedule" 
          options={{ href: null }} 
        />
      </Tabs>
    </>
  );
}

function GymTabsLayout() {
  const { colors, isDark } = useTheme();
  const pathname = usePathname();
  const { user } = useAuth();
  const hideTabBar = !user || pathname === '/login' || pathname === '/welcome' || pathname === '/gym-auth' || pathname === '/account-type';
  
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Tabs screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.success,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: hideTabBar ? { display: 'none' } : { 
          height: 64, 
          paddingBottom: 10,
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border
        },
        tabBarLabelStyle: { fontSize: 12 }
      }}>
        <Tabs.Screen 
          name="gym-dashboard"
          options={{
            title: 'Dashboard',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="stats-chart" size={size} color={color} />
            )
          }} 
        />
        <Tabs.Screen 
          name="gym-events"
          options={{
            title: 'Events',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="calendar" size={size} color={color} />
            )
          }} 
        />
        <Tabs.Screen 
          name="gym-members"
          options={{
            title: 'Members',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="people" size={size} color={color} />
            )
          }} 
        />
        <Tabs.Screen 
          name="gym-features"
          options={{
            title: 'Features',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="grid" size={size} color={color} />
            )
          }} 
        />
        <Tabs.Screen 
          name="gym-settings"
          options={{
            title: 'Settings',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="settings" size={size} color={color} />
            )
          }} 
        />
        {/* Hide all grappler screens */}
        <Tabs.Screen name="index" options={{ href: null }} />
        <Tabs.Screen name="library" options={{ href: null }} />
        <Tabs.Screen name="community" options={{ href: null }} />
        <Tabs.Screen name="profile" options={{ href: null }} />
        <Tabs.Screen name="more" options={{ href: null }} />
        <Tabs.Screen name="leaderboard" options={{ href: null }} />
        <Tabs.Screen name="log-session" options={{ href: null }} />
        <Tabs.Screen name="settings" options={{ href: null }} />
        <Tabs.Screen name="subscription" options={{ href: null }} />
        <Tabs.Screen name="ai-analysis" options={{ href: null }} />
        <Tabs.Screen name="analysis-history" options={{ href: null }} />
        <Tabs.Screen name="user-profile" options={{ href: null }} />
        <Tabs.Screen name="messages" options={{ href: null }} />
        <Tabs.Screen name="account-type" options={{ href: null }} />
        <Tabs.Screen name="gym-signup" options={{ href: null }} />
        <Tabs.Screen name="gym-app" options={{ href: null }} />
        <Tabs.Screen name="welcome" options={{ href: null }} />
        <Tabs.Screen name="gym-auth" options={{ href: null }} />
        <Tabs.Screen name="login" options={{ href: null }} />
        <Tabs.Screen name="badges" options={{ href: null }} />
        <Tabs.Screen name="privacy" options={{ href: null }} />
        <Tabs.Screen name="terms" options={{ href: null }} />
        <Tabs.Screen name="analysis-loading" options={{ href: null }} />
        <Tabs.Screen name="analysis-results" options={{ href: null }} />
        <Tabs.Screen name="(gym)" options={{ href: null }} />
        <Tabs.Screen name="gym-schedule" options={{ href: null }} />
      </Tabs>
    </>
  );
}

function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const { profile } = useUser();
  const { colors } = useTheme();
  const segments = useSegments();
  const [hasRedirected, setHasRedirected] = useState(false);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === 'start' || segments[0] === 'grappler-auth' || segments[0] === 'gym-owner-auth' || segments[0] === 'login' || segments[0] === 'welcome' || segments[0] === 'gym-auth' || segments[0] === 'gym-signup' || segments[0] === 'account-type';
    const inGymGroup = segments[0] === 'gym-dashboard' || segments[0] === 'gym-members' || segments[0] === 'gym-events' || segments[0] === 'gym-features' || segments[0] === 'gym-settings';
    const inGrapplerGroup = segments[0] === '' || segments[0] === 'index' || segments[0] === 'library' || segments[0] === 'community' || segments[0] === 'profile';

    // If not authenticated and not in auth flow, redirect to start screen
    if (!user && !inAuthGroup && !hasRedirected) {
      console.log('🚪 Not authenticated, redirecting to start');
      setHasRedirected(true);
      router.push('/start');
      return;
    }

    // CRITICAL: Automatic redirect after login based on account type
    // BUT: Don't redirect if user is actively in auth flow choosing/signing up
    if (user && profile && !hasRedirected && !inAuthGroup) {
      const accountType = profile.accountType;
      console.log('🔍 AuthGate check:', { 
        accountType, 
        inGymGroup, 
        inGrapplerGroup, 
        currentSegment: segments[0]
      });
      
      // If gym owner is in grappler section, redirect to gym dashboard
      if (accountType === 'gym' && !inGymGroup) {
        console.log('🏢 Redirecting gym owner to gym dashboard');
        setHasRedirected(true);
        router.replace('/gym-dashboard');
        return;
      }
      
      // If grappler is in gym section, redirect to grappler dashboard
      if (accountType === 'grappler' && !inGrapplerGroup) {
        console.log('✅ Redirecting grappler to dashboard');
        setHasRedirected(true);
        router.replace('/');
        return;
      }
    }
  }, [user, isLoading, segments, profile, hasRedirected]);

  // Reset redirect flag when user logs out
  useEffect(() => {
    if (!user) {
      setHasRedirected(false);
    }
  }, [user]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return <>{children}</>;
}

function LayoutSelector() {
  const { profile } = useUser();
  const { user } = useAuth();
  const [layoutType, setLayoutType] = useState<'grappler' | 'gym'>('grappler');

  // Update layout type when profile or user changes
  useEffect(() => {
    if (user && profile?.accountType) {
      console.log('🎨 Setting layout type to:', profile.accountType, {
        name: profile.name,
        gym: profile.gym,
        gymId: profile.gymId
      });
      setLayoutType(profile.accountType as 'grappler' | 'gym');
    } else if (!user) {
      // Reset to grappler when user signs out
      console.log('🔄 User logged out, resetting to grappler layout');
      setLayoutType('grappler');
    }
  }, [user, profile?.accountType]);

  // Show gym layout for gym accounts, grappler layout for grapplers
  if (layoutType === 'gym') {
    return (
      <SocialProvider>
        <SessionsProvider>
          <CommunityProvider>
            <GymTabsLayout />
          </CommunityProvider>
        </SessionsProvider>
      </SocialProvider>
    );
  }

  return (
    <SocialProvider>
      <SessionsProvider>
        <CommunityProvider>
          <TabsLayoutInner />
        </CommunityProvider>
      </SessionsProvider>
    </SocialProvider>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <UserProvider>
          <RevenueCatProvider>
            <AuthGate>
              <LayoutSelector />
            </AuthGate>
          </RevenueCatProvider>
        </UserProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
