/**
 * AndroidForegroundTimerService — Android fallback for persistent timer notification.
 *
 * Uses expo-notifications to show a persistent notification with timer countdown.
 * This is the Android equivalent of iOS Live Activity.
 */

import { Platform } from 'react-native';

interface ForegroundConfig {
  title: string;
  totalSeconds: number;
}

class AndroidForegroundTimerService {
  private isRunning = false;
  private config: ForegroundConfig | null = null;
  private notificationId: string | null = null;

  /**
   * Start showing a persistent foreground notification with timer.
   */
  async startForeground(config: ForegroundConfig): Promise<void> {
    if (Platform.OS !== 'android') return;

    this.config = config;
    this.isRunning = true;

    try {
      // Use expo-notifications for the persistent notification
      const Notifications = require('expo-notifications');

      // Set up notification channel for timer
      await Notifications.setNotificationChannelAsync('focus-timer', {
        name: 'Focus Timer',
        importance: Notifications.AndroidImportance.HIGH,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        sound: null,
        vibrationPattern: null,
        enableVibrate: false,
      });

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: config.title,
          body: this.formatTime(config.totalSeconds),
          data: { type: 'focus_timer' },
          sticky: true,
          autoDismiss: false,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null, // Immediately
      });

      this.notificationId = id;
      console.log('Android foreground timer started');
    } catch (error) {
      console.log('Failed to start Android foreground timer:', error);
      this.isRunning = false;
    }
  }

  /**
   * Update the notification with current timer state.
   */
  async updateNotification(remainingSeconds: number, isRunning: boolean): Promise<void> {
    if (Platform.OS !== 'android' || !this.isRunning || !this.config) return;

    try {
      const Notifications = require('expo-notifications');

      // Cancel the old one and schedule a new one (expo-notifications update pattern)
      if (this.notificationId) {
        await Notifications.cancelScheduledNotificationAsync(this.notificationId);
      }

      const status = isRunning ? 'Focusing' : 'Paused';
      const body = `${this.formatTime(remainingSeconds)} · ${status}`;

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: this.config.title,
          body,
          data: { type: 'focus_timer', remainingSeconds },
          sticky: true,
          autoDismiss: false,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null,
      });

      this.notificationId = id;
    } catch {
      // Silently fail
    }
  }

  /**
   * Stop the foreground notification.
   */
  async stopForeground(): Promise<void> {
    if (Platform.OS !== 'android') return;

    this.isRunning = false;
    this.config = null;

    try {
      const Notifications = require('expo-notifications');

      if (this.notificationId) {
        await Notifications.cancelScheduledNotificationAsync(this.notificationId);
        this.notificationId = null;
      }

      console.log('Android foreground timer stopped');
    } catch {
      // Silently fail
    }
  }

  private formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
}

// Singleton
export const androidForegroundTimerService = new AndroidForegroundTimerService();
