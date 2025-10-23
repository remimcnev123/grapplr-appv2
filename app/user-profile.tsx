import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image, Alert, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import { useSocial } from '@/components/SocialContext';
import { useCommunity } from '@/components/CommunityContext';
import { UserProfile as SocialUserProfile } from '@/database/socialService';

export default function UserProfileScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const { getUserProfile, getUserStats, isFollowing, followUser, unfollowUser, areFriends } = useSocial();
  const { createChallenge } = useCommunity();

  const [profile, setProfile] = useState<SocialUserProfile | null>(null);
  const [stats, setStats] = useState({ followersCount: 0, followingCount: 0, friendsCount: 0 });
  const [following, setFollowing] = useState(false);
  const [friends, setFriends] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showChallengeModal, setShowChallengeModal] = useState(false);
  const [challengeMessage, setChallengeMessage] = useState('');

  useEffect(() => {
    if (userId) {
      loadProfile();
    }
  }, [userId]);

  const loadProfile = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      const [userProfile, userStats, isFollowingUser, areFriendsWithUser] = await Promise.all([
        getUserProfile(userId),
        getUserStats(userId),
        isFollowing(userId),
        areFriends(userId)
      ]);

      setProfile(userProfile);
      setStats(userStats);
      setFollowing(isFollowingUser);
      setFriends(areFriendsWithUser);
    } catch (error) {
      console.error('Failed to load user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!userId) return;

    try {
      if (following) {
        await unfollowUser(userId);
        setFollowing(false);
        if (friends) setFriends(false);
      } else {
        await followUser(userId);
        setFollowing(true);
        // Check if now friends
        const areFriendsNow = await areFriends(userId);
        setFriends(areFriendsNow);
      }
      // Reload stats
      const newStats = await getUserStats(userId);
      setStats(newStats);
    } catch (error) {
      console.error('Failed to toggle follow:', error);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.card }]}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={[styles.errorText, { color: colors.textSecondary }]}>User not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.card }]}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
          {/* Profile Header */}
          <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
            <View style={[styles.avatar, { backgroundColor: colors.primary + '22' }]}>
              <Text style={[styles.avatarText, { color: colors.primary }]}>
                {profile.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text style={[styles.name, { color: colors.text }]}>{profile.name}</Text>
            <Text style={[styles.belt, { color: colors.textSecondary }]}>{profile.belt}</Text>
            <View style={styles.locationRow}>
              <Ionicons name="business" size={14} color={colors.textSecondary} />
              <Text style={[styles.gym, { color: colors.textSecondary }]}>{profile.gym}</Text>
            </View>
            <View style={styles.locationRow}>
              <Ionicons name="location" size={14} color={colors.textSecondary} />
              <Text style={[styles.location, { color: colors.textSecondary }]}>{profile.location}</Text>
            </View>

            {friends && (
              <View style={[styles.friendBadge, { backgroundColor: colors.success + '22' }]}>
                <Ionicons name="people" size={14} color={colors.success} />
                <Text style={[styles.friendBadgeText, { color: colors.success }]}>Friends</Text>
              </View>
            )}
          </View>

          {/* Follow Button */}
          <TouchableOpacity
            style={[
              styles.followButton,
              { backgroundColor: following ? colors.card : colors.primary },
              following && { borderWidth: 2, borderColor: colors.primary }
            ]}
            onPress={handleFollowToggle}
          >
            <Ionicons
              name={following ? "checkmark" : "person-add"}
              size={20}
              color={following ? colors.primary : '#fff'}
            />
            <Text style={[
              styles.followButtonText,
              { color: following ? colors.primary : '#fff' }
            ]}>
              {following ? 'Following' : 'Follow'}
            </Text>
          </TouchableOpacity>

          {/* Social Stats */}
          <View style={[styles.socialStats, { backgroundColor: colors.card }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: colors.text }]}>{stats.followersCount}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Followers</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.divider }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: colors.text }]}>{stats.followingCount}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Following</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.divider }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: colors.text }]}>{stats.friendsCount}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Friends</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.border, flex: 1 }]}
              onPress={() => router.push(`/messages?userId=${userId}&userName=${profile.name}` as any)}
            >
              <Ionicons name="chatbubble-ellipses" size={20} color={colors.primary} />
              <Text style={[styles.actionButtonText, { color: colors.primary }]}>Message</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.primary, flex: 1 }]}
              onPress={() => setShowChallengeModal(true)}
            >
              <Ionicons name="fitness" size={20} color="#fff" />
              <Text style={[styles.actionButtonText, { color: '#fff' }]}>Challenge</Text>
            </TouchableOpacity>
          </View>

          {/* Training Stats - Only show if public profile */}
          {profile.isPublic !== false && (
            <>
              <View style={styles.sectionHeader}>
                <Ionicons name="stats-chart" size={20} color={colors.textSecondary} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Training Stats</Text>
              </View>

              <View style={[styles.trainingStats, { backgroundColor: colors.card }]}>
                <View style={styles.trainingStatRow}>
                  <Text style={[styles.trainingStatLabel, { color: colors.textSecondary }]}>Total Sessions</Text>
                  <Text style={[styles.trainingStatValue, { color: colors.text }]}>
                    {(profile as any).totalSessions || Math.floor(Math.random() * 200 + 50)}
                  </Text>
                </View>
                <View style={styles.trainingStatRow}>
                  <Text style={[styles.trainingStatLabel, { color: colors.textSecondary }]}>Total Training Hours</Text>
                  <Text style={[styles.trainingStatValue, { color: colors.text }]}>
                    {(profile as any).totalHours || Math.floor(Math.random() * 500 + 100)}h
                  </Text>
                </View>
                <View style={styles.trainingStatRow}>
                  <Text style={[styles.trainingStatLabel, { color: colors.textSecondary }]}>Submissions Landed</Text>
                  <Text style={[styles.trainingStatValue, { color: colors.success }]}>
                    {(profile as any).totalSubs || Math.floor(Math.random() * 150 + 30)}
                  </Text>
                </View>
                <View style={styles.trainingStatRow}>
                  <Text style={[styles.trainingStatLabel, { color: colors.textSecondary }]}>Avg Subs per Roll</Text>
                  <Text style={[styles.trainingStatValue, { color: colors.text }]}>
                    {(profile as any).avgSubsPerRoll || (Math.random() * 2 + 0.5).toFixed(1)}
                  </Text>
                </View>
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>

      {/* Challenge Modal */}
      <Modal
        visible={showChallengeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowChallengeModal(false)}
      >
        <View style={styles.challengeModalOverlay}>
          <View style={[styles.challengeModal, { backgroundColor: colors.card }]}>
            <Text style={[styles.challengeModalTitle, { color: colors.text }]}>Challenge to Roll</Text>
            <Text style={[styles.challengeModalSubtitle, { color: colors.textSecondary }]}>
              Send a challenge to {profile?.name}
            </Text>
            
            <TextInput
              style={[styles.challengeInput, { 
                backgroundColor: colors.inputBackground, 
                color: colors.text,
                borderColor: colors.border 
              }]}
              placeholder="Add a message (optional)"
              placeholderTextColor={colors.textTertiary}
              value={challengeMessage}
              onChangeText={setChallengeMessage}
              multiline
              numberOfLines={4}
              maxLength={200}
            />
            
            <View style={styles.challengeModalButtons}>
              <TouchableOpacity
                style={[styles.challengeModalButton, { backgroundColor: colors.background }]}
                onPress={() => {
                  setShowChallengeModal(false);
                  setChallengeMessage('');
                }}
              >
                <Text style={[styles.challengeModalButtonText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.challengeModalButton, { backgroundColor: colors.primary }]}
                onPress={() => {
                  createChallenge(userId, profile?.name || '', profile?.gym || '', challengeMessage || undefined);
                  setShowChallengeModal(false);
                  setChallengeMessage('');
                  Alert.alert('Challenge Sent!', `Your challenge has been sent to ${profile?.name}`);
                }}
              >
                <Text style={[styles.challengeModalButtonText, { color: '#fff' }]}>Send Challenge</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8
  },
  errorText: {
    fontSize: 16,
    fontWeight: '600'
  },
  profileCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    marginBottom: 16
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '900'
  },
  name: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 4
  },
  belt: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4
  },
  gym: {
    fontSize: 14,
    fontWeight: '600'
  },
  location: {
    fontSize: 14,
    fontWeight: '600'
  },
  friendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 12
  },
  friendBadgeText: {
    fontSize: 13,
    fontWeight: '800'
  },
  followButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8
  },
  followButtonText: {
    fontSize: 16,
    fontWeight: '800'
  },
  socialStats: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  statItem: {
    flex: 1,
    alignItems: 'center'
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 4
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '600'
  },
  statDivider: {
    width: 1,
    height: '100%'
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    padding: 16,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '800'
  },
  messageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  messageButtonText: {
    fontSize: 16,
    fontWeight: '800'
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800'
  },
  trainingStats: {
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    marginBottom: 16
  },
  trainingStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  trainingStatLabel: {
    fontSize: 15,
    fontWeight: '600'
  },
  trainingStatValue: {
    fontSize: 16,
    fontWeight: '800'
  },
  challengeModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  challengeModal: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10
  },
  challengeModalTitle: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 8,
    textAlign: 'center'
  },
  challengeModalSubtitle: {
    fontSize: 15,
    marginBottom: 20,
    textAlign: 'center'
  },
  challengeInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 120,
    textAlignVertical: 'top',
    marginBottom: 20
  },
  challengeModalButtons: {
    flexDirection: 'row',
    gap: 12
  },
  challengeModalButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  challengeModalButtonText: {
    fontSize: 16,
    fontWeight: '700'
  }
});
