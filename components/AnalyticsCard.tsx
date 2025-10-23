import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSessions } from '@/components/SessionsContext';
import { useTheme } from '@/components/ThemeContext';

// Simple LineGraph component
function LineGraph({ data, color, label, colors, dates }: { data: number[]; color: string; label: string; colors: any; dates?: Date[] }) {
  if (data.length === 0) return null;

  const maxValue = Math.max(...data, 1);
  const minValue = Math.min(...data, 0);
  const range = maxValue - minValue || 1;
  
  const width = 300;
  const height = 80;
  const padding = 10;
  const graphWidth = width - padding * 2;
  const graphHeight = height - padding * 2;
  
  const formatDate = (date: Date) => {
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  return (
    <View style={[styles.graphContainer, { backgroundColor: colors.backgroundTertiary }]}>
      <Text style={[styles.graphLabel, { color: colors.textSecondary }]}>{label}</Text>
      <View style={{ height: height + 30, width, position: 'relative' }}>
        {/* Y-axis labels */}
        <View style={{ position: 'absolute', left: 0, top: padding, bottom: 30 + padding, justifyContent: 'space-between' }}>
          <Text style={[styles.axisLabel, { color: colors.textTertiary }]}>{maxValue.toFixed(1)}</Text>
          <Text style={[styles.axisLabel, { color: colors.textTertiary }]}>{(minValue + range / 2).toFixed(1)}</Text>
          <Text style={[styles.axisLabel, { color: colors.textTertiary }]}>{minValue.toFixed(1)}</Text>
        </View>

        {/* Graph area */}
        <View style={{ position: 'absolute', left: 40, right: padding, top: padding, bottom: 30 + padding }}>
          {/* Grid lines */}
          <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 1, backgroundColor: colors.divider }} />
          <View style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 1, backgroundColor: colors.divider }} />
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 1, backgroundColor: colors.divider }} />
          
          {/* Data points and line */}
          {data.map((value, index) => {
            const x = (index / (data.length - 1 || 1)) * (graphWidth - 40);
            const y = graphHeight - ((value - minValue) / range) * graphHeight;
            const nextIndex = index + 1;
            
            return (
              <View key={index}>
                {/* Data point */}
                <View style={{
                  position: 'absolute',
                  left: x - 3,
                  top: y - 3,
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: color
                }} />
                
                {/* Line to next point */}
                {nextIndex < data.length && (() => {
                  const nextValue = data[nextIndex];
                  const nextX = (nextIndex / (data.length - 1)) * (graphWidth - 40);
                  const nextY = graphHeight - ((nextValue - minValue) / range) * graphHeight;
                  const lineWidth = Math.sqrt(Math.pow(nextX - x, 2) + Math.pow(nextY - y, 2));
                  const angle = Math.atan2(nextY - y, nextX - x) * (180 / Math.PI);
                  
                  return (
                    <View style={{
                      position: 'absolute',
                      left: x,
                      top: y,
                      width: lineWidth,
                      height: 2,
                      backgroundColor: color,
                      transform: [{ rotate: `${angle}deg` }],
                      transformOrigin: 'left center'
                    }} />
                  );
                })()}
              </View>
            );
          })}
        </View>
        
        {/* X-axis dates */}
        {dates && dates.length > 0 && (
          <View style={{ position: 'absolute', left: 40, right: padding, bottom: 0, flexDirection: 'row', justifyContent: 'space-between' }}>
            {dates.map((date, idx) => {
              // Show first, middle, and last dates
              if (idx === 0 || idx === Math.floor(dates.length / 2) || idx === dates.length - 1) {
                return (
                  <Text key={idx} style={[styles.axisLabel, { color: colors.textTertiary, fontSize: 9 }]}>
                    {formatDate(date)}
                  </Text>
                );
              }
              return null;
            })}
          </View>
        )}
      </View>
      
      {/* Average value */}
      <Text style={[styles.graphAvg, { color }]}>
        Avg: {(data.reduce((a, b) => a + b, 0) / data.length).toFixed(2)}
      </Text>
    </View>
  );
}

export function AnalyticsCard() {
  const { stats, sessions } = useSessions();
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);

  // Calculate additional insights
  const totalRolls = sessions.reduce((sum, s) => sum + s.rolls.length, 0);
  const totalSubsByMe = stats.mostCommonSubsByMe.reduce((sum, s) => sum + s.count, 0);
  const totalSubsOnMe = stats.mostCommonSubsOnMe.reduce((sum, s) => sum + s.count, 0);
  const tapsPerRoll = totalRolls > 0 ? (totalSubsOnMe / totalRolls).toFixed(1) : '0.0';

  // Calculate time-series data for charts
  const chartData = useMemo(() => {
    // Get last 10 sessions or generate sample data
    const recentSessions = sessions.slice(-10);
    
    // If not enough data, generate sample data
    const dataPoints = recentSessions.length >= 3 ? recentSessions : [
      { rolls: [{ subsLandedByMe: 2, subsCaughtByMe: 1 }, { subsLandedByMe: 1, subsCaughtByMe: 2 }], date: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString() },
      { rolls: [{ subsLandedByMe: 3, subsCaughtByMe: 2 }, { subsLandedByMe: 2, subsCaughtByMe: 1 }], date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() },
      { rolls: [{ subsLandedByMe: 2, subsCaughtByMe: 3 }], date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
      { rolls: [{ subsLandedByMe: 4, subsCaughtByMe: 1 }, { subsLandedByMe: 3, subsCaughtByMe: 2 }], date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
      { rolls: [{ subsLandedByMe: 3, subsCaughtByMe: 2 }], date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
    ];
    
    return dataPoints.map(session => {
      const rollCount = session.rolls.length;
      const totalSubsByMe = session.rolls.reduce((sum: number, roll: any) => sum + (roll.subsLandedByMe || 0), 0);
      const totalSubsOnMe = session.rolls.reduce((sum: number, roll: any) => sum + (roll.subsCaughtByMe || 0), 0);
      
      return {
        date: new Date((session as any).date || Date.now()),
        subsPerRoll: rollCount > 0 ? totalSubsByMe / rollCount : 0,
        caughtPerRoll: rollCount > 0 ? totalSubsOnMe / rollCount : 0
      };
    });
  }, [sessions]);

  if (!expanded) {
    return (
      <TouchableOpacity 
        style={[styles.collapsedButton, { backgroundColor: colors.card }]} 
        onPress={() => setExpanded(true)}
      >
        <Ionicons name="stats-chart" size={20} color={colors.primary} />
        <Text style={[styles.collapsedButtonText, { color: colors.text }]}>View Analytics & Insights</Text>
        <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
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

      {/* Line Graphs */}
      <View style={{ marginBottom: 16 }}>
        <View style={styles.sectionHeader}>
          <Ionicons name="trending-up" size={18} color={colors.primary} />
          <Text style={[styles.subtitle, { color: colors.text }]}>Performance Over Time</Text>
        </View>
        
        <LineGraph 
          data={chartData.map(d => d.subsPerRoll)}
          dates={chartData.map(d => d.date)}
          color={colors.success}
          label="Subs per Roll"
          colors={colors}
        />
        
        <View style={{ height: 16 }} />
        
        <LineGraph 
          data={chartData.map(d => d.caughtPerRoll)}
          dates={chartData.map(d => d.date)}
          color={colors.error}
          label="Caught per Roll"
          colors={colors}
        />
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
  graphContainer: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12
  },
  graphLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8
  },
  axisLabel: {
    fontSize: 10,
    fontWeight: '600'
  },
  graphAvg: {
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 8
  }
});
