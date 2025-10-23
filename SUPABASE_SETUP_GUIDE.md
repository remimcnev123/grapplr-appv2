# 🚀 Supabase Storage & Cross-Device Sync Setup Guide

This guide will help you set up Supabase Storage and enable cross-device data synchronization for your Grapplr app.

---

## 📋 What This Setup Does

### **Storage Buckets Created:**
1. **`profile-pictures`** (Public) - User profile images visible to everyone
2. **`training-media`** (Private) - Training videos and analysis images (user-only access)
3. **`event-images`** (Public) - Gym event promotional images

### **Database Tables for Cross-Device Sync:**
1. **`training_sessions`** - All training sessions sync across devices
2. **`session_focus_areas`** - Focus areas for each session
3. **`rolls`** - Individual roll data with opponents and results
4. **`training_analyses`** - AI analysis results with recommendations
5. **`user_badges`** - Achievement badges earned
6. **`user_preferences`** - App settings and preferences

### **Security:**
- ✅ Row Level Security (RLS) enabled on all tables
- ✅ Users can only access their own data
- ✅ Public profiles visible to all
- ✅ Realtime subscriptions for instant sync

---

## 🔧 Setup Steps

### **Step 1: Run the SQL Script**

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Navigate to **SQL Editor** (left sidebar)
4. Click **New Query**
5. Copy and paste the entire contents of `supabase-sql/storage-setup.sql`
6. Click **Run** (or press `Ctrl+Enter`)

### **Step 2: Verify Storage Buckets**

1. Navigate to **Storage** (left sidebar)
2. You should see three buckets:
   - ✅ `profile-pictures`
   - ✅ `training-media`
   - ✅ `event-images`

### **Step 3: Verify Tables**

1. Navigate to **Table Editor** (left sidebar)
2. You should see these new tables:
   - ✅ `training_sessions`
   - ✅ `session_focus_areas`
   - ✅ `rolls`
   - ✅ `training_analyses`
   - ✅ `user_badges`
   - ✅ `user_preferences`

### **Step 4: Test Profile Picture Upload**

1. Run your app: `npx expo start -c`
2. Go to Profile → Edit → Change Photo
3. Upload a picture
4. Check Supabase Storage → `profile-pictures` bucket
5. You should see your uploaded image!

---

## 🎯 How Data Syncs Across Devices

### **Automatic Sync:**

When you use the app on multiple devices:

1. **Profile Data** - Synced via `profiles` table (already setup)
2. **Training Sessions** - Synced via `training_sessions` table
3. **Rolls & Stats** - Synced via `rolls` table
4. **Analysis Results** - Synced via `training_analyses` table
5. **Badges** - Synced via `user_badges` table
6. **App Settings** - Synced via `user_preferences` table

### **How It Works:**

```
Device A creates session → Saves to Supabase
                              ↓
Device B opens app → Fetches from Supabase
                              ↓
Both devices stay in sync! ✅
```

---

## 📊 Storage Policies Explained

### **Profile Pictures (Public):**
- ✅ **Anyone** can view
- ✅ **You** can upload your own
- ✅ **You** can update your own
- ✅ **You** can delete your own

### **Training Media (Private):**
- ✅ **Only you** can view your videos
- ✅ **Only you** can upload videos
- ✅ **Only you** can delete videos

### **Event Images (Public):**
- ✅ **Anyone** can view
- ✅ **Gym accounts** can upload
- ✅ **Gym accounts** can delete

---

## 🔐 Row Level Security (RLS)

All tables have RLS enabled with policies like:

```sql
-- Example: Users can only see their own sessions
CREATE POLICY "Users can view own sessions" 
ON training_sessions
FOR SELECT 
USING (auth.uid() = user_id);
```

This means:
- ✅ Your data is private by default
- ✅ You can only access your own records
- ✅ No one else can see your training data
- ✅ Public profiles are still visible to others

---

## 🎮 Using the New Services

### **1. Training Sessions:**

```typescript
import { createSession, getUserSessions } from '@/database/supabaseTrainingService';

// Create a session (syncs to all devices)
const sessionId = await createSession({
  dateIso: '2025-10-21',
  dateDisplay: 'Oct 21, 2025',
  durationMinutes: 90,
  gym: 'BJJ London',
  sessionType: 'Gi Training',
  notes: 'Great session!'
});

// Get all sessions (from any device)
const sessions = await getUserSessions();
```

