import { getDatabase } from './db';
import { getAllSessions } from './sessionsService';

export type Badge = {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  requirement: string;
  category: 'training' | 'social' | 'achievement' | 'milestone';
};

export type UserBadge = {
  badgeId: string;
  earnedAt: string;
};

// All available badges
export const ALL_BADGES: Badge[] = [
  // Training Streaks
  {
    id: 'streak_3',
    name: 'Getting Started',
    description: 'Train 3 days in a row',
    icon: 'flame',
    color: '#F59E0B',
    requirement: '3 day training streak',
    category: 'training'
  },
  {
    id: 'streak_7',
    name: 'Week Warrior',
    description: 'Train 7 days in a row',
    icon: 'flame',
    color: '#EF4444',
    requirement: '7 day training streak',
    category: 'training'
  },
  {
    id: 'streak_30',
    name: 'Monthly Dedication',
    description: 'Train 30 days in a row',
    icon: 'flame',
    color: '#8B5CF6',
    requirement: '30 day training streak',
    category: 'training'
  },
  
  // Training Hours
  {
    id: 'hours_10',
    name: 'First 10',
    description: 'Complete 10 hours of training',
    icon: 'time',
    color: '#10B981',
    requirement: '10 total hours',
    category: 'training'
  },
  {
    id: 'hours_50',
    name: 'Half Century',
    description: 'Complete 50 hours of training',
    icon: 'time',
    color: '#3B82F6',
    requirement: '50 total hours',
    category: 'training'
  },
  {
    id: 'hours_100',
    name: 'Century Club',
    description: 'Complete 100 hours of training',
    icon: 'time',
    color: '#8B5CF6',
    requirement: '100 total hours',
    category: 'training'
  },
  {
    id: 'hours_500',
    name: 'Elite Athlete',
    description: 'Complete 500 hours of training',
    icon: 'trophy',
    color: '#F59E0B',
    requirement: '500 total hours',
    category: 'training'
  },
  
  // Sessions Count
  {
    id: 'sessions_1',
    name: 'First Roll',
    description: 'Log your first training session',
    icon: 'play-circle',
    color: '#10B981',
    requirement: '1 session logged',
    category: 'milestone'
  },
  {
    id: 'sessions_10',
    name: 'Regular',
    description: 'Log 10 training sessions',
    icon: 'calendar',
    color: '#3B82F6',
    requirement: '10 sessions logged',
    category: 'training'
  },
  {
    id: 'sessions_50',
    name: 'Dedicated',
    description: 'Log 50 training sessions',
    icon: 'calendar',
    color: '#8B5CF6',
    requirement: '50 sessions logged',
    category: 'training'
  },
  {
    id: 'sessions_100',
    name: 'Veteran',
    description: 'Log 100 training sessions',
    icon: 'calendar',
    color: '#EF4444',
    requirement: '100 sessions logged',
    category: 'training'
  },
  
  // Submissions
  {
    id: 'subs_1',
    name: 'First Tap',
    description: 'Record your first submission',
    icon: 'hand-left',
    color: '#10B981',
    requirement: 'Land 1 submission',
    category: 'achievement'
  },
  {
    id: 'subs_10',
    name: 'Submission Artist',
    description: 'Record 10 submissions',
    icon: 'hand-left',
    color: '#3B82F6',
    requirement: 'Land 10 submissions',
    category: 'achievement'
  },
  {
    id: 'subs_50',
    name: 'Finisher',
    description: 'Record 50 submissions',
    icon: 'hand-left',
    color: '#8B5CF6',
    requirement: 'Land 50 submissions',
    category: 'achievement'
  },
  {
    id: 'subs_100',
    name: 'Submission Master',
    description: 'Record 100 submissions',
    icon: 'ribbon',
    color: '#F59E0B',
    requirement: 'Land 100 submissions',
    category: 'achievement'
  },
  
  // Social
  {
    id: 'followers_10',
    name: 'Rising Star',
    description: 'Get 10 followers',
    icon: 'people',
    color: '#3B82F6',
    requirement: '10 followers',
    category: 'social'
  },
  {
    id: 'followers_50',
    name: 'Popular',
    description: 'Get 50 followers',
    icon: 'people',
    color: '#8B5CF6',
    requirement: '50 followers',
    category: 'social'
  },
  {
    id: 'friends_5',
    name: 'Teammate',
    description: 'Make 5 friends',
    icon: 'people-circle',
    color: '#10B981',
    requirement: '5 mutual friends',
    category: 'social'
  },
  {
    id: 'friends_20',
    name: 'Team Player',
    description: 'Make 20 friends',
    icon: 'people-circle',
    color: '#3B82F6',
    requirement: '20 mutual friends',
    category: 'social'
  },
  
  // Community
  {
    id: 'posts_1',
    name: 'First Post',
    description: 'Share your first post',
    icon: 'chatbubble',
    color: '#10B981',
    requirement: 'Create 1 post',
    category: 'social'
  },
  {
    id: 'posts_10',
    name: 'Active Member',
    description: 'Share 10 posts',
    icon: 'chatbubbles',
    color: '#3B82F6',
    requirement: 'Create 10 posts',
    category: 'social'
  },
  
  // Special
  {
    id: 'early_adopter',
    name: 'Early Adopter',
    description: 'One of the first to join Grapplr',
    icon: 'star',
    color: '#F59E0B',
    requirement: 'Join in beta period',
    category: 'milestone'
  }
];

