/**
 * StreakProtectionService — Detects at-risk streaks and orchestrates freeze usage.
 * Coordinates between challengesAndStreaks, featureGating, and notifications.
 */
import { challengesAndStreaks } from './challengesAndStreaks';
import { featureGating, SubscriptionTier } from './featureGating';

export type StreakRiskStatus = 'safe' | 'at_risk' | 'lost';

export interface StreakRiskResult {
  status: StreakRiskStatus;
  currentStreak: number;
  canUseFreeze: boolean;
  freezesAvailable: number;
  userTier: SubscriptionTier;
}

export interface StreakFreezeResult {
  success: boolean;
  freezesRemaining: number;
}

export class StreakProtectionService {
  /**
   * Check if the user's streak is at risk.
   * Called on app foreground / HomeScreen mount.
   */
  static async checkStreakAtRisk(): Promise<StreakRiskResult> {
    await challengesAndStreaks.loadStreakData();

    const currentStreak = challengesAndStreaks.getCurrentStreak();
    const isAtRisk = challengesAndStreaks.isStreakAtRisk();
    const freezeInfo = challengesAndStreaks.getStreakFreezeInfo();
    const tier = featureGating.getCurrentTier();

    let status: StreakRiskStatus = 'safe';

    if (currentStreak === 0) {
      status = 'safe';
    } else if (isAtRisk) {
      status = 'at_risk';
    } else {
      // Check if streak was already lost (last focus date > 1 day ago)
      const streakData = await challengesAndStreaks.loadStreakData();
      if (streakData.currentStreak > 0 && streakData.lastFocusDate) {
        const lastDate = new Date(streakData.lastFocusDate);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - lastDate.getTime()) / (24 * 60 * 60 * 1000));
        if (diffDays > 1) {
          status = 'lost';
        }
      }
    }

    return {
      status,
      currentStreak,
      canUseFreeze: freezeInfo.available > 0 && challengesAndStreaks.canUseStreakFreeze(),
      freezesAvailable: freezeInfo.available,
      userTier: tier,
    };
  }

  /**
   * Attempt to auto-freeze the streak (for premium users).
   */
  static async attemptAutoFreeze(): Promise<StreakFreezeResult> {
    const success = await challengesAndStreaks.useStreakFreeze();
    const freezeInfo = challengesAndStreaks.getStreakFreezeInfo();

    return {
      success,
      freezesRemaining: freezeInfo.available,
    };
  }

  /**
   * Get notification payload for streak-at-risk push notification.
   */
  static getStreakRiskNotificationPayload(streak: number, tier: SubscriptionTier): {
    title: string;
    body: string;
  } {
    if (tier === SubscriptionTier.FREE) {
      return {
        title: `Your ${streak}-day streak is at risk! 🔥`,
        body: 'Upgrade to Premium to save your streak with Streak Freeze!',
      };
    }

    return {
      title: `Your ${streak}-day streak is at risk! 🔥`,
      body: 'Open Flow to use a Streak Freeze and protect your progress.',
    };
  }
}
