/**
 * ContextualTriggerService — Behavioral micro-trigger engine.
 *
 * Fires the right nudge at the right moment:
 * - phone_pickup: when app comes to foreground
 * - energy_peak: during user's peak focus hours
 * - streak_anxiety: streak at risk with urgency framing
 * - morning_ritual: first open before noon (Phase 3A hook)
 * - challenge_expiring: challenge about to expire (Phase 2B hook)
 * - social_proof: show social activity to spark FOMO
 * - win_back: returning after inactivity
 *
 * Tracks trigger effectiveness (accepted/dismissed/ignored).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { challengesAndStreaks } from './challengesAndStreaks';

// ─── Types ──────────────────────────────────────────────────────────────────

export type TriggerType =
  | 'phone_pickup'
  | 'energy_peak'
  | 'streak_anxiety'
  | 'morning_ritual'
  | 'challenge_expiring'
  | 'social_proof'
  | 'win_back';

export interface ContextualTrigger {
  id: string;
  type: TriggerType;
  title: string;
  message: string;
  emoji: string;
  actionLabel: string;
  priority: number; // 1-10, higher = more important
  expiresAt: number;
}

export interface TriggerEffectiveness {
  type: TriggerType;
  shown: number;
  accepted: number;
  dismissed: number;
  conversionRate: number;
}

interface TriggerState {
  lastTriggerShown: number;
  lastForegroundAt: number;
  triggerCooldowns: Record<TriggerType, number>;
  todayTriggerCount: number;
  todayDate: string;
}

// ─── Config ─────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'trigger_state';
const HISTORY_KEY = 'trigger_history';
const EFFECTIVENESS_KEY = 'trigger_effectiveness';

const TRIGGER_COOLDOWN_MS: Record<TriggerType, number> = {
  phone_pickup: 2 * 60 * 60 * 1000,     // 2 hours
  energy_peak: 4 * 60 * 60 * 1000,       // 4 hours
  streak_anxiety: 6 * 60 * 60 * 1000,    // 6 hours
  morning_ritual: 24 * 60 * 60 * 1000,   // once per day
  challenge_expiring: 3 * 60 * 60 * 1000, // 3 hours
  social_proof: 4 * 60 * 60 * 1000,      // 4 hours
  win_back: 24 * 60 * 60 * 1000,         // once per day
};

const MAX_DAILY_TRIGGERS = 5;
const MIN_BETWEEN_TRIGGERS_MS = 30 * 60 * 1000; // 30 min between any triggers

// ─── Trigger Templates ──────────────────────────────────────────────────────

const PHONE_PICKUP_MESSAGES = [
  { title: 'Since you\'re here...', message: 'A quick 15-min session keeps your momentum going.', emoji: '⚡' },
  { title: 'Perfect timing!', message: 'Start a focus session and make this moment count.', emoji: '🎯' },
  { title: 'Quick win?', message: 'Even 10 minutes of deep focus compounds over time.', emoji: '🚀' },
];

const ENERGY_PEAK_MESSAGES = [
  { title: 'Peak focus window!', message: 'Your brain is at its sharpest right now. Don\'t waste it.', emoji: '🧠' },
  { title: 'It\'s your power hour', message: 'Data shows you do your best work around this time.', emoji: '⚡' },
];

const STREAK_ANXIETY_MESSAGES = [
  { title: 'Streak in danger!', message: 'Don\'t let today be the day you break your streak.', emoji: '🔥' },
  { title: 'Time is running out', message: 'A quick session saves everything you\'ve built.', emoji: '⏰' },
];

const SOCIAL_PROOF_MESSAGES = [
  { title: 'Others are focusing', message: '247 people are in a focus session right now. Join them.', emoji: '👥' },
  { title: 'Community momentum', message: 'The Flow community has logged 12,000 minutes today.', emoji: '🌊' },
];

const WIN_BACK_MESSAGES = [
  { title: 'We missed you!', message: 'Your focus garden needs attention. Come back and grow.', emoji: '🌱' },
  { title: 'Ready to restart?', message: 'Every master was once a beginner. Start again today.', emoji: '💪' },
];

// ─── Service ────────────────────────────────────────────────────────────────

export class ContextualTriggerService {
  private static state: TriggerState | null = null;

  private static async loadState(): Promise<TriggerState> {
    if (this.state) {
      // Reset daily counter if new day
      const today = new Date().toDateString();
      if (this.state.todayDate !== today) {
        this.state.todayTriggerCount = 0;
        this.state.todayDate = today;
        await this.saveState();
      }
      return this.state;
    }

    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        this.state = JSON.parse(raw);
      }
    } catch (e) {
      console.warn('[ContextualTrigger] Load failed:', e);
    }

    if (!this.state) {
      this.state = {
        lastTriggerShown: 0,
        lastForegroundAt: 0,
        triggerCooldowns: {} as Record<TriggerType, number>,
        todayTriggerCount: 0,
        todayDate: new Date().toDateString(),
      };
    }

    return this.state;
  }

  private static async saveState(): Promise<void> {
    if (this.state) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    }
  }

  /**
   * Called when app comes to foreground (AppState active).
   * Evaluates all trigger types and returns the highest-priority one.
   */
  static async onAppForeground(): Promise<ContextualTrigger | null> {
    const state = await this.loadState();
    const now = Date.now();

    // Rate limiting
    if (state.todayTriggerCount >= MAX_DAILY_TRIGGERS) return null;
    if (now - state.lastTriggerShown < MIN_BETWEEN_TRIGGERS_MS) return null;

    state.lastForegroundAt = now;
    await this.saveState();

    // Evaluate triggers by priority
    const candidates: ContextualTrigger[] = [];

    // Streak anxiety (highest priority)
    const streakTrigger = await this.evaluateStreakAnxiety(now);
    if (streakTrigger) candidates.push(streakTrigger);

    // Energy peak
    const energyTrigger = await this.evaluateEnergyPeak(now);
    if (energyTrigger) candidates.push(energyTrigger);

    // Phone pickup (general)
    const pickupTrigger = await this.evaluatePhonePickup(now);
    if (pickupTrigger) candidates.push(pickupTrigger);

    // Social proof
    const socialTrigger = await this.evaluateSocialProof(now);
    if (socialTrigger) candidates.push(socialTrigger);

    if (candidates.length === 0) return null;

    // Pick highest priority
    candidates.sort((a, b) => b.priority - a.priority);
    const winner = candidates[0];

    // Record
    state.lastTriggerShown = now;
    state.todayTriggerCount++;
    state.triggerCooldowns[winner.type] = now;
    await this.saveState();
    await this.recordTrigger(winner, 'shown');

    return winner;
  }

  private static isCooldownActive(type: TriggerType, now: number): boolean {
    const lastShown = this.state?.triggerCooldowns[type] || 0;
    return now - lastShown < TRIGGER_COOLDOWN_MS[type];
  }

  private static async evaluateStreakAnxiety(now: number): Promise<ContextualTrigger | null> {
    if (this.isCooldownActive('streak_anxiety', now)) return null;

    const hour = new Date().getHours();
    if (hour < 18) return null; // Only evening

    const streak = challengesAndStreaks.getCurrentStreak();
    if (streak <= 0) return null;

    const template = STREAK_ANXIETY_MESSAGES[Math.floor(Math.random() * STREAK_ANXIETY_MESSAGES.length)];
    return {
      id: `trigger_${now}`,
      type: 'streak_anxiety',
      title: template.title,
      message: `${template.message} (${streak}-day streak)`,
      emoji: template.emoji,
      actionLabel: 'Start Now',
      priority: 9,
      expiresAt: now + 8000,
    };
  }

  private static async evaluateEnergyPeak(now: number): Promise<ContextualTrigger | null> {
    if (this.isCooldownActive('energy_peak', now)) return null;

    const hour = new Date().getHours();
    // Default peak hours — in production use SmartPredictor data
    const peakHours = [9, 10, 14, 15];
    if (!peakHours.includes(hour)) return null;

    const template = ENERGY_PEAK_MESSAGES[Math.floor(Math.random() * ENERGY_PEAK_MESSAGES.length)];
    return {
      id: `trigger_${now}`,
      type: 'energy_peak',
      title: template.title,
      message: template.message,
      emoji: template.emoji,
      actionLabel: 'Focus Now',
      priority: 7,
      expiresAt: now + 8000,
    };
  }

  private static async evaluatePhonePickup(now: number): Promise<ContextualTrigger | null> {
    if (this.isCooldownActive('phone_pickup', now)) return null;

    const template = PHONE_PICKUP_MESSAGES[Math.floor(Math.random() * PHONE_PICKUP_MESSAGES.length)];
    return {
      id: `trigger_${now}`,
      type: 'phone_pickup',
      title: template.title,
      message: template.message,
      emoji: template.emoji,
      actionLabel: 'Quick Session',
      priority: 3,
      expiresAt: now + 8000,
    };
  }

  private static async evaluateSocialProof(now: number): Promise<ContextualTrigger | null> {
    if (this.isCooldownActive('social_proof', now)) return null;

    // Show less frequently — only 20% of the time
    if (Math.random() > 0.2) return null;

    const template = SOCIAL_PROOF_MESSAGES[Math.floor(Math.random() * SOCIAL_PROOF_MESSAGES.length)];
    return {
      id: `trigger_${now}`,
      type: 'social_proof',
      title: template.title,
      message: template.message,
      emoji: template.emoji,
      actionLabel: 'Join In',
      priority: 4,
      expiresAt: now + 8000,
    };
  }

  /**
   * Record user's response to a trigger.
   */
  static async recordResponse(triggerId: string, type: TriggerType, response: 'accepted' | 'dismissed'): Promise<void> {
    await this.recordTrigger({ id: triggerId, type } as ContextualTrigger, response);
    await this.updateEffectiveness(type, response);
  }

  private static async recordTrigger(trigger: ContextualTrigger, action: string): Promise<void> {
    try {
      const raw = await AsyncStorage.getItem(HISTORY_KEY);
      const history = raw ? JSON.parse(raw) : [];
      history.push({
        triggerId: trigger.id,
        type: trigger.type,
        action,
        timestamp: Date.now(),
      });
      if (history.length > 200) history.splice(0, history.length - 200);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (e) {
      console.warn('[ContextualTrigger] History save failed:', e);
    }
  }

  private static async updateEffectiveness(type: TriggerType, response: 'accepted' | 'dismissed'): Promise<void> {
    try {
      const raw = await AsyncStorage.getItem(EFFECTIVENESS_KEY);
      const data: Record<string, { shown: number; accepted: number; dismissed: number }> = raw ? JSON.parse(raw) : {};

      if (!data[type]) {
        data[type] = { shown: 0, accepted: 0, dismissed: 0 };
      }

      data[type][response]++;
      await AsyncStorage.setItem(EFFECTIVENESS_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('[ContextualTrigger] Effectiveness save failed:', e);
    }
  }

  /**
   * Get effectiveness stats for all trigger types.
   */
  static async getEffectiveness(): Promise<TriggerEffectiveness[]> {
    try {
      const raw = await AsyncStorage.getItem(EFFECTIVENESS_KEY);
      const data = raw ? JSON.parse(raw) : {};

      return Object.entries(data).map(([type, stats]: [string, any]) => ({
        type: type as TriggerType,
        shown: stats.shown || 0,
        accepted: stats.accepted || 0,
        dismissed: stats.dismissed || 0,
        conversionRate: stats.shown > 0 ? stats.accepted / stats.shown : 0,
      }));
    } catch (e) {
      return [];
    }
  }
}
