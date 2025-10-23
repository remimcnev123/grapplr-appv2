import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeContext';
import { useUser } from '@/components/UserContext';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { getGymStats, getTopMembers, getDailyAttendance, GymStats, TopMember } from '@/database/supabaseTrainingService';

export default function GymDashboardScreen() {
  const { colors } = useTheme();
  const { profile } = useUser();
  const router = useRouter();
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('week');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [gymStats, setGymStats] = useState<GymStats>({
    totalMembers: 0,
    activeToday: 0,
    totalHoursThisWeek: 0,
    averageAttendance: 0,
    newMembersThisMonth: 0,
    upcomingEvents: 0
  });
  const [topMembers, setTopMembers] = useState<TopMember[]>([]);
  const [dailyAttendance, setDailyAttendance] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  useEffect(() => {
    loadGymData();
  }, [profile.gymId]);

  const loadGymData = async () => {
    // Use gym_id (UUID) instead of gym name for queries
    if (!profile.gymId) {
      console.warn('⚠️ No gym_id found in profile. Please ensure gym owner has claimed a gym.');
      console.warn('Profile data:', { gym: profile.gym, gymId: profile.gymId, accountType: profile.accountType });
      setLoading(false);
      return;
    }
    
    setLoading(true);
    try {
      console.log('📊 ========== LOADING GYM DASHBOARD DATA ==========');
      console.log(`📊 Gym ID: ${profile.gymId}`);
      console.log(`📊 Gym Name: ${profile.gym}`);
      
      const stats = await getGymStats(profile.gymId); // Use UUID
      const members = await getTopMembers(profile.gymId, 5); // Use UUID
      const attendance = await getDailyAttendance(profile.gymId); // Use UUID
      
      console.log('📊 Stats received:', stats);
      console.log('📊 Top members received:', members);
      console.log('📊 Attendance received:', attendance);
      
      setGymStats(stats);
      setTopMembers(members);
      setDailyAttendance(attendance);
      console.log('✅ ========== GYM DATA LOADED SUCCESSFULLY ==========');
    } catch (error) {
      console.error('❌ Error loading gym data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadGymData();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[{ marginTop: 16, color: colors.textSecondary }]}>Loading gym data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Gym Dashboard</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{profile.gym}</Text>
        </View>
        <TouchableOpacity 
          style={[styles.settingsBtn, { backgroundColor: colors.primaryLight }]}
          onPress={handleRefresh}
        >
          <Ionicons name="refresh-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[colors.primary]} />
        }
      >
        {/* Quick Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <View style={[styles.statIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="people" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>{gymStats.totalMembers}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total Members</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <View style={[styles.statIcon, { backgroundColor: colors.successLight }]}>
              <Ionicons name="checkmark-circle" size={24} color={colors.success} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>{gymStats.activeToday}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Active Today</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <View style={[styles.statIcon, { backgroundColor: colors.warningLight }]}>
              <Ionicons name="time" size={24} color={colors.warning} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>{gymStats.totalHoursThisWeek}h</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Hours This Week</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <View style={[styles.statIcon, { backgroundColor: colors.errorLight }]}>
              <Ionicons name="trending-up" size={24} color={colors.error} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>+{gymStats.newMembersThisMonth}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>New This Month</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={[styles.quickActionCard, { backgroundColor: colors.success + '22' }]}
            onPress={() => router.push('/gym-schedule' as any)}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: colors.success }]}>
              <Ionicons name="calendar" size={24} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.quickActionTitle, { color: colors.success }]}>Class Schedule</Text>
              <Text style={[styles.quickActionSubtitle, { color: colors.success }]}>Manage timetable</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.success} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.quickActionCard, { backgroundColor: colors.primary + '22' }]}
            onPress={() => router.push('/gym-events' as any)}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: colors.primary }]}>
              <Ionicons name="trophy" size={24} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.quickActionTitle, { color: colors.primary }]}>Events</Text>
              <Text style={[styles.quickActionSubtitle, { color: colors.primary }]}>Create & manage</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Daily Attendance Chart */}
        <View style={[styles.chartCard, { backgroundColor: colors.card }]}>
          <View style={styles.chartHeader}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Daily Attendance</Text>
            <View style={styles.timeRangePicker}>
              <TouchableOpacity
                style={[styles.timeRangeBtn, timeRange === 'week' && { backgroundColor: colors.primaryLight }]}
                onPress={() => setTimeRange('week')}
              >
                <Text style={[styles.timeRangeText, { color: timeRange === 'week' ? colors.primary : colors.textSecondary }]}>Week</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.timeRangeBtn, timeRange === 'month' && { backgroundColor: colors.primaryLight }]}
                onPress={() => setTimeRange('month')}
              >
                <Text style={[styles.timeRangeText, { color: timeRange === 'month' ? colors.primary : colors.textSecondary }]}>Month</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {/* Simple bar chart */}
          <View style={styles.barChart}>
            {dailyAttendance.map((value, idx) => {
              const maxValue = Math.max(...dailyAttendance);
              const heightPercent = (value / maxValue) * 100;
              
              return (
                <View key={idx} style={styles.barContainer}>
                  <View style={styles.barWrapper}>
                    <View style={[styles.bar, { height: `${heightPercent}%`, backgroundColor: colors.primary }]} />
                  </View>
                  <Text style={[styles.barLabel, { color: colors.textTertiary }]}>{days[idx]}</Text>
                  <Text style={[styles.barValue, { color: colors.textSecondary }]}>{value}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Most Active Members */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="trophy" size={22} color={colors.warning} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Most Active Members</Text>
          </View>
          
          {topMembers.length > 0 ? (
            topMembers.map((member, idx) => (
              <View key={member.userId} style={[styles.memberCard, { borderBottomColor: colors.divider }]}>
                <View style={styles.memberRank}>
                  <Text style={[styles.rankNumber, { color: idx < 3 ? colors.warning : colors.textSecondary }]}>#{idx + 1}</Text>
                </View>
                <View style={[styles.memberAvatar, { backgroundColor: colors.primaryLight }]}>
                  <Text style={[styles.memberInitial, { color: colors.primary }]}>{member.name[0]}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.memberName, { color: colors.text }]}>{member.name}</Text>
                  <Text style={[styles.memberBelt, { color: colors.textSecondary }]}>{member.belt}</Text>
                </View>
                <View style={styles.memberStats}>
                  <View style={styles.memberStatItem}>
                    <Ionicons name="calendar" size={14} color={colors.textSecondary} />
                    <Text style={[styles.memberStatText, { color: colors.textSecondary }]}>{member.sessions}</Text>
                  </View>
                  <View style={styles.memberStatItem}>
                    <Ionicons name="time" size={14} color={colors.textSecondary} />
                    <Text style={[styles.memberStatText, { color: colors.textSecondary }]}>{member.hours}h</Text>
                  </View>
                </View>
              </View>
            ))
          ) : (
            <View style={{ paddingVertical: 20, alignItems: 'center' }}>
              <Ionicons name="people-outline" size={48} color={colors.textTertiary} />
              <Text style={[{ marginTop: 12, color: colors.textSecondary, textAlign: 'center' }]}>
                No member activity yet
              </Text>
            </View>
          )}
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
  subtitle: { fontSize: 14, marginTop: 2, fontWeight: '600' },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16
  },
  statCard: {
    flex: 1,
    minWidth: '47%',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12
  },
  statValue: { fontSize: 24, fontWeight: '900', marginBottom: 4 },
  statLabel: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  chartCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  chartTitle: { fontSize: 18, fontWeight: '800' },
  timeRangePicker: { flexDirection: 'row', gap: 8 },
  timeRangeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8
  },
  timeRangeText: { fontSize: 13, fontWeight: '700' },
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 120,
    gap: 8
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
    gap: 4
  },
  barWrapper: {
    width: '100%',
    height: 80,
    justifyContent: 'flex-end'
  },
  bar: {
    width: '100%',
    borderRadius: 4
  },
  barLabel: { fontSize: 10, fontWeight: '700' },
  barValue: { fontSize: 11, fontWeight: '600' },
  section: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16
  },
  sectionTitle: { fontSize: 18, fontWeight: '800' },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: 1
  },
  memberRank: {
    width: 32,
    alignItems: 'center'
  },
  rankNumber: { fontSize: 16, fontWeight: '900' },
  memberAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  memberInitial: { fontSize: 18, fontWeight: '800' },
  memberName: { fontSize: 16, fontWeight: '800' },
  memberBelt: { fontSize: 13, marginTop: 2 },
  memberStats: { gap: 6 },
  memberStatItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  memberStatText: { fontSize: 12, fontWeight: '600' },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16
  },
  quickActionCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    gap: 12
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  quickActionTitle: {
    fontSize: 15,
    fontWeight: '800'
  },
  quickActionSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
    opacity: 0.8
  }
});
