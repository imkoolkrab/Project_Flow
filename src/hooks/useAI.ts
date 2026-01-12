/**
 * useAI Hook
 * React hook for accessing Flow's AI capabilities
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Session } from '../types';
import {
  AIContext,
  UserBehaviorProfile,
  FocusPrediction,
  AIInsight,
  MentalStateEstimate,
  AdaptiveMessage,
  WellnessRecommendation,
  AchievementPrediction,
  ChallengeRecommendation,
} from '../services/ai/types';
import { SmartNotification } from '../services/ai/smartNotifications';
import {
  buildAIContext,
  analyzeUserBehavior,
  predictOptimalSession,
  generateSmartSchedule,
  determineCoachingStrategy,
  generateAdaptiveMessage,
  estimateMentalState,
  getAdaptiveSessionParams,
  getMidSessionIntervention,
  generateInsights,
  predictAchievements,
  recommendChallenges,
  generateSmartNotifications,
  getPreSessionWellness,
  getPostSessionWellness,
  getAmbientSoundRecommendation,
} from '../services/ai';

// ============================================
// MAIN AI HOOK
// ============================================

interface UseAIOptions {
  sessions: Session[];
  streak: number;
  dailyGoal: number;
  recentRatings?: number[];
}

interface UseAIReturn {
  // Core AI state
  context: AIContext | null;
  profile: UserBehaviorProfile | null;
  mentalState: MentalStateEstimate | null;
  isLoading: boolean;

  // Predictions
  prediction: FocusPrediction | null;
  suggestedDuration: number;
  suggestedMode: 'quick' | 'pomodoro' | 'deep';
  successProbability: number;

  // Coaching
  coachMessage: AdaptiveMessage | null;
  refreshCoachMessage: () => void;

  // Insights
  insights: AIInsight[];
  topInsight: AIInsight | null;

  // Achievements
  achievementPredictions: AchievementPrediction[];
  challenges: ChallengeRecommendation[];

  // Wellness
  preSessionWellness: WellnessRecommendation | null;
  getPostSessionRecommendation: (duration: number, flowScore: number) => WellnessRecommendation | null;
  getAmbientSound: (mode: 'quick' | 'pomodoro' | 'deep') => { soundId: string; reason: string };

  // Notifications
  smartNotifications: SmartNotification[];

  // Actions
  refresh: () => void;
}

export function useAI(options: UseAIOptions): UseAIReturn {
  const { sessions, streak, dailyGoal, recentRatings = [] } = options;

  const [isLoading, setIsLoading] = useState(true);
  const [messageRefreshKey, setMessageRefreshKey] = useState(0);

  // Build AI context
  const context = useMemo(() => {
    if (sessions.length === 0 && streak === 0) return null;
    return buildAIContext(sessions, streak, dailyGoal);
  }, [sessions, streak, dailyGoal]);

  // Analyze user behavior
  const profile = useMemo(() => {
    return analyzeUserBehavior(sessions);
  }, [sessions]);

  // Estimate mental state
  const mentalState = useMemo(() => {
    if (!context) return null;
    return estimateMentalState(context, profile, recentRatings);
  }, [context, profile, recentRatings]);

  // Generate prediction
  const prediction = useMemo(() => {
    if (!context) return null;
    return predictOptimalSession(context, profile);
  }, [context, profile]);

  // Generate coaching message
  const coachMessage = useMemo(() => {
    if (!context || !mentalState) return null;
    const strategy = determineCoachingStrategy(context, profile);
    return generateAdaptiveMessage(context, profile, strategy, 'pre_session');
  }, [context, profile, mentalState, messageRefreshKey]);

  // Generate insights
  const insights = useMemo(() => {
    if (!context) return [];
    return generateInsights(context, profile);
  }, [context, profile]);

  // Achievement predictions
  const achievementPredictions = useMemo(() => {
    if (!context) return [];
    return predictAchievements(context, profile);
  }, [context, profile]);

  // Challenge recommendations
  const challenges = useMemo(() => {
    if (!context) return [];
    return recommendChallenges(context, profile);
  }, [context, profile]);

  // Pre-session wellness
  const preSessionWellness = useMemo(() => {
    if (!context || !mentalState) return null;
    return getPreSessionWellness(context, profile, mentalState);
  }, [context, profile, mentalState]);

  // Smart notifications
  const smartNotifications = useMemo(() => {
    if (!context) return [];
    return generateSmartNotifications(context, profile, {
      enabled: true,
      quietHoursStart: 22,
      quietHoursEnd: 7,
      maxPerDay: 5,
      preferredTypes: [],
      aggressiveness: 'balanced',
    });
  }, [context, profile]);

  // Set loading to false after initial computation
  useEffect(() => {
    setIsLoading(false);
  }, [context]);

  // Callbacks
  const refreshCoachMessage = useCallback(() => {
    setMessageRefreshKey(k => k + 1);
  }, []);

  const refresh = useCallback(() => {
    setIsLoading(true);
    setMessageRefreshKey(k => k + 1);
    // The useMemo hooks will recalculate on next render
    setTimeout(() => setIsLoading(false), 100);
  }, []);

  const getPostSessionRecommendation = useCallback(
    (duration: number, flowScore: number): WellnessRecommendation | null => {
      if (!context || !mentalState) return null;
      return getPostSessionWellness(duration, flowScore, context, profile, mentalState);
    },
    [context, profile, mentalState]
  );

  const getAmbientSound = useCallback(
    (mode: 'quick' | 'pomodoro' | 'deep') => {
      if (!context || !mentalState) {
        return { soundId: 'rain', reason: 'Classic rain sounds for focus.' };
      }
      return getAmbientSoundRecommendation(context, profile, mentalState, mode);
    },
    [context, profile, mentalState]
  );

  return {
    // Core state
    context,
    profile,
    mentalState,
    isLoading,

    // Predictions
    prediction,
    suggestedDuration: prediction?.optimalDuration ?? 25,
    suggestedMode: prediction?.optimalMode ?? 'pomodoro',
    successProbability: prediction?.successProbability ?? 0.7,

    // Coaching
    coachMessage,
    refreshCoachMessage,

    // Insights
    insights,
    topInsight: insights[0] ?? null,

    // Achievements
    achievementPredictions,
    challenges,

    // Wellness
    preSessionWellness,
    getPostSessionRecommendation,
    getAmbientSound,

    // Notifications
    smartNotifications,

    // Actions
    refresh,
  };
}

// ============================================
// SPECIALIZED HOOKS
// ============================================

/**
 * Hook for session-specific AI features
 */
