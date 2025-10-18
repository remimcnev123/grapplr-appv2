import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Gym = {
  id: string;
  name: string;
  location: string;
  members: number;
  avgHours: string;
  color: string;
};

export function GymRow({ rank, gym }: { rank: number; gym: Gym }) {
  const getMedalInfo = () => {
    if (rank === 1) return { icon: 'trophy', color: '#F59E0B', bgColor: '#FEF3C7' };
    if (rank === 2) return { icon: 'medal', color: '#9CA3AF', bgColor: '#F3F4F6' };
    if (rank === 3) return { icon: 'medal', color: '#CD7F32', bgColor: '#FED7AA' };
    return null;
  };

  const medalInfo = getMedalInfo();

  const handlePress = () => {
    Alert.alert(
      gym.name,
      `📍 ${gym.location}\n👥 ${gym.members} active members\n⏱️ Avg: ${gym.avgHours}/month per member\n\n🔒 View full gym profile coming soon!`,
      [{ text: 'OK' }]
    );
  };

  return (
    <TouchableOpacity 
      style={[styles.row, rank <= 3 && styles.topThree]} 
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={[styles.rankContainer, medalInfo && { backgroundColor: medalInfo.bgColor }]}>
        {medalInfo ? (
          <Ionicons name={medalInfo.icon as any} size={24} color={medalInfo.color} />
        ) : (
          <Text style={styles.rank}>#{rank}</Text>
        )}
      </View>
      
      <View style={[styles.gymIcon, { backgroundColor: gym.color + '22' }]}>
        <Ionicons name="business" size={24} color={gym.color} />
      </View>
      
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.name} numberOfLines={1}>{gym.name}</Text>
        <View style={styles.metaRow}>
          <View style={styles.locationBadge}>
            <Ionicons name="location" size={12} color={gym.color} />
            <Text style={[styles.location, { color: gym.color }]} numberOfLines={1}>{gym.location}</Text>
          </View>
          <Text style={styles.members} numberOfLines={1}>• {gym.members} members</Text>
        </View>
      </View>
      
      <View style={styles.hoursBox}>
        <Text style={styles.hours}>{gym.avgHours}</Text>
        <Text style={styles.hoursLabel}>avg/member</Text>
      </View>
      
      <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 }
  },
  topThree: {
    borderWidth: 2,
    borderColor: '#EFF6FF',
    shadowOpacity: 0.12
  },
  rankContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6'
  },
  rank: {
    fontWeight: '900',
    color: '#2563EB',
    fontSize: 16
  },
  gymIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  name: {
    fontWeight: '800',
    fontSize: 16,
    marginBottom: 6,
    color: '#1F2937'
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },
  location: {
    fontSize: 12,
    fontWeight: '700',
    flexShrink: 1
  },
  members: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
    flexShrink: 1
  },
  hoursBox: {
    alignItems: 'flex-end'
  },
  hours: {
    fontWeight: '900',
    fontSize: 18,
    color: '#8B5CF6'
  },
  hoursLabel: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 2
  }
});
