/**
 * Feature Gating & Subscription Management
 * Controls access to premium features based on subscription tier
 * Optimized for conversion and user value delivery
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================================================
// SUBSCRIPTION TIERS
// ============================================================================

export enum SubscriptionTier {
  FREE = 'free',
  PREMIUM = 'premium',
  PREMIUM_PLUS = 'premium_plus',
  LIFETIME = 'lifetime',
}

export interface SubscriptionStatus {
  tier: SubscriptionTier;
  isActive: boolean;
  expiresAt?: number;
  trialEndsAt?: number;
  isInTrial: boolean;
  daysRemaining?: number;
}

// ============================================================================
// FEATURE DEFINITIONS
// ============================================================================

export enum Feature {
  // Core features
  UNLIMITED_SESSIONS = 'unlimited_sessions',
  ALL_TIMER_MODES = 'all_timer_modes',
  BASIC_STATS = 'basic_stats',

  // Premium features
  ADVANCED_ANALYTICS = 'advanced_analytics',
  FOCUS_INSIGHTS = 'focus_insights',
  CLOUD_SYNC = 'cloud_sync',
  CALENDAR_INTEGRATION = 'calendar_integration',
  PREMIUM_SOUNDS = 'premium_sounds',
  BINAURAL_BEATS = 'binaural_beats',
  WIDGETS = 'widgets',
  SIRI_SHORTCUTS = 'siri_shortcuts',
  PROJECT_TRACKING = 'project_tracking',
  CUSTOM_THEMES = 'custom_themes',
  EXPORT_DATA = 'export_data',

  // Premium+ features
  AI_FOCUS_COACH = 'ai_focus_coach',
  AI_SCHEDULING = 'ai_scheduling',
  WELLNESS_TRACKING = 'wellness_tracking',
  MEDITATION_LIBRARY = 'meditation_library',
  TEAM_FEATURES = 'team_features',
  FOCUS_ROOMS = 'focus_rooms',
  ACCOUNTABILITY_PARTNERS = 'accountability_partners',
  APPLE_WATCH = 'apple_watch',
  BIOMETRICS = 'biometrics',
  PRIORITY_SUPPORT = 'priority_support',
  BETA_ACCESS = 'beta_access',
}

// ============================================================================
// TIER FEATURE MAP
// ============================================================================

// Define feature lists first to avoid circular reference
const FREE_FEATURES: Feature[] = [
  Feature.BASIC_STATS,
];

const PREMIUM_FEATURES: Feature[] = [
  Feature.BASIC_STATS,
  Feature.UNLIMITED_SESSIONS,
  Feature.ALL_TIMER_MODES,
  Feature.ADVANCED_ANALYTICS,
  Feature.FOCUS_INSIGHTS,
  Feature.CLOUD_SYNC,
  Feature.CALENDAR_INTEGRATION,
  Feature.PREMIUM_SOUNDS,
  Feature.BINAURAL_BEATS,
  Feature.WIDGETS,
  Feature.SIRI_SHORTCUTS,
  Feature.PROJECT_TRACKING,
  Feature.CUSTOM_THEMES,
  Feature.EXPORT_DATA,
];

const PREMIUM_PLUS_FEATURES: Feature[] = [
  // All Premium features
  ...PREMIUM_FEATURES,
  // Plus additional features
  Feature.AI_FOCUS_COACH,
  Feature.AI_SCHEDULING,
  Feature.WELLNESS_TRACKING,
  Feature.MEDITATION_LIBRARY,
  Feature.TEAM_FEATURES,
  Feature.FOCUS_ROOMS,
  Feature.ACCOUNTABILITY_PARTNERS,
  Feature.APPLE_WATCH,
  Feature.BIOMETRICS,
  Feature.PRIORITY_SUPPORT,
  Feature.BETA_ACCESS,
];

const TIER_FEATURES: Record<SubscriptionTier, Feature[]> = {
  [SubscriptionTier.FREE]: FREE_FEATURES,
  [SubscriptionTier.PREMIUM]: PREMIUM_FEATURES,
  [SubscriptionTier.PREMIUM_PLUS]: PREMIUM_PLUS_FEATURES,
  [SubscriptionTier.LIFETIME]: PREMIUM_PLUS_FEATURES,
};

// ============================================================================
// FREE TIER LIMITS
// ============================================================================

export interface FreeTierLimits {
  sessionsPerDay: number;
  timerModes: string[];
  sounds: string[];
  statsHistoryDays: number;
  maxProjects: number;
  cloudSyncEnabled: boolean;
}

export const FREE_TIER_LIMITS: FreeTierLimits = {
  sessionsPerDay: 3,
  timerModes: ['pomodoro'], // Only Pomodoro for free users
  sounds: ['rain', 'white-noise'], // 2 basic sounds
  statsHistoryDays: 7, // Only last 7 days
  maxProjects: 1, // Only 1 project
  cloudSyncEnabled: false,
};

// ============================================================================
// UPGRADE TRIGGERS (When to show paywall)
// ============================================================================

export enum UpgradeTrigger {
  SESSION_LIMIT_REACHED = 'session_limit_reached',
  TIMER_MODE_LOCKED = 'timer_mode_locked',
  SOUND_LOCKED = 'sound_locked',
  ANALYTICS_LOCKED = 'analytics_locked',
  PROJECT_LIMIT_REACHED = 'project_limit_reached',
  CLOUD_SYNC_NEEDED = 'cloud_sync_needed',
  AFTER_7_DAYS = 'after_7_days',
  AFTER_FIRST_WEEK_SUCCESS = 'after_first_week_success',
  TEAM_FEATURE_ATTEMPT = 'team_feature_attempt',
  WELLNESS_FEATURE_ATTEMPT = 'wellness_feature_attempt',
  STREAK_FREEZE_NEEDED = 'streak_freeze_needed',
}

export interface UpgradePrompt {
  trigger: UpgradeTrigger;
  title: string;
  message: string;
  benefits: string[];
  primaryCTA: string;
  secondaryCTA?: string;
  targetTier: SubscriptionTier;
}

// ============================================================================
// UPGRADE PROMPT CONFIGURATIONS
// ============================================================================

export const UPGRADE_PROMPTS: Record<UpgradeTrigger, UpgradePrompt> = {
  [UpgradeTrigger.SESSION_LIMIT_REACHED]: {
    trigger: UpgradeTrigger.SESSION_LIMIT_REACHED,
    title: "You're on fire! 🔥",
    message: "You've completed 3 sessions today. Upgrade to Premium for unlimited sessions.",
    benefits: [
      'Unlimited focus sessions',
      'All 6 timer modes',
      'Advanced analytics & insights',
      '12 premium sounds',
    ],
    primaryCTA: 'Start Free Trial',
    secondaryCTA: 'Maybe Later',
    targetTier: SubscriptionTier.PREMIUM,
  },

  [UpgradeTrigger.TIMER_MODE_LOCKED]: {
    trigger: UpgradeTrigger.TIMER_MODE_LOCKED,
    title: 'Unlock All Timer Modes',
    message: 'Get access to Deep Work, Flow State, Creative, Learning, and Meeting modes.',
    benefits: [
      'Deep Work (90 min)',
      'Flow State (120 min)',
      'Creative Mode (45 min)',
      'Learning Mode (50 min)',
      'Meeting Prep (15 min)',
    ],
    primaryCTA: 'Unlock Premium',
    secondaryCTA: 'Use Pomodoro',
    targetTier: SubscriptionTier.PREMIUM,
  },

  [UpgradeTrigger.ANALYTICS_LOCKED]: {
    trigger: UpgradeTrigger.ANALYTICS_LOCKED,
    title: 'Unlock Your Focus Insights',
    message: 'Discover your peak productivity times and patterns with AI-powered analytics.',
    benefits: [
      'Productivity heatmap',
      'Peak focus time detection',
      'Weekly trends & patterns',
      'AI-powered recommendations',
    ],
    primaryCTA: 'See My Insights',
    secondaryCTA: 'Not Now',
    targetTier: SubscriptionTier.PREMIUM,
  },

  [UpgradeTrigger.AFTER_FIRST_WEEK_SUCCESS]: {
    trigger: UpgradeTrigger.AFTER_FIRST_WEEK_SUCCESS,
    title: '🎉 You Completed Your First Week!',
    message: "You're building a great habit. Unlock Premium to 10x your productivity.",
    benefits: [
      'See your complete progress history',
      'Get AI-powered insights',
      'Sync across all devices',
      'Join focus rooms with others',
    ],
    primaryCTA: 'Unlock Full Potential',
    secondaryCTA: 'Continue Free',
    targetTier: SubscriptionTier.PREMIUM,
  },

  [UpgradeTrigger.TEAM_FEATURE_ATTEMPT]: {
    trigger: UpgradeTrigger.TEAM_FEATURE_ATTEMPT,
    title: 'Focus Better Together',
    message: 'Join Premium+ to access focus rooms and accountability partners.',
    benefits: [
      'Join live focus rooms',
      'Find accountability partners',
      'Compete on leaderboards',
      'Share progress with friends',
    ],
    primaryCTA: 'Upgrade to Premium+',
    secondaryCTA: 'Focus Solo',
    targetTier: SubscriptionTier.PREMIUM_PLUS,
  },

  [UpgradeTrigger.WELLNESS_FEATURE_ATTEMPT]: {
    trigger: UpgradeTrigger.WELLNESS_FEATURE_ATTEMPT,
    title: 'Transform Your Life',
    message: 'Get Premium+ for meditation, mood tracking, and wellness insights.',
    benefits: [
      'Guided meditation library',
      'Mood & energy tracking',
      'Sleep tracking integration',
      'AI wellness coach',
    ],
    primaryCTA: 'Start Transformation',
    secondaryCTA: 'Just Focus',
    targetTier: SubscriptionTier.PREMIUM_PLUS,
  },

  [UpgradeTrigger.SESSION_LIMIT_REACHED]: {
    trigger: UpgradeTrigger.SESSION_LIMIT_REACHED,
    title: "You're on fire! 🔥",
    message: "You've completed 3 sessions today. Upgrade for unlimited sessions.",
    benefits: [
      'Unlimited focus sessions',
      'All 6 timer modes',
      'Advanced analytics',
      '12 premium sounds',
    ],
    primaryCTA: 'Go Unlimited',
    secondaryCTA: 'Continue Tomorrow',
    targetTier: SubscriptionTier.PREMIUM,
  },

  [UpgradeTrigger.SOUND_LOCKED]: {
    trigger: UpgradeTrigger.SOUND_LOCKED,
    title: 'Unlock Premium Sounds',
    message: 'Get access to 12 scientifically-designed ambient soundscapes.',
    benefits: [
      'Ocean waves & thunderstorm',
      'Forest & cafe ambience',
      'Lo-fi & classical music',
      'Binaural beats for deep focus',
    ],
    primaryCTA: 'Unlock Sounds',
    secondaryCTA: 'Use Free Sounds',
    targetTier: SubscriptionTier.PREMIUM,
  },

  [UpgradeTrigger.PROJECT_LIMIT_REACHED]: {
    trigger: UpgradeTrigger.PROJECT_LIMIT_REACHED,
    title: 'Track More Projects',
    message: 'Upgrade to Premium to track unlimited projects and see time distribution.',
    benefits: [
      'Unlimited projects',
      'Time tracking per project',
      'Project analytics',
      'Goal setting & progress',
    ],
    primaryCTA: 'Track Everything',
    secondaryCTA: 'Delete a Project',
    targetTier: SubscriptionTier.PREMIUM,
  },

  [UpgradeTrigger.CLOUD_SYNC_NEEDED]: {
    trigger: UpgradeTrigger.CLOUD_SYNC_NEEDED,
    title: 'Sync Across Devices',
    message: 'Never lose your progress. Upgrade for automatic cloud sync.',
    benefits: [
      'Automatic cloud backup',
      'Sync across all devices',
      'Never lose your data',
      'Access anywhere',
    ],
    primaryCTA: 'Enable Cloud Sync',
    secondaryCTA: 'Local Only',
    targetTier: SubscriptionTier.PREMIUM,
  },

  [UpgradeTrigger.AFTER_7_DAYS]: {
    trigger: UpgradeTrigger.AFTER_7_DAYS,
    title: '7 Days Strong! 💪',
    message: "You've built a solid habit. Ready to take it to the next level?",
    benefits: [
      'Unlock all features',
      '7-day free trial',
      'Cancel anytime',
      'Join 50,000+ premium users',
    ],
    primaryCTA: 'Try Premium Free',
    secondaryCTA: 'Stay Free',
    targetTier: SubscriptionTier.PREMIUM,
  },

  [UpgradeTrigger.STREAK_FREEZE_NEEDED]: {
    trigger: UpgradeTrigger.STREAK_FREEZE_NEEDED,
    title: 'Save Your Streak! 🔥',
    message: "Your streak is about to break! Premium members get streak freezes to protect their progress.",
    benefits: [
      'Up to 3 streak freezes per month',
      'Never lose your progress',
      'Advanced analytics & insights',
      'All premium sounds & themes',
    ],
    primaryCTA: 'Save My Streak',
    secondaryCTA: 'Let It Break',
    targetTier: SubscriptionTier.PREMIUM,
  },
};

// ============================================================================
// FEATURE GATING SERVICE
// ============================================================================

class FeatureGatingService {
  private currentSubscription: SubscriptionStatus | null = null;
  private sessionCountToday: number = 0;
  private lastResetDate: string = '';

  async initialize() {
    await this.loadSubscriptionStatus();
    await this.resetDailyLimitsIfNeeded();
  }

  // --------------------------------------------------------------------------
  // Subscription Management
  // --------------------------------------------------------------------------

  async loadSubscriptionStatus(): Promise<SubscriptionStatus> {
    try {
      const statusJson = await AsyncStorage.getItem('subscription_status');

      if (statusJson) {
        this.currentSubscription = JSON.parse(statusJson);
      } else {
        // Default to free tier
        this.currentSubscription = {
          tier: SubscriptionTier.FREE,
          isActive: true,
          isInTrial: false,
        };
      }

      return this.currentSubscription;
    } catch (error) {
      console.error('Failed to load subscription status:', error);
      return {
        tier: SubscriptionTier.FREE,
        isActive: true,
        isInTrial: false,
      };
    }
  }

  async updateSubscriptionStatus(status: SubscriptionStatus): Promise<void> {
    this.currentSubscription = status;
    await AsyncStorage.setItem('subscription_status', JSON.stringify(status));
  }

  getCurrentTier(): SubscriptionTier {
    return this.currentSubscription?.tier || SubscriptionTier.FREE;
  }

  isSubscriptionActive(): boolean {
    if (!this.currentSubscription) return false;

    // Check if expired
    if (this.currentSubscription.expiresAt) {
      if (Date.now() > this.currentSubscription.expiresAt) {
        return false;
      }
    }

    return this.currentSubscription.isActive;
  }

  isInTrial(): boolean {
    if (!this.currentSubscription) return false;

    if (this.currentSubscription.trialEndsAt) {
      return Date.now() < this.currentSubscription.trialEndsAt;
    }

    return this.currentSubscription.isInTrial;
  }

  // --------------------------------------------------------------------------
  // Feature Access Control
  // --------------------------------------------------------------------------

  hasAccess(feature: Feature): boolean {
    const currentTier = this.getCurrentTier();

    // If not active, only free features
    if (!this.isSubscriptionActive() && currentTier !== SubscriptionTier.FREE) {
      return TIER_FEATURES[SubscriptionTier.FREE].includes(feature);
    }

    const tierFeatures = TIER_FEATURES[currentTier];
    return tierFeatures.includes(feature);
  }

  canAccessFeature(feature: Feature): { allowed: boolean; trigger?: UpgradeTrigger } {
    if (this.hasAccess(feature)) {
      return { allowed: true };
    }

    // Map features to upgrade triggers
    const featureTriggerMap: Partial<Record<Feature, UpgradeTrigger>> = {
      [Feature.UNLIMITED_SESSIONS]: UpgradeTrigger.SESSION_LIMIT_REACHED,
      [Feature.ALL_TIMER_MODES]: UpgradeTrigger.TIMER_MODE_LOCKED,
      [Feature.PREMIUM_SOUNDS]: UpgradeTrigger.SOUND_LOCKED,
      [Feature.ADVANCED_ANALYTICS]: UpgradeTrigger.ANALYTICS_LOCKED,
      [Feature.PROJECT_TRACKING]: UpgradeTrigger.PROJECT_LIMIT_REACHED,
      [Feature.CLOUD_SYNC]: UpgradeTrigger.CLOUD_SYNC_NEEDED,
      [Feature.FOCUS_ROOMS]: UpgradeTrigger.TEAM_FEATURE_ATTEMPT,
      [Feature.WELLNESS_TRACKING]: UpgradeTrigger.WELLNESS_FEATURE_ATTEMPT,
    };

    return {
      allowed: false,
      trigger: featureTriggerMap[feature] || UpgradeTrigger.SESSION_LIMIT_REACHED,
    };
  }

  // --------------------------------------------------------------------------
  // Session Limits (Free Tier)
  // --------------------------------------------------------------------------

  async resetDailyLimitsIfNeeded(): Promise<void> {
    const today = new Date().toDateString();
    const lastReset = await AsyncStorage.getItem('last_limit_reset');

    if (lastReset !== today) {
      this.sessionCountToday = 0;
      await AsyncStorage.setItem('session_count_today', '0');
      await AsyncStorage.setItem('last_limit_reset', today);
    } else {
      const count = await AsyncStorage.getItem('session_count_today');
      this.sessionCountToday = count ? parseInt(count, 10) : 0;
    }
  }

  async canStartSession(): Promise<{ allowed: boolean; reason?: string; trigger?: UpgradeTrigger }> {
    const currentTier = this.getCurrentTier();

    // Premium users have unlimited sessions
    if (currentTier !== SubscriptionTier.FREE) {
      return { allowed: true };
    }

    // Free users have daily limit
    await this.resetDailyLimitsIfNeeded();

    if (this.sessionCountToday >= FREE_TIER_LIMITS.sessionsPerDay) {
      return {
        allowed: false,
        reason: `You've completed ${FREE_TIER_LIMITS.sessionsPerDay} sessions today. Upgrade for unlimited.`,
        trigger: UpgradeTrigger.SESSION_LIMIT_REACHED,
      };
    }

    return { allowed: true };
  }

  async incrementSessionCount(): Promise<void> {
    this.sessionCountToday++;
    await AsyncStorage.setItem('session_count_today', this.sessionCountToday.toString());
  }

  getSessionsRemainingToday(): number {
    const currentTier = this.getCurrentTier();

    if (currentTier !== SubscriptionTier.FREE) {
      return Infinity;
    }

    return Math.max(0, FREE_TIER_LIMITS.sessionsPerDay - this.sessionCountToday);
  }

  // --------------------------------------------------------------------------
  // Upgrade Prompts
  // --------------------------------------------------------------------------

  getUpgradePrompt(trigger: UpgradeTrigger): UpgradePrompt {
    return UPGRADE_PROMPTS[trigger];
  }

  shouldShowUpgradePrompt(trigger: UpgradeTrigger): boolean {
    // Don't show if already premium or premium+
    const currentTier = this.getCurrentTier();
    const targetTier = UPGRADE_PROMPTS[trigger].targetTier;

    if (currentTier === SubscriptionTier.LIFETIME) return false;
    if (currentTier === SubscriptionTier.PREMIUM_PLUS) return false;
    if (currentTier === SubscriptionTier.PREMIUM && targetTier === SubscriptionTier.PREMIUM) return false;

    return true;
  }

  // --------------------------------------------------------------------------
  // Trial Management
  // --------------------------------------------------------------------------

  async startTrial(tier: SubscriptionTier, durationDays: number = 7): Promise<void> {
    const trialEndsAt = Date.now() + (durationDays * 24 * 60 * 60 * 1000);

    await this.updateSubscriptionStatus({
      tier,
      isActive: true,
      trialEndsAt,
      isInTrial: true,
      daysRemaining: durationDays,
    });

    console.log(`✅ Started ${durationDays}-day trial for ${tier}`);
  }

  async convertTrialToPaid(): Promise<void> {
    if (!this.currentSubscription) return;

    await this.updateSubscriptionStatus({
      ...this.currentSubscription,
      isInTrial: false,
      trialEndsAt: undefined,
      // Set expiration to 1 month from now (adjust based on billing)
      expiresAt: Date.now() + (30 * 24 * 60 * 60 * 1000),
    });

    console.log('✅ Trial converted to paid subscription');
  }

  // --------------------------------------------------------------------------
  // Subscription Purchase (Mock - integrate with RevenueCat)
  // --------------------------------------------------------------------------

  async purchaseSubscription(tier: SubscriptionTier): Promise<boolean> {
    try {
      // TODO: Integrate with RevenueCat or Apple/Google billing
      console.log(`🛒 Purchasing ${tier}...`);

      // Mock success
      const expiresAt = tier === SubscriptionTier.LIFETIME
        ? undefined
        : Date.now() + (30 * 24 * 60 * 60 * 1000); // 30 days

      await this.updateSubscriptionStatus({
        tier,
        isActive: true,
        expiresAt,
        isInTrial: false,
      });

      console.log(`✅ Subscription purchased: ${tier}`);
      return true;
    } catch (error) {
      console.error('Purchase failed:', error);
      return false;
    }
  }

  // --------------------------------------------------------------------------
  // Analytics Helpers
  // --------------------------------------------------------------------------

  getSubscriptionAnalytics() {
    return {
      tier: this.getCurrentTier(),
      isActive: this.isSubscriptionActive(),
      isInTrial: this.isInTrial(),
      sessionsToday: this.sessionCountToday,
      sessionsRemaining: this.getSessionsRemainingToday(),
      daysInTier: this.calculateDaysInCurrentTier(),
    };
  }

  private calculateDaysInCurrentTier(): number {
    // TODO: Track when user upgraded and calculate days
    return 0;
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const featureGating = new FeatureGatingService();
