-- =====================================================
-- GYMS TABLE & PROPER FOREIGN KEY RELATIONSHIPS
-- =====================================================
-- This script creates a gyms table and updates existing tables
-- to use gym_id foreign keys instead of gym name strings
-- =====================================================

-- 1. CREATE GYMS TABLE
CREATE TABLE IF NOT EXISTS public.gyms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  type TEXT NOT NULL, -- 'BJJ', 'BJJ/MMA', etc.
  is_active BOOLEAN DEFAULT true,
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- Link to gym owner
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.gyms ENABLE ROW LEVEL SECURITY;

-- Policies: Everyone can read gyms, only owners can update their gym
CREATE POLICY "Gyms are viewable by everyone"
  ON public.gyms FOR SELECT
  USING (true);

CREATE POLICY "Gym owners can update their gym"
  ON public.gyms FOR UPDATE
  USING (auth.uid() = owner_id);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_gyms_name ON public.gyms(name);
CREATE INDEX IF NOT EXISTS idx_gyms_city ON public.gyms(city);
CREATE INDEX IF NOT EXISTS idx_gyms_owner ON public.gyms(owner_id);

-- =====================================================
-- 2. UPDATE PROFILES TABLE TO USE GYM_ID
-- =====================================================

-- Add gym_id column (nullable initially for migration)
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS gym_id UUID REFERENCES public.gyms(id) ON DELETE SET NULL;

-- Create index
CREATE INDEX IF NOT EXISTS idx_profiles_gym_id ON public.profiles(gym_id);

-- Keep gym column temporarily for backward compatibility during migration
-- After migration, we can drop it or keep it as display name cache

-- =====================================================
-- 3. UPDATE TRAINING_SESSIONS TABLE TO USE GYM_ID
-- =====================================================

-- Add gym_id column
ALTER TABLE public.training_sessions
ADD COLUMN IF NOT EXISTS gym_id UUID REFERENCES public.gyms(id) ON DELETE SET NULL;

-- Create index
CREATE INDEX IF NOT EXISTS idx_training_sessions_gym_id ON public.training_sessions(gym_id);

-- Keep gym column temporarily for backward compatibility

-- =====================================================
-- 4. INSERT SEED DATA FROM EXISTING GYMS LIST
-- =====================================================
-- This inserts all gyms from your data/gyms.ts file
-- Run this ONCE after creating the table

