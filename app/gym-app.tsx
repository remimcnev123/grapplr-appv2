import { Tabs, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeContext';
import { useUser } from '@/components/UserContext';
import { useEffect } from 'react';

export default function GymAppLayout() {
  const { colors, isDark } = useTheme();
  const { profile } = useUser();
  const router = useRouter();

  // Redirect non-gym accounts back to main app
  useEffect(() => {
    if (profile.accountType !== 'gym') {
      router.replace('/');
    }
  }, [profile.accountType]);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Tabs screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { 
          height: 64, 
          paddingBottom: 10,
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border
        },
        tabBarLabelStyle: { fontSize: 12 }
      }}>
        <Tabs.Screen 
          name="index"
          options={{
            title: 'Dashboard',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="stats-chart" size={size} color={color} />
            )
          }} 
        />
        <Tabs.Screen 
          name="events"
          options={{
            title: 'Events',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="calendar" size={size} color={color} />
            )
          }} 
        />
        <Tabs.Screen 
          name="members"
          options={{
            title: 'Members',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="people" size={size} color={color} />
            )
          }} 
        />
        <Tabs.Screen 
          name="features"
          options={{
            title: 'Features',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="grid" size={size} color={color} />
            )
          }} 
        />
        <Tabs.Screen 
          name="settings"
          options={{
            title: 'Settings',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="settings" size={size} color={color} />
            )
          }} 
        />
      </Tabs>
    </>
  );
}
