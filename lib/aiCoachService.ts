// AI Coach service using Hugging Face Inference API
// Free tier available at: https://huggingface.co/inference-api

import { Session } from '@/database/sessionsService';
import { StoredAnalysis } from './analysisStorage';
import { UserProfile } from '@/components/UserContext';

export interface TrainingPlan {
  weeklyFocus: string[];
  specificDrills: Array<{
    name: string;
    description: string;
    frequency: string;
    duration: string;
  }>;
  techniqueRecommendations: string[];
  weaknessesToAddress: string[];
  strengthsToBuildOn: string[];
  competitionReadiness?: string;
  nextBeltRequirements?: string;
}

/**
 * Generate a personalized training plan using Hugging Face API
 * Uses the free Mistral-7B-Instruct model via Hugging Face Inference API
 */
export async function generatePersonalizedPlan(
  userProfile: UserProfile,
  sessions: Session[],
  analyses: StoredAnalysis[],
  userQuestion: string,
  apiKey?: string
): Promise<TrainingPlan> {
  // Prepare training data summary
  const totalSessions = sessions.length;
  const totalRolls = sessions.reduce((sum, s) => sum + s.rolls.length, 0);
  const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const totalHours = Math.round(totalMinutes / 60);
  
  // Calculate win/loss record
  const wins = sessions.reduce((sum, s) => 
    sum + s.rolls.filter(r => r.result === 'win').length, 0
  );
  const losses = sessions.reduce((sum, s) => 
    sum + s.rolls.filter(r => r.result === 'loss').length, 0
  );
  const draws = sessions.reduce((sum, s) => 
    sum + s.rolls.filter(r => r.result === 'draw').length, 0
  );
  
  // Get most common submissions
  const allSubsByMe: string[] = [];
  const allSubsOnMe: string[] = [];
  sessions.forEach(s => {
    s.rolls.forEach(r => {
      allSubsByMe.push(...r.submissionsByMe);
      allSubsOnMe.push(...r.submissionsOnMe);
    });
  });
  
  const topSubmissions = getMostCommon(allSubsByMe, 5);
  const mostVulnerableTo = getMostCommon(allSubsOnMe, 5);
  
  // Get focus areas
  const allFocusAreas: string[] = [];
  sessions.forEach(s => allFocusAreas.push(...s.focusAreas));
  const commonFocusAreas = getMostCommon(allFocusAreas, 5);
  
  // Analyze AI feedback patterns
  const avgAnalysisScore = analyses.length > 0
    ? Math.round(analyses.reduce((sum, a) => sum + a.score, 0) / analyses.length)
    : 0;
  
  const analyzedTechniques = analyses.map(a => a.technique);
  const mostAnalyzedTechniques = getMostCommon(analyzedTechniques, 3);
  
  // Get common feedback themes from AI analyses
  const allFeedback: string[] = [];
  analyses.forEach(a => {
    try {
      const feedback = JSON.parse(a.feedback);
      if (Array.isArray(feedback)) {
        feedback.forEach((f: any) => {
          if (f.message) allFeedback.push(f.message);
        });
      }
    } catch (e) {
      // Skip invalid feedback
    }
  });
  
  // Build comprehensive prompt
  const prompt = buildCoachingPrompt(
    userProfile,
    {
      totalSessions,
      totalRolls,
      totalHours,
      wins,
      losses,
      draws,
      topSubmissions,
      mostVulnerableTo,
      commonFocusAreas,
      avgAnalysisScore,
      mostAnalyzedTechniques,
      recentFeedback: allFeedback.slice(0, 10)
    },
    userQuestion
  );

  // Call Hugging Face API
  try {
    const response = await callHuggingFaceAPI(prompt, apiKey);
    return parseTrainingPlan(response);
  } catch (error) {
    console.error('Error calling Hugging Face API:', error);
    // Return a fallback plan
    return generateFallbackPlan(userProfile, {
      totalSessions,
      wins,
      losses,
      topSubmissions,
      mostVulnerableTo,
      commonFocusAreas
    });
  }
}

