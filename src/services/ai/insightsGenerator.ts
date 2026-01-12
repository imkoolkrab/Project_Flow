/**
 * AI Insights Generator
 * Generates intelligent, actionable insights from user data
 */

import { Session } from '../../types';
import {
  AIContext,
  UserBehaviorProfile,
  AIInsight,
  InsightType,
  AchievementPrediction,
  ChallengeRecommendation,
} from './types';
import { TrendAnalyzer } from './mlEngine';

// ============================================
// INSIGHT GENERATION
// ============================================

/**
 * Generate all relevant insights for the user
 */
export function generateInsights(
  context: AIContext,
  profile: UserBehaviorProfile
): AIInsight[] {
  const insights: AIInsight[] = [];

  // Pattern discoveries
  const patternInsights = discoverPatterns(context, profile);
  insights.push(...patternInsights);

  // Performance trends
  const trendInsights = analyzeTrends(context, profile);
  insights.push(...trendInsights);

  // Habit formation insights
  const habitInsights = analyzeHabitFormation(context, profile);
  insights.push(...habitInsights);

  // Optimization opportunities
  const optimizationInsights = findOptimizations(context, profile);
  insights.push(...optimizationInsights);

  // Milestone tracking
  const milestoneInsights = trackMilestones(context, profile);
  insights.push(...milestoneInsights);

  // Sort by priority and filter expired
  const now = new Date();
  return insights
    .filter(insight => !insight.expiresAt || insight.expiresAt > now)
    .sort((a, b) => {
      const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
}

/**
 * Discover patterns in user behavior
 */
function discoverPatterns(context: AIContext, profile: UserBehaviorProfile): AIInsight[] {
  const insights: AIInsight[] = [];

  // Peak performance hours discovery
  if (context.sessions.length >= 10) {
    const peakHour = profile.peakFocusHours[0];
    const peakName = getTimeSlotName(peakHour);

    insights.push({
      id: `pattern-peak-${peakHour}`,
      type: 'pattern_discovery',
      title: 'Peak Focus Time Identified',
      description: `Your data shows ${peakName} is your optimal focus window. Sessions during this time have the highest completion rate.`,
      data: { peakHour, peakName },
      priority: 'medium',
      actionable: true,
      action: {
        label: 'Schedule Session',
        type: 'schedule_session',
        payload: { hour: peakHour },
      },
      createdAt: new Date(),
    });
  }

  // Day of week patterns
  const dayStats = analyzeDayOfWeekPatterns(context.sessions);
  if (dayStats.bestDay !== null) {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    insights.push({
      id: `pattern-day-${dayStats.bestDay}`,
      type: 'pattern_discovery',
      title: `${dayNames[dayStats.bestDay]}s Are Your Power Day`,
      description: `You complete ${dayStats.bestDayPercentage}% more focus minutes on ${dayNames[dayStats.bestDay]}s compared to other days.`,
      data: dayStats,
      priority: 'low',
      actionable: false,
      createdAt: new Date(),
    });
  }

  // Session duration sweet spot
  if (profile.preferredSessionDurations.length > 0) {
    const sweetSpot = profile.preferredSessionDurations[0];
    const completionAtSweetSpot = calculateCompletionRateForDuration(context.sessions, sweetSpot);

    if (completionAtSweetSpot > 0.8) {
      insights.push({
        id: `pattern-duration-${sweetSpot}`,
        type: 'pattern_discovery',
        title: `${sweetSpot}-Minute Sessions Work Best`,
        description: `You have a ${Math.round(completionAtSweetSpot * 100)}% success rate with ${sweetSpot}-minute sessions. This is your sweet spot.`,
        priority: 'medium',
        actionable: true,
        action: {
          label: `Start ${sweetSpot} Min`,
          type: 'start_session',
          payload: { duration: sweetSpot },
        },
        createdAt: new Date(),
      });
    }
  }

  return insights;
}

/**
 * Analyze performance trends
 */
function analyzeTrends(context: AIContext, profile: UserBehaviorProfile): AIInsight[] {
  const insights: AIInsight[] = [];

  if (context.sessions.length < 7) {
    return insights;
  }

  // Weekly trend analysis
  const weeklyMinutes = getWeeklyMinutes(context.sessions);
  const trend = TrendAnalyzer.calculateTrend(weeklyMinutes);

  if (trend.slope > 5 && trend.r2 > 0.5) {
    insights.push({
      id: 'trend-improving',
      type: 'performance_trend',
      title: 'Your Focus Is Improving',
      description: `You're adding an average of ${Math.round(trend.slope)} minutes per week. At this rate, you'll hit your goal consistently.`,
      data: { slope: trend.slope, r2: trend.r2 },
      priority: 'high',
      actionable: false,
      createdAt: new Date(),
    });
  } else if (trend.slope < -5 && trend.r2 > 0.5) {
    insights.push({
      id: 'trend-declining',
      type: 'performance_trend',
      title: 'Focus Time Declining',
      description: `Your weekly focus time has been decreasing. Consider adjusting your goals or schedule to rebuild momentum.`,
      data: { slope: trend.slope, r2: trend.r2 },
      priority: 'critical',
      actionable: true,
      action: {
        label: 'Adjust Goal',
        type: 'adjust_goal',
      },
      createdAt: new Date(),
    });
  }

  // Consistency trend
  if (profile.consistencyScore > 0.7) {
    insights.push({
      id: 'trend-consistent',
      type: 'performance_trend',
      title: 'Exceptional Consistency',
      description: `Your focus habit is highly consistent. You're in the top 20% of users for daily consistency.`,
      priority: 'medium',
      actionable: false,
      createdAt: new Date(),
    });
  } else if (profile.consistencyScore < 0.3) {
    insights.push({
      id: 'trend-inconsistent',
      type: 'performance_trend',
      title: 'Consistency Opportunity',
      description: `Your focus times vary significantly day to day. Setting a fixed daily routine can help build a stronger habit.`,
      priority: 'high',
      actionable: true,
      action: {
        label: 'Set Reminder',
        type: 'schedule_session',
      },
      createdAt: new Date(),
    });
  }

  return insights;
}

/**
 * Analyze habit formation progress
 */
function analyzeHabitFormation(context: AIContext, profile: UserBehaviorProfile): AIInsight[] {
  const insights: AIInsight[] = [];

  // Streak-based habit insights
  if (context.streak >= 21) {
    insights.push({
      id: 'habit-formed',
      type: 'habit_formation',
      title: 'Habit Formation Complete',
      description: `21+ days of consistent focus! Research shows you've successfully formed a habit. Now it's about optimization.`,
      priority: 'high',
      actionable: false,
      createdAt: new Date(),
    });
  } else if (context.streak >= 7) {
    const daysToHabit = 21 - context.streak;
    insights.push({
      id: 'habit-forming',
      type: 'habit_formation',
      title: 'Habit Taking Shape',
      description: `${daysToHabit} more days to cement your focus habit. Keep the streak alive!`,
      data: { daysToHabit, currentStreak: context.streak },
      priority: 'medium',
      actionable: true,
      action: {
        label: 'Continue Streak',
        type: 'start_session',
      },
      createdAt: new Date(),
    });
  }

  // Maturity level insights
  const maturityMessages: Record<typeof profile.focusMaturityLevel, string> = {
    beginner: "You're building the foundation. Focus on showing up daily, even for short sessions.",
    developing: "Your focus skills are developing. Try gradually increasing session duration.",
    intermediate: "You've got solid focus habits. Time to optimize your peak performance windows.",
    advanced: "Advanced focus skills! Consider exploring deep work techniques and longer sessions.",
    expert: "Expert level focus mastery. You're operating at peak human attention capacity.",
  };

  insights.push({
    id: `maturity-${profile.focusMaturityLevel}`,
    type: 'habit_formation',
    title: `Focus Level: ${profile.focusMaturityLevel.charAt(0).toUpperCase() + profile.focusMaturityLevel.slice(1)}`,
    description: maturityMessages[profile.focusMaturityLevel],
    priority: 'low',
    actionable: false,
    createdAt: new Date(),
  });

  return insights;
}

/**
 * Find optimization opportunities
 */
function findOptimizations(context: AIContext, profile: UserBehaviorProfile): AIInsight[] {
  const insights: AIInsight[] = [];

  // Duration optimization
  if (profile.completionRate < 0.7 && profile.averageSessionDuration > 30) {
    insights.push({
      id: 'optimize-duration',
      type: 'optimization_opportunity',
      title: 'Try Shorter Sessions',
      description: `Your completion rate is ${Math.round(profile.completionRate * 100)}%. Starting with 25-minute sessions could help build momentum.`,
      priority: 'high',
      actionable: true,
      action: {
        label: 'Try 25 Min',
        type: 'start_session',
        payload: { duration: 25 },
      },
      createdAt: new Date(),
    });
  }

  // Time optimization
  if (profile.peakFocusHours.length > 0 && context.sessions.length >= 20) {
    const offPeakSessions = context.sessions.filter(s => {
      const hour = new Date(s.date).getHours();
      return !profile.peakFocusHours.includes(hour);
    });

    const offPeakRate = offPeakSessions.filter(s => s.completed).length / (offPeakSessions.length || 1);
    const peakRate = profile.completionRate;

    if (peakRate - offPeakRate > 0.2) {
      insights.push({
        id: 'optimize-timing',
        type: 'optimization_opportunity',
        title: 'Time Your Sessions Better',
        description: `You're ${Math.round((peakRate - offPeakRate) * 100)}% more successful during peak hours. Schedule more sessions at ${getTimeSlotName(profile.peakFocusHours[0])}.`,
        priority: 'medium',
        actionable: true,
        action: {
          label: 'Set Reminder',
          type: 'schedule_session',
          payload: { hour: profile.peakFocusHours[0] },
        },
        createdAt: new Date(),
      });
    }
  }

  // Weekend utilization
  if (profile.weekdayVsWeekendRatio > 3) {
    insights.push({
      id: 'optimize-weekend',
      type: 'optimization_opportunity',
      title: 'Unlock Weekend Potential',
      description: `You focus 3x more on weekdays. Weekends offer uninterrupted time for deep work sessions.`,
      priority: 'low',
      actionable: true,
      action: {
        label: 'Plan Weekend Session',
        type: 'schedule_session',
      },
      createdAt: new Date(),
    });
  }

  return insights;
}

/**
 * Track milestone progress
 */
function trackMilestones(context: AIContext, profile: UserBehaviorProfile): AIInsight[] {
  const insights: AIInsight[] = [];

  // Streak milestones approaching
  const streakMilestones = [3, 7, 14, 21, 30, 50, 100];
  const nextMilestone = streakMilestones.find(m => m > context.streak);

  if (nextMilestone && nextMilestone - context.streak <= 3) {
    insights.push({
      id: `milestone-streak-${nextMilestone}`,
      type: 'milestone_approaching',
      title: `${nextMilestone}-Day Streak in Reach`,
      description: `Just ${nextMilestone - context.streak} more days to hit your ${nextMilestone}-day milestone!`,
      data: { target: nextMilestone, current: context.streak },
      priority: 'high',
      actionable: true,
      action: {
        label: 'Keep Going',
        type: 'start_session',
      },
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Expires in 24 hours
    });
  }

  // Total minutes milestones
  const totalMinutes = context.sessions.reduce((sum, s) => sum + s.duration, 0);
  const minuteMilestones = [100, 500, 1000, 2500, 5000, 10000];
  const nextMinuteMilestone = minuteMilestones.find(m => m > totalMinutes);

  if (nextMinuteMilestone && (nextMinuteMilestone - totalMinutes) / nextMinuteMilestone < 0.1) {
    insights.push({
      id: `milestone-minutes-${nextMinuteMilestone}`,
      type: 'milestone_approaching',
      title: `${nextMinuteMilestone} Minutes Almost There`,
      description: `You're ${nextMinuteMilestone - totalMinutes} minutes away from ${nextMinuteMilestone} total focus minutes!`,
      priority: 'medium',
      actionable: true,
      action: {
        label: 'Reach Milestone',
        type: 'start_session',
      },
      createdAt: new Date(),
    });
  }

  return insights;
}

// ============================================
// ACHIEVEMENT PREDICTIONS
// ============================================

/**
 * Predict when achievements will be unlocked
 */
export function predictAchievements(
  context: AIContext,
  profile: UserBehaviorProfile
): AchievementPrediction[] {
  const predictions: AchievementPrediction[] = [];
  const avgDailyMinutes = context.weeklyMinutes / 7;
  const avgSessionsPerDay = context.todaySessions / Math.max(1, context.consecutiveDaysActive);

  // Streak achievements
  const streakAchievements = [
    { id: 'streak-7', name: 'Week Warrior', target: 7 },
    { id: 'streak-14', name: 'Fortnight Focus', target: 14 },
    { id: 'streak-30', name: 'Monthly Master', target: 30 },
    { id: 'streak-100', name: 'Century Champion', target: 100 },
  ];

  streakAchievements.forEach(achievement => {
    if (context.streak < achievement.target) {
      const daysRemaining = achievement.target - context.streak;
      const estimatedUnlockDate = new Date();
      estimatedUnlockDate.setDate(estimatedUnlockDate.getDate() + daysRemaining);

      predictions.push({
        achievementId: achievement.id,
        name: achievement.name,
        currentProgress: context.streak,
        targetValue: achievement.target,
        estimatedUnlockDate,
        daysRemaining,
        onTrack: context.streak > 0, // If they have any streak, they're on track
        tip: daysRemaining <= 3 ? 'So close! Keep the momentum!' : 'One day at a time.',
      });
    }
  });

  // Total minutes achievements
  const totalMinutes = context.sessions.reduce((sum, s) => sum + s.duration, 0);
  const minuteAchievements = [
    { id: 'minutes-1000', name: 'Focus Thousand', target: 1000 },
    { id: 'minutes-5000', name: 'Focus Master', target: 5000 },
    { id: 'minutes-10000', name: 'Focus Legend', target: 10000 },
  ];

  minuteAchievements.forEach(achievement => {
    if (totalMinutes < achievement.target) {
      const minutesRemaining = achievement.target - totalMinutes;
      const daysRemaining = Math.ceil(minutesRemaining / Math.max(1, avgDailyMinutes));
      const estimatedUnlockDate = new Date();
      estimatedUnlockDate.setDate(estimatedUnlockDate.getDate() + daysRemaining);

      predictions.push({
        achievementId: achievement.id,
        name: achievement.name,
        currentProgress: totalMinutes,
        targetValue: achievement.target,
        estimatedUnlockDate,
        daysRemaining,
        onTrack: avgDailyMinutes >= 30, // On track if averaging 30+ min/day
        tip: avgDailyMinutes < 30 ? 'Increase daily focus time to unlock faster.' : 'Great pace!',
      });
    }
  });

  return predictions.sort((a, b) => a.daysRemaining - b.daysRemaining);
}

// ============================================
// CHALLENGE RECOMMENDATIONS
// ============================================

/**
 * Generate personalized challenge recommendations
 */
export function recommendChallenges(
  context: AIContext,
  profile: UserBehaviorProfile
): ChallengeRecommendation[] {
  const challenges: ChallengeRecommendation[] = [];

  // Beginner challenges
  if (profile.focusMaturityLevel === 'beginner' || profile.focusMaturityLevel === 'developing') {
    challenges.push({
      id: 'challenge-consistency-7',
      name: '7-Day Streak Challenge',
      description: 'Complete at least one focus session every day for 7 days straight.',
      difficulty: 'easy',
      duration: 7,
      targetMetric: 'streak',
      targetValue: 7,
      reward: 'Streak Starter Badge',
      personalizedReason: 'Building consistency is the foundation of focus mastery.',
    });

    challenges.push({
      id: 'challenge-morning-5',
      name: 'Morning Focus Week',
      description: 'Complete 5 focus sessions before noon.',
      difficulty: 'medium',
      duration: 7,
      targetMetric: 'morning_sessions',
      targetValue: 5,
      reward: 'Early Bird Badge',
      personalizedReason: 'Morning focus sets the tone for productive days.',
    });
  }

  // Intermediate challenges
  if (profile.focusMaturityLevel === 'intermediate' || profile.focusMaturityLevel === 'developing') {
    challenges.push({
      id: 'challenge-duration-up',
      name: 'Level Up Duration',
      description: `Complete 5 sessions at ${getNextDuration(profile.averageSessionDuration)} minutes.`,
      difficulty: 'medium',
      duration: 14,
      targetMetric: 'duration_sessions',
      targetValue: 5,
      reward: 'Endurance Badge',
      personalizedReason: `You average ${Math.round(profile.averageSessionDuration)} minutes. Time to push higher.`,
    });

    challenges.push({
      id: 'challenge-total-500',
      name: '500-Minute Marathon',
      description: 'Accumulate 500 minutes of focus time.',
      difficulty: 'medium',
      duration: 14,
      targetMetric: 'total_minutes',
      targetValue: 500,
      reward: 'Marathon Focus Badge',
      personalizedReason: 'Build your focus stamina with this accumulation challenge.',
    });
  }

  // Advanced challenges
  if (profile.focusMaturityLevel === 'advanced' || profile.focusMaturityLevel === 'expert') {
    challenges.push({
      id: 'challenge-deep-work',
      name: 'Deep Work Master',
      description: 'Complete 10 sessions of 45+ minutes in Deep Work mode.',
      difficulty: 'hard',
      duration: 21,
      targetMetric: 'deep_sessions',
      targetValue: 10,
      reward: 'Deep Work Master Badge',
      personalizedReason: 'You have the skills for extended focus. Time to prove it.',
    });

    challenges.push({
      id: 'challenge-perfect-week',
      name: 'Perfect Week',
      description: 'Hit your daily goal every single day for a week.',
      difficulty: 'hard',
      duration: 7,
      targetMetric: 'goal_streak',
      targetValue: 7,
      reward: 'Perfectionist Badge',
      personalizedReason: 'Consistency meets excellence in this challenge.',
    });
  }

  // Epic challenges
  if (profile.focusMaturityLevel === 'expert') {
    challenges.push({
      id: 'challenge-30-day-streak',
      name: '30-Day Focus Odyssey',
      description: 'Maintain a 30-day streak with daily goal completion.',
      difficulty: 'epic',
      duration: 30,
      targetMetric: 'streak_with_goal',
      targetValue: 30,
      reward: 'Focus Legend Badge',
      personalizedReason: 'The ultimate test of focus mastery.',
    });
  }

  return challenges;
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function getTimeSlotName(hour: number): string {
  if (hour >= 5 && hour < 9) return 'early morning';
  if (hour >= 9 && hour < 12) return 'late morning';
  if (hour >= 12 && hour < 14) return 'midday';
  if (hour >= 14 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 20) return 'evening';
  return 'night';
}

function analyzeDayOfWeekPatterns(sessions: Session[]): {
  bestDay: number | null;
  bestDayPercentage: number;
} {
  if (sessions.length < 14) {
    return { bestDay: null, bestDayPercentage: 0 };
  }

  const dayMinutes: number[] = [0, 0, 0, 0, 0, 0, 0];
  const dayCounts: number[] = [0, 0, 0, 0, 0, 0, 0];

  sessions.forEach(session => {
    const day = new Date(session.date).getDay();
    dayMinutes[day] += session.duration;
    dayCounts[day]++;
  });

  const dayAverages = dayMinutes.map((minutes, i) =>
    dayCounts[i] > 0 ? minutes / dayCounts[i] : 0
  );

  const overallAverage = dayAverages.reduce((a, b) => a + b, 0) / 7;
  let bestDay = 0;
  let bestDayAverage = dayAverages[0];

  dayAverages.forEach((avg, i) => {
    if (avg > bestDayAverage) {
      bestDay = i;
      bestDayAverage = avg;
    }
  });

  const bestDayPercentage = overallAverage > 0
    ? Math.round(((bestDayAverage - overallAverage) / overallAverage) * 100)
    : 0;

  return { bestDay, bestDayPercentage };
}

function calculateCompletionRateForDuration(sessions: Session[], duration: number): number {
  const matchingSessions = sessions.filter(s => s.duration === duration);
  if (matchingSessions.length === 0) return 0;
  return matchingSessions.filter(s => s.completed).length / matchingSessions.length;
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

  return Array.from(weeks.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([_, minutes]) => minutes);
}

function getNextDuration(current: number): number {
  const durations = [15, 25, 35, 45, 60];
  return durations.find(d => d > current) || 60;
}
