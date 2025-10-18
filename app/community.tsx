import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useCommunity, Post, Challenge } from '@/components/CommunityContext';

function PostItem({ post }: { post: Post }) {
  const { toggleLike, addComment } = useCommunity();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const handleAddComment = () => {
    if (commentText.trim()) {
      addComment(post.id, commentText.trim());
      setCommentText('');
    }
  };

  return (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{post.authorName[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={styles.authorName}>{post.authorName}</Text>
            <Text style={styles.badge}>{post.authorBelt}</Text>
          </View>
          <Text style={styles.timeAgo}>{post.timeAgo}</Text>
        </View>
      </View>
      <Text style={styles.postContent}>{post.content}</Text>
      <View style={styles.postActions}>
        <TouchableOpacity onPress={() => toggleLike(post.id)} style={styles.actionBtn}>
          <Ionicons name={post.likedByUser ? 'heart' : 'heart-outline'} size={20} color={post.likedByUser ? '#EF4444' : '#6B7280'} />
          <Text style={[styles.actionText, post.likedByUser && { color: '#EF4444' }]}>{post.likes}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowComments(!showComments)} style={styles.actionBtn}>
          <Ionicons name="chatbubble-outline" size={20} color="#6B7280" />
          <Text style={styles.actionText}>{post.comments.length}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}>
          <Ionicons name="arrow-redo-outline" size={20} color="#6B7280" />
        </TouchableOpacity>
      </View>
      {showComments && (
        <View style={styles.commentsSection}>
          {post.comments.map(c => (
            <View key={c.id} style={styles.comment}>
              <Text style={styles.commentAuthor}>{c.authorName}</Text>
              <Text style={styles.commentContent}>{c.content}</Text>
              <Text style={styles.commentTime}>{c.timeAgo}</Text>
            </View>
          ))}
          <View style={styles.commentInput}>
            <TextInput
              style={styles.input}
              placeholder="Add a comment..."
              value={commentText}
              onChangeText={setCommentText}
              multiline
            />
            <TouchableOpacity onPress={handleAddComment} style={styles.sendBtn}>
              <Ionicons name="send" size={20} color="#2563EB" />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

function ChallengeItem({ challenge }: { challenge: Challenge }) {
  const { respondToChallenge } = useCommunity();

  return (
    <View style={styles.challengeCard}>
      <View style={styles.challengeHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{challenge.challengerName[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.challengeName}>{challenge.challengerName} → {challenge.targetName}</Text>
          <Text style={styles.challengeMeta}>{challenge.gym} • {challenge.distance}</Text>
          <Text style={styles.timeAgo}>{challenge.timeAgo}</Text>
        </View>
        <View style={[
          styles.statusBadge,
          challenge.status === 'accepted' && styles.statusAccepted,
          challenge.status === 'declined' && styles.statusDeclined
        ]}>
          <Text style={styles.statusText}>{challenge.status}</Text>
        </View>
      </View>
      {challenge.message && <Text style={styles.challengeMsg}>{challenge.message}</Text>}
      {challenge.status === 'pending' && challenge.targetName === 'You' && (
        <View style={styles.challengeActions}>
          <TouchableOpacity onPress={() => respondToChallenge(challenge.id, true)} style={styles.acceptBtn}>
            <Text style={styles.acceptText}>Accept</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => respondToChallenge(challenge.id, false)} style={styles.declineBtn}>
            <Text style={styles.declineText}>Decline</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export default function CommunityScreen() {
  const { posts, challenges, addPost, createChallenge } = useCommunity();
  const [activeTab, setActiveTab] = useState<'posts' | 'challenges'>('posts');
  const [newPostText, setNewPostText] = useState('');
  const [showNewPost, setShowNewPost] = useState(false);
  const [showNewChallenge, setShowNewChallenge] = useState(false);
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
      createChallenge(challengeTarget.trim(), challengeGym.trim(), challengeMsg.trim() || undefined);
      setChallengeTarget('');
      setChallengeGym('');
      setChallengeMsg('');
      setShowNewChallenge(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={styles.header}>
          <Text style={styles.title}>Community</Text>
          <TouchableOpacity onPress={() => activeTab === 'posts' ? setShowNewPost(true) : setShowNewChallenge(true)} style={styles.addBtn}>
            <Ionicons name="add" size={24} color="#2563EB" />
          </TouchableOpacity>
        </View>

        <View style={styles.tabs}>
          <TouchableOpacity onPress={() => setActiveTab('posts')} style={[styles.tab, activeTab === 'posts' && styles.tabActive]}>
            <Text style={[styles.tabText, activeTab === 'posts' && styles.tabTextActive]}>Posts</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setActiveTab('challenges')} style={[styles.tab, activeTab === 'challenges' && styles.tabActive]}>
            <Text style={[styles.tabText, activeTab === 'challenges' && styles.tabTextActive]}>Challenges</Text>
          </TouchableOpacity>
        </View>

        {showNewPost && activeTab === 'posts' && (
          <View style={styles.newPostCard}>
            <TextInput
              style={styles.newPostInput}
              placeholder="Share your BJJ journey..."
              value={newPostText}
              onChangeText={setNewPostText}
              multiline
              autoFocus
            />
            <View style={styles.newPostActions}>
              <TouchableOpacity onPress={() => setShowNewPost(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleAddPost} style={styles.postBtn}>
                <Text style={styles.postBtnText}>Post</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {showNewChallenge && activeTab === 'challenges' && (
          <View style={styles.newPostCard}>
            <TextInput style={styles.input} placeholder="Opponent name" value={challengeTarget} onChangeText={setChallengeTarget} />
            <TextInput style={styles.input} placeholder="Gym" value={challengeGym} onChangeText={setChallengeGym} />
            <TextInput style={[styles.input, { height: 60 }]} placeholder="Message (optional)" value={challengeMsg} onChangeText={setChallengeMsg} multiline />
            <View style={styles.newPostActions}>
              <TouchableOpacity onPress={() => setShowNewChallenge(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCreateChallenge} style={styles.postBtn}>
                <Text style={styles.postBtnText}>Send Challenge</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
          {activeTab === 'posts' && (
            <View style={{ gap: 12 }}>
              {posts.map(p => <PostItem key={p.id} post={p} />)}
            </View>
          )}
          {activeTab === 'challenges' && (
            <View style={{ gap: 12 }}>
              {challenges.map(ch => <ChallengeItem key={ch.id} challenge={ch} />)}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: '800' },
  addBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 12 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: '#2563EB' },
  tabText: { fontWeight: '700', color: '#6B7280' },
  tabTextActive: { color: '#2563EB' },
  postCard: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginHorizontal: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  postHeader: { flexDirection: 'row', gap: 12, marginBottom: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E5EDFF', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontWeight: '800', color: '#2563EB', fontSize: 16 },
  authorName: { fontWeight: '800', fontSize: 15 },
  badge: { fontSize: 12, fontWeight: '700', color: '#2563EB', backgroundColor: '#EFF6FF', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  timeAgo: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  postContent: { fontSize: 15, lineHeight: 22, marginBottom: 10 },
  postActions: { flexDirection: 'row', gap: 20, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionText: { fontSize: 14, fontWeight: '600', color: '#6B7280' },
  commentsSection: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  comment: { marginBottom: 10, paddingLeft: 12, borderLeftWidth: 3, borderLeftColor: '#E5EDFF' },
  commentAuthor: { fontWeight: '700', fontSize: 14 },
  commentContent: { fontSize: 14, marginTop: 2 },
  commentTime: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  commentInput: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  input: { flex: 1, backgroundColor: '#F3F4F6', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  sendBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  newPostCard: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginHorizontal: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  newPostInput: { minHeight: 100, fontSize: 15, textAlignVertical: 'top' },
  newPostActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 12 },
  cancelBtn: { paddingHorizontal: 16, paddingVertical: 8 },
  cancelText: { fontWeight: '700', color: '#6B7280' },
  postBtn: { backgroundColor: '#2563EB', paddingHorizontal: 20, paddingVertical: 8, borderRadius: 10 },
  postBtnText: { fontWeight: '800', color: '#fff' },
  challengeCard: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginHorizontal: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  challengeHeader: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  challengeName: { fontWeight: '800', fontSize: 15 },
  challengeMeta: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  challengeMsg: { fontSize: 14, marginTop: 10, paddingLeft: 12, borderLeftWidth: 3, borderLeftColor: '#DBEAFE', fontStyle: 'italic' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: '#FEF3C7' },
  statusAccepted: { backgroundColor: '#D1FAE5' },
  statusDeclined: { backgroundColor: '#FEE2E2' },
  statusText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', color: '#92400E' },
  challengeActions: { flexDirection: 'row', gap: 12, marginTop: 12 },
  acceptBtn: { flex: 1, backgroundColor: '#2563EB', paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  acceptText: { fontWeight: '800', color: '#fff' },
  declineBtn: { flex: 1, backgroundColor: '#F3F4F6', paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  declineText: { fontWeight: '800', color: '#6B7280' }
});
