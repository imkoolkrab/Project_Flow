/**
 * App Icon Manager
 * Support for alternate app icons (iOS)
 *
 * Features:
 * - Multiple icon themes
 * - Dynamic icon switching (iOS)
 * - Icon preview
 * - Persistent selection
 */

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================
// ICON DEFINITIONS
// ============================================

export interface AppIcon {
  id: string;
  name: string;
  description: string;
  preview: string; // Asset path
  isPremium: boolean;
  category: 'classic' | 'minimal' | 'gradient' | 'seasonal' | 'special';
  colors: string[]; // Primary colors
}

export const APP_ICONS: AppIcon[] = [
  // Classic
  {
    id: 'default',
    name: 'Classic Blue',
    description: 'Original Flow icon with ocean blue gradient',
    preview: 'icons/classic-blue.png',
    isPremium: false,
    category: 'classic',
    colors: ['#0EA5E9', '#06B6D4', '#22D3EE'],
  },
  {
    id: 'classic-purple',
    name: 'Classic Purple',
    description: 'Purple gradient variant',
    preview: 'icons/classic-purple.png',
    isPremium: false,
    category: 'classic',
    colors: ['#9333EA', '#F0A868', '#C084FC'],
  },
  {
    id: 'classic-pink',
    name: 'Classic Pink',
    description: 'Pink gradient variant',
    preview: 'icons/classic-pink.png',
    isPremium: false,
    category: 'classic',
    colors: ['#0D7C66', '#14A38B', '#C5E8E0'],
  },

  // Minimal
  {
    id: 'minimal-dark',
    name: 'Midnight',
    description: 'Dark mode optimized minimal design',
    preview: 'icons/minimal-dark.png',
    isPremium: true,
    category: 'minimal',
    colors: ['#000000', '#1F2937'],
  },
  {
    id: 'minimal-light',
    name: 'Pure White',
    description: 'Clean white minimal design',
    preview: 'icons/minimal-light.png',
    isPremium: true,
    category: 'minimal',
    colors: ['#FFFFFF', '#F3F4F6'],
  },
  {
    id: 'minimal-mono',
    name: 'Monochrome',
    description: 'Black and white minimal',
    preview: 'icons/minimal-mono.png',
    isPremium: true,
    category: 'minimal',
    colors: ['#000000', '#FFFFFF'],
  },

  // Gradient
  {
    id: 'gradient-sunset',
    name: 'Sunset',
    description: 'Warm orange to pink gradient',
    preview: 'icons/gradient-sunset.png',
    isPremium: true,
    category: 'gradient',
    colors: ['#F97316', '#F59E0B', '#0D7C66'],
  },
  {
    id: 'gradient-ocean',
    name: 'Ocean Depth',
    description: 'Deep blue to cyan gradient',
    preview: 'icons/gradient-ocean.png',
    isPremium: true,
    category: 'gradient',
    colors: ['#0C4A6E', '#0891B2', '#22D3EE'],
  },
  {
    id: 'gradient-forest',
    name: 'Forest',
    description: 'Green nature gradient',
    preview: 'icons/gradient-forest.png',
    isPremium: true,
    category: 'gradient',
    colors: ['#065F46', '#10B981', '#6EE7B7'],
  },

  // Seasonal
  {
    id: 'seasonal-spring',
    name: 'Spring Bloom',
    description: 'Fresh spring colors',
    preview: 'icons/seasonal-spring.png',
    isPremium: true,
    category: 'seasonal',
    colors: ['#14A38B', '#F0A868', '#34D399'],
  },
  {
    id: 'seasonal-summer',
    name: 'Summer Sun',
    description: 'Bright summer vibes',
    preview: 'icons/seasonal-summer.png',
    isPremium: true,
    category: 'seasonal',
    colors: ['#FCD34D', '#FB923C', '#F87171'],
  },
  {
    id: 'seasonal-autumn',
    name: 'Autumn Leaves',
    description: 'Warm autumn tones',
    preview: 'icons/seasonal-autumn.png',
    isPremium: true,
    category: 'seasonal',
    colors: ['#DC2626', '#F97316', '#FCD34D'],
  },
  {
    id: 'seasonal-winter',
    name: 'Winter Frost',
    description: 'Cool winter palette',
    preview: 'icons/seasonal-winter.png',
    isPremium: true,
    category: 'seasonal',
    colors: ['#E0F2FE', '#BAE6FD', '#7DD3FC'],
  },

  // Special
  {
    id: 'special-pride',
    name: 'Pride',
    description: 'Rainbow gradient',
    preview: 'icons/special-pride.png',
    isPremium: false,
    category: 'special',
    colors: ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF', '#8B00FF'],
  },
  {
    id: 'special-gold',
    name: 'Gold Premium',
    description: 'Luxurious gold finish',
    preview: 'icons/special-gold.png',
    isPremium: true,
    category: 'special',
    colors: ['#FCD34D', '#F59E0B', '#D97706'],
  },
];

// ============================================
// ICON CATEGORIES
// ============================================

export const ICON_CATEGORIES = {
  classic: {
    title: 'Classic',
    description: 'Original Flow designs with vibrant gradients',
  },
  minimal: {
    title: 'Minimal',
    description: 'Clean and simple designs',
  },
  gradient: {
    title: 'Gradients',
    description: 'Beautiful color transitions',
  },
  seasonal: {
    title: 'Seasonal',
    description: 'Limited time seasonal themes',
  },
  special: {
    title: 'Special Edition',
    description: 'Unique celebration icons',
  },
};

