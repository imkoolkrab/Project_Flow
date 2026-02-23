export interface Session {
  id: string;
  date: string;
  duration: number;
  mode: FocusMode;
  completed: boolean;
  flowScore?: number;
  rating?: number;
  intention?: string;
  reflection?: string;
}

export type FocusMode = 'pomodoro' | 'deep' | 'quick' | 'breathe' | 'meditate' | 'stretch';

export interface FocusModeConfig {
  id: FocusMode;
  name: string;
  duration: number;
  icon: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  streak: number;
  totalSessions: number;
  totalMinutes: number;
}

export interface Commitment {
  id: string;
  goal: number;
  stake: number;
  recipient: string;
  recipientType: 'charity' | 'anti';
  startDate: string;
  endDate: string;
  progress: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}