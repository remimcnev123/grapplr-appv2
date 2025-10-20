import { getDatabase } from './db';

export type UserProfile = {
  id: number;
  name: string;
  belt: string;
  gym: string;
  location: string;
  joinedDate: string;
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
    joinedDate: user.joined_date
  };
}

export async function createUserProfile(profile: Omit<UserProfile, 'id'>): Promise<number> {
  const db = await getDatabase();

  const result = await db.runAsync(`
    INSERT INTO users (name, belt, gym, location, joined_date)
    VALUES (?, ?, ?, ?, ?)
  `, [profile.name, profile.belt, profile.gym, profile.location, profile.joinedDate]);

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
