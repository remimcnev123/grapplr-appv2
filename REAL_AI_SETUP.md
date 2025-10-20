# Setting Up REAL AI Analysis

Currently, your app uses **rule-based analysis** (smart feedback but not actual AI vision). Here's how to upgrade to **real AI** that actually "sees" the technique.

## Why Current System Uses Rules

The current implementation (`lib/techniqueAnalysis.ts`):
- ✅ Works immediately for $0
- ✅ Gives helpful, technique-specific feedback
- ✅ Works offline
- ✅ No API setup needed
- ❌ Doesn't actually analyze the video frames
- ❌ Scores are randomized (65-95 range)

## Upgrade to Real AI Vision

### Option 1: OpenAI Vision (RECOMMENDED)

**Best for:** Actual AI analysis with detailed feedback

**Cost:** ~$0.01-0.03 per video (very affordable)

**Setup Steps:**

1. **Get OpenAI API Key**
   - Go to https://platform.openai.com/api-keys
   - Create account (if needed)
   - Click "Create new secret key"
   - Copy the key

2. **Add to your environment**
   ```bash
   # Create .env file
   echo "EXPO_PUBLIC_OPENAI_API_KEY=your_key_here" > .env
   ```

3. **Install OpenAI SDK**
   ```bash
   npm install openai expo-file-system
   ```

4. **Update AI Analysis screen**
   
   Edit `app/ai-analysis.tsx`:
   ```typescript
   // Change this line:
   import { analyzeTechnique } from '@/lib/techniqueAnalysis';
   
   // To this:
   import { analyzeWithOpenAI as analyzeTechnique } from '@/lib/realAIAnalysis';
   ```

5. **Test it!**
   ```bash
   npm start
   # Record a technique
   # Get REAL AI analysis!
   ```

**What you'll get:**
- Actual analysis of body positioning
- Specific feedback based on what AI sees
- Accurate scoring based on form
- Detailed technical advice

### Option 2: Google Cloud Vision (Free Tier)

**Best for:** Free testing with 1,000 requests/month

**Cost:** FREE (first 1,000 requests/month)

**Setup:**

1. **Enable Google Cloud Vision API**
   - Go to https://console.cloud.google.com/
   - Create project
   - Enable Vision API
   - Create API key

2. **Install SDK**
   ```bash
   npm install @google-cloud/vision
   ```

3. **Use for label detection**
   - Detects activities, poses, objects
   - Less sophisticated than OpenAI for BJJ
   - Good for proof of concept

### Option 3: MediaPipe Pose (100% Free)

**Best for:** Free pose detection without API costs

**Cost:** $0 (runs on-device)

**Setup:**

```bash
npm install @tensorflow/tfjs @tensorflow-models/pose-detection @tensorflow/tfjs-react-native expo-gl
```

**What it does:**
- Detects 33 body keypoints
- Tracks joint positions
- Calculates angles and distances
- 100% offline, no API costs

**Limitations:**
- Requires more code to interpret poses
- Need to build BJJ-specific logic
- Not as "intelligent" as GPT-4 Vision

## Implementation Comparison

| Method | Cost | Setup | Accuracy | Internet |
|--------|------|-------|----------|----------|
| Current (Rules) | $0 | ✅ Done | Basic | No |
| OpenAI Vision | $0.01/video | 10 min | Excellent | Yes |
| Google Vision | Free (1K/mo) | 20 min | Good | Yes |
| MediaPipe | $0 | 1 hour | Good | No |

## Quick Start: OpenAI Vision

Here's the fastest way to get real AI working:

### 1. Install Dependencies

```bash
npm install openai
```

### 2. Add API Key

Create `.env` file:
```bash
EXPO_PUBLIC_OPENAI_API_KEY=sk-your-actual-key-here
```

Add to `.gitignore`:
```bash
echo ".env" >> .gitignore
```

### 3. Update Analysis Import

In `app/ai-analysis.tsx`, change line 10:

