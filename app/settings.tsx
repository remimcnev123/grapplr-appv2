import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Linking, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
// @ts-ignore
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import { useAuth } from '@/components/AuthContext';
import { useUser } from '@/components/UserContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, isDark, setTheme } = useTheme();
  const { signOut, user } = useAuth();
  const { profile, updateProfile } = useUser();
  const [notifications, setNotifications] = useState(true);
  const [analytics, setAnalytics] = useState(true);
  const [isPublicProfile, setIsPublicProfile] = useState(profile.isPublic);

  // Sync local state with profile
  useEffect(() => {
    setIsPublicProfile(profile.isPublic);
  }, [profile.isPublic]);

  const handleProfilePrivacyToggle = (value: boolean) => {
    setIsPublicProfile(value);
    updateProfile({ isPublic: value });
  };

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
            router.replace('/welcome');
          }
        }
      ]
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will clear temporary data and free up storage. Your sessions and profile data will not be affected.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              // Clear specific cache items (not user data)
              await AsyncStorage.removeItem('cached_analysis');
              await AsyncStorage.removeItem('temp_videos');
              Alert.alert('Success', 'Cache cleared successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear cache');
            }
          }
        }
      ]
    );
  };

  const handleSendFeedback = () => {
    const email = 'grapplrz@gmail.com';
    const subject = 'Grapplr App Feedback';
    const body = `Hi Grapplr Team,\n\nI have some feedback about the app:\n\n[Your feedback here]\n\nApp Version: 1.0.0\nDevice: ${Platform.OS}`;
    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    Linking.openURL(mailtoUrl).catch(() => {
      Alert.alert('Error', 'Could not open email client. Please email us at grapplrz@gmail.com');
    });
  };

  const handleRateApp = () => {
    // App store URLs (update with actual app IDs when published)
    const appStoreUrl = Platform.select({
      ios: 'https://apps.apple.com/app/id123456789', // Replace with actual App Store ID
      android: 'https://play.google.com/store/apps/details?id=com.grapplr', // Replace with actual package name
    });

    if (appStoreUrl) {
      Linking.openURL(appStoreUrl).catch(() => {
        Alert.alert('Coming Soon', 'App store rating will be available once the app is published!');
      });
    } else {
      Alert.alert('Coming Soon', 'App store rating will be available once the app is published!');
    }
  };

  const handleHelp = () => {
    Alert.alert(
      'Help & FAQs',
      'Common Questions:\n\n' +
      'Q: How do I log a training session?\n' +
      'A: Tap the + button on the dashboard.\n\n' +
      'Q: How does AI analysis work?\n' +
      'A: Record your technique and our AI will analyze it.\n\n' +
      'Q: How do I track my progress?\n' +
      'A: Check your dashboard for stats and trends.\n\n' +
      'Need more help? Email us at grapplrz@gmail.com',
      [{ text: 'Got it' }, { text: 'Contact Support', onPress: handleSendFeedback }]
    );
  };

  const handleUnits = () => {
    Alert.alert(
      'Measurement Units',
      'Choose your preferred measurement system',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Metric (kg, cm)', onPress: () => Alert.alert('Success', 'Units set to Metric') },
        { text: 'Imperial (lbs, ft)', onPress: () => Alert.alert('Success', 'Units set to Imperial') }
      ]
    );
  };

  const handleLanguage = () => {
    Alert.alert(
      'Language',
      'Select your preferred language',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'English', onPress: () => Alert.alert('Success', 'Language set to English') },
        { text: 'More languages coming soon!', style: 'default' }
      ]
    );
  };

  // Account type switching has been removed - users must use separate emails for different account types

  const settingsSections = [
    {
      title: 'Preferences',
      items: [
        { id: 'publicProfile', label: 'Public Profile', value: isPublicProfile, onToggle: handleProfilePrivacyToggle, icon: 'eye', description: 'Show your profile on leaderboards and challenges' },
        { id: 'notifications', label: 'Push Notifications', value: notifications, onToggle: setNotifications, icon: 'notifications' },
        { id: 'analytics', label: 'Analytics & Insights', value: analytics, onToggle: setAnalytics, icon: 'stats-chart' },
        { id: 'darkMode', label: 'Dark Mode', value: isDark, onToggle: setTheme, icon: 'moon' },
      ]
    },
    {
      title: 'Account',
      items: [
        { id: 'email', label: 'Email', subtitle: user?.email || 'Not logged in', icon: 'mail', action: false },
        { id: 'accountType', label: 'Account Type', subtitle: profile.accountType === 'gym' ? 'Gym Account' : 'Personal Account', icon: 'business', action: false },
        { id: 'profile', label: 'Edit Profile', icon: 'person', action: true },
        { id: 'subscription', label: 'Manage Subscription', icon: 'card', action: true },
        { id: 'logout', label: 'Sign Out', icon: 'log-out', action: true, isLogout: true },
      ]
    },
    {
      title: 'App',
      items: [
        { id: 'units', label: 'Measurement Units', subtitle: 'Metric', icon: 'resize', action: true },
        { id: 'language', label: 'Language', subtitle: 'English', icon: 'language', action: true },
        { id: 'storage', label: 'Clear Cache', icon: 'trash', action: true },
      ]
    },
    {
      title: 'Support',
      items: [
        { id: 'help', label: 'Help & FAQs', icon: 'help-circle', action: true },
        { id: 'feedback', label: 'Send Feedback', icon: 'chatbubbles', action: true },
        { id: 'rate', label: 'Rate the App', icon: 'star', action: true },
      ]
    },
    {
      title: 'Legal',
      items: [
        { id: 'terms', label: 'Terms & Conditions', icon: 'document-text', action: true },
        { id: 'privacy', label: 'Privacy Policy', icon: 'shield-checkmark', action: true },
      ]
    }
  ];

  return (
    <LinearGradient colors={colors.gradient as any} style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.card }]}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.primary }]}>Settings</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
          {settingsSections.map((section, sectionIdx) => (
            <View key={section.title} style={{ marginTop: sectionIdx === 0 ? 0 : 24 }}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{section.title}</Text>
              <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
                {section.items.map((item: any, itemIdx) => (
                  <View key={item.id}>
                    <TouchableOpacity
                      style={styles.settingRow}
                      disabled={!item.action}
                      activeOpacity={item.action ? 0.7 : 1}
                      onPress={
                        item.isLogout 
                          ? handleLogout 
                          : item.id === 'subscription' 
                            ? () => router.push('/subscription' as any)
                            : item.id === 'terms'
                              ? () => router.push('/terms' as any)
                              : item.id === 'privacy'
                                ? () => router.push('/privacy' as any)
                                : item.id === 'storage'
                                  ? handleClearCache
                                  : item.id === 'feedback'
                                    ? handleSendFeedback
                                    : item.id === 'rate'
                                      ? handleRateApp
                                      : item.id === 'help'
                                        ? handleHelp
                                        : item.id === 'units'
                                          ? handleUnits
                                          : item.id === 'language'
                                            ? handleLanguage
                                            : undefined
                      }
                    >
                      <View style={[styles.iconBox, { backgroundColor: colors.primary + '22' }]}>
                        <Ionicons name={item.icon as any} size={20} color={colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.settingLabel, { color: colors.text }]}>{item.label}</Text>
                        {item.subtitle && (
                          <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>{item.subtitle}</Text>
                        )}
                        {item.description && (
                          <Text style={[styles.settingDescription, { color: colors.textTertiary }]}>{item.description}</Text>
                        )}
                      </View>
                      {item.onToggle ? (
                        <Switch
                          value={item.value}
                          onValueChange={item.onToggle}
                          trackColor={{ false: colors.border, true: colors.primary + '99' }}
                          thumbColor={item.value ? colors.primary : colors.inputBackground}
                        />
                      ) : (
                        <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
                      )}
                    </TouchableOpacity>
                    {itemIdx < section.items.length - 1 && <View style={[styles.divider, { backgroundColor: colors.divider }]} />}
                  </View>
                ))}
              </View>
            </View>
          ))}

          {/* App Info */}
          <View style={styles.appInfo}>
            <Text style={[styles.appInfoText, { color: colors.textTertiary }]}>BJJ Tracker</Text>
            <Text style={[styles.appInfoText, { color: colors.textTertiary }]}>Version 1.0.0</Text>
            <Text style={[styles.appInfoText, { color: colors.textTertiary }]}>© 2025 All rights reserved</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }
  },
  title: { fontSize: 24, fontWeight: '900' },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4
  },
  sectionCard: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center'
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '700'
  },
  settingSubtitle: {
    fontSize: 13,
    marginTop: 2
  },
  settingDescription: {
    fontSize: 12,
    marginTop: 4,
    lineHeight: 16
  },
  divider: {
    height: 1,
    marginLeft: 68
  },
  dangerButton: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 2,
    shadowColor: '#EF4444',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }
  },
  dangerText: {
    fontSize: 16,
    fontWeight: '800'
  },
  appInfo: {
    alignItems: 'center',
    marginTop: 32,
    gap: 4
  },
  appInfoText: {
    fontSize: 12,
    fontWeight: '600'
  }
});
