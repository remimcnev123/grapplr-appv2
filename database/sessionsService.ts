import { getDatabase } from './db';

export type Roll = {
  id: number;
  opponentName: string;
  opponentBelt: string;
  result: 'win' | 'loss' | 'draw';
  submissionsByMe: string[];
  submissionsOnMe: string[];
  notes?: string;
};

export type Session = {
  id: number;
  dateISO: string;
  dateDisplay: string;
  durationMinutes: number;
  gym: string;
  sessionType: string;
  focusAreas: string[];
  rolls: Roll[];
  notes?: string;
};

export async function getAllSessions(): Promise<Session[]> {
  const db = await getDatabase();
  
  // Get all sessions
  const sessions = await db.getAllAsync<any>(`
    SELECT * FROM sessions ORDER BY date_iso DESC
  `);

  // For each session, get focus areas and rolls
  const fullSessions = await Promise.all(
    sessions.map(async (session) => {
      // Get focus areas
      const focusAreas = await db.getAllAsync<{ focus_area: string }>(`
        SELECT focus_area FROM session_focus_areas WHERE session_id = ?
      `, [session.id]);

      // Get rolls
      const rolls = await db.getAllAsync<any>(`
        SELECT * FROM rolls WHERE session_id = ? ORDER BY id
      `, [session.id]);

      return {
        id: session.id,
        dateISO: session.date_iso,
        dateDisplay: session.date_display,
        durationMinutes: session.duration_minutes,
        gym: session.gym,
        sessionType: session.session_type,
        notes: session.notes,
        focusAreas: focusAreas.map(f => f.focus_area),
        rolls: rolls.map(r => ({
          id: r.id,
          opponentName: r.opponent_name,
          opponentBelt: r.opponent_belt,
          result: r.result,
          submissionsByMe: r.submissions_by_me ? JSON.parse(r.submissions_by_me) : [],
          submissionsOnMe: r.submissions_on_me ? JSON.parse(r.submissions_on_me) : [],
          notes: r.notes
        }))
      };
    })
  );

  return fullSessions;
}

export async function addSession(session: Omit<Session, 'id'>): Promise<number> {
  const db = await getDatabase();

  // Insert session
  const result = await db.runAsync(`
    INSERT INTO sessions (date_iso, date_display, duration_minutes, gym, session_type, notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [
    session.dateISO,
    session.dateDisplay,
    session.durationMinutes,
    session.gym,
    session.sessionType,
    session.notes || null
  ]);

  const sessionId = result.lastInsertRowId;

  // Insert focus areas
  if (session.focusAreas.length > 0) {
    for (const area of session.focusAreas) {
      await db.runAsync(`
        INSERT INTO session_focus_areas (session_id, focus_area)
        VALUES (?, ?)
      `, [sessionId, area]);
    }
  }

  // Insert rolls
  if (session.rolls.length > 0) {
    for (const roll of session.rolls) {
      await db.runAsync(`
        INSERT INTO rolls (session_id, opponent_name, opponent_belt, result, submissions_by_me, submissions_on_me, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        sessionId,
        roll.opponentName,
        roll.opponentBelt,
        roll.result,
        JSON.stringify(roll.submissionsByMe),
        JSON.stringify(roll.submissionsOnMe),
        roll.notes || null
      ]);
    }
  }

  return sessionId;
}

export async function deleteSession(sessionId: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM sessions WHERE id = ?', [sessionId]);
}

export async function updateSession(sessionId: number, session: Partial<Omit<Session, 'id'>>): Promise<void> {
  const db = await getDatabase();

  // Update session fields if provided
  if (session.dateISO || session.dateDisplay || session.durationMinutes || session.gym || session.sessionType || session.notes !== undefined) {
    const updates: string[] = [];
    const values: any[] = [];

    if (session.dateISO) {
      updates.push('date_iso = ?');
      values.push(session.dateISO);
    }
    if (session.dateDisplay) {
      updates.push('date_display = ?');
      values.push(session.dateDisplay);
    }
    if (session.durationMinutes !== undefined) {
      updates.push('duration_minutes = ?');
      values.push(session.durationMinutes);
    }
    if (session.gym) {
      updates.push('gym = ?');
      values.push(session.gym);
    }
    if (session.sessionType) {
      updates.push('session_type = ?');
      values.push(session.sessionType);
    }
    if (session.notes !== undefined) {
      updates.push('notes = ?');
      values.push(session.notes);
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(sessionId);

    await db.runAsync(`
      UPDATE sessions SET ${updates.join(', ')} WHERE id = ?
    `, values);
  }

  // Update focus areas if provided
  if (session.focusAreas) {
    await db.runAsync('DELETE FROM session_focus_areas WHERE session_id = ?', [sessionId]);
    for (const area of session.focusAreas) {
      await db.runAsync(`
        INSERT INTO session_focus_areas (session_id, focus_area)
        VALUES (?, ?)
      `, [sessionId, area]);
    }
  }

  // Update rolls if provided
  if (session.rolls) {
    await db.runAsync('DELETE FROM rolls WHERE session_id = ?', [sessionId]);
    for (const roll of session.rolls) {
      await db.runAsync(`
        INSERT INTO rolls (session_id, opponent_name, opponent_belt, result, submissions_by_me, submissions_on_me, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        sessionId,
        roll.opponentName,
        roll.opponentBelt,
        roll.result,
        JSON.stringify(roll.submissionsByMe),
        JSON.stringify(roll.submissionsOnMe),
        roll.notes || null
      ]);
    }
  }
}

export async function getSessionById(sessionId: number): Promise<Session | null> {
  const db = await getDatabase();
  
  const session = await db.getFirstAsync<any>(`
    SELECT * FROM sessions WHERE id = ?
  `, [sessionId]);

  if (!session) return null;

  const focusAreas = await db.getAllAsync<{ focus_area: string }>(`
    SELECT focus_area FROM session_focus_areas WHERE session_id = ?
  `, [sessionId]);

  const rolls = await db.getAllAsync<any>(`
    SELECT * FROM rolls WHERE session_id = ? ORDER BY id
  `, [sessionId]);

  return {
    id: session.id,
    dateISO: session.date_iso,
    dateDisplay: session.date_display,
    durationMinutes: session.duration_minutes,
    gym: session.gym,
    sessionType: session.session_type,
    notes: session.notes,
    focusAreas: focusAreas.map(f => f.focus_area),
    rolls: rolls.map(r => ({
      id: r.id,
      opponentName: r.opponent_name,
      opponentBelt: r.opponent_belt,
      result: r.result,
      submissionsByMe: r.submissions_by_me ? JSON.parse(r.submissions_by_me) : [],
      submissionsOnMe: r.submissions_on_me ? JSON.parse(r.submissions_on_me) : [],
      notes: r.notes
    }))
  };
}
