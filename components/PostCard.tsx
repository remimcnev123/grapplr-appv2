import { View, Text, StyleSheet } from 'react-native';

export function PostCard({ post }: { post: { id: string; name: string; belt: string; content: string; time: string } }) {
  return (
    <View style={styles.card}>
      <View style={styles.avatar}><Text style={styles.avatarText}>{post.name[0]}</Text></View>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={styles.name}>{post.name}</Text>
          <Text style={styles.badge}>{post.belt}</Text>
          <Text style={styles.time}>{post.time}</Text>
        </View>
        <Text style={styles.content}>{post.content}</Text>
        <View style={styles.actions}>
          <Text>Like</Text>
          <Text>Comment</Text>
          <Text>Share</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, flexDirection: 'row', gap: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#E5EDFF', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontWeight: '800', color: '#2563EB' },
  name: { fontWeight: '800' },
  badge: { color: '#2563EB', fontWeight: '700' },
  time: { color: '#6B7280' },
  content: { marginTop: 6 },
  actions: { flexDirection: 'row', gap: 20, marginTop: 10, color: '#374151' }
});
