/**
 * Smart Session Predictor
 * AI-powered prediction for optimal focus sessions
 */

import { Session, FocusMode } from '../../types';
import {
  AIContext,
  FocusPrediction,
  RiskFactor,
  UserBehaviorProfile,
  ScheduledSession,
  TimeWindow,
} from './types';
import { FocusPredictionEngine, TrendAnalyzer, PatternClusterer } from './mlEngine';

// ============================================
// BEHAVIOR ANALYSIS
// ============================================

/**
 * Analyze user behavior and create a profile
 */
export function analyzeUserBehavior(sessions: Session[]): UserBehaviorProfile {
  if (sessions.length === 0) {
    return getDefaultProfile();
  }

  // Time analysis
  const hourCounts = new Array(24).fill(0);
  const hourSuccess = new Array(24).fill(0);
  const durationCounts: Record<number, number> = {};
  const modeCounts: Record<string, { total: number; completed: number; flowScore: number }> = {};

  let totalFlowScore = 0;
  let flowScoreCount = 0;
  let completedCount = 0;
  let weekdayMinutes = 0;
  let weekendMinutes = 0;
  let morningMinutes = 0;
  let eveningMinutes = 0;

  sessions.forEach(session => {
    const date = new Date(session.date);
    const hour = date.getHours();
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    hourCounts[hour]++;
    if (session.completed) {
      hourSuccess[hour]++;
      completedCount++;
    }

    durationCounts[session.duration] = (durationCounts[session.duration] || 0) + 1;

    if (!modeCounts[session.mode]) {
      modeCounts[session.mode] = { total: 0, completed: 0, flowScore: 0 };
    }
    modeCounts[session.mode].total++;
    if (session.completed) modeCounts[session.mode].completed++;
    if (session.flowScore) {
      modeCounts[session.mode].flowScore += session.flowScore;
      totalFlowScore += session.flowScore;
      flowScoreCount++;
    }

    if (isWeekend) {
      weekendMinutes += session.duration;
    } else {
      weekdayMinutes += session.duration;
    }

    if (hour < 12) {
      morningMinutes += session.duration;
    } else if (hour >= 17) {
      eveningMinutes += session.duration;
    }
  });

  // Find peak focus hours (top 3)
  const peakFocusHours = hourCounts
    .map((count, hour) => ({ hour, count, successRate: count > 0 ? hourSuccess[hour] / count : 0 }))
    .sort((a, b) => b.count * (1 + b.successRate) - a.count * (1 + a.successRate))
    .slice(0, 3)
    .map(item => item.hour);

  // Preferred durations
  const preferredSessionDurations = Object.entries(durationCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([duration]) => parseInt(duration));

  // Best performing mode
  const modePerformance = Object.entries(modeCounts)
    .map(([mode, stats]) => ({
      mode: mode as FocusMode,
      score: stats.completed / stats.total * (stats.flowScore / stats.total || 1),
    }))
    .sort((a, b) => b.score - a.score);

  const bestPerformingMode = modePerformance[0]?.mode || 'pomodoro';

  // Calculate trends
  const weeklyMinutes = getWeeklyMinutes(sessions);
  const trend = TrendAnalyzer.calculateTrend(weeklyMinutes);
  const isImproving = trend.slope > 0;
  const weeklyGrowthRate = weeklyMinutes.length > 1
    ? (weeklyMinutes[weeklyMinutes.length - 1] - weeklyMinutes[0]) / weeklyMinutes[0]
    : 0;

  // Consistency score (based on coefficient of variation)
  const dailyMinutes = getDailyMinutes(sessions);
  const mean = dailyMinutes.reduce((a, b) => a + b, 0) / dailyMinutes.length || 0;
  const std = Math.sqrt(dailyMinutes.reduce((sum, val) => sum + (val - mean) ** 2, 0) / dailyMinutes.length) || 1;
  const consistencyScore = Math.max(0, 1 - std / (mean || 1));

  // Focus maturity level
  const focusMaturityLevel = determineFocusMaturity(sessions, completedCount / sessions.length, consistencyScore);

  return {
    peakFocusHours,
    preferredSessionDurations,
    averageSessionDuration: sessions.reduce((sum, s) => sum + s.duration, 0) / sessions.length,
    longestSession: Math.max(...sessions.map(s => s.duration)),
    completionRate: completedCount / sessions.length,
    averageFlowScore: flowScoreCount > 0 ? totalFlowScore / flowScoreCount : 3,
    bestPerformingMode,
    consistencyScore,
    weekdayVsWeekendRatio: weekdayMinutes / (weekendMinutes || 1),
    morningVsEveningRatio: morningMinutes / (eveningMinutes || 1),
    weeklyGrowthRate,
    isImproving,
    focusMaturityLevel,
  };
}