/**
 * Call Hugging Face Inference API
 * Free tier: https://huggingface.co/inference-api
 * Model: mistralai/Mistral-7B-Instruct-v0.2 (free, no API key needed for basic usage)
 */
async function callHuggingFaceAPI(prompt: string, apiKey?: string): Promise<string> {
  const API_URL = 'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2';
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  // API key is optional for public models but recommended for better rate limits
  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`;
  }
  
  const response = await fetch(API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      inputs: prompt,
      parameters: {
        max_new_tokens: 1500,
        temperature: 0.7,
        top_p: 0.95,
        return_full_text: false
      }
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Hugging Face API error: ${error}`);
  }

  const data = await response.json();
  
  // Handle different response formats
  if (Array.isArray(data) && data[0]?.generated_text) {
    return data[0].generated_text;
  } else if (data.generated_text) {
    return data.generated_text;
  } else {
    throw new Error('Unexpected API response format');
  }
}

/**
 * Build the coaching prompt for the AI
 */
function buildCoachingPrompt(
  profile: UserProfile,
  stats: any,
  userQuestion: string
): string {
  return `You are an expert Brazilian Jiu-Jitsu coach creating a personalized training plan.

ATHLETE PROFILE:
- Name: ${profile.name}
- Current Rank: ${profile.belt}
- Gym: ${profile.gym}
- Training Since: ${profile.joinedDate}

TRAINING STATISTICS:
- Total Sessions: ${stats.totalSessions}
- Total Rolls: ${stats.totalRolls}
- Total Training Hours: ${stats.totalHours}
- Rolling Record: ${stats.wins}W - ${stats.losses}L - ${stats.draws}D (${stats.totalRolls > 0 ? Math.round((stats.wins / stats.totalRolls) * 100) : 0}% win rate)
- Most Successful Submissions: ${stats.topSubmissions.join(', ') || 'None yet'}
- Most Vulnerable To: ${stats.mostVulnerableTo.join(', ') || 'None recorded'}
- Common Focus Areas: ${stats.commonFocusAreas.join(', ') || 'None specified'}
- AI Analysis Average Score: ${stats.avgAnalysisScore}/100
- Most Analyzed Techniques: ${stats.mostAnalyzedTechniques.join(', ') || 'None yet'}

RECENT AI FEEDBACK HIGHLIGHTS:
${stats.recentFeedback.slice(0, 5).map((f: string, i: number) => `${i + 1}. ${f}`).join('\n')}

ATHLETE'S SPECIFIC QUESTION/GOAL:
"${userQuestion}"

Based on this data, create a comprehensive 4-week training plan in the following JSON format:
{
  "weeklyFocus": ["Week 1 focus", "Week 2 focus", "Week 3 focus", "Week 4 focus"],
  "specificDrills": [
    {
      "name": "Drill name",
      "description": "Detailed description of the drill",
      "frequency": "Times per week",
      "duration": "Minutes per session"
    }
  ],
  "techniqueRecommendations": ["Technique 1 to study/practice", "Technique 2", "etc"],
  "weaknessesToAddress": ["Specific weakness 1", "Weakness 2", "etc"],
  "strengthsToBuildOn": ["Strength 1 to leverage", "Strength 2", "etc"],
  "competitionReadiness": "Assessment of competition readiness",
  "nextBeltRequirements": "What to focus on for next belt promotion"
}

Provide ONLY the JSON response, no other text.`;
}

/**
 * Parse the AI response into a structured training plan
 */
