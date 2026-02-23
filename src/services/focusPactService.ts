/**
 * FocusPactService — Coin-staked commitment contracts (commitment devices).
 *
 * Solo pacts: user commits coins, gets 2x on success, loses on failure.
 * Types: daily, weekly, challenge.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { RealWorldImpactService } from './realWorldImpactService';

// ─── Types ──────────────────────────────────────────────────────────────────

export type PactType = 'daily' | 'weekly' | 'challenge';
export type PactStatus = 'active' | 'succeeded' | 'failed' | 'cancelled';

export interface FocusPact {
  id: string;
  type: PactType;
  status: PactStatus;
  goal: string; // e.g. "Focus for 30 minutes"
  targetMinutes: number;
  progressMinutes: number;
  stakeAmount: number;
  potentialReturn: number; // 2x stake
  createdAt: number;
  expiresAt: number;
  resolvedAt?: number;
}

// ─── Config ─────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'active_pacts';
const HISTORY_KEY = 'pact_history';

export const PACT_CONFIG: Record<PactType, {
  label: string;
  emoji: string;
  minStake: number;
  durationHours: number;
  description: string;
}> = {
  daily: {
    label: 'Daily Pact',
    emoji: '📅',
    minStake: 20,
    durationHours: 24,
    description: 'Complete today\'s focus goal',
  },
  weekly: {
    label: 'Weekly Pact',
    emoji: '📆',
    minStake: 50,
    durationHours: 168,
    description: 'Maintain focus habits all week',
  },
  challenge: {
    label: 'Challenge Pact',
    emoji: '🏆',
    minStake: 100,
    durationHours: 72,
    description: 'Hit an ambitious focus target',
  },
};

// ─── Service ────────────────────────────────────────────────────────────────

export class FocusPactService {
  private static pacts: FocusPact[] = [];
  private static loaded = false;

  private static async load(): Promise<void> {
    if (this.loaded) return;

    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) this.pacts = JSON.parse(raw);
    } catch (e) {
      console.warn('[FocusPact] Load failed:', e);
    }

    this.loaded = true;

    // Auto-resolve expired pacts
    await this.resolveExpiredPacts();
  }

  private static async save(): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.pacts));
  }

  /**
   * Create a new pact.
   */
  static async createPact(
    type: PactType,
    targetMinutes: number,
    stakeAmount: number,
    goal?: string,
  ): Promise<{ success: boolean; pact?: FocusPact; error?: string }> {
    await this.load();

    const config = PACT_CONFIG[type];
    if (stakeAmount < config.minStake) {
      return { success: false, error: `Minimum stake is ${config.minStake} coins` };
    }

    // Check active pacts limit
    const active = this.pacts.filter(p => p.status === 'active');
    if (active.length >= 3) {
      return { success: false, error: 'Maximum 3 active pacts' };
    }

    // Check coin balance
    const coins = await RealWorldImpactService.getCoins();
    if (coins < stakeAmount) {
      return { success: false, error: `Not enough coins. Need ${stakeAmount}, have ${coins}` };
    }

    // Escrow coins
    await RealWorldImpactService.addCoins(-stakeAmount);

    const pact: FocusPact = {
      id: `pact_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      status: 'active',
      goal: goal || `Focus for ${targetMinutes} minutes`,
      targetMinutes,
      progressMinutes: 0,
      stakeAmount,
      potentialReturn: stakeAmount * 2,
      createdAt: Date.now(),
      expiresAt: Date.now() + config.durationHours * 60 * 60 * 1000,
    };

    this.pacts.push(pact);
    await this.save();

    return { success: true, pact };
  }

  /**
   * Add progress to active pacts (called after session).
   */
  static async addProgress(minutes: number): Promise<FocusPact[]> {
    await this.load();

    const completed: FocusPact[] = [];

    for (const pact of this.pacts) {
      if (pact.status !== 'active') continue;

      pact.progressMinutes += minutes;

      if (pact.progressMinutes >= pact.targetMinutes) {
        pact.status = 'succeeded';
        pact.resolvedAt = Date.now();
        // Return 2x stake
        await RealWorldImpactService.addCoins(pact.potentialReturn);
        completed.push(pact);
      }
    }

    await this.save();
    if (completed.length > 0) {
      await this.addToHistory(completed);
    }

    return completed;
  }

  /**
   * Get active pacts.
   */
  static async getActivePacts(): Promise<FocusPact[]> {
    await this.load();
    return this.pacts.filter(p => p.status === 'active');
  }

  /**
   * Resolve expired pacts as failed.
   */
  private static async resolveExpiredPacts(): Promise<void> {
    let changed = false;

    for (const pact of this.pacts) {
      if (pact.status === 'active' && pact.expiresAt < Date.now()) {
        pact.status = 'failed';
        pact.resolvedAt = Date.now();
        // Coins lost (already deducted at creation)
        changed = true;
      }
    }

    if (changed) {
      await this.save();
    }
  }

  private static async addToHistory(pacts: FocusPact[]): Promise<void> {
    try {
      const raw = await AsyncStorage.getItem(HISTORY_KEY);
      const history = raw ? JSON.parse(raw) : [];
      history.push(...pacts.map(p => ({ id: p.id, type: p.type, status: p.status, stakeAmount: p.stakeAmount, resolvedAt: p.resolvedAt })));
      if (history.length > 100) history.splice(0, history.length - 100);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (e) {
      console.warn('[FocusPact] History save failed:', e);
    }
  }
}
