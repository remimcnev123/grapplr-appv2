import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
// @ts-ignore
import { LinearGradient } from 'expo-linear-gradient';
import { LeaderRow } from '@/components/LeaderRow';
import { GymRow } from '@/components/GymRow';
import { leaders, topGyms } from '@/data/mock';

export default function LeaderboardScreen() {
  const [selectedTab, setSelectedTab] = useState<'individuals' | 'gyms'>('individuals');

  return (
    <LinearGradient colors={['#DDD6FE', '#F8FAFC']} style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Leaderboard</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity 
            style={[styles.tab, selectedTab === 'individuals' && styles.tabActive]}
            onPress={() => setSelectedTab('individuals')}
          >
            <Text style={[styles.tabText, selectedTab === 'individuals' && styles.tabTextActive]}>
              👤 Individuals
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, selectedTab === 'gyms' && styles.tabActive]}
            onPress={() => setSelectedTab('gyms')}
          >
            <Text style={[styles.tabText, selectedTab === 'gyms' && styles.tabTextActive]}>
              🏢 Gyms
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
          {selectedTab === 'individuals' ? (
            <View style={{ gap: 10 }}>
              {leaders.map((l, i) => (
                <LeaderRow key={l.id} rank={i + 1} leader={l} />
              ))}
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {topGyms.map((g, i) => (
                <GymRow key={g.id} rank={i + 1} gym={g} />
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: '800', color: '#5B21B6' },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#fff',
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
    fontWeight: '700',
    color: '#6B7280'
  },
  tabTextActive: {
    color: '#fff'
  }
});