function parseTrainingPlan(response: string): TrainingPlan {
  try {
    // Try to extract JSON from the response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        weeklyFocus: parsed.weeklyFocus || [],
        specificDrills: parsed.specificDrills || [],
        techniqueRecommendations: parsed.techniqueRecommendations || [],
        weaknessesToAddress: parsed.weaknessesToAddress || [],
        strengthsToBuildOn: parsed.strengthsToBuildOn || [],
        competitionReadiness: parsed.competitionReadiness,
        nextBeltRequirements: parsed.nextBeltRequirements
      };
    }
    throw new Error('No JSON found in response');
  } catch (error) {
    console.error('Error parsing training plan:', error);
    // Return basic structured plan from text
    return extractPlanFromText(response);
  }
}

/**
 * Extract plan information from unstructured text response
 */
function extractPlanFromText(text: string): TrainingPlan {
  // Basic extraction if JSON parsing fails
  return {
    weeklyFocus: ['Focus on fundamentals', 'Develop weak areas', 'Practice strong techniques', 'Test in rolling'],
    specificDrills: [
      {
        name: 'Positional Drilling',
        description: text.substring(0, 200),
        frequency: '3x per week',
        duration: '15 minutes'
      }
    ],
    techniqueRecommendations: ['Review based on your analysis feedback'],
    weaknessesToAddress: ['Check your AI analysis history for details'],
    strengthsToBuildOn: ['Continue developing your current skills'],
    competitionReadiness: 'See full AI response for details',
    nextBeltRequirements: 'Continue consistent training'
  };
}

/**
 * Generate a fallback plan if API fails
 */
function generateFallbackPlan(profile: UserProfile, stats: any): TrainingPlan {
  const winRate = stats.totalRolls > 0 ? (stats.wins / stats.totalRolls) * 100 : 0;
  
  return {
    weeklyFocus: [
      'Week 1: Defensive fundamentals & escapes',
      'Week 2: Guard retention & recovery',
      'Week 3: Submission defense & counters',
      'Week 4: Positional control & pressure'
    ],
    specificDrills: [
      {
        name: 'Guard Retention Drill',
        description: 'Practice maintaining guard against pressure passes. Focus on hip movement and frames.',
        frequency: '3x per week',
        duration: '10 minutes'
      },
      {
        name: 'Escape Sequences',
        description: 'Drill escapes from mount, side control, and back control. Chain multiple escapes together.',
        frequency: '3x per week',
        duration: '15 minutes'
      },
      {
        name: 'Submission Review',
        description: `Focus on your successful techniques: ${stats.topSubmissions.slice(0, 3).join(', ')}`,
        frequency: '2x per week',
        duration: '20 minutes'
      }
    ],
    techniqueRecommendations: [
      'Study fundamentals of positions you get caught in most',
      `Improve defense against: ${stats.mostVulnerableTo.slice(0, 3).join(', ')}`,
      'Learn systematic escapes for each major position',
      'Develop a consistent passing strategy'
    ],
    weaknessesToAddress: [
      stats.mostVulnerableTo.length > 0 ? `Getting submitted by ${stats.mostVulnerableTo[0]}` : 'Defensive positioning',
      winRate < 30 ? 'Overall rolling strategy and game plan' : 'Advanced techniques',
      'Recovery from bad positions'
    ],
    strengthsToBuildOn: [
      stats.topSubmissions.length > 0 ? `Your ${stats.topSubmissions[0]} is working well` : 'Fundamental movements',
      `${stats.totalSessions} training sessions shows strong dedication`,
      stats.commonFocusAreas.length > 0 ? `Consistent focus on ${stats.commonFocusAreas[0]}` : 'Developing focus areas'
    ],
    competitionReadiness: winRate > 50 
      ? 'You have a positive record - consider competing at your belt level' 
      : 'Focus on fundamentals for 2-3 more months before competing',
    nextBeltRequirements: `Continue training consistently. Work on defensive skills and develop 2-3 reliable techniques for ${profile.belt} level.`
  };
}

/**
 * Get most common items from an array
 */
function getMostCommon(arr: string[], count: number): string[] {
  const frequency: Record<string, number> = {};
  arr.forEach(item => {
    if (item) {
      frequency[item] = (frequency[item] || 0) + 1;
    }
  });
  
  return Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([item]) => item);
}
