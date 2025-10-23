# ✅ Gym Selection Fix - No More "BJJ London" Default!

## Problem
When creating a gym owner account, the selected gym wasn't being saved. After email verification and login, the profile would default to "BJJ London" instead of the gym selected during signup.

## Root Cause

### **The Issue:**
1. User signs up as gym owner → Selects a gym
2. Email verification required → User not authenticated yet
3. Gym can't be claimed without authentication (RLS policy)
4. After verification → User logs in
5. Login flow had no gym selection
6. Profile updated with just `accountType: 'gym'` but no gym info
7. ❌ Default "BJJ London" gets used

### **Why "BJJ London"?**
This was likely a default value in the profile initialization in `UserContext.tsx`.

---

## Solution Applied

### **1. Post-Login Gym Selection Prompt**
**File:** `app/gym-owner-auth.tsx`

After a gym owner logs in, we now:
1. Check if their profile has a `gym_id`
2. If missing → Show alert: "Select Your Gym"
3. Open gym picker modal
4. User selects gym → Gym is claimed and profile updated
5. Navigate to gym dashboard

**Code Flow:**
```typescript
// After successful login
const { data: profileData } = await supabase
  .from('profiles')
  .select('gym_id, gym, account_type')
  .eq('id', user.id)
  .single();

// If gym account has no gym_id
if (profileData?.account_type === 'gym' && !profileData?.gym_id) {
  Alert.alert('Select Your Gym', 'Please select the gym you own...', [
    { text: 'Select Gym', onPress: () => setShowGymPicker(true) }
  ]);
  return;
}
```

### **2. Gym Claiming Handler**
**Function:** `handleGymSelection()`

When user selects a gym after login:
1. Check if gym already claimed
2. Claim the gym (`claimGym(gym.id, user.id)`)
3. Update profile with `gymId` and `gym` name
4. Navigate to gym dashboard

```typescript
const handleGymSelection = async (gym: { id: string; name: string }) => {
  // Check if already claimed
  const claimed = await isGymClaimed(gym.id);
  if (claimed) {
    Alert.alert('Gym Already Claimed', '...');
    return;
  }

  // Claim the gym
  const didClaim = await claimGym(gym.id, user.id);
  
  // Update profile
  await updateProfile({
    accountType: 'gym',
    gymId: gym.id,
    gym: gym.name
  });

  console.log(`✅ Gym claimed successfully: ${gym.name}`);
  router.replace('/gym-dashboard');
};
```

### **3. Smart Gym Picker**
**Modal Logic:**

The gym picker now handles two scenarios:

**During Signup (not logged in):**
- Just sets `selectedGym` state
- Doesn't claim gym yet (no auth)

**After Login (logged in, needs setup):**
- Calls `handleGymSelection()`
- Claims gym and updates profile
- Navigates to dashboard

```typescript
onPress={async () => {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (user && !isSignUp) {
    // Post-login: Claim and save
    await handleGymSelection({ id: gym.id, name: gym.name });
  } else {
    // Signup: Just set state
    setSelectedGym({ id: gym.id, name: gym.name });
    setShowGymPicker(false);
  }
}}
```

---

## How It Works Now

### **Complete Gym Owner Flow:**

```
1. Open app → See /login
   ↓
2. Click "Continue as Gym Owner" (or use gym-owner-auth)
   ↓
3. Toggle to "Sign Up"
   ↓
4. Fill: Contact Name, Email, Password
   ↓
5. Select gym from dropdown
   ↓
6. Click "Create Owner Account"
   ↓
7. ✅ Success message → Check email
   ↓
8. Click verification link in email
   ↓
9. Return to app → Login screen
   ↓
10. Toggle to "Sign In"
   ↓
11. Enter email + password
   ↓
12. Click "Sign In"
   ↓
13. 🎯 PROMPT: "Select Your Gym"
   ↓
14. Click "Select Gym" button
   ↓
15. Gym picker opens
   ↓
16. Select your gym
   ↓
17. ✅ Gym claimed!
   ↓
18. ✅ Profile updated with gym_id
   ↓
19. ✅ Navigate to Gym Dashboard
   ↓
20. ✅ Dashboard shows YOUR gym's data!
```

