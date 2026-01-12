/**
 * Smart Notifications Engine
 * AI-powered notification timing and content optimization
 */

import {
  AIContext,
  UserBehaviorProfile,
  AdaptiveMessage,
  MentalStateEstimate,
} from './types';
import { determineCoachingStrategy, generateAdaptiveMessage } from './adaptiveEngine';

// ============================================
// NOTIFICATION TYPES
// ============================================

export interface SmartNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  scheduledTime: Date;
  priority: 'low' | 'medium' | 'high' | 'critical';
  interruptionLevel: 'passive' | 'active' | 'time-sensitive' | 'critical';
  expiresAt?: Date;
  actionable: boolean;
  action?: NotificationAction;
}

export type NotificationType =
  | 'session_reminder'
  | 'streak_save'
  | 'goal_nudge'
  | 'milestone_celebration'
  | 'insight_share'
  | 'wellness_suggestion'
  | 'comeback_motivation'
  | 'optimal_time_alert';

export interface NotificationAction {
  label: string;
  action: string;
  payload?: Record<string, unknown>;
}

export interface NotificationPreferences {
  enabled: boolean;
  quietHoursStart: number; // 0-23
  quietHoursEnd: number; // 0-23
  maxPerDay: number;
  preferredTypes: NotificationType[];
  aggressiveness: 'gentle' | 'balanced' | 'persistent';
}

// ============================================
// SMART SCHEDULING
// ============================================

/**
 * Calculate optimal notification times based on user patterns
 */
export function calculateOptimalNotificationTimes(
  context: AIContext,
  profile: UserBehaviorProfile,
  preferences: NotificationPreferences
): Date[] {
  const optimalTimes: Date[] = [];
  const now = context.currentTime;
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  // Don't schedule during quiet hours
  const isQuietHours = (hour: number): boolean => {
    if (preferences.quietHoursStart <= preferences.quietHoursEnd) {
      return hour >= preferences.quietHoursStart && hour < preferences.quietHoursEnd;
    }
    // Handles overnight quiet hours (e.g., 22:00 - 07:00)
    return hour >= preferences.quietHoursStart || hour < preferences.quietHoursEnd;
  };

  // Use peak focus hours as primary notification times
  profile.peakFocusHours.forEach(hour => {
    if (!isQuietHours(hour)) {
      const notifTime = new Date(today);
      notifTime.setHours(hour - 1, 30, 0, 0); // 30 min before peak hour

      if (notifTime > now) {
        optimalTimes.push(notifTime);
      }
    }
  });

  // Add streak save reminder if needed
  if (context.todayMinutes === 0 && context.streak > 0) {
    const streakSaveTime = new Date(today);
    streakSaveTime.setHours(18, 0, 0, 0); // 6 PM reminder

    if (streakSaveTime > now && !isQuietHours(18)) {
      optimalTimes.push(streakSaveTime);
    }
  }

  // Limit to max notifications per day
  return optimalTimes
    .sort((a, b) => a.getTime() - b.getTime())
    .slice(0, preferences.maxPerDay);
}

/**
 * Determine if now is a good time to send a notification
 */
export function shouldSendNotificationNow(
  context: AIContext,
  profile: UserBehaviorProfile,
  preferences: NotificationPreferences,
  notificationsSentToday: number
): { shouldSend: boolean; reason: string } {
  const hour = context.hourOfDay;

  // Check quiet hours
  if (preferences.quietHoursStart <= preferences.quietHoursEnd) {
    if (hour >= preferences.quietHoursStart && hour < preferences.quietHoursEnd) {
      return { shouldSend: false, reason: 'Quiet hours' };
    }
  } else {
    if (hour >= preferences.quietHoursStart || hour < preferences.quietHoursEnd) {
      return { shouldSend: false, reason: 'Quiet hours' };
    }
  }

  // Check daily limit
  if (notificationsSentToday >= preferences.maxPerDay) {
    return { shouldSend: false, reason: 'Daily limit reached' };
  }

  // Check if it's a good time based on patterns
  const isPeakTime = profile.peakFocusHours.includes(hour);
  const isNearPeakTime = profile.peakFocusHours.some(h => Math.abs(h - hour) <= 1);

  if (isPeakTime || isNearPeakTime) {
    return { shouldSend: true, reason: 'Near peak focus time' };
  }

  // Streak save urgency
  if (context.todayMinutes === 0 && context.streak > 0 && hour >= 17) {
    return { shouldSend: true, reason: 'Streak at risk' };
  }

  // Based on aggressiveness setting
  if (preferences.aggressiveness === 'persistent') {
    return { shouldSend: true, reason: 'Persistent mode' };
  }

  if (preferences.aggressiveness === 'balanced' && hour >= 9 && hour <= 20) {
    return { shouldSend: true, reason: 'Active hours' };
  }

  return { shouldSend: false, reason: 'Not optimal time' };
}

// ============================================
// NOTIFICATION GENERATION
// ============================================

