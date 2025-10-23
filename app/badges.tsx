import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import { useSocial } from '@/components/SocialContext';
import { ALL_BADGES, Badge } from '@/database/badgesService';

export default function BadgesScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { userBadges } = useSocial();

  // Check if user has earned a badge
  const hasBadge = (badgeId: string) => {
    return userBadges.some(ub => ub.badgeId === badgeId);
  };

  // Get earned date
  const getBadgeDate = (badgeId: string) => {
    const badge = userBadges.find(ub => ub.badgeId === badgeId);
    if (!badge) return null;
    return new Date(badge.earnedAt).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Group badges by category
  const categories = [
    { id: 'training', name: 'Training', icon: 'barbell' },
    { id: 'achievement', name: 'Achievements', icon: 'trophy' },
    { id: 'social', name: 'Social', icon: 'people' },
    { id: 'milestone', name: 'Milestones', icon: 'star' }
  ];

  const getBadgesByCategory = (category: string) => {
    return ALL_BADGES.filter(b => b.category === category);
  };

  const earnedCount = userBadges.length;
  const totalCount = ALL_BADGES.length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.card }]}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>My Badges</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Progress Summary */}
        <View style={[styles.progressCard, { backgroundColor: colors.card }]}>
          <View style={[styles.progressIcon, { backgroundColor: colors.warning + '22' }]}>
            <Ionicons name="ribbon" size={32} color={colors.warning} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.progressNumber, { color: colors.text }]}>
              {earnedCount} / {totalCount}
            </Text>
            <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>
              Badges Earned
            </Text>
          </View>
          <View style={[styles.percentage, { backgroundColor: colors.warning + '22' }]}>
            <Text style={[styles.percentageText, { color: colors.warning }]}>
              {Math.round((earnedCount / totalCount) * 100)}%
            </Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 20 }}>
          {categories.map(category => {
            const categoryBadges = getBadgesByCategory(category.id);
            const earnedInCategory = categoryBadges.filter(b => hasBadge(b.id)).length;

            return (
              <View key={category.id} style={{ marginBottom: 24 }}>
                <View style={styles.categoryHeader}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Ionicons name={category.icon as any} size={20} color={colors.text} />
                    <Text style={[styles.categoryTitle, { color: colors.text }]}>
                      {category.name}
                    </Text>
                  </View>
                  <Text style={[styles.categoryCount, { color: colors.textSecondary }]}>
                    {earnedInCategory}/{categoryBadges.length}
                  </Text>
                </View>

                <View style={{ gap: 12 }}>
                  {categoryBadges.map(badge => {
                    const earned = hasBadge(badge.id);
                    const earnedDate = getBadgeDate(badge.id);

                    return (
                      <View
                        key={badge.id}
                        style={[
                          styles.badgeCard,
                          { backgroundColor: colors.card },
                          !earned && styles.badgeCardLocked
                        ]}
                      >
                        <View
                          style={[
                            styles.badgeIconContainer,
                            { backgroundColor: badge.color + '22' },
                            !earned && styles.badgeIconLocked
                          ]}
                        >
                          <Ionicons
                            name={badge.icon as any}
                            size={28}
                            color={earned ? badge.color : colors.textTertiary}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[
                            styles.badgeName,
                            { color: earned ? colors.text : colors.textTertiary }
                          ]}>
                            {badge.name}
                          </Text>
                          <Text style={[styles.badgeDescription, { color: colors.textSecondary }]}>
                            {badge.description}
                          </Text>
                          <Text style={[styles.badgeRequirement, { color: colors.textTertiary }]}>
                            {badge.requirement}
                          </Text>
                          {earned && earnedDate && (
                            <Text style={[styles.badgeEarnedDate, { color: colors.success }]}>
                              Earned {earnedDate}
                            </Text>
                          )}
                        </View>
                        {earned && (
                          <View style={[styles.checkmark, { backgroundColor: colors.success }]}>
                            <Ionicons name="checkmark" size={16} color="#fff" />
                          </View>
                        )}
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8
  },
  title: { fontSize: 24, fontWeight: '900' },
  progressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  progressIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center'
  },
  progressNumber: {
    fontSize: 24,
    fontWeight: '900'
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2
  },
  percentage: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12
  },
  percentageText: {
    fontSize: 16,
    fontWeight: '800'
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '800'
  },
  categoryCount: {
    fontSize: 14,
    fontWeight: '700'
  },
  badgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  badgeCardLocked: {
    opacity: 0.6
  },
  badgeIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center'
  },
  badgeIconLocked: {
    opacity: 0.4
  },
  badgeName: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4
  },
  badgeDescription: {
    fontSize: 14,
    lineHeight: 18,
    marginBottom: 4
  },
  badgeRequirement: {
    fontSize: 12,
    fontStyle: 'italic'
  },
  badgeEarnedDate: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4
  },
  checkmark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  }
});
