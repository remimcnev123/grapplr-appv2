import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeContext';
import { useUser } from '@/components/UserContext';
import { useAuth } from '@/components/AuthContext';
import { useRouter, Redirect } from 'expo-router';
import { useState } from 'react';

export default function GymSettingsScreen() {
  const { colors, isDark, setTheme } = useTheme();
  const { profile } = useUser();
  const { signOut, user } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState(true);

  if (profile.accountType !== 'gym') {
    return <Redirect href="/" />;
  }

  // Account type switching has been removed - users must use separate emails for different account types

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: async () => {
            await signOut();
            router.replace('/login');
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
        {/* Gym Info */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <View style={styles.gymHeader}>
            <View style={[styles.gymIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="business" size={32} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.gymName, { color: colors.text }]}>{profile.gym}</Text>
              <Text style={[styles.gymType, { color: colors.textSecondary }]}>Gym Account</Text>
            </View>
          </View>
        </View>

        {/* Preferences */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Preferences</Text>
          
          <View style={styles.settingRow}>
            <Ionicons name="notifications" size={20} color={colors.primary} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>Push Notifications</Text>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: colors.border, true: colors.primary + '99' }}
              thumbColor={notifications ? colors.primary : colors.inputBackground}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <View style={styles.settingRow}>
            <Ionicons name="moon" size={20} color={colors.primary} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>Dark Mode</Text>
            <Switch
              value={isDark}
              onValueChange={setTheme}
              trackColor={{ false: colors.border, true: colors.primary + '99' }}
              thumbColor={isDark ? colors.primary : colors.inputBackground}
            />
          </View>
        </View>

        {/* Account */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Account</Text>
          
          <TouchableOpacity style={styles.settingRow}>
            <Ionicons name="mail" size={20} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingLabel, { color: colors.text }]}>Email</Text>
              <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
                {user?.email || 'Not logged in'}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <View style={styles.settingRow}>
            <Ionicons name="business" size={20} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingLabel, { color: colors.text }]}>Account Type</Text>
              <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>Gym Account</Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <TouchableOpacity style={styles.settingRow} onPress={handleLogout}>
            <Ionicons name="log-out" size={20} color={colors.error} />
            <Text style={[styles.settingLabel, { color: colors.error }]}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 28, fontWeight: '900', paddingHorizontal: 16, paddingBottom: 16 },
  section: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: 16 },
  gymHeader: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  gymIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center'
  },
  gymName: { fontSize: 20, fontWeight: '900', marginBottom: 4 },
  gymType: { fontSize: 14 },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12
  },
  settingLabel: { flex: 1, fontSize: 16, fontWeight: '600' },
  settingSubtitle: { fontSize: 13, marginTop: 2 },
  divider: { height: 1, marginVertical: 8 }
});
