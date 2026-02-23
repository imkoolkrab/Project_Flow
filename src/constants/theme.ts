/**
 * Flow App Theme - Premium iOS Design System
 *
 * Numerology-inspired elemental palette:
 * Primary: Emerald Teal (#0D7C66) - Wood element, growth, flow
 * Accent: Sunset Orange (#E8863A) - Fire element, energy, motivation
 * Gold: Soft Gold (#D4A017) - Premium highlights, achievements
 * Background: Clean White (#F7F8FA) - Metal element, clarity
 */

import { Dimensions, Platform, StyleSheet } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ============================================
// APP THEMES - 5 Selectable Color Themes
// ============================================

export interface AppTheme {
  id: string;
  name: string;
  description: string;
  preview: [string, string]; // Two colors for preview swatch
  brand: typeof DEFAULT_BRAND;
}

const DEFAULT_BRAND = {
  blue: '#0D7C66',
  blueLight: '#14A38B',
  blueDark: '#095C4B',
  blueSubtle: '#E8F5F1',
  pink: '#E8863A',
  pinkLight: '#F0A868',
  pinkDark: '#C26A2B',
  pinkSubtle: '#FFF3E8',
  gold: '#D4A017',
  gradientStart: '#0D7C66',
  gradientEnd: '#14A38B',
};

export const APP_THEMES: AppTheme[] = [
  {
    id: 'emerald-flow',
    name: 'Emerald Flow',
    description: 'Growth & balance',
    preview: ['#0D7C66', '#E8863A'],
    brand: { ...DEFAULT_BRAND },
  },
  {
    id: 'deep-ocean',
    name: 'Deep Ocean',
    description: 'Calm & focused',
    preview: ['#0A6E7A', '#D4A017'],
    brand: {
      ...DEFAULT_BRAND,
      blue: '#0A6E7A',
      blueLight: '#0E8E9A',
      blueDark: '#075560',
      blueSubtle: '#E5F3F5',
      pink: '#D4A017',
      pinkLight: '#E8BC40',
      pinkDark: '#B08610',
      pinkSubtle: '#FDF6E3',
      gold: '#D4A017',
      gradientStart: '#0A6E7A',
      gradientEnd: '#0E8E9A',
    },
  },
  {
    id: 'forest-gold',
    name: 'Forest Gold',
    description: 'Natural & warm',
    preview: ['#1A7A4C', '#D4A017'],
    brand: {
      ...DEFAULT_BRAND,
      blue: '#1A7A4C',
      blueLight: '#2A9A66',
      blueDark: '#105E38',
      blueSubtle: '#E6F4EA',
      pink: '#D4A017',
      pinkLight: '#E8BC40',
      pinkDark: '#B08610',
      pinkSubtle: '#FDF6E3',
      gold: '#D4A017',
      gradientStart: '#1A7A4C',
      gradientEnd: '#2A9A66',
    },
  },
  {
    id: 'midnight-teal',
    name: 'Midnight Teal',
    description: 'Deep & creative',
    preview: ['#095C4B', '#F0943F'],
    brand: {
      ...DEFAULT_BRAND,
      blue: '#095C4B',
      blueLight: '#0D7C66',
      blueDark: '#064A3A',
      blueSubtle: '#E0F0EC',
      pink: '#F0943F',
      pinkLight: '#F5B06A',
      pinkDark: '#D07828',
      pinkSubtle: '#FFF3E8',
      gold: '#D4A017',
      gradientStart: '#095C4B',
      gradientEnd: '#0D7C66',
    },
  },
  {
    id: 'sage-sunset',
    name: 'Sage Sunset',
    description: 'Soft & energizing',
    preview: ['#4A8C6F', '#E8863A'],
    brand: {
      ...DEFAULT_BRAND,
      blue: '#4A8C6F',
      blueLight: '#6AA88C',
      blueDark: '#367054',
      blueSubtle: '#EAF4EF',
      pink: '#E8863A',
      pinkLight: '#F0A868',
      pinkDark: '#C26A2B',
      pinkSubtle: '#FFF3E8',
      gold: '#D4A017',
      gradientStart: '#4A8C6F',
      gradientEnd: '#6AA88C',
    },
  },
];

// ADHD high-contrast variant for optional accessibility
export const ADHD_HIGH_CONTRAST = {
  primary: '#F59E0B',
  primaryLight: '#FCD34D',
  primaryDark: '#D97706',
  background: '#FFFBEB',
  progressFill: '#F59E0B',
  progressTrack: '#FEF3C7',
  textOnPrimary: '#78350F',
};

