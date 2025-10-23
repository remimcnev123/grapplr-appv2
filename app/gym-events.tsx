import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeContext';
import { useUser } from '@/components/UserContext';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getAllEvents, createEvent, type Event, type EventType } from '@/database/eventsService';

export default function GymEventsScreen() {
  const { colors } = useTheme();
  const { profile } = useUser();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedType, setSelectedType] = useState<EventType | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  // Event form state
  const [eventType, setEventType] = useState<EventType>('open-mat');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [instructor, setInstructor] = useState('');
  const [price, setPrice] = useState('');
  const [capacity, setCapacity] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date(new Date().getTime() + 2 * 60 * 60 * 1000)); // 2 hours later
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [step, setStep] = useState<'type' | 'details'>('type');

  // Load events from database
  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const loadedEvents = await getAllEvents();
      setEvents(loadedEvents);
    } catch (error) {
      console.error('Failed to load events:', error);
      Alert.alert('Error', 'Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const getEventIcon = (type: EventType) => {
    switch (type) {
      case 'open-mat': return 'people';
      case 'seminar': return 'school';
      case 'competition': return 'trophy';
    }
  };

  const getEventColor = (type: EventType) => {
    switch (type) {
      case 'open-mat': return colors.success;
      case 'seminar': return colors.primary;
      case 'competition': return colors.warning;
    }
  };

  const resetForm = () => {
    setStep('type');
    setEventType('open-mat');
    setTitle('');
    setDescription('');
    setInstructor('');
    setPrice('');
    setCapacity('');
    setDate(new Date());
    setStartTime(new Date());
    setEndTime(new Date(new Date().getTime() + 2 * 60 * 60 * 1000));
  };

  const handleTypeSelect = (type: EventType) => {
    setEventType(type);
    setStep('details');
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const handleCreateEvent = async () => {
    // Validation
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter an event title');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Error', 'Please enter an event description');
      return;
    }

    try {
      const timeString = `${formatTime(startTime)} - ${formatTime(endTime)}`;
      
      await createEvent({
        title: title.trim(),
        type: eventType,
        date: date.toISOString().split('T')[0],
        time: timeString,
        description: description.trim(),
        instructor: instructor.trim() || undefined,
        price: price ? parseFloat(price) : 0,
        capacity: capacity ? parseInt(capacity) : undefined,
        gymId: profile.gym
      });

      Alert.alert('Success', 'Event created successfully!');
      setShowCreateModal(false);
      resetForm();
      loadEvents(); // Reload events
    } catch (error) {
      console.error('Failed to create event:', error);
      Alert.alert('Error', 'Failed to create event');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Event Management</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Create and manage gym events</Text>
        </View>
        <TouchableOpacity
          style={[styles.createBtn, { backgroundColor: colors.primary }]}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
        {/* Event Type Filters */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[
              styles.filterChip,
              { backgroundColor: selectedType === null ? colors.primary : colors.card, borderColor: colors.border }
            ]}
            onPress={() => setSelectedType(null)}
          >
            <Text style={[styles.filterText, { color: selectedType === null ? '#fff' : colors.textSecondary }]}>
              All Events
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterChip,
              { backgroundColor: selectedType === 'open-mat' ? colors.success : colors.card, borderColor: colors.border }
            ]}
            onPress={() => setSelectedType('open-mat')}
          >
            <Ionicons name="people" size={16} color={selectedType === 'open-mat' ? '#fff' : colors.textSecondary} />
            <Text style={[styles.filterText, { color: selectedType === 'open-mat' ? '#fff' : colors.textSecondary }]}>
              Open Mats
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterChip,
              { backgroundColor: selectedType === 'seminar' ? colors.primary : colors.card, borderColor: colors.border }
            ]}
            onPress={() => setSelectedType('seminar')}
          >
            <Ionicons name="school" size={16} color={selectedType === 'seminar' ? '#fff' : colors.textSecondary} />
            <Text style={[styles.filterText, { color: selectedType === 'seminar' ? '#fff' : colors.textSecondary }]}>
              Seminars
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterChip,
              { backgroundColor: selectedType === 'competition' ? colors.warning : colors.card, borderColor: colors.border }
            ]}
            onPress={() => setSelectedType('competition')}
          >
            <Ionicons name="trophy" size={16} color={selectedType === 'competition' ? '#fff' : colors.textSecondary} />
            <Text style={[styles.filterText, { color: selectedType === 'competition' ? '#fff' : colors.textSecondary }]}>
              Competitions
            </Text>
          </TouchableOpacity>
        </View>

        {/* Events List */}
        {loading ? (
          <View style={{ padding: 20, alignItems: 'center' }}>
            <Text style={[{ color: colors.textSecondary }]}>Loading events...</Text>
          </View>
        ) : events.length === 0 ? (
          <View style={{ padding: 20, alignItems: 'center' }}>
            <Text style={[{ color: colors.textSecondary }]}>No events yet. Create your first event!</Text>
          </View>
        ) : (
          events
            .filter(event => !selectedType || event.type === selectedType)
            .map(event => {
              const eventColor = getEventColor(event.type);
              const fillPercentage = event.capacity ? (event.registered! / event.capacity) * 100 : 0;
            
            return (
              <View key={event.id} style={[styles.eventCard, { backgroundColor: colors.card }]}>
                <View style={styles.eventHeader}>
                  <View style={[styles.eventIcon, { backgroundColor: eventColor + '22' }]}>
                    <Ionicons name={getEventIcon(event.type)} size={24} color={eventColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.eventTitle, { color: colors.text }]}>{event.title}</Text>
                    <Text style={[styles.eventDate, { color: colors.textSecondary }]}>
                      {new Date(event.date).toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: 'numeric' })} • {event.time}
                    </Text>
                  </View>
                  {event.price !== undefined && (
                    <View style={[styles.priceBadge, { backgroundColor: colors.primaryLight }]}>
                      <Text style={[styles.priceText, { color: colors.primary }]}>
                        {event.price === 0 ? 'Free' : `£${event.price}`}
                      </Text>
                    </View>
                  )}
                </View>

                <Text style={[styles.eventDescription, { color: colors.textSecondary }]}>
                  {event.description}
                </Text>

                {event.instructor && (
                  <View style={styles.instructorRow}>
                    <Ionicons name="person" size={16} color={colors.textSecondary} />
                    <Text style={[styles.instructorText, { color: colors.text }]}>Instructor: {event.instructor}</Text>
                  </View>
                )}

                {event.capacity && (
                  <View style={styles.capacitySection}>
                    <View style={styles.capacityInfo}>
                      <Text style={[styles.capacityText, { color: colors.textSecondary }]}>
                        {event.registered}/{event.capacity} registered
                      </Text>
                      <Text style={[styles.spotsText, { color: fillPercentage > 80 ? colors.error : colors.success }]}>
                        {event.capacity - event.registered!} spots left
                      </Text>
                    </View>
                    <View style={[styles.progressBar, { backgroundColor: colors.divider }]}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${fillPercentage}%`,
                            backgroundColor: fillPercentage > 80 ? colors.error : colors.success
                          }
                        ]}
                      />
                    </View>
                  </View>
                )}

                <View style={styles.eventActions}>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.backgroundTertiary }]}>
                    <Ionicons name="create-outline" size={18} color={colors.text} />
                    <Text style={[styles.actionText, { color: colors.text }]}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.backgroundTertiary }]}>
                    <Ionicons name="eye-outline" size={18} color={colors.text} />
                    <Text style={[styles.actionText, { color: colors.text }]}>View Details</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Create Event Modal */}
      <Modal visible={showCreateModal} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]} edges={['top']}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Create New Event</Text>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Ionicons name="close" size={28} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {step === 'type' ? (
              <>
                <Text style={[styles.sectionLabel, { color: colors.text }]}>Event Type</Text>
                <View style={styles.typeGrid}>
                  <TouchableOpacity 
                    style={[styles.typeCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() => handleTypeSelect('open-mat')}
                  >
                    <Ionicons name="people" size={32} color={colors.success} />
                    <Text style={[styles.typeName, { color: colors.text }]}>Open Mat</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.typeCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() => handleTypeSelect('seminar')}
                  >
                    <Ionicons name="school" size={32} color={colors.primary} />
                    <Text style={[styles.typeName, { color: colors.text }]}>Seminar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.typeCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() => handleTypeSelect('competition')}
                  >
                    <Ionicons name="trophy" size={32} color={colors.warning} />
                    <Text style={[styles.typeName, { color: colors.text }]}>Competition</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <TouchableOpacity 
                  style={styles.backButton}
                  onPress={() => setStep('type')}
                >
                  <Ionicons name="arrow-back" size={20} color={colors.primary} />
                  <Text style={[styles.backText, { color: colors.primary }]}>Change Type</Text>
                </TouchableOpacity>

                <Text style={[styles.sectionLabel, { color: colors.text }]}>Event Details</Text>
                
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Title *</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                  placeholder="e.g., Saturday Open Mat"
                  placeholderTextColor={colors.textTertiary}
                  value={title}
                  onChangeText={setTitle}
                />

                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Description *</Text>
                <TextInput
                  style={[styles.input, styles.textArea, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                  placeholder="Describe the event..."
                  placeholderTextColor={colors.textTertiary}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={4}
                />

                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Date *</Text>
                <TouchableOpacity
                  style={[styles.input, styles.dateButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Ionicons name="calendar" size={20} color={colors.primary} />
                  <Text style={[styles.dateText, { color: colors.text }]}>
                    {date.toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                  </Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={date}
                    mode="date"
                    onChange={(event, selectedDate) => {
                      setShowDatePicker(false);
                      if (selectedDate) setDate(selectedDate);
                    }}
                  />
                )}

                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Start Time *</Text>
                <TouchableOpacity
                  style={[styles.input, styles.dateButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => setShowStartTimePicker(true)}
                >
                  <Ionicons name="time" size={20} color={colors.primary} />
                  <Text style={[styles.dateText, { color: colors.text }]}>{formatTime(startTime)}</Text>
                </TouchableOpacity>
                {showStartTimePicker && (
                  <DateTimePicker
                    value={startTime}
                    mode="time"
                    onChange={(event, selectedTime) => {
                      setShowStartTimePicker(false);
                      if (selectedTime) setStartTime(selectedTime);
                    }}
                  />
                )}

                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>End Time *</Text>
                <TouchableOpacity
                  style={[styles.input, styles.dateButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => setShowEndTimePicker(true)}
                >
                  <Ionicons name="time" size={20} color={colors.primary} />
                  <Text style={[styles.dateText, { color: colors.text }]}>{formatTime(endTime)}</Text>
                </TouchableOpacity>
                {showEndTimePicker && (
                  <DateTimePicker
                    value={endTime}
                    mode="time"
                    onChange={(event, selectedTime) => {
                      setShowEndTimePicker(false);
                      if (selectedTime) setEndTime(selectedTime);
                    }}
                  />
                )}

                {eventType === 'seminar' && (
                  <>
                    <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Instructor</Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                      placeholder="e.g., John Danaher"
                      placeholderTextColor={colors.textTertiary}
                      value={instructor}
                      onChangeText={setInstructor}
                    />
                  </>
                )}

                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Price (£)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                  placeholder="0 for free"
                  placeholderTextColor={colors.textTertiary}
                  value={price}
                  onChangeText={setPrice}
                  keyboardType="numeric"
                />

                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Capacity</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                  placeholder="Maximum number of participants"
                  placeholderTextColor={colors.textTertiary}
                  value={capacity}
                  onChangeText={setCapacity}
                  keyboardType="numeric"
                />

                <TouchableOpacity
                  style={[styles.createButton, { backgroundColor: colors.primary }]}
                  onPress={handleCreateEvent}
                >
                  <Text style={styles.createButtonText}>Create Event</Text>
                </TouchableOpacity>
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  subtitle: { fontSize: 14, marginTop: 2 },
  createBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap'
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1
  },
  filterText: { fontSize: 13, fontWeight: '700' },
  eventCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12
  },
  eventIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  eventTitle: { fontSize: 17, fontWeight: '800', marginBottom: 4 },
  eventDate: { fontSize: 13, fontWeight: '600' },
  priceBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12
  },
  priceText: { fontSize: 14, fontWeight: '800' },
  eventDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12
  },
  instructorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12
  },
  instructorText: { fontSize: 14, fontWeight: '600' },
  capacitySection: { marginBottom: 12 },
  capacityInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6
  },
  capacityText: { fontSize: 13, fontWeight: '600' },
  spotsText: { fontSize: 13, fontWeight: '700' },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden'
  },
  progressFill: { height: '100%', borderRadius: 3 },
  eventActions: {
    flexDirection: 'row',
    gap: 8
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10
  },
  actionText: { fontSize: 14, fontWeight: '700' },
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16
  },
  modalTitle: { fontSize: 22, fontWeight: '900' },
  modalContent: { flex: 1, paddingHorizontal: 20 },
  sectionLabel: { fontSize: 16, fontWeight: '800', marginBottom: 12 },
  typeGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24
  },
  typeCard: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    gap: 8
  },
  typeName: { fontSize: 13, fontWeight: '700' },
  createButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 20
  },
  createButtonText: { fontSize: 17, fontWeight: '800', color: '#fff' },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
    paddingVertical: 8
  },
  backText: { fontSize: 15, fontWeight: '700' },
  inputLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8
  },
  input: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    borderWidth: 1
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top'
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  dateText: {
    fontSize: 15,
    fontWeight: '600'
  }
});
