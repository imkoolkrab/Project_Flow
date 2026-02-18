import { useBatchedStore } from './useBatchedStore';
import { applyAppTheme } from '../constants/theme';
import { useEffect } from 'react';

export interface AppSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  tickSound: boolean;
  clockId: string;
  appThemeId: string;
}

export function useSettings() {
  const [soundEnabled, setSoundEnabled] = useBatchedStore<boolean>('soundEnabled', true);
  const [hapticsEnabled, setHapticsEnabled] = useBatchedStore<boolean>('hapticsEnabled', true);
  const [tickSound, setTickSound] = useBatchedStore<boolean>('tickSound', false);
  const [clockId, setClockId] = useBatchedStore<string>('selectedClock', 'swiss-railway');
  const [appThemeId, setAppThemeId] = useBatchedStore<string>('appThemeId', 'ocean-blue');

  // Apply theme whenever it changes
  useEffect(() => {
    applyAppTheme(appThemeId);
  }, [appThemeId]);

  return {
    soundEnabled,
    setSoundEnabled,
    hapticsEnabled,
    setHapticsEnabled,
    tickSound,
    setTickSound,
    clockId,
    setClockId,
    appThemeId,
    setAppThemeId,
  };
}