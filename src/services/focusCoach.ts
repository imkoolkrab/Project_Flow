/**
 * AI Focus Coach Service
 * Provides intelligent, contextual coaching based on user behavior patterns
 */

import { Session } from '../types';

// Use Session type from types, alias for clarity
type FocusSession = Session;

export interface CoachingMessage {
  message: string;
  type: 'motivation' | 'insight' | 'tip' | 'celebration' | 'gentle_nudge';
  icon: string;
  action?: {
    label: string;
    type: 'start_session' | 'view_stats' | 'adjust_goal' | 'dismiss';
  };
}

export interface UserContext {
  sessions: FocusSession[];
  stats: {
    streak: number;
    todayMinutes: number;
    todaySessions: number;
    totalSessions: number;
    totalMinutes: number;
    weeklyMinutes: number;
    dailyGoal: number;
  };
  currentTime: Date;
  isInSession: boolean;
}

// Coaching message templates organized by scenario
const COACHING_TEMPLATES = {
  // New user messages
  newUser: [
    { message: "Welcome! Let's build your focus habit together. Start with a short 15-minute session.", icon: '🌱', type: 'motivation' as const },
    { message: "Small wins lead to big changes. Ready for your first focus session?", icon: '✨', type: 'motivation' as const },
    { message: "The journey of a thousand hours begins with a single session.", icon: '🎯', type: 'tip' as const },
  ],

  // Morning messages (5am - 11am)
  morningStart: [
    { message: "Morning focus sets the tone for your day. Make it count!", icon: '🌅', type: 'motivation' as const },
    { message: "Your brain is freshest in the morning. Perfect time for deep work.", icon: '🧠', type: 'insight' as const },
    { message: "Early bird gets the clarity. Start strong today!", icon: '🐦', type: 'motivation' as const },
  ],

  // Afternoon messages (12pm - 5pm)
  afternoonSlump: [
    { message: "Afternoon energy dip? A focused session can actually boost alertness.", icon: '⚡', type: 'tip' as const },
    { message: "Post-lunch focus builds resilience. Push through!", icon: '💪', type: 'motivation' as const },
    { message: "The afternoon is when discipline beats motivation.", icon: '🎯', type: 'insight' as const },
  ],

  // Evening messages (5pm - 9pm)
  eveningFocus: [
    { message: "Evening focus means tomorrow starts ahead. Invest in yourself.", icon: '🌙', type: 'motivation' as const },
    { message: "Wind down productively with a calm focus session.", icon: '🧘', type: 'tip' as const },
    { message: "End your day with intention, not distraction.", icon: '✨', type: 'insight' as const },
  ],

  // Streak at risk
  streakRisk: [
    { message: "Your {streak}-day streak is at risk! A quick 15-min session saves it.", icon: '🔥', type: 'gentle_nudge' as const },
    { message: "Don't let your streak slip away. Just one session keeps it alive!", icon: '⚠️', type: 'gentle_nudge' as const },
    { message: "Your future self will thank you for protecting this streak.", icon: '🛡️', type: 'motivation' as const },
  ],

  // Streak celebration
  streakCelebration: [
    { message: "Incredible! {streak} days of focused work. You're building something real.", icon: '🏆', type: 'celebration' as const },
    { message: "{streak}-day streak! Consistency is your superpower.", icon: '💎', type: 'celebration' as const },
    { message: "Day {streak} of your focus journey. Keep climbing!", icon: '🚀', type: 'celebration' as const },
  ],

  // Goal progress
  goalProgress: [
    { message: "You're {percent}% to your daily goal. Keep pushing!", icon: '📈', type: 'motivation' as const },
    { message: "{remaining} minutes left to hit your goal. You've got this!", icon: '🎯', type: 'insight' as const },
    { message: "Almost there! One more session completes your daily goal.", icon: '✅', type: 'motivation' as const },
  ],

  // Goal achieved
  goalAchieved: [
    { message: "Daily goal crushed! But why stop now? Build momentum.", icon: '🎉', type: 'celebration' as const },
    { message: "You hit your goal! Every extra minute is bonus growth.", icon: '⭐', type: 'celebration' as const },
    { message: "Goal complete! You showed up for yourself today.", icon: '💪', type: 'celebration' as const },
  ],

  // Weekend specific
  weekend: [
    { message: "Weekend focus compounds your weekly gains. Level up!", icon: '📚', type: 'motivation' as const },
    { message: "Others rest, you progress. That's the difference.", icon: '🏋️', type: 'insight' as const },
    { message: "Perfect time for a deep work session without interruptions.", icon: '🎧', type: 'tip' as const },
  ],

  // High performer
  highPerformer: [
    { message: "{totalMinutes} minutes focused this week. You're in the top tier!", icon: '👑', type: 'celebration' as const },
    { message: "Your consistency is paying off. Keep compounding!", icon: '📊', type: 'insight' as const },
    { message: "You're outperforming 90% of users. Impressive!", icon: '🌟', type: 'celebration' as const },
  ],

  // After completing a session
  sessionComplete: [
    { message: "Another session done! Each one makes focus easier.", icon: '✅', type: 'celebration' as const },
    { message: "That's {minutes} more minutes invested in yourself.", icon: '💰', type: 'insight' as const },
    { message: "Great session! Rest, then come back stronger.", icon: '🔄', type: 'tip' as const },
  ],

  // Encouraging return
  returnUser: [
    { message: "Welcome back! Your focus muscle remembers. Pick up where you left off.", icon: '👋', type: 'motivation' as const },
    { message: "Good to see you! Ready to reclaim your focus?", icon: '🎯', type: 'motivation' as const },
    { message: "Every session counts, no matter the gap. Let's go!", icon: '💪', type: 'motivation' as const },
  ],

  // Pattern insights
  patternInsights: [
    { message: "You focus best at {bestTime}. Schedule your hardest tasks then.", icon: '📊', type: 'insight' as const },
    { message: "Your average session is {avgDuration} min. Try pushing to {nextLevel}!", icon: '📈', type: 'tip' as const },
    { message: "You've completed {count} sessions this week. That's above average!", icon: '📉', type: 'insight' as const },
  ],
};

