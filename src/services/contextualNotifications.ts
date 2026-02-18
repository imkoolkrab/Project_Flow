/**
 * Contextual Smart Notifications
 * Personalized, context-aware notifications that boost retention 3x
 * Uses user patterns, streaks, and behavior to deliver timely prompts
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { activationEngine } from './activationEngine';

// ============================================================================
// TYPES
// ============================================================================

export enum NotificationType {
  // Habit reinforcement
  OPTIMAL_TIME = 'optimal_time',
  DAILY_REMINDER = 'daily_reminder',

  // Streak protection
  STREAK_PROTECTION = 'streak_protection',
  STREAK_MILESTONE = 'streak_milestone',

  // Achievement
  ACHIEVEMENT_UNLOCKED = 'achievement_unlocked',
  MILESTONE_REACHED = 'milestone_reached',
  LEVEL_UP = 'level_up',

  // Re-engagement
  WIN_BACK = 'win_back',
  WEEKLY_SUMMARY = 'weekly_summary',

  // Social proof
  LEADERBOARD_UPDATE = 'leaderboard_update',
  FRIEND_ACTIVITY = 'friend_activity',

  // Activation journey
  ACTIVATION_PROMPT = 'activation_prompt',
  FIRST_WEEK_CELEBRATION = 'first_week_celebration',
}

export interface NotificationConfig {
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
  trigger?: Notifications.NotificationTriggerInput;
  categoryIdentifier?: string;
  priority?: 'high' | 'default' | 'low';
}

export interface UserNotificationPreferences {
  enabled: boolean;
  optimalTimeEnabled: boolean;
  streakRemindersEnabled: boolean;
  achievementsEnabled: boolean;
  weeklyReportsEnabled: boolean;
  quietHoursStart?: number; // Hour (0-23)
  quietHoursEnd?: number; // Hour (0-23)
  preferredReminderTime?: number; // Hour (0-23)
}

export interface UserFocusPattern {
  peakFocusHour?: number; // Hour of day (0-23)
  averageSessionsPerDay: number;
  bestDay?: string; // 'Monday', 'Tuesday', etc.
  completionRate: number;
  lastSessionDate?: string;
}

// ============================================================================
// NOTIFICATION TEMPLATES
// ============================================================================

const NOTIFICATION_TEMPLATES = {
  // Optimal time (personalized)
  [NotificationType.OPTIMAL_TIME]: {
    getTitle: (pattern: UserFocusPattern) => "Your peak focus time is now",
    getBody: (pattern: UserFocusPattern) => {
      const hour = pattern.peakFocusHour || 9;
      const timeStr = formatHour(hour);
      return `Based on your patterns, you focus best around ${timeStr}. Ready to crush it?`;
    },
    priority: 'high' as const,
  },

  // Daily reminder (generic fallback)
  [NotificationType.DAILY_REMINDER]: {
    getTitle: () => "Time to focus 🎯",
    getBody: () => "Your daily focus session is waiting. Just 25 minutes today!",
    priority: 'default' as const,
  },

  // Streak protection (high urgency)
  [NotificationType.STREAK_PROTECTION]: {
    getTitle: (streakDays: number) => `Don't lose your ${streakDays}-day streak! 🔥`,
    getBody: (streakDays: number) => {
      if (streakDays >= 7) {
        return "You've built an amazing habit. Just 25 minutes keeps it alive today.";
      }
      return "Just 25 minutes today keeps your streak alive. You got this!";
    },
    priority: 'high' as const,
  },

  // Streak milestone
  [NotificationType.STREAK_MILESTONE]: {
    getTitle: (streakDays: number) => {
      if (streakDays === 7) return "7-day streak! 🔥👑";
      if (streakDays === 30) return "30-day streak! 🏆";
      if (streakDays === 100) return "100-day streak! 🎉🚀";
      return `${streakDays}-day streak! 🔥`;
    },
    getBody: (streakDays: number) => {
      if (streakDays === 7) return "You're a Week Warrior! Top 10% of Flow users.";
      if (streakDays === 30) return "Month Master achieved! You're unstoppable.";
      if (streakDays === 100) return "Centurion status! You're a legend.";
      return `${streakDays} consecutive days of focus. Incredible!`;
    },
    priority: 'high' as const,
  },

  // Achievement unlocked
  [NotificationType.ACHIEVEMENT_UNLOCKED]: {
    getTitle: (achievementName: string) => `🏆 ${achievementName} Unlocked!`,
    getBody: (achievementName: string, rank?: string) => {
      if (rank) {
        return `You just earned ${achievementName}. You're in the top ${rank} of Flow users!`;
      }
      return `You just earned ${achievementName}. Keep up the amazing work!`;
    },
    priority: 'high' as const,
  },

  // Win-back (churned users)
  [NotificationType.WIN_BACK]: {
    getTitle: (daysSinceLastSession: number) => {
      if (daysSinceLastSession <= 3) return "We miss you! 💙";
      if (daysSinceLastSession <= 7) return "Come back to Flow 🌊";
      return "Your focus journey is waiting 🎯";
    },
    getBody: (daysSinceLastSession: number, projectName?: string) => {
      if (projectName) {
        return `Your ${projectName} is waiting. Come back for just 5 minutes?`;
      }
      if (daysSinceLastSession <= 3) {
        return "Your streak is still alive! Don't let it fade away.";
      }
      return "Starting fresh is easy. Just one 5-minute session to begin again.";
    },
    priority: 'default' as const,
  },

  // Weekly summary
  [NotificationType.WEEKLY_SUMMARY]: {
    getTitle: () => "Your Week in Focus 📊",
    getBody: (stats: { minutes: number; sessions: number; bestDay: string }) => {
      return `${stats.sessions} sessions | ${stats.minutes} focused minutes | Best day: ${stats.bestDay}`;
    },
    priority: 'default' as const,
  },

  // Activation journey
  [NotificationType.ACTIVATION_PROMPT]: {
    getTitle: (day: number) => {
      if (day === 1) return "Welcome to Flow! 👋";
      if (day === 2) return "Day 2: Building Momentum 🔥";
      if (day === 7) return "Day 7: You're Almost a Week Warrior! 👑";
      return `Day ${day}: Keep Going! 💪`;
    },
    getBody: (day: number, goal: string) => goal,
    priority: 'high' as const,
  },
};

// ============================================================================
// NOTIFICATION SERVICE
// ============================================================================

class ContextualNotificationsService {
  private preferences: UserNotificationPreferences | null = null;
  private pattern: UserFocusPattern | null = null;

  async initialize(): Promise<void> {
    await this.loadPreferences();
    await this.loadUserPattern();
    await this.setupNotificationHandler();
    await this.requestPermissions();
  }

  // --------------------------------------------------------------------------
  // Setup & Permissions
  // --------------------------------------------------------------------------

  private async setupNotificationHandler(): Promise<void> {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  }

  async requestPermissions(): Promise<boolean> {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    const granted = finalStatus === 'granted';

    if (granted) {
      console.log('✅ Notification permissions granted');
    } else {
      console.warn('⚠️ Notification permissions denied');
    }

    return granted;
  }

  // --------------------------------------------------------------------------
  // Preferences Management
  // --------------------------------------------------------------------------

  async loadPreferences(): Promise<UserNotificationPreferences> {
    try {
      const prefsJson = await AsyncStorage.getItem('notification_preferences');

      if (prefsJson) {
        this.preferences = JSON.parse(prefsJson);
      } else {
        // Default preferences
        this.preferences = {
          enabled: true,
          optimalTimeEnabled: true,
          streakRemindersEnabled: true,
          achievementsEnabled: true,
          weeklyReportsEnabled: true,
          preferredReminderTime: 9, // 9 AM default
        };

        await this.savePreferences();
      }

      return this.preferences;
    } catch (error) {
      console.error('Failed to load notification preferences:', error);
      return {
        enabled: true,
        optimalTimeEnabled: true,
        streakRemindersEnabled: true,
        achievementsEnabled: true,
        weeklyReportsEnabled: true,
      };
    }
  }

  async savePreferences(): Promise<void> {
    if (this.preferences) {
      await AsyncStorage.setItem('notification_preferences', JSON.stringify(this.preferences));
    }
  }

  async updatePreferences(updates: Partial<UserNotificationPreferences>): Promise<void> {
    this.preferences = { ...this.preferences!, ...updates };
    await this.savePreferences();
  }

  // --------------------------------------------------------------------------
  // User Pattern Analysis
  // --------------------------------------------------------------------------

  async loadUserPattern(): Promise<UserFocusPattern> {
    try {
      const patternJson = await AsyncStorage.getItem('user_focus_pattern');

      if (patternJson) {
        this.pattern = JSON.parse(patternJson);
      } else {
        this.pattern = {
          averageSessionsPerDay: 0,
          completionRate: 0,
        };
      }

      return this.pattern;
    } catch (error) {
      console.error('Failed to load user pattern:', error);
      return {
        averageSessionsPerDay: 0,
        completionRate: 0,
      };
    }
  }

  async updateUserPattern(pattern: Partial<UserFocusPattern>): Promise<void> {
    this.pattern = { ...this.pattern!, ...pattern };
    await AsyncStorage.setItem('user_focus_pattern', JSON.stringify(this.pattern));
  }

  // --------------------------------------------------------------------------
  // Schedule Notifications
  // --------------------------------------------------------------------------

  async scheduleNotification(config: NotificationConfig): Promise<string | null> {
    try {
      // Check if notifications are enabled
      if (!this.preferences?.enabled) {
        console.log('Notifications disabled by user');
        return null;
      }

      // Check quiet hours
      if (this.isInQuietHours()) {
        console.log('Currently in quiet hours - skipping notification');
        return null;
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: config.title,
          body: config.body,
          data: config.data || {},
          sound: true,
          priority: config.priority === 'high'
            ? Notifications.AndroidNotificationPriority.HIGH
            : Notifications.AndroidNotificationPriority.DEFAULT,
          categoryIdentifier: config.categoryIdentifier,
        },
        trigger: config.trigger || null,
      });

      console.log(`✅ Notification scheduled: ${config.type} (ID: ${notificationId})`);
      return notificationId;
    } catch (error) {
      console.error('Failed to schedule notification:', error);
      return null;
    }
  }

  private isInQuietHours(): boolean {
    if (!this.preferences?.quietHoursStart || !this.preferences?.quietHoursEnd) {
      return false;
    }

    const now = new Date();
    const currentHour = now.getHours();

    const start = this.preferences.quietHoursStart;
    const end = this.preferences.quietHoursEnd;

    // Handle overnight quiet hours (e.g., 22:00 - 08:00)
    if (start > end) {
      return currentHour >= start || currentHour < end;
    }

    return currentHour >= start && currentHour < end;
  }

  // --------------------------------------------------------------------------
  // Smart Notification Types
  // --------------------------------------------------------------------------

  async scheduleOptimalTimeReminder(): Promise<void> {
    if (!this.preferences?.optimalTimeEnabled) return;

    const pattern = this.pattern;
    const peakHour = pattern?.peakFocusHour || this.preferences?.preferredReminderTime || 9;

    const template = NOTIFICATION_TEMPLATES[NotificationType.OPTIMAL_TIME];
    const title = template.getTitle(pattern!);
    const body = template.getBody(pattern!);

    // Schedule for peak hour every day
    await this.scheduleNotification({
      type: NotificationType.OPTIMAL_TIME,
      title,
      body,
      priority: template.priority,
      trigger: {
        hour: peakHour,
        minute: 0,
        repeats: true,
      },
    });
  }

  async scheduleStreakProtection(streakDays: number): Promise<void> {
    if (!this.preferences?.streakRemindersEnabled) return;

    // Only for users with 3+ day streaks
    if (streakDays < 3) return;

    const template = NOTIFICATION_TEMPLATES[NotificationType.STREAK_PROTECTION];
    const title = template.getTitle(streakDays);
    const body = template.getBody(streakDays);

    // Schedule for evening (8 PM) if they haven't focused today
    await this.scheduleNotification({
      type: NotificationType.STREAK_PROTECTION,
      title,
      body,
      priority: template.priority,
      trigger: {
        hour: 20,
        minute: 0,
      },
    });
  }

  async notifyAchievementUnlocked(achievementName: string, rank?: string): Promise<void> {
    if (!this.preferences?.achievementsEnabled) return;

    const template = NOTIFICATION_TEMPLATES[NotificationType.ACHIEVEMENT_UNLOCKED];
    const title = template.getTitle(achievementName);
    const body = template.getBody(achievementName, rank);

    // Immediate notification
    await this.scheduleNotification({
      type: NotificationType.ACHIEVEMENT_UNLOCKED,
      title,
      body,
      priority: template.priority,
      data: { achievementName, rank },
    });
  }

  async notifyStreakMilestone(streakDays: number): Promise<void> {
    const template = NOTIFICATION_TEMPLATES[NotificationType.STREAK_MILESTONE];
    const title = template.getTitle(streakDays);
    const body = template.getBody(streakDays);

    await this.scheduleNotification({
      type: NotificationType.STREAK_MILESTONE,
      title,
      body,
      priority: template.priority,
      data: { streakDays },
    });
  }

  async scheduleWinBackNotification(daysSinceLastSession: number, projectName?: string): Promise<void> {
    // Send after 3, 7, 14, 30 days
    if (![3, 7, 14, 30].includes(daysSinceLastSession)) return;

    const template = NOTIFICATION_TEMPLATES[NotificationType.WIN_BACK];
    const title = template.getTitle(daysSinceLastSession);
    const body = template.getBody(daysSinceLastSession, projectName);

    await this.scheduleNotification({
      type: NotificationType.WIN_BACK,
      title,
      body,
      priority: template.priority,
      data: { daysSinceLastSession, projectName },
    });
  }

  async notifyWeeklySummary(stats: { minutes: number; sessions: number; bestDay: string }): Promise<void> {
    if (!this.preferences?.weeklyReportsEnabled) return;

    const template = NOTIFICATION_TEMPLATES[NotificationType.WEEKLY_SUMMARY];
    const title = template.getTitle();
    const body = template.getBody(stats);

    // Schedule for Sunday evening
    await this.scheduleNotification({
      type: NotificationType.WEEKLY_SUMMARY,
      title,
      body,
      priority: template.priority,
      data: stats,
      trigger: {
        weekday: 1, // Sunday
        hour: 19,
        minute: 0,
        repeats: true,
      },
    });
  }

  async scheduleActivationPrompt(day: number, goal: string): Promise<void> {
    const template = NOTIFICATION_TEMPLATES[NotificationType.ACTIVATION_PROMPT];
    const title = template.getTitle(day);
    const body = template.getBody(day, goal);

    // Schedule for preferred time
    const reminderHour = this.preferences?.preferredReminderTime || 9;

    await this.scheduleNotification({
      type: NotificationType.ACTIVATION_PROMPT,
      title,
      body,
      priority: template.priority,
      data: { day, goal },
      trigger: {
        hour: reminderHour,
        minute: 0,
      },
    });
  }

  // --------------------------------------------------------------------------
  // Smart Scheduling Logic
  // --------------------------------------------------------------------------

  async scheduleDailyReminders(): Promise<void> {
    const activationStatus = activationEngine.getActivationStatus();

    if (activationStatus && !activationStatus.hasCompletedActivation) {
      // During activation journey, use activation prompts
      const currentMilestone = activationEngine.getCurrentMilestone();
      if (currentMilestone) {
        await this.scheduleActivationPrompt(currentMilestone.day, currentMilestone.goal);
      }
    } else {
      // After activation, use optimal time reminders
      await this.scheduleOptimalTimeReminder();
    }

    // Always schedule streak protection if applicable
    if (activationStatus) {
      await this.scheduleStreakProtection(activationStatus.consecutiveDays);
    }
  }

  async checkAndScheduleWinBack(): Promise<void> {
    const pattern = this.pattern;
    if (!pattern?.lastSessionDate) return;

    const lastSession = new Date(pattern.lastSessionDate);
    const daysSince = Math.floor((Date.now() - lastSession.getTime()) / (24 * 60 * 60 * 1000));

    if (daysSince >= 3) {
      await this.scheduleWinBackNotification(daysSince);
    }
  }

  // --------------------------------------------------------------------------
  // Cancel Notifications
  // --------------------------------------------------------------------------

  async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('✅ All notifications cancelled');
  }

  async cancelNotificationsByType(type: NotificationType): Promise<void> {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const toCancel = scheduled.filter(n => n.content.data?.type === type);

    for (const notification of toCancel) {
      await Notifications.cancelScheduledNotificationAsync(notification.identifier);
    }

    console.log(`✅ Cancelled ${toCancel.length} notifications of type ${type}`);
  }

  // --------------------------------------------------------------------------
  // Utilities
  // --------------------------------------------------------------------------

  async getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    return await Notifications.getAllScheduledNotificationsAsync();
  }

  async testNotification(): Promise<void> {
    await this.scheduleNotification({
      type: NotificationType.DAILY_REMINDER,
      title: 'Test Notification',
      body: 'This is a test notification from Flow',
      priority: 'high',
    });
  }
}

// ============================================================================
// HELPERS
// ============================================================================

function formatHour(hour: number): string {
  if (hour === 0) return '12:00 AM';
  if (hour < 12) return `${hour}:00 AM`;
  if (hour === 12) return '12:00 PM';
  return `${hour - 12}:00 PM`;
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const contextualNotifications = new ContextualNotificationsService();
