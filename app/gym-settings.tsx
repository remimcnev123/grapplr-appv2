import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeContext';
import { useUser } from '@/components/UserContext';
import { useAuth } from '@/components/AuthContext';
import { useRouter } from 'expo-router';
import { useState } from 'react';
// @ts-ignore
import { LinearGradient } from 'expo-linear-gradient';

export default function GymSettingsScreen() {
  const { colors, isDark, setTheme } = useTheme();
  const { profile } = useUser();
  const { signOut, user } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState(true);
  const [isPremium, setIsPremium] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  // Account type switching has been removed - users must use separate emails for different account types.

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
            // Database will be cleared on signOut
            await signOut();
            router.replace('/welcome');
          }
        }
      ]
    );
  };

  const handleUpgradePremium = () => {
    Alert.alert(
      'Upgrade to Premium',
      'This will redirect you to the payment page to upgrade your gym account to premium.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Continue', 
          onPress: () => {
            // In production, this would open payment flow
            Alert.alert('Success!', 'Welcome to Grapplr Premium! 🎉\n\nYour premium features are now active.');
            setIsPremium(true);
            setShowPremiumModal(false);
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
            <View style={[styles.gymIcon, { backgroundColor: colors.successLight }]}>
              <Ionicons name="business" size={32} color={colors.success} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.gymName, { color: colors.text }]}>{profile.gym}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={[styles.gymType, { color: colors.textSecondary }]}>Gym Account</Text>
                {isPremium && (
                  <View style={[styles.premiumBadge, { backgroundColor: colors.warning }]}>
                    <Ionicons name="star" size={12} color="#fff" />
                    <Text style={styles.premiumBadgeText}>PREMIUM</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Premium Upgrade Card */}
        {!isPremium && (
          <TouchableOpacity 
            style={[styles.premiumCard, { backgroundColor: colors.warning }]}
            onPress={() => setShowPremiumModal(true)}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={['#F59E0B', '#D97706']}
              style={styles.premiumGradient}
            >
              <View style={styles.premiumContent}>
                <View style={styles.premiumHeader}>
                  <Ionicons name="star" size={28} color="#fff" />
                  <Text style={styles.premiumTitle}>Upgrade to Premium</Text>
                </View>
                <Text style={styles.premiumPrice}>£20/month</Text>
                <Text style={styles.premiumSubtitle}>Unlock powerful features for your gym</Text>
                <View style={styles.premiumFeatures}>
                  <View style={styles.premiumFeatureItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#fff" />
                    <Text style={styles.premiumFeatureText}>Unlimited Events & Classes</Text>
                  </View>
                  <View style={styles.premiumFeatureItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#fff" />
                    <Text style={styles.premiumFeatureText}>Advanced Analytics</Text>
                  </View>
                  <View style={styles.premiumFeatureItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#fff" />
                    <Text style={styles.premiumFeatureText}>Priority Support</Text>
                  </View>
                </View>
                <View style={styles.upgradeButton}>
                  <Text style={styles.upgradeButtonText}>Upgrade Now</Text>
                  <Ionicons name="arrow-forward" size={20} color="#F59E0B" />
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Preferences */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Preferences</Text>
          
          <View style={styles.settingRow}>
            <Ionicons name="notifications" size={20} color={colors.success} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>Push Notifications</Text>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: colors.border, true: colors.success + '99' }}
              thumbColor={notifications ? colors.success : colors.inputBackground}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <View style={styles.settingRow}>
            <Ionicons name="moon" size={20} color={colors.success} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>Dark Mode</Text>
            <Switch
              value={isDark}
              onValueChange={setTheme}
              trackColor={{ false: colors.border, true: colors.success + '99' }}
              thumbColor={isDark ? colors.success : colors.inputBackground}
            />
          </View>
        </View>

        {/* Account */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Account</Text>
          
          <TouchableOpacity style={styles.settingRow}>
            <Ionicons name="mail" size={20} color={colors.success} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingLabel, { color: colors.text }]}>Email</Text>
              <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
                {user?.email || 'Not logged in'}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <View style={styles.settingRow}>
            <Ionicons name="business" size={20} color={colors.success} />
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

      {/* Premium Modal */}
      <Modal visible={showPremiumModal} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]} edges={['top']}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Grapplr Premium</Text>
            <TouchableOpacity onPress={() => setShowPremiumModal(false)}>
              <Ionicons name="close" size={28} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={{ padding: 20 }}>
            {/* Price Card */}
            <LinearGradient
              colors={['#F59E0B', '#D97706']}
              style={styles.priceCard}
            >
              <Ionicons name="star" size={48} color="#fff" />
              <Text style={styles.priceBig}>£20</Text>
              <Text style={styles.pricePerMonth}>per month</Text>
              <Text style={styles.priceBilling}>Billed monthly • Cancel anytime</Text>
            </LinearGradient>

            {/* Features List */}
            <View style={[styles.featuresContainer, { backgroundColor: colors.card }]}>
              <Text style={[styles.featuresTitle, { color: colors.text }]}>Premium Features</Text>
              
              <View style={styles.featuresList}>
                <View style={styles.featureRow}>
                  <View style={[styles.featureIcon, { backgroundColor: colors.successLight }]}>
                    <Ionicons name="infinite" size={24} color={colors.success} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.featureName, { color: colors.text }]}>Unlimited Events & Classes</Text>
                    <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>Create unlimited events, seminars, and class schedules</Text>
                  </View>
                </View>

                <View style={styles.featureRow}>
                  <View style={[styles.featureIcon, { backgroundColor: colors.primaryLight }]}>
                    <Ionicons name="stats-chart" size={24} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.featureName, { color: colors.text }]}>Advanced Analytics</Text>
                    <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>Track attendance, revenue, member growth, and retention metrics</Text>
                  </View>
                </View>

                <View style={styles.featureRow}>
                  <View style={[styles.featureIcon, { backgroundColor: colors.warningLight }]}>
                    <Ionicons name="people" size={24} color={colors.warning} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.featureName, { color: colors.text }]}>Unlimited Members</Text>
                    <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>Manage unlimited gym members with detailed profiles</Text>
                  </View>
                </View>

                <View style={styles.featureRow}>
                  <View style={[styles.featureIcon, { backgroundColor: colors.errorLight }]}>
                    <Ionicons name="notifications" size={24} color={colors.error} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.featureName, { color: colors.text }]}>Push Notifications</Text>
                    <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>Send event reminders and announcements to all members</Text>
                  </View>
                </View>

                <View style={styles.featureRow}>
                  <View style={[styles.featureIcon, { backgroundColor: '#8B5CF6' + '22' }]}>
                    <Ionicons name="ribbon" size={24} color="#8B5CF6" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.featureName, { color: colors.text }]}>Belt Progression Tracking</Text>
                    <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>Track and manage student belt promotions and progress</Text>
                  </View>
                </View>

                <View style={styles.featureRow}>
                  <View style={[styles.featureIcon, { backgroundColor: '#EC4899' + '22' }]}>
                    <Ionicons name="card" size={24} color="#EC4899" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.featureName, { color: colors.text }]}>Payment Processing</Text>
                    <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>Accept event payments and membership fees through the app</Text>
                  </View>
                </View>

                <View style={styles.featureRow}>
                  <View style={[styles.featureIcon, { backgroundColor: '#06B6D4' + '22' }]}>
                    <Ionicons name="calendar-number" size={24} color="#06B6D4" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.featureName, { color: colors.text }]}>Automated Reminders</Text>
                    <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>Automatic class and event reminders for members</Text>
                  </View>
                </View>

                <View style={styles.featureRow}>
                  <View style={[styles.featureIcon, { backgroundColor: '#10B981' + '22' }]}>
                    <Ionicons name="chatbubbles" size={24} color="#10B981" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.featureName, { color: colors.text }]}>Priority Support</Text>
                    <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>24/7 priority customer support via chat and email</Text>
                  </View>
                </View>

                <View style={styles.featureRow}>
                  <View style={[styles.featureIcon, { backgroundColor: '#F59E0B' + '22' }]}>
                    <Ionicons name="trophy" size={24} color="#F59E0B" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.featureName, { color: colors.text }]}>Competition Management</Text>
                    <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>Organize in-house competitions with brackets and results</Text>
                  </View>
                </View>

                <View style={styles.featureRow}>
                  <View style={[styles.featureIcon, { backgroundColor: '#8B5CF6' + '22' }]}>
                    <Ionicons name="color-palette" size={24} color="#8B5CF6" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.featureName, { color: colors.text }]}>Custom Branding</Text>
                    <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>Customize your gym's profile with logo and brand colors</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Upgrade Button */}
            <TouchableOpacity
              style={[styles.finalUpgradeButton, { backgroundColor: colors.warning }]}
              onPress={handleUpgradePremium}
              activeOpacity={0.9}
            >
              <Text style={styles.finalUpgradeText}>Upgrade to Premium for £20/month</Text>
            </TouchableOpacity>

            <Text style={[styles.disclaimer, { color: colors.textTertiary }]}>Cancel anytime. No hidden fees.</Text>
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  divider: { height: 1, marginVertical: 8 },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8
  },
  premiumBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#fff'
  },
  premiumCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 }
  },
  premiumGradient: {
    padding: 24
  },
  premiumContent: {
    gap: 12
  },
  premiumHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4
  },
  premiumTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#fff'
  },
  premiumPrice: {
    fontSize: 32,
    fontWeight: '900',
    color: '#fff'
  },
  premiumSubtitle: {
    fontSize: 15,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 8
  },
  premiumFeatures: {
    gap: 8
  },
  premiumFeatureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  premiumFeatureText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff'
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8
  },
  upgradeButtonText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#F59E0B'
  },
  modalContainer: {
    flex: 1
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '900'
  },
  priceCard: {
    padding: 32,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 }
  },
  priceBig: {
    fontSize: 64,
    fontWeight: '900',
    color: '#fff',
    marginTop: 12
  },
  pricePerMonth: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    opacity: 0.9
  },
  priceBilling: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
    marginTop: 8
  },
  featuresContainer: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  featuresTitle: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 20
  },
  featuresList: {
    gap: 20
  },
  featureRow: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'flex-start'
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  featureName: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4
  },
  featureDesc: {
    fontSize: 14,
    lineHeight: 20
  },
  finalUpgradeButton: {
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 }
  },
  finalUpgradeText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#fff'
  },
  disclaimer: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 20
  }
});