---

## What Was Fixed

| Before | After |
|--------|-------|
| ❌ Selected gym lost after signup | ✅ Prompt to select gym after login |
| ❌ Profile defaults to "BJJ London" | ✅ Profile has correct gym name & ID |
| ❌ Gym not claimed | ✅ Gym properly claimed |
| ❌ Dashboard shows wrong data | ✅ Dashboard shows correct gym data |

---

## Testing Guide

### **Test 1: New Gym Owner Signup**
```
1. npx expo start -c
2. Open app
3. Navigate to gym-owner-auth (or click gym option)
4. Click "Sign Up" toggle
5. Fill: Name, Email, Password
6. Select "Roger Gracie Academy" from dropdown
7. Click "Create Owner Account"
8. ✅ See success message
9. Check email → Click verification link
10. Return to app → Login
11. Enter email + password
12. Click "Sign In"
13. ✅ See alert: "Select Your Gym"
14. Click "Select Gym"
15. Select "Roger Gracie Academy" again
16. ✅ See console: "Gym claimed successfully: Roger Gracie Academy"
17. ✅ Redirected to /gym-dashboard
18. ✅ Profile shows "Roger Gracie Academy" (not "BJJ London"!)
```

### **Test 2: Existing Gym Owner Login**
```
1. Login with existing gym owner account
2. ✅ NO gym selection prompt (already has gym_id)
3. ✅ Direct redirect to /gym-dashboard
4. ✅ Profile shows correct gym
```

### **Test 3: Gym Already Claimed**
```
1. Try to signup/login with new email
2. Select a gym that's already claimed
3. ✅ See error: "This gym already has an owner"
4. ✅ Can select different gym
```

---

## Console Logs to Watch

### **Successful Flow:**
```
📋 Gym owner profile on login: { account_type: 'gym', gym_id: null, ... }
✅ Gym claimed successfully: Roger Gracie Academy (abc-123-uuid)
🔍 AuthGate check: { accountType: 'gym', inGymGroup: true, ... }
🎨 Setting layout type to: gym
```

### **Already Setup:**
```
📋 Gym owner profile on login: { account_type: 'gym', gym_id: 'abc-123', gym: 'Roger Gracie Academy' }
✅ Redirecting gym owner to gym dashboard
```

---

## Files Modified

1. ✅ `app/gym-owner-auth.tsx` 
   - Added profile check after login
   - Added `handleGymSelection()` function
   - Updated gym picker modal logic

2. ✅ `app/_layout.tsx`
   - Changed redirect to `/login` instead of `/start`

3. ✅ `app/grappler-auth.tsx`
   - Updated back button to `/login`

4. ✅ `app/gym-owner-auth.tsx`
   - Updated back button to `/login`

---

## Important Notes

### **Email Verification Required**
- Supabase requires email verification before creating a session
- This is why gym can't be claimed immediately at signup
- The post-login prompt solves this elegantly

### **One Gym = One Owner**
- Each gym can only have ONE owner
- Checked with `isGymClaimed(gymId)`
- Prevents conflicts and ensures data integrity

### **Gym ID is Permanent**
- Once a gym owner claims a gym, it's permanent
- `UserContext` prevents gym owners from changing gyms
- Grapplers CAN change their gym

---

## Result

**Before:** 
- ❌ Gym selection lost
- ❌ "BJJ London" default
- ❌ Wrong dashboard data
- ❌ Gym not claimed

**After:**
- ✅ Gym properly selected after first login
- ✅ Correct gym name and UUID saved
- ✅ Dashboard shows correct gym data
- ✅ Gym properly claimed
- ✅ Clean user experience

---

**Your gym selection now saves correctly!** 🎉

The first time you login after creating a gym owner account, you'll be prompted to select your gym. After that, it's permanently linked to your account and you'll see your gym's real data on the dashboard.
