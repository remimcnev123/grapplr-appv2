import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function LeaderRow({ rank, leader, onPress }: { 
  rank: number; 
  leader: { id: string; name: string; belt: string; gym: string; hours: string }; 
  onPress?: () => void;
}) {
  const getMedalInfo = () => {
    if (rank === 1) return { icon: 'trophy', color: '#F59E0B', bgColor: '#FEF3C7' };
    if (rank === 2) return { icon: 'medal', color: '#9CA3AF', bgColor: '#F3F4F6' };
    if (rank === 3) return { icon: 'medal', color: '#CD7F32', bgColor: '#FED7AA' };
    return null;
  };

  const medalInfo = getMedalInfo();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      Alert.alert(
        leader.name,
        `${leader.belt}\n${leader.gym}\n\nThis Month: ${leader.hours}\n\n🔒 Full profile view coming soon!`,
        [{ text: 'OK' }]
      );
    }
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
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{leader.name[0]}</Text>
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.name} numberOfLines={1}>{leader.name}</Text>
        <View style={styles.metaRow}>
          <View style={styles.beltBadge}>
            <Text style={styles.beltText}>{leader.belt}</Text>
          </View>
          <Text style={styles.gym} numberOfLines={1}>{leader.gym}</Text>
        </View>
      </View>
      <View style={styles.hoursBox}>
        <Text style={styles.hours}>{leader.hours}</Text>
        <Text style={styles.hoursLabel}>this month</Text>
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
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2563EB'
  },
  name: {
    fontWeight: '800',
    fontSize: 16,
    marginBottom: 4
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  beltBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },
  beltText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB'
  },
  gym: {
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
    color: '#2563EB'
  },
  hoursLabel: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 2
  }
});