// Get user's earned badges
export async function getUserBadges(userId: string): Promise<UserBadge[]> {
  const db = await getDatabase();
  const badges = await db.getAllAsync<any>(
    'SELECT badge_id, earned_at FROM user_badges WHERE user_id = ?',
    [userId]
  );
  
  return badges.map(b => ({
    badgeId: b.badge_id,
    earnedAt: b.earned_at
  }));
}

// Award a badge to a user
export async function awardBadge(userId: string, badgeId: string): Promise<boolean> {
  const db = await getDatabase();
  
  // Check if already earned
  const existing = await db.getFirstAsync<any>(
    'SELECT * FROM user_badges WHERE user_id = ? AND badge_id = ?',
    [userId, badgeId]
  );
  
  if (existing) return false;
  
  await db.runAsync(
    'INSERT INTO user_badges (user_id, badge_id) VALUES (?, ?)',
    [userId, badgeId]
  );
  
  return true;
}

// Check and award training-based badges
export async function checkAndAwardTrainingBadges(userId: string): Promise<string[]> {
  const sessions = await getAllSessions();
  const newBadges: string[] = [];
  
  // Sessions count
  const sessionCount = sessions.length;
  if (sessionCount >= 1) await awardIfNew(userId, 'sessions_1', newBadges);
  if (sessionCount >= 10) await awardIfNew(userId, 'sessions_10', newBadges);
  if (sessionCount >= 50) await awardIfNew(userId, 'sessions_50', newBadges);
  if (sessionCount >= 100) await awardIfNew(userId, 'sessions_100', newBadges);
  
  // Total hours
  const totalMinutes = sessions.reduce((sum: number, s: any) => sum + s.durationMinutes, 0);
  const totalHours = totalMinutes / 60;
  if (totalHours >= 10) await awardIfNew(userId, 'hours_10', newBadges);
  if (totalHours >= 50) await awardIfNew(userId, 'hours_50', newBadges);
  if (totalHours >= 100) await awardIfNew(userId, 'hours_100', newBadges);
  if (totalHours >= 500) await awardIfNew(userId, 'hours_500', newBadges);
  
  // Submissions count
  const totalSubsByMe = sessions.reduce((sum: number, s: any) => 
    sum + s.rolls.reduce((rollSum: number, r: any) => rollSum + (r.submissionsByMe?.length || 0), 0), 0
  );
  if (totalSubsByMe >= 1) await awardIfNew(userId, 'subs_1', newBadges);
  if (totalSubsByMe >= 10) await awardIfNew(userId, 'subs_10', newBadges);
  if (totalSubsByMe >= 50) await awardIfNew(userId, 'subs_50', newBadges);
  if (totalSubsByMe >= 100) await awardIfNew(userId, 'subs_100', newBadges);
  
  // Check streaks
  const streak = calculateCurrentStreak(sessions);
  if (streak >= 3) await awardIfNew(userId, 'streak_3', newBadges);
  if (streak >= 7) await awardIfNew(userId, 'streak_7', newBadges);
  if (streak >= 30) await awardIfNew(userId, 'streak_30', newBadges);
  
  return newBadges;
}

// Check and award social badges
export async function checkAndAwardSocialBadges(
  userId: string, 
  followersCount: number, 
  friendsCount: number
): Promise<string[]> {
  const newBadges: string[] = [];
  
  // Followers
  if (followersCount >= 10) await awardIfNew(userId, 'followers_10', newBadges);
  if (followersCount >= 50) await awardIfNew(userId, 'followers_50', newBadges);
  
  // Friends
  if (friendsCount >= 5) await awardIfNew(userId, 'friends_5', newBadges);
  if (friendsCount >= 20) await awardIfNew(userId, 'friends_20', newBadges);
  
  return newBadges;
}

// Helper to award badge if not already earned
async function awardIfNew(userId: string, badgeId: string, newBadges: string[]): Promise<void> {
  const awarded = await awardBadge(userId, badgeId);
  if (awarded) {
    newBadges.push(badgeId);
  }
}

// Calculate current training streak
function calculateCurrentStreak(sessions: any[]): number {
  if (sessions.length === 0) return 0;
  
  // Sort by date (most recent first)
  const sorted = [...sessions].sort((a, b) => 
    new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()
  );
  
  let streak = 0;
  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);
  
  for (const session of sorted) {
    const sessionDate = new Date(session.dateISO);
    sessionDate.setHours(0, 0, 0, 0);
    
    const daysDiff = Math.floor((currentDate.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === streak) {
      streak++;
    } else if (daysDiff > streak) {
      break;
    }
  }
  
  return streak;
}
