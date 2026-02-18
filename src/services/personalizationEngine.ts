/**
 * Personalization Engine
 * Smart suggestions based on user behavior patterns
 *
 * Features:
 * - Peak performance time detection
 * - Optimal session duration recommendations
 * - Break timing suggestions
 * - Ambient sound recommendations
 * - Streak protection alerts
 * - Goal adjustments
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================
// TYPES
// ============================================

interface Session {
  id: string;
  duration: number;
  completed: boolean;
  startTime: Date;
  endTime?: Date;
  hourOfDay: number;
  dayOfWeek: number;
}

interface UserProfile {
  totalSessions: number;
  completionRate: number;
  averageSessionLength: number;
  peakHours: number[]; // Hours (0-23)
  peakDays: number[]; // Days (0-6, Sunday-Saturday)
  preferredDurations: number[]; // Most used durations
  longestStreak: number;
  currentStreak: number;
  lastSessionTime: Date | null;
}

interface Suggestion {
  id: string;
  type: 'session' | 'break' | 'goal' | 'streak' | 'sound' | 'duration';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  title: string;
  description: string;
  action?: string;
  data?: any;
  expiresAt?: Date;
}

// ============================================
// USER PROFILE ANALYSIS
// ============================================

/**
 * Analyze user sessions to build behavioral profile
 */
export function analyzeUserBehavior(sessions: Session[]): UserProfile {
  if (sessions.length === 0) {
    return {
      totalSessions: 0,
      completionRate: 0,
      averageSessionLength: 25,
      peakHours: [9, 14],
      peakDays: [1, 2, 3, 4, 5],
      preferredDurations: [25],
      longestStreak: 0,
      currentStreak: 0,
      lastSessionTime: null,
    };
  }

  const completed = sessions.filter((s) => s.completed);
  const totalSessions = sessions.length;
  const completionRate = completed.length / totalSessions;

  // Average session length
  const avgLength =
    completed.reduce((sum, s) => sum + s.duration, 0) / completed.length || 25;

  // Peak hours (when user is most productive)
  const hourCounts: Record<number, number> = {};
  completed.forEach((s) => {
    hourCounts[s.hourOfDay] = (hourCounts[s.hourOfDay] || 0) + 1;
  });
  const peakHours = Object.entries(hourCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([hour]) => parseInt(hour));

  // Peak days
  const dayCounts: Record<number, number> = {};
  completed.forEach((s) => {
    dayCounts[s.dayOfWeek] = (dayCounts[s.dayOfWeek] || 0) + 1;
  });
  const peakDays = Object.entries(dayCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([day]) => parseInt(day));

  // Preferred durations
  const durationCounts: Record<number, number> = {};
  completed.forEach((s) => {
    durationCounts[s.duration] = (durationCounts[s.duration] || 0) + 1;
  });
  const preferredDurations = Object.entries(durationCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 2)
    .map(([dur]) => parseInt(dur));

  // Streaks
  const { longestStreak, currentStreak } = calculateStreaks(sessions);

  // Last session time
  const lastSessionTime =
    sessions.length > 0
      ? new Date(sessions[sessions.length - 1].startTime)
      : null;

  return {
    totalSessions,
    completionRate,
    averageSessionLength: Math.round(avgLength),
    peakHours: peakHours.length > 0 ? peakHours : [9, 14],
    peakDays: peakDays.length > 0 ? peakDays : [1, 2, 3, 4, 5],
    preferredDurations: preferredDurations.length > 0 ? preferredDurations : [25],
    longestStreak,
    currentStreak,
    lastSessionTime,
  };
}

/**
 * Calculate streaks from sessions
 */
