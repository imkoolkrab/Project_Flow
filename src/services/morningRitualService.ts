/**
 * MorningRitualService — Daily intention tracking (implementation intentions).
 *
 * Prompted on first open before noon if no intention set.
 * Tracks follow-through rate over time.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface MorningIntention {
  id: string;
  date: string; // date string
  intention: string;
  targetMinutes: number;
  completedAt?: number;
  createdAt: number;
}

interface RitualState {
  intentions: MorningIntention[];
  ritualStreak: number;
  lastRitualDate: string;
  followThroughRate: number;
}

const STORAGE_KEY = 'morning_intentions';

export class MorningRitualService {
  private static state: RitualState | null = null;

  private static async load(): Promise<RitualState> {
    if (this.state) return this.state;
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) this.state = JSON.parse(raw);
    } catch (e) {}

    if (!this.state) {
      this.state = { intentions: [], ritualStreak: 0, lastRitualDate: '', followThroughRate: 0 };
    }
    return this.state;
  }

  private static async save(): Promise<void> {
    if (this.state) await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
  }

  static async shouldShowPrompt(): Promise<boolean> {
    const hour = new Date().getHours();
    if (hour >= 12) return false;

    const state = await this.load();
    const today = new Date().toDateString();
    return !state.intentions.find(i => i.date === today);
  }

  static async setIntention(text: string, targetMinutes: number = 25): Promise<MorningIntention> {
    const state = await this.load();
    const today = new Date().toDateString();

    const intention: MorningIntention = {
      id: `intention_${Date.now()}`,
      date: today,
      intention: text,
      targetMinutes,
      createdAt: Date.now(),
    };

    state.intentions.push(intention);

    // Update ritual streak
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();
    if (state.lastRitualDate === yesterday) {
      state.ritualStreak++;
    } else if (state.lastRitualDate !== today) {
      state.ritualStreak = 1;
    }
    state.lastRitualDate = today;

    // Keep last 90 days
    if (state.intentions.length > 90) state.intentions.splice(0, state.intentions.length - 90);

    await this.save();
    return intention;
  }

  static async completeIntention(): Promise<boolean> {
    const state = await this.load();
    const today = new Date().toDateString();
    const intention = state.intentions.find(i => i.date === today && !i.completedAt);
    if (!intention) return false;

    intention.completedAt = Date.now();

    // Update follow-through rate
    const recent = state.intentions.slice(-30);
    const completed = recent.filter(i => i.completedAt).length;
    state.followThroughRate = recent.length > 0 ? completed / recent.length : 0;

    await this.save();
    return true;
  }

  static async getTodayIntention(): Promise<MorningIntention | null> {
    const state = await this.load();
    const today = new Date().toDateString();
    return state.intentions.find(i => i.date === today) || null;
  }

  static async getRitualStreak(): Promise<number> {
    const state = await this.load();
    return state.ritualStreak;
  }
}
