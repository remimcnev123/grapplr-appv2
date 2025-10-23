-- =====================================================
-- SUPABASE STORAGE SETUP FOR CROSS-DEVICE SYNC
-- Run this in Supabase SQL Editor
-- =====================================================

-- 1. CREATE STORAGE BUCKETS
-- =====================================================

-- Profile Pictures Bucket (public read)
INSERT INTO storage.buckets (id, name, public)
VALUES ('profile-pictures', 'profile-pictures', true)
ON CONFLICT (id) DO NOTHING;

-- Training Analysis Media Bucket (private)
INSERT INTO storage.buckets (id, name, public)
VALUES ('training-media', 'training-media', false)
ON CONFLICT (id) DO NOTHING;

-- Event Images Bucket (public read)
INSERT INTO storage.buckets (id, name, public)
VALUES ('event-images', 'event-images', true)
ON CONFLICT (id) DO NOTHING;


-- 2. STORAGE POLICIES - Profile Pictures
-- =====================================================

-- Allow anyone to view profile pictures (public bucket)
CREATE POLICY "Public read access for profile pictures"
ON storage.objects FOR SELECT
USING (bucket_id = 'profile-pictures');

-- Allow authenticated users to upload their own profile pictures
CREATE POLICY "Users can upload own profile picture"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'profile-pictures' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to update their own profile pictures
CREATE POLICY "Users can update own profile picture"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'profile-pictures'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to delete their own profile pictures
CREATE POLICY "Users can delete own profile picture"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'profile-pictures'
  AND auth.uid()::text = (storage.foldername(name))[1]
);


-- 3. STORAGE POLICIES - Training Media
-- =====================================================

-- Allow users to view their own training media
CREATE POLICY "Users can view own training media"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'training-media'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to upload their own training media
CREATE POLICY "Users can upload own training media"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'training-media'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to delete their own training media
CREATE POLICY "Users can delete own training media"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'training-media'
  AND auth.uid()::text = (storage.foldername(name))[1]
);


-- 4. STORAGE POLICIES - Event Images
-- =====================================================

-- Allow anyone to view event images
CREATE POLICY "Public read access for event images"
ON storage.objects FOR SELECT
USING (bucket_id = 'event-images');

-- Allow gym accounts to upload event images
CREATE POLICY "Gym accounts can upload event images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'event-images'
  AND EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
    AND account_type = 'gym'
  )
);

-- Allow gym accounts to delete event images
CREATE POLICY "Gym accounts can delete event images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'event-images'
  AND EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
    AND account_type = 'gym'
  )
);


-- =====================================================
-- TABLES FOR CROSS-DEVICE DATA SYNC
-- =====================================================

-- 5. TRAINING SESSIONS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS public.training_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date_iso TEXT NOT NULL,
  date_display TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  gym TEXT NOT NULL,
  session_type TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.training_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sessions" ON public.training_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own sessions" ON public.training_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions" ON public.training_sessions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own sessions" ON public.training_sessions
  FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON public.training_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_date ON public.training_sessions(date_iso DESC);


-- 6. SESSION FOCUS AREAS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS public.session_focus_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.training_sessions(id) ON DELETE CASCADE,
  focus_area TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(session_id, focus_area)
);

ALTER TABLE public.session_focus_areas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own session focus areas" ON public.session_focus_areas
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.training_sessions
      WHERE id = session_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create own session focus areas" ON public.session_focus_areas
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.training_sessions
      WHERE id = session_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own session focus areas" ON public.session_focus_areas
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.training_sessions
      WHERE id = session_id AND user_id = auth.uid()
    )
  );

CREATE INDEX IF NOT EXISTS idx_focus_areas_session ON public.session_focus_areas(session_id);


-- 7. ROLLS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS public.rolls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.training_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  opponent_name TEXT NOT NULL,
  opponent_belt TEXT NOT NULL,
  result TEXT NOT NULL,
  submissions_by_me TEXT,
  submissions_on_me TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.rolls ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own rolls" ON public.rolls
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own rolls" ON public.rolls
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own rolls" ON public.rolls
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own rolls" ON public.rolls
  FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_rolls_user ON public.rolls(user_id);
CREATE INDEX IF NOT EXISTS idx_rolls_session ON public.rolls(session_id);


-- 8. TRAINING ANALYSES TABLE (for AI analysis results)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.training_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.training_sessions(id) ON DELETE SET NULL,
  video_url TEXT, -- URL to video in storage
  analysis_type TEXT NOT NULL, -- 'technique', 'position', 'full_roll', etc.
  analysis_data JSONB NOT NULL, -- Store AI analysis results
  strengths TEXT[],
  weaknesses TEXT[],
  recommendations TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.training_analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own analyses" ON public.training_analyses
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own analyses" ON public.training_analyses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own analyses" ON public.training_analyses
  FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_analyses_user ON public.training_analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_analyses_session ON public.training_analyses(session_id);
CREATE INDEX IF NOT EXISTS idx_analyses_created ON public.training_analyses(created_at DESC);


-- 9. USER BADGES TABLE (synced across devices)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge_id TEXT NOT NULL,
  badge_name TEXT NOT NULL,
  badge_description TEXT,
  badge_icon TEXT,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, badge_id)
);

ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own badges" ON public.user_badges
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can create badges" ON public.user_badges
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_badges_user ON public.user_badges(user_id);
CREATE INDEX IF NOT EXISTS idx_badges_earned ON public.user_badges(earned_at DESC);


-- 10. USER PREFERENCES TABLE (app settings sync)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  theme TEXT DEFAULT 'dark',
  notifications_enabled BOOLEAN DEFAULT true,
  training_reminders BOOLEAN DEFAULT true,
  challenge_notifications BOOLEAN DEFAULT true,
  message_notifications BOOLEAN DEFAULT true,
  privacy_settings JSONB DEFAULT '{"profile": "public", "sessions": "friends", "stats": "public"}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own preferences" ON public.user_preferences
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences" ON public.user_preferences
  FOR ALL USING (auth.uid() = user_id);


-- 11. ENABLE REALTIME FOR CROSS-DEVICE SYNC
-- =====================================================

ALTER PUBLICATION supabase_realtime ADD TABLE public.training_sessions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.session_focus_areas;
ALTER PUBLICATION supabase_realtime ADD TABLE public.rolls;
ALTER PUBLICATION supabase_realtime ADD TABLE public.training_analyses;
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_badges;
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_preferences;


-- 12. FUNCTIONS FOR AUTO-UPDATE TIMESTAMPS
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to relevant tables
CREATE TRIGGER update_training_sessions_updated_at
  BEFORE UPDATE ON public.training_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- =====================================================
-- SUMMARY
-- =====================================================
-- 
-- STORAGE BUCKETS CREATED:
-- 1. profile-pictures (public) - User profile images
-- 2. training-media (private) - Training videos/images
-- 3. event-images (public) - Gym event promotional images
--
-- TABLES CREATED FOR CROSS-DEVICE SYNC:
-- 1. training_sessions - All training session data
-- 2. session_focus_areas - Focus areas per session
-- 3. rolls - Individual roll data
-- 4. training_analyses - AI analysis results
-- 5. user_badges - Achievement badges
-- 6. user_preferences - App settings and preferences
--
-- ALL TABLES HAVE:
-- - Row Level Security (RLS) enabled
-- - Proper policies for user data isolation
-- - Realtime subscriptions enabled
-- - Indexes for performance
--
-- =====================================================
