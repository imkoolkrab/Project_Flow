/**
 * Real World Impact Service - Environmental Impact through Focus
 *
 * Inspired by Forest app's tree planting partnership.
 * Users can convert their focus coins/XP into real-world environmental impact.
 *
 * Features:
 * - Virtual forest building
 * - Real tree planting integration
 * - Carbon offset tracking
 * - Environmental impact dashboard
 * - Community global goals
 * - Impact certificates
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type TreeSpecies =
  | 'oak'
  | 'pine'
  | 'cherry_blossom'
  | 'maple'
  | 'birch'
  | 'willow'
  | 'palm'
  | 'baobab'
  | 'redwood'
  | 'bonsai';

export type TreeRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface VirtualTree {
  id: string;
  species: TreeSpecies;
  rarity: TreeRarity;
  plantedAt: number;
  sessionId: string;
  duration: number; // minutes that grew this tree
  health: number; // 0-100 (100 = fully grown)
  position: { x: number; y: number }; // Position in virtual forest
  season: 'spring' | 'summer' | 'fall' | 'winter';
}

export interface RealTreeDonation {
  id: string;
  timestamp: number;
  coinsSpent: number;
  treesPlanted: number;
  organization: TreePlantingOrganization;
  location?: string;
  certificate?: string; // Certificate ID or URL
  carbonOffset: number; // kg CO2 per year
}

export interface TreePlantingOrganization {
  id: string;
  name: string;
  description: string;
  website: string;
  logo: string;
  costPerTree: number; // in coins
  regions: string[];
  treeTypes: string[];
  carbonPerTree: number; // kg CO2 per year
}

export interface EnvironmentalStats {
  totalVirtualTrees: number;
  totalRealTrees: number;
  totalCarbonOffset: number; // kg CO2
  totalCoinsSpent: number;
  forestAge: number; // days since first tree
  currentStreak: number;
  longestStreak: number;
  treeSpeciesCollected: TreeSpecies[];
  rareTreesUnlocked: number;
  impactRank: string; // "Seedling", "Sapling", "Tree Hugger", "Forest Guardian", etc.
}

export interface CommunityGoal {
  id: string;
  title: string;
  description: string;
  targetTrees: number;
  currentTrees: number;
  startDate: number;
  endDate: number;
  participants: number;
  reward: {
    type: 'tree' | 'badge' | 'coins';
    value: string;
  };
}

// Tree species configuration
export const TREE_SPECIES: Record<TreeSpecies, {
  name: string;
  emoji: string;
  rarity: TreeRarity;
  requiredMinutes: number;
  description: string;
  color: string;
}> = {
  oak: {
    name: 'Oak Tree',
    emoji: '🌳',
    rarity: 'common',
    requiredMinutes: 25,
    description: 'A sturdy oak, symbol of strength',
    color: '#228B22',
  },
  pine: {
    name: 'Pine Tree',
    emoji: '🌲',
    rarity: 'common',
    requiredMinutes: 25,
    description: 'An evergreen pine, standing tall',
    color: '#2E8B57',
  },
  cherry_blossom: {
    name: 'Cherry Blossom',
    emoji: '🌸',
    rarity: 'uncommon',
    requiredMinutes: 45,
    description: 'Beautiful pink blossoms of spring',
    color: '#FFB7C5',
  },
  maple: {
    name: 'Maple Tree',
    emoji: '🍁',
    rarity: 'uncommon',
    requiredMinutes: 45,
    description: 'Vibrant autumn colors',
    color: '#FF6347',
  },
  birch: {
    name: 'Birch Tree',
    emoji: '🌿',
    rarity: 'common',
    requiredMinutes: 25,
    description: 'Elegant white bark beauty',
    color: '#F5F5DC',
  },
  willow: {
    name: 'Weeping Willow',
    emoji: '🎋',
    rarity: 'rare',
    requiredMinutes: 60,
    description: 'Graceful cascading branches',
    color: '#9ACD32',
  },
  palm: {
    name: 'Palm Tree',
    emoji: '🌴',
    rarity: 'uncommon',
    requiredMinutes: 45,
    description: 'Tropical vibes and relaxation',
    color: '#32CD32',
  },
  baobab: {
    name: 'Baobab Tree',
    emoji: '🏜️',
    rarity: 'epic',
    requiredMinutes: 90,
    description: 'Ancient tree of life',
    color: '#8B4513',
  },
  redwood: {
    name: 'Redwood',
    emoji: '🏔️',
    rarity: 'epic',
    requiredMinutes: 120,
    description: 'Majestic giant of the forest',
    color: '#8B0000',
  },
  bonsai: {
    name: 'Bonsai',
    emoji: '🎍',
    rarity: 'legendary',
    requiredMinutes: 180,
    description: 'Miniature masterpiece of patience',
    color: '#006400',
  },
};

// Partner organizations
export const PARTNER_ORGANIZATIONS: TreePlantingOrganization[] = [
  {
    id: 'trees_for_future',
    name: 'Trees for the Future',
    description: 'Planting trees to restore degraded lands in Sub-Saharan Africa',
    website: 'https://trees.org',
    logo: '🌍',
    costPerTree: 100, // 100 coins = 1 tree
    regions: ['Africa'],
    treeTypes: ['Fruit trees', 'Hardwoods', 'Nitrogen-fixing trees'],
    carbonPerTree: 22, // kg CO2 per year
  },
  {
    id: 'one_tree_planted',
    name: 'One Tree Planted',
    description: 'Global reforestation across North America, Latin America, Africa, and Asia',
    website: 'https://onetreeplanted.org',
    logo: '🌱',
    costPerTree: 100,
    regions: ['Global'],
    treeTypes: ['Native species'],
    carbonPerTree: 21,
  },
  {
    id: 'rainforest_trust',
    name: 'Rainforest Trust',
    description: 'Protecting rainforests and endangered species',
    website: 'https://www.rainforesttrust.org',
    logo: '🦜',
    costPerTree: 150,
    regions: ['Tropics'],
    treeTypes: ['Rainforest species'],
    carbonPerTree: 35,
  },
];

// Impact ranks based on total trees
export const IMPACT_RANKS = [
  { minTrees: 0, rank: 'Seedling', emoji: '🌱' },
  { minTrees: 5, rank: 'Sprout', emoji: '🌿' },
  { minTrees: 25, rank: 'Sapling', emoji: '🌳' },
  { minTrees: 50, rank: 'Tree Hugger', emoji: '🤗' },
  { minTrees: 100, rank: 'Forest Friend', emoji: '🦊' },
  { minTrees: 250, rank: 'Grove Keeper', emoji: '🏕️' },
  { minTrees: 500, rank: 'Forest Guardian', emoji: '🛡️' },
  { minTrees: 1000, rank: 'Woodland Champion', emoji: '🏆' },
  { minTrees: 2500, rank: 'Nature\'s Hero', emoji: '🦸' },
  { minTrees: 5000, rank: 'Eco Legend', emoji: '👑' },
];

export class RealWorldImpactService {
  private static VIRTUAL_TREES_KEY = 'virtualTrees';
  private static REAL_DONATIONS_KEY = 'realTreeDonations';
  private static IMPACT_STATS_KEY = 'environmentalStats';
  private static COINS_KEY = 'impactCoins';

  /**
   * Plant a virtual tree after completing a focus session
   */
  static async plantVirtualTree(
    sessionId: string,
    duration: number // minutes
  ): Promise<VirtualTree | null> {
    // Determine which tree species based on duration
    const availableSpecies = Object.entries(TREE_SPECIES)
      .filter(([, config]) => duration >= config.requiredMinutes)
      .sort((a, b) => b[1].requiredMinutes - a[1].requiredMinutes);

    if (availableSpecies.length === 0) return null;

    // Pick species based on duration and randomness
    const [species, config] = this.selectTreeSpecies(availableSpecies, duration);

    const trees = await this.getVirtualTrees();
    const position = this.calculateTreePosition(trees.length);

    const newTree: VirtualTree = {
      id: `tree_${Date.now()}`,
      species: species as TreeSpecies,
      rarity: config.rarity,
      plantedAt: Date.now(),
      sessionId,
      duration,
      health: 100,
      position,
      season: this.getCurrentSeason(),
    };

    trees.push(newTree);
    await AsyncStorage.setItem(this.VIRTUAL_TREES_KEY, JSON.stringify(trees));

    // Award coins (1 coin per minute focused)
    await this.addCoins(duration);

    // Update stats
    await this.updateStats();

    return newTree;
  }

  /**
   * Select tree species based on duration with some randomness for rare trees
   */
  private static selectTreeSpecies(
    availableSpecies: [string, typeof TREE_SPECIES[TreeSpecies]][],
    duration: number
  ): [string, typeof TREE_SPECIES[TreeSpecies]] {
    // Higher chance for rare trees with longer sessions
    const rarityRoll = Math.random() * 100;

    // Epic/Legendary: 5% chance if qualified
    if (duration >= 90 && rarityRoll < 5) {
      const epicTrees = availableSpecies.filter(
        ([, c]) => c.rarity === 'epic' || c.rarity === 'legendary'
      );
      if (epicTrees.length > 0) {
        return epicTrees[Math.floor(Math.random() * epicTrees.length)];
      }
    }

    // Rare: 15% chance if qualified
    if (duration >= 60 && rarityRoll < 15) {
      const rareTrees = availableSpecies.filter(([, c]) => c.rarity === 'rare');
      if (rareTrees.length > 0) {
        return rareTrees[Math.floor(Math.random() * rareTrees.length)];
      }
    }

    // Uncommon: 30% chance if qualified
    if (duration >= 45 && rarityRoll < 30) {
      const uncommonTrees = availableSpecies.filter(([, c]) => c.rarity === 'uncommon');
      if (uncommonTrees.length > 0) {
        return uncommonTrees[Math.floor(Math.random() * uncommonTrees.length)];
      }
    }

    // Default: common tree
    const commonTrees = availableSpecies.filter(([, c]) => c.rarity === 'common');
    if (commonTrees.length > 0) {
      return commonTrees[Math.floor(Math.random() * commonTrees.length)];
    }

    return availableSpecies[0];
  }

  /**
   * Calculate position for new tree in virtual forest
   */
  private static calculateTreePosition(treeCount: number): { x: number; y: number } {
    // Spiral pattern for tree placement
    const angle = treeCount * 0.5;
    const radius = Math.sqrt(treeCount) * 30;
    return {
      x: Math.cos(angle) * radius + 200,
      y: Math.sin(angle) * radius + 200,
    };
  }

  /**
   * Get current season
   */
  private static getCurrentSeason(): 'spring' | 'summer' | 'fall' | 'winter' {
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) return 'spring';
    if (month >= 5 && month <= 7) return 'summer';
    if (month >= 8 && month <= 10) return 'fall';
    return 'winter';
  }

  /**
   * Donate to plant real trees
   */
  static async donateRealTrees(
    organizationId: string,
    treeCount: number
  ): Promise<RealTreeDonation | null> {
    const org = PARTNER_ORGANIZATIONS.find((o) => o.id === organizationId);
    if (!org) return null;

    const totalCost = org.costPerTree * treeCount;
    const currentCoins = await this.getCoins();

    if (currentCoins < totalCost) {
      return null; // Not enough coins
    }

    // Deduct coins
    await this.setCoins(currentCoins - totalCost);

    const donation: RealTreeDonation = {
      id: `donation_${Date.now()}`,
      timestamp: Date.now(),
      coinsSpent: totalCost,
      treesPlanted: treeCount,
      organization: org,
      carbonOffset: org.carbonPerTree * treeCount,
    };

    const donations = await this.getRealDonations();
    donations.push(donation);
    await AsyncStorage.setItem(this.REAL_DONATIONS_KEY, JSON.stringify(donations));

    // Update stats
    await this.updateStats();

    return donation;
  }

  /**
   * Get all virtual trees
   */
  static async getVirtualTrees(): Promise<VirtualTree[]> {
    try {
      const data = await AsyncStorage.getItem(this.VIRTUAL_TREES_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get all real tree donations
   */
  static async getRealDonations(): Promise<RealTreeDonation[]> {
    try {
      const data = await AsyncStorage.getItem(this.REAL_DONATIONS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get current coin balance
   */
  static async getCoins(): Promise<number> {
    try {
      const data = await AsyncStorage.getItem(this.COINS_KEY);
      return data ? parseInt(data, 10) : 0;
    } catch {
      return 0;
    }
  }

  /**
   * Add coins
   */
  static async addCoins(amount: number): Promise<number> {
    const current = await this.getCoins();
    const newBalance = current + amount;
    await this.setCoins(newBalance);
    return newBalance;
  }

  /**
   * Set coin balance
   */
  private static async setCoins(amount: number): Promise<void> {
    await AsyncStorage.setItem(this.COINS_KEY, amount.toString());
  }

  /**
   * Get environmental impact stats
   */
  static async getStats(): Promise<EnvironmentalStats> {
    try {
      const data = await AsyncStorage.getItem(this.IMPACT_STATS_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    return this.calculateStats();
  }

  /**
   * Calculate and update stats
   */
  private static async updateStats(): Promise<EnvironmentalStats> {
    const stats = await this.calculateStats();
    await AsyncStorage.setItem(this.IMPACT_STATS_KEY, JSON.stringify(stats));
    return stats;
  }

  /**
   * Calculate stats from trees and donations
   */
  private static async calculateStats(): Promise<EnvironmentalStats> {
    const virtualTrees = await this.getVirtualTrees();
    const donations = await this.getRealDonations();

    const totalRealTrees = donations.reduce((sum, d) => sum + d.treesPlanted, 0);
    const totalCarbonOffset = donations.reduce((sum, d) => sum + d.carbonOffset, 0);
    const totalCoinsSpent = donations.reduce((sum, d) => sum + d.coinsSpent, 0);

    // Calculate forest age
    const firstTree = virtualTrees[0];
    const forestAge = firstTree
      ? Math.floor((Date.now() - firstTree.plantedAt) / (1000 * 60 * 60 * 24))
      : 0;

    // Get unique species
    const species = [...new Set(virtualTrees.map((t) => t.species))];

    // Count rare trees
    const rareTreesUnlocked = virtualTrees.filter(
      (t) => t.rarity === 'rare' || t.rarity === 'epic' || t.rarity === 'legendary'
    ).length;

    // Calculate rank
    const totalTrees = virtualTrees.length + totalRealTrees;
    const rank = IMPACT_RANKS.reduce(
      (current, r) => (totalTrees >= r.minTrees ? r : current),
      IMPACT_RANKS[0]
    );

    return {
      totalVirtualTrees: virtualTrees.length,
      totalRealTrees,
      totalCarbonOffset,
      totalCoinsSpent,
      forestAge,
      currentStreak: 0, // Calculate from session data
      longestStreak: 0,
      treeSpeciesCollected: species,
      rareTreesUnlocked,
      impactRank: `${rank.emoji} ${rank.rank}`,
    };
  }

  /**
   * Get impact summary for display
   */
  static async getImpactSummary(): Promise<{
    trees: number;
    carbonOffset: string;
    equivalent: string;
  }> {
    const stats = await this.getStats();
    const totalTrees = stats.totalVirtualTrees + stats.totalRealTrees;

    // Calculate carbon offset equivalent
    // Average tree absorbs ~22 kg CO2 per year
    const carbonKg = stats.totalCarbonOffset;
    const carMilesEquivalent = Math.round(carbonKg * 2.5); // Rough conversion

    return {
      trees: totalTrees,
      carbonOffset: `${carbonKg.toFixed(1)} kg CO2/year`,
      equivalent: `≈ ${carMilesEquivalent} miles of driving offset`,
    };
  }

  /**
   * Get available tree species the user hasn't collected yet
   */
  static async getUncollectedSpecies(): Promise<TreeSpecies[]> {
    const trees = await this.getVirtualTrees();
    const collected = new Set(trees.map((t) => t.species));
    return Object.keys(TREE_SPECIES).filter(
      (s) => !collected.has(s as TreeSpecies)
    ) as TreeSpecies[];
  }

  /**
   * Get forest visualization data
   */
  static async getForestData(): Promise<{
    trees: VirtualTree[];
    stats: EnvironmentalStats;
    season: 'spring' | 'summer' | 'fall' | 'winter';
  }> {
    const trees = await this.getVirtualTrees();
    const stats = await this.getStats();
    const season = this.getCurrentSeason();

    return { trees, stats, season };
  }
}