/**
 * Select a random message from a template array
 */
function selectRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Replace template variables with actual values
 */
function interpolate(message: string, values: Record<string, string | number>): string {
  let result = message;
  Object.entries(values).forEach(([key, value]) => {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(value));
  });
  return result;
}

/**
 * Analyze user patterns to determine best focus times
 */
function analyzeBestFocusTime(sessions: FocusSession[]): string {
  if (sessions.length < 5) return 'morning';

  const timeSlots: Record<string, number> = { morning: 0, afternoon: 0, evening: 0, night: 0 };

  sessions.forEach(session => {
    const hour = new Date(session.date).getHours();
    if (hour >= 5 && hour < 12) timeSlots.morning += session.duration;
    else if (hour >= 12 && hour < 17) timeSlots.afternoon += session.duration;
    else if (hour >= 17 && hour < 21) timeSlots.evening += session.duration;
    else timeSlots.night += session.duration;
  });

  const best = Object.entries(timeSlots).sort((a, b) => b[1] - a[1])[0];
  return best[0];
}

/**
 * Calculate average session duration
 */
function getAverageDuration(sessions: FocusSession[]): number {
  if (sessions.length === 0) return 25;
  const total = sessions.reduce((sum, s) => sum + s.duration, 0);
  return Math.round(total / sessions.length);
}

/**
 * Get the next level duration suggestion
 */
function getNextLevelDuration(avgDuration: number): number {
  if (avgDuration < 20) return 25;
  if (avgDuration < 30) return 35;
  if (avgDuration < 45) return 45;
  return 60;
}

/**
 * Main coaching function - generates contextual message based on user state
 */
export function getCoachingMessage(context: UserContext): CoachingMessage {
  const { sessions, stats, currentTime, isInSession } = context;
  const hour = currentTime.getHours();
  const dayOfWeek = currentTime.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  // Don't coach during active sessions
  if (isInSession) {
    return {
      message: "Stay focused. You're doing great!",
      type: 'motivation',
      icon: '🎯',
    };
  }

  // New user
  if (stats.totalSessions === 0) {
    const template = selectRandom(COACHING_TEMPLATES.newUser);
    return {
      ...template,
      action: { label: 'Start Now', type: 'start_session' },
    };
  }

  // Streak at risk (evening, no sessions today, has active streak)
  if (hour >= 17 && stats.todayMinutes === 0 && stats.streak > 0) {
    const template = selectRandom(COACHING_TEMPLATES.streakRisk);
    return {
      ...template,
      message: interpolate(template.message, { streak: stats.streak }),
      action: { label: 'Save Streak', type: 'start_session' },
    };
  }

  // Celebrate streak milestones (7, 14, 21, 30, etc.)
  if (stats.streak > 0 && (stats.streak % 7 === 0 || stats.streak === 3)) {
    const template = selectRandom(COACHING_TEMPLATES.streakCelebration);
    return {
      ...template,
      message: interpolate(template.message, { streak: stats.streak }),
    };
  }

  // Goal achieved today
  if (stats.dailyGoal > 0 && stats.todayMinutes >= stats.dailyGoal) {
    const template = selectRandom(COACHING_TEMPLATES.goalAchieved);
    return template;
  }

  // Progress towards goal (50%+)
  if (stats.dailyGoal > 0 && stats.todayMinutes >= stats.dailyGoal * 0.5 && stats.todayMinutes < stats.dailyGoal) {
    const percent = Math.round((stats.todayMinutes / stats.dailyGoal) * 100);
    const remaining = stats.dailyGoal - stats.todayMinutes;
    const template = selectRandom(COACHING_TEMPLATES.goalProgress);
    return {
      ...template,
      message: interpolate(template.message, { percent, remaining }),
      action: { label: 'Finish Goal', type: 'start_session' },
    };
  }

  // High performer (100+ minutes this week)
  if (stats.weeklyMinutes >= 100) {
    const template = selectRandom(COACHING_TEMPLATES.highPerformer);
    return {
      ...template,
      message: interpolate(template.message, { totalMinutes: stats.weeklyMinutes }),
      action: { label: 'View Stats', type: 'view_stats' },
    };
  }

  // Weekend
  if (isWeekend) {
    const template = selectRandom(COACHING_TEMPLATES.weekend);
    return {
      ...template,
      action: { label: 'Deep Work', type: 'start_session' },
    };
  }

  // Time-based messages
  if (hour >= 5 && hour < 12) {
    const template = selectRandom(COACHING_TEMPLATES.morningStart);
    return {
      ...template,
      action: { label: 'Start', type: 'start_session' },
    };
  }

  if (hour >= 12 && hour < 17) {
    const template = selectRandom(COACHING_TEMPLATES.afternoonSlump);
    return {
      ...template,
      action: { label: 'Power Through', type: 'start_session' },
    };
  }

  if (hour >= 17 && hour < 21) {
    const template = selectRandom(COACHING_TEMPLATES.eveningFocus);
    return {
      ...template,
      action: { label: 'Focus', type: 'start_session' },
    };
  }

  // Default fallback with pattern insight
  const bestTime = analyzeBestFocusTime(sessions);
  const avgDuration = getAverageDuration(sessions);
  const nextLevel = getNextLevelDuration(avgDuration);

  const insightTemplates = COACHING_TEMPLATES.patternInsights;
  const template = selectRandom(insightTemplates);

  return {
    ...template,
    message: interpolate(template.message, {
      bestTime,
      avgDuration,
      nextLevel,
      count: sessions.filter(s => {
        const sessionDate = new Date(s.date);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return sessionDate >= weekAgo;
      }).length,
    }),
  };
}

