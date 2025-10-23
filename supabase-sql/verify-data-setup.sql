-- ===============================================
-- VERIFY DATA SETUP FOR GYM DASHBOARD
-- Run these queries in Supabase SQL Editor
-- ===============================================

-- 1. Check all grapplers have gym_id
-- Expected: All rows should have gym_id (not NULL)
SELECT 
  id,
  email,
  name,
  gym,
  gym_id,
  CASE 
    WHEN gym_id IS NULL THEN '❌ MISSING'
    ELSE '✅ OK'
  END as status
FROM profiles
WHERE account_type = 'grappler'
ORDER BY created_at DESC;

-- 2. Check all gym owners have gym_id  
-- Expected: All rows should have gym_id (not NULL)
SELECT 
  id,
  email,
  name,
  gym,
  gym_id,
  CASE 
    WHEN gym_id IS NULL THEN '❌ MISSING'
    ELSE '✅ OK'
  END as status
FROM profiles
WHERE account_type = 'gym'
ORDER BY created_at DESC;

-- 3. Check all sessions have gym_id
-- Expected: All rows should have gym_id (not NULL)
SELECT 
  id,
  user_id,
  gym,
  gym_id,
  date_iso,
  duration_minutes,
  CASE 
    WHEN gym_id IS NULL THEN '❌ MISSING'
    ELSE '✅ OK'
  END as status
FROM training_sessions
ORDER BY created_at DESC
LIMIT 20;

-- 4. Count sessions by gym
-- Expected: Should see sessions grouped by gym_id
SELECT 
  g.name as gym_name,
  ts.gym_id,
  COUNT(*) as session_count,
  SUM(ts.duration_minutes) as total_minutes,
  COUNT(DISTINCT ts.user_id) as unique_users
FROM training_sessions ts
LEFT JOIN gyms g ON ts.gym_id = g.id
WHERE ts.gym_id IS NOT NULL
GROUP BY g.name, ts.gym_id
ORDER BY session_count DESC;

-- 5. Find sessions without gym_id (need fixing)
-- Expected: Should be empty or very few
SELECT 
  id,
  user_id,
  gym,
  date_iso,
  duration_minutes
FROM training_sessions
WHERE gym_id IS NULL
ORDER BY created_at DESC
LIMIT 10;

-- 6. Verify gym_id matches between profiles and gyms
-- Expected: All gym_ids should exist in gyms table
SELECT 
  p.email,
  p.gym as profile_gym,
  p.gym_id,
  g.name as actual_gym_name,
  CASE 
    WHEN g.id IS NULL THEN '❌ INVALID gym_id'
    WHEN p.gym != g.name THEN '⚠️ Name mismatch'
    ELSE '✅ OK'
  END as status
FROM profiles p
LEFT JOIN gyms g ON p.gym_id = g.id
WHERE p.gym_id IS NOT NULL
ORDER BY p.created_at DESC;

-- ===============================================
-- FIXES FOR COMMON ISSUES
-- ===============================================

-- FIX 1: Update sessions without gym_id
-- Replace 'Alliance BJJ' with your gym name
-- Replace 'abc-123-uuid' with your gym's UUID from gyms table

-- First, get the gym UUID:
-- SELECT id, name FROM gyms WHERE name = 'Alliance BJJ';

-- Then update sessions:
-- UPDATE training_sessions
-- SET gym_id = 'abc-123-uuid'
-- WHERE gym ILIKE 'Alliance BJJ'
-- AND gym_id IS NULL;

-- FIX 2: Update grappler profiles without gym_id
-- Same process as above

-- UPDATE profiles
-- SET gym_id = 'abc-123-uuid'
-- WHERE gym ILIKE 'Alliance BJJ'
-- AND account_type = 'grappler'
-- AND gym_id IS NULL;

-- ===============================================
-- VERIFICATION AFTER FIXES
-- ===============================================

-- Run this to verify everything is correct:
SELECT 
  'Grapplers without gym_id' as check_type,
  COUNT(*) as count,
  CASE WHEN COUNT(*) = 0 THEN '✅ OK' ELSE '❌ NEEDS FIX' END as status
FROM profiles
WHERE account_type = 'grappler' AND gym_id IS NULL

UNION ALL

SELECT 
  'Gym owners without gym_id' as check_type,
  COUNT(*) as count,
  CASE WHEN COUNT(*) = 0 THEN '✅ OK' ELSE '❌ NEEDS FIX' END as status
FROM profiles
WHERE account_type = 'gym' AND gym_id IS NULL

UNION ALL

SELECT 
  'Sessions without gym_id' as check_type,
  COUNT(*) as count,
  CASE WHEN COUNT(*) <= 5 THEN '✅ OK' ELSE '⚠️ MANY OLD SESSIONS' END as status
FROM training_sessions
WHERE gym_id IS NULL;