/**
 * Generate smart notifications based on context
 */
export function generateSmartNotifications(
  context: AIContext,
  profile: UserBehaviorProfile,
  preferences: NotificationPreferences
): SmartNotification[] {
  const notifications: SmartNotification[] = [];
  const now = context.currentTime;

  // Streak save notification
  if (context.todayMinutes === 0 && context.streak > 0) {
    const urgency = context.hourOfDay >= 20 ? 'critical' : context.hourOfDay >= 17 ? 'high' : 'medium';

    notifications.push({
      id: `streak-save-${now.toISOString()}`,
      type: 'streak_save',
      title: urgency === 'critical' ? 'Streak Alert!' : 'Keep Your Streak Alive',
      body: getStreakSaveMessage(context.streak, context.hourOfDay),
      priority: urgency,
      interruptionLevel: urgency === 'critical' ? 'time-sensitive' : 'active',
      scheduledTime: now,
      actionable: true,
      action: {
        label: 'Quick 15-min Session',
        action: 'start_session',
        payload: { duration: 15 },
      },
    });
  }

  // Goal nudge
  if (context.dailyGoal > 0 && context.todayMinutes > 0 && context.todayMinutes < context.dailyGoal) {
    const remaining = context.dailyGoal - context.todayMinutes;
    const progress = Math.round((context.todayMinutes / context.dailyGoal) * 100);

    if (progress >= 50 && progress < 100) {
      notifications.push({
        id: `goal-nudge-${now.toISOString()}`,
        type: 'goal_nudge',
        title: `${progress}% to Your Goal`,
        body: `Just ${remaining} more minutes to hit your daily goal. You've got this!`,
        priority: 'medium',
        interruptionLevel: 'active',
        scheduledTime: now,
        actionable: true,
        action: {
          label: 'Finish Goal',
          action: 'start_session',
          payload: { duration: Math.min(remaining, 25) },
        },
      });
    }
  }

  // Optimal time alert
  if (profile.peakFocusHours.includes(context.hourOfDay) && context.todayMinutes === 0) {
    notifications.push({
      id: `optimal-time-${now.toISOString()}`,
      type: 'optimal_time_alert',
      title: 'Peak Focus Window Open',
      body: `This is your optimal focus time based on your patterns. Ready for a session?`,
      priority: 'high',
      interruptionLevel: 'active',
      scheduledTime: now,
      actionable: true,
      action: {
        label: 'Start Session',
        action: 'start_session',
      },
    });
  }

  // Comeback motivation (for returning users)
  if (context.consecutiveDaysActive === 0 && context.sessions.length > 0) {
    const lastSession = context.sessions[context.sessions.length - 1];
    const daysSince = Math.floor(
      (now.getTime() - new Date(lastSession.date).getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSince >= 3 && daysSince <= 14) {
      notifications.push({
        id: `comeback-${now.toISOString()}`,
        type: 'comeback_motivation',
        title: 'We Miss Your Focus!',
        body: getComebackMessage(daysSince, context.sessions.length),
        priority: 'medium',
        interruptionLevel: 'passive',
        scheduledTime: now,
        actionable: true,
        action: {
          label: 'Return to Focus',
          action: 'start_session',
          payload: { duration: 15 },
        },
      });
    }
  }

  // Wellness suggestion
  if (context.todayMinutes > 90) {
    notifications.push({
      id: `wellness-${now.toISOString()}`,
      type: 'wellness_suggestion',
      title: 'Time for a Break?',
      body: `You've focused for ${context.todayMinutes} minutes today. A short breathing exercise can help maintain quality.`,
      priority: 'low',
      interruptionLevel: 'passive',
      scheduledTime: now,
      actionable: true,
      action: {
        label: 'Try Breathing Exercise',
        action: 'open_wellness',
        payload: { type: 'breathing' },
      },
    });
  }

  // Filter by preferences
  return notifications.filter(n =>
    preferences.preferredTypes.length === 0 || preferences.preferredTypes.includes(n.type)
  );
}

/**
 * Generate personalized notification content
 */
export function generateNotificationContent(
  type: NotificationType,
  context: AIContext,
  profile: UserBehaviorProfile
): { title: string; body: string } {
  const strategy = determineCoachingStrategy(context, profile);
  const message = generateAdaptiveMessage(context, profile, strategy, 'idle');

  const contentMap: Record<NotificationType, () => { title: string; body: string }> = {
    session_reminder: () => ({
      title: 'Focus Time',
      body: message.content,
    }),
    streak_save: () => ({
      title: context.hourOfDay >= 20 ? 'Last Chance!' : 'Streak Check',
      body: getStreakSaveMessage(context.streak, context.hourOfDay),
    }),
    goal_nudge: () => ({
      title: 'Almost There',
      body: `${context.dailyGoal - context.todayMinutes} minutes to your goal. One more session?`,
    }),
    milestone_celebration: () => ({
      title: 'Achievement Unlocked!',
      body: 'You reached a new milestone. Tap to see your achievement!',
    }),
    insight_share: () => ({
      title: 'Focus Insight',
      body: `Your ${getTimeSlotName(profile.peakFocusHours[0])} sessions are ${Math.round(profile.completionRate * 100)}% successful.`,
    }),
    wellness_suggestion: () => ({
      title: 'Recharge Time',
      body: 'A 3-minute breathing exercise can boost your next focus session.',
    }),
    comeback_motivation: () => ({
      title: 'Ready to Return?',
      body: 'Your focus skills are waiting. Even 15 minutes makes a difference.',
    }),
    optimal_time_alert: () => ({
      title: 'Peak Focus Window',
      body: `Based on your patterns, now is an optimal time to focus.`,
    }),
  };

  return contentMap[type]();
}

// ============================================
// NOTIFICATION PERSONALIZATION
// ============================================

/**
 * Personalize notification based on user state
 */
export function personalizeNotification(
  notification: SmartNotification,
  context: AIContext,
  profile: UserBehaviorProfile,
  mentalState: MentalStateEstimate
): SmartNotification {
  let { title, body } = notification;

  // Adjust tone based on mental state
  if (mentalState.stress > 60) {
    // More gentle messaging for stressed users
    title = title.replace('!', '');
    body = body.replace('You\'ve got this!', 'Take it easy.');
  }

  if (mentalState.energy < 30) {
    // Suggest shorter sessions for low energy
    if (notification.action?.payload?.duration) {
      notification.action.payload.duration = 15;
      notification.action.label = 'Quick 15-min Session';
    }
  }

  // Add personalization based on profile
  if (profile.focusMaturityLevel === 'expert') {
    body = body.replace('You\'ve got this!', 'Time to perform.');
  }

  return {
    ...notification,
    title,
    body,
  };
}

/**
 * Batch and prioritize notifications
 */
export function batchNotifications(
  notifications: SmartNotification[],
  maxBatch: number = 3
): SmartNotification[] {
  // Sort by priority
  const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };

  const sorted = notifications.sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  );

  // Take top N, but always include critical
  const critical = sorted.filter(n => n.priority === 'critical');
  const rest = sorted.filter(n => n.priority !== 'critical');

  return [...critical, ...rest.slice(0, maxBatch - critical.length)];
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function getStreakSaveMessage(streak: number, hour: number): string {
  if (hour >= 22) {
    return `Only a couple hours left! Your ${streak}-day streak needs just one session to survive.`;
  }
  if (hour >= 20) {
    return `Evening check-in: Your ${streak}-day streak is waiting. A quick 15-minute session keeps it alive.`;
  }
  if (hour >= 17) {
    return `Your ${streak}-day streak is at stake. Find 15 minutes before the day ends.`;
  }
  return `No session today yet. Let's keep your ${streak}-day streak going!`;
}

