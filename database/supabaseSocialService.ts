import { supabase } from '@/lib/supabase';

export type SupabaseUserProfile = {
  id: string; // UUID from auth.users
  name: string;
  belt: string;
  gym: string; // Deprecated - kept for backward compatibility, use gymId instead
  gymId?: string | null; // UUID foreign key to gyms table (optional during migration)
  location: string;
  joinedDate: string;
  isPublic: boolean;
  profilePicture?: string;
  accountType: 'grappler' | 'gym';
};

export type Message = {
  id: string;
  senderId: string;
  recipientId: string;
  messageText: string;
  isRead: boolean;
  createdAt: string;
};

export type Conversation = {
  userId: string;
  userName: string;
  userBelt: string;
  userGym: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
};

// ====================================
// USER PROFILE FUNCTIONS
// ====================================

export async function createOrUpdateProfile(profile: Omit<SupabaseUserProfile, 'id'>): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('profiles')
    .upsert({
      id: user.id,
      name: profile.name,
      belt: profile.belt,
      gym: profile.gym,
      gym_id: profile.gymId || null, // CRITICAL: Save gym UUID for gym owners
      location: profile.location,
      joined_date: profile.joinedDate,
      is_public: profile.isPublic,
      profile_picture: profile.profilePicture || null,
      account_type: profile.accountType,
      updated_at: new Date().toISOString()
    });

  if (error) throw error;
}

export async function getProfile(userId?: string): Promise<SupabaseUserProfile | null> {
  const targetUserId = userId || (await supabase.auth.getUser()).data.user?.id;
  if (!targetUserId) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', targetUserId)
    .single();

  if (error) return null;

  return {
    id: data.id,
    name: data.name,
    belt: data.belt,
    gym: data.gym,
    gymId: data.gym_id || null,
    location: data.location,
    joinedDate: data.joined_date,
    isPublic: data.is_public,
    profilePicture: data.profile_picture,
    accountType: data.account_type
  };
}

export async function searchUsers(query: string): Promise<SupabaseUserProfile[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('is_public', true)
    .neq('id', user.id) // Exclude self
    .or(`name.ilike.%${query}%,gym.ilike.%${query}%,location.ilike.%${query}%`)
    .limit(20);

  if (error || !data) return [];

  return data.map(u => ({
    id: u.id,
    name: u.name,
    belt: u.belt,
    gym: u.gym,
    location: u.location,
    joinedDate: u.joined_date,
    isPublic: u.is_public,
    profilePicture: u.profile_picture,
    accountType: u.account_type
  }));
}

export async function getAllPublicUsers(): Promise<SupabaseUserProfile[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('is_public', true)
    .neq('id', user.id)
    .order('name');

  if (error || !data) return [];

  return data.map(u => ({
    id: u.id,
    name: u.name,
    belt: u.belt,
    gym: u.gym,
    location: u.location,
    joinedDate: u.joined_date,
    isPublic: u.is_public,
    profilePicture: u.profile_picture,
    accountType: u.account_type
  }));
}

// ====================================
// FOLLOW SYSTEM FUNCTIONS
// ====================================

export async function followUser(followingId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('follows')
    .insert({
      follower_id: user.id,
      following_id: followingId
    });

  if (error && !error.message.includes('duplicate')) throw error;
}

export async function unfollowUser(followingId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('follows')
    .delete()
    .eq('follower_id', user.id)
    .eq('following_id', followingId);

  if (error) throw error;
}

export async function isFollowing(followingId: string): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data, error } = await supabase
    .from('follows')
    .select('id')
    .eq('follower_id', user.id)
    .eq('following_id', followingId)
    .maybeSingle();

  return !error && !!data;
}

export async function areFriends(userId: string): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  // Check both directions
  const following = await isFollowing(userId);
  
  const { data } = await supabase
    .from('follows')
    .select('id')
    .eq('follower_id', userId)
    .eq('following_id', user.id)
    .maybeSingle();

  return following && !!data;
}

export async function getSocialStats(userId?: string): Promise<{ followersCount: number; followingCount: number; friendsCount: number }> {
  const targetUserId = userId || (await supabase.auth.getUser()).data.user?.id;
  if (!targetUserId) return { followersCount: 0, followingCount: 0, friendsCount: 0 };

  const { data, error } = await supabase.rpc('get_social_stats', { user_uuid: targetUserId });

  if (error || !data || data.length === 0) {
    return { followersCount: 0, followingCount: 0, friendsCount: 0 };
  }

  return {
    followersCount: Number(data[0].followers_count) || 0,
    followingCount: Number(data[0].following_count) || 0,
    friendsCount: Number(data[0].friends_count) || 0
  };
}

