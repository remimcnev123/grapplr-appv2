// Real AI Analysis using OpenAI Vision API
// Cost: ~$0.01-0.03 per video analysis

import { TechniqueAnalysis, TechniqueFeedback } from './techniqueAnalysis';
import * as VideoThumbnails from 'expo-video-thumbnails';
import { readAsStringAsync, deleteAsync } from 'expo-file-system/legacy';
import Constants from 'expo-constants';

// OpenAI API configuration
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

// Log environment variable status on module load
console.log('🔍 Raw env check:', process.env.EXPO_PUBLIC_OPENAI_API_KEY ? 'ENV VAR EXISTS' : 'ENV VAR MISSING');
console.log('🔍 Constants check:', Constants.expoConfig?.extra?.openaiApiKey ? 'CONSTANTS EXISTS' : 'CONSTANTS MISSING');

// Get API key from Constants (more reliable than process.env)
function getApiKey(): string {
  const key = Constants.expoConfig?.extra?.openaiApiKey || process.env.EXPO_PUBLIC_OPENAI_API_KEY || '';
  console.log('🔑 OpenAI Key Status:', key ? `Loaded (${key.substring(0, 10)}...)` : '❌ NOT LOADED');
  return key;
}

/**
 * Extract a frame from video for analysis
 */
async function extractVideoFrame(videoUri: string, timeInSeconds: number = 3): Promise<string> {
  try {
    // Extract thumbnail from video
    const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
      time: timeInSeconds * 1000,
      quality: 0.8,
    });
    
    // Read as base64
    const base64 = await readAsStringAsync(uri, {
      encoding: 'base64',
    });
    
    // Clean up thumbnail
    await deleteAsync(uri, { idempotent: true });
    
    return base64;
  } catch (error) {
    console.error('Error extracting frame:', error);
    throw error;
  }
}

/**
 * Analyze BJJ technique or roll using OpenAI Vision API
 */
