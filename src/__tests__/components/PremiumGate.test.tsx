// PremiumGate Component Tests
// Tests for paywall and premium feature gating

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import {
  PremiumGate,
  PaywallModal,
  UpgradePrompt,
  PremiumBadge,
  FeatureComparison
} from '../../components/PremiumGate';

// Mock the revenuecat service
jest.mock('../../services/revenuecat', () => ({
  useSubscription: jest.fn(() => ({
    isPremium: false,
    isPro: false,
    isLifetime: false,
    loading: false,
    activeSubscription: null,
  })),
  usePricing: jest.fn(() => ({
    monthlyPrice: '$9.99',
    yearlyPrice: '$99.99',
    lifetimePrice: '$199.99',
    currency: 'USD',
    yearlySavings: '17%',
    loading: false,
  })),
  usePurchase: jest.fn(() => ({
    purchase: jest.fn().mockResolvedValue({ success: true }),
    restore: jest.fn().mockResolvedValue({ success: true }),
    purchasing: false,
    restoring: false,
    error: null,
  })),
  revenueCat: {
    purchaseYearly: jest.fn().mockResolvedValue({ success: true }),
    purchaseMonthly: jest.fn().mockResolvedValue({ success: true }),
    purchaseLifetime: jest.fn().mockResolvedValue({ success: true }),
    restorePurchases: jest.fn().mockResolvedValue({ success: true }),
  },
}));

// Mock react-native components
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  return {
    ...RN,
    Animated: {
      ...RN.Animated,
      timing: jest.fn(() => ({
        start: jest.fn((cb) => cb && cb()),
      })),
      spring: jest.fn(() => ({
        start: jest.fn((cb) => cb && cb()),
      })),
      Value: jest.fn(() => ({
        interpolate: jest.fn(),
      })),
    },
  };
});

const { useSubscription, usePurchase } = require('../../services/revenuecat');

describe('PremiumGate', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should show children when user is premium', () => {
    useSubscription.mockReturnValue({
      isPremium: true,
      loading: false,
    });

    const { getByText } = render(
      <PremiumGate feature="Focus DNA">
        <React.Fragment>Premium Content</React.Fragment>
      </PremiumGate>
    );

    expect(getByText('Premium Content')).toBeTruthy();
  });

  it('should show paywall when user is not premium', () => {
    useSubscription.mockReturnValue({
      isPremium: false,
      loading: false,
    });

    const { getByText } = render(
      <PremiumGate
        feature="Focus DNA"
        featureDescription="Unlock your focus patterns"
      >
        <React.Fragment>Premium Content</React.Fragment>
      </PremiumGate>
    );

    expect(getByText('Focus DNA')).toBeTruthy();
    expect(getByText('Unlock your focus patterns')).toBeTruthy();
  });

  it('should show loading state', () => {
    useSubscription.mockReturnValue({
      isPremium: false,
      loading: true,
    });

    const { getByTestId } = render(
      <PremiumGate feature="Focus DNA">
        <React.Fragment>Premium Content</React.Fragment>
      </PremiumGate>
    );

    expect(getByTestId('loading-indicator')).toBeTruthy();
  });

  it('should show fallback content when provided', () => {
    useSubscription.mockReturnValue({
      isPremium: false,
      loading: false,
    });

    const { getByText } = render(
      <PremiumGate
        feature="Focus DNA"
        fallback={<React.Fragment>Free Version</React.Fragment>}
      >
        <React.Fragment>Premium Content</React.Fragment>
      </PremiumGate>
    );

    expect(getByText('Free Version')).toBeTruthy();
  });

  it('should show preview when enabled', () => {
    useSubscription.mockReturnValue({
      isPremium: false,
      loading: false,
    });

    const { getByText } = render(
      <PremiumGate
        feature="Focus DNA"
        showPreview={true}
      >
        <React.Fragment>Premium Content</React.Fragment>
      </PremiumGate>
    );

    // Preview should show blurred content with upgrade overlay
    expect(getByText('Premium Content')).toBeTruthy();
    expect(getByText('Upgrade to Unlock')).toBeTruthy();
  });
});

