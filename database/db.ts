import * as SQLite from 'expo-sqlite';

const DB_NAME = 'grapplr.db';

let db: SQLite.SQLiteDatabase | null = null;

export async function openDatabase() {
  if (db) return db;
  
  db = await SQLite.openDatabaseAsync(DB_NAME);
  await initDatabase();
  return db;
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

    -- Create indexes for better query performance
    CREATE INDEX IF NOT EXISTS idx_sessions_date ON sessions(date_iso DESC);
    CREATE INDEX IF NOT EXISTS idx_rolls_session ON rolls(session_id);
    CREATE INDEX IF NOT EXISTS idx_focus_areas_session ON session_focus_areas(session_id);
  `);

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
