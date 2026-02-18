// RevenueCat Service Tests
// Comprehensive tests for payment integration

import { revenueCat, useSubscription, usePurchase } from '../../services/revenuecat';
import { renderHook, act, waitFor } from '@testing-library/react-native';

// Mock react-native-purchases
jest.mock('react-native-purchases', () => ({
  configure: jest.fn().mockResolvedValue(undefined),
  setLogLevel: jest.fn(),
  getCustomerInfo: jest.fn().mockResolvedValue({
    entitlements: {
      active: {},
    },
  }),
  getOfferings: jest.fn().mockResolvedValue({
    current: {
      availablePackages: [
        {
          packageType: 'MONTHLY',
          identifier: '$rc_monthly',
          product: {
            priceString: '$9.99',
            price: 9.99,
            currencyCode: 'USD',
          },
        },
        {
          packageType: 'ANNUAL',
          identifier: '$rc_annual',
          product: {
            priceString: '$99.99',
            price: 99.99,
            currencyCode: 'USD',
          },
        },
      ],
    },
  }),
  purchasePackage: jest.fn(),
  restorePurchases: jest.fn(),
  logIn: jest.fn(),
  logOut: jest.fn(),
  addCustomerInfoUpdateListener: jest.fn(),
  LOG_LEVEL: { DEBUG: 'DEBUG', WARN: 'WARN' },
}));

jest.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));

describe('RevenueCat Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should initialize successfully', async () => {
      await expect(revenueCat.initialize()).resolves.not.toThrow();
    });

    it('should not initialize twice', async () => {
      await revenueCat.initialize();
      await revenueCat.initialize();

      const Purchases = require('react-native-purchases');
      expect(Purchases.configure).toHaveBeenCalledTimes(1);
    });
  });

  describe('subscription status', () => {
    it('should return free status by default', () => {
      const status = revenueCat.getSubscriptionStatus();

      expect(status.isPremium).toBe(false);
      expect(status.isPro).toBe(false);
      expect(status.isLifetime).toBe(false);
      expect(status.activeSubscription).toBeNull();
    });

    it('should detect premium subscription', async () => {
      const Purchases = require('react-native-purchases');
      Purchases.getCustomerInfo.mockResolvedValueOnce({
        entitlements: {
          active: {
            premium: {
              productIdentifier: 'flow_premium_yearly',
              expirationDate: '2025-12-31T00:00:00Z',
              willRenew: true,
            },
          },
        },
      });

      await revenueCat.checkPremiumStatus();
      const status = revenueCat.getSubscriptionStatus();

      expect(status.isPremium).toBe(true);
      expect(status.activeSubscription).toBe('flow_premium_yearly');
    });
  });

  describe('pricing', () => {
    it('should return pricing info', async () => {
      await revenueCat.initialize();
      await revenueCat.getOfferings();

      const pricing = revenueCat.getPricingInfo();

      expect(pricing.monthlyPrice).toBe('$9.99');
      expect(pricing.yearlyPrice).toBe('$99.99');
      expect(pricing.currency).toBe('USD');
    });

    it('should calculate yearly savings', async () => {
      await revenueCat.initialize();
      await revenueCat.getOfferings();

      const pricing = revenueCat.getPricingInfo();

      // (9.99 * 12 - 99.99) / (9.99 * 12) * 100 = ~17%
      expect(parseInt(pricing.yearlySavings)).toBeGreaterThan(0);
    });
  });

  describe('purchases', () => {
    it('should handle successful purchase', async () => {
      const Purchases = require('react-native-purchases');
      Purchases.purchasePackage.mockResolvedValueOnce({
        customerInfo: {
          entitlements: {
            active: {
              premium: { productIdentifier: 'flow_premium_yearly' },
            },
          },
        },
      });

      await revenueCat.initialize();
      const result = await revenueCat.purchaseYearly();

      expect(result.success).toBe(true);
      expect(result.customerInfo).toBeDefined();
    });

    it('should handle user cancellation', async () => {
      const Purchases = require('react-native-purchases');
      Purchases.purchasePackage.mockRejectedValueOnce({ userCancelled: true });

      await revenueCat.initialize();
      const result = await revenueCat.purchaseYearly();

      expect(result.success).toBe(false);
      expect(result.userCancelled).toBe(true);
    });

    it('should handle purchase error', async () => {
      const Purchases = require('react-native-purchases');
      Purchases.purchasePackage.mockRejectedValueOnce(new Error('Payment failed'));

      await revenueCat.initialize();
      const result = await revenueCat.purchaseYearly();

      expect(result.success).toBe(false);
      expect(result.error).toBe('Payment failed');
    });
  });

  describe('restore purchases', () => {
    it('should restore successfully', async () => {
      const Purchases = require('react-native-purchases');
      Purchases.restorePurchases.mockResolvedValueOnce({
        entitlements: {
          active: {
            premium: { productIdentifier: 'flow_premium_yearly' },
          },
        },
      });

      const result = await revenueCat.restorePurchases();

      expect(result.success).toBe(true);
    });

    it('should handle no purchases to restore', async () => {
      const Purchases = require('react-native-purchases');
      Purchases.restorePurchases.mockResolvedValueOnce({
        entitlements: { active: {} },
      });

      const result = await revenueCat.restorePurchases();

      expect(result.success).toBe(false);
      expect(result.error).toBe('No active subscription found');
    });
  });
});

describe('useSubscription hook', () => {
  it('should return subscription status', async () => {
    const { result } = renderHook(() => useSubscription());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.isPremium).toBe(false);
    expect(result.current.isLifetime).toBe(false);
  });
});

describe('usePurchase hook', () => {
  it('should handle purchase flow', async () => {
    const Purchases = require('react-native-purchases');
    Purchases.purchasePackage.mockResolvedValueOnce({
      customerInfo: {
        entitlements: {
          active: { premium: {} },
        },
      },
    });

    const { result } = renderHook(() => usePurchase());

    expect(result.current.purchasing).toBe(false);

    await act(async () => {
      await result.current.purchase('yearly');
    });

    expect(result.current.error).toBeNull();
  });
});
