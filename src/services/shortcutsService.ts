/**
 * Shortcuts Service - Siri Shortcuts and iOS Shortcuts integration
 *
 * Features:
 * - Voice commands ("Hey Siri, start focus session")
 * - Custom shortcuts
 * - Automation triggers
 * - Quick actions
 *
 * Native Implementation Required:
 * - iOS: Intents Extension (Swift)
 * - SiriKit domain
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';

export type ShortcutAction =
  | 'start-focus'
  | 'start-break'
  | 'view-stats'
  | 'log-mood'
  | 'quick-meditation'
  | 'view-weekly'
  | 'schedule-focus';

export interface Shortcut {
  id: string;
  phrase: string;
  action: ShortcutAction;
  parameters?: Record<string, any>;
  enabled: boolean;
  createdAt: number;
}

export interface ShortcutParameters {
  duration?: number;
  category?: string;
  silent?: boolean;
  sound?: string;
}

export interface SuggestedShortcut {
  phrase: string;
  action: ShortcutAction;
  description: string;
  parameters?: ShortcutParameters;
  icon: string;
}

export class ShortcutsService {
  private static SHORTCUTS_KEY = 'userShortcuts';
  private static SHORTCUTS_ENABLED_KEY = 'shortcutsEnabled';

  /**
   * Get suggested shortcuts for the user
   */
  static getSuggestedShortcuts(): SuggestedShortcut[] {
    return [
      {
        phrase: 'Start deep work',
        action: 'start-focus',
        description: 'Begin a 60-minute focus session',
        parameters: { duration: 60, silent: false },
        icon: 'timer',
      },
      {
        phrase: 'Quick focus',
        action: 'start-focus',
        description: 'Begin a 25-minute Pomodoro session',
        parameters: { duration: 25 },
        icon: 'target',
      },
      {
        phrase: 'Take a break',
        action: 'start-break',
        description: 'Start a 5-minute break',
        parameters: { duration: 5 },
        icon: 'cafe',
      },
      {
        phrase: 'Check my progress',
        action: 'view-stats',
        description: 'View today\'s focus statistics',
        icon: 'stats-chart',
      },
      {
        phrase: 'Log my mood',
        action: 'log-mood',
        description: 'Quick mood check-in',
        icon: 'happy',
      },
      {
        phrase: 'Quick meditation',
        action: 'quick-meditation',
        description: 'Start a 5-minute meditation',
        parameters: { duration: 5 },
        icon: 'leaf',
      },
      {
        phrase: 'Weekly review',
        action: 'view-weekly',
        description: 'See your week at a glance',
        icon: 'calendar',
      },
      {
        phrase: 'Schedule focus time',
        action: 'schedule-focus',
        description: 'Find optimal focus slots today',
        icon: 'time',
      },
    ];
  }

  /**
   * Create a custom shortcut
   */
  static async createShortcut(
    phrase: string,
    action: ShortcutAction,
    parameters?: ShortcutParameters
  ): Promise<Shortcut> {
    const shortcut: Shortcut = {
      id: `shortcut_${Date.now()}`,
      phrase,
      action,
      parameters,
      enabled: true,
      createdAt: Date.now(),
    };

    const shortcuts = await this.getUserShortcuts();
    shortcuts.push(shortcut);
    await AsyncStorage.setItem(this.SHORTCUTS_KEY, JSON.stringify(shortcuts));

    // Donate to Siri (native implementation)
    await this.donateToSiri(shortcut);

    return shortcut;
  }

  /**
   * Get user's custom shortcuts
   */
  static async getUserShortcuts(): Promise<Shortcut[]> {
    try {
      const data = await AsyncStorage.getItem(this.SHORTCUTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  /**
   * Update shortcut
   */
  static async updateShortcut(id: string, updates: Partial<Shortcut>): Promise<void> {
    const shortcuts = await this.getUserShortcuts();
    const index = shortcuts.findIndex((s) => s.id === id);

    if (index !== -1) {
      shortcuts[index] = { ...shortcuts[index], ...updates };
      await AsyncStorage.setItem(this.SHORTCUTS_KEY, JSON.stringify(shortcuts));

      if (updates.enabled !== false) {
        await this.donateToSiri(shortcuts[index]);
      }
    }
  }

  /**
   * Delete shortcut
   */
  static async deleteShortcut(id: string): Promise<void> {
    const shortcuts = await this.getUserShortcuts();
    const filtered = shortcuts.filter((s) => s.id !== id);
    await AsyncStorage.setItem(this.SHORTCUTS_KEY, JSON.stringify(filtered));
  }

  /**
   * Enable/disable shortcuts feature
   */
  static async setShortcutsEnabled(enabled: boolean): Promise<void> {
    await AsyncStorage.setItem(this.SHORTCUTS_ENABLED_KEY, enabled.toString());
  }

  static async areShortcutsEnabled(): Promise<boolean> {
    const value = await AsyncStorage.getItem(this.SHORTCUTS_ENABLED_KEY);
    return value !== 'false'; // Enabled by default
  }

  /**
   * Handle incoming shortcut action
   */
  static async handleShortcutAction(
    action: ShortcutAction,
    parameters?: ShortcutParameters
  ): Promise<{ screen: string; params?: any } | null> {
    const enabled = await this.areShortcutsEnabled();
    if (!enabled) return null;

    switch (action) {
      case 'start-focus':
        return {
          screen: 'Focus',
          params: {
            autoStart: true,
            duration: parameters?.duration || 25,
            category: parameters?.category,
            silent: parameters?.silent || false,
            sound: parameters?.sound,
          },
        };

      case 'start-break':
        return {
          screen: 'Focus',
          params: {
            autoStart: true,
            duration: parameters?.duration || 5,
            isBreak: true,
          },
        };

      case 'view-stats':
        return { screen: 'Stats' };

      case 'log-mood':
        return { screen: 'Wellness', params: { openMoodLogger: true } };

      case 'quick-meditation':
        return {
          screen: 'Wellness',
          params: {
            startMeditation: true,
            duration: parameters?.duration || 5,
          },
        };

      case 'view-weekly':
        return { screen: 'Analytics' };

      case 'schedule-focus':
        return { screen: 'Calendar', params: { autoSuggest: true } };

      default:
        return null;
    }
  }

  /**
   * Parse deep link from Siri/Shortcuts
   */
  static parseShortcutURL(url: string): {
    action: ShortcutAction;
    parameters?: ShortcutParameters;
  } | null {
    try {
      // Expected format: flow://shortcut?action=start-focus&duration=25
      const parsed = Linking.parse(url);

      if (parsed.hostname !== 'shortcut' || !parsed.queryParams?.action) {
        return null;
      }

      const action = parsed.queryParams.action as ShortcutAction;
      const parameters: ShortcutParameters = {};

      if (parsed.queryParams.duration) {
        parameters.duration = parseInt(parsed.queryParams.duration as string, 10);
      }
      if (parsed.queryParams.category) {
        parameters.category = parsed.queryParams.category as string;
      }
      if (parsed.queryParams.silent) {
        parameters.silent = parsed.queryParams.silent === 'true';
      }
      if (parsed.queryParams.sound) {
        parameters.sound = parsed.queryParams.sound as string;
      }

      return { action, parameters };
    } catch (error) {
      console.error('Parse shortcut URL error:', error);
      return null;
    }
  }

  /**
   * Donate interaction to Siri (native implementation)
   * This allows Siri to learn user patterns and suggest shortcuts
   */
  private static async donateToSiri(shortcut: Shortcut): Promise<void> {
    // iOS Native Implementation Required:
    // import Intents
    //
    // let intent = StartFocusIntent()
    // intent.duration = NSNumber(value: shortcut.parameters?.duration ?? 25)
    // intent.category = shortcut.parameters?.category
    //
    // let interaction = INInteraction(intent: intent, response: nil)
    // interaction.donate { error in
    //   if let error = error {
    //     print("Failed to donate: \(error)")
    //   }
    // }

    console.log('Donating to Siri:', shortcut.phrase);

    // TODO: Implement native bridge to donate to Siri
    // For now, this is a placeholder
  }

  /**
   * Get shortcut URL for manual sharing
   */
  static getShortcutURL(action: ShortcutAction, parameters?: ShortcutParameters): string {
    const baseURL = Linking.createURL('shortcut');
    const params = new URLSearchParams({ action });

    if (parameters?.duration) {
      params.append('duration', parameters.duration.toString());
    }
    if (parameters?.category) {
      params.append('category', parameters.category);
    }
    if (parameters?.silent !== undefined) {
      params.append('silent', parameters.silent.toString());
    }
    if (parameters?.sound) {
      params.append('sound', parameters.sound);
    }

    return `${baseURL}?${params.toString()}`;
  }

  /**
   * Get shortcuts app URL for user to customize
   * (iOS only - opens Shortcuts app)
   */
  static getShortcutsAppURL(): string {
    return 'shortcuts://';
  }

  /**
   * Check if shortcuts are supported on this device
   */
  static async isShortcutsSupported(): Promise<boolean> {
    // Shortcuts are iOS-only feature
    // Check if we can open the Shortcuts app
    try {
      const canOpen = await Linking.canOpenURL('shortcuts://');
      return canOpen;
    } catch {
      return false;
    }
  }

  /**
   * Suggest shortcut based on user behavior
   */
  static async suggestShortcutFromBehavior(
    action: ShortcutAction,
    parameters?: ShortcutParameters
  ): Promise<void> {
    // Track frequent actions and suggest shortcuts
    const key = `behavior_${action}`;
    const countStr = await AsyncStorage.getItem(key);
    const count = countStr ? parseInt(countStr, 10) : 0;

    await AsyncStorage.setItem(key, (count + 1).toString());

    // After 3 uses, suggest creating a shortcut
    if (count === 2) {
      // This would trigger a UI prompt in the app
      console.log('Suggest shortcut for:', action, parameters);
    }
  }

  /**
   * Clear all shortcuts
   */
  static async clearShortcuts(): Promise<void> {
    await AsyncStorage.removeItem(this.SHORTCUTS_KEY);
  }
}

// Export action types for use in app
export const SHORTCUT_ACTIONS = {
  START_FOCUS: 'start-focus',
  START_BREAK: 'start-break',
  VIEW_STATS: 'view-stats',
  LOG_MOOD: 'log-mood',
  QUICK_MEDITATION: 'quick-meditation',
  VIEW_WEEKLY: 'view-weekly',
  SCHEDULE_FOCUS: 'schedule-focus',
} as const;

// Intent types for Siri (used in native implementation)
export const INTENT_TYPES = {
  START_FOCUS_INTENT: 'StartFocusIntent',
  START_BREAK_INTENT: 'StartBreakIntent',
  VIEW_STATS_INTENT: 'ViewStatsIntent',
  LOG_MOOD_INTENT: 'LogMoodIntent',
  START_MEDITATION_INTENT: 'StartMeditationIntent',
} as const;