INSERT INTO public.gyms (name, address, city, type, is_active) VALUES
  ('Gracie Barra', '1234 Main Street, London', 'London', 'BJJ', true),
  ('Roger Gracie Academy', 'Roger Gracie Way, London', 'London', 'BJJ', true),
  ('Carlson Gracie London', '89 Richford Street, Hammersmith, London, W6 7HJ', 'London', 'BJJ', true),
  ('Arte Suave BJJ', '123 Arte Street, London', 'London', 'BJJ', true),
  ('Checkmat HQ', 'Checkmat Way, London', 'London', 'BJJ', true),
  ('Alliance BJJ', 'Alliance Road, Manchester', 'Manchester', 'BJJ', true),
  ('Gracie Barra Birmingham', 'GB Street, Birmingham', 'Birmingham', 'BJJ', true),
  ('Fightzone London', '16-22 Pritchard''s Road, London E2 9AP', 'London', 'BJJ/MMA', true),
  ('SBG Ireland', 'Dublin Road', 'Dublin', 'BJJ/MMA', true),
  ('10th Planet London', '10th Planet Way, London', 'London', 'No-Gi BJJ', true),
  ('Stealth BJJ', 'Stealth Lane, Southampton', 'Southampton', 'BJJ', true),
  ('Exile Gym', 'Sainsbury''s, Red Car St, Shirley, Southampton SO15 5LL', 'Southampton', 'BJJ', true),
  ('London Grapple', 'Unit 17 Ffinch Street, Deptford, London SE8 5QA', 'London', 'BJJ', true),
  ('Cantagalo Jiu Jitsu London', 'Charing Cross Sports Club, Aspenlea Road, Hammersmith, London W6 8LJ', 'London', 'BJJ', true),
  ('Apex Jiu Jitsu', 'Ground Floor, 1,3 & 5 Morris Place, Clifton Terrace, Finsbury Park, London N4 3JG', 'London', 'BJJ', true),
  ('BJJ House Academy', '152 Willesden Lane, London NW6 7TH', 'London', 'BJJ', true),
  ('Valour Jiu Jitsu', '4 Fulham High Street, London SW6 3LQ', 'London', 'BJJ', true),
  ('Wimbledon Brazilian Jiu Jitsu', '40 Broadway Court, Wimbledon, London SW19 1RG', 'London', 'BJJ', true),
  ('Pro Jiu Jitsu (Birmingham)', '91A Bracebridge Street, Birmingham, West Midlands, B6 4PJ', 'Birmingham', 'BJJ', true),
  ('Oldskool Jiu Jitsu', 'Anchor Gym, 294-310 High Street, West Bromwich, B70 8EN', 'West Bromwich', 'BJJ', true),
  ('SBG Manchester', '12 Sheffield Street, Manchester, M1 2ND', 'Manchester', 'BJJ/MMA', true),
  ('Combat Academy UK (Bracknell)', '12 York Road, Bracknell, UK', 'Bracknell', 'BJJ', true),
  ('Jiujitsu Gateshead', 'Team Valley, Gateshead, NE England', 'Gateshead', 'BJJ', true),
  ('Gracie Barra Doncaster', 'Doncaster, South Yorkshire', 'Doncaster', 'BJJ', true),
  ('Fulinkazan BJJ', 'Floor 4, 114 Sunbridge Road, Bradford, BD1 2NE', 'Bradford', 'BJJ', true),
  ('Wandsworth BJJ', 'Wandle Recreational Centre, London SW18 4DN', 'London', 'BJJ', true),
  ('Mill Hill BJJ', '270 Watford Way, London, NW4 4UJ', 'London', 'BJJ', true),
  ('Wave Brazilian Jiu Jitsu', 'The Artworks UK, Elephant Road, Elephant & Castle, London SE17 1AY', 'London', 'BJJ', true),
  ('BJJ Lifestyle Team', 'Kingston & District Sea Cadets Centre, Thames Side, Kingston upon Thames KT1 1PX', 'Kingston upon Thames', 'BJJ', true),
  ('Arlans Siquiera BJJ', '35 Harbet Road, Unit C36, 1st Floor, London N18 3HT', 'London', 'BJJ', true),
  ('Gracie Barra Bromley', '21a East Street, Bromley, BR1 1QE', 'Bromley', 'BJJ', true),
  ('Carlson Gracie Farnborough', '1 Princes Mead, Farnborough, GU14 6YA', 'Farnborough', 'BJJ', true),
  ('Havering Jiu Jitsu Academy', '42 Ardleigh Green Rd, Hornchurch, RM11 2LG', 'Hornchurch', 'BJJ', true),
  ('Gracie Barra Bolton', 'Unit 12, St Edmunds St, Bolton, BL1 2AY', 'Bolton', 'BJJ', true),
  ('Game Fight BJJ UK', '25 Cross Stamford Street, Leeds, LS7 1BA', 'Leeds', 'BJJ', true),
  ('Academia BJJ Lifestyle UK', 'Arch 3 Bennett St, Manchester', 'Manchester', 'BJJ', true),
  ('Gracie Barra Oval', '66-68 Bolton Crescent, London, SE5 0SE', 'London', 'BJJ', true),
  ('Gracie Barra Leamington Spa', 'Leamington Spa, England', 'Leamington Spa', 'BJJ', true),
  ('Gracie Barra Melksham', 'Unit 1 Enterprise Centre, Bowerhill Business Park, Melksham, SN12 6SP', 'Melksham', 'BJJ', true),
  ('Gracie Barra Upminster', 'Ardleigh House Community Association, 42 Ardleigh Green Rd, Hornchurch, RM11 2LG', 'Hornchurch', 'BJJ', true),
  ('Andy Roberts BJJ', '5a Queens Road, North Camp, Farnborough, GU14 6DJ', 'Farnborough', 'BJJ', true),
  ('Gracie Barra Bath', '49-51 Upper Bloomfield Rd, Bath, BA2 2RY', 'Bath', 'BJJ', true),
  ('Checkmat Surrey', 'Floor 3, 33-35 Bell St, Reigate, RH2 7AD', 'Reigate', 'BJJ', true),
  ('Gracie Barra Hastings', '37 Earl St, Hastings, TN34 1SG', 'Hastings', 'BJJ', true),
  ('Gracie Barra Newark', 'Newark, UK', 'Newark', 'BJJ', true),
  ('Gracie Barra Horwich', '174 Chorley New Rd, Horwich, Bolton, BL6 5QW', 'Horwich', 'BJJ', true),
  ('Checkmat Wimbledon', 'Holistic Fitness Studios, 40 Broadway Court, Wimbledon, SW19 1RG', 'London', 'BJJ', true),
  ('Jiu Jitsu Brotherhood London', 'Queen Elizabeth Rd, Kingston upon Thames, KT2 6RL', 'Kingston upon Thames', 'BJJ', true),
  ('Predators MMA & BJJ Academy', '1st Floor, 15 Chatley Street (entrance Whitfield St), Manchester M3 1HU', 'Manchester', 'BJJ/MMA', true),
  ('Basingstoke School of Martial Arts', 'Moniton Estate, Moniton Trading Estate, West Ham Lane, Basingstoke RG22 5EE', 'Basingstoke', 'BJJ', true),
  ('Kamon BJJ', 'Priory School Lower Gym, Fawcett Road, Southsea PO4 0DL', 'Southsea', 'BJJ', true),
  ('The Martial Arts School', 'Rushey Way, Reading, England', 'Reading', 'BJJ', true),
  ('The Jiu Jitsu Sanctuary', 'London, England', 'London', 'BJJ', true),
  ('London Fight Factory', '19 Ebenezer Street, London N1 7LU', 'London', 'BJJ/MMA', true),
  ('Diesel Gym HQ', '1012 Dockside Road, London E16 2QT', 'London', 'BJJ/MMA', true),
  ('AEON BJJ', 'Streatham Youth & Community Trust, Conyers Road, London SW16 6LS', 'London', 'BJJ', true)
