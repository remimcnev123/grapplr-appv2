import { getDatabase } from './db';

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export type ClassSession = {
  id: number;
  gymId: string;
  dayOfWeek: DayOfWeek;
  startTime: string; // Format: "HH:MM" (24-hour)
  endTime: string;   // Format: "HH:MM" (24-hour)
  className: string;
  instructor?: string;
  description?: string;
  level?: string; // e.g., "All Levels", "Beginners", "Advanced"
  classType?: string; // e.g., "Gi", "No-Gi", "Wrestling", "Open Mat"
  capacity?: number;
  color?: string; // Hex color for display
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

// Initialize schedule table
export async function initScheduleTable() {
  const db = await getDatabase();
  
  await db.execAsync(`
    -- Class schedule table
    CREATE TABLE IF NOT EXISTS class_schedule (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      gym_id TEXT NOT NULL,
      day_of_week TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      class_name TEXT NOT NULL,
      instructor TEXT,
      description TEXT,
      level TEXT,
      class_type TEXT,
      capacity INTEGER,
      color TEXT,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Create indexes for better query performance
    CREATE INDEX IF NOT EXISTS idx_schedule_gym ON class_schedule(gym_id);
    CREATE INDEX IF NOT EXISTS idx_schedule_day ON class_schedule(day_of_week);
    CREATE INDEX IF NOT EXISTS idx_schedule_active ON class_schedule(is_active);
  `);

  console.log('Schedule table initialized successfully');
}

// Get all classes for a gym
export async function getGymSchedule(gymId: string): Promise<ClassSession[]> {
  const db = await getDatabase();
  
  const classes = await db.getAllAsync<any>(`
    SELECT * FROM class_schedule
    WHERE gym_id = ? AND is_active = 1
    ORDER BY 
      CASE day_of_week
        WHEN 'monday' THEN 1
        WHEN 'tuesday' THEN 2
        WHEN 'wednesday' THEN 3
        WHEN 'thursday' THEN 4
        WHEN 'friday' THEN 5
        WHEN 'saturday' THEN 6
        WHEN 'sunday' THEN 7
      END,
      start_time ASC
  `, [gymId]);

  return classes.map(mapToClassSession);
}

// Get classes for a specific day
export async function getClassesByDay(gymId: string, dayOfWeek: DayOfWeek): Promise<ClassSession[]> {
  const db = await getDatabase();
  
  const classes = await db.getAllAsync<any>(`
    SELECT * FROM class_schedule
    WHERE gym_id = ? AND day_of_week = ? AND is_active = 1
    ORDER BY start_time ASC
  `, [gymId, dayOfWeek]);

  return classes.map(mapToClassSession);
}

// Create a new class session
export async function createClassSession(session: Omit<ClassSession, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
  const db = await getDatabase();

  const result = await db.runAsync(`
    INSERT INTO class_schedule (
      gym_id, day_of_week, start_time, end_time, class_name, 
      instructor, description, level, class_type, capacity, color, is_active
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    session.gymId,
    session.dayOfWeek,
    session.startTime,
    session.endTime,
    session.className,
    session.instructor || null,
    session.description || null,
    session.level || null,
    session.classType || null,
    session.capacity || null,
    session.color || null,
    session.isActive ? 1 : 0
  ]);

  return result.lastInsertRowId;
}

// Update an existing class session
export async function updateClassSession(
  id: number, 
  updates: Partial<Omit<ClassSession, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const db = await getDatabase();

  const fields: string[] = [];
  const values: any[] = [];

  if (updates.dayOfWeek !== undefined) {
    fields.push('day_of_week = ?');
    values.push(updates.dayOfWeek);
  }
  if (updates.startTime !== undefined) {
    fields.push('start_time = ?');
    values.push(updates.startTime);
  }
  if (updates.endTime !== undefined) {
    fields.push('end_time = ?');
    values.push(updates.endTime);
  }
  if (updates.className !== undefined) {
    fields.push('class_name = ?');
    values.push(updates.className);
  }
  if (updates.instructor !== undefined) {
    fields.push('instructor = ?');
    values.push(updates.instructor || null);
  }
  if (updates.description !== undefined) {
    fields.push('description = ?');
    values.push(updates.description || null);
  }
  if (updates.level !== undefined) {
    fields.push('level = ?');
    values.push(updates.level || null);
  }
  if (updates.classType !== undefined) {
    fields.push('class_type = ?');
    values.push(updates.classType || null);
  }
  if (updates.capacity !== undefined) {
    fields.push('capacity = ?');
    values.push(updates.capacity || null);
  }
  if (updates.color !== undefined) {
    fields.push('color = ?');
    values.push(updates.color || null);
  }
  if (updates.isActive !== undefined) {
    fields.push('is_active = ?');
    values.push(updates.isActive ? 1 : 0);
  }

  if (fields.length === 0) return;

  fields.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);

  await db.runAsync(`
    UPDATE class_schedule SET ${fields.join(', ')} WHERE id = ?
  `, values);
}

// Delete (deactivate) a class session
export async function deleteClassSession(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE class_schedule SET is_active = 0 WHERE id = ?', [id]);
}

// Permanently delete a class session
export async function permanentlyDeleteClassSession(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM class_schedule WHERE id = ?', [id]);
}

// Helper function to map database row to ClassSession
function mapToClassSession(row: any): ClassSession {
  return {
    id: row.id,
    gymId: row.gym_id,
    dayOfWeek: row.day_of_week as DayOfWeek,
    startTime: row.start_time,
    endTime: row.end_time,
    className: row.class_name,
    instructor: row.instructor || undefined,
    description: row.description || undefined,
    level: row.level || undefined,
    classType: row.class_type || undefined,
    capacity: row.capacity || undefined,
    color: row.color || undefined,
    isActive: row.is_active === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

// Get upcoming classes (next 7 days)
export async function getUpcomingClasses(gymId: string): Promise<ClassSession[]> {
  const db = await getDatabase();
  
  const classes = await db.getAllAsync<any>(`
    SELECT * FROM class_schedule
    WHERE gym_id = ? AND is_active = 1
    ORDER BY 
      CASE day_of_week
        WHEN 'monday' THEN 1
        WHEN 'tuesday' THEN 2
        WHEN 'wednesday' THEN 3
        WHEN 'thursday' THEN 4
        WHEN 'friday' THEN 5
        WHEN 'saturday' THEN 6
        WHEN 'sunday' THEN 7
      END,
      start_time ASC
  `, [gymId]);

  return classes.map(mapToClassSession);
}

// Duplicate schedule to another day
export async function duplicateClassToDay(classId: number, newDayOfWeek: DayOfWeek): Promise<number> {
  const db = await getDatabase();
  
  const classSession = await db.getFirstAsync<any>(`
    SELECT * FROM class_schedule WHERE id = ?
  `, [classId]);

  if (!classSession) {
    throw new Error('Class not found');
  }

  const result = await db.runAsync(`
    INSERT INTO class_schedule (
      gym_id, day_of_week, start_time, end_time, class_name,
      instructor, description, level, class_type, capacity, color, is_active
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    classSession.gym_id,
    newDayOfWeek,
    classSession.start_time,
    classSession.end_time,
    classSession.class_name,
    classSession.instructor,
    classSession.description,
    classSession.level,
    classSession.class_type,
    classSession.capacity,
    classSession.color,
    1
  ]);

  return result.lastInsertRowId;
}
