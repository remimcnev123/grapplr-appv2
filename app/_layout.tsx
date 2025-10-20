import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { View, ActivityIndicator } from 'react-native';
import { SessionsProvider } from '@/components/SessionsContext';
import { CommunityProvider } from '@/components/CommunityContext';
import { UserProvider } from '@/components/UserContext';
import { ThemeProvider, useTheme } from '@/components/ThemeContext';
import { AuthProvider, useAuth } from '@/components/AuthContext';
import { RevenueCatProvider } from '@/components/RevenueCatContext';
import { useEffect } from 'react';
import { router, useSegments, usePathname } from 'expo-router';

function TabsLayout() {
  const { colors, isDark } = useTheme();
  const pathname = usePathname();
  const isLoginScreen = pathname === '/login';
  
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Tabs screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: isLoginScreen ? { display: 'none' } : { 
          height: 64, 
          paddingBottom: 10,
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border
        },
        tabBarLabelStyle: { fontSize: 12 }
      }}>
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
          tabBarIcon: ({ color, size }) => (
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
      </Tabs>
    </>
  );
}

function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const { colors } = useTheme();
  const segments = useSegments();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === 'login';

    if (!user && !inAuthGroup) {
      // Redirect to login if not authenticated
      router.replace('/login');
    } else if (user && inAuthGroup) {
      // Redirect to app if authenticated
      router.replace('/');
    }
  }, [user, isLoading, segments]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  useEffect(() => {
    // Initialize AdMob only if the native module is available (development build)
    const initializeAdMob = async () => {
      try {
        // Dynamically import to prevent Expo Go crashes
        const mobileAds = require('react-native-google-mobile-ads').default;
        const adapterStatuses = await mobileAds().initialize();
        console.log('AdMob initialized:', adapterStatuses);
      } catch (error) {
        console.log('AdMob not available (Expo Go). Use a development build to test ads.');
      }
    };
    
    initializeAdMob();
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <RevenueCatProvider>
          <AuthGate>
            <UserProvider>
              <SessionsProvider>
                <CommunityProvider>
                  <TabsLayout />
                </CommunityProvider>
              </SessionsProvider>
            </UserProvider>
          </AuthGate>
        </RevenueCatProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