export async function getFollowers(userId?: string): Promise<SupabaseUserProfile[]> {
  const targetUserId = userId || (await supabase.auth.getUser()).data.user?.id;
  if (!targetUserId) return [];

  const { data, error } = await supabase
    .from('follows')
    .select(`
      follower_id,
      profiles!follows_follower_id_fkey (*)
    `)
    .eq('following_id', targetUserId);

  if (error || !data) return [];

  return data.map((f: any) => ({
    id: f.profiles.id,
    name: f.profiles.name,
    belt: f.profiles.belt,
    gym: f.profiles.gym,
    location: f.profiles.location,
    joinedDate: f.profiles.joined_date,
    isPublic: f.profiles.is_public,
    profilePicture: f.profiles.profile_picture,
    accountType: f.profiles.account_type
  }));
}

export async function getFollowing(userId?: string): Promise<SupabaseUserProfile[]> {
  const targetUserId = userId || (await supabase.auth.getUser()).data.user?.id;
  if (!targetUserId) return [];

  const { data, error } = await supabase
    .from('follows')
    .select(`
      following_id,
      profiles!follows_following_id_fkey (*)
    `)
    .eq('follower_id', targetUserId);

  if (error || !data) return [];

  return data.map((f: any) => ({
    id: f.profiles.id,
    name: f.profiles.name,
    belt: f.profiles.belt,
    gym: f.profiles.gym,
    location: f.profiles.location,
    joinedDate: f.profiles.joined_date,
    isPublic: f.profiles.is_public,
    profilePicture: f.profiles.profile_picture,
    accountType: f.profiles.account_type
  }));
}

// ====================================
// MESSAGING FUNCTIONS
// ====================================

export async function sendMessage(recipientId: string, messageText: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('messages')
    .insert({
      sender_id: user.id,
      recipient_id: recipientId,
      message_text: messageText
    });

  if (error) throw error;
}

export async function getMessages(otherUserId: string): Promise<Message[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(`and(sender_id.eq.${user.id},recipient_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},recipient_id.eq.${user.id})`)
    .order('created_at', { ascending: true });

  if (error || !data) return [];

  return data.map(m => ({
    id: m.id,
    senderId: m.sender_id,
    recipientId: m.recipient_id,
    messageText: m.message_text,
    isRead: m.is_read,
    createdAt: m.created_at
  }));
}

export async function markMessagesAsRead(senderId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from('messages')
    .update({ is_read: true })
    .eq('sender_id', senderId)
    .eq('recipient_id', user.id)
    .eq('is_read', false);
}

export async function getConversations(): Promise<Conversation[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  // Get all messages involving the user
  const { data: messages, error } = await supabase
    .from('messages')
    .select(`
      *,
      sender:profiles!messages_sender_id_fkey (*),
      recipient:profiles!messages_recipient_id_fkey (*)
    `)
    .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
    .order('created_at', { ascending: false });

  if (error || !messages) return [];

  // Group by conversation partner
  const conversationMap = new Map<string, any>();

  for (const msg of messages) {
    const isFromMe = msg.sender_id === user.id;
    const partnerId = isFromMe ? msg.recipient_id : msg.sender_id;
    const partner = isFromMe ? msg.recipient : msg.sender;

    if (!conversationMap.has(partnerId)) {
      // Count unread messages from this partner
      const unreadCount = messages.filter(
        m => m.sender_id === partnerId && m.recipient_id === user.id && !m.is_read
      ).length;

      conversationMap.set(partnerId, {
        userId: partnerId,
        userName: partner.name,
        userBelt: partner.belt,
        userGym: partner.gym,
        lastMessage: msg.message_text,
        lastMessageAt: msg.created_at,
        unreadCount
      });
    }
  }

  return Array.from(conversationMap.values());
}

export async function subscribeToMessages(otherUserId: string, callback: (message: Message) => void) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const channel = supabase
    .channel(`messages:${user.id}:${otherUserId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `sender_id=eq.${otherUserId}`
      },
      (payload) => {
        callback({
          id: payload.new.id,
          senderId: payload.new.sender_id,
          recipientId: payload.new.recipient_id,
          messageText: payload.new.message_text,
          isRead: payload.new.is_read,
          createdAt: payload.new.created_at
        });
      }
    )
    .subscribe();

  return channel;
}
