import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// @ts-ignore - Types will load after TS server restart
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SessionLogForm } from '@/components/SessionLogForm';

export default function LogSessionScreen() {
  const router = useRouter();

  return (
    <LinearGradient
      colors={['#EFF6FF', '#F8FAFC', '#FFFFFF']}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.replace('/')} style={styles.backButton}>
            <Ionicons name="close" size={24} color="#2563EB" />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={styles.title}>Log Training Session</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.content}>
          <SessionLogForm fullPage onComplete={() => router.replace('/')} />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E40AF'
  },
  content: {
    flex: 1,
    paddingHorizontal: 16
  }
});
