# OpenAI Vision Setup

## What's Implemented

✅ OpenAI GPT-4o Vision integration
✅ Two analysis modes:
  - **General Roll**: Analyze overall rolling/sparring performance
  - **Specific Technique**: Detailed feedback on individual techniques
✅ Extracts frame from video for analysis
✅ Saves all analyses to local database with history

## Setup (5 minutes)

### 1. Get OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Sign up or log in
3. Click "Create new secret key"
4. Copy the key (starts with `sk-`)

### 2. Add to .env File

Create `.env` file in project root:

```bash
EXPO_PUBLIC_OPENAI_API_KEY=sk-your-actual-key-here
```

⚠️ **Important:** Add `.env` to `.gitignore` (already done)

### 3. Test It

```bash
npm start
# Open app → AI Analysis → Choose mode → Record/Upload video
```

## Cost

- **Per analysis**: ~$0.01-0.03
- **100 analyses**: $1-3
- **1,000 analyses**: $10-30
- **New accounts**: $5 free credit (~500 analyses)

## Features

### General Roll Analysis

Analyzes:
- Overall positioning and movement
- Transitions and flow
- Defensive/offensive balance
- Pressure and weight distribution
- Techniques attempted
- Energy management

### Specific Technique Analysis

Analyzes:
- Body positioning and alignment
- Weight distribution
- Control points (grips, hooks, etc.)
- Timing and execution
- Common mistakes for that technique

## How It Works

1. User selects mode (General Roll or Specific Technique)
2. Records or uploads video
3. System extracts frame at 3-second mark
4. Sends frame + prompt to OpenAI GPT-4o Vision
5. AI analyzes and returns:
   - Score (0-100)
   - What they did well
   - What needs improvement
   - Pro tips
   - Key focus areas
6. Saves to database with full history

## Example Responses

### General Roll

```
Score: 78/100

✅ Good guard retention when opponent attempted pass
✅ Nice transition from closed to open guard
⚠️ Leaving arms extended - risk of armbars
⚠️ Flat on back too much - need more hip movement
💡 Work on creating angles before attacking

Key Points:
- Defensive positioning solid
- Need more offensive initiative
- Watch arm positioning
```

### Specific Technique (Armbar)

```
Score: 85/100

✅ Excellent hip positioning - perpendicular to opponent
✅ Good control of the arm throughout
⚠️ Knee pinch could be tighter for better control
⚠️ Hips slightly low - elevate more for finish
💡 Pull wrist down while driving hips up simultaneously

Key Points:
- Angle is correct
- Control points good
- Finish execution needs work
```

## Troubleshooting

### "Failed to analyze with AI"

Check:
1. API key is correct in `.env` file
2. API key starts with `sk-`
3. You have credit in your OpenAI account
4. Internet connection is working

### "Please check your API key"

- Make sure `.env` file exists
- Restart dev server after adding API key
- Verify no extra spaces in API key

### Video upload fails

- Check camera/library permissions
- Try shorter video (< 30 seconds)
- Ensure good internet connection

## Usage Tips

1. **Record 10-15 seconds** - Enough for AI to see the technique
2. **Good lighting** - Helps AI see positions better
3. **Full body visible** - AI can see complete positioning
4. **Hold key positions** - Pause for 2-3 seconds at important moments
5. **Multiple angles** - Record same technique from different views

## Monitoring Costs

Check usage at: https://platform.openai.com/usage

Set spending limits at: https://platform.openai.com/account/limits

## Next Steps

- Test with different techniques
- Get user feedback on accuracy
- Adjust prompts if needed (in `lib/realAIAnalysis.ts`)
- Consider caching common analyses to reduce costs
