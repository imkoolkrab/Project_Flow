import { FocusModeConfig } from './index';

export type RootTabParamList = {
  Home: undefined;
  Coach: undefined;
  Stats: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Main: undefined;
  Focus: { mode: FocusModeConfig };
  Complete: { mode: FocusModeConfig };
};