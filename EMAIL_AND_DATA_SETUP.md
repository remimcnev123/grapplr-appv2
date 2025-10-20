# 📧 Professional Email Templates & Data Storage Guide

## ✅ What's Been Created

### 1. **Professional Email Templates**
- `email-templates/confirm-signup.html` - Branded welcome email
- `email-templates/reset-password.html` - Password reset email

### 2. **Login History Tracking** (Optional)
- `supabase-sql/login-history.sql` - SQL script to track all logins

---

## 📧 Step 1: Upload Email Templates

### **In Supabase Dashboard:**

1. **Navigate to**: [Your Project](https://supabase.com/dashboard/project/dzhskzwfvshitmfkmldy) → **Authentication** → **Email Templates**

2. **Confirm Signup Template:**
   - Click **"Confirm signup"**
   - Delete existing content
   - Open `email-templates/confirm-signup.html`
   - Copy ALL the HTML
   - Paste into Supabase editor
   - Click **Save**

3. **Reset Password Template:**
   - Click **"Reset password"**
   - Delete existing content
   - Open `email-templates/reset-password.html`
   - Copy ALL the HTML
   - Paste into Supabase editor
   - Click **Save**

4. **Test It:**
   - Sign up with a new account
   - Check your email
   - You'll see the beautiful branded email! 🎉

---

## 🗄️ Step 2: Understanding Data Storage

### **What's Already Stored Automatically:**

#### **`auth.users` Table** (Supabase Built-in)
```
✅ id                 - Unique user ID (UUID)
✅ email              - User's email address
✅ encrypted_password - Securely hashed password
✅ email_confirmed_at - When email was verified
✅ last_sign_in_at    - Last login timestamp
✅ created_at         - Account creation date
✅ updated_at         - Last profile update
```

**To view**: Supabase Dashboard → **Authentication** → **Users**

#### **`profiles` Table** (We Created)
```
✅ id            - Links to auth.users
✅ name          - User's full name
✅ belt          - BJJ belt rank
✅ gym           - Training gym
✅ location      - City/location
✅ joined_date   - When they started
```

**To view**: Supabase Dashboard → **Table Editor** → **profiles**

---

## 📊 Step 3: Add Login History (Optional)

Want to track every login for analytics? Run this SQL:

### **In Supabase Dashboard:**

1. **Go to**: **SQL Editor** → **+ New query**

2. **Copy & paste** from `supabase-sql/login-history.sql`:

```sql
-- This creates a login_history table that automatically logs every sign-in
CREATE TABLE login_history (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  login_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  ip_address TEXT,
  user_agent TEXT,
  device_type TEXT,
  success BOOLEAN DEFAULT true
);

CREATE INDEX idx_login_history_user ON login_history(user_id, login_at DESC);

ALTER TABLE login_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own login history"
  ON login_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Allow inserting login records"
  ON login_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION log_user_login()
RETURNS TRIGGER AS $$
BEGIN
  IF (NEW.last_sign_in_at IS DISTINCT FROM OLD.last_sign_in_at) THEN
    INSERT INTO login_history (user_id, login_at)
    VALUES (NEW.id, NEW.last_sign_in_at);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_user_login
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION log_user_login();
```

3. **Click "Run"**

4. **Result**: Every time a user logs in, it's automatically recorded!

---

## 👀 Viewing Stored Data

### **View All Users:**
1. Dashboard → **Authentication** → **Users**
2. See: Email, confirmed status, last sign in, created date

### **View User Profiles:**
1. Dashboard → **Table Editor** → **profiles**
2. See: Name, belt, gym, location, joined date

### **View Login History** (if enabled):
1. Dashboard → **Table Editor** → **login_history**
2. See: User ID, login timestamp, device info

### **Query Examples:**

```sql
-- Get all users with their profiles
SELECT 
  u.email,
  u.last_sign_in_at,
  p.name,
  p.belt,
  p.gym
FROM auth.users u
LEFT JOIN profiles p ON u.id = p.id
ORDER BY u.created_at DESC;

-- Get login history for analysis
SELECT 
  u.email,
  l.login_at,
  l.device_type
FROM login_history l
JOIN auth.users u ON l.user_id = u.id
ORDER BY l.login_at DESC
LIMIT 50;

-- Count logins per user
SELECT 
  u.email,
  p.name,
  COUNT(l.id) as login_count
FROM auth.users u
LEFT JOIN profiles p ON u.id = p.id
LEFT JOIN login_history l ON u.id = l.user_id
GROUP BY u.id, u.email, p.name
ORDER BY login_count DESC;
```

---

## 🔐 Security Features

All data is protected with:
- ✅ **Row Level Security (RLS)** - Users can only see their own data
- ✅ **Encrypted passwords** - Never stored in plain text
- ✅ **JWT authentication** - Secure token-based auth
- ✅ **HTTPS only** - All connections encrypted

---

## 📱 What Users See

### **Branded Emails Include:**
- 🥋 Professional Grapplr branding
- 🎨 Your blue color scheme (#3B82F6)
- 📋 Clear call-to-action buttons
- ℹ️ Feature highlights
- 🛡️ Security notices
- 📧 Footer with company info

### **Email Types:**
1. **Welcome/Confirmation** - When they sign up
2. **Password Reset** - When they forget password
3. **Email Change** - When updating email (uses Supabase default)
4. **Magic Link** - For passwordless login (uses Supabase default)

---

## 🎨 Customization

Want to change the branding? Edit these files:

### **Colors:**
- Primary: `#3B82F6` (Blue)
- Secondary: `#2563EB` (Darker blue)
- Background: `#f3f4f6` (Light gray)

### **Logo:**
- Currently using emoji: 🥋
- Replace with: `<img src="YOUR_LOGO_URL" />`

### **Company Info:**
- Name: "Grapplr"
- Tagline: "Track Your BJJ Journey"
- Year: 2025

Just update the HTML files and re-upload to Supabase!

---

## ✅ Checklist

- [ ] Upload confirm-signup.html to Supabase
- [ ] Upload reset-password.html to Supabase
- [ ] Test email by signing up new account
- [ ] (Optional) Run login-history.sql script
- [ ] Verify data appears in Table Editor
- [ ] Customize branding if desired

---

## 🆘 Troubleshooting

### **Emails not sending?**
- Check Supabase → Authentication → Settings
- Verify SMTP is configured (default works for testing)
- Check spam folder

### **Templates not saving?**
- Make sure to copy ALL HTML including `<!DOCTYPE>`
- Don't forget to click "Save"
- Refresh page to verify

### **Can't see user data?**
- Dashboard → Authentication → Users (for auth data)
- Dashboard → Table Editor → profiles (for profile data)
- Make sure you have users signed up

---

## 🎉 You're Done!

Your authentication system now has:
- ✅ Professional branded emails
- ✅ Secure data storage in Supabase
- ✅ Complete user management
- ✅ Optional login tracking
- ✅ Row-level security

Users will receive beautiful, professional emails that build trust in your brand! 🚀
