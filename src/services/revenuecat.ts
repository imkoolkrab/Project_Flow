// RevenueCat Payment Integration Service
// Production-ready subscription management for $99/year premium

import Purchases, {
  PurchasesOffering,
  PurchasesPackage,
  CustomerInfo,
  PurchasesEntitlementInfo,
  LOG_LEVEL,
} from 'react-native-purchases';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================================================
// CONFIGURATION
// ============================================================================

const REVENUECAT_API_KEYS = {
  ios: 'appl_YOUR_IOS_API_KEY', // Replace with actual key
  android: 'goog_YOUR_ANDROID_API_KEY', // Replace with actual key
};

// Entitlement IDs configured in RevenueCat dashboard
export const ENTITLEMENTS = {
  PREMIUM: 'premium',
  PRO: 'pro',
  LIFETIME: 'lifetime',
} as const;

// Product IDs configured in App Store Connect / Google Play Console
export const PRODUCT_IDS = {
  MONTHLY: 'flow_premium_monthly',
  YEARLY: 'flow_premium_yearly',
  LIFETIME: 'flow_lifetime',
} as const;

// Offering IDs
export const OFFERING_IDS = {
  DEFAULT: 'default',
  SALE: 'holiday_sale',
  TRIAL: 'free_trial',
} as const;

// ============================================================================
// TYPES
// ============================================================================

export interface SubscriptionStatus {
  isPremium: boolean;
  isPro: boolean;
  isLifetime: boolean;
  activeSubscription: string | null;
  expirationDate: Date | null;
  willRenew: boolean;
  isInTrial: boolean;
  trialEndDate: Date | null;
}

export interface PricingInfo {
  monthlyPrice: string;
  yearlyPrice: string;
  lifetimePrice: string;
  yearlySavings: string;
  currency: string;
}

export interface PurchaseResult {
  success: boolean;
  customerInfo?: CustomerInfo;
  error?: string;
  userCancelled?: boolean;
}

// ============================================================================
// REVENUECAT SERVICE CLASS
// ============================================================================

class RevenueCatService {
  private initialized = false;
  private customerInfo: CustomerInfo | null = null;
  private offerings: PurchasesOffering | null = null;
  private listeners: Set<(status: SubscriptionStatus) => void> = new Set();

  // --------------------------------------------------------------------------
  // INITIALIZATION
  // --------------------------------------------------------------------------

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // Configure RevenueCat
      const apiKey = Platform.OS === 'ios'
        ? REVENUECAT_API_KEYS.ios
        : REVENUECAT_API_KEYS.android;

      Purchases.setLogLevel(LOG_LEVEL.DEBUG); // Change to WARN for production

      await Purchases.configure({ apiKey });

      // Set up customer info listener
      Purchases.addCustomerInfoUpdateListener((info) => {
        this.customerInfo = info;
        this.notifyListeners();
      });

      // Get initial customer info
      this.customerInfo = await Purchases.getCustomerInfo();

      // Fetch offerings
      const offerings = await Purchases.getOfferings();
      this.offerings = offerings.current;

