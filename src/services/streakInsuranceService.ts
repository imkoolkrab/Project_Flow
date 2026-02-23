/**
 * StreakInsuranceService — Loss-aversion driven streak protection.
 *
 * Tiers:
 *  - Basic:    50 coins, protects 1 missed day
 *  - Premium:  120 coins, protects 3 missed days
 *  - Platinum: 250 coins, protects 7 missed days
 *
 * Premium+ subscribers get basic insurance free.
 * Loss-framing messages escalate urgency as streak grows.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { RealWorldImpactService } from './realWorldImpactService';
import { SubscriptionTier, featureGating } from './featureGating';

// ─── Types ──────────────────────────────────────────────────────────────────

export type InsuranceTier = 'basic' | 'premium' | 'platinum';

export interface InsurancePolicy {
  id: string;
  tier: InsuranceTier;
  purchasedAt: number;
  expiresAt: number;
  daysProtected: number;
  daysUsed: number;
  active: boolean;
  coinsCost: number;
}

export interface InsuranceState {
  currentPolicy: InsurancePolicy | null;
  totalPoliciesPurchased: number;
  totalDaysSaved: number;
  lastPromptDismissed: number; // timestamp
}

// ─── Config ─────────────────────────────────────────────────────────────────

export const INSURANCE_TIERS: Record<InsuranceTier, {
  label: string;
  emoji: string;
  cost: number;
  days: number;
  color: string;
  description: string;
}> = {
  basic: {
    label: 'Basic Shield',
    emoji: '🛡️',
    cost: 50,
    days: 1,
    color: '#007AFF',
    description: 'Protects 1 missed day',
  },
  premium: {
    label: 'Premium Shield',
    emoji: '🔰',
    cost: 120,
    days: 3,
    color: '#AF52DE',
    description: 'Protects up to 3 missed days',
  },
  platinum: {
    label: 'Platinum Shield',
    emoji: '💎',
    cost: 250,
    days: 7,
    color: '#D4A017',
    description: 'Protects up to 7 missed days',
  },
};

const STORAGE_KEY = 'streak_insurance_state';
const HISTORY_KEY = 'streak_insurance_history';

// ─── Loss-Framing Messages ─────────────────────────────────────────────────

export function getLossFrameMessage(streakDays: number): string {
  const xpAtRisk = streakDays * 50; // approximate XP value
  if (streakDays >= 100) {
    return `Your legendary ${streakDays}-day streak represents ${xpAtRisk.toLocaleString()} XP. One missed day destroys months of dedication.`;
  }
  if (streakDays >= 30) {
    return `Your ${streakDays}-day streak is worth ${xpAtRisk.toLocaleString()} XP. Don't let a single bad day wipe it all out.`;
  }
  if (streakDays >= 14) {
    return `You've built a ${streakDays}-day streak. That's ${xpAtRisk} XP at risk. Protect your momentum.`;
  }
  if (streakDays >= 7) {
    return `Your ${streakDays}-day streak shows real commitment. One slip and it resets to zero.`;
  }
  return `Your ${streakDays}-day streak is growing. Protect it before it's too late.`;
}

// ─── Service ────────────────────────────────────────────────────────────────

export class StreakInsuranceService {
  private static state: InsuranceState | null = null;

  static async loadState(): Promise<InsuranceState> {
    if (this.state) return this.state;

    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        this.state = JSON.parse(raw);
      }
    } catch (e) {
      console.warn('[StreakInsurance] Load failed:', e);
    }

    if (!this.state) {
      this.state = {
        currentPolicy: null,
        totalPoliciesPurchased: 0,
        totalDaysSaved: 0,
        lastPromptDismissed: 0,
      };
    }

    // Check for expired policy
    if (this.state.currentPolicy && this.state.currentPolicy.expiresAt < Date.now()) {
      this.state.currentPolicy.active = false;
      this.state.currentPolicy = null;
      await this.saveState();
    }

    return this.state;
  }

  private static async saveState(): Promise<void> {
    if (this.state) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    }
  }

  /**
   * Purchase an insurance policy.
   * Premium+ subscribers get basic insurance free.
   */
  static async purchaseInsurance(tier: InsuranceTier): Promise<{
    success: boolean;
    error?: string;
    policy?: InsurancePolicy;
  }> {
    await this.loadState();
    const config = INSURANCE_TIERS[tier];

    // Check if already insured
    if (this.state!.currentPolicy?.active) {
      return { success: false, error: 'You already have active insurance.' };
    }

    // Premium+ subscribers get basic free
    const userTier = featureGating.getCurrentTier();
    const isFreeBasic = tier === 'basic' && userTier === SubscriptionTier.PREMIUM_PLUS;
    const cost = isFreeBasic ? 0 : config.cost;

    // Check coin balance
    if (cost > 0) {
      const coins = await RealWorldImpactService.getCoins();
      if (coins < cost) {
        return { success: false, error: `Not enough coins. Need ${cost}, have ${coins}.` };
      }

      // Deduct coins
      await RealWorldImpactService.addCoins(-cost);
    }

    // Create policy
    const policy: InsurancePolicy = {
      id: `ins_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      tier,
      purchasedAt: Date.now(),
      expiresAt: Date.now() + config.days * 24 * 60 * 60 * 1000 + 7 * 24 * 60 * 60 * 1000, // coverage period + 7 day buffer
      daysProtected: config.days,
      daysUsed: 0,
      active: true,
      coinsCost: cost,
    };

    this.state!.currentPolicy = policy;
    this.state!.totalPoliciesPurchased++;

    await this.saveState();
    await this.addToHistory(policy, 'purchased');

    return { success: true, policy };
  }

  /**
   * Called by challengesAndStreaks before breaking a streak.
   * Returns true if insurance absorbed the missed day.
   */
  static async checkAndUseInsurance(): Promise<{
    protected: boolean;
    daysRemaining: number;
    policy?: InsurancePolicy;
  }> {
    await this.loadState();

    const policy = this.state!.currentPolicy;
    if (!policy || !policy.active) {
      return { protected: false, daysRemaining: 0 };
    }

    if (policy.daysUsed >= policy.daysProtected) {
      // Insurance exhausted
      policy.active = false;
      this.state!.currentPolicy = null;
      await this.saveState();
      return { protected: false, daysRemaining: 0 };
    }

    // Use one day of insurance
    policy.daysUsed++;
    this.state!.totalDaysSaved++;
    const daysRemaining = policy.daysProtected - policy.daysUsed;

    if (daysRemaining <= 0) {
      policy.active = false;
      this.state!.currentPolicy = null;
    }

    await this.saveState();
    await this.addToHistory(policy, 'used');

    return { protected: true, daysRemaining, policy };
  }

  /**
   * Check if user currently has active insurance.
   */
  static async isInsured(): Promise<boolean> {
    await this.loadState();
    return this.state!.currentPolicy?.active === true;
  }

  /**
   * Get current insurance state.
   */
  static async getInsuranceState(): Promise<InsuranceState> {
    return this.loadState();
  }

  /**
   * Should we show the insurance prompt?
   * Show when streak > 3, not insured, and haven't dismissed in 12 hours.
   */
  static async shouldShowPrompt(currentStreak: number): Promise<boolean> {
    await this.loadState();

    if (currentStreak <= 3) return false;
    if (this.state!.currentPolicy?.active) return false;

    const hoursSinceDismiss = (Date.now() - this.state!.lastPromptDismissed) / (1000 * 60 * 60);
    return hoursSinceDismiss >= 12;
  }

  /**
   * Mark prompt as dismissed.
   */
  static async dismissPrompt(): Promise<void> {
    await this.loadState();
    this.state!.lastPromptDismissed = Date.now();
    await this.saveState();
  }

  private static async addToHistory(policy: InsurancePolicy, action: string): Promise<void> {
    try {
      const raw = await AsyncStorage.getItem(HISTORY_KEY);
      const history = raw ? JSON.parse(raw) : [];
      history.push({
        policyId: policy.id,
        tier: policy.tier,
        action,
        timestamp: Date.now(),
      });
      // Keep last 100 entries
      if (history.length > 100) history.splice(0, history.length - 100);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (e) {
      console.warn('[StreakInsurance] History save failed:', e);
    }
  }
}
