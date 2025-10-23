import { supabase } from '@/lib/supabase';

export type Post = {
  id: string;
  authorId: string;
  authorName: string;
  authorBelt: string;
  content: string;
  likesCount: number;
  likedByUser: boolean;
  commentsCount: number;
  createdAt: string;
};

export type Comment = {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
};

export type Challenge = {
  id: string;
  challengerId: string;
  challengerName: string;
  challengerBelt: string;
  challengerGym: string;
  targetId: string;
  targetName: string;
  message?: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
  respondedAt?: string;
};

// ====================================
// POSTS FUNCTIONS
// ====================================

export async function createPost(content: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('posts')
    .insert({
      author_id: user.id,
      content: content
    });

  if (error) throw error;
}

export async function getPosts(): Promise<Post[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  // Get posts with author info
  const { data: posts, error } = await supabase
    .from('posts')
    .select(`
      *,
      profiles!posts_author_id_fkey (name, belt)
    `)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !posts) return [];

  // Get user's likes
  const { data: userLikes } = await supabase
    .from('post_likes')
    .select('post_id')
    .eq('user_id', user.id);

  const likedPostIds = new Set(userLikes?.map(l => l.post_id) || []);

  // Get comment counts
  const { data: commentCounts } = await supabase
    .from('post_comments')
    .select('post_id');

  const commentCountMap = new Map<string, number>();
  commentCounts?.forEach(c => {
    commentCountMap.set(c.post_id, (commentCountMap.get(c.post_id) || 0) + 1);
  });

  return posts.map((p: any) => ({
    id: p.id,
    authorId: p.author_id,
    authorName: p.profiles?.name || 'Unknown',
    authorBelt: p.profiles?.belt || 'White Belt',
    content: p.content,
    likesCount: p.likes_count || 0,
    likedByUser: likedPostIds.has(p.id),
    commentsCount: commentCountMap.get(p.id) || 0,
    createdAt: p.created_at
  }));
}

export async function toggleLike(postId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // Check if already liked
  const { data: existingLike } = await supabase
    .from('post_likes')
    .select('id')
    .eq('post_id', postId)
    .eq('user_id', user.id)
    .maybeSingle();

  if (existingLike) {
    // Unlike
    await supabase
      .from('post_likes')
      .delete()
      .eq('id', existingLike.id);
  } else {
    // Like
    await supabase
      .from('post_likes')
      .insert({
        post_id: postId,
        user_id: user.id
      });
  }
}

export async function getComments(postId: string): Promise<Comment[]> {
  const { data, error } = await supabase
    .from('post_comments')
    .select(`
      *,
      profiles!post_comments_author_id_fkey (name)
    `)
    .eq('post_id', postId)
    .order('created_at', { ascending: true });

  if (error || !data) return [];

  return data.map((c: any) => ({
    id: c.id,
    postId: c.post_id,
    authorId: c.author_id,
    authorName: c.profiles?.name || 'Unknown',
    content: c.content,
    createdAt: c.created_at
  }));
}

export async function addComment(postId: string, content: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('post_comments')
    .insert({
      post_id: postId,
      author_id: user.id,
      content: content
    });

  if (error) throw error;
}

// ====================================
// CHALLENGES FUNCTIONS
// ====================================

export async function createChallenge(targetId: string, message?: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('challenges')
    .insert({
      challenger_id: user.id,
      target_id: targetId,
      message: message || null,
      status: 'pending'
    });

  if (error) throw error;
}

export async function getChallenges(): Promise<Challenge[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('challenges')
    .select(`
      *,
      challenger:profiles!challenges_challenger_id_fkey (name, belt, gym),
      target:profiles!challenges_target_id_fkey (name, belt, gym)
    `)
    .or(`challenger_id.eq.${user.id},target_id.eq.${user.id}`)
    .order('created_at', { ascending: false });

  if (error || !data) return [];

  return data.map((c: any) => ({
    id: c.id,
    challengerId: c.challenger_id,
    challengerName: c.challenger?.name || 'Unknown',
    challengerBelt: c.challenger?.belt || 'White Belt',
    challengerGym: c.challenger?.gym || 'Unknown Gym',
    targetId: c.target_id,
    targetName: c.target?.name || 'Unknown',
    message: c.message,
    status: c.status,
    createdAt: c.created_at,
    respondedAt: c.responded_at
  }));
}

export async function respondToChallenge(challengeId: string, accept: boolean): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('challenges')
    .update({
      status: accept ? 'accepted' : 'declined',
      responded_at: new Date().toISOString()
    })
    .eq('id', challengeId)
    .eq('target_id', user.id); // Ensure only target can respond

  if (error) throw error;
}

// ====================================
// REALTIME SUBSCRIPTIONS
// ====================================

export async function subscribeToNewPosts(callback: (post: Post) => void) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const channel = supabase
    .channel('new-posts')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'posts'
      },
      async (payload) => {
        // Fetch author info
        const { data: profile } = await supabase
          .from('profiles')
          .select('name, belt')
          .eq('id', payload.new.author_id)
          .single();

        callback({
          id: payload.new.id,
          authorId: payload.new.author_id,
          authorName: profile?.name || 'Unknown',
          authorBelt: profile?.belt || 'White Belt',
          content: payload.new.content,
          likesCount: 0,
          likedByUser: false,
          commentsCount: 0,
          createdAt: payload.new.created_at
        });
      }
    )
    .subscribe();

  return channel;
}

export async function subscribeToNewChallenges(callback: (challenge: Challenge) => void) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const channel = supabase
    .channel('new-challenges')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'challenges',
        filter: `target_id=eq.${user.id}`
      },
      async (payload) => {
        // Fetch challenger info
        const { data: profile } = await supabase
          .from('profiles')
          .select('name, belt, gym')
          .eq('id', payload.new.challenger_id)
          .single();

        callback({
          id: payload.new.id,
          challengerId: payload.new.challenger_id,
          challengerName: profile?.name || 'Unknown',
          challengerBelt: profile?.belt || 'White Belt',
          challengerGym: profile?.gym || 'Unknown Gym',
          targetId: payload.new.target_id,
          targetName: 'You',
          message: payload.new.message,
          status: payload.new.status,
          createdAt: payload.new.created_at,
          respondedAt: payload.new.responded_at
        });
      }
    )
    .subscribe();

  return channel;
}

// ====================================
// MESSAGE NOTIFICATIONS
// ====================================

export async function getUnreadMessageCount(): Promise<number> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 0;

  const { count, error } = await supabase
    .from('messages')
    .select('*', { count: 'exact', head: true })
    .eq('recipient_id', user.id)
    .eq('is_read', false);

  if (error) return 0;
  return count || 0;
}

export async function getUnreadChallengeCount(): Promise<number> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 0;

  const { count, error } = await supabase
    .from('challenges')
    .select('*', { count: 'exact', head: true })
    .eq('target_id', user.id)
    .eq('status', 'pending');

  if (error) return 0;
  return count || 0;
}
