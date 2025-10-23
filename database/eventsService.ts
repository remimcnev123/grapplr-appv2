import { getDatabase } from './db';

export type EventType = 'open-mat' | 'seminar' | 'competition';

export type Event = {
  id: number;
  title: string;
  type: EventType;
  date: string; // ISO date string
  time: string;
  description: string;
  instructor?: string;
  price?: number;
  capacity?: number;
  registered?: number;
  gymId?: string; // Gym identifier
  createdAt: string;
  updatedAt: string;
};

export type UserEvent = {
  id: number;
  userId: number;
  eventId: number;
  registeredAt: string;
  attended: boolean;
};

// Initialize events tables
export async function initEventsTable() {
  const db = await getDatabase();
  
  await db.execAsync(`
    -- Events table
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      description TEXT,
      instructor TEXT,
      price REAL DEFAULT 0,
      capacity INTEGER,
      gym_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- User events table (tracks which users registered for which events)
    CREATE TABLE IF NOT EXISTS user_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      event_id INTEGER NOT NULL,
      registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      attended INTEGER DEFAULT 0,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
      UNIQUE(user_id, event_id)
    );

    -- Create indexes for better query performance
    CREATE INDEX IF NOT EXISTS idx_events_date ON events(date DESC);
    CREATE INDEX IF NOT EXISTS idx_events_gym ON events(gym_id);
    CREATE INDEX IF NOT EXISTS idx_user_events_user ON user_events(user_id);
    CREATE INDEX IF NOT EXISTS idx_user_events_event ON user_events(event_id);
  `);

  console.log('Events tables initialized successfully');
}

// Get all events
export async function getAllEvents(): Promise<Event[]> {
  const db = await getDatabase();
  
  const events = await db.getAllAsync<any>(`
    SELECT 
      e.*,
      (SELECT COUNT(*) FROM user_events WHERE event_id = e.id) as registered
    FROM events e
    ORDER BY e.date ASC
  `);

  return events.map(event => ({
    id: event.id,
    title: event.title,
    type: event.type as EventType,
    date: event.date,
    time: event.time,
    description: event.description || '',
    instructor: event.instructor || undefined,
    price: event.price !== null ? event.price : undefined,
    capacity: event.capacity || undefined,
    registered: event.registered || 0,
    gymId: event.gym_id || undefined,
    createdAt: event.created_at,
    updatedAt: event.updated_at
  }));
}

// Get events by gym
export async function getEventsByGym(gymId: string): Promise<Event[]> {
  const db = await getDatabase();
  
  const events = await db.getAllAsync<any>(`
    SELECT 
      e.*,
      (SELECT COUNT(*) FROM user_events WHERE event_id = e.id) as registered
    FROM events e
    WHERE e.gym_id = ?
    ORDER BY e.date ASC
  `, [gymId]);

  return events.map(event => ({
    id: event.id,
    title: event.title,
    type: event.type as EventType,
    date: event.date,
    time: event.time,
    description: event.description || '',
    instructor: event.instructor || undefined,
    price: event.price !== null ? event.price : undefined,
    capacity: event.capacity || undefined,
    registered: event.registered || 0,
    gymId: event.gym_id || undefined,
    createdAt: event.created_at,
    updatedAt: event.updated_at
  }));
}

// Create a new event
export async function createEvent(event: Omit<Event, 'id' | 'createdAt' | 'updatedAt' | 'registered'>): Promise<number> {
  const db = await getDatabase();

  const result = await db.runAsync(`
    INSERT INTO events (title, type, date, time, description, instructor, price, capacity, gym_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    event.title,
    event.type,
    event.date,
    event.time,
    event.description || null,
    event.instructor || null,
    event.price !== undefined ? event.price : null,
    event.capacity || null,
    event.gymId || null
  ]);

  return result.lastInsertRowId;
}

// Update an existing event
export async function updateEvent(id: number, updates: Partial<Omit<Event, 'id' | 'createdAt' | 'updatedAt' | 'registered'>>): Promise<void> {
  const db = await getDatabase();

  const fields: string[] = [];
  const values: any[] = [];

  if (updates.title !== undefined) {
    fields.push('title = ?');
    values.push(updates.title);
  }
  if (updates.type !== undefined) {
    fields.push('type = ?');
    values.push(updates.type);
  }
  if (updates.date !== undefined) {
    fields.push('date = ?');
    values.push(updates.date);
  }
  if (updates.time !== undefined) {
    fields.push('time = ?');
    values.push(updates.time);
  }
  if (updates.description !== undefined) {
    fields.push('description = ?');
    values.push(updates.description);
  }
  if (updates.instructor !== undefined) {
    fields.push('instructor = ?');
    values.push(updates.instructor || null);
  }
  if (updates.price !== undefined) {
    fields.push('price = ?');
    values.push(updates.price !== null ? updates.price : null);
  }
  if (updates.capacity !== undefined) {
    fields.push('capacity = ?');
    values.push(updates.capacity || null);
  }

  if (fields.length === 0) return;

  fields.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);

  await db.runAsync(`
    UPDATE events SET ${fields.join(', ')} WHERE id = ?
  `, values);
}

// Delete an event
export async function deleteEvent(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM events WHERE id = ?', [id]);
}

// Get events for a specific user
export async function getUserEvents(userId: number): Promise<Event[]> {
  const db = await getDatabase();
  
  const events = await db.getAllAsync<any>(`
    SELECT 
      e.*,
      ue.registered_at,
      ue.attended,
      (SELECT COUNT(*) FROM user_events WHERE event_id = e.id) as registered
    FROM events e
    INNER JOIN user_events ue ON e.id = ue.event_id
    WHERE ue.user_id = ?
    ORDER BY e.date ASC
  `, [userId]);

  return events.map(event => ({
    id: event.id,
    title: event.title,
    type: event.type as EventType,
    date: event.date,
    time: event.time,
    description: event.description || '',
    instructor: event.instructor || undefined,
    price: event.price !== null ? event.price : undefined,
    capacity: event.capacity || undefined,
    registered: event.registered || 0,
    gymId: event.gym_id || undefined,
    createdAt: event.created_at,
    updatedAt: event.updated_at
  }));
}

// Register a user for an event
export async function registerUserForEvent(userId: number, eventId: number): Promise<void> {
  const db = await getDatabase();
  
  await db.runAsync(`
    INSERT OR IGNORE INTO user_events (user_id, event_id)
    VALUES (?, ?)
  `, [userId, eventId]);
}

// Unregister a user from an event
export async function unregisterUserFromEvent(userId: number, eventId: number): Promise<void> {
  const db = await getDatabase();
  
  await db.runAsync(`
    DELETE FROM user_events WHERE user_id = ? AND event_id = ?
  `, [userId, eventId]);
}

// Mark event as attended for a user
export async function markEventAttended(userId: number, eventId: number, attended: boolean = true): Promise<void> {
  const db = await getDatabase();
  
  await db.runAsync(`
    UPDATE user_events 
    SET attended = ?
    WHERE user_id = ? AND event_id = ?
  `, [attended ? 1 : 0, userId, eventId]);
}

// Check if user is registered for an event
export async function isUserRegisteredForEvent(userId: number, eventId: number): Promise<boolean> {
  const db = await getDatabase();
  
  const result = await db.getFirstAsync<{ count: number }>(`
    SELECT COUNT(*) as count FROM user_events 
    WHERE user_id = ? AND event_id = ?
  `, [userId, eventId]);

  return (result?.count || 0) > 0;
}
