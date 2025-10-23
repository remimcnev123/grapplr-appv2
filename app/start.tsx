import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';

export default function StartScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <LinearGradient colors={colors.gradient as any} style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
            <Ionicons name="fitness" size={56} color="#fff" />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Grapplr</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Your BJJ Training Companion
          </Text>
        </View>

        {/* Main Content */}
        <View style={styles.content}>
          <Text style={[styles.chooseText, { color: colors.text }]}>Choose Your Account Type</Text>

          {/* Grappler Option */}
          <TouchableOpacity
            style={[styles.optionCard, { backgroundColor: colors.card, shadowColor: colors.primary }]}
            activeOpacity={0.7}
            onPress={() => router.push('/grappler-auth')}
          >
            <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="person" size={48} color={colors.primary} />
            </View>
            <View style={styles.textContainer}>
              <Text style={[styles.optionTitle, { color: colors.text }]}>Continue as Grappler</Text>
              <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
                Track your training, compete in challenges, and improve your skills
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={28} color={colors.textTertiary} />
          </TouchableOpacity>

          {/* Gym Owner Option */}
          <TouchableOpacity
            style={[styles.optionCard, { backgroundColor: colors.card, shadowColor: colors.success }]}
            activeOpacity={0.7}
            onPress={() => router.push('/gym-owner-auth')}
          >
            <View style={[styles.iconContainer, { backgroundColor: colors.successLight }]}>
              <Ionicons name="business" size={48} color={colors.success} />
            </View>
            <View style={styles.textContainer}>
              <Text style={[styles.optionTitle, { color: colors.text }]}>Continue as Gym Owner</Text>
              <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
                Manage your academy, track member progress, and grow your gym
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={28} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textTertiary }]}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 24,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  title: {
    fontSize: 42,
    fontWeight: '900',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '500',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 20,
  },
  chooseText: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    borderRadius: 20,
    gap: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
    gap: 6,
  },
  optionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  optionDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: 32,
    paddingBottom: 16,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});
