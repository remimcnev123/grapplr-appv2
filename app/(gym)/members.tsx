import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeContext';
import { Redirect } from 'expo-router';
import { useUser } from '@/components/UserContext';

export default function GymMembersScreen() {
  const { colors } = useTheme();
  const { profile } = useUser();
  const [searchQuery, setSearchQuery] = useState('');

  if (profile.accountType !== 'gym') {
    return <Redirect href="/" />;
  }

  // Mock members data
  const members = [
    { id: '1', name: 'John Silva', belt: 'Purple Belt', status: 'Active', sessions: 18 },
    { id: '2', name: 'Sarah Chen', belt: 'Blue Belt', status: 'Active', sessions: 16 },
    { id: '3', name: 'Mike Johnson', belt: 'Brown Belt', status: 'Active', sessions: 15 },
    { id: '4', name: 'Emma Williams', belt: 'White Belt', status: 'Active', sessions: 14 },
    { id: '5', name: 'David Martinez', belt: 'Blue Belt', status: 'Inactive', sessions: 13 },
  ];

  const filteredMembers = members.filter(m =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Members</Text>
        <TouchableOpacity style={[styles.addButton, { backgroundColor: colors.primary }]}>
          <Ionicons name="person-add" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={[styles.searchBox, { backgroundColor: colors.card }]}>
          <Ionicons name="search" size={20} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search members..."
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
        {filteredMembers.map(member => (
          <TouchableOpacity
            key={member.id}
            style={[styles.memberCard, { backgroundColor: colors.card }]}
          >
            <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.avatarText, { color: colors.primary }]}>
                {member.name[0]}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.memberName, { color: colors.text }]}>{member.name}</Text>
              <Text style={[styles.memberBelt, { color: colors.textSecondary }]}>{member.belt}</Text>
            </View>
            <View style={styles.memberStats}>
              <View style={[styles.statusBadge, { 
                backgroundColor: member.status === 'Active' ? colors.successLight : colors.errorLight 
              }]}>
                <Text style={[styles.statusText, { 
                  color: member.status === 'Active' ? colors.success : colors.error 
                }]}>
                  {member.status}
                </Text>
              </View>
              <Text style={[styles.sessionsText, { color: colors.textSecondary }]}>
                {member.sessions} sessions
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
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
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  searchContainer: { paddingHorizontal: 16, marginBottom: 16 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 8
  },
  searchInput: { flex: 1, fontSize: 16 },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: { fontSize: 20, fontWeight: '800' },
  memberName: { fontSize: 17, fontWeight: '800', marginBottom: 4 },
  memberBelt: { fontSize: 14 },
  memberStats: { alignItems: 'flex-end', gap: 6 },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8
  },
  statusText: { fontSize: 12, fontWeight: '700' },
  sessionsText: { fontSize: 12, fontWeight: '600' }
});