function getDefaultProfile(): UserBehaviorProfile {
  return {
    peakFocusHours: [9, 10, 14],
    preferredSessionDurations: [25],
    averageSessionDuration: 25,
    longestSession: 25,
    completionRate: 0.7,
    averageFlowScore: 3,
    bestPerformingMode: 'pomodoro',
    consistencyScore: 0.5,
    weekdayVsWeekendRatio: 1,
    morningVsEveningRatio: 1,
    weeklyGrowthRate: 0,
    isImproving: false,
    focusMaturityLevel: 'beginner',
  };
}

function getWeeklyMinutes(sessions: Session[]): number[] {
  const weeks: Map<string, number> = new Map();

  sessions.forEach(session => {
    const date = new Date(session.date);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());
    const weekKey = weekStart.toISOString().split('T')[0];
    weeks.set(weekKey, (weeks.get(weekKey) || 0) + session.duration);
  });

  return Array.from(weeks.values());
}

function getDailyMinutes(sessions: Session[]): number[] {
  const days: Map<string, number> = new Map();

  sessions.forEach(session => {
    const dayKey = new Date(session.date).toISOString().split('T')[0];
    days.set(dayKey, (days.get(dayKey) || 0) + session.duration);
  });

  return Array.from(days.values());
}

function determineFocusMaturity(
  sessions: Session[],
  completionRate: number,
  consistencyScore: number
): UserBehaviorProfile['focusMaturityLevel'] {
  const totalMinutes = sessions.reduce((sum, s) => sum + s.duration, 0);
  const avgFlowScore = sessions.reduce((sum, s) => sum + (s.flowScore || 0), 0) / sessions.length;

  const score =
    (sessions.length / 100) * 0.2 +
    (totalMinutes / 5000) * 0.2 +
    completionRate * 0.25 +
    consistencyScore * 0.2 +
    (avgFlowScore / 5) * 0.15;

  if (score >= 0.8) return 'expert';
  if (score >= 0.6) return 'advanced';
  if (score >= 0.4) return 'intermediate';
  if (score >= 0.2) return 'developing';
  return 'beginner';
}

// ============================================
// SMART PREDICTION
// ============================================

/**
 * Predict optimal focus session
 */
export function predictOptimalSession(context: AIContext, profile: UserBehaviorProfile): FocusPrediction {
  const riskFactors = analyzeRiskFactors(context, profile);
  const successProbability = calculateSuccessProbability(context, profile, riskFactors);
  const optimalDuration = calculateOptimalDuration(context, profile);
  const optimalMode = determineOptimalMode(context, profile);
  const recommendedStartTime = calculateOptimalStartTime(context, profile);

  const reasoning = generatePredictionReasoning(context, profile, successProbability, optimalDuration);

  return {
    successProbability,
    optimalDuration,
    optimalMode,
    recommendedStartTime,
    riskFactors,
    confidenceScore: calculateConfidence(context, profile),
    reasoning,
  };
}

