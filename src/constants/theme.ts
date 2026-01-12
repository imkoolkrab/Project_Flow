/**
 * Flow App Theme - Premium iOS Design System
 *
 * Following Apple Human Interface Guidelines (HIG)
 * Primary: iOS Blue (#007AFF) - System blue, trust, focus
 * Accent: Vibrant Pink (#FF2D55) - iOS pink, energy, motivation
 */

import { Dimensions, Platform, StyleSheet } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ============================================
// BRAND COLORS
// ============================================

export const BRAND = {
  // Primary - iOS System Blue
  blue: '#007AFF',
  blueLight: '#5AC8FA',
  blueDark: '#0051D4',
  blueSubtle: '#E5F1FF',

  // Accent - iOS Pink
  pink: '#FF2D55',
  pinkLight: '#FF6482',
  pinkDark: '#D70041',
  pinkSubtle: '#FFE5EB',

  // Gradient
  gradientStart: '#007AFF',
  gradientEnd: '#5856D6',
};

// ============================================
// LIGHT THEME - iOS Light Mode
// ============================================

export const LIGHT_COLORS = {
  // Backgrounds - iOS system backgrounds
  bg: '#F2F2F7',
  card: '#FFFFFF',
  cardElevated: '#FFFFFF',
  cardSecondary: '#F9F9FB',

  // Text - iOS text colors
  textPrimary: '#000000',
  textSecondary: '#3C3C43',
  textTertiary: '#8E8E93',
  textQuaternary: '#C7C7CC',
  textInverse: '#FFFFFF',

  // UI Elements
  divider: 'rgba(60, 60, 67, 0.12)',
  subtle: 'rgba(118, 118, 128, 0.08)',
  overlay: 'rgba(0, 0, 0, 0.4)',
  separator: 'rgba(60, 60, 67, 0.29)',

  // Primary Accent
  tint: BRAND.blue,
  tintLight: BRAND.blueSubtle,
  tintDark: BRAND.blueDark,

  // Secondary Accent
  accent: BRAND.pink,
  accentLight: BRAND.pinkSubtle,
  accentDark: BRAND.pinkDark,

  // iOS System Colors
  success: '#34C759',
  successLight: '#E8F9ED',
  warning: '#FF9500',
  warningLight: '#FFF4E5',
  error: '#FF3B30',
  errorLight: '#FFE5E5',
  info: BRAND.blue,
  infoLight: BRAND.blueSubtle,

  // Semantic
  focus: BRAND.blue,
  streak: '#FF9500',
  completed: '#34C759',

  // iOS specific
  systemGray: '#8E8E93',
  systemGray2: '#AEAEB2',
  systemGray3: '#C7C7CC',
  systemGray4: '#D1D1D6',
  systemGray5: '#E5E5EA',
  systemGray6: '#F2F2F7',
};

// ============================================
// DARK THEME - iOS Dark Mode
// ============================================

export const DARK_COLORS = {
  // Backgrounds
  bg: '#000000',
  card: '#1C1C1E',
  cardElevated: '#2C2C2E',
  cardSecondary: '#1C1C1E',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(235, 235, 245, 0.6)',
  textTertiary: 'rgba(235, 235, 245, 0.3)',
  textQuaternary: 'rgba(235, 235, 245, 0.18)',
  textInverse: '#000000',

  // UI
  divider: 'rgba(84, 84, 88, 0.65)',
  subtle: 'rgba(118, 118, 128, 0.24)',
  overlay: 'rgba(0, 0, 0, 0.7)',
  separator: 'rgba(84, 84, 88, 0.65)',

  // Accents
  tint: '#0A84FF',
  tintLight: 'rgba(10, 132, 255, 0.2)',
  tintDark: BRAND.blue,

  accent: '#FF375F',
  accentLight: 'rgba(255, 55, 95, 0.2)',
  accentDark: BRAND.pink,

  // System Colors
  success: '#30D158',
  successLight: 'rgba(48, 209, 88, 0.2)',
  warning: '#FF9F0A',
  warningLight: 'rgba(255, 159, 10, 0.2)',
  error: '#FF453A',
  errorLight: 'rgba(255, 69, 58, 0.2)',
  info: '#0A84FF',
  infoLight: 'rgba(10, 132, 255, 0.2)',

  // Semantic
  focus: '#0A84FF',
  streak: '#FF9F0A',
  completed: '#30D158',

  // iOS specific
  systemGray: '#8E8E93',
  systemGray2: '#636366',
  systemGray3: '#48484A',
  systemGray4: '#3A3A3C',
  systemGray5: '#2C2C2E',
  systemGray6: '#1C1C1E',
};

// Theme helpers
export type ColorScheme = 'light' | 'dark';
export type ThemeColors = typeof LIGHT_COLORS;

export function getColors(scheme: ColorScheme = 'light'): ThemeColors {
  return scheme === 'dark' ? DARK_COLORS : LIGHT_COLORS;
}

export const COLORS = LIGHT_COLORS;

// ============================================
// TYPOGRAPHY - iOS System Fonts
// ============================================

