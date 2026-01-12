// Notification service for reminders and alerts
// Note: In production, this would integrate with expo-notifications

export interface Reminder {
  id: string;
  type: 'daily' | 'streak-risk' | 'goal' | 'optimal-time';
  time: string; // HH:mm format
  enabled: boolean;
  title: string;
  body: string;
  days?: number[]; // 0-6 (Sunday-Saturday)
}

export interface NotificationSettings {
  enabled: boolean;
  dailyReminder: boolean;
  dailyReminderTime: string;
  streakAlerts: boolean;
  goalReminders: boolean;
  optimalTimeReminders: boolean;
  soundEnabled: boolean;
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: true,
  dailyReminder: true,
  dailyReminderTime: '09:00',
  streakAlerts: true,
  goalReminders: true,
  optimalTimeReminders: false,
  soundEnabled: true,
};

// Notification templates
export const NOTIFICATION_TEMPLATES = {
  dailyReminder: {
    title: 'Time to Focus',
    body: "Ready for your daily focus session? Let's stay consistent! 🎯",
  },
  streakRisk: {
    title: "Don't Break Your Streak!",
    body: (streak: number) => `You have a ${streak}-day streak! Complete a session today to keep it going 🔥`,
  },
  streakLost: {
    title: 'Streak Reset',
    body: "Your streak was reset. No worries - let's start fresh today! 💪",
  },
  goalProgress: {
    title: 'Goal Progress',
    body: (current: number, goal: number) =>
      `You're ${Math.round((current/goal)*100)}% to your daily goal! Keep going! 📈`,
  },
  goalAchieved: {
    title: 'Goal Achieved!',
    body: "Amazing! You've hit your daily focus goal. You're a focus champion! 🏆",
  },
  optimalTime: {
    title: 'Your Peak Focus Time',
    body: "This is usually your most productive hour. Ready to focus? ⚡",
  },
  achievementUnlocked: {
    title: 'Achievement Unlocked!',
    body: (name: string) => `Congratulations! You've earned "${name}" 🎉`,
  },
  weeklyReport: {
    title: 'Your Weekly Summary',
    body: (minutes: number, sessions: number) =>
      `This week: ${Math.round(minutes/60)}h focused over ${sessions} sessions. Great work! 📊`,
  },
};

class NotificationService {
  private settings: NotificationSettings = DEFAULT_NOTIFICATION_SETTINGS;
  private scheduledReminders: Map<string, any> = new Map();

  // Initialize the notification service
  async init(): Promise<boolean> {
    // In production: Request notification permissions
    console.log('Notification service initialized');
    return true;
  }

  // Request permissions
  async requestPermissions(): Promise<boolean> {
    // In production: Use expo-notifications to request permissions
    console.log('Requesting notification permissions');
    return true;
  }

  // Update settings
  updateSettings(settings: Partial<NotificationSettings>): void {
    this.settings = { ...this.settings, ...settings };
    console.log('Notification settings updated:', this.settings);

    // Reschedule notifications based on new settings
    if (settings.dailyReminder !== undefined || settings.dailyReminderTime !== undefined) {
      this.scheduleDailyReminder();
    }
  }

  // Get current settings
  getSettings(): NotificationSettings {
    return { ...this.settings };
  }

  // Schedule daily reminder
  async scheduleDailyReminder(): Promise<void> {
    if (!this.settings.enabled || !this.settings.dailyReminder) {
      this.cancelReminder('daily');
      return;
    }

    const [hours, minutes] = this.settings.dailyReminderTime.split(':').map(Number);

    console.log(`Scheduling daily reminder at ${hours}:${minutes}`);

    // In production: Use expo-notifications to schedule
    // await Notifications.scheduleNotificationAsync({
    //   content: {
    //     title: NOTIFICATION_TEMPLATES.dailyReminder.title,
    //     body: NOTIFICATION_TEMPLATES.dailyReminder.body,
    //     sound: this.settings.soundEnabled,
    //   },
    //   trigger: {
    //     hour: hours,
    //     minute: minutes,
    //     repeats: true,
    //   },
    // });

    this.scheduledReminders.set('daily', { hours, minutes });
  }

