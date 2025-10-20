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

Analyze this BJJ roll and provide feedback in this EXACT JSON format:
{
  "score": <number 0-100 overall performance>,
  "feedback": [
    {"type": "good", "message": "What they did well (specific moments/techniques)"},
    {"type": "good", "message": "Another positive aspect"},
    {"type": "improvement", "message": "What needs work (be specific)"},
    {"type": "improvement", "message": "Another area to improve"},
    {"type": "tip", "message": "Pro tip for next roll"}
  ],
  "keyPoints": ["Key observation 1", "Key observation 2", "Key observation 3"],
  "suggestions": ["Specific drill or focus area 1", "Specific drill or focus area 2"]
}

Analyze:
1. Positioning and movement quality
2. Transitions and flow
3. Defensive and offensive balance
4. Pressure and weight distribution
5. What techniques they attempted
6. Energy management and pacing

Be specific, constructive, and encouraging.`
      : `You are a Brazilian Jiu-Jitsu black belt instructor analyzing a student's technique video.

The student is practicing: ${techniqueName}

Analyze this BJJ technique and provide feedback in this EXACT JSON format:
{
  "score": <number 0-100>,
  "feedback": [
    {"type": "good", "message": "What they did well"},
    {"type": "good", "message": "Another positive"},
    {"type": "improvement", "message": "What needs improvement"},
    {"type": "improvement", "message": "Another improvement area"},
    {"type": "tip", "message": "Pro tip for mastery"}
  ],
  "keyPoints": ["Point 1", "Point 2", "Point 3"],
  "suggestions": ["Specific suggestion 1", "Specific suggestion 2"]
}

Focus on:
1. Body positioning and alignment
2. Weight distribution  
3. Control points (grips, hooks, etc.)
4. Timing and execution
5. Common mistakes for this technique

Be specific, constructive, and encouraging.`;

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