function getComebackMessage(daysSince: number, totalSessions: number): string {
  if (daysSince >= 7) {
    return `It's been ${daysSince} days since your last focus session. Your ${totalSessions} completed sessions prove you can do this.`;
  }
  if (daysSince >= 3) {
    return `${daysSince} days away is nothing. Pick up where you left off with a quick session.`;
  }
  return `Ready to restart your focus journey? Every expert was once a beginner.`;
}

function getTimeSlotName(hour: number): string {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

// ============================================
// NOTIFICATION ANALYTICS
// ============================================

export interface NotificationAnalytics {
  type: NotificationType;
  sent: number;
  opened: number;
  actionTaken: number;
  openRate: number;
  actionRate: number;
}

/**
 * Calculate notification effectiveness
 */
export function analyzeNotificationEffectiveness(
  history: Array<{
    type: NotificationType;
    sent: Date;
    opened: boolean;
    actionTaken: boolean;
  }>
): NotificationAnalytics[] {
  const analytics: Map<NotificationType, NotificationAnalytics> = new Map();

  history.forEach(entry => {
    if (!analytics.has(entry.type)) {
      analytics.set(entry.type, {
        type: entry.type,
        sent: 0,
        opened: 0,
        actionTaken: 0,
        openRate: 0,
        actionRate: 0,
      });
    }

    const stats = analytics.get(entry.type)!;
    stats.sent++;
    if (entry.opened) stats.opened++;
    if (entry.actionTaken) stats.actionTaken++;
  });

  // Calculate rates
  analytics.forEach(stats => {
    stats.openRate = stats.sent > 0 ? stats.opened / stats.sent : 0;
    stats.actionRate = stats.opened > 0 ? stats.actionTaken / stats.opened : 0;
  });

  return Array.from(analytics.values());
}

/**
 * Get optimal notification types based on effectiveness
 */
export function getOptimalNotificationTypes(
  analytics: NotificationAnalytics[]
): NotificationType[] {
  return analytics
    .filter(a => a.sent >= 5) // Need minimum sample size
    .sort((a, b) => b.actionRate - a.actionRate)
    .slice(0, 5)
    .map(a => a.type);
}
