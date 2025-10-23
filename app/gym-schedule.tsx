import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeContext';
import { useUser } from '@/components/UserContext';
import DateTimePicker from '@react-native-community/datetimepicker';
import { 
  getGymSchedule, 
  createClassSession, 
  deleteClassSession,
  type ClassSession, 
  type DayOfWeek 
} from '@/database/scheduleService';

const DAYS: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const DAY_LABELS = {
  monday: 'Mon',
  tuesday: 'Tue',
  wednesday: 'Wed',
  thursday: 'Thu',
  friday: 'Fri',
  saturday: 'Sat',
  sunday: 'Sun'
};

const CLASS_TYPES = ['Gi', 'No-Gi', 'Wrestling', 'Open Mat', 'Drilling', 'Fundamentals'];
const LEVELS = ['All Levels', 'Beginners', 'Intermediate', 'Advanced'];
const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'];

export default function GymScheduleScreen() {
  const { colors } = useTheme();
  const { profile } = useUser();
  const [schedule, setSchedule] = useState<ClassSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('monday');

  // Form state
  const [className, setClassName] = useState('');
  const [instructor, setInstructor] = useState('');
  const [description, setDescription] = useState('');
  const [classType, setClassType] = useState('Gi');
  const [level, setLevel] = useState('All Levels');
  const [capacity, setCapacity] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>('monday');
  
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date(new Date().getTime() + 90 * 60 * 1000)); // 90 min later
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);

  useEffect(() => {
    loadSchedule();
  }, []);

  const loadSchedule = async () => {
    try {
      setLoading(true);
      const gymSchedule = await getGymSchedule(profile.gym);
      setSchedule(gymSchedule);
    } catch (error) {
      console.error('Failed to load schedule:', error);
      Alert.alert('Error', 'Failed to load class schedule');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setClassName('');
    setInstructor('');
    setDescription('');
    setClassType('Gi');
    setLevel('All Levels');
    setCapacity('');
    setSelectedColor(COLORS[0]);
    setDayOfWeek('monday');
    setStartTime(new Date());
    setEndTime(new Date(new Date().getTime() + 90 * 60 * 1000));
  };

  const formatTime = (date: Date) => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const formatTimeDisplay = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const handleCreateClass = async () => {
    if (!className.trim()) {
      Alert.alert('Error', 'Please enter a class name');
      return;
    }

    try {
      await createClassSession({
        gymId: profile.gym,
        dayOfWeek,
        startTime: formatTime(startTime),
        endTime: formatTime(endTime),
        className: className.trim(),
        instructor: instructor.trim() || undefined,
        description: description.trim() || undefined,
        classType,
        level,
        capacity: capacity ? parseInt(capacity) : undefined,
        color: selectedColor,
        isActive: true
      });

      Alert.alert('Success', 'Class added to schedule!');
      setShowCreateModal(false);
      resetForm();
      loadSchedule();
    } catch (error) {
      console.error('Failed to create class:', error);
      Alert.alert('Error', 'Failed to add class to schedule');
    }
  };

  const handleDeleteClass = (classSession: ClassSession) => {
    Alert.alert(
      'Delete Class',
      `Are you sure you want to remove "${classSession.className}" from the schedule?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteClassSession(classSession.id);
              loadSchedule();
            } catch (error) {
              console.error('Failed to delete class:', error);
              Alert.alert('Error', 'Failed to delete class');
            }
          }
        }
      ]
    );
  };

  const getClassesForDay = (day: DayOfWeek) => {
    return schedule
      .filter(c => c.dayOfWeek === day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Class Schedule</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Manage weekly timetable</Text>
        </View>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Day Selector */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.daySelector}
        contentContainerStyle={{ paddingHorizontal: 16 }}
      >
        {DAYS.map((day) => {
          const classCount = getClassesForDay(day).length;
          return (
            <TouchableOpacity
              key={day}
              style={[
                styles.dayChip,
                { 
                  backgroundColor: selectedDay === day ? colors.primary : colors.card,
                  borderColor: colors.border
                }
              ]}
              onPress={() => setSelectedDay(day)}
            >
              <Text style={[
                styles.dayLabel,
                { color: selectedDay === day ? '#fff' : colors.text }
              ]}>
                {DAY_LABELS[day]}
              </Text>
              {classCount > 0 && (
                <View style={[
                  styles.dayBadge,
                  { backgroundColor: selectedDay === day ? '#fff' : colors.primaryLight }
                ]}>
                  <Text style={[
                    styles.dayBadgeText,
                    { color: selectedDay === day ? colors.primary : colors.primary }
                  ]}>
                    {classCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
        {loading ? (
          <View style={styles.emptyState}>
            <Text style={[{ color: colors.textSecondary }]}>Loading schedule...</Text>
          </View>
        ) : (
          <>
            {getClassesForDay(selectedDay).length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="calendar-outline" size={64} color={colors.textTertiary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No classes scheduled for {DAY_LABELS[selectedDay]}
                </Text>
                <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
                  Tap the + button to add a class
                </Text>
              </View>
            ) : (
              getClassesForDay(selectedDay).map((classSession) => (
                <View 
                  key={classSession.id} 
                  style={[
                    styles.classCard, 
                    { 
                      backgroundColor: colors.card,
                      borderLeftColor: classSession.color || colors.primary,
                      borderLeftWidth: 4
                    }
                  ]}
                >
                  <View style={styles.classHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.classTime, { color: colors.textSecondary }]}>
                        {formatTimeDisplay(classSession.startTime)} - {formatTimeDisplay(classSession.endTime)}
                      </Text>
                      <Text style={[styles.className, { color: colors.text }]}>
                        {classSession.className}
                      </Text>
                      {classSession.instructor && (
                        <Text style={[styles.classInstructor, { color: colors.textSecondary }]}>
                          <Ionicons name="person" size={14} /> {classSession.instructor}
                        </Text>
                      )}
                    </View>
                    <TouchableOpacity
                      onPress={() => handleDeleteClass(classSession)}
                      style={[styles.deleteBtn, { backgroundColor: colors.errorLight }]}
                    >
                      <Ionicons name="trash-outline" size={18} color={colors.error} />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.classTags}>
                    {classSession.classType && (
                      <View style={[styles.tag, { backgroundColor: colors.primaryLight }]}>
                        <Text style={[styles.tagText, { color: colors.primary }]}>
                          {classSession.classType}
                        </Text>
                      </View>
                    )}
                    {classSession.level && (
                      <View style={[styles.tag, { backgroundColor: colors.successLight }]}>
                        <Text style={[styles.tagText, { color: colors.success }]}>
                          {classSession.level}
                        </Text>
                      </View>
                    )}
                    {classSession.capacity && (
                      <View style={[styles.tag, { backgroundColor: colors.warningLight }]}>
                        <Text style={[styles.tagText, { color: colors.warning }]}>
                          Max: {classSession.capacity}
                        </Text>
                      </View>
                    )}
                  </View>

                  {classSession.description && (
                    <Text style={[styles.classDescription, { color: colors.textSecondary }]}>
                      {classSession.description}
                    </Text>
                  )}
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>

      {/* Create Class Modal */}
      <Modal visible={showCreateModal} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]} edges={['top']}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add Class</Text>
            <TouchableOpacity onPress={() => {
              setShowCreateModal(false);
              resetForm();
            }}>
              <Ionicons name="close" size={28} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Class Name *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="e.g., Morning Fundamentals"
              placeholderTextColor={colors.textTertiary}
              value={className}
              onChangeText={setClassName}
            />

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Day of Week *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {DAYS.map((day) => (
                <TouchableOpacity
                  key={day}
                  style={[
                    styles.daySelectBtn,
                    { 
                      backgroundColor: dayOfWeek === day ? colors.primary : colors.card,
                      borderColor: colors.border
                    }
                  ]}
                  onPress={() => setDayOfWeek(day)}
                >
                  <Text style={[
                    styles.daySelectText,
                    { color: dayOfWeek === day ? '#fff' : colors.text }
                  ]}>
                    {DAY_LABELS[day]}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Start Time *</Text>
            <TouchableOpacity
              style={[styles.input, styles.timeButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => setShowStartTimePicker(true)}
            >
              <Ionicons name="time" size={20} color={colors.primary} />
              <Text style={[styles.timeText, { color: colors.text }]}>
                {formatTimeDisplay(formatTime(startTime))}
              </Text>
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
              style={[styles.input, styles.timeButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => setShowEndTimePicker(true)}
            >
              <Ionicons name="time" size={20} color={colors.primary} />
              <Text style={[styles.timeText, { color: colors.text }]}>
                {formatTimeDisplay(formatTime(endTime))}
              </Text>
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

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Instructor</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="Instructor name"
              placeholderTextColor={colors.textTertiary}
              value={instructor}
              onChangeText={setInstructor}
            />

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Class Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {CLASS_TYPES.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.typeBtn,
                    { 
                      backgroundColor: classType === type ? colors.primary : colors.card,
                      borderColor: colors.border
                    }
                  ]}
                  onPress={() => setClassType(type)}
                >
                  <Text style={[
                    styles.typeBtnText,
                    { color: classType === type ? '#fff' : colors.text }
                  ]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Level</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {LEVELS.map((lvl) => (
                <TouchableOpacity
                  key={lvl}
                  style={[
                    styles.typeBtn,
                    { 
                      backgroundColor: level === lvl ? colors.success : colors.card,
                      borderColor: colors.border
                    }
                  ]}
                  onPress={() => setLevel(lvl)}
                >
                  <Text style={[
                    styles.typeBtnText,
                    { color: level === lvl ? '#fff' : colors.text }
                  ]}>
                    {lvl}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Color</Text>
            <View style={styles.colorPicker}>
              {COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    selectedColor === color && styles.colorOptionSelected
                  ]}
                  onPress={() => setSelectedColor(color)}
                >
                  {selectedColor === color && (
                    <Ionicons name="checkmark" size={20} color="#fff" />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="Class description..."
              placeholderTextColor={colors.textTertiary}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
            />

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Capacity (Optional)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="Maximum participants"
              placeholderTextColor={colors.textTertiary}
              value={capacity}
              onChangeText={setCapacity}
              keyboardType="numeric"
            />

            <TouchableOpacity
              style={[styles.createButton, { backgroundColor: colors.primary }]}
              onPress={handleCreateClass}
            >
              <Text style={styles.createButtonText}>Add to Schedule</Text>
            </TouchableOpacity>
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
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  daySelector: {
    marginBottom: 16
  },
  dayChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    gap: 6
  },
  dayLabel: { fontSize: 14, fontWeight: '800' },
  dayBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: 'center'
  },
  dayBadgeText: { fontSize: 11, fontWeight: '900' },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    gap: 12
  },
  emptyText: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  emptySubtext: { fontSize: 14, textAlign: 'center' },
  classCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  classHeader: {
    flexDirection: 'row',
    marginBottom: 12
  },
  classTime: { fontSize: 13, fontWeight: '700', marginBottom: 4 },
  className: { fontSize: 18, fontWeight: '900', marginBottom: 4 },
  classInstructor: { fontSize: 14, fontWeight: '600', marginTop: 4 },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center'
  },
  classTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8
  },
  tagText: { fontSize: 12, fontWeight: '800' },
  classDescription: { fontSize: 14, lineHeight: 20, marginTop: 4 },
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
    minHeight: 80,
    textAlignVertical: 'top'
  },
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  timeText: { fontSize: 15, fontWeight: '600' },
  daySelectBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginRight: 8,
    borderWidth: 1
  },
  daySelectText: { fontSize: 14, fontWeight: '800' },
  typeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    marginRight: 8,
    borderWidth: 1
  },
  typeBtnText: { fontSize: 13, fontWeight: '700' },
  colorPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16
  },
  colorOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  colorOptionSelected: {
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 4
  },
  createButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 20
  },
  createButtonText: { fontSize: 17, fontWeight: '800', color: '#fff' }
});