// ============================================
// ICON MANAGEMENT (iOS only)
// ============================================

let currentIconId = 'default';

/**
 * Check if alternate icons are supported (iOS only)
 */
export function isAlternateIconSupported(): boolean {
  return Platform.OS === 'ios';
}

/**
 * Get current app icon
 */
export async function getCurrentIcon(): Promise<string> {
  if (!isAlternateIconSupported()) {
    return 'default';
  }

  try {
    const saved = await AsyncStorage.getItem('selectedAppIcon');
    currentIconId = saved || 'default';
    return currentIconId;
  } catch (error) {
    console.error('Failed to get current icon:', error);
    return 'default';
  }
}

/**
 * Set app icon (iOS only)
 * Note: On iOS, this requires native module setup
 */
export async function setAppIcon(iconId: string): Promise<boolean> {
  if (!isAlternateIconSupported()) {
    console.warn('Alternate icons not supported on this platform');
    return false;
  }

  const icon = APP_ICONS.find((i) => i.id === iconId);
  if (!icon) {
    console.error('Icon not found:', iconId);
    return false;
  }

  try {
    // Save selection
    await AsyncStorage.setItem('selectedAppIcon', iconId);
    currentIconId = iconId;

    // On iOS, this would call native module to change icon
    // React Native doesn't have built-in support, requires native code:
    /*
    if (Platform.OS === 'ios') {
      const { AppIcon } = NativeModules;
      await AppIcon.setIcon(iconId === 'default' ? null : iconId);
    }
    */

    console.log('✅ App icon changed to:', icon.name);
    return true;
  } catch (error) {
    console.error('Failed to set app icon:', error);
    return false;
  }
}

/**
 * Get icons by category
 */
export function getIconsByCategory(category: string): AppIcon[] {
  return APP_ICONS.filter((icon) => icon.category === category);
}

/**
 * Get free icons
 */
export function getFreeIcons(): AppIcon[] {
  return APP_ICONS.filter((icon) => !icon.isPremium);
}

/**
 * Get premium icons
 */
export function getPremiumIcons(): AppIcon[] {
  return APP_ICONS.filter((icon) => icon.isPremium);
}

/**
 * Get icon by ID
 */
export function getIconById(id: string): AppIcon | undefined {
  return APP_ICONS.find((icon) => icon.id === id);
}

// ============================================
// ICON GENERATION GUIDE
// ============================================

export const ICON_GENERATION_GUIDE = {
  sizes: {
    ios: [
      { size: 1024, scale: 1, name: 'App Store' },
      { size: 180, scale: 3, name: 'iPhone Notification' },
      { size: 120, scale: 2, name: 'iPhone Notification' },
      { size: 87, scale: 3, name: 'iPhone Settings' },
      { size: 58, scale: 2, name: 'iPhone Settings' },
      { size: 80, scale: 2, name: 'iPhone Spotlight' },
      { size: 120, scale: 3, name: 'iPhone Spotlight' },
      { size: 167, scale: 2, name: 'iPad Pro' },
      { size: 152, scale: 2, name: 'iPad' },
    ],
    android: [
      { size: 512, density: 'xxxhdpi', name: 'Play Store' },
      { size: 192, density: 'xxxhdpi', name: 'Launcher' },
      { size: 144, density: 'xxhdpi', name: 'Launcher' },
      { size: 96, density: 'xhdpi', name: 'Launcher' },
      { size: 72, density: 'hdpi', name: 'Launcher' },
      { size: 48, density: 'mdpi', name: 'Launcher' },
    ],
  },

  designGuidelines: {
    ios: {
      shape: 'Rounded square (continuous curve)',
      cornerRadius: '22.5% of size',
      safeArea: '90% of icon size',
      background: 'Always include background (no transparency)',
      shadows: 'iOS applies shadows automatically',
      gradients: 'Use smooth gradients, avoid banding',
    },
    android: {
      shape: 'Multiple shapes (circle, square, rounded square)',
      adaptiveIcon: 'Foreground (108x108dp) + Background (108x108dp)',
      safeZone: 'Keep important content within 66dp circle',
      background: 'Required for adaptive icons',
      shadows: 'Can include custom shadows',
      gradients: 'Support for gradients',
    },
  },

  tools: [
    'Figma (design)',
    'Adobe Illustrator (design)',
    'App Icon Generator (export all sizes)',
    'Icon Slate (Mac app for icon generation)',
    'Android Asset Studio (Android icons)',
  ],

  tips: [
    'Use simple, recognizable shapes',
    'Test at small sizes (48x48px)',
    'Ensure contrast with light and dark backgrounds',
    'Avoid text (hard to read at small sizes)',
    'Use consistent branding across all variants',
    'Test on actual devices',
    'Consider color blindness',
  ],
};

// ============================================
// EXPORTS
// ============================================

export const AppIconManager = {
  isSupported: isAlternateIconSupported,
  getCurrent: getCurrentIcon,
  setIcon: setAppIcon,
  getByCategory: getIconsByCategory,
  getFreeIcons,
  getPremiumIcons,
  getById: getIconById,
  icons: APP_ICONS,
  categories: ICON_CATEGORIES,
  guide: ICON_GENERATION_GUIDE,
};

export default AppIconManager;
