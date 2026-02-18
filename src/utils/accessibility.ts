/**
 * Accessibility Utilities
 * VoiceOver labels, contrast checking, Dynamic Type support
 *
 * Features:
 * - Semantic labels for screen readers
 * - Color contrast validation (WCAG AA/AAA)
 * - Dynamic Type scaling
 * - Reduced motion support
 */

import { AccessibilityInfo, Platform } from 'react-native';
import { FONT_SIZES } from '../constants/theme';

// ============================================
// VOICEOVER / TALKBACK LABELS
// ============================================

export const AccessibilityLabels = {
  // Navigation
  homeTab: 'Home tab',
  impactTab: 'Impact tab',
  socialTab: 'Social tab',
  statsTab: 'Statistics tab',
  settingsTab: 'Settings tab',

  // Session Actions
  startSession: (duration: number) => `Start ${duration} minute focus session`,
  pauseSession: 'Pause focus session',
  resumeSession: 'Resume focus session',
  cancelSession: 'Cancel focus session',
  completeSession: 'Session completed',

  // Duration Selection
  selectDuration: (duration: number) => `Select ${duration} minutes`,
  selectedDuration: (duration: number) => `${duration} minutes selected`,

  // Stats
  totalSessions: (count: number) => `${count} total sessions completed`,
  currentStreak: (days: number) => `${days} day streak`,
  dailyGoal: (current: number, goal: number) =>
    `${current} of ${goal} minutes completed today`,
  weeklyProgress: (percentage: number) => `${percentage}% of weekly goal completed`,

  // Achievements
  achievement: (name: string, description: string) =>
    `Achievement: ${name}. ${description}`,
  achievementLocked: (name: string) => `${name} achievement locked`,
  achievementUnlocked: (name: string) => `${name} achievement unlocked`,

  // Settings
  toggleNotifications: (enabled: boolean) =>
    `Notifications ${enabled ? 'enabled' : 'disabled'}`,
  toggleSound: (enabled: boolean) => `Sound effects ${enabled ? 'enabled' : 'disabled'}`,
  toggleHaptics: (enabled: boolean) => `Haptic feedback ${enabled ? 'enabled' : 'disabled'}`,
  adjustVolume: (value: number) => `Volume set to ${Math.round(value * 100)}%`,

  // Social
  friendRequest: (name: string) => `Friend request from ${name}`,
  friendsCount: (count: number) => `${count} friends`,
  liveActivity: (count: number) => `${count} people focusing right now`,

  // Empty States
  noSessions: 'No focus sessions yet. Start your first session to begin.',
  noStats: 'No statistics yet. Complete a session to see your data.',
  noFriends: 'No friends yet. Invite friends to connect.',

  // Errors
  networkError: 'Network connection error. Your data is safe and will sync when online.',
  genericError: 'Something went wrong. Please try again.',
};

// ============================================
// CONTRAST CHECKING (WCAG Compliance)
// ============================================

/**
 * Calculate relative luminance of a color
 * @param hex - Hex color code (e.g., '#007AFF')
 * @returns Relative luminance (0-1)
 */
function getLuminance(hex: string): number {
  // Remove # if present
  hex = hex.replace('#', '');

  // Convert to RGB
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  // Apply gamma correction
  const [rs, gs, bs] = [r, g, b].map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );

  // Calculate luminance
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Calculate contrast ratio between two colors
 * @param color1 - First color (hex)
 * @param color2 - Second color (hex)
 * @returns Contrast ratio (1-21)
 */
