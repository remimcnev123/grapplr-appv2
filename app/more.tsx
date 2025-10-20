import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
// @ts-ignore
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import LeaderboardScreen from './leaderboard';

type ModalView = 'leaderboard' | 'timer' | 'events' | null;

export default function MoreScreen() {
  const [activeModal, setActiveModal] = useState<ModalView>(null);
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const menuItems = [
    { id: 'leaderboard', title: 'Leaderboards', icon: 'trophy', color: '#8B5CF6', description: 'View top athletes & gyms' },
    { id: 'timer', title: 'BJJ Timer', icon: 'timer', color: '#3B82F6', description: 'Customize your rolling sessions' },
    { id: 'events', title: 'Event Finder', icon: 'calendar', color: '#EF4444', description: 'Find nearby seminars & comps' },
    { id: 'ai-analysis', title: 'AI Analysis', icon: 'camera', color: '#10B981', description: 'Analyze your technique with AI' },
    { id: 'settings', title: 'Settings', icon: 'settings', color: '#6B7280', description: 'App preferences & account' },
  ];

  const handleMenuPress = (id: string) => {
    if (id === 'settings') {
      router.push('/settings');
    } else if (id === 'ai-analysis') {
      router.push('/ai-analysis');
    } else {
      setActiveModal(id as ModalView);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>More</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Tools & resources</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
          <View style={{ gap: 12 }}>
            {menuItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.menuCard, { backgroundColor: colors.card }]}
                onPress={() => handleMenuPress(item.id)}
                activeOpacity={0.7}
              >
                <View style={[styles.iconContainer, { backgroundColor: item.color + '22' }]}>
                  <Ionicons name={item.icon as any} size={28} color={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.menuTitle, { color: colors.text }]}>{item.title}</Text>
                  <Text style={[styles.menuDescription, { color: colors.textSecondary }]}>{item.description}</Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color={colors.textTertiary} />
              </TouchableOpacity>
            ))}
          </View>

          {/* Info Section */}
          <View style={[styles.infoCard, { backgroundColor: colors.primary + '22' }]}>
            <Ionicons name="information-circle" size={20} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.infoTitle, { color: colors.primary }]}>Need Help?</Text>
              <Text style={[styles.infoText, { color: colors.primary }]}>Contact support or view our FAQs</Text>
            </View>
          </View>

          {/* Version */}
          <Text style={[styles.version, { color: colors.textTertiary }]}>Version 1.0.0</Text>
        </ScrollView>

        {/* Leaderboard Modal */}
        <Modal
          visible={activeModal === 'leaderboard'}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setActiveModal(null)}
        >
          <SafeAreaView style={{ flex: 1 }} edges={['top']}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setActiveModal(null)} style={styles.closeButton}>
                <Ionicons name="close" size={28} color="#374151" />
              </TouchableOpacity>
            </View>
            <LeaderboardScreen />
          </SafeAreaView>
        </Modal>

        {/* Timer Modal */}
        <Modal
          visible={activeModal === 'timer'}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setActiveModal(null)}
        >
          <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>BJJ Timer</Text>
              <TouchableOpacity onPress={() => setActiveModal(null)} style={styles.closeButton}>
                <Ionicons name="close" size={28} color="#374151" />
              </TouchableOpacity>
            </View>
            <TimerView />
          </SafeAreaView>
        </Modal>

        {/* Events Modal */}
        <Modal
          visible={activeModal === 'events'}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setActiveModal(null)}
        >
          <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Event Finder</Text>
              <TouchableOpacity onPress={() => setActiveModal(null)} style={styles.closeButton}>
                <Ionicons name="close" size={28} color="#374151" />
              </TouchableOpacity>
            </View>
            <EventsView />
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    </View>
  );
}

