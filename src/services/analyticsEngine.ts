/**
 * Analytics Engine - Advanced productivity analytics
 *
 * Processes session data to generate insights, patterns, and recommendations
 */

import { Session } from '../types';

export interface DailyStats {
  date: string;
  focusMinutes: number;
  sessions: number;
  breakMinutes: number;
  productivity: number; // 0-100 score
}

export interface WeeklyHeatmap {
  day: string;
  hour: number;
  intensity: number; // 0-100
  sessions: number;
}

export interface ProductivityTrend {
  period: string;
  focusTime: number;
  change: number; // percentage change from previous period
  trend: 'up' | 'down' | 'stable';
}

export interface FocusPattern {
  type: 'morning-person' | 'night-owl' | 'afternoon-peak' | 'consistent';
  confidence: number; // 0-1
  peakHours: number[];
  description: string;
}

export interface CategoryBreakdown {
  category: string;
  minutes: number;
  percentage: number;
  sessions: number;
  color: string;
}

export interface PerformanceMetrics {
  avgSessionLength: number;
  completionRate: number;
  longestStreak: number;
  totalFocusTime: number;
  productivityScore: number;
  weekOverWeek: number;
  monthOverMonth: number;
}

export class AnalyticsEngine {
  /**
   * Generate daily stats for the last N days
   */
  static generateDailyStats(sessions: Session[], days: number = 30): DailyStats[] {
    const now = new Date();
    const stats: DailyStats[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const dayStart = date.getTime();
      const dayEnd = dayStart + 24 * 60 * 60 * 1000;

      const daySessions = sessions.filter(
        (s) => s.startTime >= dayStart && s.startTime < dayEnd
      );

      const focusMinutes = daySessions.reduce((sum, s) => sum + (s.duration || 0), 0);
      const breakMinutes = daySessions.reduce((sum, s) => sum + (s.breakTime || 0), 0);

      // Calculate productivity score (0-100)
      const completedSessions = daySessions.filter((s) => s.completed).length;
      const completionRate = daySessions.length > 0 ? completedSessions / daySessions.length : 0;
      const timeEfficiency = focusMinutes / Math.max(focusMinutes + breakMinutes, 1);
      const productivity = Math.round((completionRate * 0.6 + timeEfficiency * 0.4) * 100);

      stats.push({
        date: date.toISOString().split('T')[0],
        focusMinutes,
        sessions: daySessions.length,
        breakMinutes,
        productivity,
      });
    }

    return stats;
  }

  /**
   * Generate productivity heatmap (day x hour)
   */
  static generateHeatmap(sessions: Session[]): WeeklyHeatmap[] {
    const heatmap: WeeklyHeatmap[] = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Initialize grid
    const grid: Record<string, number> = {};
    const counts: Record<string, number> = {};

    for (let day = 0; day < 7; day++) {
      for (let hour = 0; hour < 24; hour++) {
        const key = `${day}-${hour}`;
        grid[key] = 0;
        counts[key] = 0;
      }
    }

    // Aggregate session data
    sessions.forEach((session) => {
      const date = new Date(session.startTime);
      const day = date.getDay();
      const hour = date.getHours();
      const key = `${day}-${hour}`;

      grid[key] += session.duration || 0;
      counts[key]++;
    });

    // Calculate intensity (0-100)
    const maxMinutes = Math.max(...Object.values(grid));

    for (let day = 0; day < 7; day++) {
      for (let hour = 0; hour < 24; hour++) {
        const key = `${day}-${hour}`;
        const intensity = maxMinutes > 0 ? (grid[key] / maxMinutes) * 100 : 0;

        heatmap.push({
          day: days[day],
          hour,
          intensity: Math.round(intensity),
          sessions: counts[key],
        });
      }
    }

    return heatmap;
  }