export function getContrastRatio(color1: string, color2: string): number {
  const l1 = getLuminance(color1);
  const l2 = getLuminance(color2);

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check if contrast ratio meets WCAG AA standard (4.5:1 for normal text, 3:1 for large text)
 */
export function meetsWCAGAA(foreground: string, background: string, isLargeText = false): boolean {
  const ratio = getContrastRatio(foreground, background);
  return isLargeText ? ratio >= 3 : ratio >= 4.5;
}

/**
 * Check if contrast ratio meets WCAG AAA standard (7:1 for normal text, 4.5:1 for large text)
 */
export function meetsWCAGAAA(
  foreground: string,
  background: string,
  isLargeText = false
): boolean {
  const ratio = getContrastRatio(foreground, background);
  return isLargeText ? ratio >= 4.5 : ratio >= 7;
}

/**
 * Validate all theme colors for accessibility
 */
export function validateThemeColors(colors: Record<string, string>): {
  passed: boolean;
  issues: string[];
} {
  const issues: string[] = [];

  // Check text on background contrast
  const checks = [
    { fg: colors.textPrimary, bg: colors.bg, label: 'Primary text on background' },
    { fg: colors.textPrimary, bg: colors.card, label: 'Primary text on card' },
    { fg: colors.textSecondary, bg: colors.bg, label: 'Secondary text on background' },
    { fg: colors.textInverse, bg: colors.tint, label: 'Inverse text on tint' },
  ];

  checks.forEach(({ fg, bg, label }) => {
    if (!meetsWCAGAA(fg, bg)) {
      issues.push(`${label}: Contrast ratio too low (${getContrastRatio(fg, bg).toFixed(2)}:1)`);
    }
  });

  return {
    passed: issues.length === 0,
    issues,
  };
}

// ============================================
// DYNAMIC TYPE SCALING
// ============================================

/**
 * Scale font size based on user's accessibility settings
 */
export async function getAccessibilityFontScale(): Promise<number> {
  try {
    const scale = await AccessibilityInfo.getRecommendedFontScale();
    // Limit scaling to reasonable bounds (0.85 - 1.5)
    return Math.max(0.85, Math.min(1.5, scale || 1));
  } catch (error) {
    return 1;
  }
}

/**
 * Get scaled font size for Dynamic Type
 */
export function getScaledFontSize(
  baseSize: keyof typeof FONT_SIZES,
  scale: number = 1
): number {
  return Math.round(FONT_SIZES[baseSize] * scale);
}

/**
 * Get line height for scaled text
 */
export function getLineHeight(fontSize: number): number {
  // iOS standard: 1.2 for headings, 1.5 for body
  return fontSize > 20 ? fontSize * 1.2 : fontSize * 1.5;
}

// ============================================
// REDUCED MOTION
// ============================================

let reducedMotionEnabled = false;

/**
 * Check if reduced motion is enabled
 */
export async function isReducedMotionEnabled(): Promise<boolean> {
  try {
    reducedMotionEnabled = await AccessibilityInfo.isReduceMotionEnabled();
    return reducedMotionEnabled;
  } catch (error) {
    return false;
  }
}

/**
 * Get if reduced motion is currently enabled (cached)
 */
export function getReducedMotion(): boolean {
  return reducedMotionEnabled;
}

/**
 * Listen for reduced motion changes
 */
export function subscribeToReducedMotion(callback: (enabled: boolean) => void) {
  return AccessibilityInfo.addEventListener('reduceMotionChanged', callback);
}

/**
 * Get animation duration based on reduced motion preference
 */
export function getAnimationDuration(defaultDuration: number): number {
  return reducedMotionEnabled ? 0 : defaultDuration;
}

// ============================================
// SCREEN READER
// ============================================

let screenReaderEnabled = false;

/**
 * Check if screen reader is enabled
 */
export async function isScreenReaderEnabled(): Promise<boolean> {
  try {
    screenReaderEnabled = await AccessibilityInfo.isScreenReaderEnabled();
    return screenReaderEnabled;
  } catch (error) {
    return false;
  }
}

/**
 * Get if screen reader is currently enabled (cached)
 */
export function getScreenReaderEnabled(): boolean {
  return screenReaderEnabled;
}

/**
 * Listen for screen reader changes
 */
export function subscribeToScreenReader(callback: (enabled: boolean) => void) {
  return AccessibilityInfo.addEventListener('screenReaderChanged', callback);
}

/**
 * Announce message to screen reader
 */
export function announceForAccessibility(message: string) {
  AccessibilityInfo.announceForAccessibility(message);
}

/**
 * Announce message with delay
 */
export function announceForAccessibilityWithDelay(message: string, delay: number = 500) {
  setTimeout(() => {
    AccessibilityInfo.announceForAccessibility(message);
  }, delay);
}

// ============================================
// TOUCH TARGET SIZE
// ============================================

/**
 * Minimum touch target size (iOS: 44pt, Android: 48dp)
 */
export const MIN_TOUCH_TARGET = Platform.select({ ios: 44, android: 48, default: 44 });

/**
 * Check if element meets minimum touch target size
 */
export function meetsTouchTargetSize(width: number, height: number): boolean {
  return width >= MIN_TOUCH_TARGET && height >= MIN_TOUCH_TARGET;
}

/**
 * Get minimum padding needed to reach touch target size
 */
export function getTouchTargetPadding(size: number): number {
  if (size >= MIN_TOUCH_TARGET) return 0;
  return (MIN_TOUCH_TARGET - size) / 2;
}

// ============================================
// ACCESSIBILITY HINTS
// ============================================

export const AccessibilityHints = {
  button: 'Double tap to activate',
  toggleButton: (state: boolean) => `Double tap to ${state ? 'disable' : 'enable'}`,
  slider: 'Swipe up or down to adjust value',
  link: 'Double tap to open',
  expandable: (expanded: boolean) =>
    `Double tap to ${expanded ? 'collapse' : 'expand'}`,
  dismissible: 'Swipe to dismiss',
  navigable: 'Double tap to navigate',
  selectable: 'Double tap to select',
};

// ============================================
// INITIALIZATION
// ============================================

/**
 * Initialize accessibility state
 * Call this in App.tsx on mount
 */
export async function initializeAccessibility() {
  await Promise.all([isReducedMotionEnabled(), isScreenReaderEnabled()]);

  // Subscribe to changes
  subscribeToReducedMotion((enabled) => {
    reducedMotionEnabled = enabled;
  });

  subscribeToScreenReader((enabled) => {
    screenReaderEnabled = enabled;
  });

  console.log('✅ Accessibility initialized:', {
    reducedMotion: reducedMotionEnabled,
    screenReader: screenReaderEnabled,
  });
}

// ============================================
// REACT HOOK
// ============================================

import { useState as useStateRN, useEffect as useEffectRN } from 'react';

export function useAccessibility() {
  const [state, setState] = useStateRN({
    reducedMotion: reducedMotionEnabled,
    screenReader: screenReaderEnabled,
    fontScale: 1,
  });

  useEffectRN(() => {
    // Load initial state
    const init = async () => {
      const [motion, reader, scale] = await Promise.all([
        isReducedMotionEnabled(),
        isScreenReaderEnabled(),
        getAccessibilityFontScale(),
      ]);

      setState({
        reducedMotion: motion,
        screenReader: reader,
        fontScale: scale,
      });
    };

    init();

    // Subscribe to changes
    const motionSub = subscribeToReducedMotion((enabled) => {
      setState((prev) => ({ ...prev, reducedMotion: enabled }));
    });

    const readerSub = subscribeToScreenReader((enabled) => {
      setState((prev) => ({ ...prev, screenReader: enabled }));
    });

    return () => {
      motionSub?.remove();
      readerSub?.remove();
    };
  }, []);

  return {
    ...state,
    getAnimationDuration,
    announceForAccessibility,
    labels: AccessibilityLabels,
    hints: AccessibilityHints,
  };
}