### **2. Profile Pictures:**

```typescript
import { uploadProfileImage } from '@/database/storageService';

// Upload profile picture (visible to all users)
const publicUrl = await uploadProfileImage(imageUri, userId);

// Update profile with new picture
await updateProfile({ profilePicture: publicUrl });
```

### **3. Training Videos:**

```typescript
import { uploadTrainingVideo } from '@/database/supabaseTrainingService';

// Upload training video (private, only you can see)
const videoUrl = await uploadTrainingVideo(videoUri, sessionId);
```

---

## 🐛 Troubleshooting

### **Problem: "Bucket not found"**
**Solution:** Re-run the SQL script in Step 1

### **Problem: "Permission denied"**
**Solution:** Make sure you're logged in (`supabase.auth.getUser()`)

### **Problem: "Policy violation"**
**Solution:** Check that RLS policies were created (verify in Supabase Dashboard → Authentication → Policies)

### **Problem: Images not uploading**
**Solution:**
1. Check internet connection
2. Verify bucket exists in Supabase Storage
3. Check browser console for errors

### **Problem: Data not syncing**
**Solution:**
1. Make sure user is authenticated
2. Check network connectivity
3. Verify tables exist in Supabase

---

## 📱 Testing Cross-Device Sync

### **Test 1: Profile Picture**
1. Device A: Upload profile picture
2. Device B: Open app
3. ✅ Should see new profile picture

### **Test 2: Training Session**
1. Device A: Create training session
2. Device B: Refresh sessions list
3. ✅ Should see new session

### **Test 3: App Settings**
1. Device A: Change theme to light
2. Device B: Open app
3. ✅ Should use light theme

---

## 🎨 What's Synced vs What's Local

### **Synced Across Devices (Supabase):**
- ✅ Profile data (name, belt, gym, location)
- ✅ Profile pictures
- ✅ Training sessions
- ✅ Rolls and submissions
- ✅ Analysis results
- ✅ Badges earned
- ✅ App preferences
- ✅ Friends/followers
- ✅ Messages
- ✅ Events registration

### **Local Only (SQLite):**
- ⚠️ Temporary cache
- ⚠️ Offline data (syncs when online)

---

## 🚀 Next Steps

### **1. Migrate Existing Data:**
If you have existing local SQLite data, you'll want to migrate it to Supabase.

Create a migration script:
```typescript
import { getUserProfile } from '@/database/userService';
import { createSession } from '@/database/supabaseTrainingService';

async function migrateLocalData() {
  // Get local sessions
  const localSessions = await getLocalSessions();
  
  // Upload to Supabase
  for (const session of localSessions) {
    await createSession(session);
  }
  
  console.log('Migration complete!');
}
```

### **2. Enable Offline Support:**
Add offline queue to sync when back online:
```typescript
// Store failed uploads
const offlineQueue = [];

// Retry when online
window.addEventListener('online', () => {
  offlineQueue.forEach(upload => upload());
});
```

### **3. Add Realtime Updates:**
Subscribe to changes for instant sync:
```typescript
supabase
  .channel('training_updates')
  .on('postgres_changes', 
    { event: 'INSERT', schema: 'public', table: 'training_sessions' },
    (payload) => {
      console.log('New session created!', payload);
      // Update UI
    }
  )
  .subscribe();
```

---

## 📚 Additional Resources

- [Supabase Storage Docs](https://supabase.com/docs/guides/storage)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Realtime Subscriptions](https://supabase.com/docs/guides/realtime)

---

## ✅ Summary

After running the setup script, your app will have:

1. ✅ **Storage buckets** for images and videos
2. ✅ **Database tables** for all training data
3. ✅ **Security policies** to protect user data
4. ✅ **Realtime sync** across all devices
5. ✅ **Ready-to-use services** in TypeScript

**Your app is now ready for multi-device use!** 🎉

Users can:
- Upload profile pictures that others can see
- Log training sessions from any device
- View their stats across all devices
- Upload and analyze training videos
- Earn badges that persist everywhere
- Sync app preferences automatically

---

## 🆘 Need Help?

If you encounter any issues:

1. Check the Supabase Dashboard logs
2. Look at browser console errors
3. Verify authentication is working
4. Ensure internet connection is stable

**Common Fix:** Clear cache and restart:
```bash
npx expo start -c
```

---

**You're all set! 🚀**
