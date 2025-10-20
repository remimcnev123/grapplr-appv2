# OpenAI API Troubleshooting Guide

## ⚠️ Common Errors & Quick Fixes

### 1. "Insufficient Quota" / "You exceeded your current quota"

**Problem:** Your OpenAI account has no credits or ran out.

**Solution:**
1. Go to: https://platform.openai.com/settings/organization/billing/overview
2. Add a payment method (credit card)
3. Add credits: **$5-10 recommended** (gives you 200-1000 analyses)
4. Wait 5-10 minutes for activation
5. **IMPORTANT:** Make sure you're in the SAME organization as your API key!

**Cost per video:** ~$0.01-0.03 (1-3 cents)

---

### 2. "Incorrect API key provided" / "Invalid API key"

**Problem:** Your API key is wrong, incomplete, or revoked.

**Solution:**
1. Go to: https://platform.openai.com/api-keys
2. Delete your old key
3. Click "Create new secret key"
4. **Copy the ENTIRE key** (150+ characters starting with `sk-proj-`)
5. Open `.env` file and update:
   ```
   EXPO_PUBLIC_OPENAI_API_KEY=sk-proj-YOUR_FULL_KEY_HERE
   ```
6. Save the file
7. Restart: `npx expo start -c`

---

### 3. Environment Variable Not Loading

**Problem:** API key shows as `${EXPO_PUB...` or empty.

**Solution:**
1. Check `.env` file has the actual key, not placeholder text
2. Format should be: `EXPO_PUBLIC_OPENAI_API_KEY=sk-proj-YOUR_KEY` (no quotes, no $)
3. Restart Metro: `npx expo start -c`
4. Reload app in Expo Go (shake phone → Reload)

---

## ✅ How to Verify It's Working

When you start the app, look for this log:
```
🔑 OpenAI Key Status: Loaded (sk-proj-XX...)
```

If you see `❌ NOT LOADED`, the API key isn't loading properly.

---

## 📊 Checking Your OpenAI Usage

- **Dashboard:** https://platform.openai.com/usage
- **Billing:** https://platform.openai.com/settings/organization/billing/overview
- **API Keys:** https://platform.openai.com/api-keys

---

## 🆘 Still Not Working?

1. Verify you're using the correct organization (check dropdown in OpenAI dashboard)
2. Make sure API key and credits are in the SAME organization
3. Generate a completely fresh API key
4. Clear Metro cache: `npx expo start -c`
