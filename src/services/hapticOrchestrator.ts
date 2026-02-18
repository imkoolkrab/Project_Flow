/**
 * Haptic Feedback Orchestrator
 * Strategic haptic feedback for premium feel
 *
 * Maps every user action to appropriate haptic feedback
 * Following Apple HIG and iOS best practices
 */

import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// ============================================
// HAPTIC HIERARCHY (iOS-aligned)
// ============================================

export enum HapticType {
  // Light touch feedback for minor interactions
  LIGHT = 'light',

  // Medium feedback for standard interactions
  MEDIUM = 'medium',

  // Heavy feedback for important actions
  HEAVY = 'heavy',

  // Selection change (like scrolling through values)
  SELECTION = 'selection',

  // Success notification
  SUCCESS = 'success',

  // Warning notification
  WARNING = 'warning',

  // Error notification
  ERROR = 'error',
}

// ============================================
// HAPTIC CONFIGURATION
// ============================================

interface HapticConfig {
  enabled: boolean;
  intensityMultiplier: number; // 0.5 to 1.5
}

let hapticConfig: HapticConfig = {
  enabled: true,
  intensityMultiplier: 1.0,
};

// ============================================
// CORE HAPTIC FUNCTIONS
// ============================================

async function triggerImpact(style: Haptics.ImpactFeedbackStyle): Promise<void> {
  if (!hapticConfig.enabled || Platform.OS === 'web') return;

  try {
    await Haptics.impactAsync(style);
  } catch (error) {
    console.warn('Haptic feedback failed:', error);
  }
}

async function triggerNotification(type: Haptics.NotificationFeedbackType): Promise<void> {
  if (!hapticConfig.enabled || Platform.OS === 'web') return;

  try {
    await Haptics.notificationAsync(type);
  } catch (error) {
    console.warn('Haptic feedback failed:', error);
  }
}

async function triggerSelection(): Promise<void> {
  if (!hapticConfig.enabled || Platform.OS === 'web') return;

  try {
    await Haptics.selectionAsync();
  } catch (error) {
    console.warn('Haptic feedback failed:', error);
  }
}

// ============================================
// HAPTIC ORCHESTRATOR
// ============================================

