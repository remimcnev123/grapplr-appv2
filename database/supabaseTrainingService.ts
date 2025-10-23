import { supabase } from '@/lib/supabase';

// =====================================================
// TRAINING SESSION SYNC SERVICE
// Syncs training data across devices via Supabase
// =====================================================

export type TrainingSession = {
  id: string;
  userId: string;
  dateIso: string;
  dateDisplay: string;
  durationMinutes: number;
  gym: string; // Deprecated - kept for backward compatibility
  gymId?: string | null; // UUID foreign key to gyms table
  sessionType: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type Roll = {
  id: string;
  sessionId: string;
  userId: string;
  opponentName: string;
  opponentBelt: string;
  result: string;
  submissionsByMe?: string;
  submissionsOnMe?: string;
  notes?: string;
  createdAt: string;
};

export type SessionFocusArea = {
  id: string;
  sessionId: string;
  focusArea: string;
};

export type TrainingAnalysis = {
  id: string;
  userId: string;
  sessionId?: string;
  videoUrl?: string;
  analysisType: string;
  analysisData: any;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  createdAt: string;
};

// =====================================================
// TRAINING SESSION FUNCTIONS
// =====================================================

export async function createSession(session: Omit<TrainingSession, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('training_sessions')
    .insert({
      user_id: user.id,
      date_iso: session.dateIso,
      date_display: session.dateDisplay,
      duration_minutes: session.durationMinutes,
      gym: session.gym, // Keep for backward compatibility
      gym_id: session.gymId || null, // Store gym UUID foreign key
      session_type: session.sessionType,
      notes: session.notes || null
    })
    .select('id')
    .single();

  if (error) throw error;
  return data.id;
}

export async function getUserSessions(limit?: number): Promise<TrainingSession[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  let query = supabase
    .from('training_sessions')
    .select('*')
    .eq('user_id', user.id)
    .order('date_iso', { ascending: false });

  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map(s => ({
    id: s.id,
    userId: s.user_id,
    dateIso: s.date_iso,
    dateDisplay: s.date_display,
    durationMinutes: s.duration_minutes,
    gym: s.gym,
    sessionType: s.session_type,
    notes: s.notes,
    createdAt: s.created_at,
    updatedAt: s.updated_at
  }));
}

export async function getSession(sessionId: string): Promise<TrainingSession | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('training_sessions')
    .select('*')
    .eq('id', sessionId)
    .eq('user_id', user.id)
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    userId: data.user_id,
    dateIso: data.date_iso,
    dateDisplay: data.date_display,
    durationMinutes: data.duration_minutes,
    gym: data.gym,
    sessionType: data.session_type,
    notes: data.notes,
    createdAt: data.created_at,
    updatedAt: data.updated_at
  };
}

export async function updateSession(sessionId: string, updates: Partial<Omit<TrainingSession, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const updateData: any = {};
  if (updates.dateIso) updateData.date_iso = updates.dateIso;
  if (updates.dateDisplay) updateData.date_display = updates.dateDisplay;
  if (updates.durationMinutes) updateData.duration_minutes = updates.durationMinutes;
  if (updates.gym) updateData.gym = updates.gym;
  if (updates.sessionType) updateData.session_type = updates.sessionType;
  if (updates.notes !== undefined) updateData.notes = updates.notes;

  const { error } = await supabase
    .from('training_sessions')
    .update(updateData)
    .eq('id', sessionId)
    .eq('user_id', user.id);

  if (error) throw error;
}

export async function deleteSession(sessionId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('training_sessions')
    .delete()
    .eq('id', sessionId)
    .eq('user_id', user.id);

  if (error) throw error;
}

// =====================================================
// ROLL FUNCTIONS
// =====================================================

export async function createRoll(roll: Omit<Roll, 'id' | 'userId' | 'createdAt'>): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('rolls')
    .insert({
      session_id: roll.sessionId,
      user_id: user.id,
      opponent_name: roll.opponentName,
      opponent_belt: roll.opponentBelt,
      result: roll.result,
      submissions_by_me: roll.submissionsByMe || null,
      submissions_on_me: roll.submissionsOnMe || null,
      notes: roll.notes || null
    })
    .select('id')
    .single();

  if (error) throw error;
  return data.id;
}

export async function getSessionRolls(sessionId: string): Promise<Roll[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('rolls')
    .select('*')
    .eq('session_id', sessionId)
    .eq('user_id', user.id)
    .order('created_at', { ascending: true });

  if (error || !data) return [];

  return data.map(r => ({
    id: r.id,
    sessionId: r.session_id,
    userId: r.user_id,
    opponentName: r.opponent_name,
    opponentBelt: r.opponent_belt,
    result: r.result,
    submissionsByMe: r.submissions_by_me,
    submissionsOnMe: r.submissions_on_me,
    notes: r.notes,
    createdAt: r.created_at
  }));
}