  /**
   * Detect focus patterns (morning person, night owl, etc.)
   */
  static detectFocusPattern(sessions: Session[]): FocusPattern {
    if (sessions.length < 10) {
      return {
        type: 'consistent',
        confidence: 0,
        peakHours: [],
        description: 'Not enough data yet to detect patterns',
      };
    }

    // Calculate focus minutes by hour
    const hourlyMinutes: number[] = new Array(24).fill(0);
    const hourlySessions: number[] = new Array(24).fill(0);

    sessions.forEach((session) => {
      const hour = new Date(session.startTime).getHours();
      hourlyMinutes[hour] += session.duration || 0;
      hourlySessions[hour]++;
    });

    // Find peak hours (top 3)
    const hourScores = hourlyMinutes.map((minutes, hour) => ({
      hour,
      score: minutes,
    }));
    hourScores.sort((a, b) => b.score - a.score);
    const peakHours = hourScores.slice(0, 3).map((h) => h.hour);

    // Determine pattern type
    const morningScore = hourlyMinutes.slice(6, 12).reduce((a, b) => a + b, 0);
    const afternoonScore = hourlyMinutes.slice(12, 18).reduce((a, b) => a + b, 0);
    const eveningScore = hourlyMinutes.slice(18, 24).reduce((a, b) => a + b, 0);
    const totalScore = morningScore + afternoonScore + eveningScore;

    let type: FocusPattern['type'] = 'consistent';
    let description = '';
    let confidence = 0;

    if (totalScore === 0) {
      type = 'consistent';
      description = 'Flexible focus schedule';
      confidence = 0;
    } else {
      const morningPct = morningScore / totalScore;
      const afternoonPct = afternoonScore / totalScore;
      const eveningPct = eveningScore / totalScore;

      if (morningPct > 0.5) {
        type = 'morning-person';
        description = 'Most productive in the morning hours';
        confidence = morningPct;
      } else if (eveningPct > 0.4) {
        type = 'night-owl';
        description = 'Peak focus during evening hours';
        confidence = eveningPct;
      } else if (afternoonPct > 0.4) {
        type = 'afternoon-peak';
        description = 'Strongest focus in the afternoon';
        confidence = afternoonPct;
      } else {
        type = 'consistent';
        description = 'Evenly distributed focus throughout the day';
        confidence = 1 - Math.max(morningPct, afternoonPct, eveningPct);
      }
    }

    return {
      type,
      confidence,
      peakHours,
      description,
    };
  }

  /**
   * Calculate category breakdown (if sessions have tags)
   */
  static getCategoryBreakdown(sessions: Session[]): CategoryBreakdown[] {
    const categories: Record<string, { minutes: number; sessions: number }> = {};
    let totalMinutes = 0;

    sessions.forEach((session) => {
      const category = (session as any).category || 'Uncategorized';
      if (!categories[category]) {
        categories[category] = { minutes: 0, sessions: 0 };
      }
      categories[category].minutes += session.duration || 0;
      categories[category].sessions++;
      totalMinutes += session.duration || 0;
    });

    const colors = ['#007AFF', '#34C759', '#FF9500', '#AF52DE', '#FF2D55', '#5AC8FA'];

    return Object.entries(categories)
      .map(([category, data], index) => ({
        category,
        minutes: data.minutes,
        percentage: totalMinutes > 0 ? (data.minutes / totalMinutes) * 100 : 0,
        sessions: data.sessions,
        color: colors[index % colors.length],
      }))
      .sort((a, b) => b.minutes - a.minutes);
  }

