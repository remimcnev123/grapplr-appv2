import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { getAllSessions, addSession as dbAddSession, Session as DBSession } from '@/database/sessionsService';
import { openDatabase } from '@/database/db';
import { createSession as supabaseCreateSession, addFocusArea, createRoll } from '@/database/supabaseTrainingService';
import { supabase } from '@/lib/supabase';

export type SubmissionName =
  | 'Armbar'
  | 'Triangle'
  | 'Rear Naked Choke'
  | 'Guillotine'
  | 'Kimura'
  | 'Americana'
  | 'Heel Hook'
  | 'Ankle Lock'
  | 'Cross Collar'
  | 'Ezekiel'
  | 'Other';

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
  gymId?: string; // UUID for foreign key relationship
  sessionType: string;
  focusAreas: string[];
  rolls: Roll[];
  notes?: string;
};

export type SessionsContextType = {
  sessions: Session[];
  addSession: (s: Omit<Session, 'id'>) => Promise<void>;
  refreshSessions: () => Promise<void>;
  isLoading: boolean;
  stats: {
    totalSessions: number;
    mostCommonSubsByMe: { name: string; count: number }[];
    mostCommonSubsOnMe: { name: string; count: number }[];
    streakDays: number;
    totalDurationThisMonth: number;
    totalDurationAllTime: number;
    topFocusAreas: { area: string; count: number }[];
  };
};

const SessionsContext = createContext<SessionsContextType | undefined>(undefined);

export function SessionsProvider({ children }: { children: React.ReactNode }) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize database and load sessions on mount
  useEffect(() => {
    let mounted = true;
    
    const init = async () => {
      try {
        await openDatabase();
        const loadedSessions = await getAllSessions();
        if (mounted) {
          setSessions(loadedSessions);
          setIsLoading(false);
        }
      } catch (error) {
        console.error('Failed to load sessions:', error);
        if (mounted) {
          setIsLoading(false);
        }
      }
    };
    
    init();
    
    return () => {
      mounted = false;
    };
  }, []);

  const addSession = async (s: Omit<Session, 'id'>) => {
    try {
      // Add to local SQLite database
      const newId = await dbAddSession(s);
      const newSession = { ...s, id: newId };
      setSessions(prev => [newSession, ...prev]);

      // Sync to Supabase if user is authenticated
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          // Get user's gym_id from their profile
          const { data: profileData } = await supabase
            .from('profiles')
            .select('gym_id, gym')
            .eq('id', user.id)
            .single();

          console.log('📤 Syncing session to Supabase:', {
            user_id: user.id,
            gym: s.gym,
            gymId: s.gymId || profileData?.gym_id,
            date: s.dateISO,
            duration: s.durationMinutes
          });

          // CRITICAL: Ensure gym_id is set
          const finalGymId = s.gymId || profileData?.gym_id;
          
          if (!finalGymId) {
            console.warn('⚠️ No gym_id found! Session will not appear in gym dashboard stats.');
            console.warn('Profile gym_id:', profileData?.gym_id);
            console.warn('Session gymId:', s.gymId);
          }

          // Create session in Supabase
          const supabaseSessionId = await supabaseCreateSession({
            dateIso: s.dateISO,
            dateDisplay: s.dateDisplay,
            durationMinutes: s.durationMinutes,
            gym: s.gym, // Keep for backward compatibility
            gymId: finalGymId, // CRITICAL: Must have gym UUID
            sessionType: s.sessionType,
            notes: s.notes
          });

          console.log(`✅ Session created in Supabase with ID: ${supabaseSessionId}`);
          console.log(`✅ Linked to gym_id: ${finalGymId}`);

          // Add focus areas
          for (const area of s.focusAreas) {
            await addFocusArea(supabaseSessionId, area);
          }

          // Add rolls
          for (const roll of s.rolls) {
            await createRoll({
              sessionId: supabaseSessionId,
              opponentName: roll.opponentName,
              opponentBelt: roll.opponentBelt,
              result: roll.result,
              submissionsByMe: JSON.stringify(roll.submissionsByMe),
              submissionsOnMe: JSON.stringify(roll.submissionsOnMe),
              notes: roll.notes
            });
          }

          console.log('✅ Session fully synced to Supabase with rolls and focus areas');
        }
      } catch (syncError) {
        console.error('❌ Failed to sync session to Supabase (local session still saved):', syncError);
        // Don't throw - local save succeeded
      }
    } catch (error) {
      console.error('Failed to add session:', error);
      throw error;
    }
  };

  const refreshSessions = async () => {
    try {
      const loadedSessions = await getAllSessions();
      setSessions(loadedSessions);
    } catch (error) {
      console.error('Failed to refresh sessions:', error);
    }
  };

  const stats = useMemo(() => {
    // Submission counts - by me
    const countsByMe = new Map<string, number>();
    const countsOnMe = new Map<string, number>();
    
    for (const s of sessions) {
      for (const r of s.rolls) {
        for (const sub of r.submissionsByMe) {
          countsByMe.set(sub, (countsByMe.get(sub) || 0) + 1);
        }
        for (const sub of r.submissionsOnMe) {
          countsOnMe.set(sub, (countsOnMe.get(sub) || 0) + 1);
        }
      }
    }
    
    const arr = Array.from(countsByMe.entries()).map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    
    const arrOnMe = Array.from(countsOnMe.entries()).map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Streak calculation: consecutive days with sessions
    let streakDays = 0;
    if (sessions.length > 0) {
      const sortedSessions = [...sessions].sort((a, b) => 
        new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()
      );
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      let currentDate = today;
      for (const session of sortedSessions) {
        const sessionDate = new Date(session.dateISO);
        sessionDate.setHours(0, 0, 0, 0);
        
        const diffDays = Math.floor((currentDate.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (diffDays === streakDays) {
          streakDays++;
          currentDate = sessionDate;
        } else if (diffDays > streakDays) {
          break;
        }
      }
    }

    // Total duration this month
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    const totalDurationThisMonth = sessions
      .filter(s => {
        const d = new Date(s.dateISO);
        return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
      })
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    // Total duration all time
    const totalDurationAllTime = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);

    // Top focus areas by frequency
    const focusCounts = new Map<string, number>();
    for (const s of sessions) {
      for (const area of s.focusAreas) {
        focusCounts.set(area, (focusCounts.get(area) || 0) + 1);
      }
    }
    const topFocusAreas = Array.from(focusCounts.entries())
      .map(([area, count]) => ({ area, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalSessions: sessions.length,
      mostCommonSubsByMe: arr,
      mostCommonSubsOnMe: arrOnMe,
      streakDays,
      totalDurationThisMonth,
      totalDurationAllTime,
      topFocusAreas,
    };
  }, [sessions]);

  const value: SessionsContextType = { sessions, addSession, refreshSessions, isLoading, stats };
  return <SessionsContext.Provider value={value}>{children}</SessionsContext.Provider>;
}

export function useSessions() {
  const ctx = useContext(SessionsContext);
  if (!ctx) throw new Error('useSessions must be used within SessionsProvider');
  return ctx;
}
