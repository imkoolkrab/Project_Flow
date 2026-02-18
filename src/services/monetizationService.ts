/**
 * Monetization Service - RevenueCat integration for subscriptions
 *
 * Features:
 * - Subscription management
 * - Product offerings
 * - Purchase handling
 * - Restore purchases
 * - Entitlement checking
 * - Analytics tracking
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Subscription tiers
export type SubscriptionTier = 'free' | 'pro' | 'premium';

export interface SubscriptionProduct {
  id: string;
  tier: SubscriptionTier;
  name: string;
  description: string;
  price: string;
  pricePerMonth: string;
  period: 'monthly' | 'yearly' | 'lifetime';
  savings?: string;
  popular?: boolean;
  features: string[];
}

export interface UserSubscription {
  tier: SubscriptionTier;
  productId?: string;
  expiresAt?: Date;
  isActive: boolean;
  willRenew: boolean;
  trialEndsAt?: Date;
  isInTrial: boolean;
}

export interface Entitlement {
  id: string;
  name: string;
  tier: SubscriptionTier;
  features: string[];
}

// Subscription products
export const SUBSCRIPTION_PRODUCTS: SubscriptionProduct[] = [
  {
    id: 'flow_pro_monthly',
    tier: 'pro',
    name: 'Flow Pro',
    description: 'Unlock all focus spaces and quests',
    price: '$4.99',
    pricePerMonth: '$4.99',
    period: 'monthly',
    features: [
      'All 12+ Focus Spaces',
      'Unlimited Quests',
      'Advanced Analytics',
      'Custom Soundscapes',
      'Priority Support',
    ],
  },
  {
    id: 'flow_pro_yearly',
    tier: 'pro',
    name: 'Flow Pro',
    description: 'Unlock all focus spaces and quests',
    price: '$39.99',
    pricePerMonth: '$3.33',
    period: 'yearly',
    savings: 'Save 33%',
    popular: true,
    features: [
      'All 12+ Focus Spaces',
      'Unlimited Quests',
      'Advanced Analytics',
      'Custom Soundscapes',
      'Priority Support',
    ],
  },
  {
    id: 'flow_premium_monthly',
    tier: 'premium',
    name: 'Flow Premium',
    description: 'Complete experience with biometrics & tree planting',
    price: '$9.99',
    pricePerMonth: '$9.99',
    period: 'monthly',
    features: [
      'Everything in Pro',
      'Biometric Integration',
      'Real Tree Planting',
      'AI Smart Scheduling',
      'Family Sharing (up to 5)',
      'Exclusive Spaces',
    ],
  },
  {
    id: 'flow_premium_yearly',
    tier: 'premium',
    name: 'Flow Premium',
    description: 'Complete experience with biometrics & tree planting',
    price: '$79.99',
    pricePerMonth: '$6.67',
    period: 'yearly',
    savings: 'Save 33%',
    features: [
      'Everything in Pro',
      'Biometric Integration',
      'Real Tree Planting',
      'AI Smart Scheduling',
      'Family Sharing (up to 5)',
      'Exclusive Spaces',
    ],
  },
  {
    id: 'flow_premium_lifetime',
    tier: 'premium',
    name: 'Flow Lifetime',
    description: 'One-time purchase, forever access',
    price: '$199.99',
    pricePerMonth: '-',
    period: 'lifetime',
    features: [
      'Everything in Premium',
      'Lifetime Updates',
      'Founding Member Badge',
      'Early Access Features',
      'Direct Developer Access',
    ],
  },
];

// Feature entitlements by tier
export const TIER_ENTITLEMENTS: Record<SubscriptionTier, Entitlement> = {
  free: {
    id: 'free',
    name: 'Free',
    tier: 'free',
    features: [
      'basic_timer',
      'basic_sounds',
      'basic_stats',
      'one_focus_space',
      'daily_streaks',
    ],
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    tier: 'pro',
    features: [
      'all_focus_spaces',
      'all_soundscapes',
      'advanced_analytics',
      'unlimited_quests',
      'custom_themes',
      'export_data',
      'cloud_sync',
    ],
  },
  premium: {
    id: 'premium',
    name: 'Premium',
    tier: 'premium',
    features: [
      'biometrics',
      'tree_planting',
      'ai_scheduling',
      'family_sharing',
      'exclusive_spaces',
      'priority_support',
      'beta_features',
    ],
  },
};

// Feature definitions
export const FEATURE_DEFINITIONS: Record<string, {
  name: string;
  description: string;
  icon: string;
}> = {
  basic_timer: {
    name: 'Basic Timer',
    description: 'Pomodoro-style focus timer',
    icon: '⏱️',
  },
  basic_sounds: {
    name: 'Basic Sounds',
    description: '3 ambient soundscapes',
    icon: '🎵',
  },
  basic_stats: {
    name: 'Basic Stats',
    description: 'Daily focus tracking',
    icon: '📊',
  },
  one_focus_space: {
    name: 'Focus Space',
    description: '1 default focus environment',
    icon: '🏠',
  },
  daily_streaks: {
    name: 'Streaks',
    description: 'Track daily focus streaks',
    icon: '🔥',
  },
  all_focus_spaces: {
    name: 'All Spaces',
    description: '12+ immersive environments',
    icon: '🌍',
  },
  all_soundscapes: {
    name: 'All Sounds',
    description: '50+ soundscapes & music',
    icon: '🎶',
  },
  advanced_analytics: {
    name: 'Analytics',
    description: 'Deep productivity insights',
    icon: '📈',
  },
  unlimited_quests: {
    name: 'Quests',
    description: 'Narrative-driven challenges',
    icon: '⚔️',
  },
  custom_themes: {
    name: 'Themes',
    description: 'Personalize your app',
    icon: '🎨',
  },
  export_data: {
    name: 'Export',
    description: 'Export your data',
    icon: '📤',
  },
  cloud_sync: {
    name: 'Cloud Sync',
    description: 'Sync across devices',
    icon: '☁️',
  },
  biometrics: {
    name: 'Biometrics',
    description: 'Heart rate & HRV tracking',
    icon: '💓',
  },
  tree_planting: {
    name: 'Plant Trees',
    description: 'Real trees planted for you',
    icon: '🌳',
  },
  ai_scheduling: {
    name: 'AI Scheduling',
    description: 'Smart focus recommendations',
    icon: '🤖',
  },
  family_sharing: {
    name: 'Family',
    description: 'Share with up to 5 members',
    icon: '👨‍👩‍👧‍👦',
  },
  exclusive_spaces: {
    name: 'Exclusive',
    description: 'Premium-only environments',
    icon: '✨',
  },
  priority_support: {
    name: 'Support',
    description: 'Priority customer support',
    icon: '🎯',
  },
  beta_features: {
    name: 'Beta',
    description: 'Early access to new features',
    icon: '🚀',
  },
};

export class MonetizationService {
  private static SUBSCRIPTION_KEY = 'userSubscription';
  private static PURCHASES_KEY = 'purchaseHistory';
  private static initialized = false;

  /**
   * Initialize RevenueCat SDK
   * In production, this would configure the actual RevenueCat SDK
   */
  static async initialize(apiKey: string): Promise<void> {
    // In production:
    // await Purchases.configure({ apiKey });

    this.initialized = true;
    console.log('[MonetizationService] Initialized with API key');
  }

  /**
   * Get current user subscription
   */
  static async getSubscription(): Promise<UserSubscription> {
    try {
      const data = await AsyncStorage.getItem(this.SUBSCRIPTION_KEY);
      if (data) {
        const sub = JSON.parse(data);
        // Check if subscription is still active
        if (sub.expiresAt && new Date(sub.expiresAt) < new Date()) {
          return this.getDefaultSubscription();
        }
        return {
          ...sub,
          expiresAt: sub.expiresAt ? new Date(sub.expiresAt) : undefined,
          trialEndsAt: sub.trialEndsAt ? new Date(sub.trialEndsAt) : undefined,
        };
      }
    } catch {}

    return this.getDefaultSubscription();
  }

  /**
   * Get default (free) subscription
   */
  private static getDefaultSubscription(): UserSubscription {
    return {
      tier: 'free',
      isActive: true,
      willRenew: false,
      isInTrial: false,
    };
  }

  /**
   * Check if user has a specific feature
   */
  static async hasFeature(featureId: string): Promise<boolean> {
    const subscription = await this.getSubscription();
    const entitlement = TIER_ENTITLEMENTS[subscription.tier];

    // Check current tier
    if (entitlement.features.includes(featureId)) {
      return true;
    }

    // Check lower tiers (premium includes pro features, pro includes free)
    if (subscription.tier === 'premium') {
      return (
        TIER_ENTITLEMENTS.pro.features.includes(featureId) ||
        TIER_ENTITLEMENTS.free.features.includes(featureId)
      );
    }

    if (subscription.tier === 'pro') {
      return TIER_ENTITLEMENTS.free.features.includes(featureId);
    }

    return false;
  }

  /**
   * Check if user has minimum tier
   */
  static async hasTier(minimumTier: SubscriptionTier): Promise<boolean> {
    const subscription = await this.getSubscription();

    if (minimumTier === 'free') return true;
    if (minimumTier === 'pro') {
      return subscription.tier === 'pro' || subscription.tier === 'premium';
    }
    if (minimumTier === 'premium') {
      return subscription.tier === 'premium';
    }

    return false;
  }

  /**
   * Get available products
   */
  static getProducts(): SubscriptionProduct[] {
    return SUBSCRIPTION_PRODUCTS;
  }

  /**
   * Get products by tier
   */
  static getProductsByTier(tier: SubscriptionTier): SubscriptionProduct[] {
    return SUBSCRIPTION_PRODUCTS.filter(p => p.tier === tier);
  }

  /**
   * Purchase a product
   */
  static async purchase(productId: string): Promise<{
    success: boolean;
    subscription?: UserSubscription;
    error?: string;
  }> {
    const product = SUBSCRIPTION_PRODUCTS.find(p => p.id === productId);
    if (!product) {
      return { success: false, error: 'Product not found' };
    }

    // In production, this would use RevenueCat:
    // try {
    //   const { customerInfo } = await Purchases.purchaseProduct(productId);
    //   return { success: true, subscription: mapCustomerInfo(customerInfo) };
    // } catch (error) {
    //   return { success: false, error: error.message };
    // }

    // Simulated purchase for development
    const expiresAt = new Date();
    if (product.period === 'monthly') {
      expiresAt.setMonth(expiresAt.getMonth() + 1);
    } else if (product.period === 'yearly') {
      expiresAt.setFullYear(expiresAt.getFullYear() + 1);
    } else {
      // Lifetime - set far future date
      expiresAt.setFullYear(expiresAt.getFullYear() + 100);
    }

    const subscription: UserSubscription = {
      tier: product.tier,
      productId: product.id,
      expiresAt,
      isActive: true,
      willRenew: product.period !== 'lifetime',
      isInTrial: false,
    };

    await AsyncStorage.setItem(this.SUBSCRIPTION_KEY, JSON.stringify(subscription));

    // Track purchase
    await this.trackPurchase(product);

    return { success: true, subscription };
  }

  /**
   * Start free trial
   */
  static async startTrial(tier: SubscriptionTier = 'pro'): Promise<UserSubscription> {
    const trialDays = 7;
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + trialDays);

    const subscription: UserSubscription = {
      tier,
      isActive: true,
      willRenew: false,
      trialEndsAt,
      isInTrial: true,
    };

    await AsyncStorage.setItem(this.SUBSCRIPTION_KEY, JSON.stringify(subscription));

    return subscription;
  }

  /**
   * Restore purchases
   */
  static async restorePurchases(): Promise<{
    success: boolean;
    subscription?: UserSubscription;
    error?: string;
  }> {
    // In production:
    // try {
    //   const { customerInfo } = await Purchases.restorePurchases();
    //   return { success: true, subscription: mapCustomerInfo(customerInfo) };
    // } catch (error) {
    //   return { success: false, error: error.message };
    // }

    // For development, just return current subscription
    const subscription = await this.getSubscription();
    return { success: true, subscription };
  }

  /**
   * Cancel subscription
   */
  static async cancelSubscription(): Promise<void> {
    const subscription = await this.getSubscription();
    subscription.willRenew = false;
    await AsyncStorage.setItem(this.SUBSCRIPTION_KEY, JSON.stringify(subscription));

    // In production, this would open subscription management:
    // await Purchases.showManageSubscriptions();
  }

  /**
   * Get trial eligibility
   */
  static async isEligibleForTrial(): Promise<boolean> {
    const purchases = await this.getPurchaseHistory();
    // No previous purchases = eligible for trial
    return purchases.length === 0;
  }

  /**
   * Get days remaining in subscription/trial
   */
  static async getDaysRemaining(): Promise<number> {
    const subscription = await this.getSubscription();

    const endDate = subscription.isInTrial
      ? subscription.trialEndsAt
      : subscription.expiresAt;

    if (!endDate) return 0;

    const now = new Date();
    const end = new Date(endDate);
    const diff = end.getTime() - now.getTime();

    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  /**
   * Get subscription status message
   */
  static async getStatusMessage(): Promise<string> {
    const subscription = await this.getSubscription();

    if (subscription.tier === 'free') {
      return 'Free Plan';
    }

    const daysRemaining = await this.getDaysRemaining();

    if (subscription.isInTrial) {
      return `Trial: ${daysRemaining} days left`;
    }

    if (!subscription.willRenew) {
      return `Cancels in ${daysRemaining} days`;
    }

    return `${subscription.tier.charAt(0).toUpperCase()}${subscription.tier.slice(1)} Plan`;
  }

  /**
   * Get features comparison for upgrade prompt
   */
  static getFeatureComparison(
    currentTier: SubscriptionTier,
    targetTier: SubscriptionTier
  ): { gained: string[]; description: string } {
    const currentFeatures = TIER_ENTITLEMENTS[currentTier].features;
    const targetFeatures = TIER_ENTITLEMENTS[targetTier].features;

    // Include lower tier features
    let allTargetFeatures = [...targetFeatures];
    if (targetTier === 'premium') {
      allTargetFeatures = [...allTargetFeatures, ...TIER_ENTITLEMENTS.pro.features];
    }

    const gained = allTargetFeatures.filter(f => !currentFeatures.includes(f));

    const descriptions: Record<string, string> = {
      'free-pro': 'Unlock all focus spaces, quests, and advanced analytics',
      'free-premium': 'Get the complete experience with biometrics and tree planting',
      'pro-premium': 'Add biometrics, AI scheduling, and plant real trees',
    };

    return {
      gained,
      description: descriptions[`${currentTier}-${targetTier}`] || '',
    };
  }

  // Private methods

  private static async trackPurchase(product: SubscriptionProduct): Promise<void> {
    const history = await this.getPurchaseHistory();
    history.push({
      productId: product.id,
      tier: product.tier,
      price: product.price,
      purchasedAt: new Date().toISOString(),
    });
    await AsyncStorage.setItem(this.PURCHASES_KEY, JSON.stringify(history));
  }

  private static async getPurchaseHistory(): Promise<any[]> {
    try {
      const data = await AsyncStorage.getItem(this.PURCHASES_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get promotional offer if available
   */
  static async getPromoOffer(): Promise<{
    available: boolean;
    discount?: string;
    expiresAt?: Date;
    code?: string;
  } | null> {
    // In production, this would check RevenueCat offerings
    // For now, return a simulated offer

    const subscription = await this.getSubscription();
    if (subscription.tier !== 'free') return null;

    return {
      available: true,
      discount: '50%',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      code: 'FLOW50',
    };
  }
}
