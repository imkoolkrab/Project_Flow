/**
 * Flow AI Engine - Main Export
 * Comprehensive on-device AI for intelligent focus coaching
 */

// Core Types
export * from './types';

// ML Engine
export {
  MicroNeuralNetwork,
  BayesianPredictor,
  TrendAnalyzer,
  PatternClusterer,
  FocusPredictionEngine,
  extractSessionFeatures,
  extractContextFeatures,
} from './mlEngine';

// Smart Predictor
export {
  analyzeUserBehavior,
  predictOptimalSession,
  generateSmartSchedule,
  generateTimeWindows,
} from './smartPredictor';

// Adaptive Engine
export {
  determineCoachingStrategy,
  generateAdaptiveMessage,
  estimateMentalState,
  getAdaptiveSessionParams,
  getMidSessionIntervention,
  suggestSessionExtension,
} from './adaptiveEngine';

// Insights Generator
export {
  generateInsights,
  predictAchievements,
  recommendChallenges,
} from './insightsGenerator';

// Smart Notifications
export {
  calculateOptimalNotificationTimes,
  shouldSendNotificationNow,
  generateSmartNotifications,
  generateNotificationContent,
  personalizeNotification,
  batchNotifications,
  analyzeNotificationEffectiveness,
  getOptimalNotificationTypes,
} from './smartNotifications';

// Wellness AI
export {
  getWellnessRecommendations,
  getPreSessionWellness,
  getPostSessionWellness,
  getBreakWellness,
  getAmbientSoundRecommendation,
  analyzeWellnessEffectiveness,
} from './wellnessAI';

// Personalization Engine
export {
  analyzePersonality,
  generatePersonalizedContent,
  buildLearningProfile,
  getFullPersonalization,
} from './personalizationEngine';
export type {
  PersonalityType,
  PersonalityProfile,
  PersonalizedContent,
  PersonalizedRecommendation,
  LearningProfile,
  FullPersonalization,
  PersonalizedAction,
} from './personalizationEngine';

// ============================================
// UNIFIED AI CONTEXT BUILDER
// ============================================

import { Session } from '../../types';
import { AIContext } from './types';

/**
 * Build AI context from raw data
 */
export function buildAIContext(
  sessions: Session[],
  streak: number,
  dailyGoal: number
): AIContext {
  const now = new Date();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  // Calculate today's stats
  const todaySessions = sessions.filter(s => {
    const sessionDate = new Date(s.date);
    return sessionDate >= today;
  });

  const todayMinutes = todaySessions.reduce((sum, s) => sum + s.duration, 0);

  // Calculate weekly stats
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekSessions = sessions.filter(s => new Date(s.date) >= weekAgo);
  const weeklyMinutes = weekSessions.reduce((sum, s) => sum + s.duration, 0);

  // Calculate monthly stats
  const monthAgo = new Date(today);
  monthAgo.setMonth(monthAgo.getMonth() - 1);
  const monthSessions = sessions.filter(s => new Date(s.date) >= monthAgo);
  const monthlyMinutes = monthSessions.reduce((sum, s) => sum + s.duration, 0);

  // Find last session date
  const sortedSessions = [...sessions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const lastSessionDate = sortedSessions[0] ? new Date(sortedSessions[0].date) : undefined;

  // Calculate consecutive days active
  let consecutiveDaysActive = 0;
  const dayCheck = new Date(today);
  while (consecutiveDaysActive < 365) {
    const dayStart = new Date(dayCheck);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayCheck);
    dayEnd.setHours(23, 59, 59, 999);

    const hasSession = sessions.some(s => {
      const sDate = new Date(s.date);
      return sDate >= dayStart && sDate <= dayEnd;
    });

    if (!hasSession) break;
    consecutiveDaysActive++;
    dayCheck.setDate(dayCheck.getDate() - 1);
  }

  return {
    sessions,
    currentTime: now,
    dayOfWeek: now.getDay(),
    hourOfDay: now.getHours(),
    isWeekend: now.getDay() === 0 || now.getDay() === 6,
    streak,
    todayMinutes,
    todaySessions: todaySessions.length,
    weeklyMinutes,
    monthlyMinutes,
    dailyGoal,
    lastSessionDate,
    consecutiveDaysActive,
  };
}

// ============================================
// QUICK ACCESS FUNCTIONS
// ============================================

import { analyzeUserBehavior, predictOptimalSession } from './smartPredictor';
import { estimateMentalState, generateAdaptiveMessage, determineCoachingStrategy } from './adaptiveEngine';
import { generateInsights } from './insightsGenerator';

/**
 * Get complete AI analysis for home screen
 */
export function getHomeScreenAI(sessions: Session[], streak: number, dailyGoal: number) {
  const context = buildAIContext(sessions, streak, dailyGoal);
  const profile = analyzeUserBehavior(sessions);
  const mentalState = estimateMentalState(context, profile, []);
  const prediction = predictOptimalSession(context, profile);
  const strategy = determineCoachingStrategy(context, profile);
  const message = generateAdaptiveMessage(context, profile, strategy, 'pre_session');

  return {
    context,
    profile,
    mentalState,
    prediction,
    message,
    suggestedDuration: prediction.optimalDuration,
    suggestedMode: prediction.optimalMode,
    successProbability: prediction.successProbability,
    riskFactors: prediction.riskFactors,
  };
}

/**
 * Get AI insights for stats screen
 */
export function getStatsScreenAI(sessions: Session[], streak: number, dailyGoal: number) {
  const context = buildAIContext(sessions, streak, dailyGoal);
  const profile = analyzeUserBehavior(sessions);
  const insights = generateInsights(context, profile);

  return {
    profile,
    insights,
    focusLevel: profile.focusMaturityLevel,
    isImproving: profile.isImproving,
    consistencyScore: profile.consistencyScore,
    peakHours: profile.peakFocusHours,
  };
}

/**
 * Get AI coaching for coach chat screen
 */
export function getChatCoachAI(
  sessions: Session[],
  streak: number,
  dailyGoal: number,
  userMessage: string
) {
  const context = buildAIContext(sessions, streak, dailyGoal);
  const profile = analyzeUserBehavior(sessions);
  const mentalState = estimateMentalState(context, profile, []);
  const insights = generateInsights(context, profile).slice(0, 3);

  // Analyze user message intent
  const intent = analyzeUserIntent(userMessage);

  return {
    context,
    profile,
    mentalState,
    insights,
    intent,
    responseContext: {
      streak: context.streak,
      todayMinutes: context.todayMinutes,
      weeklyMinutes: context.weeklyMinutes,
      completionRate: profile.completionRate,
      peakHours: profile.peakFocusHours,
      focusLevel: profile.focusMaturityLevel,
    },
  };
}

function analyzeUserIntent(message: string): string {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('help') || lowerMessage.includes('struggling')) {
    return 'need_help';
  }
  if (lowerMessage.includes('stat') || lowerMessage.includes('progress') || lowerMessage.includes('how am i')) {
    return 'check_stats';
  }
  if (lowerMessage.includes('tip') || lowerMessage.includes('advice') || lowerMessage.includes('suggest')) {
    return 'want_tips';
  }
  if (lowerMessage.includes('motiv') || lowerMessage.includes('encourage')) {
    return 'need_motivation';
  }
  if (lowerMessage.includes('streak')) {
    return 'streak_info';
  }
  if (lowerMessage.includes('goal')) {
    return 'goal_info';
  }
  if (lowerMessage.includes('best time') || lowerMessage.includes('when should')) {
    return 'timing_advice';
  }
  if (lowerMessage.includes('challenge')) {
    return 'want_challenge';
  }

  return 'general';
}
