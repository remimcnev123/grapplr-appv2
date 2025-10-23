# AI Coach Setup Guide

## Overview
The AI Coach feature uses **Hugging Face's free AI inference API** to generate personalized BJJ training plans based on your session data, rolling history, and AI analysis feedback.

## How It Works

The AI Coach:
1. ✅ Analyzes all your training sessions and rolls
2. ✅ Reviews your AI technique analysis history
3. ✅ Examines your win/loss record and submission patterns
4. ✅ Considers your current belt level and training goals
5. ✅ Generates a personalized 4-week training plan

## Free Tier (No API Key Required)

You can use the AI Coach **completely free** without an API key! However, you may experience:
- Rate limits (a few requests per hour)
- Slower response times during peak usage
- Occasional "model loading" delays

## Unlimited Access (Free Hugging Face API Key)

For unlimited, faster access, get a **free Hugging Face API key**:

### Step 1: Create a Free Account
1. Visit [https://huggingface.co/join](https://huggingface.co/join)
2. Sign up with email or GitHub
3. Verify your email address

### Step 2: Generate API Key
1. Go to [https://huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
2. Click **"New token"**
3. Name it "Grapplr AI Coach"
4. Select **"Read"** access (not "Write")
5. Click **"Generate"**
6. Copy your token (starts with `hf_...`)

### Step 3: Add to Grapplr
1. Open Grapplr app
2. Go to **More** > **AI Coach**
3. Tap **"Optional: Add Hugging Face API Key"**
4. Paste your token
5. Tap **"Generate Training Plan"**

## Privacy & Security

✅ **Your data stays with you**: All training data is stored locally on your device
✅ **API calls are secure**: Encrypted HTTPS connections only
✅ **No data sharing**: Hugging Face doesn't store your training data
✅ **Free forever**: Hugging Face's inference API is completely free

## AI Model Used

- **Model**: Mistral-7B-Instruct-v0.2
- **Provider**: Hugging Face Inference API
- **Type**: Open-source, instruction-tuned language model
- **Specialization**: Following instructions and generating structured responses

## Example Questions

- "How can I improve my guard game?"
- "What should I focus on for my next belt?"
- "How do I defend against submissions better?"
- "What drills should I do to improve my escapes?"
- "Am I ready to compete?"

## Troubleshooting

### "Generation Failed" Error
- **Rate limit**: Wait a few minutes or add API key
- **Network issue**: Check your internet connection
- **Model loading**: Try again in 30 seconds

### Plan Looks Generic
- **More training data needed**: Log at least 5-10 sessions for better personalization
- **Add AI analyses**: Record and analyze techniques for specific feedback
- **Be specific**: Ask detailed questions about particular skills

### API Key Not Working
- Make sure it starts with `hf_`
- Verify it has "Read" access
- Check it hasn't expired
- Try generating a new token

## Need Help?

Contact us at **grapplrz@gmail.com** with:
- Screenshot of the error
- Number of sessions logged
- Belt level and training experience

---

**Note**: The AI Coach provides training suggestions based on your data. Always consult with your coach for personalized, in-person instruction.
