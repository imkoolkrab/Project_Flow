/**
 * Smart Notifications Service - AI-timed focus reminders
 *
 * Features:
 * - Calendar gap detection
 * - Optimal time prediction
 * - Streak protection alerts
 * - Break reminders
 * - Context-aware messaging
 * - Notification throttling
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type NotificationType =
  | 'optimal_time'
  | 'calendar_gap'
  | 'streak_protection'
  | 'break_reminder'
  | 'goal_reminder'
  | 'weekly_summary'
  | 'achievement'
  | 'challenge'
  | 'social'
  | 'motivational';

export type NotificationPriority = 'low' | 'medium' | 'high' | 'critical';
export type NotificationChannel = 'push' | 'local' | 'silent';

export interface SmartNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  priority: NotificationPriority;
  channel: NotificationChannel;

  // Scheduling
  scheduledAt: Date;
  sentAt?: Date;
  readAt?: Date;

  // Context
  context: {
    reason: string;
    factors: string[];
    confidence: number;
  };

  // Action
  action?: {
    label: string;
    deepLink: string;
  };

  // Metadata
  expiresAt?: Date;
  groupId?: string;
  silenced?: boolean;
}

export interface NotificationPreferences {
  enabled: boolean;
  quietHoursStart: number; // hour 0-23
  quietHoursEnd: number;
  channels: {
    optimal_time: boolean;
    calendar_gap: boolean;
    streak_protection: boolean;
    break_reminder: boolean;
    goal_reminder: boolean;
    weekly_summary: boolean;
    achievement: boolean;
    challenge: boolean;
    social: boolean;
    motivational: boolean;
  };
  frequency: 'minimal' | 'balanced' | 'frequent';
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export interface NotificationContext {
  // User state
  lastSessionAt?: Date;
  currentStreak: number;
  todayMinutes: number;
  dailyGoal: number;
  isSessionActive: boolean;

  // Calendar
  calendarEvents: { start: Date; end: Date; title: string }[];
  nextEvent?: { start: Date; title: string };

  // Time context
  currentHour: number;
  dayOfWeek: string;
  isWeekend: boolean;

  // Historical
  peakHours: number[];
  averageSessionsPerDay: number;
  bestDay: string;
}

// Notification templates
const NOTIFICATION_TEMPLATES: Record<NotificationType, {
  titles: string[];
  bodies: string[];
  defaultPriority: NotificationPriority;
}> = {
  optimal_time: {
    titles: [
      'Peak Focus Time! 🎯',
      'Your Best Hour Awaits ⚡',
      'Time to Flow 🌊',
    ],
    bodies: [
      'Based on your patterns, now is your optimal focus time.',
      'You perform best at this hour. Ready to focus?',
      'Your productivity peaks now. Start a session?',
    ],
    defaultPriority: 'medium',
  },
  calendar_gap: {
    titles: [
      'Free Time Detected 📅',
      'Gap in Your Schedule 🕐',
      'Focus Opportunity 💡',
    ],
    bodies: [
      'You have {duration} minutes before your next meeting.',
      'Perfect window for a {duration}-minute focus session.',
      'Squeeze in some focus time before {nextEvent}?',
    ],
    defaultPriority: 'medium',
  },
  streak_protection: {
    titles: [
      'Protect Your Streak! 🔥',
      'Don\'t Break the Chain ⛓️',
      '{streak} Days at Risk! ⚠️',
    ],
    bodies: [
      'Quick! A 5-minute session will save your {streak}-day streak.',
      'Your streak ends at midnight. Just {minutes} minutes needed!',
      'You\'ve come so far! One session to keep it alive.',
    ],
    defaultPriority: 'high',
  },
  break_reminder: {
    titles: [
      'Time for a Break 🧘',
      'Rest Your Mind 😌',
      'Recharge Time ⚡',
    ],
    bodies: [
      'You\'ve been focused for {minutes} minutes. Take a breather!',
      'Great session! A short break will boost your next session.',
      'Your brain needs rest. Step away for {breakDuration} minutes.',
    ],
    defaultPriority: 'low',
  },
  goal_reminder: {
    titles: [
      'Daily Goal Check-in 📊',
      '{percent}% to Your Goal 🎯',
      'You\'re Almost There! 💪',
    ],
    bodies: [
      'You need {remaining} more minutes to hit your daily goal.',
      'One more session and you\'ll crush today\'s goal!',
      'Just {remaining} minutes left. You\'ve got this!',
    ],
    defaultPriority: 'medium',
  },
  weekly_summary: {
    titles: [
      'Your Week in Review 📈',
      'Weekly Focus Report 📊',
      'Look What You Achieved! 🏆',
    ],
    bodies: [
      'You focused for {totalMinutes} minutes this week!',
      '{sessions} sessions, {totalMinutes} minutes. See your full report.',
      'Your focus score is {score}. Check out your insights!',
    ],
    defaultPriority: 'low',
  },
  achievement: {
    titles: [
      'Achievement Unlocked! 🏆',
      'New Badge Earned! 🎖️',
      'You Did It! 🎉',
    ],
    bodies: [
      'You earned "{achievement}". Tap to see your rewards!',
      'Congratulations! "{achievement}" is now yours.',
      'Your dedication paid off. New achievement unlocked!',
    ],
    defaultPriority: 'medium',
  },
  challenge: {
    titles: [
      'Challenge Update ⚔️',
      'Your Opponent Is Ahead! 😱',
      'Challenge Ending Soon! ⏰',
    ],
    bodies: [
      '{opponent} just completed a session. Your move!',
      'The challenge ends in {hours} hours. Don\'t let them win!',
      'You\'re {minutes} minutes ahead. Extend your lead!',
    ],
    defaultPriority: 'high',
  },
  social: {
    titles: [
      'Friend Activity 👋',
      '{friend} Wants to Focus! 🤝',
      'Focus Together? 👥',
    ],
    bodies: [
      '{friend} just started a session. Join them?',
      '{friend} invited you to a focus room.',
      'Your focus buddy {friend} is waiting!',
    ],
    defaultPriority: 'medium',
  },
  motivational: {
    titles: [
      'Daily Motivation 💪',
      'Remember Why You Started 🌟',
      'You\'re Capable of Amazing Things ✨',
    ],
    bodies: [
      '"The secret of getting ahead is getting started." - Mark Twain',
      'Small daily improvements lead to stunning results.',
      'Focus isn\'t about perfection, it\'s about progress.',
    ],
    defaultPriority: 'low',
  },
};

export class SmartNotificationsService {
  private static PREFS_KEY = 'notificationPrefs';
  private static HISTORY_KEY = 'notificationHistory';
  private static QUEUE_KEY = 'notificationQueue';

  private static lastNotificationTime: Record<NotificationType, number> = {} as any;

  // Minimum intervals between notifications (in minutes)
  private static readonly MIN_INTERVALS: Record<NotificationType, number> = {
    optimal_time: 180, // 3 hours
    calendar_gap: 60, // 1 hour
    streak_protection: 30, // 30 minutes
    break_reminder: 45, // 45 minutes
    goal_reminder: 120, // 2 hours
    weekly_summary: 10080, // 1 week
    achievement: 0, // No limit
    challenge: 30, // 30 minutes
    social: 15, // 15 minutes
    motivational: 480, // 8 hours
  };

  /**
   * Initialize notification service
   */
  static async initialize(): Promise<void> {
    // Request notification permissions
    // await Notifications.requestPermissionsAsync();

    // Schedule recurring checks
    this.startSmartScheduling();
  }

  /**
   * Get notification preferences
   */
  static async getPreferences(): Promise<NotificationPreferences> {
    try {
      const data = await AsyncStorage.getItem(this.PREFS_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    return {
      enabled: true,
      quietHoursStart: 22,
      quietHoursEnd: 8,
      channels: {
        optimal_time: true,
        calendar_gap: true,
        streak_protection: true,
        break_reminder: true,
        goal_reminder: true,
        weekly_summary: true,
        achievement: true,
        challenge: true,
        social: true,
        motivational: false,
      },
      frequency: 'balanced',
      soundEnabled: true,
      vibrationEnabled: true,
    };
  }

  /**
   * Update preferences
   */
  static async updatePreferences(
    updates: Partial<NotificationPreferences>
  ): Promise<void> {
    const current = await this.getPreferences();
    const updated = { ...current, ...updates };
    await AsyncStorage.setItem(this.PREFS_KEY, JSON.stringify(updated));
  }

  /**
   * Schedule smart notification based on context
   */
  static async scheduleSmartNotification(
    type: NotificationType,
    context: NotificationContext,
    customData?: Record<string, any>
  ): Promise<SmartNotification | null> {
    const prefs = await this.getPreferences();

    // Check if notifications are enabled
    if (!prefs.enabled || !prefs.channels[type]) {
      return null;
    }

    // Check quiet hours
    if (this.isQuietHours(prefs)) {
      return null;
    }

    // Check throttling
    if (!this.canSendNotification(type, prefs.frequency)) {
      return null;
    }

    // Check if user is in session
    if (context.isSessionActive && type !== 'break_reminder') {
      return null;
    }

    // Generate notification
    const notification = this.generateNotification(type, context, customData);

    // Schedule it
    await this.scheduleNotification(notification);

    return notification;
  }

  /**
   * Generate notification content
   */
  private static generateNotification(
    type: NotificationType,
    context: NotificationContext,
    customData?: Record<string, any>
  ): SmartNotification {
    const template = NOTIFICATION_TEMPLATES[type];

    // Select random title and body
    let title = template.titles[Math.floor(Math.random() * template.titles.length)];
    let body = template.bodies[Math.floor(Math.random() * template.bodies.length)];

    // Replace placeholders
    const replacements: Record<string, string> = {
      '{streak}': String(context.currentStreak),
      '{minutes}': String(context.dailyGoal - context.todayMinutes),
      '{remaining}': String(context.dailyGoal - context.todayMinutes),
      '{percent}': String(Math.round((context.todayMinutes / context.dailyGoal) * 100)),
      '{totalMinutes}': String(customData?.totalMinutes || 0),
      '{sessions}': String(customData?.sessions || 0),
      '{score}': String(customData?.score || 0),
      '{duration}': String(customData?.duration || 25),
      '{nextEvent}': context.nextEvent?.title || 'next event',
      '{breakDuration}': String(customData?.breakDuration || 5),
      '{achievement}': customData?.achievement || 'Achievement',
      '{opponent}': customData?.opponent || 'Opponent',
      '{friend}': customData?.friend || 'Friend',
      '{hours}': String(customData?.hours || 0),
    };

    Object.entries(replacements).forEach(([key, value]) => {
      title = title.replace(key, value);
      body = body.replace(key, value);
    });

    // Determine factors for confidence calculation
    const factors: string[] = [];
    let confidence = 0.5;

    if (context.peakHours.includes(context.currentHour)) {
      factors.push('Peak productivity hour');
      confidence += 0.2;
    }

    if (context.dayOfWeek === context.bestDay) {
      factors.push('Your best day for focus');
      confidence += 0.1;
    }

    if (type === 'streak_protection' && context.currentStreak > 7) {
      factors.push('Long streak at risk');
      confidence += 0.2;
    }

    return {
      id: `notif_${Date.now()}`,
      type,
      title,
      body,
      priority: template.defaultPriority,
      channel: type === 'achievement' ? 'push' : 'local',
      scheduledAt: new Date(),
      context: {
        reason: this.getNotificationReason(type, context),
        factors,
        confidence: Math.min(1, confidence),
      },
      action: this.getNotificationAction(type),
    };
  }

  /**
   * Get reason for notification
   */
  private static getNotificationReason(
    type: NotificationType,
    context: NotificationContext
  ): string {
    switch (type) {
      case 'optimal_time':
        return `${context.currentHour}:00 is one of your peak focus hours`;
      case 'calendar_gap':
        return `You have free time before ${context.nextEvent?.title || 'your next event'}`;
      case 'streak_protection':
        return `Your ${context.currentStreak}-day streak needs protecting`;
      case 'break_reminder':
        return 'Extended focus detected - rest improves productivity';
      case 'goal_reminder':
        return `${context.dailyGoal - context.todayMinutes} minutes left to reach your goal`;
      default:
        return 'Smart notification based on your patterns';
    }
  }

  /**
   * Get notification action
   */
  private static getNotificationAction(
    type: NotificationType
  ): { label: string; deepLink: string } | undefined {
    switch (type) {
      case 'optimal_time':
      case 'calendar_gap':
      case 'goal_reminder':
        return { label: 'Start Focus', deepLink: 'flowapp://start-session' };
      case 'streak_protection':
        return { label: 'Quick Session', deepLink: 'flowapp://start-session?duration=5' };
      case 'break_reminder':
        return { label: 'Take Break', deepLink: 'flowapp://break' };
      case 'weekly_summary':
        return { label: 'View Report', deepLink: 'flowapp://stats/weekly' };
      case 'achievement':
        return { label: 'View Achievement', deepLink: 'flowapp://achievements' };
      case 'challenge':
        return { label: 'View Challenge', deepLink: 'flowapp://battles' };
      default:
        return undefined;
    }
  }

  /**
   * Check if currently in quiet hours
   */
  private static isQuietHours(prefs: NotificationPreferences): boolean {
    const hour = new Date().getHours();

    if (prefs.quietHoursStart < prefs.quietHoursEnd) {
      return hour >= prefs.quietHoursStart && hour < prefs.quietHoursEnd;
    } else {
      // Quiet hours span midnight
      return hour >= prefs.quietHoursStart || hour < prefs.quietHoursEnd;
    }
  }

  /**
   * Check if notification can be sent (throttling)
   */
  private static canSendNotification(
    type: NotificationType,
    frequency: NotificationPreferences['frequency']
  ): boolean {
    const lastTime = this.lastNotificationTime[type] || 0;
    const now = Date.now();
    let minInterval = this.MIN_INTERVALS[type];

    // Adjust based on frequency preference
    if (frequency === 'minimal') {
      minInterval *= 2;
    } else if (frequency === 'frequent') {
      minInterval *= 0.5;
    }

    return (now - lastTime) >= minInterval * 60 * 1000;
  }

  /**
   * Schedule notification
   */
  private static async scheduleNotification(
    notification: SmartNotification
  ): Promise<void> {
    // Record send time for throttling
    this.lastNotificationTime[notification.type] = Date.now();

    // Save to history
    const history = await this.getHistory();
    history.push(notification);
    const trimmed = history.slice(-200);
    await AsyncStorage.setItem(this.HISTORY_KEY, JSON.stringify(trimmed));

    // In production, schedule with Expo Notifications:
    // await Notifications.scheduleNotificationAsync({
    //   content: {
    //     title: notification.title,
    //     body: notification.body,
    //     data: { deepLink: notification.action?.deepLink },
    //   },
    //   trigger: null, // Send immediately
    // });

    console.log(`[SmartNotifications] Scheduled: ${notification.title}`);
  }

  /**
   * Get notification history
   */
  static async getHistory(): Promise<SmartNotification[]> {
    try {
      const data = await AsyncStorage.getItem(this.HISTORY_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Start smart scheduling loop
   */
  private static startSmartScheduling(): void {
    // Check every 15 minutes
    setInterval(async () => {
      await this.checkAndScheduleNotifications();
    }, 15 * 60 * 1000);

    // Initial check
    this.checkAndScheduleNotifications();
  }

  /**
   * Check conditions and schedule appropriate notifications
   */
  private static async checkAndScheduleNotifications(): Promise<void> {
    const context = await this.buildContext();

    // Check for optimal time
    if (context.peakHours.includes(context.currentHour)) {
      await this.scheduleSmartNotification('optimal_time', context);
    }

    // Check for streak protection (if after 6 PM and streak at risk)
    if (
      context.currentHour >= 18 &&
      context.currentStreak > 0 &&
      context.todayMinutes < 5 // Hasn't focused today
    ) {
      await this.scheduleSmartNotification('streak_protection', context);
    }

    // Check goal reminder (if more than 50% of day passed and less than 50% of goal)
    if (
      context.currentHour >= 14 &&
      context.todayMinutes < context.dailyGoal * 0.5
    ) {
      await this.scheduleSmartNotification('goal_reminder', context);
    }

    // Check calendar gap
    if (context.nextEvent) {
      const minutesUntilEvent =
        (context.nextEvent.start.getTime() - Date.now()) / 1000 / 60;

      if (minutesUntilEvent >= 30 && minutesUntilEvent <= 60) {
        await this.scheduleSmartNotification('calendar_gap', context, {
          duration: Math.floor(minutesUntilEvent - 5),
        });
      }
    }
  }

  /**
   * Build notification context
   */
  private static async buildContext(): Promise<NotificationContext> {
    const now = new Date();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // In production, get from actual data stores
    return {
      currentStreak: 7, // From streak service
      todayMinutes: 45, // From stats
      dailyGoal: 90,
      isSessionActive: false,
      calendarEvents: [],
      currentHour: now.getHours(),
      dayOfWeek: days[now.getDay()],
      isWeekend: now.getDay() === 0 || now.getDay() === 6,
      peakHours: [9, 10, 14, 15], // From analytics
      averageSessionsPerDay: 3,
      bestDay: 'Tuesday',
    };
  }

  /**
   * Get notification stats
   */
  static async getStats(): Promise<{
    totalSent: number;
    opened: number;
    openRate: number;
    byType: Record<NotificationType, number>;
  }> {
    const history = await this.getHistory();

    const opened = history.filter(n => n.readAt).length;
    const byType: Record<string, number> = {};

    history.forEach(n => {
      byType[n.type] = (byType[n.type] || 0) + 1;
    });

    return {
      totalSent: history.length,
      opened,
      openRate: history.length > 0 ? opened / history.length : 0,
      byType: byType as Record<NotificationType, number>,
    };
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string): Promise<void> {
    const history = await this.getHistory();
    const notification = history.find(n => n.id === notificationId);

    if (notification) {
      notification.readAt = new Date();
      await AsyncStorage.setItem(this.HISTORY_KEY, JSON.stringify(history));
    }
  }

  /**
   * Cancel all scheduled notifications
   */
  static async cancelAll(): Promise<void> {
    // await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('[SmartNotifications] Cancelled all scheduled notifications');
  }
}
