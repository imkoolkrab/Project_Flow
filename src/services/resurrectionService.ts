/**
 * ResurrectionService — Welcome-back bonus system for churned users.
 *
 * Inactivity tiers: 3/7/14/30 days with escalating bonuses.
 * Bonuses: XP, partial streak recovery, free chest, streak freeze.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ResurrectionBonus {
  xpBonus: number;
  freeChest: boolean;
  streakRecovery: number; // percentage of old streak to restore (0-25%)
  streakFreeze: boolean;
  message: string;
  emoji: string;
}

export interface ResurrectionState {
  lastActiveDate: string;
  resurrectionCount: number;
  lastResurrection: number;
}

const STORAGE_KEY = 'resurrection_state';

const RESURRECTION_TIERS: { minDays: number; bonus: ResurrectionBonus }[] = [
  {
    minDays: 30,
    bonus: {
      xpBonus: 1000,
      freeChest: true,
      streakRecovery: 25,
      streakFreeze: true,
      message: 'We saved your garden while you were away. Welcome home!',
      emoji: '🎉',
    },
  },
  {
    minDays: 14,
    bonus: {
      xpBonus: 500,
      freeChest: true,
      streakRecovery: 15,
      streakFreeze: true,
      message: 'Your focus journey misses you. Let\'s pick up where we left off!',
      emoji: '🌟',
    },
  },
  {
    minDays: 7,
    bonus: {
      xpBonus: 250,
      freeChest: false,
      streakRecovery: 10,
      streakFreeze: false,
      message: 'A week away? No worries. Every champion takes breaks.',
      emoji: '💪',
    },
  },
  {
    minDays: 3,
    bonus: {
      xpBonus: 100,
      freeChest: false,
      streakRecovery: 0,
      streakFreeze: false,
      message: 'Good to see you again! Ready for a quick session?',
      emoji: '👋',
    },
  },
];

export class ResurrectionService {
  private static state: ResurrectionState | null = null;

  private static async load(): Promise<ResurrectionState> {
    if (this.state) return this.state;
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) this.state = JSON.parse(raw);
    } catch (e) {}

    if (!this.state) {
      this.state = {
        lastActiveDate: new Date().toDateString(),
        resurrectionCount: 0,
        lastResurrection: 0,
      };
    }
    return this.state;
  }

  private static async save(): Promise<void> {
    if (this.state) await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
  }

  /**
   * Check if user qualifies for resurrection bonus.
   */
  static async checkForResurrection(): Promise<{ eligible: boolean; bonus?: ResurrectionBonus; daysAway?: number }> {
    const state = await this.load();
    const today = new Date().toDateString();

    if (state.lastActiveDate === today) {
      return { eligible: false };
    }

    const lastActive = new Date(state.lastActiveDate);
    const daysSince = Math.floor((Date.now() - lastActive.getTime()) / (24 * 60 * 60 * 1000));

    // Find matching tier
    for (const tier of RESURRECTION_TIERS) {
      if (daysSince >= tier.minDays) {
        return { eligible: true, bonus: tier.bonus, daysAway: daysSince };
      }
    }

    return { eligible: false };
  }

  /**
   * Claim resurrection bonus and mark as active.
   */
  static async claimResurrection(): Promise<ResurrectionBonus | null> {
    const { eligible, bonus } = await this.checkForResurrection();
    if (!eligible || !bonus) return null;

    const state = await this.load();
    state.lastActiveDate = new Date().toDateString();
    state.resurrectionCount++;
    state.lastResurrection = Date.now();
    await this.save();

    return bonus;
  }

  /**
   * Update last active date (called after each session).
   */
  static async markActive(): Promise<void> {
    const state = await this.load();
    state.lastActiveDate = new Date().toDateString();
    await this.save();
  }
}
