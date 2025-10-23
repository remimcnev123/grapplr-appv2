import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
// @ts-ignore
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import { useUser } from '@/components/UserContext';
import LeaderboardScreen from './leaderboard';
import { getAllSessions } from '@/database/sessionsService';
import { getAllAnalyses } from '@/lib/analysisStorage';
import { generatePersonalizedPlan, TrainingPlan } from '@/lib/aiCoachService';
import { getAllEvents, registerUserForEvent, unregisterUserFromEvent, isUserRegisteredForEvent, type Event } from '@/database/eventsService';
import { getUserProfile } from '@/database/userService';

type ModalView = 'leaderboard' | 'timer' | 'events' | 'aicoach' | null;

export default function MoreScreen() {
  const [activeModal, setActiveModal] = useState<ModalView>(null);
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const menuItems = [
    { id: 'aicoach', title: 'AI Coach', icon: 'fitness', color: '#F59E0B', description: 'Get personalized training plans' },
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
          <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setActiveModal(null)} style={styles.closeButton}>
                <Ionicons name="close" size={28} color={colors.text} />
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
              <Text style={[styles.modalTitle, { color: colors.text }]}>BJJ Timer</Text>
              <TouchableOpacity onPress={() => setActiveModal(null)} style={styles.closeButton}>
                <Ionicons name="close" size={28} color={colors.text} />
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
              <Text style={[styles.modalTitle, { color: colors.text }]}>Event Finder</Text>
              <TouchableOpacity onPress={() => setActiveModal(null)} style={styles.closeButton}>
                <Ionicons name="close" size={28} color={colors.text} />
              </TouchableOpacity>
            </View>
            <EventsView />
          </SafeAreaView>
        </Modal>

        {/* AI Coach Modal */}
        <Modal
          visible={activeModal === 'aicoach'}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setActiveModal(null)}
        >
          <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>AI Coach</Text>
              <TouchableOpacity onPress={() => setActiveModal(null)} style={styles.closeButton}>
                <Ionicons name="close" size={28} color={colors.text} />
              </TouchableOpacity>
            </View>
            <AICoachView />
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    </View>
  );
}

// Timer Component
function TimerView() {
  const { colors } = useTheme();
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

        <View style={[styles.settingsCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.settingsTitle, { color: colors.text }]}>Timer Settings</Text>
          
          <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingLabel, { color: colors.text }]}>Roll Duration</Text>
              <Text style={[styles.settingValue, { color: colors.primary }]}>{rollTime} minutes</Text>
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

          <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingLabel, { color: colors.text }]}>Break Duration</Text>
              <Text style={[styles.settingValue, { color: colors.primary }]}>{breakTime} minutes</Text>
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
          <Ionicons name="refresh" size={24} color={colors.textSecondary} />
          <Text style={[styles.resetButtonText, { color: colors.textSecondary }]}>Reset Timer</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// Events Component
