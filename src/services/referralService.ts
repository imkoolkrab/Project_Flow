/**
 * Referral Program Service
 *
 * Features:
 * - Unique referral codes/links
 * - Tiered rewards system
 * - Referral tracking and analytics
 * - Premium time rewards
 * - Milestone achievements
 * - Leaderboard for top referrers
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ReferralCode {
  code: string;
  userId: string;
  createdAt: number;
  isActive: boolean;
  customSlug?: string; // e.g., "john-flow"
  shareCount: number;
  clickCount: number;
}

export interface Referral {
  id: string;
  referrerId: string;
  referredUserId: string;
  referralCode: string;
  status: ReferralStatus;
  createdAt: number;
  qualifiedAt?: number;
  rewardedAt?: number;
  reward?: ReferralReward;
}

export type ReferralStatus =
  | 'pending' // User signed up but not qualified
  | 'qualified' // User completed qualifying action
  | 'rewarded' // Reward given to referrer
  | 'expired'; // Didn't qualify in time

export interface ReferralReward {
  type: RewardType;
  value: number;
  description: string;
  expiresAt?: number;
  claimed: boolean;
  claimedAt?: number;
}

export type RewardType =
  | 'premium_days' // Free premium days
  | 'premium_months' // Free premium months
  | 'xp_boost' // XP multiplier for X days
  | 'exclusive_theme' // Unlock exclusive theme
  | 'exclusive_pet' // Unlock exclusive pet
  | 'lifetime_discount'; // Lifetime premium discount %

export interface ReferralTier {
  id: string;
  name: string;
  minReferrals: number;
  icon: string;
  color: string;
  benefits: TierBenefit[];
  badge: string;
}

export interface TierBenefit {
  type: RewardType;
  value: number;
  description: string;
}

export interface ReferralStats {
  totalReferrals: number;
  qualifiedReferrals: number;
  pendingReferrals: number;
  totalRewardsEarned: number; // in premium days equivalent
  currentTier: ReferralTier;
  nextTier: ReferralTier | null;
  referralsToNextTier: number;
  lifetimeValue: number; // estimated revenue from referrals
}

export interface ReferralCampaign {
  id: string;
  name: string;
  description: string;
  startDate: number;
  endDate: number;
  bonusMultiplier: number;
  bonusReward?: Partial<ReferralReward>;
  isActive: boolean;
}

export interface ReferralLeaderboardEntry {
  userId: string;
  displayName: string;
  avatar?: string;
  referralCount: number;
  tier: ReferralTier;
  rank: number;
  isCurrentUser: boolean;
}

// Referral tiers configuration
export const REFERRAL_TIERS: ReferralTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    minReferrals: 0,
    icon: '🌱',
    color: '#6B7280',
    badge: 'Flow Starter',
    benefits: [],
  },
  {
    id: 'bronze',
    name: 'Bronze Advocate',
    minReferrals: 3,
    icon: '🥉',
    color: '#CD7F32',
    badge: 'Bronze Advocate',
    benefits: [
      { type: 'premium_days', value: 7, description: '7 days free premium' },
    ],
  },
  {
    id: 'silver',
    name: 'Silver Champion',
    minReferrals: 10,
    icon: '🥈',
    color: '#C0C0C0',
    badge: 'Silver Champion',
    benefits: [
      { type: 'premium_days', value: 30, description: '1 month free premium' },
      { type: 'exclusive_theme', value: 1, description: 'Exclusive Silver theme' },
    ],
  },
  {
    id: 'gold',
    name: 'Gold Ambassador',
    minReferrals: 25,
    icon: '🥇',
    color: '#FFD700',
    badge: 'Gold Ambassador',
    benefits: [
      { type: 'premium_months', value: 3, description: '3 months free premium' },
      { type: 'exclusive_pet', value: 1, description: 'Exclusive Gold pet' },
      { type: 'xp_boost', value: 1.5, description: '1.5x XP boost permanent' },
    ],
  },
  {
    id: 'platinum',
    name: 'Platinum Elite',
    minReferrals: 50,
    icon: '💎',
    color: '#E5E4E2',
    badge: 'Platinum Elite',
    benefits: [
      { type: 'premium_months', value: 6, description: '6 months free premium' },
      { type: 'exclusive_theme', value: 1, description: 'Exclusive Platinum theme' },
      { type: 'exclusive_pet', value: 1, description: 'Exclusive Diamond pet' },
      { type: 'lifetime_discount', value: 20, description: '20% lifetime discount' },
    ],
  },
  {
    id: 'diamond',
    name: 'Diamond Legend',
    minReferrals: 100,
    icon: '👑',
    color: '#B9F2FF',
    badge: 'Diamond Legend',
    benefits: [
      { type: 'premium_months', value: 12, description: '1 year free premium' },
      { type: 'exclusive_theme', value: 1, description: 'Legendary Diamond theme' },
      { type: 'exclusive_pet', value: 1, description: 'Legendary Phoenix pet' },
      { type: 'lifetime_discount', value: 50, description: '50% lifetime discount' },
      { type: 'xp_boost', value: 2, description: '2x XP boost permanent' },
    ],
  },
];

// Qualifying actions for referral to count
const QUALIFYING_ACTIONS = {
  complete_onboarding: true,
  complete_first_session: true,
  days_active: 3, // Must be active for 3 days
};

// Reward per qualified referral
const BASE_REWARD_DAYS = 7;

export class ReferralService {
  private static CODE_KEY = 'referralCode';
  private static REFERRALS_KEY = 'referrals';
  private static STATS_KEY = 'referralStats';
  private static REWARDS_KEY = 'referralRewards';
  private static CAMPAIGNS_KEY = 'referralCampaigns';

  /**
   * Get or create user's referral code
   */
  static async getReferralCode(userId: string): Promise<ReferralCode> {
    try {
      const data = await AsyncStorage.getItem(`${this.CODE_KEY}_${userId}`);
      if (data) return JSON.parse(data);
    } catch {}

    // Generate new code
    const code = this.generateCode(userId);
    const referralCode: ReferralCode = {
      code,
      userId,
      createdAt: Date.now(),
      isActive: true,
      shareCount: 0,
      clickCount: 0,
    };

    await AsyncStorage.setItem(
      `${this.CODE_KEY}_${userId}`,
      JSON.stringify(referralCode)
    );

    return referralCode;
  }

  /**
   * Create custom referral slug
   */
  static async setCustomSlug(
    userId: string,
    slug: string
  ): Promise<ReferralCode | null> {
    // Validate slug (alphanumeric and hyphens only)
    const validSlug = /^[a-z0-9-]{3,20}$/i.test(slug);
    if (!validSlug) return null;

    // Check if slug is taken
    const isTaken = await this.isSlugTaken(slug);
    if (isTaken) return null;

    const code = await this.getReferralCode(userId);
    code.customSlug = slug.toLowerCase();

    await AsyncStorage.setItem(
      `${this.CODE_KEY}_${userId}`,
      JSON.stringify(code)
    );

    // Index slug for lookups
    await AsyncStorage.setItem(`slug_${slug.toLowerCase()}`, userId);

    return code;
  }

  /**
   * Get referral link
   */
  static getReferralLink(code: ReferralCode): string {
    const baseUrl = 'https://flowapp.co/r/';
    return baseUrl + (code.customSlug || code.code);
  }

  /**
   * Track referral code click
   */
  static async trackClick(codeOrSlug: string): Promise<ReferralCode | null> {
    const code = await this.findCode(codeOrSlug);
    if (!code) return null;

    code.clickCount += 1;
    await AsyncStorage.setItem(
      `${this.CODE_KEY}_${code.userId}`,
      JSON.stringify(code)
    );

    return code;
  }

  /**
   * Track share event
   */
  static async trackShare(
    userId: string,
    platform: 'link' | 'twitter' | 'instagram' | 'whatsapp' | 'other'
  ): Promise<void> {
    const code = await this.getReferralCode(userId);
    code.shareCount += 1;

    await AsyncStorage.setItem(
      `${this.CODE_KEY}_${userId}`,
      JSON.stringify(code)
    );

    console.log(`[Referral] Share tracked: ${platform}`);
  }

  /**
   * Process new signup with referral code
   */
  static async processSignup(
    referralCode: string,
    newUserId: string
  ): Promise<Referral | null> {
    const code = await this.findCode(referralCode);
    if (!code || !code.isActive) return null;

    // Check if user already has a referrer
    const existingReferral = await this.getUserReferrer(newUserId);
    if (existingReferral) return null;

    const referral: Referral = {
      id: `ref_${Date.now()}`,
      referrerId: code.userId,
      referredUserId: newUserId,
      referralCode: code.code,
      status: 'pending',
      createdAt: Date.now(),
    };

    const referrals = await this.getReferrals(code.userId);
    referrals.push(referral);
    await this.saveReferrals(code.userId, referrals);

    // Store for referred user too
    await AsyncStorage.setItem(
      `referredBy_${newUserId}`,
      JSON.stringify({ referrerId: code.userId, referralId: referral.id })
    );

    return referral;
  }

  /**
   * Qualify a referral (user completed required actions)
   */
  static async qualifyReferral(
    referredUserId: string
  ): Promise<Referral | null> {
    const referrerInfo = await this.getUserReferrer(referredUserId);
    if (!referrerInfo) return null;

    const referrals = await this.getReferrals(referrerInfo.referrerId);
    const referral = referrals.find(r => r.id === referrerInfo.referralId);

    if (!referral || referral.status !== 'pending') return null;

    referral.status = 'qualified';
    referral.qualifiedAt = Date.now();

    // Calculate reward
    const activeCampaign = await this.getActiveCampaign();
    const rewardDays = activeCampaign
      ? BASE_REWARD_DAYS * activeCampaign.bonusMultiplier
      : BASE_REWARD_DAYS;

    referral.reward = {
      type: 'premium_days',
      value: rewardDays,
      description: `${rewardDays} days free premium`,
      claimed: false,
    };

    await this.saveReferrals(referrerInfo.referrerId, referrals);

    // Check tier upgrade
    await this.checkTierUpgrade(referrerInfo.referrerId);

    // Notify referrer
    console.log(`[Referral] User ${referrerInfo.referrerId} earned ${rewardDays} days!`);

    return referral;
  }

  /**
   * Claim referral reward
   */
  static async claimReward(
    userId: string,
    referralId: string
  ): Promise<ReferralReward | null> {
    const referrals = await this.getReferrals(userId);
    const referral = referrals.find(r => r.id === referralId);

    if (!referral || !referral.reward || referral.reward.claimed) {
      return null;
    }

    referral.status = 'rewarded';
    referral.rewardedAt = Date.now();
    referral.reward.claimed = true;
    referral.reward.claimedAt = Date.now();

    await this.saveReferrals(userId, referrals);

    // Apply reward
    await this.applyReward(userId, referral.reward);

    return referral.reward;
  }

  /**
   * Get all referrals for user
   */
  static async getReferrals(userId: string): Promise<Referral[]> {
    try {
      const data = await AsyncStorage.getItem(`${this.REFERRALS_KEY}_${userId}`);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get referral statistics
   */
  static async getStats(userId: string): Promise<ReferralStats> {
    const referrals = await this.getReferrals(userId);

    const qualified = referrals.filter(r => r.status === 'qualified' || r.status === 'rewarded');
    const pending = referrals.filter(r => r.status === 'pending');

    const totalRewardsEarned = qualified.reduce(
      (sum, r) => sum + (r.reward?.value || 0),
      0
    );

    // Determine current tier
    const qualifiedCount = qualified.length;
    let currentTier = REFERRAL_TIERS[0];
    let nextTier: ReferralTier | null = REFERRAL_TIERS[1];

    for (let i = REFERRAL_TIERS.length - 1; i >= 0; i--) {
      if (qualifiedCount >= REFERRAL_TIERS[i].minReferrals) {
        currentTier = REFERRAL_TIERS[i];
        nextTier = REFERRAL_TIERS[i + 1] || null;
        break;
      }
    }

    const referralsToNextTier = nextTier
      ? nextTier.minReferrals - qualifiedCount
      : 0;

    return {
      totalReferrals: referrals.length,
      qualifiedReferrals: qualifiedCount,
      pendingReferrals: pending.length,
      totalRewardsEarned,
      currentTier,
      nextTier,
      referralsToNextTier,
      lifetimeValue: qualifiedCount * 50, // Estimated $50 per converted user
    };
  }

  /**
   * Get unclaimed rewards
   */
  static async getUnclaimedRewards(userId: string): Promise<Referral[]> {
    const referrals = await this.getReferrals(userId);
    return referrals.filter(
      r => r.status === 'qualified' && r.reward && !r.reward.claimed
    );
  }

  /**
   * Get referral leaderboard
   */
  static async getLeaderboard(
    currentUserId: string,
    limit: number = 20
  ): Promise<ReferralLeaderboardEntry[]> {
    // In production, this would query a backend
    // For demo, return simulated data

    const currentStats = await this.getStats(currentUserId);

    const leaderboard: ReferralLeaderboardEntry[] = [
      {
        userId: 'user_1',
        displayName: 'FocusKing',
        referralCount: 156,
        tier: REFERRAL_TIERS[5],
        rank: 1,
        isCurrentUser: false,
      },
      {
        userId: 'user_2',
        displayName: 'ProductivityPro',
        referralCount: 89,
        tier: REFERRAL_TIERS[4],
        rank: 2,
        isCurrentUser: false,
      },
      {
        userId: 'user_3',
        displayName: 'DeepWorkMaster',
        referralCount: 67,
        tier: REFERRAL_TIERS[4],
        rank: 3,
        isCurrentUser: false,
      },
      {
        userId: currentUserId,
        displayName: 'You',
        referralCount: currentStats.qualifiedReferrals,
        tier: currentStats.currentTier,
        rank: 42, // Placeholder
        isCurrentUser: true,
      },
    ];

    return leaderboard.slice(0, limit);
  }

  /**
   * Get active referral campaign
   */
  static async getActiveCampaign(): Promise<ReferralCampaign | null> {
    try {
      const data = await AsyncStorage.getItem(this.CAMPAIGNS_KEY);
      const campaigns: ReferralCampaign[] = data ? JSON.parse(data) : [];

      const now = Date.now();
      return campaigns.find(
        c => c.isActive && c.startDate <= now && c.endDate >= now
      ) || null;
    } catch {
      return null;
    }
  }

  /**
   * Create referral campaign (admin function)
   */
  static async createCampaign(
    campaign: Omit<ReferralCampaign, 'id'>
  ): Promise<ReferralCampaign> {
    const data = await AsyncStorage.getItem(this.CAMPAIGNS_KEY);
    const campaigns: ReferralCampaign[] = data ? JSON.parse(data) : [];

    const newCampaign: ReferralCampaign = {
      ...campaign,
      id: `camp_${Date.now()}`,
    };

    campaigns.push(newCampaign);
    await AsyncStorage.setItem(this.CAMPAIGNS_KEY, JSON.stringify(campaigns));

    return newCampaign;
  }

  /**
   * Generate share message
   */
  static getShareMessage(code: ReferralCode, stats: ReferralStats): {
    short: string;
    long: string;
    hashtags: string[];
  } {
    const link = this.getReferralLink(code);

    return {
      short: `Join me on Flow - the focus app that actually works! Use my link for 7 free premium days: ${link}`,
      long: `I've been using Flow to boost my productivity and it's amazing! 🎯\n\n` +
        `I've completed ${stats.qualifiedReferrals * 10}+ focus sessions and earned the ${stats.currentTier.badge} badge.\n\n` +
        `Join with my link and we both get 7 days of premium free:\n${link}\n\n` +
        `#FlowApp #Productivity #FocusTime`,
      hashtags: ['FlowApp', 'Productivity', 'FocusTime', 'DeepWork'],
    };
  }

  /**
   * Get referral milestones
   */
  static getMilestones(qualifiedCount: number): {
    achieved: { count: number; reward: string; icon: string }[];
    next: { count: number; reward: string; icon: string } | null;
  } {
    const milestones = [
      { count: 1, reward: '7 premium days', icon: '🌟' },
      { count: 3, reward: 'Bronze badge + 7 days', icon: '🥉' },
      { count: 5, reward: 'Special theme unlock', icon: '🎨' },
      { count: 10, reward: 'Silver badge + 30 days', icon: '🥈' },
      { count: 25, reward: 'Gold badge + exclusive pet', icon: '🥇' },
      { count: 50, reward: 'Platinum + 50% discount', icon: '💎' },
      { count: 100, reward: 'Diamond Legend status', icon: '👑' },
    ];

    const achieved = milestones.filter(m => m.count <= qualifiedCount);
    const next = milestones.find(m => m.count > qualifiedCount) || null;

    return { achieved, next };
  }

  // Private helpers

  private static generateCode(userId: string): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Avoid confusing chars
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  private static async findCode(codeOrSlug: string): Promise<ReferralCode | null> {
    // Check if it's a custom slug
    const slugUserId = await AsyncStorage.getItem(`slug_${codeOrSlug.toLowerCase()}`);
    if (slugUserId) {
      return this.getReferralCode(slugUserId);
    }

    // Search by code (in production, use backend lookup)
    // For demo, we'll just return null if not found locally
    return null;
  }

  private static async isSlugTaken(slug: string): Promise<boolean> {
    const existing = await AsyncStorage.getItem(`slug_${slug.toLowerCase()}`);
    return !!existing;
  }

  private static async saveReferrals(
    userId: string,
    referrals: Referral[]
  ): Promise<void> {
    await AsyncStorage.setItem(
      `${this.REFERRALS_KEY}_${userId}`,
      JSON.stringify(referrals)
    );
  }

  private static async getUserReferrer(
    userId: string
  ): Promise<{ referrerId: string; referralId: string } | null> {
    try {
      const data = await AsyncStorage.getItem(`referredBy_${userId}`);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  private static async checkTierUpgrade(userId: string): Promise<void> {
    const stats = await this.getStats(userId);

    // Check if user earned new tier benefits
    for (const benefit of stats.currentTier.benefits) {
      // In production, grant the benefit if not already granted
      console.log(`[Referral] User ${userId} earned: ${benefit.description}`);
    }
  }

  private static async applyReward(
    userId: string,
    reward: ReferralReward
  ): Promise<void> {
    // In production, apply reward to user's account
    switch (reward.type) {
      case 'premium_days':
        console.log(`[Referral] Adding ${reward.value} premium days to ${userId}`);
        // await MonetizationService.addPremiumDays(userId, reward.value);
        break;
      case 'premium_months':
        console.log(`[Referral] Adding ${reward.value} premium months to ${userId}`);
        break;
      case 'xp_boost':
        console.log(`[Referral] Activating ${reward.value}x XP boost for ${userId}`);
        break;
      case 'exclusive_theme':
        console.log(`[Referral] Unlocking exclusive theme for ${userId}`);
        break;
      case 'exclusive_pet':
        console.log(`[Referral] Unlocking exclusive pet for ${userId}`);
        break;
      case 'lifetime_discount':
        console.log(`[Referral] Applying ${reward.value}% lifetime discount for ${userId}`);
        break;
    }
  }
}
