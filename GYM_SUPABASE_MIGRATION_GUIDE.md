# 🏢 Gym-Grappler Supabase Migration Guide

## 📋 Overview

This guide migrates your app from using:
- **Local gym data** (data/gyms.ts) → **Supabase gyms table**
- **Gym names** (strings) → **Gym IDs** (UUID foreign keys)
- **Manual navigation** → **Automatic redirects** based on account type

---

## ✅ What's Been Fixed

### 1. **Automatic Redirect After Login** ✅
**Location:** `app/_layout.tsx` - `AuthGate` component

- Gym owners automatically redirected to `/gym-dashboard`
- Grapplers automatically redirected to `/` (grappler dashboard)
- No more stuck on login screen!
- Prevents wrong account types from accessing wrong dashboards

### 2. **Gyms Table in Supabase** ✅
**Files Created:**
- `supabase-sql/create-gyms-table.sql` - Database schema
- `database/supabaseGymsService.ts` - API service

**Features:**
- All gyms stored in Supabase `gyms` table
- Each gym has a unique `id` (UUID)
- Gym `owner_id` links to gym owner's account
- One gym = One owner (enforced)
- RLS policies for security

### 3. **Foreign Key Relationships** ✅
**Updated Tables:**
- `profiles` table now has `gym_id` UUID column
- `training_sessions` table now has `gym_id` UUID column
- Both reference `gyms.id` with proper foreign keys

---

## 🚀 Setup Steps

### **Step 1: Run SQL Script in Supabase**

1. Go to your Supabase Dashboard → SQL Editor
2. Copy contents of `supabase-sql/create-gyms-table.sql`
3. Click **Run** to create:
   - ✅ `gyms` table with all gym data
   - ✅ `gym_id` columns in `profiles` and `training_sessions`
   - ✅ RLS policies
   - ✅ Helper functions

**Verify:** Check Supabase → Table Editor → `gyms` table should exist with ~54 gyms

---

### **Step 2: Update Gym Owner Signup** (REQUIRED)

The gym owner signup flow needs to:
1. Fetch gyms from Supabase (not local file)
2. Link gym owner to selected gym via `gym_id`
3. Claim gym by setting `owner_id`

**File to Update:** `app/account-type.tsx`

```typescript
// BEFORE (uses local data/gyms.ts)
import { GYMS, Gym } from '@/data/gyms';

// AFTER (uses Supabase)
import { getAvailableGyms, GymListItem } from '@/database/supabaseGymsService';

// In component:
const [gyms, setGyms] = useState<GymListItem[]>([]);

useEffect(() => {
  loadGyms();
}, []);

const loadGyms = async () => {
  setLoadingGyms(true);
  const availableGyms = await getAvailableGyms(); // Only unclaimed gyms
  setGyms(availableGyms);
  setLoadingGyms(false);
};
```

**File to Update:** `app/gym-signup.tsx`

```typescript
import { claimGym, getGymById } from '@/database/supabaseGymsService';

// After successful signup:
const gymId = selectedGym.id; // UUID from Supabase
await claimGym(gymId, user.id); // Link gym to owner

// Update profile with gym_id
await updateProfile({
  accountType: 'gym',
  gymId: gymId, // Store UUID
  gym: selectedGym.name, // Keep for backward compatibility
  name: contactName,
  // ...
});
```

---

### **Step 3: Update Session Logging** (REQUIRED)

Sessions must store `gym_id` instead of just gym name.

**File to Update:** `components/SessionsContext.tsx`

```typescript
// In addSession function:
const { data: { user } } = await supabase.auth.getUser();
if (user) {
  // Get user's gym_id from profile
  const { data: profileData } = await supabase
    .from('profiles')
    .select('gym_id, gym')
    .eq('id', user.id)
    .single();

  const supabaseSessionId = await supabaseCreateSession({
    dateIso: s.dateISO,
    dateDisplay: s.dateDisplay,
    durationMinutes: s.durationMinutes,
    gym: profileData?.gym || '', // Keep for backward compatibility
    gymId: profileData?.gym_id, // NEW: Store gym_id
    sessionType: s.sessionType,
    notes: s.notes
  });
}
```

**File to Update:** `database/supabaseTrainingService.ts`

Add `gymId` to session creation:

```typescript
export async function createSession(session: Omit<TrainingSession, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('training_sessions')
    .insert({
      user_id: user.id,
      date_iso: session.dateIso,
      date_display: session.dateDisplay,
      duration_minutes: session.durationMinutes,
      gym: session.gym, // Keep for backward compatibility
      gym_id: session.gymId, // NEW: Store gym_id
      session_type: session.sessionType,
      notes: session.notes || null
    })
    .select('id')
    .single();

  if (error) throw error;
  return data.id;
}
```

---

### **Step 4: Update Dashboard Queries** (REQUIRED)

Gym dashboards must query by `gym_id` instead of gym name.

