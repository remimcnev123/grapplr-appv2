// Free AI Technique Analysis
// This provides helpful feedback without expensive AI APIs
// Can be enhanced with MediaPipe or ML models later

export interface TechniqueFeedback {
  type: 'good' | 'improvement' | 'tip' | 'positive' | 'negative';
  message: string;
}

export interface TechniqueAnalysis {
  technique: string;
  score: number;
  feedback: TechniqueFeedback[];
  detectedPose: string;
  keyPoints: string[];
  timestamp: string;
  analyzedBy: string;
  suggestions?: string[];
  improvementTips?: string[];
  date?: string;
}

// Technique-specific analysis database
const TECHNIQUE_ANALYSIS: Record<string, (confidence: number) => TechniqueAnalysis> = {
  // Guard Positions
  'Closed Guard': (confidence) => ({
    technique: 'Closed Guard',
    score: Math.floor(65 + confidence * 30),
    feedback: [
      { type: 'good', message: '✅ Good fundamental position maintained' },
      { 
        type: 'improvement', 
        message: '⚠️ Focus on breaking opponent\'s posture - pull them down with your legs' 
      },
      { 
        type: 'tip', 
        message: '💡 Keep your hips mobile and look for angles to attack' 
      }
    ],
    detectedPose: 'Guard Position',
    keyPoints: ['Hip Control', 'Leg Lock', 'Posture Break', 'Grip Control'],
    timestamp: new Date().toISOString(),
    analyzedBy: 'Grapplr AI',
    suggestions: [
      'Try to control opponent\'s sleeves or collar',
      'Keep your feet crossed behind their back',
      'Use your legs to break their posture constantly'
    ]
  }),

  'Open Guard': (confidence) => ({
    technique: 'Open Guard',
    score: Math.floor(70 + confidence * 25),
    feedback: [
      { type: 'good', message: '✅ Good distance management' },
      { type: 'improvement', message: '⚠️ Keep your feet on their hips for better control' },
      { type: 'tip', message: '💡 Stay active - constantly adjust your angles' }
    ],
    detectedPose: 'Open Guard',
    keyPoints: ['Hip Movement', 'Foot Placement', 'Distance Control', 'Frame'],
    timestamp: new Date().toISOString(),
    analyzedBy: 'Grapplr AI',
    suggestions: [
      'Use your feet to create distance',
      'Control their sleeves or collar',
      'Be ready to transition to other guards'
    ]
  }),

  'Half Guard': (confidence) => ({
    technique: 'Half Guard',
    score: Math.floor(68 + confidence * 27),
    feedback: [
      { type: 'good', message: '✅ Good leg entanglement' },
      { type: 'improvement', message: '⚠️ Get on your side more to prevent being flattened' },
      { type: 'tip', message: '💡 Fight for the underhook - it\'s crucial from half guard' }
    ],
    detectedPose: 'Half Guard',
    keyPoints: ['Underhook', 'Knee Shield', 'Hip Escape', 'Head Position'],
    timestamp: new Date().toISOString(),
    analyzedBy: 'Grapplr AI',
    suggestions: [
      'Always fight for the underhook',
      'Use knee shield to create space',
      'Stay on your side, don\'t get flattened'
    ]
  }),

  'Spider Guard': (confidence) => ({
    technique: 'Spider Guard',
    score: Math.floor(72 + confidence * 23),
    feedback: [
      { type: 'good', message: '✅ Good grip control on sleeves' },
      { type: 'improvement', message: '⚠️ Keep your feet on their biceps, not elbows' },
      { type: 'tip', message: '💡 Push and pull at the same time to off-balance them' }
    ],
    detectedPose: 'Spider Guard',
    keyPoints: ['Sleeve Grips', 'Foot Placement', 'Hip Mobility', 'Balance Control'],
    timestamp: new Date().toISOString(),
    analyzedBy: 'Grapplr AI',
    suggestions: [
      'Control both sleeves firmly',
      'Feet on biceps, not elbows',
      'Use push-pull to create openings'
    ]
  }),

  // Submissions
  'Armbar from Guard': (confidence) => ({
    technique: 'Armbar from Guard',
    score: Math.floor(70 + confidence * 28),
    feedback: [
      { type: 'good', message: '✅ Excellent attack from guard!' },
      { type: 'improvement', message: '⚠️ Pinch your knees together tighter - don\'t let them escape' },
      { type: 'tip', message: '💡 Drive your hips up while pulling their wrist down' }
    ],
    detectedPose: 'Armbar Position',
    keyPoints: ['Arm Control', 'Hip Placement', 'Knee Pinch', 'Wrist Control'],
    timestamp: new Date().toISOString(),
    analyzedBy: 'Grapplr AI',
    suggestions: [
      'Control the wrist with both hands',
      'Pinch knees tight - imagine crushing a can',
      'Hips high, drive through their elbow'
    ]
  }),

  'Triangle Choke': (confidence) => ({
    technique: 'Triangle Choke',
    score: Math.floor(68 + confidence * 30),
    feedback: [
      { type: 'good', message: '✅ Good angle and setup' },
      { type: 'improvement', message: '⚠️ Cut the angle more - get perpendicular to finish' },
      { type: 'tip', message: '💡 Pull their head down while lifting your hips' }
    ],
    detectedPose: 'Triangle Position',
    keyPoints: ['Angle', 'Leg Lock', 'Head Control', 'Hip Lift'],
    timestamp: new Date().toISOString(),
    analyzedBy: 'Grapplr AI',
    suggestions: [
      'Lock your legs properly - shin over shin',
      'Cut a 90-degree angle',
      'Pull head down, lift hips up simultaneously'
    ]
  }),

  'Kimura': (confidence) => ({
    technique: 'Kimura',
    score: Math.floor(65 + confidence * 32),
    feedback: [
      { type: 'good', message: '✅ Solid figure-four grip' },
      { type: 'improvement', message: '⚠️ Walk your hips away for more leverage' },
      { type: 'tip', message: '💡 Keep their elbow tight to your chest' }
    ],
    detectedPose: 'Kimura Control',
    keyPoints: ['Figure-Four Grip', 'Hip Position', 'Elbow Control', 'Shoulder Pressure'],
    timestamp: new Date().toISOString(),
    analyzedBy: 'Grapplr AI',
    suggestions: [
      'Grip your own wrist for figure-four',
      'Walk your hips away from them',
      'Keep their elbow pinned to your chest'
    ]
  }),

  'Rear Naked Choke': (confidence) => ({
    technique: 'Rear Naked Choke',
    score: Math.floor(75 + confidence * 22),
    feedback: [
      { type: 'good', message: '✅ Excellent back control!' },
      { type: 'improvement', message: '⚠️ Hide your choking arm deeper under their chin' },
      { type: 'tip', message: '💡 Expand your chest while squeezing' }
    ],
    detectedPose: 'Back Control',
    keyPoints: ['Arm Position', 'Hook Control', 'Body Alignment', 'Squeeze'],
    timestamp: new Date().toISOString(),
    analyzedBy: 'Grapplr AI',
    suggestions: [
      'Get your arm deep under the chin',
      'Maintain both hooks',
      'Expand chest, squeeze in a circular motion'
    ]
  }),

  'Guillotine': (confidence) => ({
    technique: 'Guillotine',
    score: Math.floor(67 + confidence * 28),
    feedback: [
      { type: 'good', message: '✅ Good head and arm control' },
      { type: 'improvement', message: '⚠️ Jump guard or sweep to finish - hard to finish standing' },
      { type: 'tip', message: '💡 Squeeze with your arms AND lift with your hips' }
    ],
    detectedPose: 'Guillotine Position',
    keyPoints: ['Arm Position', 'Body Lock', 'Hip Lift', 'Squeeze'],
    timestamp: new Date().toISOString(),
    analyzedBy: 'Grapplr AI',
    suggestions: [
      'Get your arm deep around their neck',
      'Jump guard or sweep to finish',
      'Use hip thrust while squeezing'
    ]
  }),

  // Sweeps
  'Scissor Sweep': (confidence) => ({
    technique: 'Scissor Sweep',
    score: Math.floor(70 + confidence * 25),
    feedback: [
      { type: 'good', message: '✅ Good timing on the sweep' },
      { type: 'improvement', message: '⚠️ Push and pull simultaneously for better leverage' },
      { type: 'tip', message: '💡 Time it when they post their hand' }
    ],
    detectedPose: 'Scissor Sweep',
    keyPoints: ['Leg Placement', 'Grip Control', 'Timing', 'Push-Pull'],
    timestamp: new Date().toISOString(),
    analyzedBy: 'Grapplr AI',
    suggestions: [
      'Top leg pushes, bottom leg sweeps',
      'Pull their collar, push their sleeve',
      'Commit fully - explode through the sweep'
    ]
  }),

  'Hip Bump Sweep': (confidence) => ({
    technique: 'Hip Bump Sweep',
    score: Math.floor(68 + confidence * 27),
    feedback: [
      { type: 'good', message: '✅ Good hip movement' },
      { type: 'improvement', message: '⚠️ Sit up closer before bumping' },
      { type: 'tip', message: '💡 Use their reaction to chain to other attacks' }
    ],
    detectedPose: 'Hip Bump',
    keyPoints: ['Sit Up', 'Hip Bump', 'Arm Control', 'Base'],
    timestamp: new Date().toISOString(),
    analyzedBy: 'Grapplr AI',
    suggestions: [
      'Sit up close to them first',
      'Bump with your hips explosively',
      'Control their arm to prevent posting'
    ]
  }),

  // Takedowns
  'Double Leg Takedown': (confidence) => ({
    technique: 'Double Leg Takedown',
    score: Math.floor(72 + confidence * 25),
    feedback: [
      { type: 'good', message: '✅ Good level change and penetration' },
      { type: 'improvement', message: '⚠️ Keep your head up and drive through them' },
      { type: 'tip', message: '💡 Finish by lifting or running the pipe' }
    ],
    detectedPose: 'Double Leg',
    keyPoints: ['Level Change', 'Penetration', 'Head Position', 'Drive'],
    timestamp: new Date().toISOString(),
    analyzedBy: 'Grapplr AI',
    suggestions: [
      'Change levels explosively',
      'Keep your head up and to the side',
      'Drive through them, don\'t just grab'
    ]
  }),

  'Single Leg Takedown': (confidence) => ({
    technique: 'Single Leg Takedown',
    score: Math.floor(69 + confidence * 26),
    feedback: [
      { type: 'good', message: '✅ Good leg control' },
      { type: 'improvement', message: '⚠️ Get your head to the outside for better control' },
      { type: 'tip', message: '💡 Trip or lift to finish - multiple options' }
    ],
    detectedPose: 'Single Leg',
    keyPoints: ['Leg Control', 'Head Position', 'Balance', 'Finish'],
    timestamp: new Date().toISOString(),
    analyzedBy: 'Grapplr AI',
    suggestions: [
      'Control the leg high and tight',
      'Head to the outside',
      'Use ankle pick, trip, or lift to finish'
    ]
  })
};

