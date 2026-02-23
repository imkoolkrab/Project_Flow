/**
 * MysteryChestService — Variable ratio reward system.
 *
 * Psychology: Slot machine mechanics (variable ratio reinforcement).
 * ~50% chance after a completed session, guaranteed every 3 sessions (pity counter).
 * Chest tiers: bronze (55%), silver (30%), gold (12%), diamond (3%).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Types ──────────────────────────────────────────────────────────────────

export type ChestTier = 'bronze' | 'silver' | 'gold' | 'diamond';
export type RewardRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface ChestReward {
  type: 'xp_bonus' | 'streak_freeze' | 'tree_seed' | 'coins' | 'totem_piece';
  value: number;
  rarity: RewardRarity;
  name: string;
  icon: string;
}

export interface MysteryChest {
  id: string;
  tier: ChestTier;
  contents: ChestReward[];
  earnedAt: number;
  openedAt?: number;
  sessionDuration: number;
}

// ─── Constants ──────────────────────────────────────────────────────────────

const STORAGE_KEYS = {
  chests: 'mystery_chests',
  history: 'chest_history',
  pityCounter: 'chest_pity_counter',
};

/** Base probability of earning a chest after a completed session */
const BASE_CHEST_CHANCE = 0.50;

/** Pity: guaranteed chest after this many sessions without one */
const PITY_THRESHOLD = 3;

/** Tier probabilities (must sum to 1.0) */
const TIER_WEIGHTS: Record<ChestTier, number> = {
  bronze: 0.55,
  silver: 0.30,
  gold: 0.12,
  diamond: 0.03,
};

/** XP values for opening a chest */
export const CHEST_XP: Record<ChestTier, number> = {
  bronze: 25,
  silver: 75,
  gold: 200,
  diamond: 500,
};

/** Tier display config */
export const CHEST_CONFIG: Record<ChestTier, { emoji: string; label: string; color: string }> = {
  bronze: { emoji: '🥉', label: 'Bronze Chest', color: '#CD7F32' },
  silver: { emoji: '🥈', label: 'Silver Chest', color: '#C0C0C0' },
  gold: { emoji: '🥇', label: 'Gold Chest', color: '#D4A017' },
  diamond: { emoji: '💎', label: 'Diamond Chest', color: '#B9F2FF' },
};

// ─── Reward Pools ───────────────────────────────────────────────────────────

const BRONZE_REWARDS: ChestReward[] = [
  { type: 'xp_bonus', value: 25, rarity: 'common', name: 'XP Boost', icon: '⚡' },
  { type: 'coins', value: 15, rarity: 'common', name: '15 Coins', icon: '🪙' },
  { type: 'coins', value: 25, rarity: 'uncommon', name: '25 Coins', icon: '🪙' },
  { type: 'tree_seed', value: 1, rarity: 'common', name: 'Oak Seed', icon: '🌱' },
];

const SILVER_REWARDS: ChestReward[] = [
  { type: 'xp_bonus', value: 75, rarity: 'uncommon', name: 'XP Surge', icon: '⚡' },
  { type: 'coins', value: 50, rarity: 'uncommon', name: '50 Coins', icon: '🪙' },
  { type: 'tree_seed', value: 1, rarity: 'uncommon', name: 'Cherry Seed', icon: '🌸' },
  { type: 'streak_freeze', value: 1, rarity: 'rare', name: 'Streak Freeze', icon: '🧊' },
];

const GOLD_REWARDS: ChestReward[] = [
  { type: 'xp_bonus', value: 200, rarity: 'rare', name: 'XP Storm', icon: '⚡' },
  { type: 'coins', value: 100, rarity: 'rare', name: '100 Coins', icon: '💰' },
  { type: 'streak_freeze', value: 2, rarity: 'rare', name: '2x Streak Freeze', icon: '🧊' },
  { type: 'tree_seed', value: 1, rarity: 'rare', name: 'Willow Seed', icon: '🎋' },
  { type: 'totem_piece', value: 1, rarity: 'rare', name: 'Mystery Totem', icon: '🗿' },
];

const DIAMOND_REWARDS: ChestReward[] = [
  { type: 'xp_bonus', value: 500, rarity: 'legendary', name: 'XP Jackpot', icon: '🌟' },
  { type: 'coins', value: 250, rarity: 'epic', name: '250 Coins', icon: '💰' },
  { type: 'streak_freeze', value: 3, rarity: 'epic', name: '3x Streak Freeze', icon: '🧊' },
  { type: 'tree_seed', value: 1, rarity: 'legendary', name: 'Bonsai Seed', icon: '🎍' },
  { type: 'totem_piece', value: 1, rarity: 'legendary', name: 'Legendary Totem', icon: '🏺' },
];