// Timer Component
function TimerView() {
  const [rollTime, setRollTime] = useState(5);
  const [breakTime, setBreakTime] = useState(1);
  const [isRunning, setIsRunning] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<'roll' | 'break'>('roll');
  const [timeLeft, setTimeLeft] = useState(5 * 60);

  // Update timeLeft when settings change (only when not running)
  useEffect(() => {
    if (!isRunning) {
      setTimeLeft(currentPhase === 'roll' ? rollTime * 60 : breakTime * 60);
    }
  }, [rollTime, breakTime, currentPhase, isRunning]);

  // Countdown logic
  useEffect(() => {
    let interval: any = null;

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Switch phase when time runs out
            const nextPhase = currentPhase === 'roll' ? 'break' : 'roll';
            setCurrentPhase(nextPhase);
            return nextPhase === 'roll' ? rollTime * 60 : breakTime * 60;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft, currentPhase, rollTime, breakTime]);

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <View style={styles.timerContainer}>
        <View style={[styles.timerDisplay, { backgroundColor: currentPhase === 'roll' ? '#3B82F6' : '#F59E0B' }]}>
          <Text style={styles.phaseText}>{currentPhase === 'roll' ? '🥋 Rolling' : '⏸️ Break'}</Text>
          <Text style={styles.timerText}>
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
          </Text>
        </View>

        <View style={styles.settingsCard}>
          <Text style={styles.settingsTitle}>Timer Settings</Text>
          
          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Roll Duration</Text>
              <Text style={styles.settingValue}>{rollTime} minutes</Text>
            </View>
            <View style={styles.buttonGroup}>
              <TouchableOpacity 
                style={styles.adjustButton} 
                onPress={() => setRollTime(Math.max(1, rollTime - 1))}
              >
                <Ionicons name="remove" size={20} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.adjustButton} 
                onPress={() => setRollTime(rollTime + 1)}
              >
                <Ionicons name="add" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Break Duration</Text>
              <Text style={styles.settingValue}>{breakTime} minutes</Text>
            </View>
            <View style={styles.buttonGroup}>
              <TouchableOpacity 
                style={styles.adjustButton} 
                onPress={() => setBreakTime(Math.max(1, breakTime - 1))}
              >
                <Ionicons name="remove" size={20} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.adjustButton} 
                onPress={() => setBreakTime(breakTime + 1)}
              >
                <Ionicons name="add" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.controlButton, isRunning && { backgroundColor: '#EF4444' }]}
          onPress={() => setIsRunning(!isRunning)}
        >
          <Ionicons name={isRunning ? 'pause' : 'play'} size={32} color="#fff" />
          <Text style={styles.controlButtonText}>{isRunning ? 'Pause' : 'Start'}</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.resetButton}
          onPress={() => {
            setIsRunning(false);
            setCurrentPhase('roll');
            setTimeLeft(rollTime * 60);
          }}
        >
          <Ionicons name="refresh" size={24} color="#6B7280" />
          <Text style={styles.resetButtonText}>Reset Timer</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// Events Component