/**
 * Get a completion message after finishing a session
 */
export function getCompletionMessage(sessionMinutes: number, stats: UserContext['stats']): CoachingMessage {
  const template = selectRandom(COACHING_TEMPLATES.sessionComplete);
  return {
    ...template,
    message: interpolate(template.message, { minutes: sessionMinutes }),
  };
}

/**
 * Get coaching tip for a specific scenario
 */
export function getContextualTip(scenario: 'pre_session' | 'mid_session' | 'distracted'): string {
  const tips = {
    pre_session: [
      "Close all unnecessary tabs before starting.",
      "Put your phone in another room.",
      "Have water nearby - hydration helps focus.",
      "Set a clear intention for this session.",
      "Tell someone you're focusing to increase accountability.",
    ],
    mid_session: [
      "If distracted, take one deep breath and return.",
      "It's okay to struggle - that's how focus grows.",
      "The urge to check your phone will pass.",
      "You're building neural pathways right now.",
      "Every minute counts. Stay with it.",
    ],
    distracted: [
      "Notice the distraction, don't judge it. Return to focus.",
      "Write down what's distracting you, then continue.",
      "This resistance is normal. Push through.",
      "Your mind wandering is part of the training.",
      "Take a breath. You've got this.",
    ],
  };

  return selectRandom(tips[scenario]);
}

/**
 * Predict optimal session duration based on patterns
 */
export function predictOptimalDuration(context: UserContext): { duration: number; reason: string } {
  const { sessions, stats, currentTime } = context;
  const hour = currentTime.getHours();
  const dayOfWeek = currentTime.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  // New user - start small
  if (stats.totalSessions < 3) {
    return { duration: 15, reason: 'Building your focus habit gradually' };
  }

  // Analyze sessions at this time of day
  const sessionsAtHour = sessions.filter(s => {
    const sessionHour = new Date(s.date).getHours();
    return Math.abs(sessionHour - hour) <= 1;
  });

  if (sessionsAtHour.length >= 3) {
    const avgAtTime = Math.round(
      sessionsAtHour.reduce((sum, s) => sum + s.duration, 0) / sessionsAtHour.length
    );
    // Suggest slightly higher than average for growth
    const suggested = Math.min(avgAtTime + 5, 60);
    const rounded = [15, 25, 35, 45, 60].reduce((prev, curr) =>
      Math.abs(curr - suggested) < Math.abs(prev - suggested) ? curr : prev
    );
    return { duration: rounded, reason: `Based on your ${hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'} patterns` };
  }

  // Weekend - suggest longer sessions
  if (isWeekend) {
    return { duration: 45, reason: 'Weekends are great for deep work' };
  }

  // Evening streak save
  if (hour >= 17 && stats.todayMinutes === 0 && stats.streak > 0) {
    return { duration: 15, reason: 'Quick session to maintain your streak' };
  }

  // Default based on overall average
  const avgDuration = getAverageDuration(sessions);
  const suggested = Math.min(avgDuration + 5, 45);
  const rounded = [15, 25, 35, 45].reduce((prev, curr) =>
    Math.abs(curr - suggested) < Math.abs(prev - suggested) ? curr : prev
  );

  return { duration: rounded, reason: 'Optimized for your focus patterns' };
}
