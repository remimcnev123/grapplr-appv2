# AI Analysis - Setup Complete! ✅

**Currently using: OpenAI GPT-4o Vision** (real AI analysis)

## Option 1: OpenAI Vision API (Easiest)

**Best for:** Quick upgrade to real AI without complex setup

### Setup (10 minutes)

```bash
npm install openai
```

Create `.env`:
```bash
EXPO_PUBLIC_OPENAI_API_KEY=sk-your-key-here
```

Get API key: https://platform.openai.com/api-keys

Update `app/ai-analysis.tsx`:
```typescript
// Line 11: Change import
import { analyzeWithOpenAI } from '@/lib/realAIAnalysis';

// Line 112: Change function call
const analysis = await analyzeWithOpenAI(videoUri, selectedTechnique!);
```

### Pros & Cons

✅ Works in Expo Go
✅ Real AI vision analysis
✅ Best quality feedback
✅ Easy to set up
✅ No native dependencies

💰 Costs ~$0.01-0.03 per video
🌐 Requires internet
⚠️ Sends video to OpenAI

### Cost Estimate

- 100 analyses: $1-3
- 1,000 analyses: $10-30
- Free $5 credit for new accounts (~500 analyses)

---

## Option 2: MediaPipe + Development Build (Free)

**Best for:** Free, offline AI pose detection

### Requirements

- Can't use Expo Go (needs development build)
- 30-60 min setup time
- Requires EAS account (free)

### Setup

1. **Install EAS CLI:**
```bash
npm install -g eas-cli
eas login
```

2. **Configure project:**
```bash
eas build:configure
```

3. **Create development build:**
```bash
# Android (easier)
eas build --profile development --platform android

# iOS (requires Mac)
eas build --profile development --platform ios
```

4. **Enable MediaPipe in code:**

In `app/ai-analysis.tsx`:
```typescript
// Line 11: Uncomment
import { analyzeVideoWithPose } from '@/lib/videoAnalysis';

// Line 112: Change function call  
const analysis = await analyzeVideoWithPose(videoUri, selectedTechnique!);
```

### Pros & Cons

✅ Completely free forever
✅ Works offline
✅ Real pose detection (33 body points)
✅ Privacy-friendly (on-device)

⚠️ Can't use Expo Go anymore
⚠️ Longer setup time
⚠️ Less sophisticated than OpenAI
⚠️ Requires good lighting/angles

---

## Comparison

| Feature | Rule-Based | OpenAI Vision | MediaPipe |
|---------|-----------|---------------|-----------|
| **Working now** | ✅ Yes | No | No |
| **Cost** | $0 | ~$0.01/video | $0 |
| **Setup time** | ✅ Done | 10 min | 60 min |
| **Works in Expo Go** | ✅ Yes | ✅ Yes | ❌ No |
| **Real AI** | ❌ No | ✅ Yes (best) | ✅ Yes (good) |
| **Offline** | ✅ Yes | ❌ No | ✅ Yes |
| **Quality** | Good | Excellent | Very Good |

## Recommendation

**Now:** Keep rule-based (it works!)

**Next step:** Try OpenAI Vision
- Easiest to implement
- Test with $5 free credit (~500 analyses)
- See if quality justifies the cost
- Can always switch back

**Later:** Consider MediaPipe
- If cost becomes an issue
- If you want offline functionality
- If you're ready for development builds

## Quick Decision Guide

**Choose rule-based if:**
- Just want to test the app
- Don't have budget yet
- Users don't need perfect accuracy

**Choose OpenAI Vision if:**
- Want real AI ASAP
- Have small budget ($10-30/month)
- Don't mind internet requirement
- Want best quality feedback

**Choose MediaPipe if:**
- No budget at all
- Want offline functionality
- Ready to manage development builds
- Comfortable with more setup

---

## Testing Either Option

Both can run alongside rule-based:

```typescript
// Toggle between systems
const USE_OPENAI = false; // or true

const analysis = USE_OPENAI
  ? await analyzeWithOpenAI(videoUri, technique)  // OpenAI
  : await analyzeTechnique(videoUri, technique);   // Rules
```

Or make it a user choice (premium feature):

```typescript
const { isProUser } = useRevenueCat();

const analysis = isProUser
  ? await analyzeWithOpenAI(videoUri, technique)  // Premium
  : await analyzeTechnique(videoUri, technique);   // Free
```