function EventsView() {
  const events = [
    { 
      id: '1', 
      title: 'Roger Gracie Seminar', 
      date: 'Nov 15, 2025', 
      location: 'London', 
      type: 'Seminar',
      price: '£75',
      icon: 'school',
      color: '#8B5CF6'
    },
    { 
      id: '2', 
      title: 'IBJJF European Open', 
      date: 'Dec 2-5, 2025', 
      location: 'Lisbon, Portugal', 
      type: 'Competition',
      price: '£90',
      icon: 'trophy',
      color: '#EF4444'
    },
    { 
      id: '3', 
      title: 'Leg Lock Workshop', 
      date: 'Nov 22, 2025', 
      location: 'Manchester', 
      type: 'Workshop',
      price: '£45',
      icon: 'fitness',
      color: '#F59E0B'
    },
    { 
      id: '4', 
      title: 'NAGA UK Championships', 
      date: 'Jan 18, 2026', 
      location: 'Birmingham', 
      type: 'Competition',
      price: '£65',
      icon: 'trophy',
      color: '#EF4444'
    },
    { 
      id: '5', 
      title: 'Self-Defense Seminar', 
      date: 'Dec 8, 2025', 
      location: 'Leeds', 
      type: 'Seminar',
      price: '£35',
      icon: 'shield',
      color: '#10B981'
    },
  ];

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 20 }}>
      <View style={styles.filterRow}>
        <TouchableOpacity style={styles.filterChip}>
          <Text style={styles.filterText}>All Events</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.filterChip, { backgroundColor: '#F3F4F6' }]}>
          <Text style={[styles.filterText, { color: '#6B7280' }]}>Seminars</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.filterChip, { backgroundColor: '#F3F4F6' }]}>
          <Text style={[styles.filterText, { color: '#6B7280' }]}>Competitions</Text>
        </TouchableOpacity>
      </View>

      <View style={{ gap: 12 }}>
        {events.map((event) => (
          <TouchableOpacity key={event.id} style={styles.eventCard}>
            <View style={[styles.eventIcon, { backgroundColor: event.color + '22' }]}>
              <Ionicons name={event.icon as any} size={28} color={event.color} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.eventHeader}>
                <Text style={styles.eventTitle}>{event.title}</Text>
                <View style={[styles.typeBadge, { backgroundColor: event.color + '22' }]}>
                  <Text style={[styles.typeText, { color: event.color }]}>{event.type}</Text>
                </View>
              </View>
              <View style={styles.eventMeta}>
                <View style={styles.metaItem}>
                  <Ionicons name="calendar-outline" size={14} color="#6B7280" />
                  <Text style={styles.metaText}>{event.date}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Ionicons name="location-outline" size={14} color="#6B7280" />
                  <Text style={styles.metaText}>{event.location}</Text>
                </View>
              </View>
              <Text style={styles.priceText}>{event.price}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16
  },
  title: { fontSize: 28, fontWeight: '900', color: '#6B21A8' },
  subtitle: { fontSize: 14, fontWeight: '600', color: '#7C3AED', marginTop: 2 },
  menuCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 }
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center'
  },
  menuTitle: { fontSize: 18, fontWeight: '800', color: '#1F2937', marginBottom: 4 },
  menuDescription: { fontSize: 13, color: '#6B7280', fontWeight: '600' },
  infoCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    marginTop: 20
  },
  infoTitle: { fontSize: 15, fontWeight: '800', color: '#1E40AF', marginBottom: 2 },
  infoText: { fontSize: 13, color: '#1E40AF', lineHeight: 18 },
  version: {
    textAlign: 'center',
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 20,
    fontWeight: '600'
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12
  },
  modalTitle: { fontSize: 24, fontWeight: '800', color: '#1F2937' },
  closeButton: { padding: 4 },
  
  // Timer styles
  timerContainer: { alignItems: 'center' },
  timerDisplay: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 }
  },
  phaseText: { fontSize: 24, fontWeight: '800', color: '#fff', marginBottom: 10 },
  timerText: { fontSize: 72, fontWeight: '900', color: '#fff' },
  settingsCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  settingsTitle: { fontSize: 18, fontWeight: '800', marginBottom: 16, color: '#1F2937' },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB'
  },
  settingLabel: { fontSize: 15, fontWeight: '700', color: '#374151' },
  settingValue: { fontSize: 20, fontWeight: '800', color: '#2563EB', marginTop: 4 },
  buttonGroup: { flexDirection: 'row', gap: 8 },
  adjustButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center'
  },
  controlButton: {
    width: '100%',
    backgroundColor: '#10B981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }
  },
  controlButtonText: { fontSize: 20, fontWeight: '800', color: '#fff' },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
    marginTop: 12
  },
  resetButtonText: { fontSize: 16, fontWeight: '700', color: '#6B7280' },
  
  // Events styles
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#2563EB'
  },
  filterText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  eventCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  eventIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center'
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6
  },
  eventTitle: { fontSize: 16, fontWeight: '800', color: '#1F2937', flex: 1 },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },
  typeText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  eventMeta: { flexDirection: 'row', gap: 12, marginBottom: 6 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  priceText: { fontSize: 16, fontWeight: '900', color: '#2563EB' }
});
