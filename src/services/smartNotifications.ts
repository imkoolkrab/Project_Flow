/**
 * Smart Notification System
 * Intelligent notification scheduling with context-aware timing
 *
 * Features:
 * - Smart timing (avoid work hours, sleep times)
 * - Progressive frequency (don't spam)
 * - Contextual content (personalized messages)
 * - Actionable notifications (deep links)
 * - Streak protection alerts
 */

import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// ============================================
// NOTIFICATION CONFIGURATION
// ============================================

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

interface NotificationConfig {
  enabled: boolean;
  dailyRemindersEnabled: boolean;
  streakAlertsEnabled: boolean;
  achievementAlertsEnabled: boolean;
  quietHoursStart: number; // 0-23
  quietHoursEnd: number; // 0-23
  reminderFrequency: 'gentle' | 'moderate' | 'aggressive';
}

let notificationConfig: NotificationConfig = {
  enabled: true,
  dailyRemindersEnabled: true,
  streakAlertsEnabled: true,
  achievementAlertsEnabled: true,
  quietHoursStart: 22, // 10 PM
  quietHoursEnd: 8, // 8 AM
  reminderFrequency: 'moderate',
};

// ============================================
// NOTIFICATION TYPES
// ============================================

export enum NotificationType {
  DAILY_REMINDER = 'daily_reminder',
  STREAK_ALERT = 'streak_alert',
  STREAK_SAVED = 'streak_saved',
  GOAL_REMINDER = 'goal_reminder',
  ACHIEVEMENT = 'achievement',
  LEVEL_UP = 'level_up',
  CHALLENGE_AVAILABLE = 'challenge_available',
  SESSION_SUGGESTION = 'session_suggestion',
  MILESTONE = 'milestone',
}

interface NotificationData {
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
  categoryId?: string;
  actions?: NotificationAction[];
}

interface NotificationAction {
  identifier: string;
  buttonTitle: string;
  options?: {
    opensAppToForeground?: boolean;
    isDestructive?: boolean;
    isAuthenticationRequired?: boolean;
  };
}

// ============================================
// INITIALIZATION
// ============================================

export async function initializeNotifications(): Promise<boolean> {
  try {
    // Load config
    const saved = await AsyncStorage.getItem('notificationConfig');
    if (saved) {
      notificationConfig = { ...notificationConfig, ...JSON.parse(saved) };
    }

    // Request permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Notification permissions denied');
      notificationConfig.enabled = false;
      return false;
    }

    // Register notification categories with actions
    await registerNotificationCategories();

    // Schedule default notifications
    if (notificationConfig.dailyRemindersEnabled) {
      await scheduleDailyReminders();
    }

    console.log('✅ Smart notifications initialized');
    return true;
  } catch (error) {
    console.error('Failed to initialize notifications:', error);
    return false;
  }
}

async function registerNotificationCategories() {
  if (Platform.OS === 'ios') {
    await Notifications.setNotificationCategoryAsync('session_reminder', [
      {
        identifier: 'start_25',
        buttonTitle: 'Start 25 min',
        options: { opensAppToForeground: true },
      },
      {
        identifier: 'start_45',
        buttonTitle: 'Start 45 min',
        options: { opensAppToForeground: true },
      },
      {
        identifier: 'snooze',
        buttonTitle: 'Snooze 1 hour',
        options: { opensAppToForeground: false },
      },
    ]);

    await Notifications.setNotificationCategoryAsync('streak_alert', [
      {
        identifier: 'focus_now',
        buttonTitle: 'Focus Now',
        options: { opensAppToForeground: true },
      },
      {
        identifier: 'remind_later',
        buttonTitle: 'Remind in 2 hours',
        options: { opensAppToForeground: false },
      },
    ]);
  }
}

// ============================================
// SMART SCHEDULING
// ============================================

/**
 * Schedule notifications intelligently
 * Avoid: work hours, sleep times, recent notifications
 */
async function getOptimalNotificationTime(
  preferredHour: number,
  avoidWorkHours: boolean = true
): Promise<Date> {
  const now = new Date();
  const scheduleDate = new Date();

  // Get user's work hours from history (mock for now)
  const workHourStart = 9;
  const workHourEnd = 17;

  let targetHour = preferredHour;

  // Avoid quiet hours
  if (
    targetHour >= notificationConfig.quietHoursStart ||
    targetHour < notificationConfig.quietHoursEnd
  ) {
    targetHour = notificationConfig.quietHoursEnd; // Schedule after quiet hours
  }

  // Avoid work hours if requested
  if (avoidWorkHours && targetHour >= workHourStart && targetHour < workHourEnd) {
    // Schedule before work or after work
    targetHour = targetHour < 12 ? workHourStart - 1 : workHourEnd + 1;
  }

  scheduleDate.setHours(targetHour, 0, 0, 0);

  // If time has passed today, schedule for tomorrow
  if (scheduleDate <= now) {
    scheduleDate.setDate(scheduleDate.getDate() + 1);
  }

  return scheduleDate;
}

