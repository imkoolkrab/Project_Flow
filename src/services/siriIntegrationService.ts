/**
 * SiriIntegrationService — TypeScript bridge for Siri & Apple Intelligence.
 *
 * Features:
 * - Donate user interactions to Siri for suggestions
 * - Index sessions/achievements for Spotlight search
 * - iOS Focus Mode API integration (suppress notifications during timer)
 * - Register App Shortcuts for Shortcuts gallery
 *
 * On non-iOS: all methods are no-ops.
 */

import { Platform, NativeModules } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Native modules (available after expo prebuild)
const SiriModule = NativeModules.FlowSiriIntegration ?? null;
const SpotlightModule = NativeModules.FlowSpotlight ?? null;

export interface SpotlightItem {
  uniqueIdentifier: string;
  title: string;
  contentDescription: string;
  keywords: string[];
  thumbnailName?: string;
  domainIdentifier: string;
}

export interface DonatedInteraction {
  action: 'start_focus' | 'complete_session' | 'view_stats' | 'start_break';
  params?: Record<string, string | number>;
}

class SiriIntegrationService {
  private isEnabled = false;

  async initialize(): Promise<void> {
    if (Platform.OS !== 'ios') return;

    try {
      const enabled = await AsyncStorage.getItem('siri_integration_enabled');
      this.isEnabled = enabled !== 'false'; // Enabled by default

      if (this.isEnabled) {
        await this.registerAppShortcuts();
      }

      console.log('Siri integration initialized:', this.isEnabled);
    } catch {
      this.isEnabled = false;
    }
  }

  /**
   * Enable or disable Siri integration.
   */
  async setEnabled(enabled: boolean): Promise<void> {
    this.isEnabled = enabled;
    await AsyncStorage.setItem('siri_integration_enabled', enabled.toString());

    if (enabled) {
      await this.registerAppShortcuts();
    }
  }

  getEnabled(): boolean {
    return this.isEnabled;
  }

  // --------------------------------------------------------------------------
  // Siri Interaction Donations
  // --------------------------------------------------------------------------

  /**
   * Donate a user interaction to Siri for future suggestions.
   * The more a user repeats an action, the more Siri will suggest it.
   */
  async donateInteraction(interaction: DonatedInteraction): Promise<void> {
    if (Platform.OS !== 'ios' || !this.isEnabled) return;

    try {
      if (SiriModule) {
        await SiriModule.donateInteraction({
          action: interaction.action,
          ...interaction.params,
        });
      }

      // Track locally for analytics
      const key = `siri_donation_${interaction.action}`;
      const count = await AsyncStorage.getItem(key);
      await AsyncStorage.setItem(key, ((count ? parseInt(count, 10) : 0) + 1).toString());
    } catch {
      // Silently fail
    }
  }

  // --------------------------------------------------------------------------
  // Spotlight Search Indexing
  // --------------------------------------------------------------------------

  /**
   * Index a completed session for Spotlight search.
   */
  async indexSessionForSpotlight(session: {
    id: string;
    mode: string;
    duration: number;
    completedAt: number;
  }): Promise<void> {
    if (Platform.OS !== 'ios' || !this.isEnabled) return;

    const item: SpotlightItem = {
      uniqueIdentifier: `session_${session.id}`,
      title: `${session.mode} Focus Session`,
      contentDescription: `${session.duration} minute focus session completed on ${new Date(session.completedAt).toLocaleDateString()}`,
      keywords: ['focus', 'session', session.mode, 'productivity', 'timer'],
      domainIdentifier: 'com.flowapp.focustimer.session',
    };

    await this.indexSpotlightItem(item);
  }

  /**
   * Index an achievement for Spotlight search.
   */
  async indexAchievementForSpotlight(achievement: {
    id: string;
    name: string;
    description: string;
  }): Promise<void> {
    if (Platform.OS !== 'ios' || !this.isEnabled) return;

    const item: SpotlightItem = {
      uniqueIdentifier: `achievement_${achievement.id}`,
      title: `Achievement: ${achievement.name}`,
      contentDescription: achievement.description,
      keywords: ['achievement', 'focus', 'productivity', achievement.name.toLowerCase()],
      domainIdentifier: 'com.flowapp.focustimer.achievement',
    };

    await this.indexSpotlightItem(item);
  }

  private async indexSpotlightItem(item: SpotlightItem): Promise<void> {
    try {
      if (SpotlightModule) {
        await SpotlightModule.indexItem(item);
      }

      // Track indexed items locally
      const indexed = await this.getIndexedItems();
      indexed.push({
        id: item.uniqueIdentifier,
        title: item.title,
        indexedAt: Date.now(),
      });
      // Keep last 200 items
      if (indexed.length > 200) indexed.splice(0, indexed.length - 200);
      await AsyncStorage.setItem('spotlight_indexed', JSON.stringify(indexed));
    } catch {
      // Silently fail
    }
  }

  private async getIndexedItems(): Promise<Array<{ id: string; title: string; indexedAt: number }>> {
    try {
      const raw = await AsyncStorage.getItem('spotlight_indexed');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  // --------------------------------------------------------------------------
  // iOS Focus Mode API
  // --------------------------------------------------------------------------

  /**
   * Activate iOS Focus Mode filter during focus sessions.
   * This suppresses notifications that aren't in the user's allow list.
   */
  async setFocusModeFilter(active: boolean): Promise<void> {
    if (Platform.OS !== 'ios' || !this.isEnabled) return;

    try {
      if (SiriModule) {
        await SiriModule.setFocusModeFilter(active);
      }

      // Track focus mode state
      await AsyncStorage.setItem('ios_focus_mode_active', active.toString());
    } catch {
      // Silently fail — user may not have Focus Mode configured
    }
  }

  // --------------------------------------------------------------------------
  // App Shortcuts Registration
  // --------------------------------------------------------------------------

  /**
   * Register App Shortcuts for the Shortcuts gallery (iOS 16+).
   */
  async registerAppShortcuts(): Promise<void> {
    if (Platform.OS !== 'ios') return;

    try {
      if (SiriModule) {
        await SiriModule.registerAppShortcuts([
          {
            action: 'start_focus',
            title: 'Start Focus Session',
            subtitle: 'Begin a timed focus session',
            icon: 'timer',
            phrases: [
              'Start focus on Flow',
              'Begin focusing with Flow',
              'Flow focus time',
            ],
          },
          {
            action: 'view_stats',
            title: 'View Focus Stats',
            subtitle: 'See your productivity statistics',
            icon: 'chart.bar',
            phrases: [
              'Show my focus stats',
              'How much have I focused today',
              'Flow productivity stats',
            ],
          },
        ]);
      }
    } catch {
      // Silently fail
    }
  }

  /**
   * Check if a Siri-initiated session request is pending.
   */
  async checkPendingSiriRequest(): Promise<{ duration: number } | null> {
    if (Platform.OS !== 'ios') return null;

    try {
      // Check if Siri triggered a session start
      if (SiriModule) {
        const request = await SiriModule.getPendingRequest();
        if (request && request.duration) {
          // Clear the pending request
          await SiriModule.clearPendingRequest();
          return { duration: request.duration };
        }
      }
      return null;
    } catch {
      return null;
    }
  }
}

// Singleton
export const siriIntegrationService = new SiriIntegrationService();