**Before:**
```typescript
import { analyzeTechnique, getImprovementTips, TechniqueAnalysis } from '@/lib/techniqueAnalysis';
```

**After:**
```typescript
import { analyzeWithOpenAI, TechniqueAnalysis } from '@/lib/realAIAnalysis';
import { getImprovementTips } from '@/lib/techniqueAnalysis';

// Then in the code, change:
const analysis: TechniqueAnalysis = await analyzeWithOpenAI(video.uri, selectedTechnique!);
```

### 4. Test It

```bash
npm start
# Record a technique
# Wait ~3-5 seconds for AI analysis
# Get detailed, specific feedback!
```

## Cost Breakdown

### OpenAI Vision Pricing

**GPT-4o (Best):**
- $2.50 per 1 million input tokens
- ~$0.01-0.03 per video analysis
- Very detailed feedback

**GPT-4o-mini (Cheaper):**
- $0.150 per 1 million input tokens
- ~$0.003-0.01 per video
- Still very good quality

**Example costs:**
- 100 analyses = $1-3
- 1,000 analyses = $10-30
- 10,000 analyses = $100-300

For testing and MVP, this is very affordable!

## Hybrid Approach (SMART)

Use BOTH systems:

```typescript
// In app/ai-analysis.tsx
import { analyzeTechnique as analyzeWithRules } from '@/lib/techniqueAnalysis';
import { analyzeWithOpenAI } from '@/lib/realAIAnalysis';

const USE_AI_VISION = false; // Toggle this

const analysis = USE_AI_VISION 
  ? await analyzeWithOpenAI(video.uri, selectedTechnique!)
  : await analyzeWithRules(video.uri, selectedTechnique!);
```

**Benefits:**
- Test AI vision when you want
- Use free rules for development
- Switch to AI when you have budget
- Let users choose (premium feature!)

## Making it a Premium Feature

Smart monetization strategy:

```typescript
import { useRevenueCat } from '@/components/RevenueCatContext';

function AIAnalysis() {
  const { isProUser } = useRevenueCat();
  
  const analysis = isProUser
    ? await analyzeWithOpenAI(video.uri, technique) // Real AI for premium
    : await analyzeWithRules(video.uri, technique);  // Rules for free
}
```

**Marketing:**
- Free users: "Smart feedback system"
- Premium users: "AI-powered video analysis"
- Everyone wins!

## Video Frame Extraction (Advanced)

For better results, analyze multiple frames:

```bash
npm install expo-av expo-video-thumbnails
```

```typescript
import * as VideoThumbnails from 'expo-video-thumbnails';

async function extractFrames(videoUri: string, count: number = 3) {
  const duration = await getVideoDuration(videoUri);
  const frames = [];
  
  for (let i = 0; i < count; i++) {
    const time = (duration / count) * i;
    const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
      time: time * 1000,
    });
    frames.push(uri);
  }
  
  return frames;
}
```

Then analyze all frames for comprehensive feedback.

## Recommended Path

1. **Week 1:** Keep using rule-based (it works, it's free)
2. **Week 2:** Get OpenAI API key, test with GPT-4o-mini
3. **Week 3:** Test with real users, gather feedback
4. **Week 4:** Decide: keep AI, optimize, or make it premium

## Testing Without Spending Money

OpenAI gives $5 free credits to new accounts:
- That's ~500 video analyses!
- Plenty for testing and validating
- See if users find value in AI analysis

## Bottom Line

**Current system (rules):**
- ✅ Works great for MVP
- ✅ Gives helpful feedback
- ✅ Costs $0
- ❌ Not "real" AI vision

**Upgrade to OpenAI:**
- ✅ Real AI that sees the video
- ✅ Specific, accurate feedback
- ✅ Very affordable (~$0.01/video)
- ✅ 30 minutes to implement
- ❌ Costs money (but very little)

**My recommendation:** Start with rules, upgrade to OpenAI when you have 10+ daily active users who would pay for better analysis.

---

Want me to help you set up OpenAI Vision right now? Let me know! 🤖
