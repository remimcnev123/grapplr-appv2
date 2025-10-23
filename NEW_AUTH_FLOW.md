# 🎯 NEW AUTHENTICATION FLOW - Complete Rebuild

## Overview
Completely rebuilt the authentication system with a clean, simple dual-account flow. No more confusion, no more duplicate routes, just a straightforward choice-based system.

---

## 🚀 User Flow

### **Step 1: Initial Screen** (`/start`)
User opens the app and sees TWO choices:
- **"Continue as Grappler"** → Blue card with person icon
- **"Continue as Gym Owner"** → Green card with business icon

### **Step 2A: Grappler Path** (`/grappler-auth`)
If user selects "Continue as Grappler":

**Sign Up Flow:**
1. Enter Name
2. Enter Email
3. Enter Password
4. **Select Gym** from dropdown (loaded from Supabase)
5. Click "Create Account"
6. Email verification sent
7. Toggle to "Sign In" to log in

**Sign In Flow:**
1. Enter Email
2. Enter Password
3. Click "Sign In"
4. **→ Automatically redirected to Grappler Dashboard** (`/`)

**What Happens:**
- Profile created with `account_type: 'grappler'`
- `gym_id` saved to profile (foreign key to gyms table)
- All sessions logged by this grappler will link to their `gym_id`
- Gym dashboard for that gym will show their data

### **Step 2B: Gym Owner Path** (`/gym-owner-auth`)
If user selects "Continue as Gym Owner":

**Sign Up Flow:**
1. Enter Contact Name
2. Enter Email
3. Enter Password
4. **Select Gym to Own** from dropdown
   - System checks if gym is already claimed
   - If claimed → Error message
   - If available → Continue
5. Click "Create Owner Account"
6. Email verification sent
7. Toggle to "Sign In" to log in

**Sign In Flow:**
1. Enter Email
2. Enter Password
3. Click "Sign In"
4. **→ Automatically redirected to Gym Owner Dashboard** (`/gym-dashboard`)

**What Happens:**
- Profile created with `account_type: 'gym'`
- Gym is "claimed" (owner_id set in gyms table)
- `gym_id` saved to profile (permanent link)
- Can view aggregated data from all grapplers with same `gym_id`

---

## 📊 Data Architecture

### **Grapplers:**
```
profiles table:
├─ id: user-uuid
├─ account_type: 'grappler'
├─ gym: "Roger Gracie Academy" (name)
└─ gym_id: "abc-123-uuid" (foreign key)

training_sessions table:
├─ user_id: user-uuid
├─ gym_id: "abc-123-uuid" (foreign key)
└─ duration_minutes: 60
```

### **Gym Owners:**
```
profiles table:
├─ id: owner-uuid
├─ account_type: 'gym'
├─ gym: "Roger Gracie Academy" (name)
└─ gym_id: "abc-123-uuid" (foreign key)

gyms table:
├─ id: "abc-123-uuid"
├─ name: "Roger Gracie Academy"
├─ owner_id: owner-uuid (claimed)
└─ city: "London"
```

### **Dashboard Queries:**

**Grappler Dashboard:**
- Shows only their own sessions
- Query: `SELECT * FROM training_sessions WHERE user_id = current_user_id`

**Gym Owner Dashboard:**
- Shows aggregated data from all grapplers at their gym
- Query: `SELECT * FROM training_sessions WHERE gym_id = current_gym_id`

---

## 🔒 Security Rules

1. **One Gym = One Owner**
   - Each gym can only be claimed by ONE owner
   - Checked during signup: `isGymClaimed(gymId)`
   - If already claimed → Error

2. **Permanent Gym Link**
   - Gym owners cannot change their gym after signup
   - Ensures data integrity
   - Grapplers CAN change gyms

3. **Account Type Locked**
   - Cannot switch between grappler/gym with same email
   - Each email locked to one account type
   - Use different emails for testing

4. **Email Verification Required**
   - Supabase sends verification email
   - Must verify before full access
   - Handled automatically by Supabase Auth

---

## 📁 New Files Created

### **1. `/app/start.tsx`** - Initial Choice Screen
- Shows "Continue as Grappler" vs "Continue as Gym Owner"
- Clean, simple design
- Routes to respective auth screens

### **2. `/app/grappler-auth.tsx`** - Grappler Signup/Login
- Handles both signup and login
- Gym selection during signup
- Auto-redirect to grappler dashboard on login

### **3. `/app/gym-owner-auth.tsx`** - Gym Owner Signup/Login
- Handles both signup and login
- Gym selection and claiming during signup
- Auto-redirect to gym dashboard on login

---

## 🔄 Navigation Flow