ON CONFLICT (name) DO NOTHING;

-- =====================================================
-- 5. HELPER FUNCTIONS
-- =====================================================

-- Function to get gym_id from gym name (for migration)
CREATE OR REPLACE FUNCTION get_gym_id_by_name(gym_name TEXT)
RETURNS UUID AS $$
  SELECT id FROM public.gyms WHERE LOWER(name) = LOWER(gym_name) LIMIT 1;
$$ LANGUAGE SQL STABLE;

-- Function to claim a gym (link gym owner to gym)
CREATE OR REPLACE FUNCTION claim_gym(gym_uuid UUID, owner_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  -- Check if gym is already claimed
  IF EXISTS (SELECT 1 FROM public.gyms WHERE id = gym_uuid AND owner_id IS NOT NULL) THEN
    RETURN false; -- Gym already claimed
  END IF;
  
  -- Claim the gym
  UPDATE public.gyms
  SET owner_id = owner_uuid,
      updated_at = NOW()
  WHERE id = gym_uuid AND owner_id IS NULL;
  
  RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 6. MIGRATION SCRIPT (OPTIONAL - RUN SEPARATELY IF NEEDED)
-- =====================================================
-- This updates existing records to use gym_id based on gym name
-- Run this AFTER inserting gyms and only if you have existing data

/*
-- Update profiles to use gym_id
UPDATE public.profiles p
SET gym_id = (SELECT id FROM public.gyms WHERE LOWER(name) = LOWER(p.gym) LIMIT 1)
WHERE p.gym IS NOT NULL AND p.gym != '';

-- Update training_sessions to use gym_id
UPDATE public.training_sessions ts
SET gym_id = (SELECT id FROM public.gyms WHERE LOWER(name) = LOWER(ts.gym) LIMIT 1)
WHERE ts.gym IS NOT NULL AND ts.gym != '';
*/

-- =====================================================
-- SUMMARY
-- =====================================================
-- After running this script:
-- 1. ✅ gyms table created with all gym data
-- 2. ✅ profiles table has gym_id foreign key
-- 3. ✅ training_sessions table has gym_id foreign key
-- 4. ✅ Helper functions for gym claiming and lookups
-- 5. ✅ RLS policies for data security
--
-- Next steps in app code:
-- 1. Update gym owner signup to claim gym (set owner_id)
-- 2. Update session logging to use gym_id
-- 3. Update dashboard queries to use gym_id
-- 4. Add gym selection dropdown from Supabase gyms table
-- =====================================================
