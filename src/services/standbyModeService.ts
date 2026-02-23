/**
 * StandBy Mode Service - iOS 17+ StandBy display support
 *
 * Features:
 * - Beautiful clock display for StandBy mode
 * - Session progress visualization
 * - Break countdown display
 * - Night mode compatible
 * - Multiple clock styles
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type StandByClockStyle = 'minimal' | 'analog' | 'digital' | 'progress' | 'forest';

export interface StandByConfiguration {
  clockStyle: StandByClockStyle;
  showProgress: boolean;
  showStreak: boolean;
  showMotivation: boolean;
  nightModeEnabled: boolean;
  accentColor: string;
  dimAfterSeconds: number;
}

export interface StandByDisplayData {
  // Time display
  currentTime: string;
  currentDate: string;
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';

  // Session data (if active)
  isSessionActive: boolean;
  sessionType?: 'focus' | 'break';
  remainingTime?: string;
  progress?: number; // 0-1

  // Stats
  todayFocusMinutes: number;
  currentStreak: number;
  dailyGoal: number;
  goalProgress: number; // 0-1

  // Motivation
  motivationalMessage?: string;

  // Visual
  clockStyle: StandByClockStyle;
  isNightMode: boolean;
  accentColor: string;
}

// Clock style configurations
export const CLOCK_STYLES: Record<StandByClockStyle, {
  name: string;
  description: string;
  preview: string;
  features: string[];
}> = {
  minimal: {
    name: 'Minimal',
    description: 'Clean, simple time display',
    preview: '10:30',
    features: ['Large time', 'Small date', 'Progress ring (optional)'],
  },
  analog: {
    name: 'Analog',
    description: 'Classic watch-style clock',
    preview: '🕐',
    features: ['Analog clock face', 'Progress as outer ring', 'Elegant design'],
  },
  digital: {
    name: 'Digital',
    description: 'LED-style digital display',
    preview: '10:30:45',
    features: ['Seconds display', 'Session timer', 'Retro aesthetic'],
  },
  progress: {
    name: 'Progress Focus',
    description: 'Focus on your progress',
    preview: '75%',
    features: ['Large progress ring', 'Time remaining', 'Goal tracking'],
  },
  forest: {
    name: 'Forest View',
    description: 'Watch your forest grow',
    preview: '🌲🌳🌲',
    features: ['Virtual forest', 'Growing trees', 'Nature ambient'],
  },
};

// Motivational messages
const MOTIVATIONAL_MESSAGES = {
  morning: [
    'Rise and focus. Today is full of potential.',
    'Morning focus sets the tone for success.',
    'A focused morning leads to productive days.',
  ],
  afternoon: [
    'Keep the momentum going.',
    'You\'re in the zone. Stay focused.',
    'Afternoon push. You\'ve got this.',
  ],
  evening: [
    'Wind down with purpose.',
    'Evening focus for tomorrow\'s wins.',
    'Quality over quantity. Focus well.',
  ],
  night: [
    'Night owl mode activated.',
    'Quiet hours, deep focus.',
    'The world sleeps, you create.',
  ],
  sessionActive: [
    'Deep in flow. Keep going.',
    'Every second counts.',
    'Focus is your superpower.',
    'Distractions can wait.',
  ],
  breakTime: [
    'Rest well, return stronger.',
    'Your mind needs this break.',
    'Breathe. Reset. Refocus.',
  ],
};

export class StandByModeService {
  private static CONFIG_KEY = 'standbyConfig';
  private static DISPLAY_DATA_KEY = 'standbyDisplayData';

  /**
   * Get StandBy configuration
   */
  static async getConfiguration(): Promise<StandByConfiguration> {
    try {
      const data = await AsyncStorage.getItem(this.CONFIG_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    return {
      clockStyle: 'minimal',
      showProgress: true,
      showStreak: true,
      showMotivation: true,
      nightModeEnabled: true,
      accentColor: '#0D7C66',
      dimAfterSeconds: 30,
    };
  }

  /**
   * Update configuration
   */
  static async updateConfiguration(config: Partial<StandByConfiguration>): Promise<void> {
    const current = await this.getConfiguration();
    const updated = { ...current, ...config };
    await AsyncStorage.setItem(this.CONFIG_KEY, JSON.stringify(updated));
  }

  /**
   * Generate display data for StandBy mode
   */
  static async generateDisplayData(
    sessionData?: {
      isActive: boolean;
      type: 'focus' | 'break';
      remainingSeconds: number;
      progress: number;
    }
  ): Promise<StandByDisplayData> {
    const config = await this.getConfiguration();
    const now = new Date();

    // Format time
    const currentTime = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    const currentDate = now.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

    // Determine time of day
    const hour = now.getHours();
    let timeOfDay: StandByDisplayData['timeOfDay'];
    if (hour >= 5 && hour < 12) timeOfDay = 'morning';
    else if (hour >= 12 && hour < 17) timeOfDay = 'afternoon';
    else if (hour >= 17 && hour < 21) timeOfDay = 'evening';
    else timeOfDay = 'night';

    // Check if night mode should be active
    const isNightMode = config.nightModeEnabled && (hour >= 22 || hour < 6);

    // Get stats
    const todayFocusMinutes = await this.getTodayMinutes();
    const currentStreak = await this.getCurrentStreak();
    const dailyGoal = await this.getDailyGoal();

    // Build display data
    const displayData: StandByDisplayData = {
      currentTime,
      currentDate,
      timeOfDay,
      isSessionActive: sessionData?.isActive || false,
      todayFocusMinutes,
      currentStreak,
      dailyGoal,
      goalProgress: Math.min(1, todayFocusMinutes / dailyGoal),
      clockStyle: config.clockStyle,
      isNightMode,
      accentColor: isNightMode ? this.getNightModeColor(config.accentColor) : config.accentColor,
    };

    // Add session data if active
    if (sessionData?.isActive) {
      displayData.sessionType = sessionData.type;
      displayData.remainingTime = this.formatTime(sessionData.remainingSeconds);
      displayData.progress = sessionData.progress;
    }

    // Add motivational message
    if (config.showMotivation) {
      displayData.motivationalMessage = this.getMotivationalMessage(
        sessionData?.isActive ? (sessionData.type === 'break' ? 'breakTime' : 'sessionActive') : timeOfDay
      );
    }

    // Save for native access
    await AsyncStorage.setItem(this.DISPLAY_DATA_KEY, JSON.stringify(displayData));

    return displayData;
  }

  /**
   * Get clock style data for rendering
   */
  static getClockStyleData(style: StandByClockStyle, displayData: StandByDisplayData): {
    layout: 'vertical' | 'horizontal' | 'centered';
    primaryContent: string;
    secondaryContent?: string;
    showProgressRing: boolean;
    progressRingSize: number;
    font: 'system' | 'mono' | 'rounded';
    fontSize: number;
  } {
    switch (style) {
      case 'minimal':
        return {
          layout: 'centered',
          primaryContent: displayData.currentTime,
          secondaryContent: displayData.isSessionActive
            ? `${displayData.remainingTime} remaining`
            : displayData.currentDate,
          showProgressRing: displayData.isSessionActive,
          progressRingSize: 200,
          font: 'rounded',
          fontSize: 72,
        };

      case 'analog':
        return {
          layout: 'centered',
          primaryContent: 'analog_clock', // Special flag for analog rendering
          secondaryContent: displayData.isSessionActive
            ? displayData.remainingTime
            : `${displayData.todayFocusMinutes}m focused`,
          showProgressRing: true,
          progressRingSize: 280,
          font: 'system',
          fontSize: 18,
        };

      case 'digital':
        return {
          layout: 'horizontal',
          primaryContent: displayData.currentTime.replace(' ', ''),
          secondaryContent: displayData.isSessionActive
            ? displayData.remainingTime
            : displayData.currentDate,
          showProgressRing: false,
          progressRingSize: 0,
          font: 'mono',
          fontSize: 64,
        };

      case 'progress':
        return {
          layout: 'centered',
          primaryContent: displayData.isSessionActive
            ? `${Math.round((displayData.progress || 0) * 100)}%`
            : `${Math.round(displayData.goalProgress * 100)}%`,
          secondaryContent: displayData.isSessionActive
            ? `${displayData.remainingTime} left`
            : `${displayData.todayFocusMinutes}/${displayData.dailyGoal} min`,
          showProgressRing: true,
          progressRingSize: 240,
          font: 'rounded',
          fontSize: 56,
        };

      case 'forest':
        return {
          layout: 'vertical',
          primaryContent: 'forest_view', // Special flag for forest rendering
          secondaryContent: displayData.isSessionActive
            ? `Growing... ${displayData.remainingTime}`
            : `${displayData.todayFocusMinutes} trees planted today`,
          showProgressRing: false,
          progressRingSize: 0,
          font: 'rounded',
          fontSize: 24,
        };

      default:
        return {
          layout: 'centered',
          primaryContent: displayData.currentTime,
          showProgressRing: false,
          progressRingSize: 0,
          font: 'system',
          fontSize: 48,
        };
    }
  }

  /**
   * Get color values for different states
   */
  static getColors(displayData: StandByDisplayData): {
    background: string;
    primary: string;
    secondary: string;
    accent: string;
    progress: string;
  } {
    if (displayData.isNightMode) {
      return {
        background: '#000000',
        primary: '#FFFFFF',
        secondary: '#666666',
        accent: displayData.accentColor,
        progress: displayData.accentColor,
      };
    }

    return {
      background: '#000000',
      primary: '#FFFFFF',
      secondary: '#8E8E93',
      accent: displayData.accentColor,
      progress: displayData.sessionType === 'break' ? '#34C759' : displayData.accentColor,
    };
  }

  /**
   * Format time for display
   */
  private static formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  /**
   * Get dimmed color for night mode
   */
  private static getNightModeColor(color: string): string {
    // Convert to red-tinted for night mode (easier on eyes)
    // This is a simplified version - real implementation would use color math
    const nightColors: Record<string, string> = {
      '#0D7C66': '#FF6B6B', // Teal → Soft red
      '#34C759': '#FF8C69', // Green → Coral
      '#E8863A': '#FF7043', // Orange → Darker orange
      '#14A38B': '#FF6B9D', // Light teal → Pink
    };
    return nightColors[color] || '#FF6B6B';
  }

  /**
   * Get motivational message
   */
  private static getMotivationalMessage(
    category: 'morning' | 'afternoon' | 'evening' | 'night' | 'sessionActive' | 'breakTime'
  ): string {
    const messages = MOTIVATIONAL_MESSAGES[category];
    return messages[Math.floor(Math.random() * messages.length)];
  }

  // Helper methods
  private static async getTodayMinutes(): Promise<number> {
    const stats = await AsyncStorage.getItem('todayStats');
    return stats ? JSON.parse(stats).focusMinutes || 0 : 0;
  }

  private static async getCurrentStreak(): Promise<number> {
    const streak = await AsyncStorage.getItem('currentStreak');
    return streak ? parseInt(streak, 10) : 0;
  }

  private static async getDailyGoal(): Promise<number> {
    const settings = await AsyncStorage.getItem('userSettings');
    return settings ? JSON.parse(settings).dailyGoalMinutes || 90 : 90;
  }

  /**
   * Get available clock styles
   */
  static getAvailableStyles(): typeof CLOCK_STYLES {
    return CLOCK_STYLES;
  }

  /**
   * Check if StandBy mode is supported (iOS 17+)
   */
  static isSupported(): boolean {
    // Native check needed
    // UIDevice.current.systemVersion >= "17.0"
    return true; // Placeholder
  }
}
