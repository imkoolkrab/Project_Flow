/**
 * Live Activity Service - iOS Live Activities & Dynamic Island Support
 *
 * Features:
 * - Lock screen timer display
 * - Dynamic Island progress ring
 * - Real-time countdown updates
 * - Break notifications in Dynamic Island
 * - Session state management
 *
 * Requires: iOS 16.1+, ActivityKit framework
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';

export type ActivityState = 'focus' | 'break' | 'paused' | 'completed';

export interface LiveActivityData {
  // Session Info
  sessionId: string;
  sessionType: 'focus' | 'break';
  startTime: number;
  endTime: number;
  duration: number; // in seconds

  // Progress
  elapsedTime: number;
  remainingTime: number;
  progress: number; // 0-1

  // Display
  title: string;
  subtitle: string;
  emoji: string;

  // Stats (shown in expanded view)
  todayMinutes: number;
  currentStreak: number;
  sessionsCompleted: number;

  // State
  state: ActivityState;
  isPaused: boolean;

  // Styling
  accentColor: string;
  category?: string;
}

export interface DynamicIslandConfig {
  // Compact View (pill shape)
  compactLeading: {
    icon: string;
    color: string;
  };
  compactTrailing: {
    text: string;
    isTimer: boolean;
  };

  // Minimal View (small circle when another activity is shown)
  minimal: {
    icon: string;
    progress: number;
  };

  // Expanded View (full island)
  expanded: {
    title: string;
    subtitle: string;
    timer: string;
    progress: number;
    actions: ExpandedAction[];
  };
}

export interface ExpandedAction {
  id: string;
  label: string;
  icon: string;
  destructive?: boolean;
}

export class LiveActivityService {
  private static ACTIVITY_DATA_KEY = 'liveActivityData';
  private static ACTIVITY_STATE_KEY = 'liveActivityState';
  private static SHARED_DATA_PATH = `${FileSystem.documentDirectory}live-activity-data.json`;

  // Current active activity ID (from native)
  private static currentActivityId: string | null = null;

  /**
   * Start a new Live Activity for a focus session
   */
  static async startFocusActivity(
    sessionId: string,
    duration: number, // in minutes
    category?: string
  ): Promise<string> {
    const now = Date.now();
    const durationMs = duration * 60 * 1000;

    const activityData: LiveActivityData = {
      sessionId,
      sessionType: 'focus',
      startTime: now,
      endTime: now + durationMs,
      duration: duration * 60,
      elapsedTime: 0,
      remainingTime: duration * 60,
      progress: 0,
      title: 'Deep Focus',
      subtitle: category || 'Stay focused',
      emoji: '🎯',
      todayMinutes: await this.getTodayMinutes(),
      currentStreak: await this.getCurrentStreak(),
      sessionsCompleted: await this.getSessionsCompleted(),
      state: 'focus',
      isPaused: false,
      accentColor: '#0D7C66',
      category,
    };

    await this.saveActivityData(activityData);

    // Generate Dynamic Island config
    const islandConfig = this.generateIslandConfig(activityData);

    // Native bridge call (placeholder)
    // In native code:
    // ActivityAuthorizationInfo().areActivitiesEnabled
    // Activity<FocusTimerAttributes>.request(...)
    console.log('Starting Live Activity:', activityData);

    this.currentActivityId = `activity_${sessionId}`;
    return this.currentActivityId;
  }

  /**
   * Start a break activity
   */
  static async startBreakActivity(
    sessionId: string,
    duration: number, // in minutes
    breakType: 'short' | 'long' = 'short'
  ): Promise<string> {
    const now = Date.now();
    const durationMs = duration * 60 * 1000;

    const activityData: LiveActivityData = {
      sessionId,
      sessionType: 'break',
      startTime: now,
      endTime: now + durationMs,
      duration: duration * 60,
      elapsedTime: 0,
      remainingTime: duration * 60,
      progress: 0,
      title: breakType === 'short' ? 'Short Break' : 'Long Break',
      subtitle: 'Time to recharge',
      emoji: breakType === 'short' ? '☕' : '🌿',
      todayMinutes: await this.getTodayMinutes(),
      currentStreak: await this.getCurrentStreak(),
      sessionsCompleted: await this.getSessionsCompleted(),
      state: 'break',
      isPaused: false,
      accentColor: breakType === 'short' ? '#34C759' : '#14A38B',
    };

    await this.saveActivityData(activityData);
    console.log('Starting Break Activity:', activityData);

    this.currentActivityId = `activity_${sessionId}`;
    return this.currentActivityId;
  }

  /**
   * Update activity progress (call every second during session)
   */
  static async updateProgress(elapsedSeconds: number): Promise<void> {
    const activityData = await this.getActivityData();
    if (!activityData) return;

    const remainingSeconds = Math.max(0, activityData.duration - elapsedSeconds);
    const progress = Math.min(1, elapsedSeconds / activityData.duration);

    const updatedData: LiveActivityData = {
      ...activityData,
      elapsedTime: elapsedSeconds,
      remainingTime: remainingSeconds,
      progress,
    };

    await this.saveActivityData(updatedData);

    // Native update call (placeholder)
    // activity.update(using: contentState)
  }

  /**
   * Pause the activity
   */
  static async pauseActivity(): Promise<void> {
    const activityData = await this.getActivityData();
    if (!activityData) return;

    const updatedData: LiveActivityData = {
      ...activityData,
      state: 'paused',
      isPaused: true,
      title: activityData.sessionType === 'focus' ? 'Focus Paused' : 'Break Paused',
      emoji: '⏸️',
    };

    await this.saveActivityData(updatedData);
  }

  /**
   * Resume the activity
   */
  static async resumeActivity(): Promise<void> {
    const activityData = await this.getActivityData();
    if (!activityData) return;

    const updatedData: LiveActivityData = {
      ...activityData,
      state: activityData.sessionType,
      isPaused: false,
      title: activityData.sessionType === 'focus' ? 'Deep Focus' : 'Break Time',
      emoji: activityData.sessionType === 'focus' ? '🎯' : '☕',
    };

    await this.saveActivityData(updatedData);
  }

  /**
   * End the activity (session completed or cancelled)
   */
  static async endActivity(completed: boolean = true): Promise<void> {
    const activityData = await this.getActivityData();
    if (!activityData) return;

    if (completed) {
      const updatedData: LiveActivityData = {
        ...activityData,
        state: 'completed',
        progress: 1,
        remainingTime: 0,
        title: activityData.sessionType === 'focus' ? 'Session Complete!' : 'Break Over',
        emoji: '✅',
        sessionsCompleted: activityData.sessionsCompleted + 1,
      };

      await this.saveActivityData(updatedData);

      // Show completion state briefly before ending
      // Native: activity.end(using: finalContent, dismissalPolicy: .after(Date().addingTimeInterval(5)))
    }

    // Clear activity data
    await AsyncStorage.removeItem(this.ACTIVITY_DATA_KEY);
    this.currentActivityId = null;

    // Native end call (placeholder)
    // activity.end(dismissalPolicy: .immediate)
  }

  /**
   * Generate Dynamic Island configuration
   */
  private static generateIslandConfig(data: LiveActivityData): DynamicIslandConfig {
    const formatTime = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return {
      compactLeading: {
        icon: data.sessionType === 'focus' ? 'target' : 'cup.and.saucer',
        color: data.accentColor,
      },
      compactTrailing: {
        text: formatTime(data.remainingTime),
        isTimer: true,
      },
      minimal: {
        icon: data.emoji,
        progress: data.progress,
      },
      expanded: {
        title: data.title,
        subtitle: data.subtitle,
        timer: formatTime(data.remainingTime),
        progress: data.progress,
        actions: [
          {
            id: 'pause',
            label: data.isPaused ? 'Resume' : 'Pause',
            icon: data.isPaused ? 'play.fill' : 'pause.fill',
          },
          {
            id: 'stop',
            label: 'End Session',
            icon: 'stop.fill',
            destructive: true,
          },
        ],
      },
    };
  }

  /**
   * Handle action from Dynamic Island
   */
  static async handleAction(actionId: string): Promise<void> {
    switch (actionId) {
      case 'pause':
        const data = await this.getActivityData();
        if (data?.isPaused) {
          await this.resumeActivity();
        } else {
          await this.pauseActivity();
        }
        break;
      case 'stop':
        await this.endActivity(false);
        break;
    }
  }

  /**
   * Check if Live Activities are supported and enabled
   */
  static async isSupported(): Promise<boolean> {
    // Native check (placeholder)
    // ActivityAuthorizationInfo().areActivitiesEnabled
    // Requires iOS 16.1+
    return true; // Placeholder - actual check needs native module
  }

  /**
   * Get current activity data
   */
  static async getActivityData(): Promise<LiveActivityData | null> {
    try {
      const data = await AsyncStorage.getItem(this.ACTIVITY_DATA_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  /**
   * Save activity data
   */
  private static async saveActivityData(data: LiveActivityData): Promise<void> {
    await AsyncStorage.setItem(this.ACTIVITY_DATA_KEY, JSON.stringify(data));

    // Also write to shared container for native access
    await FileSystem.writeAsStringAsync(
      this.SHARED_DATA_PATH,
      JSON.stringify(data),
      { encoding: FileSystem.EncodingType.UTF8 }
    );
  }

  /**
   * Helper methods for stats
   */
  private static async getTodayMinutes(): Promise<number> {
    const stats = await AsyncStorage.getItem('todayStats');
    return stats ? JSON.parse(stats).focusMinutes || 0 : 0;
  }

  private static async getCurrentStreak(): Promise<number> {
    const streak = await AsyncStorage.getItem('currentStreak');
    return streak ? parseInt(streak, 10) : 0;
  }

  private static async getSessionsCompleted(): Promise<number> {
    const stats = await AsyncStorage.getItem('todayStats');
    return stats ? JSON.parse(stats).sessionsCompleted || 0 : 0;
  }

  /**
   * Check if there's an active Live Activity
   */
  static hasActiveActivity(): boolean {
    return this.currentActivityId !== null;
  }
}

// Export types for native implementation
export const LIVE_ACTIVITY_ATTRIBUTES = {
  // Static attributes (don't change during activity)
  sessionId: 'String',
  sessionType: 'String', // "focus" | "break"
  startTime: 'Date',
  duration: 'Int', // seconds
  category: 'String?',
  accentColor: 'String',
};

export const LIVE_ACTIVITY_STATE = {
  // Dynamic state (updates during activity)
  remainingTime: 'Int', // seconds
  progress: 'Double', // 0-1
  state: 'String', // "focus" | "break" | "paused" | "completed"
  isPaused: 'Bool',
  title: 'String',
  subtitle: 'String',
  emoji: 'String',
  todayMinutes: 'Int',
  currentStreak: 'Int',
  sessionsCompleted: 'Int',
};
