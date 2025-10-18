import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SessionsProvider } from '@/components/SessionsContext';
import { CommunityProvider } from '@/components/CommunityContext';
import { UserProvider } from '@/components/UserContext';

export default function RootLayout() {
  return (
    <UserProvider>
      <SessionsProvider>
        <CommunityProvider>
          <StatusBar style="dark" />
      <Tabs screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: { height: 64, paddingBottom: 10 },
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
      </Tabs>
        </CommunityProvider>
      </SessionsProvider>
    </UserProvider>
  );
}
