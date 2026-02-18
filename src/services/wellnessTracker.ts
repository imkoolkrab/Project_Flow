/**
 * Wellness Tracker - Comprehensive wellness and health tracking
 *
 * Features:
 * - Guided meditation library
 * - Mood journaling
 * - Sleep tracking integration
 * - Hydration reminders
 * - Wellness score
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type MoodType = 'amazing' | 'good' | 'okay' | 'bad' | 'terrible';

export interface MoodEntry {
  id: string;
  mood: MoodType;
  energy: number; // 1-5
  stress: number; // 1-5
  notes?: string;
  timestamp: number;
}

export interface MeditationSession {
  id: string;
  type: 'guided' | 'unguided' | 'breathing';
  duration: number; // minutes
  title: string;
  instructor?: string;
  completed: boolean;
  startTime: number;
  endTime?: number;
}

export interface SleepEntry {
  id: string;
  bedtime: number;
  wakeTime: number;
  duration: number; // minutes
  quality: 1 | 2 | 3 | 4 | 5;
  notes?: string;
}

export interface HydrationEntry {
  id: string;
  amount: number; // ml
  timestamp: number;
}

export interface WellnessScore {
  overall: number; // 0-100
  mood: number;
  sleep: number;
  hydration: number;
  meditation: number;
  focus: number;
}

export interface GuidedMeditation {
  id: string;
  title: string;
  description: string;
  duration: number;
  instructor: string;
  category: 'stress-relief' | 'sleep' | 'focus' | 'anxiety' | 'mindfulness';
  audioUrl?: string;
  imageUrl?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

// Meditation Library
export const MEDITATION_LIBRARY: GuidedMeditation[] = [
  {
    id: 'stress-relief-1',
    title: 'Quick Stress Relief',
    description: 'A brief meditation to release tension and calm your mind',
    duration: 5,
    instructor: 'Sarah Chen',
    category: 'stress-relief',
    difficulty: 'beginner',
  },
  {
    id: 'focus-boost-1',
    title: 'Pre-Work Focus Boost',
    description: 'Prepare your mind for deep, concentrated work',
    duration: 10,
    instructor: 'Marcus Johnson',
    category: 'focus',
    difficulty: 'beginner',
  },
  {
    id: 'sleep-1',
    title: 'Deep Sleep Meditation',
    description: 'Drift into restful, rejuvenating sleep',
    duration: 20,
    instructor: 'Luna Martinez',
    category: 'sleep',
    difficulty: 'beginner',
  },
  {
    id: 'anxiety-1',
    title: 'Anxiety Release',
    description: 'Let go of worry and find inner peace',
    duration: 15,
    instructor: 'Dr. James Park',
    category: 'anxiety',
    difficulty: 'intermediate',
  },
  {
    id: 'mindfulness-1',
    title: 'Mindful Awareness',
    description: 'Develop present-moment awareness and clarity',
    duration: 30,
    instructor: 'Sarah Chen',
    category: 'mindfulness',
    difficulty: 'advanced',
  },
  {
    id: 'focus-deep-1',
    title: 'Deep Work Preparation',
    description: 'Extended meditation for maximum focus',
    duration: 25,
    instructor: 'Marcus Johnson',
    category: 'focus',
    difficulty: 'advanced',
  },
];

export class WellnessTracker {
  /**
   * Log mood entry
   */
  static async logMood(
    mood: MoodType,
    energy: number,
    stress: number,
    notes?: string
  ): Promise<MoodEntry> {
    const entry: MoodEntry = {
      id: `mood_${Date.now()}`,
      mood,
      energy,
      stress,
      notes,
      timestamp: Date.now(),
    };

    const entries = await this.getMoodEntries();
    entries.push(entry);
    await AsyncStorage.setItem('moodEntries', JSON.stringify(entries));

    return entry;
  }

  /**
   * Get mood entries
   */
  static async getMoodEntries(days: number = 30): Promise<MoodEntry[]> {
    try {
      const data = await AsyncStorage.getItem('moodEntries');
      const entries: MoodEntry[] = data ? JSON.parse(data) : [];

      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
      return entries.filter((e) => e.timestamp >= cutoff);
    } catch (error) {
      return [];
    }
  }

  /**
   * Start meditation session
   */
  static async startMeditation(
    meditationId: string,
    type: 'guided' | 'unguided' | 'breathing' = 'guided'
  ): Promise<MeditationSession> {
    const meditation = MEDITATION_LIBRARY.find((m) => m.id === meditationId);

    const session: MeditationSession = {
      id: `meditation_${Date.now()}`,
      type,
      duration: meditation?.duration || 10,
      title: meditation?.title || 'Meditation',
      instructor: meditation?.instructor,
      completed: false,
      startTime: Date.now(),
    };

    await this.saveMeditationSession(session);
    return session;
  }

  /**
   * Complete meditation session
   */
  static async completeMeditation(sessionId: string): Promise<void> {
    const sessions = await this.getMeditationSessions();
    const session = sessions.find((s) => s.id === sessionId);

    if (session) {
      session.completed = true;
      session.endTime = Date.now();
      await AsyncStorage.setItem('meditationSessions', JSON.stringify(sessions));
    }
  }

  /**
   * Get meditation sessions
   */
  static async getMeditationSessions(days: number = 30): Promise<MeditationSession[]> {
    try {
      const data = await AsyncStorage.getItem('meditationSessions');
      const sessions: MeditationSession[] = data ? JSON.parse(data) : [];

      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
      return sessions.filter((s) => s.startTime >= cutoff);
    } catch (error) {
      return [];
    }
  }

  /**
   * Log sleep entry
   */
  static async logSleep(
    bedtime: number,
    wakeTime: number,
    quality: 1 | 2 | 3 | 4 | 5,
    notes?: string
  ): Promise<SleepEntry> {
    const duration = (wakeTime - bedtime) / (60 * 1000); // minutes

    const entry: SleepEntry = {
      id: `sleep_${Date.now()}`,
      bedtime,
      wakeTime,
      duration,
      quality,
      notes,
    };

    const entries = await this.getSleepEntries();
    entries.push(entry);
    await AsyncStorage.setItem('sleepEntries', JSON.stringify(entries));

    return entry;
  }

  /**
   * Get sleep entries
   */
  static async getSleepEntries(days: number = 30): Promise<SleepEntry[]> {
    try {
      const data = await AsyncStorage.getItem('sleepEntries');
      const entries: SleepEntry[] = data ? JSON.parse(data) : [];

      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
      return entries.filter((e) => e.wakeTime >= cutoff);
    } catch (error) {
      return [];
    }
  }

  /**
   * Log water intake
   */
  static async logHydration(amount: number): Promise<HydrationEntry> {
    const entry: HydrationEntry = {
      id: `hydration_${Date.now()}`,
      amount,
      timestamp: Date.now(),
    };

    const entries = await this.getHydrationEntries();
    entries.push(entry);
    await AsyncStorage.setItem('hydrationEntries', JSON.stringify(entries));

    return entry;
  }

  /**
   * Get hydration entries
   */
  static async getHydrationEntries(days: number = 1): Promise<HydrationEntry[]> {
    try {
      const data = await AsyncStorage.getItem('hydrationEntries');
      const entries: HydrationEntry[] = data ? JSON.parse(data) : [];

      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
      return entries.filter((e) => e.timestamp >= cutoff);
    } catch (error) {
      return [];
    }
  }

  /**
   * Calculate wellness score
   */
  static async calculateWellnessScore(): Promise<WellnessScore> {
    const moodEntries = await this.getMoodEntries(7);
    const sleepEntries = await this.getSleepEntries(7);
    const hydrationEntries = await this.getHydrationEntries(1);
    const meditationSessions = await this.getMeditationSessions(7);

    // Mood score (0-100)
    const avgMood = moodEntries.length > 0
      ? moodEntries.reduce((sum, e) => {
          const moodValue = { amazing: 5, good: 4, okay: 3, bad: 2, terrible: 1 };
          return sum + moodValue[e.mood];
        }, 0) / moodEntries.length
      : 3;
    const moodScore = (avgMood / 5) * 100;

    // Sleep score (0-100)
    const avgSleepQuality = sleepEntries.length > 0
      ? sleepEntries.reduce((sum, e) => sum + e.quality, 0) / sleepEntries.length
      : 3;
    const avgSleepDuration = sleepEntries.length > 0
      ? sleepEntries.reduce((sum, e) => sum + e.duration, 0) / sleepEntries.length
      : 420; // 7 hours in minutes

    const sleepDurationScore = Math.min((avgSleepDuration / 480) * 100, 100); // 8 hours ideal
    const sleepQualityScore = (avgSleepQuality / 5) * 100;
    const sleepScore = (sleepDurationScore * 0.5 + sleepQualityScore * 0.5);

    // Hydration score (0-100)
    const dailyWaterIntake = hydrationEntries.reduce((sum, e) => sum + e.amount, 0);
    const hydrationScore = Math.min((dailyWaterIntake / 2000) * 100, 100); // 2L ideal

    // Meditation score (0-100)
    const meditationMinutes = meditationSessions
      .filter((s) => s.completed)
      .reduce((sum, s) => sum + s.duration, 0);
    const meditationScore = Math.min((meditationMinutes / 70) * 100, 100); // 10 min/day ideal

    // Focus score (from sessions - would need to be passed in)
    const focusScore = 75; // Placeholder

    // Overall score
    const overall = Math.round(
      moodScore * 0.25 +
      sleepScore * 0.25 +
      hydrationScore * 0.15 +
      meditationScore * 0.15 +
      focusScore * 0.20
    );

    return {
      overall,
      mood: Math.round(moodScore),
      sleep: Math.round(sleepScore),
      hydration: Math.round(hydrationScore),
      meditation: Math.round(meditationScore),
      focus: focusScore,
    };
  }

  /**
   * Get wellness insights
   */
  static async getWellnessInsights(): Promise<string[]> {
    const insights: string[] = [];
    const score = await this.calculateWellnessScore();

    if (score.mood < 60) {
      insights.push('Your mood has been lower than usual. Consider taking breaks and practicing self-care.');
    }

    if (score.sleep < 60) {
      insights.push('You may not be getting enough quality sleep. Try going to bed earlier tonight.');
    }

    if (score.hydration < 50) {
      insights.push('Stay hydrated! Aim for 8 glasses of water today.');
    }

    if (score.meditation < 40) {
      insights.push('Take 5 minutes for meditation or breathing exercises. Your mind will thank you.');
    }

    if (insights.length === 0) {
      insights.push('Great job! Your wellness score is strong. Keep up the healthy habits.');
    }

    return insights;
  }

  /**
   * Helper methods
   */
  private static async saveMeditationSession(session: MeditationSession): Promise<void> {
    const sessions = await this.getMeditationSessions();
    sessions.push(session);
    await AsyncStorage.setItem('meditationSessions', JSON.stringify(sessions));
  }
}