// ============================================
// DAILY REMINDERS
// ============================================

export async function scheduleDailyReminders() {
  if (!notificationConfig.dailyRemindersEnabled) return;

  // Cancel existing reminders
  await Notifications.cancelAllScheduledNotificationsAsync();

  // Get user's preferred times (mock: morning, afternoon, evening)
  const reminderTimes = getReminderTimesBasedOnFrequency();

  for (const time of reminderTimes) {
    const scheduleTime = await getOptimalNotificationTime(time, true);

    const message = getDailyReminderMessage(time);

    await Notifications.scheduleNotificationAsync({
      content: {
        title: message.title,
        body: message.body,
        data: { type: NotificationType.DAILY_REMINDER },
        categoryIdentifier: 'session_reminder',
      },
      trigger: {
        hour: scheduleTime.getHours(),
        minute: 0,
        repeats: true,
      },
    });
  }
}

function getReminderTimesBasedOnFrequency(): number[] {
  switch (notificationConfig.reminderFrequency) {
    case 'gentle':
      return [9]; // Once per day
    case 'moderate':
      return [9, 15]; // Morning and afternoon
    case 'aggressive':
      return [9, 12, 15, 19]; // Multiple times
    default:
      return [9, 15];
  }
}

function getDailyReminderMessage(hour: number): { title: string; body: string } {
  const messages = {
    morning: [
      {
        title: 'Good morning! ☀️',
        body: "Start your day with focus. A quick 25-minute session can set the tone for everything.",
      },
      {
        title: 'Ready to focus? 🎯',
        body: 'Your morning focus window is here. Make it count!',
      },
      {
        title: 'Time to shine ✨',
        body: "You're most productive in the morning. Let's use it!",
      },
    ],
    afternoon: [
      {
        title: 'Afternoon reset 🔄',
        body: 'Beat the afternoon slump with a focused session. Your brain will thank you!',
      },
      {
        title: 'Power hour time ⚡',
        body: 'Your 3 PM deep work window is here. Start a session?',
      },
    ],
    evening: [
      {
        title: 'Evening focus 🌙',
        body: "End your day strong with one final session. You've got this!",
      },
      {
        title: 'Last call for greatness 🎯',
        body: 'Still time to hit your daily goal. Quick 25-minute session?',
      },
    ],
  };

  const timeOfDay = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  const messageArray = messages[timeOfDay];
  return messageArray[Math.floor(Math.random() * messageArray.length)];
}

// ============================================
// STREAK PROTECTION
// ============================================

export async function scheduleStreakAlert(streak: number, lastSessionTime: Date) {
  if (!notificationConfig.streakAlertsEnabled) return;

  const now = new Date();
  const hoursSinceLastSession = (now.getTime() - lastSessionTime.getTime()) / (1000 * 60 * 60);

  // If it's been more than 18 hours, send urgent reminder
  if (hoursSinceLastSession >= 18) {
    const timeUntilMidnight = getHoursUntilMidnight();

    if (timeUntilMidnight <= 6) {
      // Send urgent notification
      await sendNotification({
        type: NotificationType.STREAK_ALERT,
        title: `Don't break your ${streak}-day streak! 🔥`,
        body: `Only ${Math.floor(timeUntilMidnight)} hours left to keep it alive. Quick 5-minute session?`,
        categoryId: 'streak_alert',
      });
    } else if (timeUntilMidnight <= 12) {
      // Send gentle reminder
      await sendNotification({
        type: NotificationType.STREAK_ALERT,
        title: `Your ${streak}-day streak needs you! 💪`,
        body: `${Math.floor(timeUntilMidnight)} hours left today. Let's keep the momentum going!`,
        categoryId: 'streak_alert',
      });
    }
  }
}

function getHoursUntilMidnight(): number {
  const now = new Date();
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  return (midnight.getTime() - now.getTime()) / (1000 * 60 * 60);
}

// ============================================
// ACHIEVEMENT NOTIFICATIONS
// ============================================

export async function notifyAchievement(achievement: {
  title: string;
  description: string;
  rarity: string;
}) {
  if (!notificationConfig.achievementAlertsEnabled) return;

  await sendNotification({
    type: NotificationType.ACHIEVEMENT,
    title: `🏆 Achievement Unlocked!`,
    body: `${achievement.title}: ${achievement.description}`,
    data: { achievement },
  });
}

export async function notifyLevelUp(level: number) {
  if (!notificationConfig.achievementAlertsEnabled) return;

  const messages = [
    `Level ${level}! You're crushing it! 🚀`,
    `Welcome to Level ${level}! Keep climbing! ⭐`,
    `Level ${level} unlocked! You're unstoppable! 💪`,
  ];

  await sendNotification({
    type: NotificationType.LEVEL_UP,
    title: '✨ Level Up!',
    body: messages[Math.floor(Math.random() * messages.length)],
    data: { level },
  });
}

