import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeContext';
import { router } from 'expo-router';
// @ts-ignore
import { LinearGradient } from 'expo-linear-gradient';

export default function WelcomeScreen() {
  const { colors } = useTheme();

  return (
    <LinearGradient colors={colors.gradient as any} style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.content}>
          {/* Logo */}
          <View style={styles.header}>
            <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
              <Ionicons name="fitness" size={64} color="#fff" />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>Grapplr</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Track, Learn, and Grow Your BJJ Journey
            </Text>
          </View>

          {/* Account Type Selection */}
          <View style={styles.optionsContainer}>
            <Text style={[styles.chooseText, { color: colors.text }]}>Choose Your Path</Text>

            {/* Individual Grappler Option */}
            <TouchableOpacity
              style={[styles.optionCard, { backgroundColor: colors.card }]}
              onPress={() => {
                console.log('Navigating to grappler login');
                router.replace('/login'); // Use replace instead of push
              }}
            >
              <View style={[styles.optionIcon, { backgroundColor: colors.primaryLight }]}>
                <Ionicons name="person" size={40} color={colors.primary} />
              </View>
              <View style={styles.optionContent}>
                <Text style={[styles.optionTitle, { color: colors.text }]}>Individual Grappler</Text>
                <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
                  Track your personal training, techniques, and progress
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color={colors.textTertiary} />
            </TouchableOpacity>

            {/* Gym/Academy Option */}
            <TouchableOpacity
              style={[styles.optionCard, { backgroundColor: colors.card }]}
              onPress={() => {
                console.log('Navigating to account-type for gym');
                router.replace('/account-type'); // Use replace instead of push
              }}
            >
              <View style={[styles.optionIcon, { backgroundColor: colors.successLight }]}>
                <Ionicons name="business" size={40} color={colors.success} />
              </View>
              <View style={styles.optionContent}>
                <Text style={[styles.optionTitle, { color: colors.text }]}>Gym / Academy</Text>
                <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
                  Manage members, events, and grow your academy
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color={colors.textTertiary} />
            </TouchableOpacity>
          </View>

          {/* Gym Login Link */}
          <TouchableOpacity
            style={styles.loginLinkContainer}
            onPress={() => {
              console.log('Navigating to gym login');
              router.push({
                pathname: '/gym-signup',
                params: { loginMode: 'true' }
              } as any);
            }}
          >
            <Text style={[styles.loginLinkText, { color: colors.textSecondary }]}>
              Already have a gym account?{' '}
              <Text style={{ color: colors.primary, fontWeight: '700' }}>Sign In</Text>
            </Text>
          </TouchableOpacity>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.textTertiary }]}>
              By continuing, you agree to our{' '}
              <Text style={{ color: colors.primary, fontWeight: '700' }}>Terms</Text> and{' '}
              <Text style={{ color: colors.primary, fontWeight: '700' }}>Privacy Policy</Text>
            </Text>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingVertical: 40
  },
  header: {
    alignItems: 'center',
    marginTop: 40
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#3B82F6',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 }
  },
  title: {
    fontSize: 42,
    fontWeight: '900',
    marginBottom: 12,
    letterSpacing: -1
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 280
  },
  optionsContainer: {
    gap: 16
  },
  chooseText: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center'
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 20,
    gap: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }
  },
  optionIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center'
  },
  optionContent: {
    flex: 1,
    gap: 4
  },
  optionTitle: {
    fontSize: 20,
    fontWeight: '800'
  },
  optionDescription: {
    fontSize: 14,
    lineHeight: 20
  },
  loginLinkContainer: {
    paddingVertical: 16,
    alignItems: 'center'
  },
  loginLinkText: {
    fontSize: 14,
    textAlign: 'center'
  },
  footer: {
    marginTop: 12
  },
  footerText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18
  }
});