      this.initialized = true;
      console.log('[RevenueCat] Initialized successfully');
    } catch (error) {
      console.error('[RevenueCat] Initialization failed:', error);
      throw error;
    }
  }

  // --------------------------------------------------------------------------
  // USER IDENTIFICATION
  // --------------------------------------------------------------------------

  async identifyUser(userId: string): Promise<void> {
    try {
      const { customerInfo } = await Purchases.logIn(userId);
      this.customerInfo = customerInfo;
      this.notifyListeners();
      console.log('[RevenueCat] User identified:', userId);
    } catch (error) {
      console.error('[RevenueCat] User identification failed:', error);
      throw error;
    }
  }

  async logoutUser(): Promise<void> {
    try {
      const { customerInfo } = await Purchases.logOut();
      this.customerInfo = customerInfo;
      this.notifyListeners();
      console.log('[RevenueCat] User logged out');
    } catch (error) {
      console.error('[RevenueCat] Logout failed:', error);
      throw error;
    }
  }

  // --------------------------------------------------------------------------
  // SUBSCRIPTION STATUS
  // --------------------------------------------------------------------------

  getSubscriptionStatus(): SubscriptionStatus {
    if (!this.customerInfo) {
      return {
        isPremium: false,
        isPro: false,
        isLifetime: false,
        activeSubscription: null,
        expirationDate: null,
        willRenew: false,
        isInTrial: false,
        trialEndDate: null,
      };
    }

    const entitlements = this.customerInfo.entitlements.active;
    const premiumEntitlement = entitlements[ENTITLEMENTS.PREMIUM];
    const proEntitlement = entitlements[ENTITLEMENTS.PRO];
    const lifetimeEntitlement = entitlements[ENTITLEMENTS.LIFETIME];

    const isPremium = !!premiumEntitlement || !!proEntitlement || !!lifetimeEntitlement;
    const isPro = !!proEntitlement || !!lifetimeEntitlement;
    const isLifetime = !!lifetimeEntitlement;

    // Get active entitlement for expiration info
    const activeEntitlement = lifetimeEntitlement || proEntitlement || premiumEntitlement;

    return {
      isPremium,
      isPro,
      isLifetime,
      activeSubscription: activeEntitlement?.productIdentifier || null,
      expirationDate: activeEntitlement?.expirationDate
        ? new Date(activeEntitlement.expirationDate)
        : null,
      willRenew: activeEntitlement?.willRenew ?? false,
      isInTrial: activeEntitlement?.periodType === 'TRIAL',
      trialEndDate: activeEntitlement?.periodType === 'TRIAL' && activeEntitlement.expirationDate
        ? new Date(activeEntitlement.expirationDate)
        : null,
    };
  }

  async checkPremiumStatus(): Promise<boolean> {
    try {
      const customerInfo = await Purchases.getCustomerInfo();
      this.customerInfo = customerInfo;
      return this.getSubscriptionStatus().isPremium;
    } catch (error) {
      console.error('[RevenueCat] Failed to check premium status:', error);
      return false;
    }
  }

  // --------------------------------------------------------------------------
  // OFFERINGS & PRICING
  // --------------------------------------------------------------------------

  async getOfferings(): Promise<PurchasesOffering | null> {
    try {
      const offerings = await Purchases.getOfferings();
      this.offerings = offerings.current;
      return this.offerings;
    } catch (error) {
      console.error('[RevenueCat] Failed to get offerings:', error);
      return null;
    }
  }

  getPricingInfo(): PricingInfo {
    const packages = this.offerings?.availablePackages || [];

    const monthlyPackage = packages.find(
      (p) => p.packageType === 'MONTHLY' || p.identifier === '$rc_monthly'
    );
    const yearlyPackage = packages.find(
      (p) => p.packageType === 'ANNUAL' || p.identifier === '$rc_annual'
    );
    const lifetimePackage = packages.find(
      (p) => p.packageType === 'LIFETIME' || p.identifier === '$rc_lifetime'
    );

    const monthlyPrice = monthlyPackage?.product.priceString || '$9.99';
    const yearlyPrice = yearlyPackage?.product.priceString || '$99.99';
    const lifetimePrice = lifetimePackage?.product.priceString || '$199.99';

    // Calculate savings
    const monthlyValue = monthlyPackage?.product.price || 9.99;
    const yearlyValue = yearlyPackage?.product.price || 99.99;
    const yearlySavings = Math.round(((monthlyValue * 12 - yearlyValue) / (monthlyValue * 12)) * 100);

    return {
      monthlyPrice,
      yearlyPrice,
      lifetimePrice,
      yearlySavings: `${yearlySavings}%`,
      currency: monthlyPackage?.product.currencyCode || 'USD',
    };
  }

  getPackages(): PurchasesPackage[] {
    return this.offerings?.availablePackages || [];
  }

  // --------------------------------------------------------------------------
  // PURCHASES
  // --------------------------------------------------------------------------

  async purchasePackage(packageToPurchase: PurchasesPackage): Promise<PurchaseResult> {
    try {
      const { customerInfo } = await Purchases.purchasePackage(packageToPurchase);
      this.customerInfo = customerInfo;
      this.notifyListeners();

      const isPremium = this.getSubscriptionStatus().isPremium;

      return {
        success: isPremium,
        customerInfo,
      };
    } catch (error: any) {
      if (error.userCancelled) {
        return {
          success: false,
          userCancelled: true,
        };
      }

      console.error('[RevenueCat] Purchase failed:', error);
      return {
        success: false,
        error: error.message || 'Purchase failed',
      };
    }
  }

  async purchaseMonthly(): Promise<PurchaseResult> {
    const packages = this.getPackages();
    const monthlyPackage = packages.find(
      (p) => p.packageType === 'MONTHLY' || p.identifier === '$rc_monthly'
    );

    if (!monthlyPackage) {
      return { success: false, error: 'Monthly package not found' };
    }

    return this.purchasePackage(monthlyPackage);
  }

  async purchaseYearly(): Promise<PurchaseResult> {
    const packages = this.getPackages();
    const yearlyPackage = packages.find(
      (p) => p.packageType === 'ANNUAL' || p.identifier === '$rc_annual'
    );

    if (!yearlyPackage) {
      return { success: false, error: 'Yearly package not found' };
    }

    return this.purchasePackage(yearlyPackage);
  }

  async purchaseLifetime(): Promise<PurchaseResult> {
    const packages = this.getPackages();
    const lifetimePackage = packages.find(
      (p) => p.packageType === 'LIFETIME' || p.identifier === '$rc_lifetime'
    );

    if (!lifetimePackage) {
      return { success: false, error: 'Lifetime package not found' };
    }

    return this.purchasePackage(lifetimePackage);
  }

  // --------------------------------------------------------------------------
  // RESTORE PURCHASES
  // --------------------------------------------------------------------------

  async restorePurchases(): Promise<PurchaseResult> {
    try {
      const customerInfo = await Purchases.restorePurchases();
      this.customerInfo = customerInfo;
      this.notifyListeners();

      const isPremium = this.getSubscriptionStatus().isPremium;

      return {
        success: isPremium,
        customerInfo,
        error: isPremium ? undefined : 'No active subscription found',
      };
    } catch (error: any) {
      console.error('[RevenueCat] Restore failed:', error);
      return {
        success: false,
        error: error.message || 'Failed to restore purchases',
      };
    }
  }

  // --------------------------------------------------------------------------
  // PROMOTIONAL OFFERS
  // --------------------------------------------------------------------------

  async applyPromoCode(code: string): Promise<PurchaseResult> {
    // RevenueCat handles promo codes through the native UI
    // This is mainly for tracking/analytics
    try {
      // On iOS, promo codes are entered through App Store
      // On Android, they go through Play Store
      if (Platform.OS === 'ios') {
        await Purchases.presentCodeRedemptionSheet();
      }

      // Re-fetch customer info after promo
      const customerInfo = await Purchases.getCustomerInfo();
      this.customerInfo = customerInfo;
      this.notifyListeners();

      return {
        success: this.getSubscriptionStatus().isPremium,
        customerInfo,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to apply promo code',
      };
    }
  }

  // --------------------------------------------------------------------------
  // SUBSCRIPTION MANAGEMENT
  // --------------------------------------------------------------------------

  async getManagementURL(): Promise<string | null> {
    try {
      const customerInfo = await Purchases.getCustomerInfo();
      return customerInfo.managementURL;
    } catch (error) {
      console.error('[RevenueCat] Failed to get management URL:', error);
      return null;
    }
  }

  // --------------------------------------------------------------------------
  // LISTENERS
  // --------------------------------------------------------------------------

  addStatusListener(listener: (status: SubscriptionStatus) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    const status = this.getSubscriptionStatus();
    this.listeners.forEach((listener) => listener(status));
  }

  // --------------------------------------------------------------------------
  // ANALYTICS & ATTRIBUTION
  // --------------------------------------------------------------------------

  async setAttributes(attributes: Record<string, string>): Promise<void> {
    try {
      for (const [key, value] of Object.entries(attributes)) {
        await Purchases.setAttributes({ [key]: value });
      }
    } catch (error) {
      console.error('[RevenueCat] Failed to set attributes:', error);
    }
  }

  async setEmail(email: string): Promise<void> {
    try {
      await Purchases.setEmail(email);
    } catch (error) {
      console.error('[RevenueCat] Failed to set email:', error);
    }
  }

  async setDisplayName(name: string): Promise<void> {
    try {
      await Purchases.setDisplayName(name);
    } catch (error) {
      console.error('[RevenueCat] Failed to set display name:', error);
    }
  }

  // For ad attribution
  async setAdId(adId: string): Promise<void> {
    try {
      await Purchases.setAttributes({ '$idfa': adId }); // iOS
      await Purchases.setAttributes({ '$gpsAdId': adId }); // Android
    } catch (error) {
      console.error('[RevenueCat] Failed to set ad ID:', error);
    }
  }

  // For campaign tracking
  async setCampaign(campaign: string, source?: string): Promise<void> {
    try {
      await Purchases.setAttributes({
        '$campaign': campaign,
        ...(source && { '$mediaSource': source }),
      });
    } catch (error) {
      console.error('[RevenueCat] Failed to set campaign:', error);
    }
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const revenueCat = new RevenueCatService();

// ============================================================================
// REACT HOOKS
// ============================================================================

import { useState, useEffect, useCallback } from 'react';

export function useSubscription() {
  const [status, setStatus] = useState<SubscriptionStatus>(revenueCat.getSubscriptionStatus());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        await revenueCat.initialize();
        setStatus(revenueCat.getSubscriptionStatus());
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    init();

    const unsubscribe = revenueCat.addStatusListener(setStatus);
    return unsubscribe;
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      await revenueCat.checkPremiumStatus();
      setStatus(revenueCat.getSubscriptionStatus());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    ...status,
    loading,
    error,
    refresh,
  };
}