const REWARD_POOLS: Record<ChestTier, ChestReward[]> = {
  bronze: BRONZE_REWARDS,
  silver: SILVER_REWARDS,
  gold: GOLD_REWARDS,
  diamond: DIAMOND_REWARDS,
};

/** Number of rewards per chest tier */
const REWARDS_PER_TIER: Record<ChestTier, number> = {
  bronze: 1,
  silver: 2,
  gold: 2,
  diamond: 3,
};

// ─── Service ────────────────────────────────────────────────────────────────

export class MysteryChestService {
  /**
   * Determine if a chest should be awarded after a completed session.
   * Uses variable ratio schedule with pity counter.
   */
  static async shouldAwardChest(sessionDuration: number): Promise<boolean> {
    if (sessionDuration < 5) return false; // Minimum 5 min session

    const pity = await this.getPityCounter();

    // Guaranteed chest on pity threshold
    if (pity >= PITY_THRESHOLD) {
      return true;
    }

    // Longer sessions get a bonus chance
    const durationBonus = Math.min(sessionDuration / 60, 0.15); // up to +15% for 60+ min
    const chance = BASE_CHEST_CHANCE + durationBonus;

    return Math.random() < chance;
  }

  /**
   * Generate a chest with random tier and rewards.
   */
  static async generateChest(sessionDuration: number): Promise<MysteryChest> {
    const tier = this.rollTier(sessionDuration);
    const pool = REWARD_POOLS[tier];
    const count = REWARDS_PER_TIER[tier];

    // Pick random rewards from pool (no duplicates)
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const contents = shuffled.slice(0, count);

    const chest: MysteryChest = {
      id: `chest_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      tier,
      contents,
      earnedAt: Date.now(),
      sessionDuration,
    };

    // Save to unopened chests
    const chests = await this.getUnopenedChests();
    chests.push(chest);
    await AsyncStorage.setItem(STORAGE_KEYS.chests, JSON.stringify(chests));

    // Reset pity counter
    await AsyncStorage.setItem(STORAGE_KEYS.pityCounter, '0');

    return chest;
  }

  /**
   * Open a chest and return its rewards.
   */
  static async openChest(chestId: string): Promise<ChestReward[] | null> {
    const chests = await this.getUnopenedChests();
    const idx = chests.findIndex((c) => c.id === chestId);
    if (idx === -1) return null;

    const chest = chests[idx];
    chest.openedAt = Date.now();

    // Move to history
    chests.splice(idx, 1);
    await AsyncStorage.setItem(STORAGE_KEYS.chests, JSON.stringify(chests));

    const history = await this.getChestHistory();
    history.push(chest);
    // Keep last 100
    if (history.length > 100) history.splice(0, history.length - 100);
    await AsyncStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));

    return chest.contents;
  }

  /**
   * Get all unopened chests.
   */
  static async getUnopenedChests(): Promise<MysteryChest[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.chests);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get chest history (opened chests).
   */
  static async getChestHistory(): Promise<MysteryChest[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.history);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Increment pity counter (called when NO chest is awarded).
   */
  static async incrementPityCounter(): Promise<void> {
    const current = await this.getPityCounter();
    await AsyncStorage.setItem(STORAGE_KEYS.pityCounter, String(current + 1));
  }

  /**
   * Check and award a chest after session completion.
   * Returns the chest if awarded, null otherwise.
   */
  static async checkAndAwardChest(sessionDuration: number): Promise<MysteryChest | null> {
    const shouldAward = await this.shouldAwardChest(sessionDuration);

    if (shouldAward) {
      return this.generateChest(sessionDuration);
    }

    // No chest — increment pity counter for next time
    await this.incrementPityCounter();
    return null;
  }

  // ─── Private ────────────────────────────────────────────────────────────

  private static async getPityCounter(): Promise<number> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.pityCounter);
      return data ? parseInt(data, 10) : 0;
    } catch {
      return 0;
    }
  }

  private static rollTier(sessionDuration: number): ChestTier {
    // Longer sessions slightly boost higher tiers
    const durationMultiplier = sessionDuration >= 45 ? 1.5 : sessionDuration >= 25 ? 1.2 : 1.0;

    const roll = Math.random();
    let cumulative = 0;

    // Diamond
    cumulative += TIER_WEIGHTS.diamond * durationMultiplier;
    if (roll < cumulative) return 'diamond';

    // Gold
    cumulative += TIER_WEIGHTS.gold * durationMultiplier;
    if (roll < cumulative) return 'gold';

    // Silver
    cumulative += TIER_WEIGHTS.silver;
    if (roll < cumulative) return 'silver';

    return 'bronze';
  }
}
