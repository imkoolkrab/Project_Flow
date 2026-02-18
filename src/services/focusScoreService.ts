/**
 * Focus Score & Insights Engine - AI-powered productivity analytics
 *
 * Features:
 * - Weekly focus score (0-100)
 * - AI-detected productivity patterns
 * - Optimal focus time predictions
 * - Week-over-week improvement metrics
 * - Personalized recommendations
 * - Distraction analysis
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface FocusScore {
  overall: number; // 0-100
  breakdown: {
    consistency: number; // Regular focus habits
    duration: number; // Time spent focusing
    completion: number; // Sessions completed vs started
    quality: number; // Flow states and productivity ratings
    improvement: number; // Week-over-week growth
  };
  trend: 'improving' | 'stable' | 'declining';
  percentile: number; // Compared to other users (mock)
  grade: 'S' | 'A' | 'B' | 'C' | 'D' | 'F';
}

export interface ProductivityInsight {
  id: string;
  type: 'pattern' | 'recommendation' | 'achievement' | 'warning' | 'prediction';
  title: string;
  description: string;
  icon: string;
  priority: 'high' | 'medium' | 'low';
  actionable: boolean;
  action?: {
    type: 'schedule' | 'settings' | 'challenge' | 'link';
    label: string;
    data: any;
  };
  confidence: number; // 0-1
  generatedAt: number;
}

export interface FocusPattern {
  type: string;
  description: string;
  confidence: number;
  data: any;
}

export interface WeeklyReport {
  weekStart: string;
  weekEnd: string;

  // Core metrics
  totalFocusMinutes: number;
  totalSessions: number;
  averageSessionLength: number;
  longestSession: number;
  streakDays: number;

  // Score
  focusScore: FocusScore;

  // Patterns detected
  patterns: FocusPattern[];

  // Insights
  insights: ProductivityInsight[];

  // Comparisons
  vsLastWeek: {
    focusMinutes: number; // +/- percentage
    sessions: number;
    score: number;
  };

  // Goals
  goalProgress: number; // 0-1
  goalMinutes: number;
  goalAchieved: boolean;
}

export interface SessionAnalysis {
  sessionId: string;
  focusQuality: number; // 0-100
  distractionEvents: number;
  flowStatePercentage: number;
  optimalTimeAlignment: number; // How well it aligned with predicted optimal time
  category?: string;
  insights: string[];
}

// Score grade thresholds
const GRADE_THRESHOLDS = {
  S: 95,
  A: 85,
  B: 70,
  C: 55,
  D: 40,
  F: 0,
};

export class FocusScoreService {
  private static WEEKLY_REPORTS_KEY = 'weeklyReports';
  private static INSIGHTS_KEY = 'productivityInsights';
  private static PATTERNS_KEY = 'focusPatterns';
  private static SESSION_ANALYSIS_KEY = 'sessionAnalyses';

  /**
   * Calculate weekly focus score
   */
  static async calculateWeeklyScore(
    sessions: any[],
    reflections: any[]
  ): Promise<FocusScore> {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    weekStart.setHours(0, 0, 0, 0);

    // Filter this week's data
    const weekSessions = sessions.filter(
      (s) => new Date(s.startTime) >= weekStart
    );
    const weekReflections = reflections.filter(
      (r) => new Date(r.timestamp) >= weekStart
    );

    // Calculate component scores
    const consistency = this.calculateConsistencyScore(weekSessions);
    const duration = this.calculateDurationScore(weekSessions);
    const completion = this.calculateCompletionScore(weekSessions);
    const quality = this.calculateQualityScore(weekReflections);
    const improvement = await this.calculateImprovementScore(weekSessions);

    // Weighted overall score
    const overall = Math.round(
      consistency * 0.25 +
      duration * 0.25 +
      completion * 0.2 +
      quality * 0.2 +
      improvement * 0.1
    );

    // Determine trend
    const lastWeekScore = await this.getLastWeekScore();
    let trend: FocusScore['trend'] = 'stable';
    if (lastWeekScore !== null) {
      if (overall > lastWeekScore + 5) trend = 'improving';
      else if (overall < lastWeekScore - 5) trend = 'declining';
    }

    // Calculate grade
    let grade: FocusScore['grade'] = 'F';
    for (const [g, threshold] of Object.entries(GRADE_THRESHOLDS)) {
      if (overall >= threshold) {
        grade = g as FocusScore['grade'];
        break;
      }
    }

    // Mock percentile (would need backend for real comparison)
    const percentile = Math.min(99, Math.max(1, overall + Math.floor(Math.random() * 10) - 5));

    return {
      overall,
      breakdown: {
        consistency,
        duration,
        completion,
        quality,
        improvement,
      },
      trend,
      percentile,
      grade,
    };
  }

  /**
   * Calculate consistency score (regular focus habits)
   */
  private static calculateConsistencyScore(sessions: any[]): number {
    if (sessions.length === 0) return 0;

    // Count unique days with sessions
    const uniqueDays = new Set(
      sessions.map((s) => new Date(s.startTime).toDateString())
    ).size;

    // 7 days = 100%, less = proportionally lower
    const daysScore = (uniqueDays / 7) * 100;

    // Check for regular timing (sessions at similar times)
    const hours = sessions.map((s) => new Date(s.startTime).getHours());
    const avgHour = hours.reduce((a, b) => a + b, 0) / hours.length;
    const variance = hours.reduce((sum, h) => sum + Math.pow(h - avgHour, 2), 0) / hours.length;
    const regularityScore = Math.max(0, 100 - variance * 3);

    return Math.round((daysScore * 0.7 + regularityScore * 0.3));
  }

  /**
   * Calculate duration score (total time focused)
   */
  private static calculateDurationScore(sessions: any[]): number {
    const totalMinutes = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
    const weeklyGoal = 630; // 90 min × 7 days

    // Logarithmic scale to reward but not over-reward excessive time
    const rawScore = (totalMinutes / weeklyGoal) * 100;
    return Math.min(100, Math.round(rawScore * 0.8 + Math.log10(rawScore + 1) * 20));
  }

  /**
   * Calculate completion score (sessions completed vs abandoned)
   */
  private static calculateCompletionScore(sessions: any[]): number {
    if (sessions.length === 0) return 0;

    const completed = sessions.filter((s) => s.completed).length;
    const rate = (completed / sessions.length) * 100;

    return Math.round(rate);
  }

  /**
   * Calculate quality score from reflections
   */
  private static calculateQualityScore(reflections: any[]): number {
    if (reflections.length === 0) return 50; // Neutral if no reflections

    // Average productivity rating (1-5 scaled to 0-100)
    const avgRating =
      reflections.reduce((sum, r) => sum + (r.productivityRating || 3), 0) /
      reflections.length;
    const ratingScore = ((avgRating - 1) / 4) * 100;

    // Flow state percentage
    const flowCount = reflections.filter(
      (r) => r.flowState === 'deep_flow' || r.flowState === 'focused'
    ).length;
    const flowScore = (flowCount / reflections.length) * 100;

    return Math.round((ratingScore * 0.6 + flowScore * 0.4));
  }

  /**
   * Calculate improvement score (week-over-week growth)
   */
  private static async calculateImprovementScore(currentSessions: any[]): Promise<number> {
    const reports = await this.getWeeklyReports();
    if (reports.length === 0) return 50; // Neutral for first week

    const lastReport = reports[reports.length - 1];
    const currentMinutes = currentSessions.reduce((sum, s) => sum + (s.duration || 0), 0);
    const lastMinutes = lastReport.totalFocusMinutes;

    if (lastMinutes === 0) return 100;

    const growthRate = ((currentMinutes - lastMinutes) / lastMinutes) * 100;

    // Scale: -20% or worse = 0, 0% = 50, +20% or better = 100
    return Math.min(100, Math.max(0, 50 + growthRate * 2.5));
  }

  /**
   * Get last week's score
   */
  private static async getLastWeekScore(): Promise<number | null> {
    const reports = await this.getWeeklyReports();
    if (reports.length === 0) return null;
    return reports[reports.length - 1].focusScore.overall;
  }

  /**
   * Detect focus patterns
   */
  static async detectPatterns(sessions: any[]): Promise<FocusPattern[]> {
    const patterns: FocusPattern[] = [];

    if (sessions.length < 5) return patterns;

    // Pattern 1: Optimal time detection
    const hourCounts: Record<number, { count: number; quality: number }> = {};
    sessions.forEach((s) => {
      const hour = new Date(s.startTime).getHours();
      if (!hourCounts[hour]) {
        hourCounts[hour] = { count: 0, quality: 0 };
      }
      hourCounts[hour].count++;
      hourCounts[hour].quality += s.completed ? 1 : 0.5;
    });

    const bestHour = Object.entries(hourCounts)
      .sort((a, b) => b[1].quality - a[1].quality)[0];

    if (bestHour && parseInt(bestHour[0]) >= 0) {
      const hour = parseInt(bestHour[0]);
      patterns.push({
        type: 'optimal_time',
        description: `You focus best around ${hour > 12 ? hour - 12 : hour}${hour >= 12 ? 'PM' : 'AM'}`,
        confidence: Math.min(0.95, bestHour[1].count / sessions.length + 0.3),
        data: { hour, sessions: bestHour[1].count },
      });
    }

    // Pattern 2: Session length preference
    const avgDuration = sessions.reduce((sum, s) => sum + (s.duration || 0), 0) / sessions.length;
    if (avgDuration > 0) {
      let durationPreference: string;
      if (avgDuration < 20) durationPreference = 'short sprints';
      else if (avgDuration < 35) durationPreference = 'standard pomodoros';
      else if (avgDuration < 50) durationPreference = 'extended sessions';
      else durationPreference = 'deep work sessions';

      patterns.push({
        type: 'duration_preference',
        description: `You prefer ${durationPreference} (avg ${Math.round(avgDuration)} min)`,
        confidence: 0.85,
        data: { averageMinutes: avgDuration },
      });
    }

    // Pattern 3: Day of week analysis
    const dayCounts = [0, 0, 0, 0, 0, 0, 0];
    sessions.forEach((s) => {
      const day = new Date(s.startTime).getDay();
      dayCounts[day]++;
    });
    const bestDay = dayCounts.indexOf(Math.max(...dayCounts));
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    patterns.push({
      type: 'best_day',
      description: `${days[bestDay]}s are your most productive days`,
      confidence: dayCounts[bestDay] / sessions.length + 0.2,
      data: { day: bestDay, dayName: days[bestDay] },
    });

    // Pattern 4: Streak behavior
    const streaks = this.calculateStreaks(sessions);
    if (streaks.longest > 3) {
      patterns.push({
        type: 'streak_master',
        description: `You maintain focus streaks well (best: ${streaks.longest} days)`,
        confidence: 0.9,
        data: streaks,
      });
    }

    return patterns;
  }

  /**
   * Calculate streak information
   */
  private static calculateStreaks(sessions: any[]): { current: number; longest: number } {
    if (sessions.length === 0) return { current: 0, longest: 0 };

    const dates = [...new Set(sessions.map((s) =>
      new Date(s.startTime).toDateString()
    ))].sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    let current = 1;
    let longest = 1;
    let tempStreak = 1;

    for (let i = 1; i < dates.length; i++) {
      const prev = new Date(dates[i - 1]);
      const curr = new Date(dates[i]);
      const diffDays = Math.floor((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        tempStreak++;
        longest = Math.max(longest, tempStreak);
      } else {
        tempStreak = 1;
      }
    }

    // Check if today is in the streak
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (dates.includes(today) || dates.includes(yesterday)) {
      current = tempStreak;
    } else {
      current = 0;
    }

    return { current, longest };
  }

  /**
   * Generate productivity insights
   */
  static async generateInsights(
    sessions: any[],
    patterns: FocusPattern[],
    score: FocusScore
  ): Promise<ProductivityInsight[]> {
    const insights: ProductivityInsight[] = [];
    const now = Date.now();

    // Insight based on score trend
    if (score.trend === 'improving') {
      insights.push({
        id: `insight_${now}_1`,
        type: 'achievement',
        title: 'You\'re on fire! 🔥',
        description: `Your focus score improved to ${score.overall}. Keep up the momentum!`,
        icon: '📈',
        priority: 'high',
        actionable: false,
        confidence: 0.95,
        generatedAt: now,
      });
    } else if (score.trend === 'declining') {
      insights.push({
        id: `insight_${now}_2`,
        type: 'warning',
        title: 'Focus dipping',
        description: 'Your score dropped this week. Try scheduling sessions at your optimal time.',
        icon: '⚠️',
        priority: 'high',
        actionable: true,
        action: {
          type: 'schedule',
          label: 'Schedule optimal time',
          data: patterns.find((p) => p.type === 'optimal_time')?.data,
        },
        confidence: 0.85,
        generatedAt: now,
      });
    }

    // Insight from patterns
    const optimalTimePattern = patterns.find((p) => p.type === 'optimal_time');
    if (optimalTimePattern && optimalTimePattern.confidence > 0.6) {
      insights.push({
        id: `insight_${now}_3`,
        type: 'pattern',
        title: 'Peak focus time discovered',
        description: optimalTimePattern.description,
        icon: '⏰',
        priority: 'medium',
        actionable: true,
        action: {
          type: 'schedule',
          label: 'Schedule at peak time',
          data: optimalTimePattern.data,
        },
        confidence: optimalTimePattern.confidence,
        generatedAt: now,
      });
    }

    // Score breakdown insights
    if (score.breakdown.consistency < 50) {
      insights.push({
        id: `insight_${now}_4`,
        type: 'recommendation',
        title: 'Build consistency',
        description: 'Try focusing at the same time each day to build a habit.',
        icon: '🗓️',
        priority: 'medium',
        actionable: true,
        action: {
          type: 'settings',
          label: 'Set daily reminder',
          data: { screen: 'Settings', section: 'reminders' },
        },
        confidence: 0.9,
        generatedAt: now,
      });
    }

    if (score.breakdown.completion < 60) {
      insights.push({
        id: `insight_${now}_5`,
        type: 'recommendation',
        title: 'Finish what you start',
        description: 'Try shorter sessions to improve your completion rate.',
        icon: '✅',
        priority: 'medium',
        actionable: true,
        action: {
          type: 'settings',
          label: 'Try 15-min sessions',
          data: { duration: 15 },
        },
        confidence: 0.85,
        generatedAt: now,
      });
    }

    // Prediction insight
    const totalMinutes = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
    const daysLeft = 7 - new Date().getDay();
    const projectedTotal = totalMinutes + (totalMinutes / (7 - daysLeft)) * daysLeft;

    insights.push({
      id: `insight_${now}_6`,
      type: 'prediction',
      title: 'Week projection',
      description: `At this pace, you'll hit ${Math.round(projectedTotal)} minutes this week.`,
      icon: '🔮',
      priority: 'low',
      actionable: false,
      confidence: 0.7,
      generatedAt: now,
    });

    return insights.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }

  /**
   * Generate weekly report
   */
  static async generateWeeklyReport(
    sessions: any[],
    reflections: any[]
  ): Promise<WeeklyReport> {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    // Calculate metrics
    const weekSessions = sessions.filter(
      (s) => new Date(s.startTime) >= weekStart && new Date(s.startTime) <= weekEnd
    );

    const totalMinutes = weekSessions.reduce((sum, s) => sum + (s.duration || 0), 0);
    const avgLength = weekSessions.length > 0 ? totalMinutes / weekSessions.length : 0;
    const longest = Math.max(0, ...weekSessions.map((s) => s.duration || 0));

    // Calculate score
    const focusScore = await this.calculateWeeklyScore(sessions, reflections);

    // Detect patterns
    const patterns = await this.detectPatterns(sessions);

    // Generate insights
    const insights = await this.generateInsights(sessions, patterns, focusScore);

    // Get last week for comparison
    const lastReport = (await this.getWeeklyReports()).slice(-1)[0];
    const vsLastWeek = lastReport ? {
      focusMinutes: lastReport.totalFocusMinutes > 0
        ? ((totalMinutes - lastReport.totalFocusMinutes) / lastReport.totalFocusMinutes) * 100
        : 100,
      sessions: lastReport.totalSessions > 0
        ? ((weekSessions.length - lastReport.totalSessions) / lastReport.totalSessions) * 100
        : 100,
      score: focusScore.overall - (lastReport.focusScore?.overall || 0),
    } : { focusMinutes: 0, sessions: 0, score: 0 };

    const goalMinutes = 630; // 90 min × 7 days

    const report: WeeklyReport = {
      weekStart: weekStart.toISOString().split('T')[0],
      weekEnd: weekEnd.toISOString().split('T')[0],
      totalFocusMinutes: totalMinutes,
      totalSessions: weekSessions.length,
      averageSessionLength: avgLength,
      longestSession: longest,
      streakDays: this.calculateStreaks(weekSessions).current,
      focusScore,
      patterns,
      insights,
      vsLastWeek,
      goalProgress: totalMinutes / goalMinutes,
      goalMinutes,
      goalAchieved: totalMinutes >= goalMinutes,
    };

    // Save report
    const reports = await this.getWeeklyReports();
    reports.push(report);
    await AsyncStorage.setItem(this.WEEKLY_REPORTS_KEY, JSON.stringify(reports.slice(-12))); // Keep 12 weeks

    return report;
  }

  /**
   * Get all weekly reports
   */
  static async getWeeklyReports(): Promise<WeeklyReport[]> {
    try {
      const data = await AsyncStorage.getItem(this.WEEKLY_REPORTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get score history for chart
   */
  static async getScoreHistory(weeks: number = 8): Promise<{ week: string; score: number }[]> {
    const reports = await this.getWeeklyReports();
    return reports.slice(-weeks).map((r) => ({
      week: r.weekStart,
      score: r.focusScore.overall,
    }));
  }
}
