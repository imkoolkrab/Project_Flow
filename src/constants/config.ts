import { FocusModeConfig } from '../types';

export const FOCUS_MODES: FocusModeConfig[] = [
  { id: 'pomodoro', name: 'Pomodoro', duration: 25, icon: '🍅' },
  { id: 'deep', name: 'Deep Work', duration: 45, icon: '🧠' },
  { id: 'quick', name: 'Quick', duration: 15, icon: '⚡' },
];

export const APP_CONFIG = {
  appName: 'Flow',
  version: '1.0.0',
  apiUrl: 'https://api.flow.app', // placeholder
};