/**
 * Theme Hook - Perfect Dark Mode Implementation
 * Automatic theme switching with smooth transitions
 *
 * Features:
 * - Auto dark mode based on time (8 PM - 7 AM)
 * - Manual override
 * - Smooth transitions
 * - Contrast-tested colors
 * - Persistent preferences
 */

import { useState, useEffect, useCallback } from 'react';
import { useColorScheme, Appearance } from 'react-native';
import { useBatchedStore } from './useBatchedStore';
import { LIGHT_COLORS, DARK_COLORS, type ThemeColors } from '../constants/theme';

export type ThemeMode = 'light' | 'dark' | 'auto';

interface ThemePreferences {
  mode: ThemeMode;
  autoScheduleEnabled: boolean;
  autoDarkStart: number; // 0-23 (default: 20 = 8 PM)
  autoDarkEnd: number; // 0-23 (default: 7 = 7 AM)
}

const DEFAULT_PREFERENCES: ThemePreferences = {
  mode: 'auto',
  autoScheduleEnabled: true,
  autoDarkStart: 20, // 8 PM
  autoDarkEnd: 7, // 7 AM
};

/**
 * useTheme Hook
 * Manages theme state with auto-scheduling and manual overrides
 */
export function useTheme() {
  const systemColorScheme = useColorScheme();
  const [preferences, setPreferences] = useBatchedStore<ThemePreferences>('themePreferences', DEFAULT_PREFERENCES);
  const [isDark, setIsDark] = useState(false);

  // Update theme when preferences or system changes
  useEffect(() => {
    updateTheme();
  }, [preferences, systemColorScheme]);

  // Auto-schedule check (every minute)
  useEffect(() => {
    if (!preferences.autoScheduleEnabled) return;

    const interval = setInterval(() => {
      updateTheme();
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [preferences]);

  const updateTheme = () => {
    const shouldBeDark = calculateTheme(preferences, systemColorScheme);
    setIsDark(shouldBeDark);
  };

  const setThemeMode = useCallback(
    (mode: ThemeMode) => {
      setPreferences({ ...preferences, mode });
    },
    [preferences, setPreferences]
  );

  const toggleTheme = useCallback(() => {
    const newMode: ThemeMode = isDark ? 'light' : 'dark';
    setPreferences({ ...preferences, mode: newMode });
  }, [isDark, preferences, setPreferences]);

  const setAutoSchedule = useCallback(
    (enabled: boolean) => {
      setPreferences({ ...preferences, autoScheduleEnabled: enabled });
    },
    [preferences, setPreferences]
  );

  const setAutoScheduleTimes = useCallback(
    (start: number, end: number) => {
      setPreferences({
        ...preferences,
        autoDarkStart: start,
        autoDarkEnd: end,
      });
    },
    [preferences, setPreferences]
  );

  const colors: ThemeColors = isDark ? DARK_COLORS : LIGHT_COLORS;

  return {
    // State
    isDark,
    colors,
    mode: preferences.mode,
    autoScheduleEnabled: preferences.autoScheduleEnabled,
    autoDarkStart: preferences.autoDarkStart,
    autoDarkEnd: preferences.autoDarkEnd,

    // Actions
    setThemeMode,
    toggleTheme,
    setAutoSchedule,
    setAutoScheduleTimes,
  };
}

/**
 * Calculate if dark mode should be active
 */
function calculateTheme(
  preferences: ThemePreferences,
  systemColorScheme: 'light' | 'dark' | null | undefined
): boolean {
  // Manual override
  if (preferences.mode === 'light') return false;
  if (preferences.mode === 'dark') return true;

  // Auto mode
  if (preferences.autoScheduleEnabled) {
    const hour = new Date().getHours();
    const { autoDarkStart, autoDarkEnd } = preferences;

    // Handle overnight range (e.g., 20:00 - 07:00)
    if (autoDarkStart > autoDarkEnd) {
      return hour >= autoDarkStart || hour < autoDarkEnd;
    }

    // Handle same-day range (e.g., 12:00 - 14:00)
    return hour >= autoDarkStart && hour < autoDarkEnd;
  }

  // Fall back to system preference
  return systemColorScheme === 'dark';
}

/**
 * Helper to get colors based on theme
 */
export function getThemeColors(isDark: boolean): ThemeColors {
  return isDark ? DARK_COLORS : LIGHT_COLORS;
}
