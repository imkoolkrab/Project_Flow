// Jest Setup File
// Global mocks and configuration for all tests

import 'react-native-gesture-handler/jestSetup';
import { jest } from '@jest/globals';

// Silence console warnings during tests
global.console = {
  ...console,
  warn: jest.fn(),
  error: jest.fn(),
};

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock expo-haptics
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  selectionAsync: jest.fn(),
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy',
  },
  NotificationFeedbackType: {
    Success: 'success',
    Warning: 'warning',
    Error: 'error',
  },
}));

// Mock expo-linear-gradient
jest.mock('expo-linear-gradient', () => ({
  LinearGradient: 'LinearGradient',
}));

// Mock expo-blur
jest.mock('expo-blur', () => ({
  BlurView: 'BlurView',
}));

// Mock expo-notifications
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  scheduleNotificationAsync: jest.fn().mockResolvedValue('notification-id'),
  cancelScheduledNotificationAsync: jest.fn(),
  cancelAllScheduledNotificationsAsync: jest.fn(),
  getPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  addNotificationReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
}));

// Mock expo-av (for sounds)
jest.mock('expo-av', () => ({
  Audio: {
    Sound: {
      createAsync: jest.fn().mockResolvedValue({
        sound: {
          playAsync: jest.fn(),
          stopAsync: jest.fn(),
          unloadAsync: jest.fn(),
          setVolumeAsync: jest.fn(),
        },
        status: { isLoaded: true },
      }),
    },
    setAudioModeAsync: jest.fn(),
  },
}));

// Mock expo-secure-store
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

// Mock react-native-purchases (RevenueCat)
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
          product: { priceString: '$9.99', price: 9.99, currencyCode: 'USD' },
        },
        {
          packageType: 'ANNUAL',
          identifier: '$rc_annual',
          product: { priceString: '$99.99', price: 99.99, currencyCode: 'USD' },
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

// Mock @supabase/supabase-js
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => ({
    auth: {
      signUp: jest.fn().mockResolvedValue({ data: {}, error: null }),
      signInWithPassword: jest.fn().mockResolvedValue({ data: {}, error: null }),
      signOut: jest.fn().mockResolvedValue({ error: null }),
      getSession: jest.fn().mockResolvedValue({ data: { session: null }, error: null }),
      onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } })),
    },
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: null, error: null }),
    })),
    storage: {
      from: jest.fn(() => ({
        upload: jest.fn().mockResolvedValue({ data: {}, error: null }),
        getPublicUrl: jest.fn().mockReturnValue({ data: { publicUrl: '' } }),
      })),
    },
    channel: jest.fn(() => ({
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn(),
    })),
  })),
}));

// Mock react-navigation
jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      setOptions: jest.fn(),
    }),
    useRoute: () => ({
      params: {},
    }),
    useFocusEffect: jest.fn(),
    useIsFocused: () => true,
  };
});

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }) => children,
  SafeAreaView: ({ children }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

// Mock lottie-react-native
jest.mock('lottie-react-native', () => 'LottieView');

// Mock react-native-svg
jest.mock('react-native-svg', () => {
  const MockSvg = 'Svg';
  MockSvg.Circle = 'Circle';
  MockSvg.Rect = 'Rect';
  MockSvg.Path = 'Path';
  MockSvg.G = 'G';
  MockSvg.Text = 'Text';
  MockSvg.Line = 'Line';
  MockSvg.Defs = 'Defs';
  MockSvg.LinearGradient = 'LinearGradient';
  MockSvg.Stop = 'Stop';
  return MockSvg;
});

// Mock Animated from react-native
jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper');

// Mock timer functions if needed
jest.useFakeTimers();

// Clean up after each test
afterEach(() => {
  jest.clearAllMocks();
});

// Global test utilities
global.testUtils = {
  // Create a mock user
  createMockUser: (overrides = {}) => ({
    id: 'test-user-123',
    email: 'test@example.com',
    display_name: 'Test User',
    is_premium: false,
    current_streak: 7,
    total_focus_minutes: 1500,
    ...overrides,
  }),

  // Create a mock session
  createMockSession: (overrides = {}) => ({
    id: 'session-123',
    user_id: 'test-user-123',
    duration_minutes: 25,
    focus_type: 'deep_work',
    completed: true,
    focus_score: 85,
    started_at: new Date().toISOString(),
    ended_at: new Date().toISOString(),
    ...overrides,
  }),

  // Create mock subscription status
  createMockSubscription: (isPremium = false) => ({
    isPremium,
    isPro: false,
    isLifetime: false,
    activeSubscription: isPremium ? 'flow_premium_yearly' : null,
    expirationDate: isPremium ? '2025-12-31T00:00:00Z' : null,
    willRenew: isPremium,
  }),

  // Wait for async operations
  flushPromises: () => new Promise(resolve => setImmediate(resolve)),
};
