import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
// @ts-ignore
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export function PremiumCard({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={onPress}
      activeOpacity={0.9}
    >
      <LinearGradient
        colors={['#F59E0B', '#EF4444', '#DC2626']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.header}>
          <View style={styles.crownBadge}>
            <Ionicons name="star" size={24} color="#F59E0B" />
          </View>
          <View style={styles.priceBadge}>
            <Text style={styles.priceText}>£6.99</Text>
            <Text style={styles.perMonth}>/month</Text>
          </View>
        </View>

        <Text style={styles.title}>Unlock Premium</Text>
        <Text style={styles.subtitle}>Take your training to the next level</Text>

        <View style={styles.features}>
          <View style={styles.feature}>
            <View style={styles.checkCircle}>
              <Ionicons name="checkmark" size={16} color="#fff" />
            </View>
            <Text style={styles.featureText}>🚫 Ad-free experience</Text>
          </View>
          <View style={styles.feature}>
            <View style={styles.checkCircle}>
              <Ionicons name="checkmark" size={16} color="#fff" />
            </View>
            <Text style={styles.featureText}>🤖 AI-powered analysis</Text>
          </View>
          <View style={styles.feature}>
            <View style={styles.checkCircle}>
              <Ionicons name="checkmark" size={16} color="#fff" />
            </View>
            <Text style={styles.featureText}>💡 Personalized advice</Text>
          </View>
          <View style={styles.feature}>
            <View style={styles.checkCircle}>
              <Ionicons name="checkmark" size={16} color="#fff" />
            </View>
            <Text style={styles.featureText}>📊 Custom training programs</Text>
          </View>
        </View>

        <View style={styles.ctaButton}>
          <Text style={styles.ctaText}>Start Free Trial</Text>
          <Ionicons name="arrow-forward" size={20} color="#DC2626" />
        </View>

        <Text style={styles.disclaimer}>7 days free, then £6.99/month. Cancel anytime.</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#DC2626',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 }
  },
  gradient: {
    padding: 20,
    position: 'relative'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  crownBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)'
  },
  priceBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 }
  },
  priceText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#DC2626'
  },
  perMonth: {
    fontSize: 13,
    fontWeight: '700',
    color: '#9CA3AF',
    marginLeft: 2
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 6,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 20,
    fontWeight: '600'
  },
  features: {
    gap: 12,
    marginBottom: 20
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)'
  },
  featureText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff'
  },
  ctaButton: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    marginBottom: 12
  },
  ctaText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#DC2626'
  },
  disclaimer: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    fontWeight: '600'
  }
});
