import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
// @ts-ignore
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import { LeaderRow } from '@/components/LeaderRow';
import { GymRow } from '@/components/GymRow';
import { leaders, topGyms } from '@/data/mock';

type Gym = typeof topGyms[0];

// Map leader names to mock user IDs for navigation
const LEADER_USER_ID_MAP: Record<string, string> = {
  'Marcus Rodriguez': 'mock_user_1',
  'Sophie Anderson': 'mock_user_2',
  'David Kim': 'mock_user_3',
  'Emma Thompson': 'mock_user_4',
  'James Wilson': 'mock_user_5'
};

export default function LeaderboardScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [selectedTab, setSelectedTab] = useState<'individuals' | 'gyms'>('individuals');
  const [selectedGym, setSelectedGym] = useState<Gym | null>(null);

  const handleLeaderPress = (leaderName: string) => {
    const userId = LEADER_USER_ID_MAP[leaderName];
    if (userId) {
      router.push(`/user-profile?userId=${userId}` as any);
    }
  };

  return (
    <LinearGradient colors={colors.gradient as any} style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.primary }]}>Leaderboard</Text>
        </View>

        {/* Tabs */}
        <View style={[styles.tabs, { backgroundColor: colors.card }]}>
          <TouchableOpacity 
            style={[styles.tab, selectedTab === 'individuals' && styles.tabActive]}
            onPress={() => setSelectedTab('individuals')}
          >
            <Text style={[styles.tabText, { color: colors.textSecondary }, selectedTab === 'individuals' && styles.tabTextActive]}>
              👤 Individuals
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, selectedTab === 'gyms' && styles.tabActive]}
            onPress={() => setSelectedTab('gyms')}
          >
            <Text style={[styles.tabText, { color: colors.textSecondary }, selectedTab === 'gyms' && styles.tabTextActive]}>
              🏢 Gyms
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
          {selectedTab === 'individuals' ? (
            <View style={{ gap: 10 }}>
              {leaders.map((l, i) => (
                <LeaderRow 
                  key={l.id} 
                  rank={i + 1} 
                  leader={l} 
                  onPress={() => handleLeaderPress(l.name)}
                />
              ))}
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {topGyms.map((g, i) => (
                <GymRow key={g.id} rank={i + 1} gym={g} onPress={() => setSelectedGym(g)} />
              ))}
            </View>
          )}
        </ScrollView>

        {/* Gym Detail Modal */}
        <Modal
          visible={!!selectedGym}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setSelectedGym(null)}
        >
          {selectedGym && (
            <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.text }]}>Gym Profile</Text>
                <TouchableOpacity onPress={() => setSelectedGym(null)} style={styles.closeButton}>
                  <Ionicons name="close" size={28} color={colors.text} />
                </TouchableOpacity>
              </View>

              <ScrollView contentContainerStyle={{ padding: 20 }}>
                {/* Gym Header */}
                <View style={[styles.gymHeader, { backgroundColor: selectedGym.color + '22' }]}>
                  <View style={[styles.gymIconLarge, { backgroundColor: selectedGym.color }]}>
                    <Ionicons name="business" size={40} color="#fff" />
                  </View>
                  <Text style={[styles.gymName, { color: colors.text }]}>{selectedGym.name}</Text>
                  <View style={styles.locationRow}>
                    <Ionicons name="location" size={16} color={colors.textSecondary} />
                    <Text style={[styles.gymLocation, { color: colors.textSecondary }]}>{selectedGym.location}</Text>
                  </View>
                </View>

                {/* Stats Grid */}
                <View style={styles.statsGrid}>
                  <View style={[styles.statCard, { backgroundColor: colors.card }]}>
                    <Ionicons name="people" size={24} color="#3B82F6" />
                    <Text style={[styles.statNumber, { color: colors.text }]}>{selectedGym.members}</Text>
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total Members</Text>
                  </View>
                  <View style={[styles.statCard, { backgroundColor: colors.card }]}>
                    <Ionicons name="people-circle" size={24} color="#10B981" />
                    <Text style={[styles.statNumber, { color: colors.text }]}>{selectedGym.activeMembers}</Text>
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Active This Month</Text>
                  </View>
                  <View style={[styles.statCard, { backgroundColor: colors.card }]}>
                    <Ionicons name="time" size={24} color="#8B5CF6" />
                    <Text style={[styles.statNumber, { color: colors.text }]}>{selectedGym.avgHours}</Text>
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Avg Hours/Member</Text>
                  </View>
                  <View style={[styles.statCard, { backgroundColor: colors.card }]}>
                    <Ionicons name="calendar" size={24} color="#F59E0B" />
                    <Text style={[styles.statNumber, { color: colors.text }]}>{selectedGym.founded}</Text>
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Founded</Text>
                  </View>
                </View>

                {/* About */}
                <View style={[styles.section, { backgroundColor: colors.card }]}>
                  <View style={styles.sectionHeader}>
                    <Ionicons name="information-circle" size={20} color={colors.primary} />
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>About</Text>
                  </View>
                  <Text style={[styles.description, { color: colors.textSecondary }]}>{selectedGym.description}</Text>
                </View>

                {/* Classes */}
                <View style={[styles.section, { backgroundColor: colors.card }]}>
                  <View style={styles.sectionHeader}>
                    <Ionicons name="barbell" size={20} color={colors.primary} />
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Classes Offered</Text>
                  </View>
                  <Text style={[styles.infoText, { color: colors.textSecondary }]}>{selectedGym.classes}</Text>
                </View>

                {/* Amenities */}
                <View style={[styles.section, { backgroundColor: colors.card }]}>
                  <View style={styles.sectionHeader}>
                    <Ionicons name="star" size={20} color={colors.primary} />
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Amenities</Text>
                  </View>
                  <Text style={[styles.infoText, { color: colors.textSecondary }]}>{selectedGym.amenities}</Text>
                </View>

                {/* Contact Button */}
                <TouchableOpacity style={[styles.contactButton, { backgroundColor: selectedGym.color }]}>
                  <Ionicons name="mail" size={20} color="#fff" />
                  <Text style={styles.contactButtonText}>Contact Gym</Text>
                </TouchableOpacity>
              </ScrollView>
            </SafeAreaView>
          )}
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: '800' },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center'
  },
  tabActive: {
    backgroundColor: '#8B5CF6'
  },
  tabText: {
    fontSize: 15,
    fontWeight: '700'
  },
  tabTextActive: {
    color: '#fff'
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16
  },
  modalTitle: { fontSize: 24, fontWeight: '800' },
  closeButton: { padding: 4 },
  gymHeader: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20
  },
  gymIconLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16
  },
  gymName: { fontSize: 24, fontWeight: '900', textAlign: 'center', marginBottom: 8 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  gymLocation: { fontSize: 16, fontWeight: '600' },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  statNumber: { fontSize: 24, fontWeight: '900', marginTop: 8 },
  statLabel: { fontSize: 12, fontWeight: '600', marginTop: 4, textAlign: 'center' },
  section: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '800' },
  description: { fontSize: 15, lineHeight: 22 },
  infoText: { fontSize: 14, lineHeight: 20 },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    padding: 16,
    marginTop: 8
  },
  contactButtonText: { fontSize: 16, fontWeight: '800', color: '#fff' }
});