  // Send streak risk alert
  async sendStreakRiskAlert(currentStreak: number): Promise<void> {
    if (!this.settings.enabled || !this.settings.streakAlerts) return;

    console.log('Sending streak risk alert for streak:', currentStreak);

    // In production: Use expo-notifications
    // await Notifications.scheduleNotificationAsync({
    //   content: {
    //     title: NOTIFICATION_TEMPLATES.streakRisk.title,
    //     body: NOTIFICATION_TEMPLATES.streakRisk.body(currentStreak),
    //   },
    //   trigger: null, // Immediate
    // });
  }

  // Send goal progress notification
  async sendGoalProgress(current: number, goal: number): Promise<void> {
    if (!this.settings.enabled || !this.settings.goalReminders) return;

    const percentage = Math.round((current / goal) * 100);

    // Only notify at certain milestones
    if (percentage !== 50 && percentage !== 75) return;

    console.log('Sending goal progress notification:', percentage);
  }

  // Send goal achieved notification
  async sendGoalAchieved(): Promise<void> {
    if (!this.settings.enabled || !this.settings.goalReminders) return;

    console.log('Sending goal achieved notification');
  }

  // Send achievement notification
  async sendAchievementUnlocked(achievementName: string): Promise<void> {
    if (!this.settings.enabled) return;

    console.log('Sending achievement notification:', achievementName);
  }

  // Schedule optimal time reminder based on user patterns
  async scheduleOptimalTimeReminder(optimalHour: number): Promise<void> {
    if (!this.settings.enabled || !this.settings.optimalTimeReminders) {
      this.cancelReminder('optimal-time');
      return;
    }

    console.log('Scheduling optimal time reminder for hour:', optimalHour);

    // In production: Schedule notification for the optimal focus time
  }

  // Cancel a specific reminder
  cancelReminder(type: string): void {
    if (this.scheduledReminders.has(type)) {
      // In production: Cancel the scheduled notification
      this.scheduledReminders.delete(type);
      console.log('Cancelled reminder:', type);
    }
  }

  // Cancel all reminders
  cancelAllReminders(): void {
    this.scheduledReminders.clear();
    console.log('All reminders cancelled');
    // In production: await Notifications.cancelAllScheduledNotificationsAsync();
  }

  // Check if user has completed session today (for streak risk)
  async checkStreakRisk(
    lastSessionDate: string | null,
    currentStreak: number
  ): Promise<void> {
    if (!lastSessionDate || currentStreak === 0) return;

    const today = new Date();
    const lastSession = new Date(lastSessionDate);
    const hoursSinceLastSession =
      (today.getTime() - lastSession.getTime()) / (1000 * 60 * 60);

    // If it's been more than 20 hours since last session, send alert
    if (hoursSinceLastSession >= 20 && hoursSinceLastSession < 24) {
      await this.sendStreakRiskAlert(currentStreak);
    }
  }

  // Get smart reminder time based on user's focus patterns
  calculateOptimalReminderTime(sessions: any[]): string {
    if (sessions.length === 0) return '09:00';

    // Calculate most common focus hour
    const hourCounts = new Array(24).fill(0);
    sessions.forEach(session => {
      const hour = new Date(session.date).getHours();
      hourCounts[hour]++;
    });

    const optimalHour = hourCounts.indexOf(Math.max(...hourCounts));

    // Suggest reminder 15 minutes before optimal time
    const reminderHour = optimalHour === 0 ? 23 : optimalHour - 1;
    const reminderMinute = 45;

    return `${reminderHour.toString().padStart(2, '0')}:${reminderMinute}`;
  }
}

export const notificationService = new NotificationService();

// Helper function to format notification time for display
export function formatNotificationTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  return `${displayHour}:${minutes.toString().padStart(2, '0')} ${period}`;
}

// Generate motivational reminder messages
export function getRandomMotivationalMessage(): string {
  const messages = [
    "Your future self will thank you for focusing today 🌟",
    "Small steps lead to big achievements. Let's focus! 🚀",
    "Consistency beats intensity. Ready for a quick session? 💪",
    "Your streak is waiting for you! Don't let it down 🔥",
    "Deep work is the superpower of the 21st century ⚡",
    "Focus is the new IQ. Train yours today 🧠",
    "Every minute of focus is an investment in yourself 📈",
  ];
  return messages[Math.floor(Math.random() * messages.length)];
}
