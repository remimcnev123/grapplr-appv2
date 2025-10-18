import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
// @ts-ignore
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function SettingsScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState(true);
  const [analytics, setAnalytics] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const settingsSections = [
    {
      title: 'Preferences',
      items: [
        { id: 'notifications', label: 'Push Notifications', value: notifications, onToggle: setNotifications, icon: 'notifications' },
        { id: 'analytics', label: 'Analytics & Insights', value: analytics, onToggle: setAnalytics, icon: 'stats-chart' },
        { id: 'darkMode', label: 'Dark Mode', value: darkMode, onToggle: setDarkMode, icon: 'moon' },
      ]
    },
    {
      title: 'Account',
      items: [
        { id: 'profile', label: 'Edit Profile', icon: 'person', action: true },
        { id: 'subscription', label: 'Manage Subscription', icon: 'card', action: true },
        { id: 'privacy', label: 'Privacy Settings', icon: 'shield-checkmark', action: true },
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
    }
  ];

  return (
    <LinearGradient colors={['#E0E7FF', '#F8FAFC']} style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.title}>Settings</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
          {settingsSections.map((section, sectionIdx) => (
            <View key={section.title} style={{ marginTop: sectionIdx === 0 ? 0 : 24 }}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.sectionCard}>
                {section.items.map((item: any, itemIdx) => (
                  <View key={item.id}>
                    <TouchableOpacity
                      style={styles.settingRow}
                      disabled={!item.action}
                      activeOpacity={item.action ? 0.7 : 1}
                    >
                      <View style={[styles.iconBox, { backgroundColor: '#3B82F6' + '22' }]}>
                        <Ionicons name={item.icon as any} size={20} color="#3B82F6" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.settingLabel}>{item.label}</Text>
                        {item.subtitle && (
                          <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
                        )}
                      </View>
                      {item.onToggle ? (
                        <Switch
                          value={item.value}
                          onValueChange={item.onToggle}
                          trackColor={{ false: '#D1D5DB', true: '#93C5FD' }}
                          thumbColor={item.value ? '#2563EB' : '#F3F4F6'}
                        />
                      ) : (
                        <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                      )}
                    </TouchableOpacity>
                    {itemIdx < section.items.length - 1 && <View style={styles.divider} />}
                  </View>
                ))}
              </View>
            </View>
          ))}

          {/* Danger Zone */}
          <View style={{ marginTop: 32 }}>
            <Text style={styles.sectionTitle}>Danger Zone</Text>
            <TouchableOpacity style={styles.dangerButton}>
              <Ionicons name="log-out" size={20} color="#EF4444" />
              <Text style={styles.dangerText}>Sign Out</Text>
            </TouchableOpacity>
          </View>

          {/* App Info */}
          <View style={styles.appInfo}>
            <Text style={styles.appInfoText}>BJJ Tracker</Text>
            <Text style={styles.appInfoText}>Version 1.0.0</Text>
            <Text style={styles.appInfoText}>© 2025 All rights reserved</Text>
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
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }
  },
  title: { fontSize: 24, fontWeight: '900', color: '#4338CA' },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4
  },
  sectionCard: {
    backgroundColor: '#fff',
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
    fontWeight: '700',
    color: '#1F2937'
  },
  settingSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginLeft: 68
  },
  dangerButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: '#FEE2E2',
    shadowColor: '#EF4444',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }
  },
  dangerText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#EF4444'
  },
  appInfo: {
    alignItems: 'center',
    marginTop: 32,
    gap: 4
  },
  appInfoText: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '600'
  }
});