  /**
   * Calculate performance metrics
   */
  static getPerformanceMetrics(sessions: Session[]): PerformanceMetrics {
    if (sessions.length === 0) {
      return {
        avgSessionLength: 0,
        completionRate: 0,
        longestStreak: 0,
        totalFocusTime: 0,
        productivityScore: 0,
        weekOverWeek: 0,
        monthOverMonth: 0,
      };
    }

    const completedSessions = sessions.filter((s) => s.completed);
    const totalFocusTime = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
    const avgSessionLength = totalFocusTime / sessions.length;
    const completionRate = (completedSessions.length / sessions.length) * 100;

    // Calculate streaks
    const sortedSessions = [...sessions].sort((a, b) => a.startTime - b.startTime);
    let currentStreak = 0;
    let longestStreak = 0;
    let lastDate: string | null = null;

    sortedSessions.forEach((session) => {
      const date = new Date(session.startTime).toISOString().split('T')[0];
      if (lastDate === null || date === lastDate) {
        // Same day
        lastDate = date;
      } else {
        const yesterday = new Date(session.startTime);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (lastDate === yesterdayStr) {
          // Consecutive day
          currentStreak++;
        } else {
          // Streak broken
          longestStreak = Math.max(longestStreak, currentStreak);
          currentStreak = 1;
        }
        lastDate = date;
      }
    });
    longestStreak = Math.max(longestStreak, currentStreak);

    // Week-over-week comparison
    const now = Date.now();
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const twoWeeksAgo = now - 14 * 24 * 60 * 60 * 1000;

    const thisWeekTime = sessions
      .filter((s) => s.startTime >= weekAgo)
      .reduce((sum, s) => sum + (s.duration || 0), 0);
    const lastWeekTime = sessions
      .filter((s) => s.startTime >= twoWeeksAgo && s.startTime < weekAgo)
      .reduce((sum, s) => sum + (s.duration || 0), 0);

    const weekOverWeek = lastWeekTime > 0 ? ((thisWeekTime - lastWeekTime) / lastWeekTime) * 100 : 0;

    // Month-over-month (simplified)
    const monthAgo = now - 30 * 24 * 60 * 60 * 1000;
    const twoMonthsAgo = now - 60 * 24 * 60 * 60 * 1000;

    const thisMonthTime = sessions
      .filter((s) => s.startTime >= monthAgo)
      .reduce((sum, s) => sum + (s.duration || 0), 0);
    const lastMonthTime = sessions
      .filter((s) => s.startTime >= twoMonthsAgo && s.startTime < monthAgo)
      .reduce((sum, s) => sum + (s.duration || 0), 0);

    const monthOverMonth = lastMonthTime > 0 ? ((thisMonthTime - lastMonthTime) / lastMonthTime) * 100 : 0;

    // Productivity score (0-100)
    const productivityScore = Math.round(
      completionRate * 0.4 +
      Math.min(avgSessionLength / 45, 1) * 30 +
      Math.min(longestStreak / 30, 1) * 30
    );

    return {
      avgSessionLength: Math.round(avgSessionLength),
      completionRate: Math.round(completionRate),
      longestStreak,
      totalFocusTime,
      productivityScore,
      weekOverWeek: Math.round(weekOverWeek),
      monthOverMonth: Math.round(monthOverMonth),
    };
  }

  /**
   * Generate productivity trends (weekly or monthly)
   */
  static generateTrends(sessions: Session[], period: 'week' | 'month' = 'week'): ProductivityTrend[] {
    const trends: ProductivityTrend[] = [];
    const periods = period === 'week' ? 12 : 6; // 12 weeks or 6 months
    const periodDays = period === 'week' ? 7 : 30;

    for (let i = periods - 1; i >= 0; i--) {
      const periodEnd = Date.now() - i * periodDays * 24 * 60 * 60 * 1000;
      const periodStart = periodEnd - periodDays * 24 * 60 * 60 * 1000;

      const periodSessions = sessions.filter(
        (s) => s.startTime >= periodStart && s.startTime < periodEnd
      );

      const focusTime = periodSessions.reduce((sum, s) => sum + (s.duration || 0), 0);

      // Calculate change from previous period
      const prevPeriodEnd = periodStart;
      const prevPeriodStart = prevPeriodEnd - periodDays * 24 * 60 * 60 * 1000;
      const prevPeriodSessions = sessions.filter(
        (s) => s.startTime >= prevPeriodStart && s.startTime < prevPeriodEnd
      );
      const prevFocusTime = prevPeriodSessions.reduce((sum, s) => sum + (s.duration || 0), 0);

      const change = prevFocusTime > 0 ? ((focusTime - prevFocusTime) / prevFocusTime) * 100 : 0;
      const trend = change > 5 ? 'up' : change < -5 ? 'down' : 'stable';

      const date = new Date(periodEnd);
      const periodLabel = period === 'week'
        ? `Week ${Math.floor(i / 4) + 1}`
        : date.toLocaleDateString('en-US', { month: 'short' });

      trends.push({
        period: periodLabel,
        focusTime,
        change: Math.round(change),
        trend,
      });
    }

    return trends;
  }
}
