// Purchase Flow Integration Tests
// End-to-end tests for the complete purchase journey

import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { PaywallModal } from '../../components/PremiumGate';
import { revenueCat } from '../../services/revenuecat';

// Mock RevenueCat
jest.mock('react-native-purchases', () => ({
  configure: jest.fn().mockResolvedValue(undefined),
  setLogLevel: jest.fn(),
  getCustomerInfo: jest.fn().mockResolvedValue({
    entitlements: { active: {} },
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
        {
          packageType: 'LIFETIME',
          identifier: 'flow_lifetime',
          product: {
            priceString: '$199.99',
            price: 199.99,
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
  addCustomerInfoUpdateListener: jest.fn(() => ({ remove: jest.fn() })),
  LOG_LEVEL: { DEBUG: 'DEBUG', WARN: 'WARN' },
}));

// Mock analytics
jest.mock('../../services/analytics', () => ({
  trackEvent: jest.fn(),
  trackPurchase: jest.fn(),
  trackScreenView: jest.fn(),
}));

// Mock haptics
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  ImpactFeedbackStyle: { Medium: 'medium' },
  NotificationFeedbackType: { Success: 'success', Error: 'error' },
}));

const Purchases = require('react-native-purchases');
const analytics = require('../../services/analytics');

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <NavigationContainer>{children}</NavigationContainer>
);