export const HapticOrchestrator = {
  // Configuration
  setEnabled(enabled: boolean) {
    hapticConfig.enabled = enabled;
  },

  isEnabled(): boolean {
    return hapticConfig.enabled;
  },

  setIntensity(multiplier: number) {
    hapticConfig.intensityMultiplier = Math.max(0.5, Math.min(1.5, multiplier));
  },

  // ============================================
  // NAVIGATION HAPTICS
  // ============================================

  tabSwitch() {
    triggerSelection();
  },

  screenTransition() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  modalOpen() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
  },

  modalClose() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  drawerOpen() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
  },

  // ============================================
  // BUTTON & INTERACTION HAPTICS
  // ============================================

  buttonPress() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  buttonPressImportant() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
  },

  buttonPressCritical() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Heavy);
  },

  toggleSwitch() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  cardTap() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  longPress() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
  },

  // ============================================
  // SESSION HAPTICS
  // ============================================

  sessionStart() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
  },

  sessionPause() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
  },

  sessionResume() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
  },

  sessionComplete() {
    // Success with heavy impact for satisfaction
    triggerNotification(Haptics.NotificationFeedbackType.Success);
  },

  sessionCancel() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  // Timer tick (subtle, only for last 10 seconds)
  timerTick() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  // Final countdown (last 3 seconds)
  timerFinalTick() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
  },

  // ============================================
  // PICKER & SELECTOR HAPTICS
  // ============================================

  durationSelect() {
    triggerSelection();
  },

  clockStyleChange() {
    triggerSelection();
  },

  soundSelect() {
    triggerSelection();
  },

  volumeChange() {
    // Light haptic every 10% volume change
    triggerSelection();
  },

  // ============================================
  // ACHIEVEMENT & GAMIFICATION HAPTICS
  // ============================================

  achievementUnlock() {
    // Celebration - success notification
    triggerNotification(Haptics.NotificationFeedbackType.Success);
  },

  levelUp() {
    // Major achievement - success
    triggerNotification(Haptics.NotificationFeedbackType.Success);
  },

  streakMilestone() {
    // Streak milestone (3, 7, 30, 100 days)
    triggerNotification(Haptics.NotificationFeedbackType.Success);
  },

  xpGain() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  badgeEarned() {
    triggerNotification(Haptics.NotificationFeedbackType.Success);
  },

  challengeComplete() {
    triggerNotification(Haptics.NotificationFeedbackType.Success);
  },

  // ============================================
  // GOAL & MILESTONE HAPTICS
  // ============================================

  goalReached() {
    triggerNotification(Haptics.NotificationFeedbackType.Success);
  },

  dailyGoalMet() {
    triggerNotification(Haptics.NotificationFeedbackType.Success);
  },

  weeklyGoalMet() {
    triggerNotification(Haptics.NotificationFeedbackType.Success);
  },

  streakSaved() {
    // Saved a streak in the last hour
    triggerNotification(Haptics.NotificationFeedbackType.Success);
  },

  streakBroken() {
    // Warning for broken streak
    triggerNotification(Haptics.NotificationFeedbackType.Warning);
  },

  // ============================================
  // FEEDBACK & ERROR HAPTICS
  // ============================================

  success() {
    triggerNotification(Haptics.NotificationFeedbackType.Success);
  },

  warning() {
    triggerNotification(Haptics.NotificationFeedbackType.Warning);
  },

  error() {
    triggerNotification(Haptics.NotificationFeedbackType.Error);
  },

  validationError() {
    triggerNotification(Haptics.NotificationFeedbackType.Error);
  },

  // ============================================
  // WELLNESS & BREATHING HAPTICS
  // ============================================

  breathIn() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  breathOut() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  breathHold() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
  },

  meditationComplete() {
    triggerNotification(Haptics.NotificationFeedbackType.Success);
  },

  // ============================================
  // SOCIAL HAPTICS
  // ============================================

  friendRequestSent() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  friendRequestReceived() {
    triggerNotification(Haptics.NotificationFeedbackType.Success);
  },

  messageReceived() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  reactionAdded() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  // ============================================
  // SETTINGS & PREFERENCES HAPTICS
  // ============================================

  settingSaved() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
  },

  themeSwitched() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
  },

  notificationToggled() {
    triggerSelection();
  },

  accountAction() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
  },

  // ============================================
  // DATA & SYNC HAPTICS
  // ============================================

  syncComplete() {
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  syncFailed() {
    triggerNotification(Haptics.NotificationFeedbackType.Warning);
  },

  exportComplete() {
    triggerNotification(Haptics.NotificationFeedbackType.Success);
  },

  // ============================================
  // SPECIAL PATTERNS
  // ============================================

  // Double tap pattern
  async doubleTap() {
    await triggerImpact(Haptics.ImpactFeedbackStyle.Light);
    await new Promise(resolve => setTimeout(resolve, 50));
    await triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  // Triple celebration pattern
  async tripleCelebration() {
    await triggerImpact(Haptics.ImpactFeedbackStyle.Heavy);
    await new Promise(resolve => setTimeout(resolve, 100));
    await triggerImpact(Haptics.ImpactFeedbackStyle.Heavy);
    await new Promise(resolve => setTimeout(resolve, 100));
    await triggerImpact(Haptics.ImpactFeedbackStyle.Heavy);
  },

  // Countdown pattern (3-2-1)
  async countdown() {
    await triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
    await new Promise(resolve => setTimeout(resolve, 1000));
    await triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
    await new Promise(resolve => setTimeout(resolve, 1000));
    await triggerImpact(Haptics.ImpactFeedbackStyle.Heavy);
  },

  // Ascending intensity (build-up)
  async buildUp() {
    await triggerImpact(Haptics.ImpactFeedbackStyle.Light);
    await new Promise(resolve => setTimeout(resolve, 150));
    await triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
    await new Promise(resolve => setTimeout(resolve, 150));
    await triggerImpact(Haptics.ImpactFeedbackStyle.Heavy);
  },
};

// ============================================
// CONVENIENCE EXPORTS
// ============================================

export const haptics = HapticOrchestrator;

// Alias for backward compatibility
export default HapticOrchestrator;

// ============================================
// REACT HOOK
// ============================================

import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export function useHaptics() {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    // Load haptic preference
    AsyncStorage.getItem('hapticsEnabled').then((value) => {
      const isEnabled = value !== 'false';
      setEnabled(isEnabled);
      HapticOrchestrator.setEnabled(isEnabled);
    });
  }, []);

  const toggleHaptics = async (value: boolean) => {
    setEnabled(value);
    HapticOrchestrator.setEnabled(value);
    await AsyncStorage.setItem('hapticsEnabled', value.toString());
  };

  return {
    enabled,
    toggleHaptics,
    haptics: HapticOrchestrator,
  };
}
