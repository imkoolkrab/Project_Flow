/**
 * Referral & Growth Engine
 * Viral loop mechanisms for user acquisition and retention
 * Focus on incentivized sharing and social proof
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Share } from 'react-native';
import { featureGating, SubscriptionTier } from './featureGating';

// ============================================================================
// TYPES
// ============================================================================

export interface ReferralCode {
  code: string;
  userId: string;
  createdAt: number;
  uses: number;
}

export interface Referral {
  id: string;
  referrerId: string;
  referredUserId: string;
  referralCode: string;
  status: ReferralStatus;
  createdAt: number;
  convertedAt?: number;
  reward?: ReferralReward;
}

export enum ReferralStatus {
  PENDING = 'pending', // Referred user installed
  ACTIVE = 'active', // Referred user completed activation
  CONVERTED = 'converted', // Referred user subscribed
}

export interface ReferralReward {
  type: 'premium_days' | 'xp' | 'lifetime_discount' | 'coins';
  value: number;
  description: string;
}

export interface ReferralStats {
  totalReferrals: number;
  activeReferrals: number;
  convertedReferrals: number;
  totalRewardsEarned: number;
  premiumDaysEarned: number;
  nextMilestone: ReferralMilestone;
}

export interface ReferralMilestone {
  referralsNeeded: number;
  reward: string;
  progress: number;
}

// ============================================================================
// REFERRAL INCENTIVES
// ============================================================================

const REFERRAL_REWARDS = {
  // Referrer rewards (person who shares)
  referrer: {
    perReferral: {
      type: 'premium_days' as const,
      value: 30, // 1 month free Premium per referral
      description: '1 month free Premium',
    },
    milestone_5: {
      type: 'premium_days' as const,
      value: 90, // 3 months bonus after 5 referrals
      description: 'Bonus: 3 months free Premium',
    },
    milestone_20: {
      type: 'lifetime_discount' as const,
      value: 0, // Lifetime Premium
      description: 'Lifetime Premium',
    },
  },

  // Referred rewards (person who gets referred)
  referred: {
    welcome: {
      type: 'premium_days' as const,
      value: 14, // 14-day trial instead of 7
      description: '14-day free trial (instead of 7)',
    },
  },

  // Coin rewards for referral-impact bridge (tree planting)
  coins: {
    referrer: {
      type: 'coins' as const,
      value: 200, // 200 coins ≈ 2 trees
      description: '200 coins (plant 2 trees)',
    },
    referred: {
      type: 'coins' as const,
      value: 100, // 100 coins ≈ 1 tree
      description: '100 coins (plant 1 tree)',
    },
  },
};

// ============================================================================
// MILESTONES
// ============================================================================

const REFERRAL_MILESTONES = [
  { referrals: 1, reward: '1 month free Premium' },
  { referrals: 5, reward: '3 months free Premium (bonus)' },
  { referrals: 10, reward: '1 year free Premium' },
  { referrals: 20, reward: 'Lifetime Premium' },
];

// ============================================================================
// REFERRAL ENGINE SERVICE
// ============================================================================

class ReferralEngineService {
  private referralCode: ReferralCode | null = null;
  private referrals: Referral[] = [];
  private stats: ReferralStats | null = null;

  async initialize(): Promise<void> {
    await this.loadOrCreateReferralCode();
    await this.loadReferrals();
    await this.calculateStats();

    console.log('✅ Referral Engine initialized');
  }

  // --------------------------------------------------------------------------
  // Referral Code Management
  // --------------------------------------------------------------------------

  async loadOrCreateReferralCode(): Promise<ReferralCode> {
    try {
      const codeJson = await AsyncStorage.getItem('referral_code');

      if (codeJson) {
        this.referralCode = JSON.parse(codeJson);
      } else {
        // Generate new referral code
        this.referralCode = {
          code: this.generateReferralCode(),
          userId: await this.getUserId(),
          createdAt: Date.now(),
          uses: 0,
        };

        await this.saveReferralCode();
      }

      return this.referralCode;
    } catch (error) {
      console.error('Failed to load referral code:', error);
      throw error;
    }
  }

  private async saveReferralCode(): Promise<void> {
    if (this.referralCode) {
      await AsyncStorage.setItem('referral_code', JSON.stringify(this.referralCode));
    }
  }

  private generateReferralCode(): string {
    // Generate 6-character alphanumeric code
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';

    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return code;
  }

  private async getUserId(): Promise<string> {
    let userId = await AsyncStorage.getItem('user_id');

    if (!userId) {
      userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await AsyncStorage.setItem('user_id', userId);
    }

    return userId;
  }

  getReferralCode(): string {
    return this.referralCode?.code || '';
  }

  // --------------------------------------------------------------------------
  // Referral Tracking
  // --------------------------------------------------------------------------

  async loadReferrals(): Promise<Referral[]> {
    try {
      const referralsJson = await AsyncStorage.getItem('referrals');

      if (referralsJson) {
        this.referrals = JSON.parse(referralsJson);
      } else {
        this.referrals = [];
      }

      return this.referrals;
    } catch (error) {
      console.error('Failed to load referrals:', error);
      return [];
    }
  }

  private async saveReferrals(): Promise<void> {
    await AsyncStorage.setItem('referrals', JSON.stringify(this.referrals));
  }

  async trackReferral(referredUserId: string, referralCode: string): Promise<Referral> {
    const referral: Referral = {
      id: `ref_${Date.now()}`,
      referrerId: this.referralCode?.userId || '',
      referredUserId,
      referralCode,
      status: ReferralStatus.PENDING,
      createdAt: Date.now(),
    };

    this.referrals.push(referral);
    await this.saveReferrals();

    // Increment code uses
    if (this.referralCode) {
      this.referralCode.uses++;
      await this.saveReferralCode();
    }

    console.log('✅ Referral tracked:', referral.id);

    return referral;
  }

  async updateReferralStatus(referralId: string, status: ReferralStatus): Promise<void> {
    const referral = this.referrals.find(r => r.id === referralId);

    if (!referral) return;

    referral.status = status;

    if (status === ReferralStatus.CONVERTED) {
      referral.convertedAt = Date.now();
      await this.grantReferrerReward(referral);
    }

    await this.saveReferrals();
    await this.calculateStats();
  }

  // --------------------------------------------------------------------------
  // Rewards Management
  // --------------------------------------------------------------------------

  async grantReferrerReward(referral: Referral): Promise<void> {
    const reward = REFERRAL_REWARDS.referrer.perReferral;

    // Grant premium days
    const currentSub = await featureGating.loadSubscriptionStatus();
    const expiresAt = currentSub.expiresAt || Date.now();
    const newExpiresAt = expiresAt + (reward.value * 24 * 60 * 60 * 1000);

    await featureGating.updateSubscriptionStatus({
      ...currentSub,
      tier: SubscriptionTier.PREMIUM,
      isActive: true,
      expiresAt: newExpiresAt,
    });

    referral.reward = reward;

    console.log(`✅ Granted ${reward.value} days Premium to referrer`);

    // Check for milestone rewards
    await this.checkMilestoneRewards();
  }

  async grantReferredReward(referredUserId: string): Promise<void> {
    const reward = REFERRAL_REWARDS.referred.welcome;

    // Grant extended trial
    await featureGating.startTrial(SubscriptionTier.PREMIUM, reward.value);

    console.log(`✅ Granted ${reward.value}-day trial to referred user`);
  }

  private async checkMilestoneRewards(): Promise<void> {
    const convertedCount = this.referrals.filter(r => r.status === ReferralStatus.CONVERTED).length;

    // 5 referrals: Bonus 3 months
    if (convertedCount === 5) {
      await this.grantMilestoneReward(REFERRAL_REWARDS.referrer.milestone_5);
    }

    // 20 referrals: Lifetime Premium
    if (convertedCount === 20) {
      await featureGating.updateSubscriptionStatus({
        tier: SubscriptionTier.LIFETIME,
        isActive: true,
        isInTrial: false,
      });

      console.log('🎉 LIFETIME PREMIUM UNLOCKED via referrals!');
    }
  }

  private async grantMilestoneReward(reward: ReferralReward): Promise<void> {
    const currentSub = await featureGating.loadSubscriptionStatus();
    const expiresAt = currentSub.expiresAt || Date.now();
    const newExpiresAt = expiresAt + (reward.value * 24 * 60 * 60 * 1000);

    await featureGating.updateSubscriptionStatus({
      ...currentSub,
      expiresAt: newExpiresAt,
    });

    console.log(`🎁 Milestone reward granted: ${reward.description}`);
  }

  // --------------------------------------------------------------------------
  // Sharing
  // --------------------------------------------------------------------------

  async shareReferralLink(context?: 'general' | 'achievement' | 'streak'): Promise<boolean> {
    const code = this.getReferralCode();
    const referralUrl = `https://flowapp.com/join/${code}`;

    let message = '';

    if (context === 'achievement') {
      message = `I just unlocked an achievement on Flow! Join me and build your focus habit.\n\n${referralUrl}\n\nYou'll get a 14-day free trial (I get 1 month free too 😊)`;
    } else if (context === 'streak') {
      const streak = await AsyncStorage.getItem('current_streak');
      message = `I'm on a ${streak}-day focus streak with Flow! Join me and start building better habits.\n\n${referralUrl}\n\nBoth of us get Premium perks when you join!`;
    } else {
      message = `Check out Flow - the best focus timer app! I've been using it to build deep focus habits.\n\n${referralUrl}\n\nGet 14 days free (vs 7) when you sign up with my link.`;
    }

    try {
      const result = await Share.share({
        message,
        url: referralUrl,
        title: 'Join me on Flow',
      });

      if (result.action === Share.sharedAction) {
        // Track share event
        await this.trackShareEvent(context || 'general');
        return true;
      }

      return false;
    } catch (error) {
      console.error('Share failed:', error);
      return false;
    }
  }

  private async trackShareEvent(context: string): Promise<void> {
    const shares = await AsyncStorage.getItem('referral_shares');
    const count = shares ? parseInt(shares, 10) + 1 : 1;
    await AsyncStorage.setItem('referral_shares', count.toString());

    console.log(`📤 Referral link shared (${context}): ${count} total shares`);
  }

  // --------------------------------------------------------------------------
  // Achievement Sharing
  // --------------------------------------------------------------------------

  async shareAchievement(achievementName: string, stats: { minutes: number; streak: number }): Promise<void> {
    const code = this.getReferralCode();
    const referralUrl = `https://flowapp.com/join/${code}`;

    const message = `🏆 I just earned "${achievementName}" on Flow!\n\n` +
      `📊 Stats: ${stats.minutes} focused minutes | ${stats.streak}-day streak\n\n` +
      `Join me and build your focus habit: ${referralUrl}\n\n` +
      `(You'll get a 14-day free trial!)`;

    await Share.share({
      message,
      url: referralUrl,
      title: `I earned ${achievementName} on Flow!`,
    });

    await this.trackShareEvent('achievement');
  }

  // --------------------------------------------------------------------------
  // Accountability Partner Invites
  // --------------------------------------------------------------------------

  async inviteAccountabilityPartner(): Promise<void> {
    const code = this.getReferralCode();
    const userId = await this.getUserId();
    const referralUrl = `https://flowapp.com/partner/${userId}?ref=${code}`;

    const message = `Hey! I'm using Flow to build a daily focus habit. Want to be my accountability partner? We can compete on streaks and cheer each other on.\n\n` +
      `${referralUrl}\n\n` +
      `Bonus: We both get 1 month free Premium!`;

    await Share.share({
      message,
      url: referralUrl,
      title: 'Be my accountability partner on Flow',
    });

    await this.trackShareEvent('accountability_invite');
  }

  // --------------------------------------------------------------------------
  // Stats & Analytics
  // --------------------------------------------------------------------------

  async calculateStats(): Promise<ReferralStats> {
    const totalReferrals = this.referrals.length;
    const activeReferrals = this.referrals.filter(r => r.status === ReferralStatus.ACTIVE).length;
    const convertedReferrals = this.referrals.filter(r => r.status === ReferralStatus.CONVERTED).length;

    const premiumDaysEarned = convertedReferrals * REFERRAL_REWARDS.referrer.perReferral.value;
    const totalRewardsEarned = premiumDaysEarned;

    const nextMilestone = this.getNextMilestone(convertedReferrals);

    this.stats = {
      totalReferrals,
      activeReferrals,
      convertedReferrals,
      totalRewardsEarned,
      premiumDaysEarned,
      nextMilestone,
    };

    return this.stats;
  }

  private getNextMilestone(currentReferrals: number): ReferralMilestone {
    for (const milestone of REFERRAL_MILESTONES) {
      if (currentReferrals < milestone.referrals) {
        return {
          referralsNeeded: milestone.referrals - currentReferrals,
          reward: milestone.reward,
          progress: (currentReferrals / milestone.referrals) * 100,
        };
      }
    }

    // All milestones completed
    return {
      referralsNeeded: 0,
      reward: 'All milestones completed! 🎉',
      progress: 100,
    };
  }

  getStats(): ReferralStats | null {
    return this.stats;
  }

  getReferrals(): Referral[] {
    return this.referrals;
  }

  // --------------------------------------------------------------------------
  // Redemption (for referred users)
  // --------------------------------------------------------------------------

  async redeemReferralCode(code: string): Promise<boolean> {
    try {
      // TODO: Validate code with backend
      // For now, just grant the reward

      const referredUserId = await this.getUserId();

      // Grant extended trial
      await this.grantReferredReward(referredUserId);

      // Save that this user was referred
      await AsyncStorage.setItem('referred_by_code', code);

      console.log(`✅ Referral code redeemed: ${code}`);
      return true;
    } catch (error) {
      console.error('Failed to redeem referral code:', error);
      return false;
    }
  }

  async wasReferred(): Promise<boolean> {
    const code = await AsyncStorage.getItem('referred_by_code');
    return code !== null;
  }

  async getReferredByCode(): Promise<string | null> {
    return await AsyncStorage.getItem('referred_by_code');
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const referralEngine = new ReferralEngineService();
