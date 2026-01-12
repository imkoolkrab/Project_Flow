import { useStore } from './useStore';

export interface AppSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  tickSound: boolean;
  clockId: string;
}

export function useSettings() {
  const [soundEnabled, setSoundEnabled] = useStore<boolean>('soundEnabled', true);
  const [hapticsEnabled, setHapticsEnabled] = useStore<boolean>('hapticsEnabled', true);
  const [tickSound, setTickSound] = useStore<boolean>('tickSound', false);
  const [clockId, setClockId] = useStore<string>('selectedClock', 'swiss-railway');

  return {
    soundEnabled,
    setSoundEnabled,
    hapticsEnabled,
    setHapticsEnabled,
    tickSound,
    setTickSound,
    clockId,
    setClockId,
  };
}