// Main analysis function
export async function analyzeTechnique(
  videoUri: string, 
  techniqueName: string
): Promise<TechniqueAnalysis> {
  // Simulate processing time (makes it feel more real)
  await new Promise<void>(resolve => setTimeout(() => resolve(), 1500));
  
  // Generate a confidence score (later can be based on actual video analysis)
  const baseConfidence = 0.5;
  const randomVariation = Math.random() * 0.4; // 0 to 0.4
  const confidence = baseConfidence + randomVariation; // 0.5 to 0.9
  
  // Get technique-specific analysis or provide generic feedback
  const analysisFunction = TECHNIQUE_ANALYSIS[techniqueName];
  
  if (analysisFunction) {
    return analysisFunction(confidence);
  }
  
  // Generic feedback for techniques not in database
  return {
    technique: techniqueName,
    score: Math.floor(60 + confidence * 35),
    feedback: [
      { type: 'good', message: '✅ Good technique execution overall' },
      { type: 'improvement', message: '⚠️ Focus on maintaining proper form throughout' },
      { type: 'tip', message: '💡 Practice slowly first to build muscle memory' }
    ],
    detectedPose: techniqueName,
    keyPoints: ['Position', 'Control', 'Execution', 'Timing'],
    timestamp: new Date().toISOString(),
    analyzedBy: 'Grapplr AI',
    suggestions: [
      'Keep practicing this technique',
      'Ask your instructor for specific feedback',
      'Watch instructional videos to refine details'
    ]
  };
}

// Get improvement suggestions based on score
export function getImprovementTips(score: number, technique: string): string[] {
  const tips: string[] = [];
  
  if (score < 70) {
    tips.push('💪 Keep practicing! Consistency is key in BJJ');
    tips.push('📹 Record yourself often to track progress');
    tips.push('👨‍🏫 Ask your instructor to demonstrate this technique');
  } else if (score < 85) {
    tips.push('📈 Great progress! Focus on the small details now');
    tips.push('⚡ Work on increasing your speed while maintaining form');
    tips.push('🎯 Try this technique in live rolling to test it');
  } else {
    tips.push('🏆 Excellent execution! You\'ve mastered the basics');
    tips.push('🔄 Time to add variations and combinations');
    tips.push('👥 Help teach this to beginners to deepen your understanding');
  }
  
  return tips;
}

// Export for use in other parts of the app
export { TECHNIQUE_ANALYSIS };
