// Storage for analyzed technique videos
import * as SQLite from 'expo-sqlite';
import { TechniqueAnalysis } from './techniqueAnalysis';

let db: SQLite.SQLiteDatabase | null = null;

export interface StoredAnalysis {
  id: number;
  videoUri: string;
  technique: string;
  score: number;
  feedback: string; // JSON stringified
  analyzedAt: string;
  thumbnail?: string;
}

/**
 * Initialize database for storing analyses
 */
export async function initAnalysisDB() {
  if (db) return db;

  db = await SQLite.openDatabaseAsync('analyses.db');
  
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS analyses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      videoUri TEXT NOT NULL,
      technique TEXT NOT NULL,
      score INTEGER NOT NULL,
      feedback TEXT NOT NULL,
      analyzedAt TEXT NOT NULL,
      thumbnail TEXT
    );
  `);

  return db;
}

/**
 * Save an analysis to the database
 */
export async function saveAnalysis(
  videoUri: string,
  analysis: TechniqueAnalysis,
  thumbnail?: string
): Promise<number> {
  const database = await initAnalysisDB();
  
  const result = await database.runAsync(
    `INSERT INTO analyses (videoUri, technique, score, feedback, analyzedAt, thumbnail) 
     VALUES (?, ?, ?, ?, ?, ?)`,
    videoUri,
    analysis.technique,
    analysis.score,
    JSON.stringify(analysis.feedback),
    analysis.timestamp,
    thumbnail || null
  );

  return result.lastInsertRowId;
}

/**
 * Get all stored analyses
 */
export async function getAllAnalyses(): Promise<StoredAnalysis[]> {
  const database = await initAnalysisDB();
  
  const result = await database.getAllAsync<StoredAnalysis>(
    'SELECT * FROM analyses ORDER BY analyzedAt DESC'
  );

  return result;
}

/**
 * Get a single analysis by ID
 */
export async function getAnalysisById(id: number): Promise<StoredAnalysis | null> {
  const database = await initAnalysisDB();
  
  const result = await database.getFirstAsync<StoredAnalysis>(
    'SELECT * FROM analyses WHERE id = ?',
    id
  );

  return result || null;
}

/**
 * Delete an analysis
 */
export async function deleteAnalysis(id: number): Promise<void> {
  const database = await initAnalysisDB();
  
  await database.runAsync('DELETE FROM analyses WHERE id = ?', id);
}

/**
 * Get analyses for a specific technique
 */
export async function getAnalysesByTechnique(technique: string): Promise<StoredAnalysis[]> {
  const database = await initAnalysisDB();
  
  const result = await database.getAllAsync<StoredAnalysis>(
    'SELECT * FROM analyses WHERE technique = ? ORDER BY analyzedAt DESC',
    technique
  );

  return result;
}

/**
 * Get analysis statistics
 */
export async function getAnalysisStats(): Promise<{
  total: number;
  averageScore: number;
  topTechnique: string;
}> {
  const database = await initAnalysisDB();
  
  const total = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM analyses'
  );

  const avgScore = await database.getFirstAsync<{ avg: number }>(
    'SELECT AVG(score) as avg FROM analyses'
  );

  const topTech = await database.getFirstAsync<{ technique: string; count: number }>(
    'SELECT technique, COUNT(*) as count FROM analyses GROUP BY technique ORDER BY count DESC LIMIT 1'
  );

  return {
    total: total?.count || 0,
    averageScore: Math.round(avgScore?.avg || 0),
    topTechnique: topTech?.technique || 'None',
  };
}
