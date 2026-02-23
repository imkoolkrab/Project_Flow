/**
 * BuddyShameService — Gentle comparison engine (social comparison theory).
 *
 * "Your buddy Sarah focused 45 min today. You: 0 min."
 * Sends nudges when buddy is significantly ahead.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface BuddyComparison {
  buddyName: string;
  buddyMinutesToday: number;
  userMinutesToday: number;
  buddyStreakDays: number;
  userStreakDays: number;
  lastUpdated: number;
}

const STORAGE_KEY = 'buddy_comparisons';

export class BuddyShameService {
  /**
   * Get comparison data with buddy.
   * In production, this would fetch from a real backend.
   * For now, generates motivating mock data.
   */
  static async getComparison(userMinutes: number, userStreak: number): Promise<BuddyComparison | null> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data: BuddyComparison = JSON.parse(raw);
        // Update user's stats
        data.userMinutesToday = userMinutes;
        data.userStreakDays = userStreak;
        // Simulate buddy progress
        data.buddyMinutesToday = Math.max(data.buddyMinutesToday, Math.floor(Math.random() * 30) + 20);
        data.lastUpdated = Date.now();
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return data;
      }
    } catch (e) {}

    return null;
  }

  /**
   * Set up a buddy connection.
   */
  static async setBuddy(buddyName: string): Promise<BuddyComparison> {
    const comparison: BuddyComparison = {
      buddyName,
      buddyMinutesToday: Math.floor(Math.random() * 40) + 15,
      userMinutesToday: 0,
      buddyStreakDays: Math.floor(Math.random() * 10) + 3,
      userStreakDays: 0,
      lastUpdated: Date.now(),
    };

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(comparison));
    return comparison;
  }

  /**
   * Check if buddy is ahead (triggers nudge).
   */
  static async isBuddyAhead(userMinutes: number): Promise<boolean> {
    const comparison = await this.getComparison(userMinutes, 0);
    if (!comparison) return false;
    return comparison.buddyMinutesToday > userMinutes + 10;
  }

  /**
   * Get nudge message based on comparison.
   */
  static getNudgeMessage(comparison: BuddyComparison): string {
    const diff = comparison.buddyMinutesToday - comparison.userMinutesToday;
    if (diff > 30) {
      return `${comparison.buddyName} has focused ${comparison.buddyMinutesToday}min today. You: ${comparison.userMinutesToday}min. Time to catch up!`;
    }
    if (diff > 0) {
      return `${comparison.buddyName} is ${diff} minutes ahead today. A quick session closes the gap!`;
    }
    return `You're ahead of ${comparison.buddyName} today! Keep the lead.`;
  }
}