export async function analyzeWithOpenAI(
  videoUri: string,
  techniqueName: string,
  isGeneralRoll: boolean = false
): Promise<TechniqueAnalysis> {
  try {
    // Extract frame from video
    const frameBase64 = await extractVideoFrame(videoUri, 3);
    
    // Create prompt based on analysis type
    const prompt = isGeneralRoll
      ? `You are a Brazilian Jiu-Jitsu black belt instructor analyzing a student's rolling (sparring) video.

IMPORTANT SCORING GUIDELINES:
- 90-100: Elite execution, competition-ready, minimal flaws
- 80-89: Strong fundamentals, good technique, minor improvements needed
- 70-79: Solid basics, clear understanding, some technical gaps
- 60-69: Developing skills, noticeable areas to improve
- 50-59: Beginner level, fundamental issues present
- Below 50: Major technical problems, needs significant work

Be FAIR and REALISTIC. Most practitioners should score 60-80. Reserve 90+ for truly exceptional technique.

Analyze this BJJ roll and provide feedback in this EXACT JSON format:
{
  "score": <number 0-100 based on guidelines above>,
  "feedback": [
    {"type": "good", "message": "SPECIFIC thing they did well with timestamp/moment (e.g., 'At 0:15, your hip escape created perfect distance')"},
    {"type": "good", "message": "Another SPECIFIC positive with details (e.g., 'Your grip fighting at 0:32 prevented their pass')"},
    {"type": "improvement", "message": "SPECIFIC area to improve with actionable fix (e.g., 'Your elbows flared out at 0:45 - keep them tight to prevent arm bars')"},
    {"type": "improvement", "message": "Another SPECIFIC improvement with why it matters (e.g., 'Posture broke at 1:02 - stay upright in guard to avoid sweeps')"},
    {"type": "tip", "message": "ACTIONABLE pro tip for their skill level (e.g., 'Drill hip escapes 10 reps daily to improve your defensive movement')"}
  ],
  "keyPoints": ["Specific observation about their technique", "Specific observation about positioning", "Specific observation about decision-making"],
  "suggestions": ["Specific drill with reps/duration (e.g., 'Practice guard retention drills 3x/week, 5 minutes each')", "Specific technique to study (e.g., 'Watch videos on maintaining posture in closed guard')"]
}

Analyze with SPECIFIC DETAILS:
1. Positioning: Where were they strong/weak? What positions did they achieve/lose?
2. Movement quality: Were transitions smooth or rushed? Did they create angles?
3. Defense vs Offense: Did they balance attacking and defending appropriately?
4. Pressure and base: Did they maintain good base? Apply effective pressure?
5. Technique execution: What specific techniques did they attempt? How clean was execution?
6. Decision-making: Did they make smart choices for their position?
7. Energy management: Did they pace themselves or gas out?

Be SPECIFIC, CONSTRUCTIVE, and PERSONALIZED to what you see in THIS video.`
      : `You are a Brazilian Jiu-Jitsu black belt instructor analyzing a student's technique video.

The student is practicing: ${techniqueName}

IMPORTANT SCORING GUIDELINES:
- 90-100: Competition-level execution, textbook perfect, ready to teach others
- 80-89: Strong fundamentals, minor refinements needed, solid understanding
- 70-79: Good grasp of technique, clear room for improvement, practicing correctly
- 60-69: Learning phase, understands basics but execution needs work
- 50-59: Beginner execution, fundamental errors present
- Below 50: Major technical problems, needs coaching

Be FAIR and REALISTIC. Most practitioners learning a technique should score 60-80. Reserve 90+ for truly exceptional execution.

Analyze this BJJ technique and provide feedback in this EXACT JSON format:
{
  "score": <number 0-100 based on guidelines above>,
  "feedback": [
    {"type": "good", "message": "SPECIFIC thing they did correctly (e.g., 'Your grip placement on the collar was perfect - thumb inside, four fingers outside')"},
    {"type": "good", "message": "Another SPECIFIC positive (e.g., 'Your hip movement created the right angle for the sweep')"},
    {"type": "improvement", "message": "SPECIFIC fix with clear action (e.g., 'Your base was too narrow - widen your knees to 45 degrees for better stability')"},
    {"type": "improvement", "message": "Another SPECIFIC improvement (e.g., 'Your head position was too high - keep it tight to their chest to prevent the counter')"},
    {"type": "tip", "message": "ACTIONABLE pro tip (e.g., 'Drill this 20 reps daily, focusing on the hip movement before adding speed')"}
  ],
  "keyPoints": ["Specific detail about their execution", "Specific detail about their positioning", "Specific detail about their timing"],
  "suggestions": ["Specific drill with details (e.g., 'Practice this technique from standing, 10 reps each side, 3x per week')", "Specific focus area (e.g., 'Work on grip strength - use a gi pull-up bar for 3 sets of 10')"]
}

Analyze with SPECIFIC DETAILS for ${techniqueName}:
1. Setup and grips: Are their grips correct? Is the setup proper for this technique?
2. Body positioning: Is their posture, alignment, and base correct?
3. Weight distribution: Are they using their weight effectively?
4. Control points: Are they controlling the right grips, hooks, or frames?
5. Timing and sequence: Are the steps in the right order? Is timing smooth?
6. Common mistakes: Are they making typical errors for this technique?
7. Finish: Is the completion clean and controlled?

Be SPECIFIC, CONSTRUCTIVE, and PERSONALIZED to what you see in THIS video. Reference actual body positions, angles, and movements you observe.`;

    // Get API key at runtime
    const apiKey = getApiKey();
    if (!apiKey) {
      throw new Error('OpenAI API key is not configured. Please check your .env file.');
    }

    // Call OpenAI Vision API using fetch
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${frameBase64}`,
                  detail: 'high',
                },
              },
            ],
          },
        ],
        max_tokens: 1500,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', errorText);
      
      // Parse error for better messaging
      try {
        const errorData = JSON.parse(errorText);
        const errorCode = errorData.error?.code;
        const errorType = errorData.error?.type;
        
        if (errorCode === 'insufficient_quota' || errorType === 'insufficient_quota') {
          throw new Error('⚠️ OPENAI QUOTA EXCEEDED\n\n' +
            '💳 Add credits at: https://platform.openai.com/settings/organization/billing/overview\n' +
            '💰 Recommended: Add $5-10 for ~200-1000 analyses\n\n' +
            'Make sure you add credits to the SAME organization as your API key!');
        } else if (errorCode === 'invalid_api_key') {
          throw new Error('⚠️ INVALID OPENAI API KEY\n\n' +
            '🔑 Generate new key at: https://platform.openai.com/api-keys\n' +
            '📝 Update your .env file with the full key\n' +
            '🔄 Restart: npx expo start -c');
        }
      } catch (parseError) {
        // If JSON parse fails, use generic error
      }
      
      throw new Error('Failed to analyze with OpenAI');
    }

    const data = await response.json();

    // Parse the AI response
    let aiResponse = data.choices[0].message.content || '{}';
    
    // Remove markdown code blocks if present (```json ... ```)
    aiResponse = aiResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    console.log('🤖 AI Response (first 200 chars):', aiResponse.substring(0, 200));
    
    let parsed;
    try {
      parsed = JSON.parse(aiResponse);
    } catch (parseError) {
      console.error('JSON Parse error:', parseError);
      console.error('Raw response:', aiResponse);
      throw new Error('TECHNIQUE_NOT_RECOGNIZED');
    }
    
    // Check if technique was not recognized
    if (parsed.score === 0 || !parsed.feedback || parsed.feedback.length === 0) {
      throw new Error('TECHNIQUE_NOT_RECOGNIZED');
    }

    return {
      technique: isGeneralRoll ? 'General Roll' : techniqueName,
      score: parsed.score || 70,
      feedback: parsed.feedback || [],
      detectedPose: isGeneralRoll ? 'Rolling/Sparring' : techniqueName,
      keyPoints: parsed.keyPoints || [],
      timestamp: new Date().toISOString(),
      analyzedBy: 'OpenAI GPT-4o Vision',
      suggestions: parsed.suggestions || [],
    };
  } catch (error: any) {
    console.error('OpenAI analysis error:', error);
    throw new Error(error.message || 'Failed to analyze with AI. Please check your API key.');
  }
}