export function getAppThemeById(id: string): AppTheme {
  return APP_THEMES.find((t) => t.id === id) || APP_THEMES[0];
}

// ============================================
// BRAND COLORS (mutable based on selected theme)
// ============================================

// Default brand - overridden at runtime by selected theme
export let BRAND = { ...DEFAULT_BRAND };

export function applyAppTheme(themeId: string) {
  const theme = getAppThemeById(themeId);
  BRAND = { ...theme.brand };
}

// ============================================
// LIGHT THEME - iOS Light Mode
// ============================================

export const LIGHT_COLORS = {
  // Backgrounds - clean white with minimal grey undertone
  bg: '#F7F8FA',
  card: '#FFFFFF',
  cardElevated: '#FFFFFF',
  cardSecondary: '#F0F2F5',

  // Text colors
  textPrimary: '#1A1D26',
  textSecondary: '#3C3C43',
  textTertiary: '#8E8E93',
  textQuaternary: '#C7C7CC',
  textInverse: '#FFFFFF',

  // UI Elements
  divider: 'rgba(60, 60, 67, 0.12)',
  subtle: 'rgba(118, 118, 128, 0.08)',
  overlay: 'rgba(0, 0, 0, 0.4)',
  separator: 'rgba(60, 60, 67, 0.29)',

  // Primary Accent — Emerald Teal
  tint: BRAND.blue,
  tintLight: BRAND.blueSubtle,
  tintDark: BRAND.blueDark,

  // Secondary Accent — Sunset Orange
  accent: BRAND.pink,
  accentLight: BRAND.pinkSubtle,
  accentDark: BRAND.pinkDark,

  // System Colors
  success: '#34C759',
  successLight: '#E8F9ED',
  warning: '#E8863A',
  warningLight: '#FFF3E8',
  error: '#E04545',
  errorLight: '#FFE5E5',
  info: BRAND.blue,
  infoLight: BRAND.blueSubtle,

  // Semantic
  focus: BRAND.blue,
  streak: '#E8863A',
  completed: '#34C759',
  gold: '#D4A017',

  // System grays
  systemGray: '#8E8E93',
  systemGray2: '#AEAEB2',
  systemGray3: '#C7C7CC',
  systemGray4: '#D1D1D6',
  systemGray5: '#E5E5EA',
  systemGray6: '#F2F2F7',

  // Aliases for backward compatibility
  text: '#1A1D26',
  cardBg: '#FFFFFF',
  border: 'rgba(60, 60, 67, 0.12)',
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

  // Accents — Brightened teal for dark surfaces
  tint: '#14A38B',
  tintLight: 'rgba(20, 163, 139, 0.2)',
  tintDark: BRAND.blue,

  accent: '#F0943F',
  accentLight: 'rgba(240, 148, 63, 0.2)',
  accentDark: BRAND.pink,

  // System Colors
  success: '#30D158',
  successLight: 'rgba(48, 209, 88, 0.2)',
  warning: '#F0943F',
  warningLight: 'rgba(240, 148, 63, 0.2)',
  error: '#FF453A',
  errorLight: 'rgba(255, 69, 58, 0.2)',
  info: '#14A38B',
  infoLight: 'rgba(20, 163, 139, 0.2)',

  // Semantic
  focus: '#14A38B',
  streak: '#F0943F',
  completed: '#30D158',
  gold: '#F0D060',

  // System grays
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
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  display: 'Montserrat_700Bold',
  displayLight: 'Montserrat_300Light',
  system: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' }),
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
  // Aliases for backward compatibility
  xs: 11,
  sm: 12,
  md: 17,
  lg: 20,
  xl: 28,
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
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 24,
  xxl: 28,
  card: 18,
  button: 16,
  full: 9999,
};

// ============================================
// SHADOWS - iOS Style Shadows
// ============================================

export const SHADOWS = {
  none: {
    boxShadow: 'none',
  },
  sm: {
    boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.04)',
  },
  md: {
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.08)',
  },
  lg: {
    boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.12)',
  },
  xl: {
    boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.16)',
  },
  // iOS-specific card shadow
  card: {
    boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.08)',
  },
  // Floating action button shadow
  fab: {
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.2)',
  },
  // Aliases for backward compatibility
  small: {
    boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.04)',
  },
  medium: {
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.08)',
  },
  large: {
    boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.12)',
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
