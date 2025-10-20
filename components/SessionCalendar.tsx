import { View, Text, StyleSheet } from 'react-native';
import { useSessions } from './SessionsContext';
import { useTheme } from './ThemeContext';

export function SessionCalendar() {
  const { sessions } = useSessions();
  const { colors } = useTheme();

  // Get current month info
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  
  // Get first day of month and total days in month
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
  const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sunday

  // Get dates with sessions this month
  const sessionDates = new Set(
    sessions
      .filter(s => {
        const sessionDate = new Date(s.dateISO);
        return sessionDate.getMonth() === currentMonth && 
               sessionDate.getFullYear() === currentYear;
      })
      .map(s => new Date(s.dateISO).getDate())
  );

  // Month names
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                      'July', 'August', 'September', 'October', 'November', 'December'];

  // Build calendar grid
  const calendarDays: (number | null)[] = [];
  
  // Add empty cells for days before month starts
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null);
  }
  
  // Add all days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  const isToday = (day: number | null) => {
    if (day === null) return false;
    return day === today.getDate() && 
           currentMonth === today.getMonth() && 
           currentYear === today.getFullYear();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <Text style={[styles.monthTitle, { color: colors.text }]}>{monthNames[currentMonth]} {currentYear}</Text>
      
      {/* Day labels */}
      <View style={styles.weekRow}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
          <View key={idx} style={styles.dayLabel}>
            <Text style={[styles.dayLabelText, { color: colors.textTertiary }]}>{day}</Text>
          </View>
        ))}
      </View>

      {/* Calendar grid */}
      <View style={styles.grid}>
        {calendarDays.map((day, idx) => (
          <View key={idx} style={styles.dayCell}>
            {day !== null && (
              <View style={[
                styles.dayCircle,
                isToday(day) && [styles.todayCircle, { backgroundColor: colors.warningLight, borderColor: colors.warning }],
                sessionDates.has(day) && [styles.sessionCircle, { backgroundColor: colors.primary }]
              ]}>
                <Text style={[
                  styles.dayText,
                  { color: colors.text },
                  isToday(day) && [styles.todayText, { color: colors.warning }],
                  sessionDates.has(day) && styles.sessionText
                ]}>
                  {day}
                </Text>
              </View>
            )}
          </View>
        ))}
      </View>

      <View style={[styles.legend, { borderTopColor: colors.border }]}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>Training Day</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.warning, borderWidth: 2, borderColor: colors.warning }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>Today</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center'
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 8
  },
  dayLabel: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8
  },
  dayLabelText: {
    fontSize: 12,
    fontWeight: '700'
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  dayCell: {
    width: '14.28%', // 100% / 7 days
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2
  },
  dayCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center'
  },
  todayCircle: {
    borderWidth: 2
  },
  sessionCircle: {
  },
  dayText: {
    fontSize: 13,
    fontWeight: '700'
  },
  todayText: {
    fontWeight: '900'
  },
  sessionText: {
    color: '#fff',
    fontWeight: '900'
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600'
  }
});