export const FONTS = {
  regular: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' }),
  medium: Platform.select({ ios: 'System', android: 'Roboto-Medium', default: 'System' }),
  semibold: Platform.select({ ios: 'System', android: 'Roboto-Medium', default: 'System' }),
  bold: Platform.select({ ios: 'System', android: 'Roboto-Bold', default: 'System' }),
};

// iOS Dynamic Type sizes
export const FONT_SIZES = {
  caption2: 11,
  caption1: 12,
  footnote: 13,
  subheadline: 15,
  callout: 16,
  body: 17,
  headline: 17,
  title3: 20,
  title2: 22,
  title1: 28,
  largeTitle: 34,
  display: 48,
};

// ============================================
// SPACING - iOS Standard Margins
// ============================================

export const SPACING = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,  // iOS standard margin
  xl: 32,
  xxl: 44, // iOS standard touch target
};

// ============================================
// BORDER RADIUS - iOS Style
// ============================================

export const RADIUS = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  card: 13, // iOS card corner radius
  button: 12,
  full: 9999,
};

// ============================================
// SHADOWS - iOS Style Shadows
// ============================================

export const SHADOWS = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 10,
  },
  // iOS-specific card shadow
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  // Floating action button shadow
  fab: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
};

// ============================================
// ANIMATION TIMINGS - iOS Standard
// ============================================

export const ANIMATION = {
  fast: 200,
  normal: 300,
  slow: 450,
  spring: {
    damping: 15,
    stiffness: 150,
    mass: 1,
  },
};

// ============================================
// LAYOUT CONSTANTS
// ============================================

export const LAYOUT = {
  screenWidth: SCREEN_WIDTH,
  screenHeight: SCREEN_HEIGHT,

  // iOS standard heights
  tabBarHeight: Platform.select({ ios: 83, android: 65, default: 65 }),
  headerHeight: Platform.select({ ios: 44, android: 56, default: 56 }),
  largeHeaderHeight: 96,

  // Content
  maxContentWidth: 428, // iPhone 14 Pro Max width

  // Grid
  gridGap: SPACING.md,

  // Safe areas (use useSafeAreaInsets for actual values)
  safeAreaTop: Platform.select({ ios: 47, android: 24, default: 0 }),
  safeAreaBottom: Platform.select({ ios: 34, android: 0, default: 0 }),

  // Touch targets (iOS minimum 44pt)
  minTouchTarget: 44,
  buttonHeight: 50,
  inputHeight: 44,

  // Icon sizes
  iconSm: 20,
  iconMd: 24,
  iconLg: 28,
  iconXl: 32,
};

// ============================================
// RESPONSIVE HELPERS
// ============================================

export const responsive = {
  wp: (percentage: number) => (percentage / 100) * SCREEN_WIDTH,
  hp: (percentage: number) => (percentage / 100) * SCREEN_HEIGHT,

  gridWidth: (columns: number, gap: number = SPACING.md, padding: number = SPACING.lg) => {
    const totalGaps = (columns - 1) * gap;
    const totalPadding = padding * 2;
    return (SCREEN_WIDTH - totalPadding - totalGaps) / columns;
  },

  isTablet: () => SCREEN_WIDTH >= 768,
  isSmallDevice: () => SCREEN_WIDTH < 375,
  isLargeDevice: () => SCREEN_WIDTH >= 414,

  fontScale: (size: number) => {
    const scale = SCREEN_WIDTH / 390; // Base on iPhone 14 Pro
    return Math.round(size * Math.min(Math.max(scale, 0.85), 1.15));
  },
};

// ============================================
// COMMON STYLES
// ============================================

export const commonStyles = StyleSheet.create({
  // iOS Card style
  card: {
    backgroundColor: LIGHT_COLORS.card,
    borderRadius: RADIUS.card,
    ...SHADOWS.card,
  },

  // Centered container
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Row layout
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  // iOS Button style
  buttonPrimary: {
    height: LAYOUT.buttonHeight,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.button,
    backgroundColor: BRAND.blue,
    justifyContent: 'center',
    alignItems: 'center',
  },

  buttonSecondary: {
    height: LAYOUT.buttonHeight,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.button,
    backgroundColor: LIGHT_COLORS.subtle,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Section title
  sectionTitle: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    letterSpacing: 0.5,
    color: LIGHT_COLORS.textTertiary,
    textTransform: 'uppercase',
    marginBottom: SPACING.sm,
    marginLeft: SPACING.lg,
  },

  // iOS List style
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: SPACING.lg,
    backgroundColor: LIGHT_COLORS.card,
    minHeight: LAYOUT.minTouchTarget,
  },

  // Input field
  input: {
    height: LAYOUT.inputHeight,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: LIGHT_COLORS.subtle,
    fontSize: FONT_SIZES.body,
    color: LIGHT_COLORS.textPrimary,
  },
});

// ============================================
// ICON SIZES
// ============================================

export const ICON_SIZE = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 28,
  xl: 32,
  xxl: 40,
  hero: 64,
};
