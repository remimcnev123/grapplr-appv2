import { View, Text, StyleSheet } from 'react-native';
import { useSessions } from './SessionsContext';
import { useTheme } from './ThemeContext';

export function FocusCard() {
  const { stats } = useSessions();
  const { colors } = useTheme();

  if (stats.topFocusAreas.length === 0) {
    return (
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <Text style={[styles.title, { color: colors.textSecondary }]}>Top Focus Areas</Text>
        <Text style={[styles.emptyText, { color: colors.textTertiary }]}>Log sessions to see your top focus areas</Text>
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      <Text style={[styles.title, { color: colors.textSecondary }]}>Top Focus Areas</Text>
      {stats.topFocusAreas.map((item, idx) => (
        <View key={item.area} style={styles.row}>
          <View style={[styles.rankBadge, { backgroundColor: colors.primaryLight }]}>
            <Text style={[styles.rankText, { color: colors.primary }]}>#{idx + 1}</Text>
          </View>
          <Text style={[styles.area, { color: colors.text }]}>{item.area}</Text>
          <Text style={[styles.count, { color: colors.primary }]}>{item.count}x</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, padding: 16, marginTop: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  title: { fontWeight: '700', marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  rankBadge: { 
    width: 28, 
    height: 28, 
    borderRadius: 14, 
    alignItems: 'center', 
    justifyContent: 'center',
    marginRight: 12 
  },
  rankText: { fontSize: 12, fontWeight: '800' },
  area: { flex: 1, fontSize: 16, fontWeight: '700' },
  count: { fontSize: 16, fontWeight: '800' },
  emptyText: { marginTop: 8 }
});