export function useSessionAI(
  sessions: Session[],
  streak: number,
  currentDuration: number,
  elapsedMinutes: number
) {
  const profile = useMemo(() => analyzeUserBehavior(sessions), [sessions]);

  const intervention = useMemo(() => {
    return getMidSessionIntervention(elapsedMinutes, currentDuration, profile);
  }, [elapsedMinutes, currentDuration, profile]);

  const adaptiveParams = useMemo(() => {
    const context = buildAIContext(sessions, streak, 60);
    const mentalState = estimateMentalState(context, profile, []);
    return getAdaptiveSessionParams(context, profile, mentalState);
  }, [sessions, streak, profile]);

  return {
    intervention,
    adaptiveParams,
    shouldShowIntervention: intervention.shouldIntervene,
    interventionMessage: intervention.intervention,
  };
}

/**
 * Hook for coach chat AI
 */
export function useChatAI(sessions: Session[], streak: number, dailyGoal: number) {
  const context = useMemo(
    () => buildAIContext(sessions, streak, dailyGoal),
    [sessions, streak, dailyGoal]
  );

  const profile = useMemo(() => analyzeUserBehavior(sessions), [sessions]);
  const insights = useMemo(() => generateInsights(context, profile), [context, profile]);

  const generateResponse = useCallback(
    (userMessage: string): string => {
      const lowerMessage = userMessage.toLowerCase();

      // Stats query
      if (lowerMessage.includes('stat') || lowerMessage.includes('how am i')) {
        return `Here's your focus snapshot:\n\n` +
          `📊 Today: ${context.todayMinutes} minutes (${context.todaySessions} sessions)\n` +
          `📈 This week: ${context.weeklyMinutes} minutes\n` +
          `🔥 Streak: ${streak} days\n` +
          `✅ Completion rate: ${Math.round(profile.completionRate * 100)}%\n\n` +
          `Your focus level: ${profile.focusMaturityLevel.charAt(0).toUpperCase() + profile.focusMaturityLevel.slice(1)}`;
      }

      // Motivation
      if (lowerMessage.includes('motiv') || lowerMessage.includes('struggling')) {
        const strategy = determineCoachingStrategy(context, profile);
        const message = generateAdaptiveMessage(context, profile, strategy, 'idle');
        return `${message.emoji} ${message.content}\n\n${message.personalizedReason}`;
      }

      // Tips
      if (lowerMessage.includes('tip') || lowerMessage.includes('advice')) {
        const peakHour = profile.peakFocusHours[0];
        const timeSlot = peakHour < 12 ? 'morning' : peakHour < 17 ? 'afternoon' : 'evening';
        return `💡 Based on your patterns:\n\n` +
          `1. Your peak focus time is ${timeSlot} (around ${peakHour}:00)\n` +
          `2. ${profile.preferredSessionDurations[0]}-minute sessions work best for you\n` +
          `3. ${profile.bestPerformingMode} mode has your highest success rate\n\n` +
          `Try scheduling your most important work during your peak hours.`;
      }

      // Streak
      if (lowerMessage.includes('streak')) {
        if (streak === 0) {
          return `🌱 You're starting fresh! Complete one session today to begin your streak.\n\nConsistency is more important than duration. Even 15 minutes counts.`;
        }
        return `🔥 Your ${streak}-day streak is ${streak >= 21 ? 'legendary' : streak >= 7 ? 'building momentum' : 'growing'}!\n\n` +
          `${context.todayMinutes > 0 ? "Today's session is complete. You're secure!" : "Complete a session today to keep it alive."}`;
      }

      // Default response
      return `I'm here to help with your focus journey! You can ask me about:\n\n` +
        `📊 "How am I doing?" - Your stats\n` +
        `💪 "I need motivation" - Encouragement\n` +
        `💡 "Give me tips" - Personalized advice\n` +
        `🔥 "My streak" - Streak status\n\n` +
        `What would you like to know?`;
    },
    [context, profile, streak]
  );

  return {
    context,
    profile,
    insights,
    generateResponse,
  };
}

/**
 * Hook for smart scheduling
 */
export function useSmartSchedule(sessions: Session[], streak: number, dailyGoal: number) {
  const context = useMemo(
    () => buildAIContext(sessions, streak, dailyGoal),
    [sessions, streak, dailyGoal]
  );

  const profile = useMemo(() => analyzeUserBehavior(sessions), [sessions]);

  const schedule = useMemo(() => {
    return generateSmartSchedule(context, profile);
  }, [context, profile]);

  return {
    suggestedSessions: schedule,
    peakHours: profile.peakFocusHours,
    optimalDuration: profile.preferredSessionDurations[0] || 25,
  };
}

export default useAI;