function analyzeRiskFactors(context: AIContext, profile: UserBehaviorProfile): RiskFactor[] {
  const risks: RiskFactor[] = [];

  // Time-based risks
  if (context.hourOfDay >= 21) {
    risks.push({
      factor: 'Late hour may reduce focus quality',
      impact: 'medium',
      mitigation: 'Consider a shorter session or schedule for tomorrow morning',
    });
  }

  // Fatigue risk
  if (context.todayMinutes > 180) {
    risks.push({
      factor: 'High focus time today may cause mental fatigue',
      impact: 'high',
      mitigation: 'Take a break or try a wellness activity first',
    });
  }

  // Streak pressure
  if (context.streak > 14 && context.todayMinutes === 0 && context.hourOfDay >= 18) {
    risks.push({
      factor: 'Streak pressure may create anxiety',
      impact: 'low',
      mitigation: 'A quick 15-minute session is perfectly fine to maintain streak',
    });
  }

  // Off-peak hours
  if (!profile.peakFocusHours.includes(context.hourOfDay)) {
    risks.push({
      factor: 'Not your typical peak focus time',
      impact: 'low',
      mitigation: 'Start with a shorter duration and see how you feel',
    });
  }

  // Low completion rate warning
  if (profile.completionRate < 0.5) {
    risks.push({
      factor: 'Historical completion rate is below average',
      impact: 'medium',
      mitigation: 'Start with shorter sessions to build momentum',
    });
  }

  return risks;
}

function calculateSuccessProbability(
  context: AIContext,
  profile: UserBehaviorProfile,
  risks: RiskFactor[]
): number {
  let baseProbability = 0.7;

  // Boost for peak hours
  if (profile.peakFocusHours.includes(context.hourOfDay)) {
    baseProbability += 0.1;
  }

  // Boost for streak momentum
  if (context.streak > 7) {
    baseProbability += 0.05;
  }

  // Boost for not too much today (fresh)
  if (context.todayMinutes < 60) {
    baseProbability += 0.05;
  }

  // Reduce for each risk factor
  risks.forEach(risk => {
    if (risk.impact === 'high') baseProbability -= 0.15;
    else if (risk.impact === 'medium') baseProbability -= 0.08;
    else baseProbability -= 0.03;
  });

  // Factor in historical completion rate
  baseProbability = baseProbability * 0.6 + profile.completionRate * 0.4;

  return Math.max(0.2, Math.min(0.95, baseProbability));
}

function calculateOptimalDuration(context: AIContext, profile: UserBehaviorProfile): number {
  // Base on preferred durations
  let targetDuration = profile.preferredSessionDurations[0] || 25;

  // Adjust for time of day
  if (context.isWeekend && context.hourOfDay >= 9 && context.hourOfDay <= 14) {
    // Weekend mornings are great for longer sessions
    targetDuration = Math.min(targetDuration + 15, 60);
  }

  // Adjust for fatigue
  if (context.todayMinutes > 120) {
    targetDuration = Math.max(15, targetDuration - 15);
  }

  // Adjust for streak save
  if (context.todayMinutes === 0 && context.hourOfDay >= 20) {
    return 15; // Quick session to save streak
  }

  // Growth nudge for improving users
  if (profile.isImproving && profile.completionRate > 0.8) {
    const nextLevel = [15, 25, 35, 45, 60].find(d => d > targetDuration) || 60;
    if (Math.random() < 0.3) {
      targetDuration = nextLevel;
    }
  }

  // Round to standard durations
  const standardDurations = [15, 25, 35, 45, 60];
  return standardDurations.reduce((prev, curr) =>
    Math.abs(curr - targetDuration) < Math.abs(prev - targetDuration) ? curr : prev
  );
}

function determineOptimalMode(context: AIContext, profile: UserBehaviorProfile): FocusMode {
  // Use best performing mode by default
  let mode = profile.bestPerformingMode;

  // Quick mode for streak saves or low energy times
  if (context.todayMinutes === 0 && context.hourOfDay >= 20) {
    return 'quick';
  }

  // Deep work for weekends or peak hours
  if (context.isWeekend || profile.peakFocusHours.includes(context.hourOfDay)) {
    if (profile.focusMaturityLevel !== 'beginner' && context.todayMinutes < 60) {
      return 'deep';
    }
  }

  return mode;
}

function calculateOptimalStartTime(context: AIContext, profile: UserBehaviorProfile): Date {
  const now = context.currentTime;
  const currentHour = context.hourOfDay;

  // If currently in peak hour, start now
  if (profile.peakFocusHours.includes(currentHour)) {
    return now;
  }

  // Find next peak hour
  const nextPeakHour = profile.peakFocusHours.find(h => h > currentHour);

  if (nextPeakHour !== undefined) {
    const recommended = new Date(now);
    recommended.setHours(nextPeakHour, 0, 0, 0);
    return recommended;
  }

  // If no more peak hours today, suggest tomorrow's first peak hour
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(profile.peakFocusHours[0], 0, 0, 0);
  return tomorrow;
}

