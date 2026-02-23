/**
 * useBreakSession — State machine hook for the guided break lifecycle.
 *
 * Phases: idle → pending → active → feedback → complete
 *
 * After 'complete', the consumer checks `isLongBreak`:
 *   • true  → session cycle done (navigate to CompleteScreen)
 *   • false → call resetForNextBlock() and restart the focus timer
 */
import { useState, useCallback, useRef, useEffect } from 'react';
import {
  BreakOrchestrator,
  BreakConfig,
  BreakRecommendation,
  BreakFeedbackData,
} from '../services/breakOrchestrator';

export type BreakPhase = 'idle' | 'pending' | 'active' | 'feedback' | 'complete';

export interface BreakSummaryData {
  breaksTaken: number;
  totalBreakTime: number; // seconds
  breakHistory: Array<{
    activityId: string;
    type: string;
    helpful: boolean | null;
  }>;
}

interface BreakSessionState {
  phase: BreakPhase;
  recommendation: BreakRecommendation | null;
  isLongBreak: boolean;
  breakDuration: number; // minutes
  currentBlock: number;
  breaksTaken: number;
  totalBreakTime: number; // seconds
  breakHistory: BreakSummaryData['breakHistory'];
}

const INITIAL_STATE: BreakSessionState = {
  phase: 'idle',
  recommendation: null,
  isLongBreak: false,
  breakDuration: 0,
  currentBlock: 0,
  breaksTaken: 0,
  totalBreakTime: 0,
  breakHistory: [],
};

export function useBreakSession(config: BreakConfig, sessionType: string) {
  const [state, setState] = useState<BreakSessionState>(INITIAL_STATE);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  /** Trigger a break after a focus block completes. */
  const triggerBreak = useCallback(
    (elapsedMinutes: number) => {
      setState((prev) => {
        const nextBlock = prev.currentBlock + 1;
        const isLongBreak =
          nextBlock > 0 && nextBlock % config.sessionsBeforeLongBreak === 0;

        const recommendation = BreakOrchestrator.getBreakRecommendation({
          sessionType,
          elapsedMinutes,
          focusBlockNumber: nextBlock,
          timeOfDay: new Date().getHours(),
        });

        const breakDuration = isLongBreak
          ? config.longBreakDuration
          : config.breakDuration;

        return {
          ...prev,
          phase: 'pending' as const,
          recommendation,
          isLongBreak,
          breakDuration,
          currentBlock: nextBlock,
        };
      });
    },
    [config, sessionType],
  );

  /** User chose to start the recommended break activity. */
  const startBreak = useCallback(() => {
    setState((prev) => ({ ...prev, phase: 'active' as const }));
  }, []);

  /** User chose to skip the break entirely. */
  const skipBreak = useCallback(() => {
    setState((prev) => ({ ...prev, phase: 'complete' as const }));
  }, []);

  /** Break activity timer finished (or user skipped the activity). */
  const completeBreak = useCallback(() => {
    setState((prev) => ({
      ...prev,
      phase: 'feedback' as const,
      breaksTaken: prev.breaksTaken + 1,
      totalBreakTime:
        prev.totalBreakTime + (prev.recommendation?.activity.duration || 0),
    }));
  }, []);

  /** Record feedback and move to complete phase. */
  const submitFeedback = useCallback(
    async (helpful: boolean | null) => {
      const { recommendation, currentBlock } = stateRef.current;

      if (recommendation) {
        const feedback: BreakFeedbackData = {
          activityId: recommendation.activity.id,
          helpful,
          timestamp: Date.now(),
          focusBlockNumber: currentBlock,
          sessionType,
        };
        await BreakOrchestrator.recordBreakFeedback(feedback);

        setState((prev) => ({
          ...prev,
          phase: 'complete' as const,
          breakHistory: [
            ...prev.breakHistory,
            {
              activityId: recommendation.activity.id,
              type: recommendation.activity.type,
              helpful,
            },
          ],
        }));
      } else {
        setState((prev) => ({ ...prev, phase: 'complete' as const }));
      }
    },
    [sessionType],
  );

  /** Reset phase to idle for the next focus block (keeps counters). */
  const resetForNextBlock = useCallback(() => {
    setState((prev) => ({
      ...prev,
      phase: 'idle' as const,
      recommendation: null,
      isLongBreak: false,
    }));
  }, []);

  /** Full reset (new session). */
  const reset = useCallback(() => {
    setState(INITIAL_STATE);
  }, []);

  return {
    ...state,
    triggerBreak,
    startBreak,
    skipBreak,
    completeBreak,
    submitFeedback,
    resetForNextBlock,
    reset,
  };
}
