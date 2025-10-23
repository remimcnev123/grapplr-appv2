import { View, Text, StyleSheet, Image } from 'react-native';
import { useUser } from './UserContext';
import { useTheme } from './ThemeContext';

export function ProfileHeader() {
  const { profile } = useUser();
  const { colors } = useTheme();
  
  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      {profile.profilePicture ? (
        <Image source={{ uri: profile.profilePicture }} style={styles.avatar} />
      ) : (
        <View style={styles.avatar}><Text style={styles.avatarText}>{profile.name[0]}</Text></View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={[styles.name, { color: colors.text }]}>{profile.name}</Text>
        <Text style={[styles.badge, { color: colors.text }]}>{profile.belt}</Text>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>{profile.gym} • {profile.location} • Joined {profile.joinedDate}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, padding: 16, marginTop: 16, flexDirection: 'row', gap: 12, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#E5EDFF', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 22, fontWeight: '800', color: '#2563EB' },
  name: { fontSize: 20, fontWeight: '800' },
  badge: { marginTop: 2, fontWeight: '600' },
  meta: { marginTop: 4 }
});