// ============================================
// SMART SUGGESTIONS
// ============================================

export async function suggestSession(context: {
  peakHour: number;
  successRate: number;
  daysSinceLastSession: number;
}) {
  const now = new Date();
  const currentHour = now.getHours();

  // Only suggest during peak hours
  if (currentHour === context.peakHour && context.daysSinceLastSession === 0) {
    await sendNotification({
      type: NotificationType.SESSION_SUGGESTION,
      title: 'Your peak hour is here! ⚡',
      body: `You're ${Math.round(context.successRate * 100)}% more likely to complete a session now. Ready?`,
      categoryId: 'session_reminder',
    });
  }
}

// ============================================
// GOAL REMINDERS
// ============================================

export async function remindGoal(progress: { current: number; goal: number; remaining: number }) {
  const percentage = (progress.current / progress.goal) * 100;

  let message: { title: string; body: string };

  if (percentage >= 90) {
    message = {
      title: 'So close! 🎯',
      body: `Just ${progress.remaining} minutes to hit your daily goal!`,
    };
  } else if (percentage >= 50) {
    message = {
      title: 'Halfway there! 💪',
      body: `${progress.current}/${progress.goal} minutes done. Keep going!`,
    };
  } else {
    message = {
      title: 'Let\'s get started! 🚀',
      body: `${progress.remaining} minutes left to hit your goal. You've got this!`,
    };
  }

  await sendNotification({
    type: NotificationType.GOAL_REMINDER,
    title: message.title,
    body: message.body,
    data: progress,
  });
}

// ============================================
// SEND NOTIFICATION
// ============================================

async function sendNotification(notification: NotificationData) {
  if (!notificationConfig.enabled) return;

  // Check quiet hours
  const now = new Date();
  const currentHour = now.getHours();

  const isQuietHours =
    currentHour >= notificationConfig.quietHoursStart ||
    currentHour < notificationConfig.quietHoursEnd;

  if (isQuietHours) {
    console.log('Skipping notification during quiet hours:', notification.title);
    return;
  }

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: notification.title,
        body: notification.body,
        data: notification.data || {},
        categoryIdentifier: notification.categoryId,
      },
      trigger: null, // Send immediately
    });
  } catch (error) {
    console.error('Failed to send notification:', error);
  }
}

// ============================================
// CONFIGURATION
// ============================================

export function setNotificationsEnabled(enabled: boolean) {
  notificationConfig.enabled = enabled;
  saveNotificationConfig();
}

export function setDailyRemindersEnabled(enabled: boolean) {
  notificationConfig.dailyRemindersEnabled = enabled;
  if (enabled) {
    scheduleDailyReminders();
  } else {
    Notifications.cancelAllScheduledNotificationsAsync();
  }
  saveNotificationConfig();
}

export function setStreakAlertsEnabled(enabled: boolean) {
  notificationConfig.streakAlertsEnabled = enabled;
  saveNotificationConfig();
}

export function setQuietHours(start: number, end: number) {
  notificationConfig.quietHoursStart = start;
  notificationConfig.quietHoursEnd = end;
  saveNotificationConfig();
}

export function setReminderFrequency(frequency: 'gentle' | 'moderate' | 'aggressive') {
  notificationConfig.reminderFrequency = frequency;
  scheduleDailyReminders();
  saveNotificationConfig();
}

export function getNotificationConfig(): NotificationConfig {
  return { ...notificationConfig };
}

async function saveNotificationConfig() {
  try {
    await AsyncStorage.setItem('notificationConfig', JSON.stringify(notificationConfig));
  } catch (error) {
    console.error('Failed to save notification config:', error);
  }
}

// ============================================
// NOTIFICATION HANDLER
// ============================================

export function setupNotificationHandlers(handlers: {
  onNotificationReceived?: (notification: Notifications.Notification) => void;
  onNotificationResponse?: (response: Notifications.NotificationResponse) => void;
}) {
  // Foreground notifications
  if (handlers.onNotificationReceived) {
    Notifications.addNotificationReceivedListener(handlers.onNotificationReceived);
  }

  // User interaction with notifications
  if (handlers.onNotificationResponse) {
    Notifications.addNotificationResponseReceivedListener(handlers.onNotificationResponse);
  }
}

// ============================================
// EXPORTS
// ============================================

export const SmartNotifications = {
  initialize: initializeNotifications,
  scheduleDailyReminders,
  scheduleStreakAlert,
  notifyAchievement,
  notifyLevelUp,
  suggestSession,
  remindGoal,
  setNotificationsEnabled,
  setDailyRemindersEnabled,
  setStreakAlertsEnabled,
  setQuietHours,
  setReminderFrequency,
  getConfig: getNotificationConfig,
  setupHandlers: setupNotificationHandlers,
};

export default SmartNotifications;