export async function deleteRoll(rollId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('rolls')
    .delete()
    .eq('id', rollId)
    .eq('user_id', user.id);

  if (error) throw error;
}

// =====================================================
// FOCUS AREA FUNCTIONS
// =====================================================

export async function addFocusArea(sessionId: string, focusArea: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('session_focus_areas')
    .insert({
      session_id: sessionId,
      focus_area: focusArea
    });

  if (error && !error.message.includes('duplicate')) throw error;
}

export async function getSessionFocusAreas(sessionId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('session_focus_areas')
    .select('focus_area')
    .eq('session_id', sessionId);

  if (error || !data) return [];
  return data.map(f => f.focus_area);
}

export async function removeFocusArea(sessionId: string, focusArea: string): Promise<void> {
  const { error } = await supabase
    .from('session_focus_areas')
    .delete()
    .eq('session_id', sessionId)
    .eq('focus_area', focusArea);

  if (error) throw error;
}

// =====================================================
// ANALYSIS FUNCTIONS
// =====================================================

export async function createAnalysis(analysis: Omit<TrainingAnalysis, 'id' | 'userId' | 'createdAt'>): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('training_analyses')
    .insert({
      user_id: user.id,
      session_id: analysis.sessionId || null,
      video_url: analysis.videoUrl || null,
      analysis_type: analysis.analysisType,
      analysis_data: analysis.analysisData,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      recommendations: analysis.recommendations
    })
    .select('id')
    .single();

  if (error) throw error;
  return data.id;
}

export async function getUserAnalyses(limit?: number): Promise<TrainingAnalysis[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  let query = supabase
    .from('training_analyses')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map(a => ({
    id: a.id,
    userId: a.user_id,
    sessionId: a.session_id,
    videoUrl: a.video_url,
    analysisType: a.analysis_type,
    analysisData: a.analysis_data,
    strengths: a.strengths || [],
    weaknesses: a.weaknesses || [],
    recommendations: a.recommendations || [],
    createdAt: a.created_at
  }));
}

export async function deleteAnalysis(analysisId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('training_analyses')
    .delete()
    .eq('id', analysisId)
    .eq('user_id', user.id);

  if (error) throw error;
}

// =====================================================
// STATS FUNCTIONS (aggregated from Supabase data)
// =====================================================

export async function getUserStats() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  // Get total sessions
  const { count: totalSessions } = await supabase
    .from('training_sessions')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  // Get total rolls
  const { count: totalRolls } = await supabase
    .from('rolls')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  // Get win/loss stats
  const { data: rolls } = await supabase
    .from('rolls')
    .select('result')
    .eq('user_id', user.id);

  const wins = rolls?.filter(r => r.result === 'win').length || 0;
  const losses = rolls?.filter(r => r.result === 'loss').length || 0;
  const draws = rolls?.filter(r => r.result === 'draw').length || 0;

  return {
    totalSessions: totalSessions || 0,
    totalRolls: totalRolls || 0,
    wins,
    losses,
    draws
  };
}

// =====================================================
// UPLOAD TRAINING VIDEO
// =====================================================

