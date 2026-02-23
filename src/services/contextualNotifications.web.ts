/**
 * contextualNotifications.web.ts
 * Web stub — expo-notifications is native-only.
 * Metro automatically uses this file on web, the .ts version on native.
 * All methods are safe no-ops.
 */

export enum NotificationType {
  OPTIMAL_TIME = 'optimal_time',
  DAILY_REMINDER = 'daily_reminder',
  STREAK_PROTECTION = 'streak_protection',
  STREAK_MILESTONE = 'streak_milestone',
  ACHIEVEMENT_UNLOCKED = 'achievement_unlocked',
  MILESTONE_REACHED = 'milestone_reached',
  LEVEL_UP = 'level_up',
  WIN_BACK = 'win_back',
  WEEKLY_SUMMARY = 'weekly_summary',
  ACTIVATION_PROMPT = 'activation_prompt',
}

export interface NotificationConfig {
  type: NotificationType;
  title: string;
  body: string;
  scheduledTime?: Date;
  data?: Record<string, any>;
}

export interface UserNotificationPreferences {
  enabled: boolean;
  optimalTimeEnabled: boolean;
  streakRemindersEnabled: boolean;
  achievementsEnabled: boolean;
  weeklyReportsEnabled: boolean;
  quietHoursStart: number;
  quietHoursEnd: number;
}

export interface UserFocusPattern {
  lastSessionDate: string | null;
  totalSessions: number;
  preferredHour: number;
}

class ContextualNotificationsServiceWeb {
  async initialize(): Promise<void> {}
  async requestPermissions(): Promise<boolean> { return false; }
  async loadPreferences(): Promise<UserNotificationPreferences> {
    return {
      enabled: false,
      optimalTimeEnabled: false,
      streakRemindersEnabled: false,
      achievementsEnabled: false,
      weeklyReportsEnabled: false,
      quietHoursStart: 22,
      quietHoursEnd: 8,
    };
  }
  async savePreferences(): Promise<void> {}
  async updatePreferences(_updates: Partial<UserNotificationPreferences>): Promise<void> {}
  async loadUserPattern(): Promise<UserFocusPattern> {
    return { lastSessionDate: null, totalSessions: 0, preferredHour: 9 };
  }
  async updateUserPattern(_pattern: Partial<UserFocusPattern>): Promise<void> {}
  async scheduleNotification(_config: NotificationConfig): Promise<string | null> { return null; }
  async scheduleOptimalTimeReminder(): Promise<void> {}
  async scheduleStreakProtection(_streakDays: number): Promise<void> {}
  async notifyAchievementUnlocked(_achievementName: string, _rank?: string): Promise<void> {}
  async notifyStreakMilestone(_streakDays: number): Promise<void> {}
  async scheduleWinBackNotification(_daysSinceLastSession: number, _projectName?: string): Promise<void> {}
  async notifyWeeklySummary(_stats: { minutes: number; sessions: number; bestDay: string }): Promise<void> {}
  async scheduleActivationPrompt(_day: number, _goal: string): Promise<void> {}
  async scheduleDailyReminders(): Promise<void> {}
  async checkAndScheduleWinBack(): Promise<void> {}
  async cancelAllNotifications(): Promise<void> {}
  async cancelNotificationsByType(_type: NotificationType): Promise<void> {}
  async getScheduledNotifications(): Promise<any[]> { return []; }
  async testNotification(): Promise<void> {}
}

export const contextualNotifications = new ContextualNotificationsServiceWeb();
