import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
// @ts-ignore
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import { useRevenueCat } from '@/components/RevenueCatContext';
import { PurchasesPackage } from 'react-native-purchases';
import { REVENUECAT_ENABLED } from '@/lib/revenuecat';

export default function SubscriptionScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { isProUser, offerings, isLoading, purchasePackage, restorePurchases, getSubscriptionStatus } = useRevenueCat();
  const [selectedPackage, setSelectedPackage] = useState<PurchasesPackage | null>(null);
  const [purchasing, setPurchasing] = useState(false);

  const handlePurchase = async () => {
    if (!selectedPackage) return;
    
    setPurchasing(true);
    const result = await purchasePackage(selectedPackage);
    setPurchasing(false);

    if (result.success) {
      router.back();
    }
  };

  const handleRestore = async () => {
    setPurchasing(true);
    await restorePurchases();
    setPurchasing(false);
  };

  const features = [
    { icon: 'videocam', title: 'AI Technique Analysis', description: 'Get AI-powered feedback on your BJJ techniques' },
    { icon: 'stats-chart', title: 'Advanced Analytics', description: 'Track your progress with detailed insights' },
    { icon: 'trophy', title: 'Priority Support', description: 'Get help faster with premium support' },
    { icon: 'cloud-upload', title: 'Unlimited Cloud Storage', description: 'Store all your training videos in the cloud' },
    { icon: 'people', title: 'Exclusive Community', description: 'Access to premium-only BJJ community' },
    { icon: 'medal', title: 'Competition Tracking', description: 'Track your competition performance' },
  ];

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.text }]}>Loading subscriptions...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const currentOffering = offerings?.current;
  const availablePackages = currentOffering?.availablePackages || [];

  return (
    <LinearGradient colors={colors.gradient as any} style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.card }]}>
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.primary }]}>Premium</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
          {/* Pro Status Badge */}
          {isProUser && (
            <View style={[styles.proBadge, { backgroundColor: colors.primary }]}>
              <Ionicons name="checkmark-circle" size={24} color="#fff" />
              <View style={{ flex: 1 }}>
                <Text style={styles.proBadgeTitle}>Premium Member</Text>
                <Text style={styles.proBadgeSubtitle}>{getSubscriptionStatus()}</Text>
              </View>
            </View>
          )}

          {/* Hero Section */}
          <View style={[styles.heroCard, { backgroundColor: colors.card }]}>
            <View style={[styles.heroIcon, { backgroundColor: colors.primary + '22' }]}>
              <Ionicons name="rocket" size={48} color={colors.primary} />
            </View>
            <Text style={[styles.heroTitle, { color: colors.text }]}>
              Unlock Your Full Potential
            </Text>
            <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
              Get unlimited access to all premium features and take your BJJ training to the next level
            </Text>
          </View>

          {/* Features List */}
          <View style={styles.featuresSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Premium Features</Text>
            {features.map((feature, index) => (
              <View key={index} style={[styles.featureItem, { backgroundColor: colors.card }]}>
                <View style={[styles.featureIcon, { backgroundColor: colors.primary + '22' }]}>
                  <Ionicons name={feature.icon as any} size={24} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>{feature.title}</Text>
                  <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>
                    {feature.description}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Coming Soon Notice (when RevenueCat is disabled) */}
          {!REVENUECAT_ENABLED && !isProUser && (
            <View style={[styles.comingSoonCard, { backgroundColor: colors.card, borderColor: colors.primary }]}>
              <Ionicons name="time" size={48} color={colors.primary} />
              <Text style={[styles.comingSoonTitle, { color: colors.text }]}>Coming Soon!</Text>
              <Text style={[styles.comingSoonText, { color: colors.textSecondary }]}>
                Premium subscriptions will be available once the app is published to the App Store and Google Play.
              </Text>
              <Text style={[styles.comingSoonText, { color: colors.textSecondary, marginTop: 12 }]}>
                In the meantime, enjoy all features for free as we continue building! 🚀
              </Text>
            </View>
          )}

          {/* Subscription Packages */}
          {REVENUECAT_ENABLED && !isProUser && availablePackages.length > 0 && (
            <View style={styles.packagesSection}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Choose Your Plan</Text>
              {availablePackages.map((pkg) => {
                const isSelected = selectedPackage?.identifier === pkg.identifier;
                const isMonthly = pkg.identifier.toLowerCase().includes('monthly');
                const price = pkg.product.priceString;
                
                return (
                  <TouchableOpacity
                    key={pkg.identifier}
                    style={[
                      styles.packageCard,
                      { 
                        backgroundColor: colors.card,
                        borderColor: isSelected ? colors.primary : colors.border,
                        borderWidth: 2
                      }
                    ]}
                    onPress={() => setSelectedPackage(pkg)}
                  >
                    {!isMonthly && (
                      <View style={[styles.popularBadge, { backgroundColor: colors.primary }]}>
                        <Text style={styles.popularText}>BEST VALUE</Text>
                      </View>
                    )}
                    <View style={styles.packageHeader}>
                      <View>
                        <Text style={[styles.packageTitle, { color: colors.text }]}>
                          {pkg.product.title}
                        </Text>
                        <Text style={[styles.packagePrice, { color: colors.primary }]}>
                          {price}
                        </Text>
                      </View>
                      {isSelected && (
                        <Ionicons name="checkmark-circle" size={32} color={colors.primary} />
                      )}
                    </View>
                    <Text style={[styles.packageDescription, { color: colors.textSecondary }]}>
                      {pkg.product.description}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* CTA Buttons */}
          {!isProUser && (
            <View style={styles.ctaSection}>
              <TouchableOpacity
                style={[
                  styles.purchaseButton,
                  { backgroundColor: colors.primary },
                  (!selectedPackage || purchasing) && { opacity: 0.6 }
                ]}
                onPress={handlePurchase}
                disabled={!selectedPackage || purchasing}
              >
                {purchasing ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="rocket" size={20} color="#fff" />
                    <Text style={styles.purchaseButtonText}>
                      {selectedPackage ? 'Subscribe Now' : 'Select a Plan'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.restoreButton}
                onPress={handleRestore}
                disabled={purchasing}
              >
                <Text style={[styles.restoreButtonText, { color: colors.textSecondary }]}>
                  Restore Purchases
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Terms */}
          <View style={styles.termsSection}>
            <Text style={[styles.termsText, { color: colors.textTertiary }]}>
              Subscriptions automatically renew unless auto-renew is turned off at least 24 hours before the end of the current period. 
              Payment will be charged to your {Platform.OS === 'ios' ? 'iTunes' : 'Google Play'} account.
            </Text>
            <View style={styles.termsLinks}>
              <TouchableOpacity>
                <Text style={[styles.termsLink, { color: colors.primary }]}>Terms of Service</Text>
              </TouchableOpacity>
              <Text style={[styles.termsSeparator, { color: colors.textTertiary }]}>•</Text>
              <TouchableOpacity>
                <Text style={[styles.termsLink, { color: colors.primary }]}>Privacy Policy</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '600'
  },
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
  proBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    marginBottom: 20
  },
  proBadgeTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800'
  },
  proBadgeSubtitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.9,
    marginTop: 2
  },
  heroCard: {
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    marginBottom: 32,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }
  },
  heroIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 12
  },
  heroSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24
  },
  featuresSection: {
    marginBottom: 32
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 16
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }
  },
  featureIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center'
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4
  },
  featureDescription: {
    fontSize: 14,
    lineHeight: 20
  },
  comingSoonCard: {
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    marginBottom: 32,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }
  },
  comingSoonTitle: {
    fontSize: 24,
    fontWeight: '900',
    marginTop: 16,
    marginBottom: 12,
    textAlign: 'center'
  },
  comingSoonText: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center'
  },
  packagesSection: {
    marginBottom: 32
  },
  packageCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    position: 'relative',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    right: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12
  },
  popularText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  packageTitle: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 4
  },
  packagePrice: {
    fontSize: 28,
    fontWeight: '900'
  },
  packageDescription: {
    fontSize: 14,
    lineHeight: 20
  },
  ctaSection: {
    marginBottom: 24
  },
  purchaseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 18,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }
  },
  purchaseButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900'
  },
  restoreButton: {
    alignItems: 'center',
    paddingVertical: 12
  },
  restoreButtonText: {
    fontSize: 16,
    fontWeight: '700'
  },
  termsSection: {
    alignItems: 'center',
    gap: 12
  },
  termsText: {
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center'
  },
  termsLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  termsLink: {
    fontSize: 12,
    fontWeight: '700'
  },
  termsSeparator: {
    fontSize: 12
  }
});