export function usePricing() {
  const [pricing, setPricing] = useState<PricingInfo | null>(null);
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPricing = async () => {
      try {
        await revenueCat.initialize();
        await revenueCat.getOfferings();
        setPricing(revenueCat.getPricingInfo());
        setPackages(revenueCat.getPackages());
      } catch (error) {
        console.error('Failed to fetch pricing:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPricing();
  }, []);

  return { pricing, packages, loading };
}

export function usePurchase() {
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const purchase = useCallback(async (
    type: 'monthly' | 'yearly' | 'lifetime'
  ): Promise<PurchaseResult> => {
    setPurchasing(true);
    setError(null);

    try {
      let result: PurchaseResult;

      switch (type) {
        case 'monthly':
          result = await revenueCat.purchaseMonthly();
          break;
        case 'yearly':
          result = await revenueCat.purchaseYearly();
          break;
        case 'lifetime':
          result = await revenueCat.purchaseLifetime();
          break;
      }

      if (!result.success && result.error) {
        setError(result.error);
      }

      return result;
    } catch (err: any) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setPurchasing(false);
    }
  }, []);

  const restore = useCallback(async (): Promise<PurchaseResult> => {
    setPurchasing(true);
    setError(null);

    try {
      const result = await revenueCat.restorePurchases();
      if (!result.success && result.error) {
        setError(result.error);
      }
      return result;
    } catch (err: any) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setPurchasing(false);
    }
  }, []);

  return {
    purchase,
    restore,
    purchasing,
    error,
  };
}

// ============================================================================
// PREMIUM FEATURE GATE
// ============================================================================

export async function requirePremium(): Promise<boolean> {
  try {
    await revenueCat.initialize();
    return revenueCat.getSubscriptionStatus().isPremium;
  } catch {
    return false;
  }
}

// Cache for quick checks
let cachedPremiumStatus: boolean | null = null;

export function isPremiumCached(): boolean {
  return cachedPremiumStatus ?? false;
}

export async function updatePremiumCache(): Promise<boolean> {
  cachedPremiumStatus = await requirePremium();
  return cachedPremiumStatus;
}

export default revenueCat;