**File to Update:** `database/supabaseTrainingService.ts`

```typescript
// Update getGymStats to accept gym_id instead of gym name
export async function getGymStats(gymId: string): Promise<GymStats> {
  try {
    // Get all profiles that train at this gym (total members)
    const { data: members, error: membersError } = await supabase
      .from('profiles')
      .select('id, created_at')
      .eq('gym_id', gymId) // Use gym_id foreign key
      .eq('account_type', 'grappler');

    // Get sessions at this gym for this week
    const { data: weekSessions, error: weekError } = await supabase
      .from('training_sessions')
      .select('duration_minutes, date_iso, user_id')
      .eq('gym_id', gymId) // Use gym_id foreign key
      .gte('date_iso', weekStart);

    // ... rest of function
  }
}

// Update getTopMembers similarly
export async function getTopMembers(gymId: string, limit: number = 5): Promise<TopMember[]> {
  const { data: sessions, error } = await supabase
    .from('training_sessions')
    .select('user_id, duration_minutes')
    .eq('gym_id', gymId); // Use gym_id foreign key
  
  // ... rest of function
}

// Update getDailyAttendance similarly
export async function getDailyAttendance(gymId: string): Promise<number[]> {
  // Query by gym_id instead of gym name
  const { data: sessions, error } = await supabase
    .from('training_sessions')
    .select('user_id')
    .eq('gym_id', gymId) // Use gym_id foreign key
    .eq('date_iso', dateStr);
  
  // ... rest of function
}
```

**File to Update:** `app/gym-dashboard.tsx`

```typescript
// Load gym data using gym_id from profile
const loadGymData = async () => {
  if (!profile.gymId) return; // Need gym_id
  
  setLoading(true);
  try {
    // Pass gym_id instead of gym name
    const stats = await getGymStats(profile.gymId);
    const members = await getTopMembers(profile.gymId, 5);
    const attendance = await getDailyAttendance(profile.gymId);
    
    setGymStats(stats);
    setTopMembers(members);
    setDailyAttendance(attendance);
  } catch (error) {
    console.error('Error loading gym data:', error);
  } finally {
    setLoading(false);
  }
};
```

---

## 🧪 Testing Checklist

### **Test 1: Gym Owner Signup**
1. ✅ Navigate to `/account-type`
2. ✅ Select "Gym/Academy"
3. ✅ Click gym picker
4. ✅ Verify gyms load from Supabase (not local file)
5. ✅ Verify claimed gyms are excluded
6. ✅ Select gym and complete signup
7. ✅ **CRITICAL:** Verify automatic redirect to `/gym-dashboard`
8. ✅ Check Supabase → `gyms` table → `owner_id` set correctly
9. ✅ Check Supabase → `profiles` table → `gym_id` and `gym` set

### **Test 2: Gym Owner Login**
1. ✅ Log out
2. ✅ Log in as gym owner
3. ✅ **CRITICAL:** Verify automatic redirect to `/gym-dashboard` (not stuck on login screen)
4. ✅ Verify dashboard shows correct gym name
5. ✅ Verify tabs show gym navigation (Dashboard, Events, Members, etc.)

### **Test 3: Grappler Session Logging**
1. ✅ Create/login as grappler account
2. ✅ Set profile gym (must be a gym from Supabase)
3. ✅ Log training session
4. ✅ Check Supabase → `training_sessions` → `gym_id` populated
5. ✅ Verify session uses grappler's `profile.gym_id`

### **Test 4: Gym Dashboard Data**
1. ✅ Login as gym owner
2. ✅ Create 2-3 grappler accounts with same `gym_id`
3. ✅ Each grappler logs a session
4. ✅ Open gym owner dashboard
5. ✅ Verify "Total Members" count correct
6. ✅ Verify "Active Today" shows today's sessions
7. ✅ Verify "Total Hours This Week" aggregates correctly
8. ✅ Verify "Top Members" list shows grapplers

### **Test 5: Grappler Login**
1. ✅ Log in as grappler
2. ✅ **CRITICAL:** Verify automatic redirect to `/` (grappler dashboard)
3. ✅ Verify tabs show grappler navigation (Dashboard, Library, Community, etc.)

---

## 🔧 Optional Enhancements

### **Migration Script for Existing Data**

If you have existing sessions/profiles with gym names, run this SQL to populate gym_id:

```sql
-- Update profiles
UPDATE public.profiles p
SET gym_id = (SELECT id FROM public.gyms WHERE LOWER(name) = LOWER(p.gym) LIMIT 1)
WHERE p.gym IS NOT NULL 
  AND p.gym != '' 
  AND p.gym_id IS NULL;

-- Update training_sessions
UPDATE public.training_sessions ts
SET gym_id = (SELECT id FROM public.gyms WHERE LOWER(name) = LOWER(ts.gym) LIMIT 1)
WHERE ts.gym IS NOT NULL 
  AND ts.gym != '' 
  AND ts.gym_id IS NULL;

-- Verify
SELECT COUNT(*) as profiles_with_gym_id FROM profiles WHERE gym_id IS NOT NULL;
SELECT COUNT(*) as sessions_with_gym_id FROM training_sessions WHERE gym_id IS NOT NULL;
```