function EventsView() {
  const { colors } = useTheme();
  const { profile } = useUser();
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'open-mat' | 'seminar' | 'competition'>('all');
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [registeredEvents, setRegisteredEvents] = useState<Set<number>>(new Set());
  
  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const allEvents = await getAllEvents();
      setEvents(allEvents);
      
      // Check which events user is registered for
      const userProfile = await getUserProfile();
      if (userProfile) {
        const registeredSet = new Set<number>();
        for (const event of allEvents) {
          const isRegistered = await isUserRegisteredForEvent(userProfile.id, event.id);
          if (isRegistered) {
            registeredSet.add(event.id);
          }
        }
        setRegisteredEvents(registeredSet);
      }
    } catch (error) {
      console.error('Failed to load events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEventSignup = async (event: Event) => {
    try {
      let userProfile = await getUserProfile();
      
      // Create default profile if doesn't exist
      if (!userProfile) {
        const { createUserProfile } = await import('@/database/userService');
        const profileId = await createUserProfile({
          name: 'User',
          belt: 'White Belt',
          gym: 'BJJ Gym',
          location: 'Location',
          joinedDate: new Date().toISOString().split('T')[0],
          isPublic: true,
          accountType: 'grappler'
        });
        userProfile = await getUserProfile();
        if (!userProfile) {
          Alert.alert('Error', 'Failed to create profile. Please update your profile in settings.');
          return;
        }
      }

      const isRegistered = registeredEvents.has(event.id);
      
      if (isRegistered) {
        await unregisterUserFromEvent(userProfile.id, event.id);
        setRegisteredEvents(prev => {
          const newSet = new Set(prev);
          newSet.delete(event.id);
          return newSet;
        });
        Alert.alert('Success', `Unregistered from ${event.title}`);
      } else {
        await registerUserForEvent(userProfile.id, event.id);
        setRegisteredEvents(prev => new Set(prev).add(event.id));
        Alert.alert('Success', `Registered for ${event.title}!`);
      }
    } catch (error) {
      console.error('Failed to toggle registration:', error);
      Alert.alert('Error', 'Failed to update registration');
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'open-mat': return 'people';
      case 'seminar': return 'school';
      case 'competition': return 'trophy';
      default: return 'calendar';
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'open-mat': return '#10B981';
      case 'seminar': return '#8B5CF6';
      case 'competition': return '#EF4444';
      default: return '#3B82F6';
    }
  };

  const filteredEvents = events.filter(event => {
    if (selectedFilter === 'all') return true;
    return event.type === selectedFilter;
  });

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 20 }}>
      <View style={styles.filterRow}>
        <TouchableOpacity 
          style={[styles.filterChip, selectedFilter === 'all' && { backgroundColor: colors.primary }]}
          onPress={() => setSelectedFilter('all')}
        >
          <Text style={[styles.filterText, selectedFilter !== 'all' && { color: colors.text }]}>All</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterChip, selectedFilter === 'open-mat' && { backgroundColor: colors.success }, selectedFilter !== 'open-mat' && { backgroundColor: colors.card }]}
          onPress={() => setSelectedFilter('open-mat')}
        >
          <Text style={[styles.filterText, selectedFilter !== 'open-mat' && { color: colors.text }]}>Open Mat</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterChip, selectedFilter === 'seminar' && { backgroundColor: colors.primary }, selectedFilter !== 'seminar' && { backgroundColor: colors.card }]}
          onPress={() => setSelectedFilter('seminar')}
        >
          <Text style={[styles.filterText, selectedFilter !== 'seminar' && { color: colors.text }]}>Seminars</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterChip, selectedFilter === 'competition' && { backgroundColor: colors.error }, selectedFilter !== 'competition' && { backgroundColor: colors.card }]}
          onPress={() => setSelectedFilter('competition')}
        >
          <Text style={[styles.filterText, selectedFilter !== 'competition' && { color: colors.text }]}>Competitions</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={{ padding: 40, alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[{ color: colors.textSecondary, marginTop: 12 }]}>Loading events...</Text>
        </View>
      ) : events.length === 0 ? (
        <View style={{ padding: 40, alignItems: 'center' }}>
          <Ionicons name="calendar-outline" size={64} color={colors.textTertiary} />
          <Text style={[{ color: colors.textSecondary, marginTop: 12, fontSize: 16, fontWeight: '700' }]}>No events available</Text>
          <Text style={[{ color: colors.textTertiary, marginTop: 4, fontSize: 14 }]}>Check back later for new events</Text>
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {filteredEvents.map((event) => {
            const eventColor = getEventColor(event.type);
            const isRegistered = registeredEvents.has(event.id);
            const eventDate = new Date(event.date);
            
            return (
              <View key={event.id} style={[styles.eventCard, { backgroundColor: colors.card }]}>
                <View style={[styles.eventIcon, { backgroundColor: eventColor + '22' }]}>
                  <Ionicons name={getEventIcon(event.type) as any} size={28} color={eventColor} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.eventHeader}>
                    <Text style={[styles.eventTitle, { color: colors.text }]} numberOfLines={1}>{event.title}</Text>
                    <View style={[styles.typeBadge, { backgroundColor: eventColor + '22' }]}>
                      <Text style={[styles.typeText, { color: eventColor }]}>{event.type.toUpperCase()}</Text>
                    </View>
                  </View>
                  <View style={styles.eventMeta}>
                    <View style={styles.metaItem}>
                      <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                        {eventDate.toLocaleDateString('en-GB', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>{event.time}</Text>
                    </View>
                  </View>
                  {event.instructor && (
                    <View style={styles.metaItem}>
                      <Ionicons name="person-outline" size={14} color={colors.textSecondary} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>{event.instructor}</Text>
                    </View>
                  )}
                  <Text style={[styles.priceText, { color: colors.primary }]}>
                    {event.price === 0 ? 'Free' : `£${event.price}`}
                  </Text>
                  
                  <TouchableOpacity 
                    style={[styles.registerButton, { 
                      backgroundColor: isRegistered ? colors.errorLight : colors.primaryLight 
                    }]}
                    onPress={() => handleEventSignup(event)}
                  >
                    <Ionicons 
                      name={isRegistered ? 'close-circle' : 'checkmark-circle'} 
                      size={18} 
                      color={isRegistered ? colors.error : colors.primary} 
                    />
                    <Text style={[styles.registerButtonText, { 
                      color: isRegistered ? colors.error : colors.primary 
                    }]}>
                      {isRegistered ? 'Unregister' : 'Register'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

// AI Coach Component
// Hardcoded API key for all users
// Read Hugging Face API key from env (define EXPO_PUBLIC_HUGGINGFACE_API_KEY in .env)
const HUGGINGFACE_API_KEY = process.env.EXPO_PUBLIC_HUGGINGFACE_API_KEY ?? '';

function AICoachView() {
  const { colors } = useTheme();
  const { profile } = useUser();
  const [userQuestion, setUserQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [trainingPlan, setTrainingPlan] = useState<TrainingPlan | null>(null);

  const quickQuestions = [
    'How can I improve my guard game?',
    'What should I focus on for my next belt?',
    'How do I defend against submissions better?',
    'What drills should I do to improve my escapes?',
    'Am I ready to compete?'
  ];

  const handleGeneratePlan = async () => {
    if (!userQuestion.trim()) {
      Alert.alert('Question Required', 'Please enter a question or select a quick question.');
      return;
    }

    setIsLoading(true);
    try {
      // Gather all user data
      const sessions = await getAllSessions();
      const analyses = await getAllAnalyses();

      // Generate personalized plan with hardcoded API key
      const plan = await generatePersonalizedPlan(
        profile,
        sessions,
        analyses,
        userQuestion,
        HUGGINGFACE_API_KEY
      );

      setTrainingPlan(plan);
    } catch (error) {
      console.error('Error generating plan:', error);
      Alert.alert(
        'Generation Failed',
        'Could not generate training plan. Please try again in a few moments.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      {/* Info Card */}
      <View style={[styles.aiCoachInfoCard, { backgroundColor: colors.primary + '22' }]}>
        <Ionicons name="information-circle" size={24} color={colors.primary} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.aiCoachInfoTitle, { color: colors.primary }]}>
            AI-Powered Training Plans
          </Text>
          <Text style={[styles.aiCoachInfoText, { color: colors.primary }]}>
            Ask a question about your training and get a personalized 4-week plan based on all your sessions, rolls, and AI analysis feedback.
          </Text>
        </View>
      </View>

      {/* Quick Questions */}
      {!trainingPlan && (
        <>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Quick Questions</Text>
          <View style={{ gap: 8, marginBottom: 20 }}>
            {quickQuestions.map((q, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.quickQuestionChip, { backgroundColor: colors.card }]}
                onPress={() => setUserQuestion(q)}
              >
                <Text style={[styles.quickQuestionText, { color: colors.text }]}>{q}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Custom Question Input */}
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Or Ask Your Own Question</Text>
          <TextInput
            style={[styles.questionInput, { 
              backgroundColor: colors.card, 
              color: colors.text,
              borderColor: colors.border 
            }]}
            placeholder="What do you want to work on? Be specific..."
            placeholderTextColor={colors.textSecondary}
            value={userQuestion}
            onChangeText={setUserQuestion}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          {/* Generate Button */}
          <TouchableOpacity
            onPress={handleGeneratePlan}
            disabled={isLoading}
            activeOpacity={0.9}
            style={{ marginBottom: 8 }}
          >
            <View style={[styles.generateButton, isLoading && { opacity: 0.6 }]}>
              {isLoading ? (
                <>
                  <ActivityIndicator color="#fff" />
                  <Text style={styles.generateButtonText}>Analyzing Your Data...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="fitness" size={24} color="#fff" />
                  <Text style={styles.generateButtonText}>Generate Training Plan</Text>
                </>
              )}
            </View>
          </TouchableOpacity>

          {/* API Note */}
          <Text style={[styles.freeNote, { color: colors.textSecondary }]}>
            ✨ Powered by Hugging Face AI • Unlimited access included
          </Text>
        </>
      )}

      {/* Training Plan Display */}
      {trainingPlan && (
        <>
          <View style={styles.planHeader}>
            <Text style={[styles.planTitle, { color: colors.text }]}>Your Personalized Plan</Text>
            <TouchableOpacity onPress={() => setTrainingPlan(null)}>
              <Ionicons name="refresh" size={24} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Weekly Focus */}
          <View style={[styles.planSection, { backgroundColor: colors.card }]}>
            <View style={styles.planSectionHeader}>
              <Ionicons name="calendar" size={20} color="#F59E0B" />
              <Text style={[styles.planSectionTitle, { color: colors.text }]}>4-Week Focus</Text>
            </View>
            {trainingPlan.weeklyFocus.map((focus, i) => (
              <View key={i} style={styles.planItem}>
                <Text style={[styles.planItemText, { color: colors.text }]}>
                  <Text style={{ fontWeight: '800' }}>Week {i + 1}:</Text> {focus}
                </Text>
              </View>
            ))}
          </View>

          {/* Specific Drills */}
          <View style={[styles.planSection, { backgroundColor: colors.card }]}>
            <View style={styles.planSectionHeader}>
              <Ionicons name="barbell" size={20} color="#3B82F6" />
              <Text style={[styles.planSectionTitle, { color: colors.text }]}>Drills to Practice</Text>
            </View>
            {trainingPlan.specificDrills.map((drill, i) => (
              <View key={i} style={[styles.drillCard, { backgroundColor: colors.background }]}>
                <Text style={[styles.drillName, { color: colors.text }]}>{drill.name}</Text>
                <Text style={[styles.drillDescription, { color: colors.textSecondary }]}>
                  {drill.description}
                </Text>
                <View style={styles.drillMeta}>
                  <View style={styles.drillMetaItem}>
                    <Ionicons name="repeat" size={14} color={colors.primary} />
                    <Text style={[styles.drillMetaText, { color: colors.primary }]}>{drill.frequency}</Text>
                  </View>
                  <View style={styles.drillMetaItem}>
                    <Ionicons name="time" size={14} color={colors.primary} />
                    <Text style={[styles.drillMetaText, { color: colors.primary }]}>{drill.duration}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* Strengths */}
          <View style={[styles.planSection, { backgroundColor: colors.card }]}>
            <View style={styles.planSectionHeader}>
              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
              <Text style={[styles.planSectionTitle, { color: colors.text }]}>Your Strengths</Text>
            </View>
            {trainingPlan.strengthsToBuildOn.map((strength, i) => (
              <View key={i} style={styles.planItem}>
                <Ionicons name="checkmark" size={16} color="#10B981" />
                <Text style={[styles.planItemText, { color: colors.text }]}>{strength}</Text>
              </View>
            ))}
          </View>

          {/* Weaknesses */}
          <View style={[styles.planSection, { backgroundColor: colors.card }]}>
            <View style={styles.planSectionHeader}>
              <Ionicons name="alert-circle" size={20} color="#EF4444" />
              <Text style={[styles.planSectionTitle, { color: colors.text }]}>Areas to Improve</Text>
            </View>
            {trainingPlan.weaknessesToAddress.map((weakness, i) => (
              <View key={i} style={styles.planItem}>
                <Ionicons name="arrow-forward" size={16} color="#EF4444" />
                <Text style={[styles.planItemText, { color: colors.text }]}>{weakness}</Text>
              </View>
            ))}
          </View>

          {/* Technique Recommendations */}
          <View style={[styles.planSection, { backgroundColor: colors.card }]}>
            <View style={styles.planSectionHeader}>
              <Ionicons name="school" size={20} color="#8B5CF6" />
              <Text style={[styles.planSectionTitle, { color: colors.text }]}>Techniques to Study</Text>
            </View>
            {trainingPlan.techniqueRecommendations.map((tech, i) => (
              <View key={i} style={styles.planItem}>
                <Text style={[styles.planItemText, { color: colors.text }]}>• {tech}</Text>
              </View>
            ))}
          </View>

          {/* Competition Readiness */}
          {trainingPlan.competitionReadiness && (
            <View style={[styles.planSection, { backgroundColor: colors.card }]}>
              <View style={styles.planSectionHeader}>
                <Ionicons name="trophy" size={20} color="#F59E0B" />
                <Text style={[styles.planSectionTitle, { color: colors.text }]}>Competition Readiness</Text>
              </View>
              <Text style={[styles.planText, { color: colors.textSecondary }]}>
                {trainingPlan.competitionReadiness}
              </Text>
            </View>
          )}

          {/* Next Belt Requirements */}
          {trainingPlan.nextBeltRequirements && (
            <View style={[styles.planSection, { backgroundColor: colors.card }]}>
              <View style={styles.planSectionHeader}>
                <Ionicons name="ribbon" size={20} color="#EC4899" />
                <Text style={[styles.planSectionTitle, { color: colors.text }]}>Next Belt Goals</Text>
              </View>
              <Text style={[styles.planText, { color: colors.textSecondary }]}>
                {trainingPlan.nextBeltRequirements}
              </Text>
            </View>
          )}
        </>
      )}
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
  modalTitle: { fontSize: 24, fontWeight: '800' },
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
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  settingsTitle: { fontSize: 18, fontWeight: '800', marginBottom: 16 },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1
  },
  settingLabel: { fontSize: 15, fontWeight: '700' },
  settingValue: { fontSize: 20, fontWeight: '800', marginTop: 4 },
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
  resetButtonText: { fontSize: 16, fontWeight: '700' },
  
  // Events styles
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999
  },
  filterText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  eventCard: {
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
  eventTitle: { fontSize: 16, fontWeight: '800', flex: 1 },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },
  typeText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  eventMeta: { flexDirection: 'row', gap: 12, marginBottom: 6 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, fontWeight: '600' },
  priceText: { fontSize: 16, fontWeight: '900', marginBottom: 8 },
  registerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginTop: 4
  },
  registerButtonText: {
    fontSize: 13,
    fontWeight: '800'
  },

  // AI Coach styles
  aiCoachInfoCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24
  },
  aiCoachInfoTitle: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  aiCoachInfoText: { fontSize: 13, lineHeight: 18 },
  sectionLabel: { fontSize: 16, fontWeight: '800', marginBottom: 12 },
  quickQuestionChip: {
    padding: 14,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  quickQuestionText: { fontSize: 14, fontWeight: '600' },
  questionInput: {
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    minHeight: 120,
    marginBottom: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  generateButton: {
    backgroundColor: '#F59E0B',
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
  generateButtonText: { fontSize: 18, fontWeight: '800', color: '#fff' },
  freeNote: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '600'
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  planTitle: { fontSize: 24, fontWeight: '900' },
  planSection: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  planSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12
  },
  planSectionTitle: { fontSize: 18, fontWeight: '800' },
  planItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8
  },
  planItemText: { fontSize: 14, lineHeight: 20, flex: 1 },
  planText: { fontSize: 14, lineHeight: 22 },
  drillCard: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 10
  },
  drillName: { fontSize: 16, fontWeight: '800', marginBottom: 6 },
  drillDescription: { fontSize: 14, lineHeight: 20, marginBottom: 10 },
  drillMeta: { flexDirection: 'row', gap: 16 },
  drillMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  drillMetaText: { fontSize: 12, fontWeight: '700' }
});
