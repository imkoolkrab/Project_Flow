/**
 * BreakOrchestrator — Central break lifecycle manager.
 *
 * Provides contextual break recommendations based on session type,
 * elapsed time, time of day, and focus block number.
 * Stores break feedback for future ML-based improvements.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ProfileSessionConfig } from './focusModeProfilesService';

// ============================================================================
// TYPES
// ============================================================================

export type BreakActivityType =
  | 'eye-rest'
  | 'stretch'
  | 'movement'
  | 'hydration'
  | 'mindfulness'
  | 'social';

export interface BreakActivity {
  id: string;
  type: BreakActivityType;
  name: string;
  duration: number; // seconds
  instructions: string;
  icon: string;
}

export interface BreakRecommendation {
  activity: BreakActivity;
  reason: string;
  confidence: number; // 0-1
}

export interface BreakFeedbackData {
  activityId: string;
  helpful: boolean | null; // null = skipped feedback
  timestamp: number;
  focusBlockNumber: number;
  sessionType: string;
}

export interface BreakConfig {
  breakDuration: number;
  longBreakDuration: number;
  sessionsBeforeLongBreak: number;
  autoStartBreaks: boolean;
  breakEnabled: boolean;
}

// ============================================================================
// BREAK ACTIVITIES CATALOG
// ============================================================================

const BREAK_ACTIVITIES: BreakActivity[] = [
  // Eye rest
  { id: 'eye-palming', type: 'eye-rest', name: 'Eye Palming', duration: 60, instructions: 'Close your eyes, cup your palms over them, and breathe deeply for 60 seconds.', icon: '👁️' },
  { id: '20-20-20', type: 'eye-rest', name: '20-20-20 Rule', duration: 20, instructions: 'Look at something 20 feet away for 20 seconds.', icon: '👀' },
  { id: 'eye-circles', type: 'eye-rest', name: 'Eye Circles', duration: 30, instructions: 'Slowly roll your eyes in circles — 5 clockwise, 5 counter-clockwise.', icon: '🔄' },

  // Stretch
  { id: 'neck-stretch', type: 'stretch', name: 'Neck & Shoulders', duration: 90, instructions: 'Gently tilt your head side to side, then roll your shoulders back 10 times.', icon: '🧘' },
  { id: 'wrist-stretch', type: 'stretch', name: 'Wrist & Hands', duration: 60, instructions: 'Extend arms, flex wrists up and down, then make fists and release 10 times.', icon: '✋' },
  { id: 'back-stretch', type: 'stretch', name: 'Back Stretch', duration: 90, instructions: 'Stand up, reach overhead, then slowly bend forward and touch your toes.', icon: '🙆' },

  // Movement
  { id: 'walk-around', type: 'movement', name: 'Quick Walk', duration: 120, instructions: 'Walk around the room or hallway for 2 minutes. Move those legs!', icon: '🚶' },
  { id: 'desk-push-ups', type: 'movement', name: 'Desk Push-ups', duration: 60, instructions: 'Do 10 push-ups against your desk or wall. Get that blood flowing!', icon: '💪' },
  { id: 'jumping-jacks', type: 'movement', name: 'Jumping Jacks', duration: 60, instructions: 'Do 20 jumping jacks to energize your body and mind.', icon: '⭐' },

  // Hydration
  { id: 'water-break', type: 'hydration', name: 'Water Break', duration: 30, instructions: 'Drink a full glass of water. Hydration = focus.', icon: '💧' },
  { id: 'tea-break', type: 'hydration', name: 'Tea Moment', duration: 120, instructions: 'Make yourself a cup of tea or coffee. Enjoy the ritual.', icon: '🍵' },

  // Mindfulness
  { id: 'deep-breathing', type: 'mindfulness', name: 'Deep Breathing', duration: 60, instructions: 'Breathe in for 4 counts, hold for 4, out for 4. Repeat 5 times.', icon: '🌬️' },
  { id: 'body-scan', type: 'mindfulness', name: 'Quick Body Scan', duration: 90, instructions: 'Close your eyes. Scan from head to toes, noticing any tension. Breathe into tight areas.', icon: '🧠' },
  { id: 'gratitude', type: 'mindfulness', name: 'Gratitude Moment', duration: 30, instructions: 'Think of 3 things you\'re grateful for right now. Smile.', icon: '🙏' },

  // Social
  { id: 'text-friend', type: 'social', name: 'Text a Friend', duration: 60, instructions: 'Send a quick message to someone you care about. Connection matters.', icon: '💬' },
];

// ============================================================================
// BREAK ORCHESTRATOR SERVICE
// ============================================================================

const FEEDBACK_KEY = 'break_feedback_history';
const MAX_FEEDBACK_ENTRIES = 200;

export class BreakOrchestrator {
  /**
   * Get a contextual break recommendation.
   */
  static getBreakRecommendation(context: {
    sessionType: string;
    elapsedMinutes: number;
    focusBlockNumber: number;
    timeOfDay: number; // hour 0-23
  }): BreakRecommendation {
    const { sessionType, elapsedMinutes, focusBlockNumber, timeOfDay } = context;

    let type: BreakActivityType;
    let reason: string;

    // Heuristic rules for contextual recommendations
    if (focusBlockNumber <= 1) {
      // First block: eye rest or hydration
      type = 'eye-rest';
      reason = 'Rest your eyes after the first focus block.';
    } else if (focusBlockNumber === 2) {
      // Second block: hydration or stretch
      type = elapsedMinutes > 45 ? 'stretch' : 'hydration';
      reason = elapsedMinutes > 45
        ? 'You\'ve been sitting for a while. Time to stretch!'
        : 'Stay hydrated to keep your focus sharp.';
    } else if (focusBlockNumber >= 3) {
      // Third+ block: movement or stretch
      type = 'movement';
      reason = 'Get your blood flowing for the final push!';
    } else if (timeOfDay >= 21 || timeOfDay < 6) {
      // Late night: mindfulness
      type = 'mindfulness';
      reason = 'Late-night focus needs mental reset.';
    } else {
      type = 'stretch';
      reason = 'A quick stretch to recharge.';
    }

    // Find a matching activity
    const candidates = BREAK_ACTIVITIES.filter((a) => a.type === type);
    const activity = candidates[Math.floor(Math.random() * candidates.length)] || BREAK_ACTIVITIES[0];

    return { activity, reason, confidence: 0.8 };
  }

  /**
   * Determine if a break should trigger based on config.
   */
  static shouldTriggerBreak(
    config: BreakConfig,
    currentBlock: number
  ): { trigger: boolean; isLongBreak: boolean } {
    if (!config.breakEnabled) return { trigger: false, isLongBreak: false };

    const isLongBreak = currentBlock > 0 && currentBlock % config.sessionsBeforeLongBreak === 0;
    return { trigger: true, isLongBreak };
  }

  /**
   * Record break feedback for future recommendation improvement.
   */
  static async recordBreakFeedback(feedback: BreakFeedbackData): Promise<void> {
    try {
      const raw = await AsyncStorage.getItem(FEEDBACK_KEY);
      const entries: BreakFeedbackData[] = raw ? JSON.parse(raw) : [];

      entries.unshift(feedback);
      if (entries.length > MAX_FEEDBACK_ENTRIES) {
        entries.length = MAX_FEEDBACK_ENTRIES;
      }

      await AsyncStorage.setItem(FEEDBACK_KEY, JSON.stringify(entries));
    } catch (e) {
      console.warn('[BreakOrchestrator] Failed to record feedback:', e);
    }
  }

  /**
   * Get break statistics from feedback history.
   */
  static async getBreakStats(): Promise<{
    totalBreaks: number;
    avgHelpfulness: number;
    preferredTypes: BreakActivityType[];
  }> {
    try {
      const raw = await AsyncStorage.getItem(FEEDBACK_KEY);
      const entries: BreakFeedbackData[] = raw ? JSON.parse(raw) : [];

      if (entries.length === 0) {
        return { totalBreaks: 0, avgHelpfulness: 0, preferredTypes: [] };
      }

      const withFeedback = entries.filter((e) => e.helpful !== null);
      const helpfulCount = withFeedback.filter((e) => e.helpful === true).length;
      const avgHelpfulness = withFeedback.length > 0 ? helpfulCount / withFeedback.length : 0;

      // Find preferred types from the catalog
      const activityCounts = new Map<BreakActivityType, number>();
      for (const entry of entries.filter((e) => e.helpful === true)) {
        const activity = BREAK_ACTIVITIES.find((a) => a.id === entry.activityId);
        if (activity) {
          activityCounts.set(activity.type, (activityCounts.get(activity.type) || 0) + 1);
        }
      }

      const preferredTypes = [...activityCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([type]) => type);

      return { totalBreaks: entries.length, avgHelpfulness, preferredTypes };
    } catch {
      return { totalBreaks: 0, avgHelpfulness: 0, preferredTypes: [] };
    }
  }

  /**
   * Get all available break activities.
   */
  static getAllActivities(): BreakActivity[] {
    return [...BREAK_ACTIVITIES];
  }

  /**
   * Get activities by type.
   */
  static getActivitiesByType(type: BreakActivityType): BreakActivity[] {
    return BREAK_ACTIVITIES.filter((a) => a.type === type);
  }
}
