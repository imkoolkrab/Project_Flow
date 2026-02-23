/**
 * ThemeContext - Provides dynamic dark/light colors to the entire app
 * Reads the 'darkMode' setting ('System'/'Light'/'Dark') from AsyncStorage
 * and maps it to the correct color palette.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LIGHT_COLORS, DARK_COLORS, type ThemeColors } from '../constants/theme';

interface ThemeContextValue {
  isDark: boolean;
  colors: ThemeColors;
  darkModeSetting: string;
}

const ThemeContext = createContext<ThemeContextValue>({
  isDark: false,
  colors: LIGHT_COLORS,
  darkModeSetting: 'System',
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useColorScheme();
  const [darkModeSetting, setDarkModeSetting] = useState<string>('System');

  // Load dark mode preference from AsyncStorage
  useEffect(() => {
    const loadSetting = async () => {
      try {
        const stored = await AsyncStorage.getItem('darkMode');
        if (stored) setDarkModeSetting(stored);
      } catch {
        // ignore
      }
    };
    loadSetting();

    // Poll for changes every 2 seconds (simple approach without event bus)
    const interval = setInterval(loadSetting, 2000);
    return () => clearInterval(interval);
  }, []);

  const isDark = (() => {
    if (darkModeSetting === 'Dark') return true;
    if (darkModeSetting === 'Light') return false;
    // System default
    return systemColorScheme === 'dark';
  })();

  const colors: ThemeColors = isDark ? DARK_COLORS : LIGHT_COLORS;

  return (
    <ThemeContext.Provider value={{ isDark, colors, darkModeSetting }}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Hook to consume theme colors anywhere in the app.
 * Returns dynamic colors based on current dark/light mode.
 */
export function useThemeColors() {
  return useContext(ThemeContext);
}
