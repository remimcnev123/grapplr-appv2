import { View, Text, StyleSheet } from 'react-native';
import { useSessions } from './SessionsContext';

export function FocusCard() {
  const { stats } = useSessions();

  if (stats.topFocusAreas.length === 0) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>Top Focus Areas</Text>
        <Text style={styles.emptyText}>Log sessions to see your top focus areas</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Top Focus Areas</Text>
      {stats.topFocusAreas.map((item, idx) => (
        <View key={item.area} style={styles.row}>
          <View style={styles.rankBadge}>
            <Text style={styles.rankText}>#{idx + 1}</Text>
          </View>
          <Text style={styles.area}>{item.area}</Text>
          <Text style={styles.count}>{item.count}x</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginTop: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  title: { color: '#6B7280', fontWeight: '700', marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  rankBadge: { 
    width: 28, 
    height: 28, 
    borderRadius: 14, 
    backgroundColor: '#EFF6FF', 
    alignItems: 'center', 
    justifyContent: 'center',
    marginRight: 12 
  },
  rankText: { fontSize: 12, fontWeight: '800', color: '#2563EB' },
  area: { flex: 1, fontSize: 16, fontWeight: '700' },
  count: { fontSize: 16, fontWeight: '800', color: '#2563EB' },
  emptyText: { color: '#9CA3AF', marginTop: 8 }
});
