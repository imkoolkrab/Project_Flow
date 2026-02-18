import { useCallback, useMemo } from 'react';
import { useBatchedStore } from './useBatchedStore';
import { Session, FocusMode } from '../types';
import { generateId } from '../utils/formatTime';

export interface SessionStats {
  todaySessions: number;
  todayMinutes: number;
  totalSessions: number;
  totalMinutes: number;
  streak: number;
  avgRating: number;
}

export function useSession() {
  const [sessions, setSessions] = useBatchedStore<Session[]>('sessions', []);
  const [streak, setStreak] = useBatchedStore<number>('streak', 0);

  const addSession = useCallback((
    mode: FocusMode,
    duration: number,
    completed: boolean,
    extras?: Partial<Session>
  ) => {
    const session: Session = {
      id: generateId(),
      date: new Date().toISOString(),
      mode,
      duration,
      completed,
      ...extras,
    };

    // Use functional update to get current state and update streak atomically
    setSessions(prev => {
      // Update streak based on current (not stale) sessions
      if (completed) {
        const today = new Date().toDateString();
        const lastSession = prev[0];

        if (lastSession) {
          const lastDate = new Date(lastSession.date).toDateString();
          const yesterday = new Date(Date.now() - 86400000).toDateString();

          if (lastDate === today) {
            // Already logged today, streak unchanged
          } else if (lastDate === yesterday) {
            // Consecutive day
            setStreak(s => s + 1);
          } else {
            // Streak broken, start fresh
            setStreak(1);
          }
        } else {
          setStreak(1);
        }
      }

      return [session, ...prev].slice(0, 500);
    });

    return session;
  }, [setSessions, setStreak]);

  const stats: SessionStats = useMemo(() => {
    const today = new Date().toDateString();
    const todaySessions = sessions.filter(
      s => new Date(s.date).toDateString() === today && s.completed
    );
    
    const completedSessions = sessions.filter(s => s.completed);
    const ratedSessions = sessions.filter(s => s.rating);
    
    return {
      todaySessions: todaySessions.length,
      todayMinutes: todaySessions.reduce((sum, s) => sum + s.duration, 0),
      totalSessions: completedSessions.length,
      totalMinutes: completedSessions.reduce((sum, s) => sum + s.duration, 0),
      streak,
      avgRating: ratedSessions.length > 0
        ? ratedSessions.reduce((sum, s) => sum + (s.rating || 0), 0) / ratedSessions.length
        : 0,
    };
  }, [sessions, streak]);

  return {
    sessions,
    stats,
    addSession,
  };
}