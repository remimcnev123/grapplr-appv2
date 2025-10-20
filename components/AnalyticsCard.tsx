import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSessions } from '@/components/SessionsContext';
import { useTheme } from '@/components/ThemeContext';
import { useRewardedAd } from '../hooks/useRewardedAd';

export function AnalyticsCard() {
  const { stats, sessions } = useSessions();
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [isShowingAd, setIsShowingAd] = useState(false);
  const { isLoaded, isLoading, error, showAd } = useRewardedAd();

  // Calculate additional insights
  const totalRolls = sessions.reduce((sum, s) => sum + s.rolls.length, 0);
  const totalSubsByMe = stats.mostCommonSubsByMe.reduce((sum, s) => sum + s.count, 0);
  const totalSubsOnMe = stats.mostCommonSubsOnMe.reduce((sum, s) => sum + s.count, 0);
  const tapsPerRoll = totalRolls > 0 ? (totalSubsOnMe / totalRolls).toFixed(1) : '0.0';
  
  const handleViewAnalytics = async () => {
    if (isShowingAd) return;

    setIsShowingAd(true);
    
    try {
      const success = await showAd();
      
      if (success) {
        setExpanded(true);
      } else {
        Alert.alert(
          'Ad Required',
          'You need to watch a 30-second ad to view your analytics and insights.',
          [{ text: 'OK' }]
        );
      }
    } catch (err) {
      console.error('Error showing ad:', err);
      Alert.alert(
        'Ad Error',
        'There was an issue loading the ad. Please try again later.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsShowingAd(false);
    }
  };

  if (!expanded) {
    return (
      <TouchableOpacity 
        style={[styles.collapsedButton, { backgroundColor: colors.card }]} 
        onPress={handleViewAnalytics}
        disabled={isShowingAd || isLoading}
      >
        <Ionicons name="stats-chart" size={20} color={colors.primary} />
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={[styles.collapsedButtonText, { color: colors.text }]}>View Analytics & Insights</Text>
          {(isLoading || isShowingAd) && (
            <ActivityIndicator size="small" color={colors.primary} />
          )}
        </View>
        {!isLoading && !isShowingAd && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="videocam" size={16} color={colors.warning} />
            <Text style={[styles.adLabel, { color: colors.warning }]}>Watch Ad</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="stats-chart" size={24} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }]}>Analytics & Insights</Text>
        </View>
        <TouchableOpacity onPress={() => setExpanded(false)}>
          <Ionicons name="chevron-up" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statBox, { backgroundColor: colors.backgroundTertiary }]}>
          <Text style={[styles.statNumber, { color: colors.primary }]}>{totalRolls}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total Rolls</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.backgroundTertiary }]}>
          <Text style={[styles.statNumber, { color: colors.success }]}>{totalSubsByMe}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Subs by Me</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.backgroundTertiary }]}>
          <Text style={[styles.statNumber, { color: colors.error }]}>{totalSubsOnMe}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Got Caught</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.backgroundTertiary }]}>
          <Text style={[styles.statNumber, { color: colors.warning }]}>{tapsPerRoll}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Taps/Roll</Text>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.divider }]} />

      <View style={{ marginBottom: 16 }}>
        <View style={styles.sectionHeader}>
          <Ionicons name="trophy" size={18} color={colors.success} />
          <Text style={[styles.subtitle, { color: colors.text }]}>Your Best Submissions</Text>
        </View>
        {stats.mostCommonSubsByMe.length === 0 ? (
          <Text style={[styles.empty, { color: colors.textTertiary }]}>No submission data yet. Start logging rolls!</Text>
        ) : (
          stats.mostCommonSubsByMe.map((s, idx) => (
            <View key={s.name} style={styles.insightRow}>
              <View style={[styles.rankBadge, { backgroundColor: colors.successLight }]}>
                <Text style={[styles.rankText, { color: colors.success }]}>#{idx + 1}</Text>
              </View>
              <Text style={[styles.insightText, { color: colors.text }]}>{s.name}</Text>
              <View style={[styles.countBadge, { backgroundColor: colors.primaryLight }]}>
                <Text style={[styles.countText, { color: colors.primary }]}>{s.count}x</Text>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={[styles.divider, { backgroundColor: colors.divider }]} />

      <View>
        <View style={styles.sectionHeader}>
          <Ionicons name="alert-circle" size={18} color={colors.error} />
          <Text style={[styles.subtitle, { color: colors.text }]}>What You Get Caught With Most</Text>
        </View>
        {stats.mostCommonSubsOnMe.length === 0 ? (
          <Text style={[styles.empty, { color: colors.textTertiary }]}>No data yet. Keep training!</Text>
        ) : (
          stats.mostCommonSubsOnMe.map((s, idx) => (
            <View key={s.name} style={styles.insightRow}>
              <View style={[styles.rankBadge, { backgroundColor: colors.errorLight }]}>
                <Text style={[styles.rankText, { color: colors.error }]}>#{idx + 1}</Text>
              </View>
              <Text style={[styles.insightText, { color: colors.text }]}>{s.name}</Text>
              <View style={[styles.countBadge, { backgroundColor: colors.errorLight }]}>
                <Text style={[styles.countText, { color: colors.error }]}>{s.count}x</Text>
              </View>
            </View>
          ))
        )}
        {stats.mostCommonSubsOnMe.length > 0 && (
          <View style={[styles.tipBox, { backgroundColor: colors.warningLight }]}>
            <Ionicons name="bulb" size={16} color={colors.warning} />
            <Text style={[styles.tipText, { color: colors.text }]}>
              Focus on defending {stats.mostCommonSubsOnMe[0].name}. Check the technique library for escapes!
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  collapsedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 16,
    marginTop: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  collapsedButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700'
  },
  card: {
    borderRadius: 14,
    padding: 16,
    marginTop: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  title: { fontSize: 18, fontWeight: '800' },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16
  },
  statBox: {
    flex: 1,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center'
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800'
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center'
  },
  divider: {
    height: 1,
    marginVertical: 16
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12
  },
  subtitle: { fontSize: 16, fontWeight: '800' },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 10
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  rankText: {
    fontSize: 12,
    fontWeight: '800'
  },
  insightText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700'
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8
  },
  countText: {
    fontSize: 13,
    fontWeight: '800'
  },
  empty: {
    fontSize: 14,
    fontStyle: 'italic'
  },
  tipBox: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    marginTop: 12
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18
  },
  adLabel: {
    fontSize: 13,
    fontWeight: '700'
  }
});
