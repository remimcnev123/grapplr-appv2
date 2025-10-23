import { getDatabase } from './db';

export type UserProfile = {
  id: number;
  userId: string; // Firebase/Auth user ID
  name: string;
  belt: string;
  gym: string;
  location: string;
  isPublic: boolean;
};

export type FollowRelationship = {
  id: number;
  followerId: string; // User who is following
  followingId: string; // User being followed
  createdAt: string;
};

export type SocialStats = {
  followersCount: number;
  followingCount: number;
  friendsCount: number;
};

// Get all users (for search, etc.)
export async function getAllUsers(): Promise<UserProfile[]> {
  const db = await getDatabase();
  const users = await db.getAllAsync<any>('SELECT * FROM social_users WHERE is_public = 1');
  
  return users.map(u => ({
    id: u.id,
    userId: u.user_id,
    name: u.name,
    belt: u.belt,
    gym: u.gym,
    location: u.location,
    isPublic: u.is_public === 1
  }));
}

// Search users by name or gym
export async function searchUsers(query: string): Promise<UserProfile[]> {
  const db = await getDatabase();
  const users = await db.getAllAsync<any>(
    `SELECT * FROM social_users 
     WHERE is_public = 1 
     AND (name LIKE ? OR gym LIKE ?)
     LIMIT 20`,
    [`%${query}%`, `%${query}%`]
  );
  
  return users.map(u => ({
    id: u.id,
    userId: u.user_id,
    name: u.name,
    belt: u.belt,
    gym: u.gym,
    location: u.location,
    isPublic: u.is_public === 1
  }));
}

// Get user by userId
export async function getUserByUserId(userId: string): Promise<UserProfile | null> {
  const db = await getDatabase();
  const user = await db.getFirstAsync<any>(
    'SELECT * FROM social_users WHERE user_id = ?',
    [userId]
  );
  
  if (!user) return null;
  
  return {
    id: user.id,
    userId: user.user_id,
    name: user.name,
    belt: user.belt,
    gym: user.gym,
    location: user.location,
    isPublic: user.is_public === 1
  };
}

// Follow a user
export async function followUser(followerId: string, followingId: string): Promise<void> {
  const db = await getDatabase();
  
  // Check if already following
  const existing = await db.getFirstAsync<any>(
    'SELECT * FROM follows WHERE follower_id = ? AND following_id = ?',
    [followerId, followingId]
  );
  
  if (existing) return;
  
  await db.runAsync(
    'INSERT INTO follows (follower_id, following_id) VALUES (?, ?)',
    [followerId, followingId]
  );
}

// Unfollow a user
export async function unfollowUser(followerId: string, followingId: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'DELETE FROM follows WHERE follower_id = ? AND following_id = ?',
    [followerId, followingId]
  );
}

// Check if user is following another user
export async function isFollowing(followerId: string, followingId: string): Promise<boolean> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<any>(
    'SELECT * FROM follows WHERE follower_id = ? AND following_id = ?',
    [followerId, followingId]
  );
  return !!result;
}

// Check if two users are friends (mutual follow)
export async function areFriends(userId1: string, userId2: string): Promise<boolean> {
  const following1 = await isFollowing(userId1, userId2);
  const following2 = await isFollowing(userId2, userId1);
  return following1 && following2;
}

// Get social stats for a user
export async function getSocialStats(userId: string): Promise<SocialStats> {
  const db = await getDatabase();
  
  // Get followers count
  const followersResult = await db.getFirstAsync<any>(
    'SELECT COUNT(*) as count FROM follows WHERE following_id = ?',
    [userId]
  );
  const followersCount = followersResult?.count || 0;
  
  // Get following count
  const followingResult = await db.getFirstAsync<any>(
    'SELECT COUNT(*) as count FROM follows WHERE follower_id = ?',
    [userId]
  );
  const followingCount = followingResult?.count || 0;
  
  // Get friends count (mutual follows)
  const friendsResult = await db.getFirstAsync<any>(
    `SELECT COUNT(*) as count FROM follows f1
     INNER JOIN follows f2 ON f1.follower_id = f2.following_id AND f1.following_id = f2.follower_id
     WHERE f1.follower_id = ?`,
    [userId]
  );
  const friendsCount = friendsResult?.count || 0;
  
  return {
    followersCount,
    followingCount,
    friendsCount
  };
}

// Get list of followers
export async function getFollowers(userId: string): Promise<UserProfile[]> {
  const db = await getDatabase();
  const followers = await db.getAllAsync<any>(
    `SELECT u.* FROM social_users u
     INNER JOIN follows f ON u.user_id = f.follower_id
     WHERE f.following_id = ?`,
    [userId]
  );
  
  return followers.map(u => ({
    id: u.id,
    userId: u.user_id,
    name: u.name,
    belt: u.belt,
    gym: u.gym,
    location: u.location,
    isPublic: u.is_public === 1
  }));
}

// Get list of following
export async function getFollowing(userId: string): Promise<UserProfile[]> {
  const db = await getDatabase();
  const following = await db.getAllAsync<any>(
    `SELECT u.* FROM social_users u
     INNER JOIN follows f ON u.user_id = f.following_id
     WHERE f.follower_id = ?`,
    [userId]
  );
  
  return following.map(u => ({
    id: u.id,
    userId: u.user_id,
    name: u.name,
    belt: u.belt,
    gym: u.gym,
    location: u.location,
    isPublic: u.is_public === 1
  }));
}

// Get list of friends (mutual follows)
export async function getFriends(userId: string): Promise<UserProfile[]> {
  const db = await getDatabase();
  const friends = await db.getAllAsync<any>(
    `SELECT DISTINCT u.* FROM social_users u
     INNER JOIN follows f1 ON u.user_id = f1.following_id
     INNER JOIN follows f2 ON u.user_id = f2.follower_id
     WHERE f1.follower_id = ? AND f2.following_id = ?`,
    [userId, userId]
  );
  
  return friends.map(u => ({
    id: u.id,
    userId: u.user_id,
    name: u.name,
    belt: u.belt,
    gym: u.gym,
    location: u.location,
    isPublic: u.is_public === 1
  }));
}

// Create or update social user profile
export async function createOrUpdateSocialUser(user: Omit<UserProfile, 'id'>): Promise<void> {
  const db = await getDatabase();
  
  // Check if user exists
  const existing = await getUserByUserId(user.userId);
  
  if (existing) {
    // Update
    await db.runAsync(
      `UPDATE social_users SET name = ?, belt = ?, gym = ?, location = ?, is_public = ?
       WHERE user_id = ?`,
      [user.name, user.belt, user.gym, user.location, user.isPublic ? 1 : 0, user.userId]
    );
  } else {
    // Insert
    await db.runAsync(
      `INSERT INTO social_users (user_id, name, belt, gym, location, is_public)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user.userId, user.name, user.belt, user.gym, user.location, user.isPublic ? 1 : 0]
    );
  }
}
