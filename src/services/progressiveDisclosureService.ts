/**
 * ProgressiveDisclosureService — Level-based feature gating.
 *
 * Layers on TOP of the existing tier-based gating (featureGating.ts).
 * Features must pass BOTH tier gate AND level gate to be accessible.
 * User level is derived from GamificationEngine (no new storage needed).
 */
import { GamificationEngine, UserLevel } from './gamificationEngine';
import { Feature, featureGating } from './featureGating';

// ============================================================================
// FEATURE UNLOCK THRESHOLDS
// ============================================================================

export interface FeatureUnlock {
  feature: string;
  label: string;
  icon: string;
  requiredLevel: number;
  description: string;
}

const FEATURE_UNLOCKS: FeatureUnlock[] = [
  // Level 1 — Available immediately
  { feature: 'basic_timer', label: 'Basic Timer', icon: '⏱️', requiredLevel: 1, description: 'Focus timer with Pomodoro mode' },
  { feature: 'basic_stats', label: 'Basic Stats', icon: '📊', requiredLevel: 1, description: 'View your session history' },

  // Level 3 — After a few sessions
  { feature: 'breathing_exercises', label: 'Breathing Exercises', icon: '🌬️', requiredLevel: 3, description: '16 guided breathing techniques' },
  { feature: 'custom_sounds', label: 'Custom Sounds', icon: '🎵', requiredLevel: 3, description: 'Ambient soundscapes for focus' },
  { feature: 'streaks', label: 'Streaks & Challenges', icon: '🔥', requiredLevel: 3, description: 'Daily challenges and streak tracking' },

  // Level 5 — Engaged user
  { feature: 'meditation_library', label: 'Meditation Library', icon: '🧘', requiredLevel: 5, description: '30+ guided meditation sessions' },
  { feature: 'analytics', label: 'Focus Analytics', icon: '📈', requiredLevel: 5, description: 'Detailed focus patterns and insights' },
  { feature: 'focus_modes', label: 'All Focus Modes', icon: '🎯', requiredLevel: 5, description: 'Deep Work, Creative, Study, and more' },

  // Level 7 — Regular user
  { feature: 'yoga', label: 'Yoga Sequences', icon: '🧘‍♀️', requiredLevel: 7, description: '13 yoga flow sequences' },
  { feature: 'advanced_focus_modes', label: 'Advanced Modes', icon: '⚡', requiredLevel: 7, description: 'ADHD Focus, Flexible, and Custom modes' },
  { feature: 'focus_dna', label: 'Focus DNA', icon: '🧬', requiredLevel: 7, description: 'Your unique focus personality profile' },

  // Level 10 — Power user
  { feature: 'social_features', label: 'Social Features', icon: '👥', requiredLevel: 10, description: 'Focus battles and leaderboards' },
  { feature: 'focus_rooms', label: 'Focus Rooms', icon: '🏠', requiredLevel: 10, description: 'Co-working rooms with body doubling' },
  { feature: 'weekly_report', label: 'Weekly Report', icon: '📋', requiredLevel: 10, description: 'AI-generated weekly productivity digest' },

  // Level 15 — Expert
  { feature: 'ai_coaching', label: 'AI Focus Coach', icon: '🤖', requiredLevel: 15, description: 'Personalized AI coaching and recommendations' },
  { feature: 'body_doubling', label: 'Body Doubling', icon: '👫', requiredLevel: 15, description: 'Real-time ambient co-working presence' },
  { feature: 'impact', label: 'Real-World Impact', icon: '🌍', requiredLevel: 15, description: 'Plant trees and track environmental impact' },
];

// ============================================================================
// SERVICE
// ============================================================================

export class ProgressiveDisclosureService {
  /**
   * Get the user's current level from the GamificationEngine.
   */
  static async getUserLevel(): Promise<UserLevel> {
    const data = await GamificationEngine.loadGamificationData();
    const totalXP = data?.totalXP ?? 0;
    return GamificationEngine.calculateLevel(totalXP);
  }

  /**
   * Check if a specific feature is unlocked at the given level.
   */
  static isFeatureUnlocked(featureId: string, level: number): boolean {
    const unlock = FEATURE_UNLOCKS.find((u) => u.feature === featureId);
    if (!unlock) return true; // Unknown features are unlocked by default
    return level >= unlock.requiredLevel;
  }

  /**
   * Check if a feature passes BOTH tier gate AND level gate.
   * This is the primary method UI should use.
   */
  static async isFeatureFullyAvailable(featureId: string, tierFeature?: Feature): Promise<boolean> {
    const userLevel = await this.getUserLevel();
    const levelUnlocked = this.isFeatureUnlocked(featureId, userLevel.level);

    if (tierFeature) {
      const tierUnlocked = featureGating.hasAccess(tierFeature);
      return levelUnlocked && tierUnlocked;
    }

    return levelUnlocked;
  }

  /**
   * Get all unlocked features for the current level.
   */
  static getUnlockedFeatures(level: number): FeatureUnlock[] {
    return FEATURE_UNLOCKS.filter((u) => level >= u.requiredLevel);
  }

  /**
   * Get all locked features for the current level.
   */
  static getLockedFeatures(level: number): FeatureUnlock[] {
    return FEATURE_UNLOCKS.filter((u) => level < u.requiredLevel);
  }

  /**
   * Get the next feature(s) that will unlock at the next threshold.
   */
  static getNextUnlock(level: number): { nextLevel: number; features: FeatureUnlock[] } | null {
    const locked = this.getLockedFeatures(level);
    if (locked.length === 0) return null;

    const nextLevel = Math.min(...locked.map((u) => u.requiredLevel));
    const features = locked.filter((u) => u.requiredLevel === nextLevel);

    return { nextLevel, features };
  }

  /**
   * Get features that were just unlocked (for level-up celebrations).
   */
  static getNewlyUnlockedFeatures(previousLevel: number, newLevel: number): FeatureUnlock[] {
    return FEATURE_UNLOCKS.filter(
      (u) => u.requiredLevel > previousLevel && u.requiredLevel <= newLevel
    );
  }

  /**
   * Get all feature unlock definitions.
   */
  static getAllFeatureUnlocks(): FeatureUnlock[] {
    return [...FEATURE_UNLOCKS];
  }

  /**
   * Estimate sessions needed to reach a target level.
   * Based on ~50 XP per session average.
   */
  static estimateSessionsToLevel(currentXP: number, targetLevel: number): number {
    let targetXP = 0;
    for (let i = 1; i < targetLevel; i++) {
      targetXP += 100 * i;
    }
    const xpNeeded = Math.max(0, targetXP - currentXP);
    return Math.ceil(xpNeeded / 50);
  }
}
