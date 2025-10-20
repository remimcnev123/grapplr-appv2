import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// @ts-ignore
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ProfileHeader } from '@/components/ProfileHeader';
import { StatGrid } from '@/components/StatGrid';
import { FocusCard } from '@/components/FocusCard';
import { AnalyticsCard } from '@/components/AnalyticsCard';
import { useTheme } from '@/components/ThemeContext';

export default function DashboardScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const handlePremiumPress = () => {
    Alert.alert(
      '🚀 Upgrade to Premium',
      'Get unlimited access to:\n\n• Ad-free experience\n• AI-powered training insights\n• Personalized technique recommendations\n• Custom training programs\n• Advanced analytics\n\n7-day free trial, then £6.99/month.\nCancel anytime.',
      [
        { text: 'Maybe Later', style: 'cancel' },
        { text: 'Start Free Trial', onPress: () => Alert.alert('Coming Soon!', 'Premium features launching soon. Stay tuned!') }
      ]
    );
  };

  return (
    <LinearGradient colors={colors.gradient as any} style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.primary }]}>Dashboard</Text>
          <TouchableOpacity onPress={handlePremiumPress} style={[styles.premiumButton, { backgroundColor: colors.warningLight, borderColor: colors.warning + '40' }]}>
            <Ionicons name="flash" size={24} color={colors.warning} />
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}>
          <ProfileHeader />
          
          <TouchableOpacity 
            style={styles.logSessionButton} 
            onPress={() => router.push('/log-session')}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#3B82F6', '#2563EB']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradient}
            >
              <View style={{ width: 8 }} />
              <Ionicons name="add-circle" size={24} color="#fff" />
              <Text style={styles.logSessionText}>Log Training Session</Text>
              <Ionicons name="chevron-forward" size={20} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>

          <StatGrid />
          <FocusCard />
          <AnalyticsCard />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16, 
    paddingBottom: 12 
  },
  title: { fontSize: 28, fontWeight: '800' },
  premiumButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2
  },
  logSessionButton: {
    marginTop: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#2563EB',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 12
  },
  logSessionText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    flex: 1,
    textAlign: 'center'
  }
});
