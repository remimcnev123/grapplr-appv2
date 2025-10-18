import { View, Text, StyleSheet } from 'react-native';
import { useUser } from './UserContext';

export function ProfileHeader() {
  const { profile } = useUser();
  
  return (
    <View style={styles.card}>
      <View style={styles.avatar}><Text style={styles.avatarText}>{profile.name[0]}</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.badge}>{profile.belt}</Text>
        <Text style={styles.meta}>{profile.gym} • {profile.location} • Joined {profile.joinedDate}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginTop: 16, flexDirection: 'row', gap: 12, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#E5EDFF', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 22, fontWeight: '800', color: '#2563EB' },
  name: { fontSize: 20, fontWeight: '800' },
  badge: { marginTop: 2, fontWeight: '600', color: '#374151' },
  meta: { marginTop: 4, color: '#6B7280' }
});
