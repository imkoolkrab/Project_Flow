/**
 * Widget Service - Home screen widgets for iOS and Android
 *
 * Features:
 * - Quick stats widget (small)
 * - Focus timer widget (medium)
 * - Weekly overview widget (large)
 * - Real-time data sync
 * - Deep linking to app
 *
 * Native Implementation Required:
 * - iOS: WidgetKit extension (Swift)
 * - Android: Glance widget (Kotlin)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';

export type WidgetSize = 'small' | 'medium' | 'large';

export interface WidgetData {
  // Quick Stats (Small Widget)
  todayFocusMinutes: number;
  todayGoal: number;
  currentStreak: number;

  // Timer (Medium Widget)
  activeSession: {
    isActive: boolean;
    startTime?: number;
    duration?: number;
    remainingTime?: number;
    sessionType?: 'focus' | 'break';
  };

  // Weekly Overview (Large Widget)
  weeklyStats: {
    day: string;
    minutes: number;
    completed: boolean;
  }[];
  weeklyTotal: number;
  weeklyGoal: number;

  // General
  lastUpdated: number;
}

export interface WidgetConfiguration {
  size: WidgetSize;
  theme: 'light' | 'dark' | 'auto';
  showMotivation: boolean;
  showStreak: boolean;
  refreshInterval: number; // minutes
}

export class WidgetService {
  private static WIDGET_DATA_KEY = 'widgetData';
  private static WIDGET_CONFIG_KEY = 'widgetConfig';
  private static WIDGET_DATA_PATH = `${FileSystem.documentDirectory}widget-data.json`;

  /**
   * Update widget data - Call this after every session/stat change
   */
  static async updateWidgetData(data: Partial<WidgetData>): Promise<void> {
    try {
      const currentData = await this.getWidgetData();
      const updatedData: WidgetData = {
        ...currentData,
        ...data,
        lastUpdated: Date.now(),
      };

      // Save to AsyncStorage
      await AsyncStorage.setItem(this.WIDGET_DATA_KEY, JSON.stringify(updatedData));

      // Write to shared file system (for native widget access)
      await FileSystem.writeAsStringAsync(
        this.WIDGET_DATA_PATH,
        JSON.stringify(updatedData),
        { encoding: FileSystem.EncodingType.UTF8 }
      );

      // Notify widget to refresh (native implementation needed)
      await this.notifyWidgetUpdate();
    } catch (error) {
      console.error('Widget data update error:', error);
    }
  }

  /**
   * Get current widget data
   */
  static async getWidgetData(): Promise<WidgetData> {
    try {
      const data = await AsyncStorage.getItem(this.WIDGET_DATA_KEY);
      if (data) {
        return JSON.parse(data);
      }

      // Default data
      return {
        todayFocusMinutes: 0,
        todayGoal: 90,
        currentStreak: 0,
        activeSession: {
          isActive: false,
        },
        weeklyStats: this.getDefaultWeeklyStats(),
        weeklyTotal: 0,
        weeklyGoal: 630, // 90 min × 7 days
        lastUpdated: Date.now(),
      };
    } catch (error) {
      console.error('Get widget data error:', error);
      return this.getDefaultWidgetData();
    }
  }

  /**
   * Configure widget preferences
   */
  static async configureWidget(config: Partial<WidgetConfiguration>): Promise<void> {
    try {
      const currentConfig = await this.getWidgetConfig();
      const updatedConfig = { ...currentConfig, ...config };
      await AsyncStorage.setItem(this.WIDGET_CONFIG_KEY, JSON.stringify(updatedConfig));
      await this.notifyWidgetUpdate();
    } catch (error) {
      console.error('Widget config error:', error);
    }
  }

  /**
   * Get widget configuration
   */
  static async getWidgetConfig(): Promise<WidgetConfiguration> {
    try {
      const config = await AsyncStorage.getItem(this.WIDGET_CONFIG_KEY);
      if (config) {
        return JSON.parse(config);
      }

      return {
        size: 'medium',
        theme: 'auto',
        showMotivation: true,
        showStreak: true,
        refreshInterval: 5,
      };
    } catch (error) {
      return {
        size: 'medium',
        theme: 'auto',
        showMotivation: true,
        showStreak: true,
        refreshInterval: 5,
      };
    }
  }

  /**
   * Sync session data to widget
   */
  static async syncSessionToWidget(
    isActive: boolean,
    startTime?: number,
    duration?: number,
    sessionType?: 'focus' | 'break'
  ): Promise<void> {
    const remainingTime = isActive && startTime && duration
      ? Math.max(0, (startTime + duration * 60 * 1000) - Date.now())
      : 0;

    await this.updateWidgetData({
      activeSession: {
        isActive,
        startTime,
        duration,
        remainingTime: Math.floor(remainingTime / 1000),
        sessionType,
      },
    });
  }

  /**
   * Update daily stats for widget
   */
  static async updateDailyStats(focusMinutes: number, goal: number, streak: number): Promise<void> {
    await this.updateWidgetData({
      todayFocusMinutes: focusMinutes,
      todayGoal: goal,
      currentStreak: streak,
    });
  }

  /**
   * Update weekly stats for widget
   */
  static async updateWeeklyStats(
    weeklyData: { day: string; minutes: number; completed: boolean }[]
  ): Promise<void> {
    const weeklyTotal = weeklyData.reduce((sum, day) => sum + day.minutes, 0);
    const weeklyGoal = 630; // 90 min × 7 days

    await this.updateWidgetData({
      weeklyStats: weeklyData,
      weeklyTotal,
      weeklyGoal,
    });
  }

  /**
   * Handle deep link from widget
   */
  static parseWidgetDeepLink(url: string): { action: string; params?: any } | null {
    try {
      // Expected format: flow://widget?action=start-session&type=focus
      const urlObj = new URL(url);
      if (urlObj.protocol !== 'flow:' || urlObj.host !== 'widget') {
        return null;
      }

      const action = urlObj.searchParams.get('action');
      if (!action) return null;

      const params: any = {};
      urlObj.searchParams.forEach((value, key) => {
        if (key !== 'action') {
          params[key] = value;
        }
      });

      return { action, params };
    } catch (error) {
      return null;
    }
  }

  /**
   * Get motivational message based on progress
   */
  static getMotivationalMessage(data: WidgetData): string {
    const progress = data.todayGoal > 0 ? data.todayFocusMinutes / data.todayGoal : 0;

    if (progress === 0) {
      return "Let's start focusing! 🎯";
    } else if (progress < 0.25) {
      return 'Great start! Keep going 💪';
    } else if (progress < 0.5) {
      return "You're on track! 🚀";
    } else if (progress < 0.75) {
      return 'Amazing progress! 🌟';
    } else if (progress < 1) {
      return 'Almost there! 🔥';
    } else {
      return 'Goal achieved! 🎉';
    }
  }

  /**
   * Notify widget to refresh (native implementation)
   */
  private static async notifyWidgetUpdate(): Promise<void> {
    // iOS: WidgetCenter.shared.reloadAllTimelines()
    // Android: GlanceId.updateAll()
    // This requires native module implementation

    // For now, we'll just log
    console.log('Widget update notification sent');

    // TODO: Implement native module bridge
    // Example iOS (Swift):
    // @objc
    // func reloadWidgets() {
    //   WidgetCenter.shared.reloadAllTimelines()
    // }
    //
    // Example Android (Kotlin):
    // @ReactMethod
    // fun reloadWidgets() {
    //   GlanceAppWidgetManager(reactContext).requestUpdate()
    // }
  }

  /**
   * Get default weekly stats
   */
  private static getDefaultWeeklyStats() {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((day) => ({
      day,
      minutes: 0,
      completed: false,
    }));
  }

  /**
   * Get default widget data
   */
  private static getDefaultWidgetData(): WidgetData {
    return {
      todayFocusMinutes: 0,
      todayGoal: 90,
      currentStreak: 0,
      activeSession: {
        isActive: false,
      },
      weeklyStats: this.getDefaultWeeklyStats(),
      weeklyTotal: 0,
      weeklyGoal: 630,
      lastUpdated: Date.now(),
    };
  }

  /**
   * Clear all widget data
   */
  static async clearWidgetData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.WIDGET_DATA_KEY);
      await AsyncStorage.removeItem(this.WIDGET_CONFIG_KEY);
      await FileSystem.deleteAsync(this.WIDGET_DATA_PATH, { idempotent: true });
    } catch (error) {
      console.error('Clear widget data error:', error);
    }
  }
}

// Export widget action types for deep linking
export const WIDGET_ACTIONS = {
  START_FOCUS_SESSION: 'start-session',
  VIEW_STATS: 'view-stats',
  VIEW_WEEKLY: 'view-weekly',
  OPEN_APP: 'open-app',
} as const;