function calculateConfidence(context: AIContext, profile: UserBehaviorProfile): number {
  const sessionCount = context.sessions.length;

  if (sessionCount < 5) return 0.3;
  if (sessionCount < 15) return 0.5;
  if (sessionCount < 30) return 0.7;
  if (sessionCount < 60) return 0.8;
  return 0.9;
}

function generatePredictionReasoning(
  context: AIContext,
  profile: UserBehaviorProfile,
  successProbability: number,
  optimalDuration: number
): string {
  const reasons: string[] = [];

  if (profile.peakFocusHours.includes(context.hourOfDay)) {
    reasons.push(`This is one of your peak focus hours`);
  }

  if (context.isWeekend) {
    reasons.push(`Weekends are great for focused work`);
  }

  if (context.streak > 7) {
    reasons.push(`Your ${context.streak}-day streak shows strong momentum`);
  }

  if (profile.completionRate > 0.8) {
    reasons.push(`Your high completion rate (${Math.round(profile.completionRate * 100)}%) suggests ${optimalDuration} minutes is achievable`);
  }

  if (context.todayMinutes === 0) {
    reasons.push(`Starting fresh today`);
  }

  if (reasons.length === 0) {
    reasons.push(`Based on your historical patterns`);
  }

  return reasons.join('. ') + '.';
}

// ============================================
// SMART SCHEDULING
// ============================================

/**
 * Generate smart schedule recommendations
 */
export function generateSmartSchedule(context: AIContext, profile: UserBehaviorProfile): ScheduledSession[] {
  const suggestions: ScheduledSession[] = [];
  const now = context.currentTime;
  const targetDaily = context.dailyGoal || 60;
  const remainingToday = Math.max(0, targetDaily - context.todayMinutes);

  // Generate today's suggestions
  if (remainingToday > 0) {
    const sessionsNeeded = Math.ceil(remainingToday / profile.averageSessionDuration);

    for (let i = 0; i < Math.min(sessionsNeeded, 3); i++) {
      const startHour = findNextAvailableSlot(now, profile, i);
      const startTime = new Date(now);
      startTime.setHours(startHour, 0, 0, 0);

      if (startTime <= now) {
        startTime.setDate(startTime.getDate() + 1);
      }

      suggestions.push({
        startTime,
        duration: profile.preferredSessionDurations[0] || 25,
        mode: profile.bestPerformingMode,
        confidence: 0.7 - i * 0.1,
        reason: i === 0 ? 'Your next optimal focus window' : 'Additional session to reach your goal',
      });
    }
  }

  return suggestions;
}

function findNextAvailableSlot(now: Date, profile: UserBehaviorProfile, offset: number): number {
  const currentHour = now.getHours();
  const peakHours = [...profile.peakFocusHours].sort((a, b) => a - b);

  let availableSlots = peakHours.filter(h => h > currentHour);

  if (availableSlots.length === 0) {
    availableSlots = peakHours;
  }

  return availableSlots[offset % availableSlots.length];
}

/**
 * Generate optimal time windows for focus
 */
export function generateTimeWindows(profile: UserBehaviorProfile): TimeWindow[] {
  const windows: TimeWindow[] = [];

  for (let hour = 5; hour < 23; hour++) {
    let quality: TimeWindow['quality'];
    let reason: string;

    if (profile.peakFocusHours.includes(hour)) {
      quality = 'optimal';
      reason = 'Historical peak performance hour';
    } else if (hour >= 9 && hour <= 11) {
      quality = 'good';
      reason = 'Morning mental clarity';
    } else if (hour >= 14 && hour <= 16) {
      quality = 'good';
      reason = 'Post-lunch recovery period';
    } else if (hour >= 20 || hour < 7) {
      quality = 'avoid';
      reason = 'Rest period for recovery';
    } else {
      quality = 'acceptable';
      reason = 'Standard focus window';
    }

    windows.push({
      start: hour,
      end: hour + 1,
      quality,
      reason,
    });
  }

  return windows;
}
