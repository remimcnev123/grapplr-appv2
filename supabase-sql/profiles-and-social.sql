-- Supabase Schema for Cross-Device Sync
-- Run this in your Supabase SQL editor to enable cross-device functionality

-- ====================================================================
-- 1. PROFILES TABLE (User Profiles)
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  belt TEXT NOT NULL DEFAULT 'White Belt',
  gym TEXT NOT NULL,
  location TEXT NOT NULL,
  joined_date TEXT NOT NULL,
  is_public BOOLEAN DEFAULT true,
  profile_picture TEXT,
  account_type TEXT DEFAULT 'grappler' CHECK (account_type IN ('grappler', 'gym')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles Policies: Users can read public profiles, update own profile
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (is_public = true OR auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Index for search performance
CREATE INDEX IF NOT EXISTS idx_profiles_gym ON public.profiles(gym);
CREATE INDEX IF NOT EXISTS idx_profiles_location ON public.profiles(location);
CREATE INDEX IF NOT EXISTS idx_profiles_name ON public.profiles(name);

-- ====================================
-- 2. FOLLOWS TABLE (Follow System)
-- ====================================
CREATE TABLE IF NOT EXISTS public.follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(follower_id, following_id),
  CHECK (follower_id != following_id)
);

-- Enable Row Level Security
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;

-- Follows Policies
CREATE POLICY "Users can view follows"
  ON public.follows FOR SELECT
  USING (true);

CREATE POLICY "Users can follow others"
  ON public.follows FOR INSERT
  WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can unfollow"
  ON public.follows FOR DELETE
  USING (auth.uid() = follower_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_follows_follower ON public.follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON public.follows(following_id);

-- ====================================
-- 3. MESSAGES TABLE (Real-Time Chat)
-- ====================================
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message_text TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Messages Policies: Users can only see their own conversations
CREATE POLICY "Users can view their messages"
  ON public.messages FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = recipient_id);

CREATE POLICY "Users can send messages"
  ON public.messages FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can mark messages as read"
  ON public.messages FOR UPDATE
  USING (auth.uid() = recipient_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_messages_sender ON public.messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_recipient ON public.messages(recipient_id);
CREATE INDEX IF NOT EXISTS idx_messages_created ON public.messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON public.messages(sender_id, recipient_id, created_at DESC);

-- ====================================
-- 4. CONVERSATIONS VIEW (Latest Message Per Conversation)
-- ====================================
CREATE OR REPLACE VIEW public.conversations AS
SELECT DISTINCT ON (conversation_id)
  CASE 
    WHEN sender_id < recipient_id THEN sender_id
    ELSE recipient_id
  END as user1_id,
  CASE 
    WHEN sender_id < recipient_id THEN recipient_id
    ELSE sender_id
  END as user2_id,
  CASE 
    WHEN sender_id < recipient_id THEN sender_id || recipient_id
    ELSE recipient_id || sender_id
  END as conversation_id,
  sender_id,
  recipient_id,
  message_text as last_message,
  is_read,
  created_at as last_message_at
FROM public.messages
ORDER BY conversation_id, created_at DESC;

-- ====================================
-- 5. BADGES TABLE (User Achievements)
-- ====================================
CREATE TABLE IF NOT EXISTS public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge_id TEXT NOT NULL,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, badge_id)
);

-- Enable Row Level Security
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

-- Badges Policies
CREATE POLICY "Users can view all badges"
  ON public.user_badges FOR SELECT
  USING (true);

CREATE POLICY "Users can earn badges"
  ON public.user_badges FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Index
CREATE INDEX IF NOT EXISTS idx_badges_user ON public.user_badges(user_id);

-- ====================================
-- 6. REALTIME SUBSCRIPTIONS
-- ====================================
-- Enable realtime for messages (for live chat)
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- ====================================
-- 7. FUNCTIONS & TRIGGERS
-- ====================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for profiles updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to get social stats
CREATE OR REPLACE FUNCTION get_social_stats(user_uuid UUID)
RETURNS TABLE (
  followers_count BIGINT,
  following_count BIGINT,
  friends_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    (SELECT COUNT(*) FROM public.follows WHERE following_id = user_uuid) as followers_count,
    (SELECT COUNT(*) FROM public.follows WHERE follower_id = user_uuid) as following_count,
    (SELECT COUNT(*) FROM public.follows f1 
     INNER JOIN public.follows f2 ON f1.follower_id = f2.following_id 
     WHERE f1.follower_id = user_uuid AND f1.following_id = f2.follower_id) as friends_count;
END;
$$ LANGUAGE plpgsql;

-- Function to check if users are friends (mutual follow)
CREATE OR REPLACE FUNCTION are_friends(user1_uuid UUID, user2_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.follows 
    WHERE follower_id = user1_uuid AND following_id = user2_uuid
  ) AND EXISTS (
    SELECT 1 FROM public.follows 
    WHERE follower_id = user2_uuid AND following_id = user1_uuid
  );
END;
$$ LANGUAGE plpgsql;

-- Function to get unread message count
CREATE OR REPLACE FUNCTION get_unread_count(user_uuid UUID)
RETURNS BIGINT AS $$
BEGIN
  RETURN (
    SELECT COUNT(*) 
    FROM public.messages 
    WHERE recipient_id = user_uuid AND is_read = false
  );
END;
$$ LANGUAGE plpgsql;

-- ====================================
-- 8. INITIAL DATA MIGRATION
-- ====================================

-- This comment explains how to migrate existing local data:
-- After running this schema, update your app to:
-- 1. On login/signup, sync local profile to Supabase
-- 2. Periodically sync follows to Supabase
-- 3. Use Supabase for all new social interactions
-- 4. Keep training sessions in local SQLite (device-specific)

COMMENT ON TABLE public.profiles IS 'User profiles - synced across devices';
COMMENT ON TABLE public.follows IS 'Follow relationships - synced across devices';
COMMENT ON TABLE public.messages IS 'Real-time messages - synced across devices';
COMMENT ON TABLE public.user_badges IS 'User achievements - synced across devices';
