import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Modal, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useCommunity, Post, Challenge } from '@/components/CommunityContext';
import { useTheme } from '@/components/ThemeContext';
import { useSocial } from '@/components/SocialContext';
import { useRouter } from 'expo-router';
import { UserProfile } from '@/database/socialService';

function PostItem({ post, onNamePress }: { post: Post; onNamePress?: (name: string) => void }) {
  const { toggleLike, addComment } = useCommunity();
  const { colors } = useTheme();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const handleAddComment = () => {
    if (commentText.trim()) {
      addComment(post.id, commentText.trim());
      setCommentText('');
    }
  };

  return (
    <View style={[styles.postCard, { backgroundColor: colors.card }]}>
      <View style={styles.postHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{post.authorName[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <TouchableOpacity onPress={() => onNamePress?.(post.authorName)}>
              <Text style={[styles.authorName, { color: colors.text }]}>{post.authorName}</Text>
            </TouchableOpacity>
            <Text style={[styles.badge, { color: colors.primary, backgroundColor: colors.primaryLight }]}>{post.authorBelt}</Text>
          </View>
          <Text style={[styles.timeAgo, { color: colors.textTertiary }]}>{post.timeAgo}</Text>
        </View>
      </View>
      <Text style={[styles.postContent, { color: colors.text }]}>{post.content}</Text>
      <View style={[styles.postActions, { borderTopColor: colors.divider }]}>
        <TouchableOpacity onPress={() => toggleLike(post.id)} style={styles.actionBtn}>
          <Ionicons name={post.likedByUser ? 'heart' : 'heart-outline'} size={20} color={post.likedByUser ? colors.error : colors.textSecondary} />
          <Text style={[styles.actionText, { color: post.likedByUser ? colors.error : colors.textSecondary }]}>{post.likes}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowComments(!showComments)} style={styles.actionBtn}>
          <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary} />
          <Text style={[styles.actionText, { color: colors.textSecondary }]}>{post.comments.length}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}>
          <Ionicons name="arrow-redo-outline" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>
      {showComments && (
        <View style={[styles.commentsSection, { borderTopColor: colors.divider }]}>
          {post.comments.map(c => (
            <View key={c.id} style={[styles.comment, { borderLeftColor: colors.primaryLight }]}>
              <Text style={[styles.commentAuthor, { color: colors.text }]}>{c.authorName}</Text>
              <Text style={[styles.commentContent, { color: colors.text }]}>{c.content}</Text>
              <Text style={[styles.commentTime, { color: colors.textTertiary }]}>{c.timeAgo}</Text>
            </View>
          ))}
          <View style={styles.commentInput}>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text }]}
              placeholder="Add a comment..."
              placeholderTextColor={colors.textTertiary}
              value={commentText}
              onChangeText={setCommentText}
              multiline
            />
            <TouchableOpacity onPress={handleAddComment} style={styles.sendBtn}>
              <Ionicons name="send" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

function ChallengeItem({ challenge }: { challenge: Challenge }) {
  const { respondToChallenge } = useCommunity();
  const { colors } = useTheme();

  return (
    <View style={[styles.challengeCard, { backgroundColor: colors.card }]}>
      <View style={styles.challengeHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{challenge.challengerName[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.challengeName, { color: colors.text }]}>{challenge.challengerName} → {challenge.targetName}</Text>
          <Text style={[styles.challengeMeta, { color: colors.textSecondary }]}>{challenge.gym} • {challenge.distance}</Text>
          <Text style={[styles.timeAgo, { color: colors.textTertiary }]}>{challenge.timeAgo}</Text>
        </View>
        <View style={[
          styles.statusBadge,
          challenge.status === 'accepted' && styles.statusAccepted,
          challenge.status === 'declined' && styles.statusDeclined
        ]}>
          <Text style={[styles.statusText, { color: colors.warning }]}>{challenge.status}</Text>
        </View>
      </View>
      {challenge.message && <Text style={[styles.challengeMsg, { color: colors.text, borderLeftColor: colors.primaryLight }]}>{challenge.message}</Text>}
      {challenge.status === 'pending' && challenge.targetName === 'You' && (
        <View style={styles.challengeActions}>
          <TouchableOpacity onPress={() => respondToChallenge(challenge.id, true)} style={[styles.acceptBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.acceptText}>Accept</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => respondToChallenge(challenge.id, false)} style={[styles.declineBtn, { backgroundColor: colors.buttonSecondary }]}>
            <Text style={[styles.declineText, { color: colors.textSecondary }]}>Decline</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export default function CommunityScreen() {
  const { posts, challenges, addPost, createChallenge } = useCommunity();
  const { colors } = useTheme();
  const { searchUsers } = useSocial();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'posts' | 'challenges'>('posts');
  const [newPostText, setNewPostText] = useState('');
  const [showNewPost, setShowNewPost] = useState(false);
  const [showNewChallenge, setShowNewChallenge] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const [challengeTarget, setChallengeTarget] = useState('');
  const [challengeGym, setChallengeGym] = useState('');
  const [challengeMsg, setChallengeMsg] = useState('');

  const handleAddPost = () => {
    if (newPostText.trim()) {
      addPost(newPostText.trim());
      setNewPostText('');
      setShowNewPost(false);
    }
  };

  const handleCreateChallenge = () => {
    if (challengeTarget.trim() && challengeGym.trim()) {
      // Note: This is for demo - you'll need to get actual userId from search
      const message = challengeMsg.trim() || undefined;
      createChallenge('demo-user-id', challengeTarget.trim(), challengeGym.trim(), message);
      setChallengeTarget('');
      setChallengeGym('');
      setChallengeMsg('');
      setShowNewChallenge(false);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim().length > 0) {
      const results = await searchUsers(query);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  const handleUserPress = (userId: string) => {
    setShowSearch(false);
    setSearchQuery('');
    setSearchResults([]);
    router.push(`/user-profile?userId=${userId}` as any);
  };

  const handleNamePress = (name: string) => {
    // Simple name-based search for now - in production, use actual userId
    setSearchQuery(name);
    setShowSearch(true);
    handleSearch(name);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Community</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity onPress={() => setShowSearch(true)} style={[styles.addBtn, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="search" size={24} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => activeTab === 'posts' ? setShowNewPost(true) : setShowNewChallenge(true)} style={[styles.addBtn, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="add" size={24} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.tabs}>
          <TouchableOpacity onPress={() => setActiveTab('posts')} style={[styles.tab, activeTab === 'posts' && { borderBottomColor: colors.primary }]}>
            <Text style={[styles.tabText, { color: activeTab === 'posts' ? colors.primary : colors.textSecondary }]}>Posts</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setActiveTab('challenges')} style={[styles.tab, activeTab === 'challenges' && { borderBottomColor: colors.primary }]}>
            <Text style={[styles.tabText, { color: activeTab === 'challenges' ? colors.primary : colors.textSecondary }]}>Challenges</Text>
          </TouchableOpacity>
        </View>

        {showNewPost && activeTab === 'posts' && (
          <View style={[styles.newPostCard, { backgroundColor: colors.card }]}>
            <TextInput
              style={[styles.newPostInput, { color: colors.text }]}
              placeholder="Share your BJJ journey..."
              placeholderTextColor={colors.textTertiary}
              value={newPostText}
              onChangeText={setNewPostText}
              multiline
              autoFocus
            />
            <View style={styles.newPostActions}>
              <TouchableOpacity onPress={() => setShowNewPost(false)} style={styles.cancelBtn}>
                <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleAddPost} style={[styles.postBtn, { backgroundColor: colors.primary }]}>
                <Text style={styles.postBtnText}>Post</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {showNewChallenge && activeTab === 'challenges' && (
          <View style={[styles.newPostCard, { backgroundColor: colors.card }]}>
            <TextInput style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text }]} placeholder="Opponent name" placeholderTextColor={colors.textTertiary} value={challengeTarget} onChangeText={setChallengeTarget} />
            <TextInput style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text }]} placeholder="Gym" placeholderTextColor={colors.textTertiary} value={challengeGym} onChangeText={setChallengeGym} />
            <TextInput style={[styles.input, { height: 60, backgroundColor: colors.inputBackground, color: colors.text }]} placeholder="Message (optional)" placeholderTextColor={colors.textTertiary} value={challengeMsg} onChangeText={setChallengeMsg} multiline />
            <View style={styles.newPostActions}>
              <TouchableOpacity onPress={() => setShowNewChallenge(false)} style={styles.cancelBtn}>
                <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCreateChallenge} style={[styles.postBtn, { backgroundColor: colors.primary }]}>
                <Text style={styles.postBtnText}>Send Challenge</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
          {activeTab === 'posts' && (
            <View style={{ gap: 12 }}>
              {posts.map(p => <PostItem key={p.id} post={p} onNamePress={handleNamePress} />)}
            </View>
          )}
          {activeTab === 'challenges' && (
            <View style={{ gap: 12 }}>
              {challenges.map(ch => <ChallengeItem key={ch.id} challenge={ch} />)}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Search Modal */}
      <Modal
        visible={showSearch}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowSearch(false)}
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]} edges={['top']}>
          <View style={styles.searchHeader}>
            <TouchableOpacity onPress={() => setShowSearch(false)} style={styles.closeButton}>
              <Ionicons name="close" size={28} color={colors.text} />
            </TouchableOpacity>
            <TextInput
              style={[styles.searchInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="Search users..."
              placeholderTextColor={colors.textTertiary}
              value={searchQuery}
              onChangeText={handleSearch}
              autoFocus
            />
          </View>

          <ScrollView contentContainerStyle={{ padding: 16 }}>
            {searchResults.length > 0 ? (
              <View style={{ gap: 12 }}>
                {searchResults.map(user => (
                  <TouchableOpacity
                    key={user.userId}
                    style={[styles.userResultCard, { backgroundColor: colors.card }]}
                    onPress={() => handleUserPress(user.userId)}
                  >
                    <View style={[styles.userAvatar, { backgroundColor: colors.primary + '22' }]}>
                      <Text style={[styles.userAvatarText, { color: colors.primary }]}>
                        {user.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.userName, { color: colors.text }]}>{user.name}</Text>
                      <Text style={[styles.userBelt, { color: colors.textSecondary }]}>{user.belt}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                          <Ionicons name="business" size={12} color={colors.textTertiary} />
                          <Text style={[styles.userMeta, { color: colors.textTertiary }]}>{user.gym}</Text>
                        </View>
                        <Text style={[styles.userMeta, { color: colors.textTertiary }]}>•</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                          <Ionicons name="location" size={12} color={colors.textTertiary} />
                          <Text style={[styles.userMeta, { color: colors.textTertiary }]}>{user.location}</Text>
                        </View>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
                  </TouchableOpacity>
                ))}
              </View>
            ) : searchQuery.length > 0 ? (
              <View style={{ alignItems: 'center', paddingVertical: 40 }}>
                <Ionicons name="search" size={48} color={colors.textTertiary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No users found</Text>
              </View>
            ) : (
              <View style={{ alignItems: 'center', paddingVertical: 40 }}>
                <Ionicons name="people" size={48} color={colors.textTertiary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Search for users by name or gym</Text>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: '800' },
  addBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 12 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabText: { fontWeight: '700' },
  postCard: { borderRadius: 14, padding: 14, marginHorizontal: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  postHeader: { flexDirection: 'row', gap: 12, marginBottom: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E5EDFF', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontWeight: '800', color: '#2563EB', fontSize: 16 },
  authorName: { fontWeight: '800', fontSize: 15 },
  badge: { fontSize: 12, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  timeAgo: { fontSize: 12, marginTop: 2 },
  postContent: { fontSize: 15, lineHeight: 22, marginBottom: 10 },
  postActions: { flexDirection: 'row', gap: 20, paddingTop: 10, borderTopWidth: 1 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionText: { fontSize: 14, fontWeight: '600' },
  commentsSection: { marginTop: 12, paddingTop: 12, borderTopWidth: 1 },
  comment: { marginBottom: 10, paddingLeft: 12, borderLeftWidth: 3 },
  commentAuthor: { fontWeight: '700', fontSize: 14 },
  commentContent: { fontSize: 14, marginTop: 2 },
  commentTime: { fontSize: 12, marginTop: 2 },
  commentInput: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  input: { flex: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  sendBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  newPostCard: { borderRadius: 14, padding: 14, marginHorizontal: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  newPostInput: { minHeight: 100, fontSize: 15, textAlignVertical: 'top' },
  newPostActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 12 },
  cancelBtn: { paddingHorizontal: 16, paddingVertical: 8 },
  cancelText: { fontWeight: '700' },
  postBtn: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 10 },
  postBtnText: { fontWeight: '800', color: '#fff' },
  challengeCard: { borderRadius: 14, padding: 14, marginHorizontal: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  challengeHeader: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  challengeName: { fontWeight: '800', fontSize: 15 },
  challengeMeta: { fontSize: 13, marginTop: 2 },
  challengeMsg: { fontSize: 14, marginTop: 10, paddingLeft: 12, borderLeftWidth: 3, fontStyle: 'italic' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: '#FEF3C7' },
  statusAccepted: { backgroundColor: '#D1FAE5' },
  statusDeclined: { backgroundColor: '#FEE2E2' },
  statusText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  challengeActions: { flexDirection: 'row', gap: 12, marginTop: 12 },
  acceptBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  acceptText: { fontWeight: '800', color: '#fff' },
  declineBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  declineText: { fontWeight: '800' },
  modalContainer: { flex: 1 },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 16
  },
  closeButton: { padding: 4 },
  searchInput: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 2
  },
  userResultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  userAvatarText: {
    fontSize: 20,
    fontWeight: '900'
  },
  userName: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 2
  },
  userBelt: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4
  },
  userMeta: {
    fontSize: 12,
    fontWeight: '600'
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
    textAlign: 'center'
  }
});