function calculateStreaks(sessions: Session[]): {
  longestStreak: number;
  currentStreak: number;
} {
  if (sessions.length === 0) return { longestStreak: 0, currentStreak: 0 };

  // Sort by date
  const sorted = sessions.sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  let longestStreak = 1;
  let currentStreak = 1;
  let tempStreak = 1;
  let lastDate: Date | null = null;

  sorted.forEach((session) => {
    const sessionDate = new Date(session.startTime);
    sessionDate.setHours(0, 0, 0, 0);

    if (lastDate) {
      const diffDays = Math.floor(
        (sessionDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (diffDays === 1) {
        // Consecutive day
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else if (diffDays > 1) {
        // Streak broken
        tempStreak = 1;
      }
    }

    lastDate = sessionDate;
  });

  // Calculate current streak
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lastSessionDate = new Date(sorted[sorted.length - 1].startTime);
  lastSessionDate.setHours(0, 0, 0, 0);
  const daysSinceLastSession = Math.floor(
    (today.getTime() - lastSessionDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  currentStreak = daysSinceLastSession <= 1 ? tempStreak : 0;

  return { longestStreak, currentStreak };
}

// ============================================
// SMART SUGGESTIONS
// ============================================

/**
 * Generate personalized suggestions based on user profile
 */
export function generateSuggestions(
  profile: UserProfile,
  currentTime: Date = new Date()
): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const hour = currentTime.getHours();
  const dayOfWeek = currentTime.getDay();

  // 1. Peak Time Session Suggestion
  if (profile.peakHours.includes(hour)) {
    suggestions.push({
      id: 'peak-time',
      type: 'session',
      priority: 'high',
      title: 'Your Peak Hour is Now! ⚡',
      description: `You're ${Math.round(profile.completionRate * 100)}% more likely to complete a session now.`,
      action: 'Start Session',
      data: { suggestedDuration: profile.preferredDurations[0] || 25 },
    });
  }

  // 2. Streak Protection
  if (profile.currentStreak >= 3 && profile.lastSessionTime) {
    const hoursSinceLastSession =
      (currentTime.getTime() - new Date(profile.lastSessionTime).getTime()) /
      (1000 * 60 * 60);

    if (hoursSinceLastSession >= 18) {
      const hoursLeft = 24 - hoursSinceLastSession;
      suggestions.push({
        id: 'streak-alert',
        type: 'streak',
        priority: hoursLeft < 6 ? 'urgent' : 'high',
        title: `Don't Break Your ${profile.currentStreak}-Day Streak! 🔥`,
        description: `${Math.floor(hoursLeft)} hours left to keep it alive.`,
        action: 'Quick Session',
        data: { suggestedDuration: 15 },
      });
    }
  }

  // 3. Optimal Duration Recommendation
  if (profile.totalSessions >= 10) {
    const optimalDuration = calculateOptimalDuration(profile, hour);
    if (optimalDuration !== profile.preferredDurations[0]) {
      suggestions.push({
        id: 'optimal-duration',
        type: 'duration',
        priority: 'medium',
        title: 'Try a Different Duration',
        description: `Based on your patterns, ${optimalDuration} minutes works best for you at this time.`,
        action: `Start ${optimalDuration} min`,
        data: { suggestedDuration: optimalDuration },
      });
    }
  }

  // 4. Goal Adjustment
  if (profile.totalSessions >= 20) {
    const suggestedGoal = calculateSuggestedGoal(profile);
    suggestions.push({
      id: 'goal-adjustment',
      type: 'goal',
      priority: 'low',
      title: 'Update Your Goal',
      description: `You're averaging ${profile.averageSessionLength} minutes per day. Consider adjusting your goal!`,
      action: 'Adjust Goal',
      data: { suggestedGoal },
    });
  }

  // 5. Break Reminder (after long sessions)
  if (profile.averageSessionLength >= 45) {
    suggestions.push({
      id: 'break-reminder',
      type: 'break',
      priority: 'medium',
      title: 'Remember to Take Breaks 🧘',
      description: 'After long sessions, a 10-minute break helps you stay fresh.',
      action: 'Set Break Timer',
      data: { breakDuration: 10 },
    });
  }

  // 6. First Session of Day (morning)
  if (hour >= 6 && hour < 12 && profile.peakDays.includes(dayOfWeek)) {
    suggestions.push({
      id: 'morning-session',
      type: 'session',
      priority: 'medium',
      title: 'Start Your Day Strong ☀️',
      description: 'Morning focus sessions set the tone for a productive day.',
      action: 'Start Morning Session',
      data: { suggestedDuration: 25 },
    });
  }

  // Sort by priority
  const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
  return suggestions.sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  );
}

/**
 * Calculate optimal session duration for current time
 */
function calculateOptimalDuration(profile: UserProfile, hour: number): number {
  // Morning: shorter sessions
  if (hour >= 6 && hour < 12) return 25;

  // Afternoon: longer sessions
  if (hour >= 12 && hour < 17) return profile.averageSessionLength >= 40 ? 45 : 30;

  // Evening: flexible
  if (hour >= 17 && hour < 22) return 30;

  // Late night: shorter
  return 15;
}

/**
 * Calculate suggested daily goal based on performance
 */
function calculateSuggestedGoal(profile: UserProfile): number {
  const base = profile.averageSessionLength * profile.completionRate;

  // Round to nearest 30 minutes
  const rounded = Math.round(base / 30) * 30;

  // Clamp between 30 and 240 minutes
  return Math.max(30, Math.min(240, rounded));
}

// ============================================
// CONTEXT-AWARE MESSAGES
// ============================================

/**
 * Generate contextual messages based on user behavior
 */
export function getContextualMessage(profile: UserProfile): string {
  const messages = [];

  // After 5 sessions
  if (profile.totalSessions >= 5 && profile.completionRate >= 0.7) {
    messages.push("You're building great focus habits! Keep going.");
  }

  // High completion rate
  if (profile.completionRate >= 0.85) {
    messages.push(`Amazing! You complete ${Math.round(profile.completionRate * 100)}% of your sessions.`);
  }

  // Long streak
  if (profile.currentStreak >= 7) {
    messages.push(`${profile.currentStreak} days in a row! You're unstoppable.`);
  }

  // Peak performer
  if (profile.peakHours.length > 0) {
    const peakHour = profile.peakHours[0];
    const timeStr = `${peakHour === 12 ? 12 : peakHour % 12}${peakHour < 12 ? 'AM' : 'PM'}`;
    messages.push(`You focus best around ${timeStr}.`);
  }

  // Return random message or default
  if (messages.length > 0) {
    return messages[Math.floor(Math.random() * messages.length)];
  }

  return "Every session brings you closer to your goals.";
}

// ============================================
// SMART DEFAULTS
// ============================================

/**
 * Get smart default session duration based on profile and time
 */
export function getSmartDefaultDuration(
  profile: UserProfile,
  currentTime: Date = new Date()
): number {
  const hour = currentTime.getHours();

  // Use preferred duration if available
  if (profile.preferredDurations.length > 0) {
    return profile.preferredDurations[0];
  }

  // Otherwise, use time-based defaults
  return calculateOptimalDuration(profile, hour);
}

/**
 * Get smart ambient sound recommendation
 */
export function getSmartSoundRecommendation(profile: UserProfile): string {
  // High performers: focus sounds
  if (profile.completionRate >= 0.8) {
    return 'brown-noise'; // Deep focus
  }

  // New users: gentle sounds
  if (profile.totalSessions < 10) {
    return 'rain'; // Calming
  }

  // Default: popular choice
  return 'lofi';
}

// ============================================
// PERSONALIZATION SERVICE
// ============================================

export const PersonalizationEngine = {
  analyzeUserBehavior,
  generateSuggestions,
  getContextualMessage,
  getSmartDefaultDuration,
  getSmartSoundRecommendation,
  calculateOptimalDuration,
  calculateSuggestedGoal,
};

export default PersonalizationEngine;