export async function uploadTrainingVideo(uri: string, sessionId?: string): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const ext = uri.split('.').pop() || 'mp4';
  const fileName = `${user.id}/${Date.now()}.${ext}`;

  const res = await fetch(uri);
  const blob = await res.blob();

  const { error: uploadError } = await supabase.storage
    .from('training-media')
    .upload(fileName, blob, {
      cacheControl: '3600',
      upsert: false
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage
    .from('training-media')
    .getPublicUrl(fileName);

  return data.publicUrl;
}

// =====================================================
// GYM STATISTICS FUNCTIONS
// Aggregate data from all grapplers at a specific gym
// =====================================================

export type GymStats = {
  totalMembers: number;
  activeToday: number;
  totalHoursThisWeek: number;
  averageAttendance: number;
  newMembersThisMonth: number;
  upcomingEvents: number;
};

export type TopMember = {
  userId: string;
  name: string;
  belt: string;
  sessions: number;
  hours: number;
};

/**
 * Get aggregated statistics for a specific gym
 * @param gymId The UUID of the gym to get stats for
 * @returns Gym statistics
 */
export async function getGymStats(gymId: string): Promise<GymStats> {
  try {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    const weekStart = startOfWeek.toISOString().split('T')[0];
    
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthStart = startOfMonth.toISOString().split('T')[0];

    // Get all profiles that train at this gym (total members)
    const { data: members, error: membersError } = await supabase
      .from('profiles')
      .select('id, created_at')
      .eq('gym_id', gymId) // Query by foreign key
      .eq('account_type', 'grappler');

    if (membersError) throw membersError;

    const totalMembers = members?.length || 0;

    // Get new members this month
    const newMembersThisMonth = members?.filter(m => {
      const createdDate = new Date(m.created_at).toISOString().split('T')[0];
      return createdDate >= monthStart;
    }).length || 0;

    // Get sessions at this gym for this week
    // First try with gym_id (preferred)
    let { data: weekSessions, error: weekError } = await supabase
      .from('training_sessions')
      .select('duration_minutes, date_iso, user_id, gym_id')
      .eq('gym_id', gymId) // Query by foreign key
      .gte('date_iso', weekStart);

    if (weekError) {
      console.error('❌ Error fetching week sessions:', weekError);
      throw weekError;
    }

    console.log(`📊 Week sessions with gym_id '${gymId}':`, weekSessions?.length || 0);

    // If no sessions found with gym_id, try fallback to gym name
    if (!weekSessions || weekSessions.length === 0) {
      // Get gym name for fallback query
      const { data: gymData } = await supabase
        .from('gyms')
        .select('name')
        .eq('id', gymId)
        .single();

      if (gymData?.name) {
        console.log(`⚠️ No sessions found with gym_id, trying fallback with gym name: ${gymData.name}`);
        const { data: fallbackSessions } = await supabase
          .from('training_sessions')
          .select('duration_minutes, date_iso, user_id, gym_id, gym')
          .ilike('gym', gymData.name)
          .gte('date_iso', weekStart);

        weekSessions = fallbackSessions || [];
        console.log(`📊 Fallback found ${weekSessions.length} sessions by gym name`);
      }
    }

    // Calculate total hours this week
    const totalMinutes = weekSessions?.reduce((sum, session) => sum + (session.duration_minutes || 0), 0) || 0;
    const totalHoursThisWeek = Math.round(totalMinutes / 60);

    // Get unique users who trained today
    let { data: todaySessions, error: todayError } = await supabase
      .from('training_sessions')
      .select('user_id, gym_id')
      .eq('gym_id', gymId) // Query by foreign key
      .eq('date_iso', today);

    if (todayError) {
      console.error('❌ Error fetching today sessions:', todayError);
      throw todayError;
    }

    console.log(`📊 Today sessions with gym_id '${gymId}':`, todaySessions?.length || 0);

    // Fallback to gym name if no sessions found
    if (!todaySessions || todaySessions.length === 0) {
      const { data: gymData } = await supabase
        .from('gyms')
        .select('name')
        .eq('id', gymId)
        .single();

      if (gymData?.name) {
        console.log(`⚠️ No today sessions with gym_id, trying fallback with gym name: ${gymData.name}`);
        const { data: fallbackToday } = await supabase
          .from('training_sessions')
          .select('user_id, gym_id, gym')
          .ilike('gym', gymData.name)
          .eq('date_iso', today);

        todaySessions = fallbackToday || [];
        console.log(`📊 Fallback found ${todaySessions.length} today sessions by gym name`);
      }
    }

    const uniqueUsersToday = new Set(todaySessions?.map(s => s.user_id) || []);
    const activeToday = uniqueUsersToday.size;

    // Calculate average attendance (unique users per day this week)
    const uniqueUsersByDay = new Map<string, Set<string>>();
    weekSessions?.forEach(session => {
      if (!uniqueUsersByDay.has(session.date_iso)) {
        uniqueUsersByDay.set(session.date_iso, new Set());
      }
      uniqueUsersByDay.get(session.date_iso)?.add(session.user_id);
    });

    const dailyCounts = Array.from(uniqueUsersByDay.values()).map(set => set.size);
    const averageAttendance = dailyCounts.length > 0 
      ? Math.round(dailyCounts.reduce((sum, count) => sum + count, 0) / dailyCounts.length)
      : 0;

    // For now, upcoming events is 0 (would need events table integration)
    const upcomingEvents = 0;

    return {
      totalMembers,
      activeToday,
      totalHoursThisWeek,
      averageAttendance,
      newMembersThisMonth,
      upcomingEvents
    };
  } catch (error) {
    console.error('Error fetching gym stats:', error);
    return {
      totalMembers: 0,
      activeToday: 0,
      totalHoursThisWeek: 0,
      averageAttendance: 0,
      newMembersThisMonth: 0,
      upcomingEvents: 0
    };
  }
}

/**
 * Get top members by session count for a specific gym
 * @param gymId The UUID of the gym
 * @param limit Maximum number of members to return
 * @returns Array of top members
 */
export async function getTopMembers(gymId: string, limit: number = 5): Promise<TopMember[]> {
  try {
    // Get all sessions at this gym with user info
    let { data: sessions, error } = await supabase
      .from('training_sessions')
      .select('user_id, duration_minutes, gym_id')
      .eq('gym_id', gymId); // Query by foreign key

    if (error) throw error;

    console.log(`📊 Top members query: found ${sessions?.length || 0} sessions with gym_id`);

    // Fallback to gym name if needed
    if (!sessions || sessions.length === 0) {
      const { data: gymData } = await supabase
        .from('gyms')
        .select('name')
        .eq('id', gymId)
        .single();

      if (gymData?.name) {
        console.log(`⚠️ Trying fallback with gym name: ${gymData.name}`);
        const { data: fallbackSessions } = await supabase
          .from('training_sessions')
          .select('user_id, duration_minutes, gym_id, gym')
          .ilike('gym', gymData.name);

        sessions = fallbackSessions || [];
        console.log(`📊 Fallback found ${sessions.length} sessions by gym name`);
      }
    }

    // Aggregate by user
    const userStats = new Map<string, { sessions: number; minutes: number }>();
    sessions?.forEach(session => {
      const current = userStats.get(session.user_id) || { sessions: 0, minutes: 0 };
      userStats.set(session.user_id, {
        sessions: current.sessions + 1,
        minutes: current.minutes + (session.duration_minutes || 0)
      });
    });

    // Get user profiles
    const userIds = Array.from(userStats.keys());
    if (userIds.length === 0) return [];

    const { data: profiles, error: profileError } = await supabase
      .from('profiles')
      .select('id, name, belt')
      .in('id', userIds);

    if (profileError) throw profileError;

    // Combine data
    const topMembers: TopMember[] = profiles?.map(profile => {
      const stats = userStats.get(profile.id)!;
      return {
        userId: profile.id,
        name: profile.name,
        belt: profile.belt,
        sessions: stats.sessions,
        hours: Math.round(stats.minutes / 60 * 10) / 10 // Round to 1 decimal
      };
    }) || [];

    // Sort by sessions and return top N
    return topMembers
      .sort((a, b) => b.sessions - a.sessions)
      .slice(0, limit);
  } catch (error) {
    console.error('Error fetching top members:', error);
    return [];
  }
}

/**
 * Get daily attendance for the current week
 * @param gymId The UUID of the gym
 * @returns Array of daily attendance counts (Sunday to Saturday)
 */
export async function getDailyAttendance(gymId: string): Promise<number[]> {
  try {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday
    const weekStart = startOfWeek.toISOString().split('T')[0];
    
    // Get all sessions for the week at once
    let { data: allSessions, error } = await supabase
      .from('training_sessions')
      .select('user_id, date_iso, gym_id')
      .eq('gym_id', gymId)
      .gte('date_iso', weekStart);

    if (error) throw error;

    console.log(`📊 Daily attendance: found ${allSessions?.length || 0} sessions with gym_id`);

    // Fallback to gym name if needed
    if (!allSessions || allSessions.length === 0) {
      const { data: gymData } = await supabase
        .from('gyms')
        .select('name')
        .eq('id', gymId)
        .single();

      if (gymData?.name) {
        console.log(`⚠️ Trying fallback with gym name: ${gymData.name}`);
        const { data: fallbackSessions } = await supabase
          .from('training_sessions')
          .select('user_id, date_iso, gym_id, gym')
          .ilike('gym', gymData.name)
          .gte('date_iso', weekStart);

        allSessions = fallbackSessions || [];
        console.log(`📊 Fallback found ${allSessions.length} sessions by gym name`);
      }
    }

    // Group sessions by date
    const sessionsByDate = new Map<string, Set<string>>();
    allSessions?.forEach(session => {
      if (!sessionsByDate.has(session.date_iso)) {
        sessionsByDate.set(session.date_iso, new Set());
      }
      sessionsByDate.get(session.date_iso)?.add(session.user_id);
    });

    // Build array for each day of the week
    const days: number[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];

      const uniqueUsers = sessionsByDate.get(dateStr) || new Set();
      days.push(uniqueUsers.size);
    }

    return days;
  } catch (error) {
    console.error('Error fetching daily attendance:', error);
    return [0, 0, 0, 0, 0, 0, 0];
  }
}
