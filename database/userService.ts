import { getDatabase } from './db';

export type UserProfile = {
  id: number;
  name: string;
  belt: string;
  gym: string;
  location: string;
  joinedDate: string;
  isPublic: boolean;
  profilePicture?: string;
  accountType?: 'grappler' | 'gym';
};

export async function getUserProfile(): Promise<UserProfile | null> {
  const db = await getDatabase();
  
  const user = await db.getFirstAsync<any>(`
    SELECT * FROM users LIMIT 1
  `);

  if (!user) return null;

  return {
    id: user.id,
    name: user.name,
    belt: user.belt,
    gym: user.gym,
    location: user.location,
    joinedDate: user.joined_date,
    isPublic: user.is_public === 1,
    profilePicture: user.profile_picture || undefined,
    accountType: user.account_type || 'grappler'
  };
}

export async function createUserProfile(profile: Omit<UserProfile, 'id'>): Promise<number> {
  const db = await getDatabase();

  const result = await db.runAsync(`
    INSERT INTO users (name, belt, gym, location, joined_date, is_public, profile_picture, account_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, [profile.name, profile.belt, profile.gym, profile.location, profile.joinedDate, profile.isPublic ? 1 : 0, profile.profilePicture || null, profile.accountType || 'grappler']);

  return result.lastInsertRowId;
}

export async function updateUserProfile(profile: Partial<Omit<UserProfile, 'id'>>): Promise<void> {
  const db = await getDatabase();

  const updates: string[] = [];
  const values: any[] = [];

  if (profile.name) {
    updates.push('name = ?');
    values.push(profile.name);
  }
  if (profile.belt) {
    updates.push('belt = ?');
    values.push(profile.belt);
  }
  if (profile.gym) {
    updates.push('gym = ?');
    values.push(profile.gym);
  }
  if (profile.location) {
    updates.push('location = ?');
    values.push(profile.location);
  }
  if (profile.joinedDate) {
    updates.push('joined_date = ?');
    values.push(profile.joinedDate);
  }
  if (profile.isPublic !== undefined) {
    updates.push('is_public = ?');
    values.push(profile.isPublic ? 1 : 0);
  }
  if (profile.profilePicture !== undefined) {
    updates.push('profile_picture = ?');
    values.push(profile.profilePicture || null);
  }
  if (profile.accountType !== undefined) {
    updates.push('account_type = ?');
    values.push(profile.accountType);
  }

  if (updates.length === 0) return;

  updates.push('updated_at = CURRENT_TIMESTAMP');

  await db.runAsync(`
    UPDATE users SET ${updates.join(', ')} WHERE id = (SELECT id FROM users LIMIT 1)
  `, values);
}

export async function deleteUserProfile(): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM users');
}

export async function checkGymAccountExists(gymName: string): Promise<boolean> {
  const db = await getDatabase();
  
  const result = await db.getFirstAsync<{ count: number }>(`
    SELECT COUNT(*) as count FROM users 
    WHERE gym = ? AND account_type = 'gym'
  `, [gymName]);
  
  return (result?.count || 0) > 0;
}

export async function getAllGymAccounts(): Promise<UserProfile[]> {
  const db = await getDatabase();
  
  const rows = await db.getAllAsync<any>(`
    SELECT * FROM users WHERE account_type = 'gym'
  `);

  return rows.map(user => ({
    id: user.id,
    name: user.name,
    belt: user.belt,
    gym: user.gym,
    location: user.location,
    joinedDate: user.joined_date,
    isPublic: user.is_public === 1,
    profilePicture: user.profile_picture || undefined,
    accountType: user.account_type
  }));
}
