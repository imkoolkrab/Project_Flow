/**
 * FocusIdentityService — Evolving identity labels (identity-based habits).
 *
 * Tiers: Novice → Apprentice → Journeyman → Expert → Master → Grandmaster
 * Archetypes derived from session patterns.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Types ──────────────────────────────────────────────────────────────────

export type IdentityTier = 'novice' | 'apprentice' | 'journeyman' | 'expert' | 'master' | 'grandmaster';
export type FocusArchetype = 'warrior' | 'scholar' | 'monk' | 'explorer' | 'guardian' | 'creator';

export interface FocusIdentity {
  tier: IdentityTier;
  archetype: FocusArchetype;
  totalSessions: number;
  title: string; // e.g. "Scholar Journeyman"
  modeTitle: string; // e.g. "Deep Work Specialist"
  timeTitle: string; // e.g. "Morning Champion"
  lastEvaluated: number;
}

export interface IdentityMilestone {
  tier: IdentityTier;
  title: string;
  emoji: string;
  unlockedAt: number;
}

// ─── Config ─────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'focus_identity';
const MILESTONES_KEY = 'identity_milestones';

export const TIER_CONFIG: Record<IdentityTier, {
  label: string;
  emoji: string;
  color: string;
  minSessions: number;
}> = {
  novice: { label: 'Novice', emoji: '🌱', color: '#8E8E93', minSessions: 0 },
  apprentice: { label: 'Apprentice', emoji: '⚡', color: '#34C759', minSessions: 10 },
  journeyman: { label: 'Journeyman', emoji: '🔥', color: '#FF9500', minSessions: 30 },
  expert: { label: 'Expert', emoji: '💎', color: '#007AFF', minSessions: 75 },
  master: { label: 'Master', emoji: '👑', color: '#AF52DE', minSessions: 150 },
  grandmaster: { label: 'Grandmaster', emoji: '🏆', color: '#D4A017', minSessions: 300 },
};

const ARCHETYPE_CONFIG: Record<FocusArchetype, { label: string; emoji: string; description: string }> = {
  warrior: { label: 'Warrior', emoji: '⚔️', description: 'Long, intense sessions' },
  scholar: { label: 'Scholar', emoji: '📚', description: 'Consistent daily practice' },
  monk: { label: 'Monk', emoji: '🧘', description: 'Morning focused, mindful' },
  explorer: { label: 'Explorer', emoji: '🧭', description: 'Diverse session types' },
  guardian: { label: 'Guardian', emoji: '🛡️', description: 'Long streaks, never misses' },
  creator: { label: 'Creator', emoji: '🎨', description: 'Late-night deep work' },
};

const TIER_ORDER: IdentityTier[] = ['novice', 'apprentice', 'journeyman', 'expert', 'master', 'grandmaster'];

// ─── Service ────────────────────────────────────────────────────────────────

export class FocusIdentityService {
  private static identity: FocusIdentity | null = null;

  static async loadIdentity(): Promise<FocusIdentity> {
    if (this.identity) return this.identity;

    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        this.identity = JSON.parse(raw);
      }
    } catch (e) {
      console.warn('[FocusIdentity] Load failed:', e);
    }

    if (!this.identity) {
      this.identity = {
        tier: 'novice',
        archetype: 'explorer',
        totalSessions: 0,
        title: 'Explorer Novice',
        modeTitle: 'Beginner',
        timeTitle: 'Newcomer',
        lastEvaluated: 0,
      };
      await this.saveIdentity();
    }

    return this.identity;
  }

  private static async saveIdentity(): Promise<void> {
    if (this.identity) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.identity));
    }
  }

  /**
   * Evaluate identity after a session.
   * Returns the new title if tier changed, null otherwise.
   */
  static async evaluateIdentity(totalSessions: number, mostUsedMode?: string, peakHour?: number, streakDays?: number): Promise<{
    changed: boolean;
    newTier?: IdentityTier;
    newTitle?: string;
    identity: FocusIdentity;
  }> {
    await this.loadIdentity();

    const oldTier = this.identity!.tier;
    this.identity!.totalSessions = totalSessions;

    // Determine tier
    let newTier: IdentityTier = 'novice';
    for (const tier of TIER_ORDER) {
      if (totalSessions >= TIER_CONFIG[tier].minSessions) {
        newTier = tier;
      }
    }
    this.identity!.tier = newTier;

    // Determine archetype
    this.identity!.archetype = this.deriveArchetype(mostUsedMode, peakHour, streakDays, totalSessions);

    // Build titles
    const archetypeLabel = ARCHETYPE_CONFIG[this.identity!.archetype].label;
    const tierLabel = TIER_CONFIG[newTier].label;
    this.identity!.title = `${archetypeLabel} ${tierLabel}`;

    if (mostUsedMode) {
      const modeMap: Record<string, string> = {
        deep: 'Deep Work Specialist',
        pomodoro: 'Pomodoro Pro',
        quick: 'Speed Focuser',
        zen: 'Zen Master',
      };
      this.identity!.modeTitle = modeMap[mostUsedMode] || 'Focus Enthusiast';
    }

    if (peakHour !== undefined) {
      if (peakHour < 9) this.identity!.timeTitle = 'Morning Champion';
      else if (peakHour < 12) this.identity!.timeTitle = 'Late Morning Star';
      else if (peakHour < 17) this.identity!.timeTitle = 'Afternoon Achiever';
      else if (peakHour < 21) this.identity!.timeTitle = 'Evening Warrior';
      else this.identity!.timeTitle = 'Night Owl';
    }

    this.identity!.lastEvaluated = Date.now();
    await this.saveIdentity();

    const changed = oldTier !== newTier;
    if (changed) {
      await this.recordMilestone(newTier);
    }

    return {
      changed,
      newTier: changed ? newTier : undefined,
      newTitle: changed ? this.identity!.title : undefined,
      identity: { ...this.identity! },
    };
  }

  static async getIdentity(): Promise<FocusIdentity> {
    return this.loadIdentity();
  }

  static async getMilestones(): Promise<IdentityMilestone[]> {
    try {
      const raw = await AsyncStorage.getItem(MILESTONES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  private static deriveArchetype(
    mostUsedMode?: string,
    peakHour?: number,
    streakDays?: number,
    totalSessions?: number,
  ): FocusArchetype {
    if (streakDays && streakDays >= 30) return 'guardian';
    if (peakHour !== undefined && peakHour < 8) return 'monk';
    if (peakHour !== undefined && peakHour >= 22) return 'creator';
    if (mostUsedMode === 'deep') return 'warrior';
    if (mostUsedMode === 'pomodoro' && (totalSessions || 0) > 50) return 'scholar';
    return 'explorer';
  }

  private static async recordMilestone(tier: IdentityTier): Promise<void> {
    try {
      const milestones = await this.getMilestones();
      milestones.push({
        tier,
        title: `${TIER_CONFIG[tier].label} Unlocked`,
        emoji: TIER_CONFIG[tier].emoji,
        unlockedAt: Date.now(),
      });
      await AsyncStorage.setItem(MILESTONES_KEY, JSON.stringify(milestones));
    } catch (e) {
      console.warn('[FocusIdentity] Milestone save failed:', e);
    }
  }
}