describe('Purchase Flow Integration', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    // Initialize RevenueCat
    await revenueCat.initialize();
  });

  describe('Paywall Display', () => {
    it('should display all pricing tiers', async () => {
      const { getByText } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={jest.fn()} />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(getByText('$9.99')).toBeTruthy();
        expect(getByText('$99.99')).toBeTruthy();
        expect(getByText('$199.99')).toBeTruthy();
      });
    });

    it('should track paywall view', async () => {
      render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={jest.fn()} />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(analytics.trackScreenView).toHaveBeenCalledWith('Paywall');
      });
    });

    it('should highlight recommended plan', async () => {
      const { getByTestId } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={jest.fn()} />
        </TestWrapper>
      );

      await waitFor(() => {
        const yearlyOption = getByTestId('yearly-option');
        expect(yearlyOption.props.style).toContainEqual(
          expect.objectContaining({ borderColor: expect.any(String) })
        );
      });
    });
  });

  describe('Successful Purchase', () => {
    it('should complete yearly subscription purchase', async () => {
      Purchases.purchasePackage.mockResolvedValueOnce({
        customerInfo: {
          entitlements: {
            active: {
              premium: {
                productIdentifier: 'flow_premium_yearly',
                expirationDate: '2025-12-31T00:00:00Z',
              },
            },
          },
        },
      });

      const onClose = jest.fn();
      const { getByTestId } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={onClose} />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(getByTestId('yearly-purchase-button')).toBeTruthy();
      });

      await act(async () => {
        fireEvent.press(getByTestId('yearly-purchase-button'));
      });

      await waitFor(() => {
        expect(Purchases.purchasePackage).toHaveBeenCalled();
        expect(analytics.trackPurchase).toHaveBeenCalledWith(
          expect.objectContaining({
            productId: expect.stringContaining('yearly'),
            price: 99.99,
          })
        );
      });
    });

    it('should update subscription status after purchase', async () => {
      Purchases.purchasePackage.mockResolvedValueOnce({
        customerInfo: {
          entitlements: {
            active: {
              premium: { productIdentifier: 'flow_premium_yearly' },
            },
          },
        },
      });

      const { getByTestId } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={jest.fn()} />
        </TestWrapper>
      );

      await act(async () => {
        fireEvent.press(getByTestId('yearly-purchase-button'));
      });

      await waitFor(() => {
        const status = revenueCat.getSubscriptionStatus();
        expect(status.isPremium).toBe(true);
      });
    });

    it('should show success animation', async () => {
      Purchases.purchasePackage.mockResolvedValueOnce({
        customerInfo: {
          entitlements: {
            active: { premium: {} },
          },
        },
      });

      const { getByTestId, queryByTestId } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={jest.fn()} />
        </TestWrapper>
      );

      await act(async () => {
        fireEvent.press(getByTestId('yearly-purchase-button'));
      });

      await waitFor(() => {
        expect(getByTestId('success-animation')).toBeTruthy();
      });
    });

    it('should close modal after successful purchase', async () => {
      Purchases.purchasePackage.mockResolvedValueOnce({
        customerInfo: {
          entitlements: {
            active: { premium: {} },
          },
        },
      });

      const onClose = jest.fn();
      const { getByTestId } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={onClose} />
        </TestWrapper>
      );

      await act(async () => {
        fireEvent.press(getByTestId('yearly-purchase-button'));
      });

      await waitFor(
        () => {
          expect(onClose).toHaveBeenCalled();
        },
        { timeout: 3000 }
      );
    });
  });

  describe('User Cancellation', () => {
    it('should handle user cancelling purchase', async () => {
      Purchases.purchasePackage.mockRejectedValueOnce({
        userCancelled: true,
      });

      const onClose = jest.fn();
      const { getByTestId, queryByText } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={onClose} />
        </TestWrapper>
      );

      await act(async () => {
        fireEvent.press(getByTestId('yearly-purchase-button'));
      });

      await waitFor(() => {
        // Should not show error message for cancellation
        expect(queryByText(/error/i)).toBeNull();
        // Should not close modal
        expect(onClose).not.toHaveBeenCalled();
      });

      expect(analytics.trackEvent).toHaveBeenCalledWith('purchase_cancelled');
    });
  });

  describe('Purchase Errors', () => {
    it('should display payment failed error', async () => {
      Purchases.purchasePackage.mockRejectedValueOnce(
        new Error('Payment declined')
      );

      const { getByTestId, getByText } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={jest.fn()} />
        </TestWrapper>
      );

      await act(async () => {
        fireEvent.press(getByTestId('yearly-purchase-button'));
      });

      await waitFor(() => {
        expect(getByText(/Payment declined/i)).toBeTruthy();
      });
    });

    it('should allow retry after error', async () => {
      Purchases.purchasePackage
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({
          customerInfo: {
            entitlements: { active: { premium: {} } },
          },
        });

      const { getByTestId, getByText } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={jest.fn()} />
        </TestWrapper>
      );

      // First attempt fails
      await act(async () => {
        fireEvent.press(getByTestId('yearly-purchase-button'));
      });

      await waitFor(() => {
        expect(getByText(/Network error/i)).toBeTruthy();
      });

      // Retry succeeds
      await act(async () => {
        fireEvent.press(getByTestId('yearly-purchase-button'));
      });

      await waitFor(() => {
        expect(Purchases.purchasePackage).toHaveBeenCalledTimes(2);
      });
    });

    it('should track purchase errors', async () => {
      Purchases.purchasePackage.mockRejectedValueOnce(
        new Error('Store unavailable')
      );

      const { getByTestId } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={jest.fn()} />
        </TestWrapper>
      );

      await act(async () => {
        fireEvent.press(getByTestId('yearly-purchase-button'));
      });

      await waitFor(() => {
        expect(analytics.trackEvent).toHaveBeenCalledWith(
          'purchase_error',
          expect.objectContaining({
            error: 'Store unavailable',
          })
        );
      });
    });
  });

  describe('Restore Purchases', () => {
    it('should restore existing subscription', async () => {
      Purchases.restorePurchases.mockResolvedValueOnce({
        entitlements: {
          active: {
            premium: { productIdentifier: 'flow_premium_yearly' },
          },
        },
      });

      const onClose = jest.fn();
      const { getByText } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={onClose} />
        </TestWrapper>
      );

      await act(async () => {
        fireEvent.press(getByText('Restore Purchases'));
      });

      await waitFor(() => {
        expect(Purchases.restorePurchases).toHaveBeenCalled();
        expect(analytics.trackEvent).toHaveBeenCalledWith('purchases_restored');
      });
    });

    it('should show message when no purchases to restore', async () => {
      Purchases.restorePurchases.mockResolvedValueOnce({
        entitlements: { active: {} },
      });

      const { getByText } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={jest.fn()} />
        </TestWrapper>
      );

      await act(async () => {
        fireEvent.press(getByText('Restore Purchases'));
      });

      await waitFor(() => {
        expect(getByText(/No active subscription found/i)).toBeTruthy();
      });
    });

    it('should handle restore error', async () => {
      Purchases.restorePurchases.mockRejectedValueOnce(
        new Error('Could not connect to store')
      );

      const { getByText } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={jest.fn()} />
        </TestWrapper>
      );

      await act(async () => {
        fireEvent.press(getByText('Restore Purchases'));
      });

      await waitFor(() => {
        expect(getByText(/Could not connect to store/i)).toBeTruthy();
      });
    });
  });

  describe('Loading States', () => {
    it('should show loading during purchase', async () => {
      let resolvePromise: (value: any) => void;
      Purchases.purchasePackage.mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolvePromise = resolve;
          })
      );

      const { getByTestId } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={jest.fn()} />
        </TestWrapper>
      );

      await act(async () => {
        fireEvent.press(getByTestId('yearly-purchase-button'));
      });

      expect(getByTestId('purchasing-indicator')).toBeTruthy();

      await act(async () => {
        resolvePromise!({
          customerInfo: { entitlements: { active: { premium: {} } } },
        });
      });
    });

    it('should disable buttons during purchase', async () => {
      let resolvePromise: (value: any) => void;
      Purchases.purchasePackage.mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolvePromise = resolve;
          })
      );

      const { getByTestId } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={jest.fn()} />
        </TestWrapper>
      );

      await act(async () => {
        fireEvent.press(getByTestId('yearly-purchase-button'));
      });

      expect(getByTestId('monthly-purchase-button').props.disabled).toBe(true);
      expect(getByTestId('lifetime-purchase-button').props.disabled).toBe(true);

      await act(async () => {
        resolvePromise!({
          customerInfo: { entitlements: { active: { premium: {} } } },
        });
      });
    });
  });

  describe('Plan Selection', () => {
    it('should allow switching between plans', async () => {
      const { getByTestId } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={jest.fn()} />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(getByTestId('yearly-option')).toBeTruthy();
      });

      // Select monthly
      await act(async () => {
        fireEvent.press(getByTestId('monthly-option'));
      });

      expect(getByTestId('monthly-option-selected')).toBeTruthy();

      // Select lifetime
      await act(async () => {
        fireEvent.press(getByTestId('lifetime-option'));
      });

      expect(getByTestId('lifetime-option-selected')).toBeTruthy();
    });

    it('should update purchase button based on selection', async () => {
      const { getByTestId, getByText } = render(
        <TestWrapper>
          <PaywallModal visible={true} onClose={jest.fn()} />
        </TestWrapper>
      );

      await act(async () => {
        fireEvent.press(getByTestId('lifetime-option'));
      });

      // Primary button should now purchase lifetime
      await act(async () => {
        fireEvent.press(getByTestId('primary-purchase-button'));
      });

      expect(Purchases.purchasePackage).toHaveBeenCalledWith(
        expect.objectContaining({
          identifier: 'flow_lifetime',
        })
      );
    });
  });
});
