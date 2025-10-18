import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSessions } from '@/components/SessionsContext';

export function AnalyticsCard() {
  const { stats, sessions } = useSessions();
  const [expanded, setExpanded] = useState(false);

  // Calculate additional insights
  const totalRolls = sessions.reduce((sum, s) => sum + s.rolls.length, 0);
  const totalSubsByMe = stats.mostCommonSubsByMe.reduce((sum, s) => sum + s.count, 0);
  const totalSubsOnMe = stats.mostCommonSubsOnMe.reduce((sum, s) => sum + s.count, 0);
  const tapsPerRoll = totalRolls > 0 ? (totalSubsOnMe / totalRolls).toFixed(1) : '0.0';
  
  if (!expanded) {
    return (
      <TouchableOpacity style={styles.collapsedButton} onPress={() => setExpanded(true)}>
        <Ionicons name="stats-chart" size={20} color="#2563EB" />
        <Text style={styles.collapsedButtonText}>View Analytics & Insights</Text>
        <Ionicons name="chevron-down" size={20} color="#6B7280" />
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="stats-chart" size={24} color="#2563EB" />
          <Text style={styles.title}>Analytics & Insights</Text>
        </View>
        <TouchableOpacity onPress={() => setExpanded(false)}>
          <Ionicons name="chevron-up" size={24} color="#6B7280" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{totalRolls}</Text>
          <Text style={styles.statLabel}>Total Rolls</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#10B981' }]}>{totalSubsByMe}</Text>
          <Text style={styles.statLabel}>Subs by Me</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#EF4444' }]}>{totalSubsOnMe}</Text>
          <Text style={styles.statLabel}>Got Caught</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#F59E0B' }]}>{tapsPerRoll}</Text>
          <Text style={styles.statLabel}>Taps/Roll</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={{ marginBottom: 16 }}>
        <View style={styles.sectionHeader}>
          <Ionicons name="trophy" size={18} color="#10B981" />
          <Text style={styles.subtitle}>Your Best Submissions</Text>
        </View>
        {stats.mostCommonSubsByMe.length === 0 ? (
          <Text style={styles.empty}>No submission data yet. Start logging rolls!</Text>
        ) : (
          stats.mostCommonSubsByMe.map((s, idx) => (
            <View key={s.name} style={styles.insightRow}>
              <View style={[styles.rankBadge, { backgroundColor: '#10B98122' }]}>
                <Text style={[styles.rankText, { color: '#10B981' }]}>#{idx + 1}</Text>
              </View>
              <Text style={styles.insightText}>{s.name}</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{s.count}x</Text>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.divider} />

      <View>
        <View style={styles.sectionHeader}>
          <Ionicons name="alert-circle" size={18} color="#EF4444" />
          <Text style={styles.subtitle}>What You Get Caught With Most</Text>
        </View>
        {stats.mostCommonSubsOnMe.length === 0 ? (
          <Text style={styles.empty}>No data yet. Keep training!</Text>
        ) : (
          stats.mostCommonSubsOnMe.map((s, idx) => (
            <View key={s.name} style={styles.insightRow}>
              <View style={[styles.rankBadge, { backgroundColor: '#EF444422' }]}>
                <Text style={[styles.rankText, { color: '#EF4444' }]}>#{idx + 1}</Text>
              </View>
              <Text style={styles.insightText}>{s.name}</Text>
              <View style={[styles.countBadge, { backgroundColor: '#FEE2E2' }]}>
                <Text style={[styles.countText, { color: '#EF4444' }]}>{s.count}x</Text>
              </View>
            </View>
          ))
        )}
        {stats.mostCommonSubsOnMe.length > 0 && (
          <View style={styles.tipBox}>
            <Ionicons name="bulb" size={16} color="#F59E0B" />
            <Text style={styles.tipText}>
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
    backgroundColor: '#fff',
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
    fontWeight: '700',
    color: '#374151'
  },
  card: {
    backgroundColor: '#fff',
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
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center'
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#2563EB'
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center'
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 16
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12
  },
  subtitle: { fontSize: 16, fontWeight: '800', color: '#374151' },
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
    fontWeight: '700',
    color: '#374151'
  },
  countBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8
  },
  countText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#2563EB'
  },
  empty: {
    color: '#9CA3AF',
    fontSize: 14,
    fontStyle: 'italic'
  },
  tipBox: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 10,
    marginTop: 12
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: '#92400E',
    lineHeight: 18
  }
});
