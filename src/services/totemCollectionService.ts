/**
 * TotemCollectionService — Collectible focus totems (Zeigarnik effect).
 *
 * 5 sets of 6 totems (30 total). Rarities from common to legendary.
 * Sources: chests, challenges, streaks, purchases.
 * Set completion awards epic chest + permanent XP multiplier.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type TotemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface Totem {
  id: string;
  name: string;
  emoji: string;
  setId: string;
  rarity: TotemRarity;
  unlockedAt?: number;
}

export interface TotemSet {
  id: string;
  name: string;
  emoji: string;
  totems: Totem[];
  completed: boolean;
  xpMultiplier: number; // e.g., 1.1 = 10% bonus
}

const STORAGE_KEY = 'totem_collection';

// ─── Collection Data ────────────────────────────────────────────────────────

const TOTEM_SETS: TotemSet[] = [
  {
    id: 'elements',
    name: 'Elements',
    emoji: '🌍',
    xpMultiplier: 1.05,
    completed: false,
    totems: [
      { id: 'elem_fire', name: 'Fire Crystal', emoji: '🔥', setId: 'elements', rarity: 'common' },
      { id: 'elem_water', name: 'Water Drop', emoji: '💧', setId: 'elements', rarity: 'common' },
      { id: 'elem_earth', name: 'Earth Stone', emoji: '🪨', setId: 'elements', rarity: 'uncommon' },
      { id: 'elem_air', name: 'Air Wisp', emoji: '💨', setId: 'elements', rarity: 'uncommon' },
      { id: 'elem_lightning', name: 'Lightning Bolt', emoji: '⚡', setId: 'elements', rarity: 'rare' },
      { id: 'elem_void', name: 'Void Essence', emoji: '🕳️', setId: 'elements', rarity: 'epic' },
    ],
  },
  {
    id: 'seasons',
    name: 'Seasons',
    emoji: '🌸',
    xpMultiplier: 1.05,
    completed: false,
    totems: [
      { id: 'sea_spring', name: 'Spring Bloom', emoji: '🌸', setId: 'seasons', rarity: 'common' },
      { id: 'sea_summer', name: 'Summer Sun', emoji: '☀️', setId: 'seasons', rarity: 'common' },
      { id: 'sea_autumn', name: 'Autumn Leaf', emoji: '🍂', setId: 'seasons', rarity: 'uncommon' },
      { id: 'sea_winter', name: 'Winter Frost', emoji: '❄️', setId: 'seasons', rarity: 'uncommon' },
      { id: 'sea_solstice', name: 'Solstice Star', emoji: '✨', setId: 'seasons', rarity: 'rare' },
      { id: 'sea_equinox', name: 'Equinox Moon', emoji: '🌙', setId: 'seasons', rarity: 'epic' },
    ],
  },
  {
    id: 'cosmos',
    name: 'Cosmos',
    emoji: '🌌',
    xpMultiplier: 1.08,
    completed: false,
    totems: [
      { id: 'cos_star', name: 'Nebula Shard', emoji: '⭐', setId: 'cosmos', rarity: 'uncommon' },
      { id: 'cos_moon', name: 'Lunar Fragment', emoji: '🌙', setId: 'cosmos', rarity: 'uncommon' },
      { id: 'cos_sun', name: 'Solar Flare', emoji: '☀️', setId: 'cosmos', rarity: 'rare' },
      { id: 'cos_galaxy', name: 'Galaxy Spiral', emoji: '🌌', setId: 'cosmos', rarity: 'rare' },
      { id: 'cos_blackhole', name: 'Black Hole', emoji: '🕳️', setId: 'cosmos', rarity: 'epic' },
      { id: 'cos_bigbang', name: 'Big Bang', emoji: '💥', setId: 'cosmos', rarity: 'legendary' },
    ],
  },
  {
    id: 'animals',
    name: 'Spirit Animals',
    emoji: '🦊',
    xpMultiplier: 1.08,
    completed: false,
    totems: [
      { id: 'ani_fox', name: 'Clever Fox', emoji: '🦊', setId: 'animals', rarity: 'common' },
      { id: 'ani_owl', name: 'Wise Owl', emoji: '🦉', setId: 'animals', rarity: 'uncommon' },
      { id: 'ani_eagle', name: 'Soaring Eagle', emoji: '🦅', setId: 'animals', rarity: 'rare' },
      { id: 'ani_wolf', name: 'Lone Wolf', emoji: '🐺', setId: 'animals', rarity: 'rare' },
      { id: 'ani_dragon', name: 'Ancient Dragon', emoji: '🐉', setId: 'animals', rarity: 'epic' },
      { id: 'ani_phoenix', name: 'Phoenix Rising', emoji: '🔥', setId: 'animals', rarity: 'legendary' },
    ],
  },
  {
    id: 'artifacts',
    name: 'Artifacts',
    emoji: '🏺',
    xpMultiplier: 1.1,
    completed: false,
    totems: [
      { id: 'art_scroll', name: 'Ancient Scroll', emoji: '📜', setId: 'artifacts', rarity: 'uncommon' },
      { id: 'art_compass', name: 'Golden Compass', emoji: '🧭', setId: 'artifacts', rarity: 'uncommon' },
      { id: 'art_crystal', name: 'Power Crystal', emoji: '💎', setId: 'artifacts', rarity: 'rare' },
      { id: 'art_crown', name: 'Royal Crown', emoji: '👑', setId: 'artifacts', rarity: 'epic' },
      { id: 'art_hourglass', name: 'Time Hourglass', emoji: '⏳', setId: 'artifacts', rarity: 'epic' },
      { id: 'art_grail', name: 'Holy Grail', emoji: '🏆', setId: 'artifacts', rarity: 'legendary' },
    ],
  },
];

export class TotemCollectionService {
  private static unlockedIds: Set<string> = new Set();
  private static loaded = false;

  private static async load(): Promise<void> {
    if (this.loaded) return;
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const ids: string[] = JSON.parse(raw);
        this.unlockedIds = new Set(ids);
      }
    } catch (e) {}
    this.loaded = true;
  }

  private static async save(): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([...this.unlockedIds]));
  }

  /**
   * Unlock a totem by ID.
   */
  static async unlockTotem(totemId: string): Promise<{ newUnlock: boolean; setCompleted?: string }> {
    await this.load();

    if (this.unlockedIds.has(totemId)) {
      return { newUnlock: false };
    }

    this.unlockedIds.add(totemId);
    await this.save();

    // Check set completion
    for (const set of TOTEM_SETS) {
      const allUnlocked = set.totems.every(t => this.unlockedIds.has(t.id));
      if (allUnlocked && !set.completed) {
        return { newUnlock: true, setCompleted: set.id };
      }
    }

    return { newUnlock: true };
  }

  /**
   * Get a random totem to unlock (for chest rewards).
   * Respects rarity weights.
   */
  static async getRandomLockedTotem(maxRarity?: TotemRarity): Promise<Totem | null> {
    await this.load();

    const rarityOrder: TotemRarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
    const maxIndex = maxRarity ? rarityOrder.indexOf(maxRarity) : rarityOrder.length - 1;

    const candidates: Totem[] = [];
    for (const set of TOTEM_SETS) {
      for (const totem of set.totems) {
        if (!this.unlockedIds.has(totem.id) && rarityOrder.indexOf(totem.rarity) <= maxIndex) {
          candidates.push(totem);
        }
      }
    }

    if (candidates.length === 0) return null;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  /**
   * Get all sets with unlock status.
   */
  static async getSets(): Promise<(TotemSet & { unlockedCount: number })[]> {
    await this.load();

    return TOTEM_SETS.map(set => ({
      ...set,
      totems: set.totems.map(t => ({
        ...t,
        unlockedAt: this.unlockedIds.has(t.id) ? Date.now() : undefined,
      })),
      completed: set.totems.every(t => this.unlockedIds.has(t.id)),
      unlockedCount: set.totems.filter(t => this.unlockedIds.has(t.id)).length,
    }));
  }

  /**
   * Get total XP multiplier from completed sets.
   */
  static async getXPMultiplier(): Promise<number> {
    await this.load();
    let multiplier = 1;
    for (const set of TOTEM_SETS) {
      if (set.totems.every(t => this.unlockedIds.has(t.id))) {
        multiplier *= set.xpMultiplier;
      }
    }
    return multiplier;
  }
}