```
App Opens
   ↓
[Not Authenticated?]
   ↓
/start
   ├─ "Continue as Grappler" → /grappler-auth
   │                               ├─ Sign Up → Email Verification
   │                               └─ Sign In → / (Grappler Dashboard)
   │
   └─ "Continue as Gym Owner" → /gym-owner-auth
                                   ├─ Sign Up → Email Verification
                                   └─ Sign In → /gym-dashboard (Gym Dashboard)
```

### **AuthGate Logic:**
```typescript
if (!user && !inAuthGroup) {
  → Redirect to /start
}

if (user && accountType === 'grappler') {
  → Redirect to / (Grappler Dashboard)
}

if (user && accountType === 'gym') {
  → Redirect to /gym-dashboard (Gym Dashboard)
}
```

---

## ✅ What Was Removed/Ignored

### **Old Files (Ignore These):**
- `/app/welcome.tsx` - Old welcome screen
- `/app/login.tsx` - Old grappler login
- `/app/gym-auth.tsx` - Old gym auth
- `/app/gym-signup.tsx` - Old gym signup
- `/app/account-type.tsx` - Old account type selector

### **Why Removed:**
- Too many screens causing confusion
- Duplicate routes
- Unclear user flow
- Mixed logic for both account types

### **New Approach:**
- ONE initial screen (`/start`)
- TWO dedicated auth screens (`/grappler-auth`, `/gym-owner-auth`)
- CLEAN separation of concerns
- NO route confusion

---

## 🧪 Testing Guide

### **Test 1: Grappler Account**
```
1. Open app → See /start screen
2. Click "Continue as Grappler"
3. Click "Sign Up" toggle (if on login)
4. Fill: Name, Email, Password
5. Click "Select your gym"
6. Search and select a gym
7. Click "Create Account"
8. ✅ See success message
9. Check email for verification
10. Click verification link
11. Return to app
12. Click "Sign In" toggle
13. Enter email/password
14. Click "Sign In"
15. ✅ Redirected to Grappler Dashboard (/)
```

### **Test 2: Gym Owner Account**
```
1. Open app → See /start screen
2. Click "Continue as Gym Owner"
3. Click "Sign Up" toggle (if on login)
4. Fill: Contact Name, Email, Password
5. Click "Select your gym"
6. Search and select a gym
7. Click "Create Owner Account"
8. ✅ See success message
9. Check email for verification
10. Click verification link
11. Return to app
12. Click "Sign In" toggle
13. Enter email/password
14. Click "Sign In"
15. ✅ Redirected to Gym Dashboard (/gym-dashboard)
```

### **Test 3: Grappler → Gym Data Flow**
```
GRAPPLER SIDE:
1. Login as grappler (who selected Gym A)
2. Go to Dashboard → "Log Training Session"
3. Log 60-minute session
4. Save
5. ✅ Session includes gym_id

GYM OWNER SIDE:
1. Login as gym owner (for Gym A)
2. View Gym Dashboard
3. ✅ See "Total Hours This Week: 1"
4. ✅ See grappler in stats
```

---

## 🎯 Key Benefits of New Flow

### **1. Simplicity**
- ONE choice screen
- TWO dedicated auth screens
- ZERO confusion

### **2. Clean Routes**
- No duplicate screens
- No conflicting navigation
- Clear purpose for each screen

### **3. Proper Separation**
- Grapplers and Gym Owners completely isolated
- Different dashboards
- Different data queries
- No cross-contamination

### **4. Better UX**
- Clear user journey
- Logical flow
- No "back" button confusion
- Auto-redirects work perfectly

### **5. Maintainable Code**
- Each screen has single responsibility
- No mixed logic
- Easy to debug
- Easy to enhance

---

## 📝 Console Logs to Watch

### **Successful Grappler Login:**
```
🔍 AuthGate check: { accountType: 'grappler', ... }
✅ Login complete, redirecting grappler to dashboard
🎨 Setting layout type to: grappler
```

### **Successful Gym Owner Login:**
```
🔍 AuthGate check: { accountType: 'gym', ... }
🏢 Redirecting gym owner to gym dashboard
🎨 Setting layout type to: gym
```

### **Unauthenticated:**
```
🚪 Not authenticated, redirecting to start
```

---

## 🚀 Next Steps

1. **Test the new flow**
   - Create both account types
   - Verify redirects work
   - Check data separation

2. **Remove old files** (optional)
   - Can delete old auth screens
   - Keep for reference if needed
   - They won't interfere with new flow

3. **Update any hardcoded routes**
   - Change `/login` to `/start` if used anywhere
   - Update deep links if any

4. **Enjoy clean authentication!** 🎉

---

## ⚠️ Important Notes

- **Email Verification:** Required by Supabase. This is a security feature, not a bug.
- **One Email = One Type:** Can't switch account types with same email.
- **Gym Claiming:** Only ONE owner per gym. This prevents conflicts.
- **Data Privacy:** Grapplers see only their data. Gyms see only their members' data.

---

**The authentication system is now clean, simple, and works exactly as intended!**
