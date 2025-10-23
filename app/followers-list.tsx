import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import { useSocial } from '@/components/SocialContext';
import { getFollowers, getFollowing, SupabaseUserProfile } from '@/database/supabaseSocialService';

type TabType = 'followers' | 'following';

export default function FollowersListScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { userId } = useLocalSearchParams<{ userId?: string }>();
  const [activeTab, setActiveTab] = useState<TabType>('followers');
  const [followers, setFollowers] = useState<SupabaseUserProfile[]>([]);
  const [following, setFollowing] = useState<SupabaseUserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [userId, activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'followers') {
        const data = await getFollowers(userId);
        setFollowers(data);
      } else {
        const data = await getFollowing(userId);
        setFollowing(data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUserPress = (user: SupabaseUserProfile) => {
    router.push({
      pathname: '/user-profile',
      params: { userId: user.id, userName: user.name }
    });
  };

  const renderUser = (user: SupabaseUserProfile) => (
    <TouchableOpacity
      key={user.id}
      style={[styles.userCard, { backgroundColor: colors.card }]}
      onPress={() => handleUserPress(user)}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{user.name[0].toUpperCase()}</Text>
      </View>
      <View style={styles.userInfo}>
        <Text style={[styles.userName, { color: colors.text }]}>{user.name}</Text>
        <View style={styles.userMeta}>
          <Text style={[styles.badge, { color: colors.primary, backgroundColor: colors.primaryLight }]}>
            {user.belt}
          </Text>
          <Text style={[styles.gym, { color: colors.textSecondary }]}>{user.gym}</Text>
        </View>
        {user.location && (
          <Text style={[styles.location, { color: colors.textTertiary }]}>
            📍 {user.location}
          </Text>
        )}
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
    </TouchableOpacity>
  );

  const currentList = activeTab === 'followers' ? followers : following;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.divider }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Connections</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Tabs */}
      <View style={[styles.tabsContainer, { backgroundColor: colors.card, borderBottomColor: colors.divider }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'followers' && { borderBottomColor: colors.primary }]}
          onPress={() => setActiveTab('followers')}
        >
          <Text style={[
            styles.tabText,
            { color: activeTab === 'followers' ? colors.primary : colors.textSecondary }
          ]}>
            Followers
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'following' && { borderBottomColor: colors.primary }]}
          onPress={() => setActiveTab('following')}
        >
          <Text style={[
            styles.tabText,
            { color: activeTab === 'following' ? colors.primary : colors.textSecondary }
          ]}>
            Following
          </Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      <ScrollView style={styles.content}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : currentList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons 
              name={activeTab === 'followers' ? 'people-outline' : 'person-add-outline'} 
              size={64} 
              color={colors.textTertiary} 
            />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {activeTab === 'followers' ? 'No followers yet' : 'Not following anyone yet'}
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {currentList.map(renderUser)}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  userMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  badge: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  gym: {
    fontSize: 13,
  },
  location: {
    fontSize: 12,
    marginTop: 2,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  emptyText: {
    fontSize: 16,
  },
});