---

## 📊 Data Flow Summary

### **Before (Old Way)**
```
Gym Owner Signs Up
  → Selects gym from local file (data/gyms.ts)
  → profile.gym = "London Grapple" (string)
  ❌ Multiple accounts could claim same gym
  ❌ No foreign key relationship

Grappler Logs Session
  → session.gym = "london grapple" (string, may not match exactly)
  ❌ Case-sensitive matching issues
  ❌ No data integrity

Dashboard Queries
  → WHERE gym ILIKE 'London Grapple'
  ❌ Slow string matching
  ❌ Data fragmentation from variations
```

### **After (New Way)**
```
Gym Owner Signs Up
  → Fetches gyms from Supabase gyms table
  → Selects gym → gym.id = "abc-123-uuid"
  → Claims gym → gyms.owner_id = user.id
  → profile.gym_id = "abc-123-uuid"
  ✅ ONE gym = ONE owner (enforced)
  ✅ Proper foreign key relationship

Grappler Logs Session
  → session.gym_id = profile.gym_id
  ✅ UUID foreign key to gyms table
  ✅ Data integrity enforced by database

Dashboard Queries
  → WHERE gym_id = 'abc-123-uuid'
  ✅ Fast indexed lookups
  ✅ No string matching issues
  ✅ Guaranteed data consistency
```

---

## 🎯 Key Benefits

1. **One Gym = One Owner**
   - Enforced at database level via `owner_id`
   - Cannot claim already-owned gym

2. **Data Integrity**
   - Foreign keys prevent orphaned data
   - UUID relationships are unambiguous

3. **Performance**
   - Indexed UUID lookups faster than string matching
   - No case-sensitivity issues

4. **Automatic Redirects**
   - Gym owners → `/gym-dashboard`
   - Grapplers → `/` (grappler dashboard)
   - No manual navigation needed

5. **Proper Architecture**
   - Normalized database design
   - Single source of truth (Supabase, not local file)
   - Scalable for future features

---

## 📁 Files Modified Summary

### **Created:**
1. ✅ `supabase-sql/create-gyms-table.sql` - Database schema
2. ✅ `database/supabaseGymsService.ts` - Gyms API service
3. ✅ `GYM_SUPABASE_MIGRATION_GUIDE.md` - This guide

### **Updated:**
1. ✅ `app/_layout.tsx` - Automatic redirect logic
2. ✅ `database/supabaseSocialService.ts` - Added `gymId` to profile type
3. ⏳ `app/account-type.tsx` - TODO: Use Supabase gyms
4. ⏳ `app/gym-signup.tsx` - TODO: Claim gym on signup
5. ⏳ `components/SessionsContext.tsx` - TODO: Store gym_id in sessions
6. ⏳ `database/supabaseTrainingService.ts` - TODO: Query by gym_id
7. ⏳ `app/gym-dashboard.tsx` - TODO: Load data by gym_id

---

## ⚠️ Important Notes

### **Backward Compatibility**
- `gym` field (string) kept in both tables during migration
- `gymId` field optional initially
- Gradually migrate to using gym_id, then deprecate gym string

### **Testing Order**
1. Run SQL script first
2. Update signup flow
3. Test gym owner signup + claim
4. Update session logging
5. Update dashboard queries
6. Test end-to-end flow

### **Common Issues**

**Issue:** Gyms not loading in signup
- **Fix:** Verify `gyms` table created and populated in Supabase

**Issue:** Gym owner not redirected after login
- **Fix:** Check `profile.accountType === 'gym'` in database

**Issue:** Dashboard shows no data
- **Fix:** Verify `gym_id` stored in both profiles and training_sessions

**Issue:** "Gym already claimed" error
- **Fix:** Check `gyms.owner_id` - if set, gym is claimed

---

## ✅ Final Checklist

Before deploying:
- [ ] Run SQL script in Supabase
- [ ] Verify `gyms` table populated
- [ ] Update gym owner signup to use Supabase
- [ ] Update session logging to store `gym_id`
- [ ] Update dashboard queries to use `gym_id`
- [ ] Test gym owner signup flow
- [ ] Test gym owner login redirect
- [ ] Test grappler signup flow
- [ ] Test grappler login redirect
- [ ] Test session logging with gym_id
- [ ] Test gym dashboard data aggregation
- [ ] Optional: Run migration script for existing data

---

**Your app will now have:**
- ✅ Gyms stored in Supabase (not local file)
- ✅ Proper foreign key relationships (gym_id)
- ✅ Automatic redirects after login
- ✅ Data integrity and consistency
- ✅ Scalable architecture

🎉 **Ready to implement!**
