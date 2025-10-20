export type Technique = {
  id: string;
  name: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  whenToUse: string;
  videoUrl: string;
  keyPoints: string[];
};

export const TECHNIQUES: Technique[] = [
  // Submissions
  {
    id: 'sub1',
    name: 'Armbar from Guard',
    category: 'Submissions',
    difficulty: 'Beginner',
    description: 'A fundamental submission that hyperextends the elbow joint. One of the most high-percentage submissions in BJJ, effective from multiple positions.',
    whenToUse: 'When opponent postures up in your closed guard, or when you catch their arm extended. Also effective when transitioning from mount or side control.',
    videoUrl: 'https://youtu.be/pQ43Oy5k9yQ?si=qfBEUMKTcIzPowsO',
    keyPoints: [
      'Control the wrist with both hands',
      'Break posture by pulling opponent down',
      'Swing leg over head and pinch knees',
      'Hips up, thumbs to the sky for finish'
    ]
  },
  {
    id: 'sub2',
    name: 'Triangle Choke',
    category: 'Submissions',
    difficulty: 'Intermediate',
    description: 'A powerful blood choke using your legs to compress the carotid arteries. Works by creating a triangle shape with one arm and opponent\'s neck inside.',
    whenToUse: 'Perfect when opponent puts arm across your body in guard, or when defending a stack pass. Also available from rubber guard and various top positions.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'One arm in, one arm out position',
      'Shin across back of neck, lock triangle',
      'Cut angle 45 degrees to the side',
      'Pull head down and squeeze knees together'
    ]
  },
  {
    id: 'sub3',
    name: 'Rear Naked Choke',
    category: 'Submissions',
    difficulty: 'Beginner',
    description: 'The most dominant submission in grappling. A blood choke applied from back control that is extremely difficult to escape once properly locked.',
    whenToUse: 'From back control with both hooks in. Considered the ultimate position in BJJ. Also available as a last-resort from turtle or during scrambles.',
    videoUrl: 'https://youtu.be/erP2JxvVn-E?si=QBA82NeLsR-UOeOG',
    keyPoints: [
      'Secure back control with both hooks',
      'Slide choking arm under chin',
      'Connect hands (palm to bicep or gable grip)',
      'Expand chest and squeeze elbows together'
    ]
  },
  {
    id: 'sub4',
    name: 'Kimura',
    category: 'Submissions',
    difficulty: 'Intermediate',
    description: 'A shoulder lock named after Masahiko Kimura. Extremely versatile submission and control position that can be used for sweeps and transitions.',
    whenToUse: 'When opponent posts hand on mat, reaches for underhook, or frames against your body. Available from virtually every position in grappling.',
    videoUrl: 'https://youtu.be/Rc9Rj1t0JeM?si=K_3cs70JBiDwDJ1v',
    keyPoints: [
      'Figure-four grip on opponent\'s wrist and arm',
      'Keep their elbow tight to their body',
      'Lift their hand towards their head',
      'Use as position to sweep if they defend'
    ]
  },

  // Escapes
  {
    id: 'esc1',
    name: 'Bridge and Shrimp from Mount',
    category: 'Escapes',
    difficulty: 'Beginner',
    description: 'The fundamental escaping movement in BJJ. Creates space and allows you to recover guard from mount bottom position.',
    whenToUse: 'When mounted and need to create space. First step in any mount escape sequence. Essential for white belts to master immediately.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Trap arm and leg on same side',
      'Bridge explosively to create space',
      'Shrimp hip out to make angle',
      'Insert knee shield and recover guard'
    ]
  },
  {
    id: 'esc2',
    name: 'Elbow Escape from Side Control',
    category: 'Escapes',
    difficulty: 'Beginner',
    description: 'Core defensive technique to escape side control bottom. Uses framing and shrimping to recover guard position.',
    whenToUse: 'When stuck in side control bottom and need to prevent mount or submission. Works against most side control variations.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Frame on hip and neck/chin',
      'Shrimp away to create space',
      'Insert knee between you and opponent',
      'Recover closed or open guard'
    ]
  },

  // Sweeps
  {
    id: 'swp1',
    name: 'Scissor Sweep',
    category: 'Sweeps',
    difficulty: 'Beginner',
    description: 'Classic closed guard sweep using a scissoring leg motion. One of the first sweeps taught in most BJJ academies.',
    whenToUse: 'When opponent is kneeling in your closed guard with upright posture. Works especially well when they lean forward or put weight on one side.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Break posture and control sleeve and collar',
      'One leg across chest, one leg behind knee',
      'Pull with arms while scissoring legs',
      'Come up to mount or side control'
    ]
  },
  {
    id: 'swp2',
    name: 'Flower Sweep',
    category: 'Sweeps',
    difficulty: 'Intermediate',
    description: 'Dynamic sweep from closed guard that creates a rolling motion. Highly effective when combined with submission attempts.',
    whenToUse: 'When opponent posts hand on mat to defend armbar. Also works when they try to stand up from guard. Chains well with other attacks.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Control one sleeve with both hands',
      'Lift opponent with legs and arms',
      'Swing your leg over their back',
      'Roll them over into mount'
    ]
  },

  // Takedowns
  {
    id: 'td1',
    name: 'Double Leg Takedown',
    category: 'Takedowns',
    difficulty: 'Beginner',
    description: 'Fundamental wrestling takedown. Explosive technique that works in gi and no-gi, with variations for different scenarios.',
    whenToUse: 'When opponent is standing square. Essential for no-gi and MMA. Changes level and penetrates deep under center of gravity.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Change levels by dropping hips',
      'Penetration step between legs',
      'Lock hands behind both knees',
      'Drive forward and lift to finish'
    ]
  },
  {
    id: 'td2',
    name: 'Single Leg Takedown',
    category: 'Takedowns',
    difficulty: 'Intermediate',
    description: 'Versatile wrestling takedown with many finish variations. Safer than double leg and works well with gi grips.',
    whenToUse: 'When opponent is in staggered stance or defending double leg. Multiple finishes available depending on their defense.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Snap head down and penetrate low',
      'Wrap leg with both arms',
      'Keep your head on outside',
      'Finish with run-the-pipe, trip, or dump'
    ]
  },

  // Guard Passes
  {
    id: 'pass1',
    name: 'Toreando Pass',
    category: 'Guard Passes',
    difficulty: 'Intermediate',
    description: 'Dynamic standing pass that works by redirecting opponent\'s legs. Fast-paced and effective against most guard types.',
    whenToUse: 'Against open guard when you want to pass quickly. Especially effective in no-gi and when opponent has active feet.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Control both pant legs or ankles',
      'Throw legs to one side',
      'Immediately step around and control',
      'Secure side control or knee on belly'
    ]
  },
  {
    id: 'pass2',
    name: 'Knee Slice Pass',
    category: 'Guard Passes',
    difficulty: 'Beginner',
    description: 'Pressure pass that slices knee through opponent\'s guard. One of the most reliable passes in BJJ, works in all situations.',
    whenToUse: 'Against half guard, butterfly guard, or open guard. Essential bread-and-butter pass that every belt level uses.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Control far arm and collar/head',
      'Slice knee across to cut guard',
      'Keep weight on opponent, drive shoulder',
      'Slide to side control'
    ]
  },

  // Control Positions
  {
    id: 'ctrl1',
    name: 'Knee on Belly',
    category: 'Control Positions',
    difficulty: 'Intermediate',
    description: 'Dominant position that applies crushing pressure. Allows for quick transitions to mount, submissions, or other attacks.',
    whenToUse: 'After passing guard or when opponent escapes side control. Great for wearing opponent down and setting up submissions.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Place knee on solar plexus/belly',
      'Far foot posted for base',
      'Control collar and belt/pants',
      'Stay tight to prevent escape'
    ]
  },
  {
    id: 'ctrl2',
    name: 'Back Control',
    category: 'Control Positions',
    difficulty: 'Advanced',
    description: 'The most dominant position in grappling. Maximum control with many submission options and opponent can\'t see your attacks.',
    whenToUse: 'When opponent turns away, during scrambles, or after taking mount. Worth 4 points in IBJJF competition rules.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Both hooks in (or body triangle)',
      'Seatbelt grip (over and under arms)',
      'Chest to back pressure',
      'Hide choking arm to set up RNC'
    ]
  },

  // Additional Submissions
  {
    id: 'sub5',
    name: 'D\'Arce Choke',
    category: 'Submissions',
    difficulty: 'Advanced',
    description: 'A powerful front headlock choke that works from many positions. Similar to anaconda choke but with arm on opposite side.',
    whenToUse: 'When opponent shoots for takedown, from turtle position, or when defending guillotine. Works great in scrambles.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Control head and one arm',
      'Thread arm under neck and far armpit',
      'Lock hands and squeeze elbows together',
      'Drive pressure into neck while expanding chest'
    ]
  },
  {
    id: 'sub6',
    name: 'Omoplata',
    category: 'Submissions',
    difficulty: 'Advanced',
    description: 'A shoulder lock using your legs to trap opponent\'s arm. Can also be used as a sweep if they defend.',
    whenToUse: 'From closed guard when opponent postures with hand on mat. Also from triangle defense or when transitioning positions.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Swing leg over trapped arm and shoulder',
      'Break posture down to mat',
      'Sit up and control opponent\'s hip',
      'Lift their elbow while driving forward'
    ]
  },

  // Additional Escapes
  {
    id: 'esc3',
    name: 'Granby Roll',
    category: 'Escapes',
    difficulty: 'Intermediate',
    description: 'Dynamic escaping technique using a backward roll. Creates distance and reverses position in scrambles.',
    whenToUse: 'When opponent has turtle or when escaping back control. Essential for no-gi and wrestling-based positions.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Tuck chin and look at hip',
      'Roll over shoulder diagonally',
      'Use momentum to create separation',
      'Come up facing opponent or take their back'
    ]
  },
  {
    id: 'esc4',
    name: 'Back Escape - Hip Escape',
    category: 'Escapes',
    difficulty: 'Intermediate',
    description: 'Systematic escape from back control. Focus on removing hooks one at a time while protecting neck.',
    whenToUse: 'When opponent has back control. Must defend choke attempts while working escape sequence.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Hands protect neck at all times',
      'Clear bottom hook first',
      'Hip escape to create angle',
      'Turn into opponent to escape to guard'
    ]
  },

  // Additional Sweeps
  {
    id: 'swp3',
    name: 'Butterfly Sweep',
    category: 'Sweeps',
    difficulty: 'Beginner',
    description: 'Fundamental sweep from butterfly guard using leg lift and underhook. Very high percentage technique.',
    whenToUse: 'From butterfly guard when opponent is kneeling or standing. Works especially well in gi and no-gi.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Get underhook and control arm',
      'Butterfly hook behind knee',
      'Lift with hook while pulling down',
      'Come up to mount or side control'
    ]
  },
  {
    id: 'swp4',
    name: 'X-Guard Sweep',
    category: 'Sweeps',
    difficulty: 'Advanced',
    description: 'Technical sweep from X-guard using leg control. Gives you multiple options to attack or sweep.',
    whenToUse: 'When opponent is standing in your guard. Excellent for smaller grapplers against larger opponents.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Hook one leg between theirs',
      'Other leg hooks behind knee',
      'Control ankle or pant leg',
      'Extend legs to off-balance and sweep'
    ]
  },

  // Additional Takedowns
  {
    id: 'td3',
    name: 'Uchi Mata (Inner Thigh Throw)',
    category: 'Takedowns',
    difficulty: 'Advanced',
    description: 'Judo throw that lifts opponent using your hip and leg. Spectacular when executed properly.',
    whenToUse: 'When you have strong collar and sleeve control. Works best when opponent is stepping forward.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Get strong grips on collar and sleeve',
      'Turn your back to opponent',
      'Swing leg between their legs',
      'Lift and throw over your hip'
    ]
  },

  // Additional Guard Passes
  {
    id: 'pass3',
    name: 'Stack Pass',
    category: 'Guard Passes',
    difficulty: 'Intermediate',
    description: 'Pressure pass that stacks opponent on their shoulders. Very effective against flexible guards.',
    whenToUse: 'Against closed guard or when opponent plays open guard. Great for heavier grapplers.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Control both legs or hips',
      'Walk feet up and drive knees to shoulders',
      'Keep weight heavy on opponent',
      'Circle around to side control'
    ]
  },
  {
    id: 'pass4',
    name: 'Leg Drag Pass',
    category: 'Guard Passes',
    difficulty: 'Intermediate',
    description: 'Dynamic pass that redirects opponent\'s legs across their body. Fast and modern technique.',
    whenToUse: 'Against open guard, especially De La Riva or single leg X. Very effective in no-gi.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Control opponent\'s knee and ankle',
      'Drag leg across their body',
      'Step over dragged leg',
      'Secure crossface and move to side'
    ]
  },

  // Additional Control Positions
  {
    id: 'ctrl3',
    name: 'North-South Position',
    category: 'Control Positions',
    difficulty: 'Intermediate',
    description: 'Top control position with chest to chest. Many submission options and very smothering.',
    whenToUse: 'When transitioning from side control or after passing guard. Great for setting up chokes.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Chest to chest with head past theirs',
      'Hips low and wide base',
      'Control both arms or head',
      'Use for kimura, arm crush, or north-south choke'
    ]
  },
  {
    id: 'ctrl4',
    name: 'S-Mount',
    category: 'Control Positions',
    difficulty: 'Advanced',
    description: 'Modified mount with one leg up. Perfect for armbar attacks and very controlling.',
    whenToUse: 'From full mount when hunting for armbar. Prevents opponent from bridging and escaping.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Start from full mount',
      'Bring one knee up next to head',
      'Other leg stays across body',
      'Maintain low posture and control arm'
    ]
  },

  // Additional Submissions
  {
    id: 'sub7',
    name: 'Heel Hook',
    category: 'Submissions',
    difficulty: 'Advanced',
    description: 'Devastating leg lock that attacks the heel and knee. Extremely dangerous - must be practiced carefully.',
    whenToUse: 'From leg entanglements in no-gi. Illegal in gi competition. Requires proper training to apply safely.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Control leg with both arms',
      'Secure hip position',
      'Rotate heel away from centerline',
      'Apply gradually - very dangerous'
    ]
  },
  {
    id: 'sub8',
    name: 'Ezekiel Choke',
    category: 'Submissions',
    difficulty: 'Beginner',
    description: 'Simple choke using your own gi sleeve. Can be done from mount or closed guard.',
    whenToUse: 'From mount or inside closed guard. Works great when opponent turtles or defends other attacks.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Feed hand deep into gi sleeve',
      'Other hand goes behind neck',
      'Blade of wrist on throat',
      'Pull hands together and squeeze'
    ]
  },

  // Additional Guard Passes
  {
    id: 'pass5',
    name: 'X-Pass',
    category: 'Guard Passes',
    difficulty: 'Intermediate',
    description: 'Dynamic pass where you step over one leg while controlling the other. Very effective in no-gi.',
    whenToUse: 'Against open guard or half guard. Creates immediate side control opportunity.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Control far leg',
      'Step over near leg',
      'Drive shoulder down',
      'Secure crossface and side control'
    ]
  },
  {
    id: 'pass6',
    name: 'Long Step Pass',
    category: 'Guard Passes',
    difficulty: 'Beginner',
    description: 'Fundamental standing pass where you control both legs and step around. Simple but effective.',
    whenToUse: 'When standing in closed or open guard. Great for beginners to understand passing principles.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Stand up and break guard',
      'Control both legs together',
      'Take big step around legs',
      'Drive to side control'
    ]
  },

  // Additional Takedowns
  {
    id: 'td4',
    name: 'Ankle Pick',
    category: 'Takedowns',
    difficulty: 'Intermediate',
    description: 'Wrestling takedown that attacks opponent\'s lead ankle. Quick and unexpected.',
    whenToUse: 'When opponent has high posture or reaches. Works well in both gi and no-gi.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Drop level and reach for ankle',
      'Pull ankle up and forward',
      'Drive shoulder into their leg',
      'Follow through to top position'
    ]
  },
  {
    id: 'td5',
    name: 'Osoto Gari (Major Outer Reap)',
    category: 'Takedowns',
    difficulty: 'Beginner',
    description: 'Classic judo throw. Reap opponent\'s leg while pushing their upper body backward.',
    whenToUse: 'When opponent has weight on back foot. One of the highest percentage throws in BJJ.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Get strong collar and sleeve grips',
      'Off-balance opponent backward',
      'Reap back leg with yours',
      'Drive chest forward while sweeping'
    ]
  },

  // Additional Escapes
  {
    id: 'esc5',
    name: 'Turtle Escape',
    category: 'Escapes',
    difficulty: 'Beginner',
    description: 'Safe defensive position that allows you to recover guard or stand up.',
    whenToUse: 'When being passed or after failed takedown. Protects you from submissions while you reset.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Elbows tight to knees',
      'Head down and protected',
      'Stay heavy on hands and knees',
      'Look for chance to sit to guard or stand'
    ]
  },

  // Additional Sweeps
  {
    id: 'swp5',
    name: 'Hook Sweep',
    category: 'Sweeps',
    difficulty: 'Beginner',
    description: 'Simple sweep from closed guard using leg hook. One of the first sweeps beginners learn.',
    whenToUse: 'From closed guard when opponent posts on one hand. Very high percentage for beginners.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Control opponent\'s arm on one side',
      'Hook their leg on same side',
      'Roll to hooked side',
      'Come up to mount or side control'
    ]
  },
  {
    id: 'swp6',
    name: 'Lumberjack Sweep',
    category: 'Sweeps',
    difficulty: 'Intermediate',
    description: 'Sweep from half guard that dumps opponent forward. Great when they\'re defending other attacks.',
    whenToUse: 'From half guard when opponent is on their knees. Especially good in gi.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Underhook on trapped leg side',
      'Grab far ankle or pant leg',
      'Roll opponent forward over you',
      'Come up on top'
    ]
  },

  // Additional Control Position
  {
    id: 'ctrl5',
    name: 'Closed Guard',
    category: 'Control Positions',
    difficulty: 'Beginner',
    description: 'Fundamental guard position where you lock your legs around opponent. Many attacks from here.',
    whenToUse: 'When on bottom and want to control opponent. Safe position with many sweeps and submissions.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    keyPoints: [
      'Legs locked around waist',
      'Control posture with grips',
      'Keep opponent broken down',
      'Attack with sweeps and submissions'
    ]
  }
];

export const CATEGORIES = [
  { name: 'Submissions', icon: 'hand-left', color: '#EF4444' },
  { name: 'Escapes', icon: 'exit', color: '#10B981' },
  { name: 'Sweeps', icon: 'arrow-undo', color: '#F59E0B' },
  { name: 'Takedowns', icon: 'arrow-down-circle', color: '#3B82F6' },
  { name: 'Guard Passes', icon: 'chevron-forward-circle', color: '#8B5CF6' },
  { name: 'Control Positions', icon: 'lock-closed', color: '#EC4899' }
];
