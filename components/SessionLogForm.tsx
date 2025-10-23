import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Modal, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// @ts-ignore - Types will load after TS server restart
import DateTimePicker from '@react-native-community/datetimepicker';
import { useSessions, SubmissionName, Session, Roll } from '@/components/SessionsContext';
import { useUser } from '@/components/UserContext';
import { gymMembers } from '@/data/mock';

const SUBMISSIONS: SubmissionName[] = [
  'Armbar',
  'Triangle',
  'Rear Naked Choke',
  'Guillotine',
  'Kimura',
  'Americana',
  'Heel Hook',
  'Ankle Lock',
  'Cross Collar',
  'Ezekiel',
  'Other',
];

const FOCUS_AREAS = [
  'Guard Passing',
  'Guard Retention',
  'Top Control',
  'Side Control',
  'Mount',
  'Back Control',
  'Sweeps',
  'Takedowns',
  'Submissions',
  'Escapes',
];

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.chip, selected && styles.chipSelected]}>
      {selected && <Ionicons name="checkmark-circle" size={16} color="#2563EB" style={{ marginRight: 4 }} />}
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function SessionLogForm({ fullPage, onComplete }: { fullPage?: boolean; onComplete?: () => void } = {}) {
  const { addSession } = useSessions();
  const { profile } = useUser();
  const [expanded, setExpanded] = useState(fullPage || false);
  const [sessionDate, setSessionDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [duration, setDuration] = useState('60');
  const [rounds, setRounds] = useState('5');
  const [notes, setNotes] = useState('');
  const [focusAreas, setFocusAreas] = useState<string[]>(['Guard Passing']);

  // Roll form state
  const [partner, setPartner] = useState('');
  const [partnerBelt, setPartnerBelt] = useState('White');
  const [result, setResult] = useState<'win' | 'loss' | 'draw'>('draw');
  const [showMembersList, setShowMembersList] = useState(false);
  const [subsByMe, setSubsByMe] = useState<string[]>([]);
  const [subsOnMe, setSubsOnMe] = useState<string[]>([]);
  const [rolls, setRolls] = useState<Omit<Roll, 'id'>[]>([]);

  const filteredMembers = gymMembers.filter(m => 
    m.name.toLowerCase().includes(partner.toLowerCase())
  );

  const canAddRoll = useMemo(() => partner.trim().length > 0, [partner]);

  const toggleFocus = (area: string) => {
    setFocusAreas(prev => (prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]));
  };

  const toggleSub = (name: string, mine: boolean) => {
    if (mine) {
      setSubsByMe(prev => (prev.includes(name) ? prev.filter(s => s !== name) : [...prev, name]));
    } else {
      setSubsOnMe(prev => (prev.includes(name) ? prev.filter(s => s !== name) : [...prev, name]));
    }
  };

  const addRoll = () => {
    if (!canAddRoll) return;
    const r: Omit<Roll, 'id'> = {
      opponentName: partner.trim(),
      opponentBelt: partnerBelt,
      result,
      submissionsByMe: subsByMe,
      submissionsOnMe: subsOnMe,
    };
    setRolls(prev => [r, ...prev]);
    // reset roll form
    setPartner('');
    setPartnerBelt('White');
    setResult('draw');
    setSubsByMe([]);
    setSubsOnMe([]);
  };

  const saveSession = async () => {
    const dateStr = sessionDate.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
    
    const session: Omit<Session, 'id'> = {
      dateISO: sessionDate.toISOString().split('T')[0],
      dateDisplay: dateStr,
      durationMinutes: Number(duration) || 0,
      gym: profile.gym, // Use the grappler's home gym from their profile
      gymId: profile.gymId || undefined, // CRITICAL: Include gym UUID for foreign key
      sessionType: 'Training',
      focusAreas,
      notes: notes.trim() || undefined,
      rolls: rolls as Roll[],
    };
    
    try {
      await addSession(session);
    } catch (error) {
      console.error('Failed to save session:', error);
      return;
    }
    // reset and collapse
    setSessionDate(new Date());
    setDuration('60');
    setRounds('5');
    setNotes('');
    setFocusAreas(['Guard Passing']);
    setRolls([]);
    
    if (fullPage && onComplete) {
      onComplete();
    } else {
      setExpanded(false);
    }
  };

  const formatDate = (date: Date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (!expanded) {
    return (
      <TouchableOpacity style={styles.primaryButton} onPress={() => setExpanded(true)}>
        <Text style={styles.primaryButtonText}>+ Log Training Session</Text>
      </TouchableOpacity>
    );
  }

  return (
    <ScrollView style={fullPage ? styles.fullPageContainer : styles.card}>
      {!fullPage && (
        <View style={styles.headerRow}>
          <Text style={styles.title}>Log Training Session</Text>
          <TouchableOpacity onPress={() => setExpanded(false)}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.label}>Session Date</Text>
      <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
        <Ionicons name="calendar-outline" size={20} color="#2563EB" />
        <Text style={styles.dateText}>{formatDate(sessionDate)}</Text>
        <Ionicons name="chevron-down" size={20} color="#6B7280" />
      </TouchableOpacity>

      {showDatePicker && (
        <DateTimePicker
          value={sessionDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(_event: any, selectedDate?: Date) => {
            setShowDatePicker(Platform.OS === 'ios');
            if (selectedDate) setSessionDate(selectedDate);
          }}
          maximumDate={new Date()}
          textColor="#1F2937"
        />
      )}

      <View style={styles.row}>
        <View style={styles.col}>
          <Text style={styles.label}>Duration (min)</Text>
          <TextInput style={styles.input} keyboardType="numeric" value={duration} onChangeText={setDuration} />
        </View>
        <View style={styles.col}>
          <Text style={styles.label}>Rounds</Text>
          <TextInput style={styles.input} keyboardType="numeric" value={rounds} onChangeText={setRounds} />
        </View>
      </View>

      <Text style={styles.label}>Focus Areas</Text>
      <View style={styles.wrapRow}>
        {FOCUS_AREAS.map(a => (
          <Chip key={a} label={a} selected={focusAreas.includes(a)} onPress={() => toggleFocus(a)} />
        ))}
      </View>

      <Text style={[styles.label, { marginTop: 12 }]}>Notes</Text>
      <TextInput style={[styles.input, { height: 80 }]} multiline placeholder="How did it go?" value={notes} onChangeText={setNotes} />

      <View style={[styles.divider, { marginVertical: 12 }]} />

      <Text style={styles.subtitle}>Add Roll</Text>
      <View style={styles.row}>
        <View style={styles.col}>
          <Text style={styles.label}>Partner</Text>
          <View>
            <TextInput 
              style={styles.input} 
              placeholder="Start typing name..." 
              value={partner} 
              onChangeText={(text) => {
                setPartner(text);
                setShowMembersList(text.length > 0);
              }}
              onFocus={() => partner.length > 0 && setShowMembersList(true)}
            />
            {showMembersList && filteredMembers.length > 0 && (
              <View style={styles.membersList}>
                <ScrollView style={{ maxHeight: 150 }} nestedScrollEnabled>
                  {filteredMembers.map(member => (
                    <TouchableOpacity
                      key={member.id}
                      style={styles.memberItem}
                      onPress={() => {
                        setPartner(member.name);
                        setShowMembersList(false);
                      }}
                    >
                      <View style={styles.memberAvatar}>
                        <Text style={styles.memberAvatarText}>{member.name[0]}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.memberName}>{member.name}</Text>
                        <Text style={styles.memberBelt}>{member.belt}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>
        </View>
        <View style={[styles.col, { maxWidth: 100 }]}>
          <Text style={styles.label}>Belt</Text>
          <TouchableOpacity style={styles.input} onPress={() => {}}>
            <Text>{partnerBelt}</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.col, { maxWidth: 100 }]}>
          <Text style={styles.label}>Result</Text>
          <TouchableOpacity style={styles.input} onPress={() => {
            const results: ('win' | 'loss' | 'draw')[] = ['win', 'loss', 'draw'];
            const currentIndex = results.indexOf(result);
            setResult(results[(currentIndex + 1) % 3]);
          }}>
            <Text>{result.charAt(0).toUpperCase() + result.slice(1)}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.label}>Subs By Me</Text>
      <View style={styles.wrapRow}>
        {SUBMISSIONS.map(s => (
          <Chip key={`me-${s}`} label={s} selected={subsByMe.includes(s)} onPress={() => toggleSub(s, true)} />
        ))}
      </View>

      <Text style={styles.label}>Subs On Me</Text>
      <View style={styles.wrapRow}>
        {SUBMISSIONS.map(s => (
          <Chip key={`onme-${s}`} label={s} selected={subsOnMe.includes(s)} onPress={() => toggleSub(s, false)} />
        ))}
      </View>

      <TouchableOpacity style={[styles.button, !canAddRoll && { opacity: 0.5 }]} onPress={addRoll} disabled={!canAddRoll}>
        <Text style={styles.buttonText}>Add Roll</Text>
      </TouchableOpacity>

      {rolls.length > 0 && (
        <View style={{ marginTop: 8 }}>
          <Text style={styles.subtitle}>Rolls ({rolls.length})</Text>
          {rolls.map((r, idx) => (
            <View key={idx} style={styles.rollRow}>
              <Text style={styles.rollText}>{r.opponentName} ({r.opponentBelt}) · {r.result}</Text>
              <Text style={styles.rollSubText}>Me: {r.submissionsByMe.join(', ') || '—'}</Text>
              <Text style={styles.rollSubText}>On Me: {r.submissionsOnMe.join(', ') || '—'}</Text>
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity style={[styles.button, { backgroundColor: '#2563EB', marginTop: 12, marginBottom: 24 }]} onPress={saveSession}>
        <Text style={[styles.buttonText, { color: '#fff' }]}>Save Session</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fullPageContainer: {
    flex: 1
  },
  primaryButton: { 
    backgroundColor: '#2563EB', 
    borderRadius: 16, 
    paddingVertical: 18, 
    alignItems: 'center', 
    marginTop: 16,
    shadowColor: '#2563EB',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }
  },
  primaryButtonText: { 
    color: '#fff', 
    fontSize: 18, 
    fontWeight: '800' 
  },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginTop: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  headerRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 12 
  },
  title: { fontSize: 18, fontWeight: '800' },
  cancelText: { 
    color: '#6B7280', 
    fontWeight: '700', 
    fontSize: 16 
  },
  subtitle: { fontSize: 16, fontWeight: '800', marginBottom: 6 },
  row: { flexDirection: 'row', gap: 12 },
  col: { flex: 1 },
  label: { color: '#6B7280', fontWeight: '600', marginBottom: 6 },
  input: { backgroundColor: '#F3F4F6', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
    gap: 10
  },
  dateText: { flex: 1, fontSize: 16, fontWeight: '600', color: '#374151' },
  chip: { 
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12, 
    paddingVertical: 8, 
    borderRadius: 999, 
    backgroundColor: '#F3F4F6',
    borderWidth: 2,
    borderColor: 'transparent',
    marginRight: 8, 
    marginBottom: 8 
  },
  chipSelected: { 
    backgroundColor: '#EFF6FF',
    borderColor: '#2563EB'
  },
  chipText: { color: '#6B7280', fontWeight: '700', fontSize: 14 },
  chipTextSelected: { color: '#2563EB' },
  membersList: {
    position: 'absolute',
    top: 42,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
    zIndex: 1000
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6'
  },
  memberAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  memberAvatarText: { fontSize: 14, fontWeight: '800', color: '#2563EB' },
  memberName: { fontSize: 14, fontWeight: '700', color: '#374151' },
  memberBelt: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap' },
  button: { backgroundColor: '#E5EDFF', borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 8 },
  buttonText: { fontWeight: '800', color: '#2563EB' },
  divider: { height: 1, backgroundColor: '#E5E7EB' },
  rollRow: { paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E7EB' },
  rollText: { fontWeight: '700' },
  rollSubText: { color: '#6B7280' },
});
