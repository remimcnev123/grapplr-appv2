import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeContext';
import { useRouter } from 'expo-router';

type FeatureCard = {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  route?: string;
  comingSoon?: boolean;
};

export default function GymFeaturesScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const features: FeatureCard[] = [
    {
      id: '1',
      title: 'Member Management',
      description: 'View and manage all gym members, belts, and attendance',
      icon: 'people',
      color: colors.primary
    },
    {
      id: '2',
      title: 'Class Schedule',
      description: 'Create and manage class timetables and instructor assignments',
      icon: 'calendar',
      color: colors.success,
      route: '/gym-schedule'
    },
    {
      id: '3',
      title: 'Belt Promotions',
      description: 'Track student progress and schedule belt promotions',
      icon: 'ribbon',
      color: colors.warning,
      comingSoon: true
    },
    {
      id: '4',
      title: 'Payment Tracking',
      description: 'Monitor membership fees, payments, and subscription status',
      icon: 'card',
      color: colors.error,
      comingSoon: true
    },
    {
      id: '5',
      title: 'Instructor Portal',
      description: 'Give instructors access to class rosters and student feedback',
      icon: 'school',
      color: '#8B5CF6',
      comingSoon: true
    },
    {
      id: '6',
      title: 'Messaging System',
      description: 'Send announcements and messages to all members or specific groups',
      icon: 'chatbubbles',
      color: '#14B8A6',
      comingSoon: true
    },
    {
      id: '7',
      title: 'Performance Analytics',
      description: 'Detailed insights into gym attendance trends and member retention',
      icon: 'analytics',
      color: '#F59E0B',
      comingSoon: true
    },
    {
      id: '8',
      title: 'Affiliate Program',
      description: 'Manage affiliate gyms and visiting student privileges',
      icon: 'globe',
      color: '#10B981',
      comingSoon: true
    },
    {
      id: '9',
      title: 'Rank Requirements',
      description: 'Set and track belt promotion requirements and testing schedules',
      icon: 'trophy-outline',
      color: '#EF4444',
      comingSoon: true
    },
    {
      id: '10',
      title: 'Staff Management',
      description: 'Manage coaches, assistants, and their schedules',
      icon: 'person-add',
      color: '#3B82F6',
      comingSoon: true
    }
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Gym Features</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Manage your academy</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
        <View style={styles.grid}>
          {features.map(feature => (
            <TouchableOpacity
              key={feature.id}
              style={[styles.featureCard, { backgroundColor: colors.card }]}
              onPress={() => {
                if (feature.comingSoon) {
                  // Show coming soon
                } else if (feature.route) {
                  router.push(feature.route as any);
                }
              }}
            >
              {feature.comingSoon && (
                <View style={[styles.badge, { backgroundColor: colors.warningLight }]}>
                  <Text style={[styles.badgeText, { color: colors.warning }]}>Coming Soon</Text>
                </View>
              )}
              
              <View style={[styles.iconCircle, { backgroundColor: feature.color + '22' }]}>
                <Ionicons name={feature.icon} size={28} color={feature.color} />
              </View>
              
              <Text style={[styles.featureTitle, { color: colors.text }]}>{feature.title}</Text>
              <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>
                {feature.description}
              </Text>
              
              <View style={styles.arrow}>
                <Ionicons name="arrow-forward" size={18} color={colors.textTertiary} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Premium CTA */}
        <View style={[styles.premiumCard, { backgroundColor: colors.primaryLight }]}>
          <View style={styles.premiumContent}>
            <View style={[styles.premiumIcon, { backgroundColor: colors.primary }]}>
              <Ionicons name="star" size={24} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.premiumTitle, { color: colors.primary }]}>Unlock All Features</Text>
              <Text style={[styles.premiumText, { color: colors.primary }]}>
                Get access to all gym management tools with Premium
              </Text>
            </View>
          </View>
          <TouchableOpacity style={[styles.premiumButton, { backgroundColor: colors.primary }]}>
            <Text style={styles.premiumButtonText}>Upgrade Now</Text>
            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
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
  title: { fontSize: 28, fontWeight: '900' },
  subtitle: { fontSize: 14, marginTop: 2 },
  grid: {
    gap: 12
  },
  featureCard: {
    borderRadius: 16,
    padding: 20,
    position: 'relative',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    minHeight: 140
  },
  badge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6
  },
  featureDescription: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12
  },
  arrow: {
    position: 'absolute',
    bottom: 16,
    right: 16
  },
  premiumCard: {
    borderRadius: 16,
    padding: 20,
    marginTop: 8,
    gap: 16
  },
  premiumContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16
  },
  premiumIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  premiumTitle: {
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 4
  },
  premiumText: {
    fontSize: 14,
    lineHeight: 20
  },
  premiumButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12
  },
  premiumButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#fff'
  }
});
