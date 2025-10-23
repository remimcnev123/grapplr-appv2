import * as SQLite from 'expo-sqlite';

const DB_NAME = 'grapplr.db';

let db: SQLite.SQLiteDatabase | null = null;

export async function openDatabase() {
  if (db) return db;
  
  db = await SQLite.openDatabaseAsync(DB_NAME);
  await initDatabase();
  await initEventsTable();
  await initScheduleTable();
  return db;
}

async function initEventsTable() {
  if (!db) return;
  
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
}

async function initScheduleTable() {
  if (!db) return;
  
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
}

export async function getDatabase() {
  if (!db) {
    return await openDatabase();
  }
  return db;
}

async function initDatabase() {
  if (!db) return;

  // Create tables
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    
    -- Users table
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      belt TEXT NOT NULL,
      gym TEXT NOT NULL,
      location TEXT NOT NULL,
      joined_date TEXT NOT NULL,
      is_public INTEGER DEFAULT 1,
      profile_picture TEXT,
      account_type TEXT DEFAULT 'grappler',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Sessions table
    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date_iso TEXT NOT NULL,
      date_display TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      gym TEXT NOT NULL,
      session_type TEXT NOT NULL,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Focus areas table (many-to-many with sessions)
    CREATE TABLE IF NOT EXISTS session_focus_areas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL,
      focus_area TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
      UNIQUE(session_id, focus_area)
    );

    -- Rolls table
    CREATE TABLE IF NOT EXISTS rolls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL,
      opponent_name TEXT NOT NULL,
      opponent_belt TEXT NOT NULL,
      result TEXT NOT NULL,
      submissions_by_me TEXT,
      submissions_on_me TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    );

    -- Social users table (for follow system)
    CREATE TABLE IF NOT EXISTS social_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      belt TEXT NOT NULL,
      gym TEXT NOT NULL,
      location TEXT NOT NULL,
      is_public INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Follows table (for follow/friend relationships)
    CREATE TABLE IF NOT EXISTS follows (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      follower_id TEXT NOT NULL,
      following_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(follower_id, following_id),
      FOREIGN KEY (follower_id) REFERENCES social_users(user_id) ON DELETE CASCADE,
      FOREIGN KEY (following_id) REFERENCES social_users(user_id) ON DELETE CASCADE
    );

    -- Badges table
    CREATE TABLE IF NOT EXISTS user_badges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      badge_id TEXT NOT NULL,
      earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, badge_id)
    );

    -- Create indexes for better query performance
    CREATE INDEX IF NOT EXISTS idx_sessions_date ON sessions(date_iso DESC);
    CREATE INDEX IF NOT EXISTS idx_rolls_session ON rolls(session_id);
    CREATE INDEX IF NOT EXISTS idx_focus_areas_session ON session_focus_areas(session_id);
    CREATE INDEX IF NOT EXISTS idx_follows_follower ON follows(follower_id);
    CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_id);
    CREATE INDEX IF NOT EXISTS idx_badges_user ON user_badges(user_id);
  `);

  // Add new columns if they don't exist (migrations)
  try {
    await db.execAsync(`
      -- Add is_public column if it doesn't exist
      ALTER TABLE users ADD COLUMN is_public INTEGER DEFAULT 1;
    `);
  } catch (e) {
    // Column already exists, ignore
  }

  try {
    await db.execAsync(`
      -- Add profile_picture column if it doesn't exist
      ALTER TABLE users ADD COLUMN profile_picture TEXT;
    `);
  } catch (e) {
    // Column already exists, ignore
  }

  try {
    await db.execAsync(`
      -- Add account_type column if it doesn't exist
      ALTER TABLE users ADD COLUMN account_type TEXT DEFAULT 'grappler';
    `);
  } catch (e) {
    // Column already exists, ignore
  }

  console.log('Database initialized successfully');
}

export async function resetDatabase() {
  if (!db) return;
  
  await db.execAsync(`
    DROP TABLE IF EXISTS rolls;
    DROP TABLE IF EXISTS session_focus_areas;
    DROP TABLE IF EXISTS sessions;
    DROP TABLE IF EXISTS users;
  `);
  
  await initDatabase();
  console.log('Database reset successfully');
}
