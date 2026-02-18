/**
 * Product Analytics & Instrumentation
 * Track key metrics for data-driven product decisions
 * Focus on activation, engagement, monetization, and retention
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// ============================================================================
// TYPES
// ============================================================================

export enum AnalyticsEvent {
  // Lifecycle
  APP_OPENED = 'app_opened',
  APP_BACKGROUNDED = 'app_backgrounded',
  APP_CLOSED = 'app_closed',

  // Onboarding
  ONBOARDING_STARTED = 'onboarding_started',
  ONBOARDING_STEP_COMPLETED = 'onboarding_step_completed',
  ONBOARDING_COMPLETED = 'onboarding_completed',
  ONBOARDING_SKIPPED = 'onboarding_skipped',

  // Sessions
  SESSION_STARTED = 'session_started',
  SESSION_COMPLETED = 'session_completed',
  SESSION_CANCELLED = 'session_cancelled',
  SESSION_PAUSED = 'session_paused',
  SESSION_RESUMED = 'session_resumed',

  // Features
  FEATURE_DISCOVERED = 'feature_discovered',
  FEATURE_USED = 'feature_used',
  FEATURE_LOCKED_ATTEMPTED = 'feature_locked_attempted',

  // Monetization
  PAYWALL_VIEWED = 'paywall_viewed',
  TRIAL_STARTED = 'trial_started',
  SUBSCRIPTION_PURCHASED = 'subscription_purchased',
  SUBSCRIPTION_CANCELLED = 'subscription_cancelled',
  UPGRADE_PROMPT_SHOWN = 'upgrade_prompt_shown',
  UPGRADE_PROMPT_DISMISSED = 'upgrade_prompt_dismissed',
  UPGRADE_PROMPT_ACCEPTED = 'upgrade_prompt_accepted',

  // Engagement
  STREAK_MILESTONE = 'streak_milestone',
  ACHIEVEMENT_UNLOCKED = 'achievement_unlocked',
  DAILY_GOAL_REACHED = 'daily_goal_reached',
  CHALLENGE_COMPLETED = 'challenge_completed',

  // Social
  FOCUS_ROOM_JOINED = 'focus_room_joined',
  FOCUS_ROOM_LEFT = 'focus_room_left',
  ACCOUNTABILITY_PARTNER_ADDED = 'accountability_partner_added',
  SHARED_ACHIEVEMENT = 'shared_achievement',

  // Referral
  REFERRAL_LINK_SHARED = 'referral_link_shared',
  REFERRAL_COMPLETED = 'referral_completed',

  // Retention
  NOTIFICATION_RECEIVED = 'notification_received',
  NOTIFICATION_OPENED = 'notification_opened',
  RETURNED_AFTER_CHURN = 'returned_after_churn',
}

export interface AnalyticsProperties {
  [key: string]: string | number | boolean | undefined;
}

export interface UserProperties {
  userId?: string;
  installDate: number;
  platform: string;
  appVersion: string;
  deviceModel?: string;
  osVersion?: string;
  subscriptionTier: string;
  daysActive: number;
  totalSessions: number;
  currentStreak: number;
  longestStreak: number;
}

// ============================================================================
// KEY METRICS TO TRACK
// ============================================================================

export interface ActivationMetrics {
  timeToFirstSession: number; // milliseconds
  firstSessionCompleted: boolean;
  onboardingCompletionRate: number;
  dau_wau: number; // Daily Active / Weekly Active Users
}

export interface EngagementMetrics {
  sessionsPerWeek: number;
  avgSessionDuration: number;
  completionRate: number;
  featureAdoptionRate: Record<string, number>;
  retentionDay1: number;
  retentionDay7: number;
  retentionDay30: number;
}

export interface MonetizationMetrics {
  freeToTrialConversion: number;
  trialToPaidConversion: number;
  upgradeToPremiumPlus: number;
  ltv: number; // Lifetime value
  arpu: number; // Average revenue per user
}

export interface FunnelStep {
  step: string;
  users: number;
  dropoffRate: number;
}

export interface ConversionFunnel {
  name: string;
  steps: FunnelStep[];
  overallConversion: number;
}

// ============================================================================
// ANALYTICS SERVICE
// ============================================================================

class ProductAnalyticsService {
  private sessionStartTime: number = 0;
  private eventsQueue: Array<{ event: string; properties: AnalyticsProperties; timestamp: number }> = [];
  private userProperties: UserProperties | null = null;
  private isInitialized: boolean = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    await this.loadUserProperties();
    await this.trackAppSession();
    this.isInitialized = true;

    console.log('✅ Product Analytics initialized');
  }

  // --------------------------------------------------------------------------
  // User Properties
  // --------------------------------------------------------------------------

  async loadUserProperties(): Promise<UserProperties> {
    try {
      const propsJson = await AsyncStorage.getItem('analytics_user_properties');

      if (propsJson) {
        this.userProperties = JSON.parse(propsJson);
      } else {
        // First time user
        this.userProperties = {
          installDate: Date.now(),
          platform: Platform.OS,
          appVersion: '1.0.0', // TODO: Get from app.json
          subscriptionTier: 'free',
          daysActive: 0,
          totalSessions: 0,
          currentStreak: 0,
          longestStreak: 0,
        };

        await this.saveUserProperties();
      }

      return this.userProperties;
    } catch (error) {
      console.error('Failed to load user properties:', error);
      throw error;
    }
  }

  async saveUserProperties(): Promise<void> {
    if (this.userProperties) {
      await AsyncStorage.setItem('analytics_user_properties', JSON.stringify(this.userProperties));
    }
  }

  async updateUserProperty(key: keyof UserProperties, value: any): Promise<void> {
    if (this.userProperties) {
      (this.userProperties as any)[key] = value;
      await this.saveUserProperties();
    }
  }

  getUserProperties(): UserProperties | null {
    return this.userProperties;
  }

  // --------------------------------------------------------------------------
  // Event Tracking
  // --------------------------------------------------------------------------

  async track(event: AnalyticsEvent, properties?: AnalyticsProperties): Promise<void> {
    const enrichedProperties = {
      ...properties,
      ...this.userProperties,
      timestamp: Date.now(),
      sessionId: this.sessionStartTime,
    };

    // Add to queue
    this.eventsQueue.push({
      event,
      properties: enrichedProperties,
      timestamp: Date.now(),
    });

    // Log in development
    if (__DEV__) {
      console.log(`📊 Event: ${event}`, properties);
    }

    // Save events periodically
    await this.flushEventsQueue();
  }

  private async flushEventsQueue(): Promise<void> {
    if (this.eventsQueue.length === 0) return;

    try {
      // Save to local storage
      const existingJson = await AsyncStorage.getItem('analytics_events');
      const existing = existingJson ? JSON.parse(existingJson) : [];

      const allEvents = [...existing, ...this.eventsQueue];

      // Keep only last 1000 events
      const recent = allEvents.slice(-1000);

      await AsyncStorage.setItem('analytics_events', JSON.stringify(recent));

      // TODO: Send to analytics backend (Mixpanel, Amplitude, custom)
      // await this.sendToBackend(this.eventsQueue);

      this.eventsQueue = [];
    } catch (error) {
      console.error('Failed to flush events:', error);
    }
  }

  // --------------------------------------------------------------------------
  // App Lifecycle Tracking
  // --------------------------------------------------------------------------

  async trackAppSession(): Promise<void> {
    this.sessionStartTime = Date.now();

    await this.track(AnalyticsEvent.APP_OPENED, {
      source: 'direct', // or 'notification', 'widget', etc.
    });

    // Update days active
    const installDate = this.userProperties?.installDate || Date.now();
    const daysActive = Math.floor((Date.now() - installDate) / (24 * 60 * 60 * 1000));
    await this.updateUserProperty('daysActive', daysActive);
  }

  async trackAppBackgrounded(): Promise<void> {
    const sessionDuration = Date.now() - this.sessionStartTime;

    await this.track(AnalyticsEvent.APP_BACKGROUNDED, {
      sessionDuration,
    });

    await this.flushEventsQueue();
  }

  // --------------------------------------------------------------------------
  // Activation Tracking
  // --------------------------------------------------------------------------

  async trackOnboardingStart(): Promise<void> {
    await this.track(AnalyticsEvent.ONBOARDING_STARTED);
  }

  async trackOnboardingStep(step: number, stepName: string): Promise<void> {
    await this.track(AnalyticsEvent.ONBOARDING_STEP_COMPLETED, {
      step,
      stepName,
    });
  }

  async trackOnboardingComplete(): Promise<void> {
    const timeToComplete = Date.now() - this.sessionStartTime;

    await this.track(AnalyticsEvent.ONBOARDING_COMPLETED, {
      timeToComplete,
    });
  }

  async trackFirstSession(): Promise<void> {
    const timeToFirstSession = Date.now() - (this.userProperties?.installDate || Date.now());

    await this.track(AnalyticsEvent.SESSION_STARTED, {
      isFirstSession: true,
      timeToFirstSession,
    });
  }

  // --------------------------------------------------------------------------
  // Session Tracking
  // --------------------------------------------------------------------------

  async trackSessionStart(mode: string, duration: number): Promise<void> {
    await this.track(AnalyticsEvent.SESSION_STARTED, {
      mode,
      durationMinutes: duration,
    });
  }

  async trackSessionComplete(mode: string, duration: number, actualDuration: number): Promise<void> {
    await this.track(AnalyticsEvent.SESSION_COMPLETED, {
      mode,
      plannedDuration: duration,
      actualDuration,
      completionRate: (actualDuration / duration) * 100,
    });

    // Update total sessions
    if (this.userProperties) {
      this.userProperties.totalSessions++;
      await this.saveUserProperties();
    }
  }

  async trackSessionCancelled(mode: string, timeElapsed: number, reason?: string): Promise<void> {
    await this.track(AnalyticsEvent.SESSION_CANCELLED, {
      mode,
      timeElapsed,
      reason,
    });
  }

  // --------------------------------------------------------------------------
  // Feature Usage Tracking
  // --------------------------------------------------------------------------

  async trackFeatureDiscovered(featureName: string): Promise<void> {
    await this.track(AnalyticsEvent.FEATURE_DISCOVERED, {
      featureName,
    });
  }

  async trackFeatureUsed(featureName: string, context?: string): Promise<void> {
    await this.track(AnalyticsEvent.FEATURE_USED, {
      featureName,
      context,
    });

    // Update feature adoption tracking
    await this.incrementFeatureUsage(featureName);
  }

  async trackFeatureLockedAttempt(featureName: string, trigger: string): Promise<void> {
    await this.track(AnalyticsEvent.FEATURE_LOCKED_ATTEMPTED, {
      featureName,
      trigger,
    });
  }

  private async incrementFeatureUsage(featureName: string): Promise<void> {
    const key = `feature_usage_${featureName}`;
    const current = await AsyncStorage.getItem(key);
    const count = current ? parseInt(current, 10) + 1 : 1;
    await AsyncStorage.setItem(key, count.toString());
  }

  // --------------------------------------------------------------------------
  // Monetization Tracking (Premium Conversion Funnel)
  // --------------------------------------------------------------------------

  async trackPaywallViewed(trigger: string, tier: string): Promise<void> {
    await this.track(AnalyticsEvent.PAYWALL_VIEWED, {
      trigger,
      tier,
    });
  }

  async trackUpgradePromptShown(trigger: string, tier: string): Promise<void> {
    await this.track(AnalyticsEvent.UPGRADE_PROMPT_SHOWN, {
      trigger,
      tier,
    });
  }

  async trackUpgradePromptDismissed(trigger: string, tier: string): Promise<void> {
    await this.track(AnalyticsEvent.UPGRADE_PROMPT_DISMISSED, {
      trigger,
      tier,
    });
  }

  async trackUpgradePromptAccepted(trigger: string, tier: string): Promise<void> {
    await this.track(AnalyticsEvent.UPGRADE_PROMPT_ACCEPTED, {
      trigger,
      tier,
    });
  }

  async trackTrialStarted(tier: string, durationDays: number): Promise<void> {
    await this.track(AnalyticsEvent.TRIAL_STARTED, {
      tier,
      durationDays,
    });
  }

  async trackSubscriptionPurchased(tier: string, price: number, period: string): Promise<void> {
    await this.track(AnalyticsEvent.SUBSCRIPTION_PURCHASED, {
      tier,
      price,
      period,
      daysFromInstall: this.userProperties?.daysActive || 0,
    });

    await this.updateUserProperty('subscriptionTier', tier);
  }

  async trackSubscriptionCancelled(tier: string, reason?: string): Promise<void> {
    await this.track(AnalyticsEvent.SUBSCRIPTION_CANCELLED, {
      tier,
      reason,
      daysSubscribed: 0, // TODO: Calculate
    });
  }

  // --------------------------------------------------------------------------
  // Engagement Tracking
  // --------------------------------------------------------------------------

  async trackStreakMilestone(days: number): Promise<void> {
    await this.track(AnalyticsEvent.STREAK_MILESTONE, {
      streakDays: days,
    });

    await this.updateUserProperty('currentStreak', days);

    if (days > (this.userProperties?.longestStreak || 0)) {
      await this.updateUserProperty('longestStreak', days);
    }
  }

  async trackAchievementUnlocked(achievementId: string, achievementName: string, xp: number): Promise<void> {
    await this.track(AnalyticsEvent.ACHIEVEMENT_UNLOCKED, {
      achievementId,
      achievementName,
      xp,
    });
  }

  async trackDailyGoalReached(goal: number, actual: number): Promise<void> {
    await this.track(AnalyticsEvent.DAILY_GOAL_REACHED, {
      goal,
      actual,
      overachievement: actual - goal,
    });
  }

  // --------------------------------------------------------------------------
  // Social Tracking
  // --------------------------------------------------------------------------

  async trackFocusRoomJoined(roomId: string, roomName: string, participants: number): Promise<void> {
    await this.track(AnalyticsEvent.FOCUS_ROOM_JOINED, {
      roomId,
      roomName,
      participants,
    });
  }

  async trackSharedAchievement(platform: string, achievementName: string): Promise<void> {
    await this.track(AnalyticsEvent.SHARED_ACHIEVEMENT, {
      platform,
      achievementName,
    });
  }

  // --------------------------------------------------------------------------
  // Referral Tracking
  // --------------------------------------------------------------------------

  async trackReferralShared(method: string): Promise<void> {
    await this.track(AnalyticsEvent.REFERRAL_LINK_SHARED, {
      method,
    });
  }

  async trackReferralCompleted(referredUserId: string): Promise<void> {
    await this.track(AnalyticsEvent.REFERRAL_COMPLETED, {
      referredUserId,
    });
  }

  // --------------------------------------------------------------------------
  // Retention Tracking
  // --------------------------------------------------------------------------

  async trackNotificationReceived(type: string): Promise<void> {
    await this.track(AnalyticsEvent.NOTIFICATION_RECEIVED, {
      type,
    });
  }

  async trackNotificationOpened(type: string): Promise<void> {
    await this.track(AnalyticsEvent.NOTIFICATION_OPENED, {
      type,
    });
  }

  async trackReturnAfterChurn(daysSinceLastSession: number): Promise<void> {
    await this.track(AnalyticsEvent.RETURNED_AFTER_CHURN, {
      daysSinceLastSession,
    });
  }

  // --------------------------------------------------------------------------
  // Metrics Calculation
  // --------------------------------------------------------------------------

  async calculateActivationMetrics(): Promise<ActivationMetrics> {
    const events = await this.getStoredEvents();
    const openEvents = events.filter(e => e.event === AnalyticsEvent.APP_OPENED);
    const sessionEvents = events.filter(e => e.event === AnalyticsEvent.SESSION_STARTED);

    const firstSession = sessionEvents[0];
    const installDate = this.userProperties?.installDate || Date.now();

    const timeToFirstSession = firstSession
      ? firstSession.timestamp - installDate
      : 0;

    const firstSessionCompleted = events.some(e => e.event === AnalyticsEvent.SESSION_COMPLETED);

    return {
      timeToFirstSession,
      firstSessionCompleted,
      onboardingCompletionRate: 0, // TODO: Calculate from cohort data
      dau_wau: 0, // TODO: Calculate from server-side data
    };
  }

  async calculateEngagementMetrics(): Promise<Partial<EngagementMetrics>> {
    const events = await this.getStoredEvents();
    const completedSessions = events.filter(e => e.event === AnalyticsEvent.SESSION_COMPLETED);

    const totalDuration = completedSessions.reduce((sum, e) => {
      return sum + (e.properties.actualDuration as number || 0);
    }, 0);

    const avgSessionDuration = completedSessions.length > 0
      ? totalDuration / completedSessions.length
      : 0;

    return {
      avgSessionDuration,
      completionRate: 0, // TODO: Calculate
      sessionsPerWeek: 0, // TODO: Calculate from time-windowed data
    };
  }

  async getPremiumConversionFunnel(): Promise<ConversionFunnel> {
    const events = await this.getStoredEvents();

    const steps: FunnelStep[] = [
      {
        step: 'Limit Hit',
        users: events.filter(e => e.event === AnalyticsEvent.FEATURE_LOCKED_ATTEMPTED).length,
        dropoffRate: 0,
      },
      {
        step: 'Paywall Viewed',
        users: events.filter(e => e.event === AnalyticsEvent.PAYWALL_VIEWED).length,
        dropoffRate: 0,
      },
      {
        step: 'Trial Started',
        users: events.filter(e => e.event === AnalyticsEvent.TRIAL_STARTED).length,
        dropoffRate: 0,
      },
      {
        step: 'Subscription Purchased',
        users: events.filter(e => e.event === AnalyticsEvent.SUBSCRIPTION_PURCHASED).length,
        dropoffRate: 0,
      },
    ];

    // Calculate dropoff rates
    for (let i = 1; i < steps.length; i++) {
      const prevUsers = steps[i - 1].users;
      const currentUsers = steps[i].users;

      steps[i].dropoffRate = prevUsers > 0
        ? ((prevUsers - currentUsers) / prevUsers) * 100
        : 0;
    }

    const overallConversion = steps[0].users > 0
      ? (steps[steps.length - 1].users / steps[0].users) * 100
      : 0;

    return {
      name: 'Premium Conversion',
      steps,
      overallConversion,
    };
  }

  // --------------------------------------------------------------------------
  // Data Export
  // --------------------------------------------------------------------------

  private async getStoredEvents(): Promise<Array<{ event: string; properties: AnalyticsProperties; timestamp: number }>> {
    try {
      const eventsJson = await AsyncStorage.getItem('analytics_events');
      return eventsJson ? JSON.parse(eventsJson) : [];
    } catch (error) {
      console.error('Failed to get stored events:', error);
      return [];
    }
  }

  async exportAnalytics(): Promise<string> {
    const events = await this.getStoredEvents();
    const userProps = this.userProperties;

    return JSON.stringify({
      userProperties: userProps,
      events,
      exportedAt: Date.now(),
    }, null, 2);
  }

  async clearAnalytics(): Promise<void> {
    await AsyncStorage.removeItem('analytics_events');
    await AsyncStorage.removeItem('analytics_user_properties');
    this.eventsQueue = [];
    this.userProperties = null;
    console.log('✅ Analytics data cleared');
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const productAnalytics = new ProductAnalyticsService();
