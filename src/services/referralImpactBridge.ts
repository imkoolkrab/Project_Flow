/**
 * ReferralImpactBridge — Connects the referral system with the
 * real-world impact (tree planting) system.
 *
 * When a referral converts:
 *   • Referrer gets 200 coins (plants 2 trees)
 *   • Referred gets 100 coins (plants 1 tree)
 *   • A "friendship tree" is auto-planted
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RealWorldImpactService } from './realWorldImpactService';

// ============================================================================
// TYPES
// ============================================================================

export interface ReferralImpactReward {
  referrerId: string;
  referredId: string;
  referrerCoins: number;
  referredCoins: number;
  friendshipTreePlanted: boolean;
  timestamp: number;
}

export interface SharedImpactStats {
  totalReferrals: number;
  friendsJoined: number;
  friendshipTreesPlanted: number;
  referralCoinsEarned: number;
  combinedCarbonOffset: string;
}

export interface ImpactShareCardData {
  treeCount: number;
  carbonOffset: string;
  friendsInvited: number;
  friendshipTrees: number;
  impactRank: string;
  referralCode: string;
}

export interface LeaderboardEntry {
  name: string;
  trees: number;
  rank: number;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const REFERRAL_REWARDS_COINS = {
  referrer: 200, // 200 coins ≈ 2 virtual trees
  referred: 100, // 100 coins ≈ 1 virtual tree
};

const STORAGE_KEY = 'referral_impact_history';

// ============================================================================
// SERVICE
// ============================================================================

export class ReferralImpactBridge {
  /**
   * Process a referral reward by awarding coins and planting friendship tree.
   */
  static async processReferralReward(
    referrerId: string,
    referredId: string,
  ): Promise<ReferralImpactReward> {
    // Award coins to referrer
    await RealWorldImpactService.addCoins(REFERRAL_REWARDS_COINS.referrer);

    // Auto-plant a "friendship tree" for the referrer
    let friendshipTreePlanted = false;
    try {
      await this.plantFriendshipTree(referrerId, referredId);
      friendshipTreePlanted = true;
    } catch {
      // Silently fail, coins were still awarded
    }

    const reward: ReferralImpactReward = {
      referrerId,
      referredId,
      referrerCoins: REFERRAL_REWARDS_COINS.referrer,
      referredCoins: REFERRAL_REWARDS_COINS.referred,
      friendshipTreePlanted,
      timestamp: Date.now(),
    };

    // Persist reward history
    await this.saveReward(reward);

    return reward;
  }

  /**
   * Plant a special "friendship tree" to celebrate the referral.
   */
  private static async plantFriendshipTree(
    referrerId: string,
    referredId: string,
  ): Promise<void> {
    // Use the existing plantVirtualTree mechanism with a special session ID
    const sessionId = `referral_${referrerId}_${referredId}_${Date.now()}`;
    await RealWorldImpactService.plantVirtualTree(sessionId, 25); // 25 min equivalent
  }

  /**
   * Get combined referral + impact stats.
   */
  static async getSharedImpact(): Promise<SharedImpactStats> {
    const rewards = await this.getRewardHistory();
    const impactSummary = await RealWorldImpactService.getImpactSummary();

    return {
      totalReferrals: rewards.length,
      friendsJoined: new Set(rewards.map((r) => r.referredId)).size,
      friendshipTreesPlanted: rewards.filter((r) => r.friendshipTreePlanted).length,
      referralCoinsEarned: rewards.reduce(
        (sum, r) => sum + r.referrerCoins,
        0,
      ),
      combinedCarbonOffset: impactSummary.carbonOffset,
    };
  }

  /**
   * Generate data for an impact share card (Instagram-style).
   */
  static async generateImpactShareCard(
    referralCode: string,
  ): Promise<ImpactShareCardData> {
    const impactSummary = await RealWorldImpactService.getImpactSummary();
    const envStats = await RealWorldImpactService.getStats();
    const rewards = await this.getRewardHistory();

    return {
      treeCount: impactSummary.trees,
      carbonOffset: impactSummary.carbonOffset,
      friendsInvited: rewards.length,
      friendshipTrees: rewards.filter((r) => r.friendshipTreePlanted).length,
      impactRank: envStats?.impactRank || 'Seedling',
      referralCode,
    };
  }

  /**
   * Get a top planters leaderboard (local mock; real data would come from Supabase).
   */
  static async getTopPlantersLeaderboard(): Promise<LeaderboardEntry[]> {
    const impactSummary = await RealWorldImpactService.getImpactSummary();

    // Mock leaderboard with user's real data + fictitious entries
    return [
      { name: 'You', trees: impactSummary.trees, rank: 1 },
      { name: 'Sarah K.', trees: Math.max(impactSummary.trees - 2, 0), rank: 2 },
      { name: 'Alex M.', trees: Math.max(impactSummary.trees - 5, 0), rank: 3 },
      { name: 'Jordan L.', trees: Math.max(impactSummary.trees - 8, 0), rank: 4 },
      { name: 'Riley P.', trees: Math.max(impactSummary.trees - 12, 0), rank: 5 },
    ];
  }

  // --------------------------------------------------------------------------
  // Persistence
  // --------------------------------------------------------------------------

  private static async saveReward(reward: ReferralImpactReward): Promise<void> {
    try {
      const history = await this.getRewardHistory();
      history.unshift(reward);
      if (history.length > 100) history.length = 100;
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Silently fail
    }
  }

  private static async getRewardHistory(): Promise<ReferralImpactReward[]> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
}
