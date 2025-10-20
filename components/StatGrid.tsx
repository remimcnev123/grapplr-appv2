import { View, Text, StyleSheet } from 'react-native';
import { useSessions } from './SessionsContext';
import { SessionCalendar } from './SessionCalendar';
import { useTheme } from './ThemeContext';

const Item = ({ title, value }: { title: string; value: string }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.statCard, { backgroundColor: colors.card }]}>
      <Text style={[styles.statTitle, { color: colors.textSecondary }]}>{title}</Text>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
};

function formatDuration(minutes: number): string {
  if (minutes === 0) return '0 min';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours} h`;
  return `${hours}h ${mins}m`;
}

export function StatGrid() {
  const { stats } = useSessions();
  
  return (
    <View>
      {/* Top Row */}
      <View style={styles.grid}>
        <Item 
          title="🕒 All Time" 
          value={formatDuration(stats.totalDurationAllTime)} 
        />
        <Item 
          title="📅 This Month" 
          value={formatDuration(stats.totalDurationThisMonth)} 
        />
      </View>
      
      {/* Calendar */}
      <SessionCalendar />
      
      {/* Bottom Row */}
      <View style={styles.grid}>
        <Item 
          title="Streak" 
          value={stats.streakDays === 0 ? '—' : `${stats.streakDays} ${stats.streakDays === 1 ? 'day' : 'days'}`} 
        />
        <Item 
          title="Sessions" 
          value={stats.totalSessions.toString()} 
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: { borderRadius: 14, padding: 16, width: '48%', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  statTitle: { fontWeight: '600' },
  statValue: { marginTop: 8, fontSize: 22, fontWeight: '800' }
});