describe('PaywallModal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useSubscription.mockReturnValue({
      isPremium: false,
      loading: false,
    });
  });

  it('should render pricing options', () => {
    const { getByText } = render(
      <PaywallModal visible={true} onClose={jest.fn()} />
    );

    expect(getByText('$9.99')).toBeTruthy();
    expect(getByText('$99.99')).toBeTruthy();
    expect(getByText('$199.99')).toBeTruthy();
  });

  it('should show yearly savings badge', () => {
    const { getByText } = render(
      <PaywallModal visible={true} onClose={jest.fn()} />
    );

    expect(getByText(/Save 17%/)).toBeTruthy();
  });

  it('should handle yearly purchase', async () => {
    const mockPurchase = jest.fn().mockResolvedValue({ success: true });
    usePurchase.mockReturnValue({
      purchase: mockPurchase,
      purchasing: false,
      error: null,
    });

    const onClose = jest.fn();
    const { getByTestId } = render(
      <PaywallModal visible={true} onClose={onClose} />
    );

    fireEvent.press(getByTestId('yearly-purchase-button'));

    await waitFor(() => {
      expect(mockPurchase).toHaveBeenCalledWith('yearly');
    });
  });

  it('should handle monthly purchase', async () => {
    const mockPurchase = jest.fn().mockResolvedValue({ success: true });
    usePurchase.mockReturnValue({
      purchase: mockPurchase,
      purchasing: false,
      error: null,
    });

    const { getByTestId } = render(
      <PaywallModal visible={true} onClose={jest.fn()} />
    );

    fireEvent.press(getByTestId('monthly-purchase-button'));

    await waitFor(() => {
      expect(mockPurchase).toHaveBeenCalledWith('monthly');
    });
  });

  it('should handle restore purchases', async () => {
    const mockRestore = jest.fn().mockResolvedValue({ success: true });
    usePurchase.mockReturnValue({
      purchase: jest.fn(),
      restore: mockRestore,
      restoring: false,
      error: null,
    });

    const { getByText } = render(
      <PaywallModal visible={true} onClose={jest.fn()} />
    );

    fireEvent.press(getByText('Restore Purchases'));

    await waitFor(() => {
      expect(mockRestore).toHaveBeenCalled();
    });
  });

  it('should show purchasing state', () => {
    usePurchase.mockReturnValue({
      purchase: jest.fn(),
      purchasing: true,
      error: null,
    });

    const { getByTestId } = render(
      <PaywallModal visible={true} onClose={jest.fn()} />
    );

    expect(getByTestId('purchasing-indicator')).toBeTruthy();
  });

  it('should show error message', () => {
    usePurchase.mockReturnValue({
      purchase: jest.fn(),
      purchasing: false,
      error: 'Payment failed',
    });

    const { getByText } = render(
      <PaywallModal visible={true} onClose={jest.fn()} />
    );

    expect(getByText('Payment failed')).toBeTruthy();
  });

  it('should call onClose when close button pressed', () => {
    const onClose = jest.fn();
    const { getByTestId } = render(
      <PaywallModal visible={true} onClose={onClose} />
    );

    fireEvent.press(getByTestId('close-button'));

    expect(onClose).toHaveBeenCalled();
  });
});

describe('UpgradePrompt', () => {
  it('should render upgrade message', () => {
    const { getByText } = render(
      <UpgradePrompt
        feature="Focus DNA"
        description="Discover your unique focus patterns"
      />
    );

    expect(getByText('Focus DNA')).toBeTruthy();
    expect(getByText('Discover your unique focus patterns')).toBeTruthy();
  });

  it('should call onUpgrade when pressed', () => {
    const onUpgrade = jest.fn();
    const { getByText } = render(
      <UpgradePrompt
        feature="Focus DNA"
        onUpgrade={onUpgrade}
      />
    );

    fireEvent.press(getByText('Upgrade Now'));

    expect(onUpgrade).toHaveBeenCalled();
  });

  it('should show custom CTA text', () => {
    const { getByText } = render(
      <UpgradePrompt
        feature="Focus DNA"
        ctaText="Get Premium"
      />
    );

    expect(getByText('Get Premium')).toBeTruthy();
  });
});

describe('PremiumBadge', () => {
  it('should render premium badge', () => {
    const { getByText } = render(<PremiumBadge />);

    expect(getByText('PREMIUM')).toBeTruthy();
  });

  it('should render pro badge', () => {
    const { getByText } = render(<PremiumBadge tier="pro" />);

    expect(getByText('PRO')).toBeTruthy();
  });

  it('should render lifetime badge', () => {
    const { getByText } = render(<PremiumBadge tier="lifetime" />);

    expect(getByText('LIFETIME')).toBeTruthy();
  });

  it('should apply small size', () => {
    const { getByTestId } = render(<PremiumBadge size="small" />);

    const badge = getByTestId('premium-badge');
    expect(badge.props.style).toContainEqual(expect.objectContaining({
      paddingHorizontal: 6,
    }));
  });
});

describe('FeatureComparison', () => {
  it('should render free and premium columns', () => {
    const { getByText } = render(<FeatureComparison />);

    expect(getByText('Free')).toBeTruthy();
    expect(getByText('Premium')).toBeTruthy();
  });

  it('should list feature differences', () => {
    const { getByText } = render(<FeatureComparison />);

    // Core features available in free
    expect(getByText('Basic Timer')).toBeTruthy();

    // Premium features
    expect(getByText('Focus DNA')).toBeTruthy();
    expect(getByText('AI Insights')).toBeTruthy();
    expect(getByText('Social Features')).toBeTruthy();
  });

  it('should show checkmarks for included features', () => {
    const { getAllByTestId } = render(<FeatureComparison />);

    const checkmarks = getAllByTestId('feature-included');
    expect(checkmarks.length).toBeGreaterThan(0);
  });

  it('should show x marks for excluded features', () => {
    const { getAllByTestId } = render(<FeatureComparison />);

    const xmarks = getAllByTestId('feature-excluded');
    expect(xmarks.length).toBeGreaterThan(0);
  });
});
