/**
 * Distraction Analytics Service
 *
 * Features:
 * - Track app switches during focus sessions
 * - Identify distraction patterns and triggers
 * - Calculate distraction cost (lost time)
 * - Provide actionable insights
 * - Distraction heatmaps and trends
 * - Focus killers identification
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface DistractionEvent {
  id: string;
  sessionId: string;
  timestamp: number;
  type: DistractionType;
  source: DistractionSource;
  duration: number; // seconds spent on distraction
  appId?: string;
  appName?: string;
  category?: DistractionCategory;
  url?: string;
  recovered: boolean; // Did user return to focus?
  recoveryTime: number; // seconds to return
}

export type DistractionType =
  | 'app_switch' // Switched to another app
  | 'notification' // Responded to notification
  | 'phone_pickup' // Picked up phone
  | 'website_visit' // Visited blocked/distracting site
  | 'self_interrupt' // Self-initiated distraction
  | 'external' // External interruption (person, noise)
  | 'unknown';

export type DistractionSource =
  | 'social_media'
  | 'messaging'
  | 'email'
  | 'news'
  | 'entertainment'
  | 'gaming'
  | 'shopping'
  | 'work_tool'
  | 'system'
  | 'other';

export type DistractionCategory =
  | 'productive' // Work-related but off-task
  | 'semi_productive' // Could be work-related
  | 'unproductive' // Pure distraction
  | 'necessary'; // Urgent/required interruption

export interface DistractionPattern {
  id: string;
  name: string;
  description: string;
  triggers: string[];
  frequency: number; // times per week
  averageDuration: number; // seconds
  totalTimeLost: number; // minutes per week
  peakTimes: string[]; // HH:MM
  peakDays: number[]; // 0-6
  trend: 'increasing' | 'decreasing' | 'stable';
}

export interface FocusKiller {
  source: DistractionSource;
  appName?: string;
  totalOccurrences: number;
  totalTimeLost: number; // minutes
  averageRecoveryTime: number; // seconds
  impactScore: number; // 0-100
  rank: number;
  recommendation: string;
}

export interface SessionDistractionSummary {
  sessionId: string;
  totalDistractions: number;
  totalTimeLost: number; // minutes
  averageRecoveryTime: number; // seconds
  focusEfficiency: number; // 0-100 (actual focus / total time)
  topDistractors: string[];
  cleanStreakMinutes: number; // longest uninterrupted stretch
  distractionsByType: Record<DistractionType, number>;
  distractionsBySource: Record<DistractionSource, number>;
}

export interface DistractionAnalytics {
  // Overview
  totalDistractions: number;
  totalTimeLost: number; // minutes
  averageDistractionsPerSession: number;
  averageRecoveryTime: number; // seconds
  overallFocusEfficiency: number; // 0-100

  // Patterns
  patterns: DistractionPattern[];
  focusKillers: FocusKiller[];

  // Time analysis
  distractionsByHour: Record<number, number>; // 0-23 -> count
  distractionsByDay: Record<number, number>; // 0-6 -> count
  worstTimeSlot: string;
  bestTimeSlot: string;

  // Trends
  weeklyTrend: { week: string; count: number; timeLost: number }[];
  improvementScore: number; // -100 to 100
}

export interface DistractionAlert {
  id: string;
  type: 'real_time' | 'post_session' | 'weekly';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  actionable: boolean;
  action?: {
    label: string;
    type: 'block_app' | 'enable_dnd' | 'view_report' | 'start_focus';
    payload?: string;
  };
  timestamp: number;
  dismissed: boolean;
}

// App categories for distraction tracking
const APP_CATEGORIES: Record<string, { source: DistractionSource; category: DistractionCategory }> = {
  // Social Media
  'com.instagram': { source: 'social_media', category: 'unproductive' },
  'com.twitter': { source: 'social_media', category: 'unproductive' },
  'com.facebook': { source: 'social_media', category: 'unproductive' },
  'com.tiktok': { source: 'social_media', category: 'unproductive' },
  'com.snapchat': { source: 'social_media', category: 'unproductive' },
  'com.linkedin': { source: 'social_media', category: 'semi_productive' },

  // Messaging
  'com.whatsapp': { source: 'messaging', category: 'semi_productive' },
  'com.telegram': { source: 'messaging', category: 'semi_productive' },
  'com.discord': { source: 'messaging', category: 'semi_productive' },

  // Email
  'com.apple.mobilemail': { source: 'email', category: 'productive' },
  'com.google.gmail': { source: 'email', category: 'productive' },
  'com.microsoft.outlook': { source: 'email', category: 'productive' },

  // Entertainment
  'com.netflix': { source: 'entertainment', category: 'unproductive' },
  'com.youtube': { source: 'entertainment', category: 'unproductive' },
  'com.spotify': { source: 'entertainment', category: 'semi_productive' },

  // Gaming
  'com.supercell': { source: 'gaming', category: 'unproductive' },
  'com.king': { source: 'gaming', category: 'unproductive' },

  // News
  'com.apple.news': { source: 'news', category: 'unproductive' },
  'com.nytimes': { source: 'news', category: 'unproductive' },

  // Work tools
  'com.slack': { source: 'work_tool', category: 'productive' },
  'com.microsoft.teams': { source: 'work_tool', category: 'productive' },
  'com.notion': { source: 'work_tool', category: 'productive' },
};

// Recovery time thresholds (seconds)
const RECOVERY_THRESHOLDS = {
  quick: 10, // Immediately returned
  normal: 30, // Brief distraction
  extended: 120, // Significant distraction
  lost: 300, // Deep rabbit hole
};

export class DistractionAnalyticsService {
  private static EVENTS_KEY = 'distractionEvents';
  private static ALERTS_KEY = 'distractionAlerts';
  private static SUMMARY_KEY = 'distractionSummaries';

  /**
   * Record a distraction event
   */
  static async recordDistraction(
    event: Omit<DistractionEvent, 'id' | 'recovered' | 'recoveryTime'>
  ): Promise<DistractionEvent> {
    const events = await this.getEvents();

    // Determine category from app
    let category = event.category;
    let source = event.source;

    if (event.appId && APP_CATEGORIES[event.appId]) {
      const appInfo = APP_CATEGORIES[event.appId];
      source = appInfo.source;
      category = appInfo.category;
    }

    const distraction: DistractionEvent = {
      ...event,
      id: `dist_${Date.now()}`,
      source,
      category,
      recovered: false,
      recoveryTime: 0,
    };

    events.push(distraction);
    await AsyncStorage.setItem(this.EVENTS_KEY, JSON.stringify(events));

    // Check for real-time alerts
    await this.checkRealTimeAlerts(distraction);

    return distraction;
  }

  /**
   * Mark distraction as recovered
   */
  static async markRecovered(
    distractionId: string,
    recoveryTime: number
  ): Promise<DistractionEvent | null> {
    const events = await this.getEvents();
    const event = events.find(e => e.id === distractionId);

    if (!event) return null;

    event.recovered = true;
    event.recoveryTime = recoveryTime;

    await AsyncStorage.setItem(this.EVENTS_KEY, JSON.stringify(events));
    return event;
  }

  /**
   * Get session distraction summary
   */
  static async getSessionSummary(
    sessionId: string
  ): Promise<SessionDistractionSummary> {
    const events = await this.getEvents();
    const sessionEvents = events.filter(e => e.sessionId === sessionId);

    const distractionsByType: Record<DistractionType, number> = {
      app_switch: 0,
      notification: 0,
      phone_pickup: 0,
      website_visit: 0,
      self_interrupt: 0,
      external: 0,
      unknown: 0,
    };

    const distractionsBySource: Record<DistractionSource, number> = {
      social_media: 0,
      messaging: 0,
      email: 0,
      news: 0,
      entertainment: 0,
      gaming: 0,
      shopping: 0,
      work_tool: 0,
      system: 0,
      other: 0,
    };

    let totalTimeLost = 0;
    let totalRecoveryTime = 0;
    const appCounts: Record<string, number> = {};

    for (const event of sessionEvents) {
      distractionsByType[event.type] = (distractionsByType[event.type] || 0) + 1;
      distractionsBySource[event.source] = (distractionsBySource[event.source] || 0) + 1;
      totalTimeLost += event.duration;
      totalRecoveryTime += event.recoveryTime;

      if (event.appName) {
        appCounts[event.appName] = (appCounts[event.appName] || 0) + 1;
      }
    }

    const topDistractors = Object.entries(appCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([name]) => name);

    // Calculate clean streak (simplified)
    // In production, would calculate from actual timestamps
    const cleanStreakMinutes = sessionEvents.length === 0
      ? 60 // Full session if no distractions
      : Math.max(5, 30 - sessionEvents.length * 5);

    return {
      sessionId,
      totalDistractions: sessionEvents.length,
      totalTimeLost: Math.round(totalTimeLost / 60),
      averageRecoveryTime: sessionEvents.length > 0
        ? Math.round(totalRecoveryTime / sessionEvents.length)
        : 0,
      focusEfficiency: Math.max(0, 100 - sessionEvents.length * 5),
      topDistractors,
      cleanStreakMinutes,
      distractionsByType,
      distractionsBySource,
    };
  }

  /**
   * Get comprehensive analytics
   */
  static async getAnalytics(days: number = 30): Promise<DistractionAnalytics> {
    const events = await this.getEvents();
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    const recentEvents = events.filter(e => e.timestamp > cutoff);

    // Calculate totals
    const totalDistractions = recentEvents.length;
    const totalTimeLost = recentEvents.reduce((sum, e) => sum + e.duration, 0) / 60;
    const totalRecovery = recentEvents.reduce((sum, e) => sum + e.recoveryTime, 0);

    // Get unique sessions
    const sessions = [...new Set(recentEvents.map(e => e.sessionId))];
    const averageDistractionsPerSession = sessions.length > 0
      ? totalDistractions / sessions.length
      : 0;

    // By hour
    const distractionsByHour: Record<number, number> = {};
    for (let i = 0; i < 24; i++) distractionsByHour[i] = 0;
    for (const event of recentEvents) {
      const hour = new Date(event.timestamp).getHours();
      distractionsByHour[hour] = (distractionsByHour[hour] || 0) + 1;
    }

    // By day
    const distractionsByDay: Record<number, number> = {};
    for (let i = 0; i < 7; i++) distractionsByDay[i] = 0;
    for (const event of recentEvents) {
      const day = new Date(event.timestamp).getDay();
      distractionsByDay[day] = (distractionsByDay[day] || 0) + 1;
    }

    // Find worst/best time slots
    const hourEntries = Object.entries(distractionsByHour).map(([h, c]) => ({
      hour: parseInt(h),
      count: c,
    }));
    const worstHour = hourEntries.reduce((a, b) => (a.count > b.count ? a : b));
    const bestHour = hourEntries.reduce((a, b) => (a.count < b.count ? a : b));

    // Identify patterns
    const patterns = await this.identifyPatterns(recentEvents);

    // Identify focus killers
    const focusKillers = this.identifyFocusKillers(recentEvents);

    // Calculate weekly trend
    const weeklyTrend = this.calculateWeeklyTrend(recentEvents);

    // Calculate improvement score
    const improvementScore = this.calculateImprovementScore(weeklyTrend);

    return {
      totalDistractions,
      totalTimeLost: Math.round(totalTimeLost),
      averageDistractionsPerSession: Math.round(averageDistractionsPerSession * 10) / 10,
      averageRecoveryTime: totalDistractions > 0
        ? Math.round(totalRecovery / totalDistractions)
        : 0,
      overallFocusEfficiency: Math.max(0, 100 - averageDistractionsPerSession * 10),
      patterns,
      focusKillers,
      distractionsByHour,
      distractionsByDay,
      worstTimeSlot: `${worstHour.hour}:00`,
      bestTimeSlot: `${bestHour.hour}:00`,
      weeklyTrend,
      improvementScore,
    };
  }

  /**
   * Get focus killers (top distractors)
   */
  static async getFocusKillers(limit: number = 5): Promise<FocusKiller[]> {
    const events = await this.getEvents();
    const recent = events.filter(
      e => e.timestamp > Date.now() - 30 * 24 * 60 * 60 * 1000
    );

    return this.identifyFocusKillers(recent).slice(0, limit);
  }

  /**
   * Get distraction heatmap data
   */
  static async getHeatmapData(): Promise<{
    data: { day: number; hour: number; count: number }[];
    maxCount: number;
  }> {
    const events = await this.getEvents();
    const recent = events.filter(
      e => e.timestamp > Date.now() - 14 * 24 * 60 * 60 * 1000
    );

    const heatmap: Record<string, number> = {};
    let maxCount = 0;

    for (const event of recent) {
      const date = new Date(event.timestamp);
      const key = `${date.getDay()}-${date.getHours()}`;
      heatmap[key] = (heatmap[key] || 0) + 1;
      maxCount = Math.max(maxCount, heatmap[key]);
    }

    const data: { day: number; hour: number; count: number }[] = [];
    for (let day = 0; day < 7; day++) {
      for (let hour = 0; hour < 24; hour++) {
        const key = `${day}-${hour}`;
        data.push({
          day,
          hour,
          count: heatmap[key] || 0,
        });
      }
    }

    return { data, maxCount };
  }

  /**
   * Get alerts
   */
  static async getAlerts(): Promise<DistractionAlert[]> {
    try {
      const data = await AsyncStorage.getItem(this.ALERTS_KEY);
      const alerts: DistractionAlert[] = data ? JSON.parse(data) : [];
      return alerts.filter(a => !a.dismissed);
    } catch {
      return [];
    }
  }

  /**
   * Dismiss alert
   */
  static async dismissAlert(alertId: string): Promise<void> {
    const data = await AsyncStorage.getItem(this.ALERTS_KEY);
    const alerts: DistractionAlert[] = data ? JSON.parse(data) : [];

    const alert = alerts.find(a => a.id === alertId);
    if (alert) {
      alert.dismissed = true;
      await AsyncStorage.setItem(this.ALERTS_KEY, JSON.stringify(alerts));
    }
  }

  /**
   * Generate weekly report
   */
  static async generateWeeklyReport(): Promise<{
    summary: string;
    highlights: string[];
    improvements: string[];
    recommendations: string[];
  }> {
    const analytics = await this.getAnalytics(7);

    const summary = `This week: ${analytics.totalDistractions} distractions, ${analytics.totalTimeLost} minutes lost. Focus efficiency: ${Math.round(analytics.overallFocusEfficiency)}%.`;

    const highlights: string[] = [];
    const improvements: string[] = [];
    const recommendations: string[] = [];

    // Highlights
    if (analytics.improvementScore > 10) {
      highlights.push(`${Math.round(analytics.improvementScore)}% fewer distractions than last week!`);
    }
    if (analytics.focusKillers[0]) {
      highlights.push(`Top focus killer: ${analytics.focusKillers[0].appName || analytics.focusKillers[0].source}`);
    }

    // Improvements needed
    if (analytics.averageDistractionsPerSession > 5) {
      improvements.push('High distraction rate - consider shorter sessions');
    }
    if (analytics.averageRecoveryTime > RECOVERY_THRESHOLDS.extended) {
      improvements.push('Long recovery times - practice quick returns');
    }

    // Recommendations
    if (analytics.focusKillers[0]?.source === 'social_media') {
      recommendations.push('Block social media apps during focus time');
    }
    if (analytics.worstTimeSlot) {
      recommendations.push(`Avoid scheduling focus sessions around ${analytics.worstTimeSlot}`);
    }
    recommendations.push(`Best focus time: ${analytics.bestTimeSlot}`);

    return { summary, highlights, improvements, recommendations };
  }

  /**
   * Get distraction cost (in terms of productivity)
   */
  static async getDistractionCost(): Promise<{
    dailyMinutesLost: number;
    weeklyMinutesLost: number;
    monthlyMinutesLost: number;
    productivityImpact: number; // percentage
    equivalentTasks: number; // ~25 min tasks lost
  }> {
    const analytics = await this.getAnalytics(30);

    const monthlyMinutesLost = analytics.totalTimeLost;
    const weeklyMinutesLost = Math.round(monthlyMinutesLost / 4);
    const dailyMinutesLost = Math.round(monthlyMinutesLost / 30);

    // Assume 4 hours of focused work target per day
    const expectedFocusMinutes = 30 * 240; // 30 days * 4 hours
    const productivityImpact = Math.round((monthlyMinutesLost / expectedFocusMinutes) * 100);

    return {
      dailyMinutesLost,
      weeklyMinutesLost,
      monthlyMinutesLost,
      productivityImpact,
      equivalentTasks: Math.round(monthlyMinutesLost / 25),
    };
  }

  // Private helpers

  private static async getEvents(): Promise<DistractionEvent[]> {
    try {
      const data = await AsyncStorage.getItem(this.EVENTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private static async checkRealTimeAlerts(
    event: DistractionEvent
  ): Promise<void> {
    const alerts = await this.getAlerts();

    // Check for repeated app distraction
    const recentEvents = (await this.getEvents()).filter(
      e => e.sessionId === event.sessionId && e.appId === event.appId
    );

    if (recentEvents.length >= 3 && event.appName) {
      const alert: DistractionAlert = {
        id: `alert_${Date.now()}`,
        type: 'real_time',
        title: 'Recurring Distraction',
        message: `${event.appName} has distracted you ${recentEvents.length} times this session.`,
        severity: 'warning',
        actionable: true,
        action: {
          label: 'Block App',
          type: 'block_app',
          payload: event.appId,
        },
        timestamp: Date.now(),
        dismissed: false,
      };

      alerts.push(alert);
      await AsyncStorage.setItem(this.ALERTS_KEY, JSON.stringify(alerts));
    }
  }

  private static async identifyPatterns(
    events: DistractionEvent[]
  ): Promise<DistractionPattern[]> {
    const patterns: DistractionPattern[] = [];

    // Group by source
    const bySource: Record<string, DistractionEvent[]> = {};
    for (const event of events) {
      bySource[event.source] = bySource[event.source] || [];
      bySource[event.source].push(event);
    }

    // Create patterns for significant sources
    for (const [source, sourceEvents] of Object.entries(bySource)) {
      if (sourceEvents.length >= 5) {
        const totalDuration = sourceEvents.reduce((sum, e) => sum + e.duration, 0);
        const hours = sourceEvents.map(e => new Date(e.timestamp).getHours());
        const peakHour = this.mode(hours);

        patterns.push({
          id: `pattern_${source}`,
          name: `${source.replace('_', ' ')} Distraction`,
          description: `Frequent distractions from ${source.replace('_', ' ')} sources`,
          triggers: this.inferTriggers(sourceEvents),
          frequency: sourceEvents.length,
          averageDuration: Math.round(totalDuration / sourceEvents.length),
          totalTimeLost: Math.round(totalDuration / 60),
          peakTimes: [`${peakHour}:00`],
          peakDays: [this.mode(sourceEvents.map(e => new Date(e.timestamp).getDay()))],
          trend: 'stable',
        });
      }
    }

    return patterns.sort((a, b) => b.totalTimeLost - a.totalTimeLost);
  }

  private static identifyFocusKillers(
    events: DistractionEvent[]
  ): FocusKiller[] {
    const byApp: Record<string, DistractionEvent[]> = {};

    for (const event of events) {
      const key = event.appName || event.source;
      byApp[key] = byApp[key] || [];
      byApp[key].push(event);
    }

    const killers: FocusKiller[] = [];

    for (const [key, appEvents] of Object.entries(byApp)) {
      const totalDuration = appEvents.reduce((sum, e) => sum + e.duration, 0);
      const totalRecovery = appEvents.reduce((sum, e) => sum + e.recoveryTime, 0);
      const impactScore = Math.min(100, (appEvents.length * 5) + (totalDuration / 60));

      killers.push({
        source: appEvents[0].source,
        appName: appEvents[0].appName,
        totalOccurrences: appEvents.length,
        totalTimeLost: Math.round(totalDuration / 60),
        averageRecoveryTime: Math.round(totalRecovery / appEvents.length),
        impactScore: Math.round(impactScore),
        rank: 0,
        recommendation: this.getRecommendation(appEvents[0].source, appEvents.length),
      });
    }

    // Sort and assign ranks
    killers.sort((a, b) => b.impactScore - a.impactScore);
    killers.forEach((k, i) => (k.rank = i + 1));

    return killers;
  }

  private static calculateWeeklyTrend(
    events: DistractionEvent[]
  ): { week: string; count: number; timeLost: number }[] {
    const weekData: Record<string, { count: number; timeLost: number }> = {};

    for (const event of events) {
      const date = new Date(event.timestamp);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      const weekKey = weekStart.toISOString().split('T')[0];

      if (!weekData[weekKey]) {
        weekData[weekKey] = { count: 0, timeLost: 0 };
      }
      weekData[weekKey].count += 1;
      weekData[weekKey].timeLost += event.duration / 60;
    }

    return Object.entries(weekData)
      .map(([week, data]) => ({
        week,
        count: data.count,
        timeLost: Math.round(data.timeLost),
      }))
      .sort((a, b) => a.week.localeCompare(b.week));
  }

  private static calculateImprovementScore(
    weeklyTrend: { week: string; count: number }[]
  ): number {
    if (weeklyTrend.length < 2) return 0;

    const lastWeek = weeklyTrend[weeklyTrend.length - 1];
    const previousWeek = weeklyTrend[weeklyTrend.length - 2];

    if (previousWeek.count === 0) return 0;

    const change = ((previousWeek.count - lastWeek.count) / previousWeek.count) * 100;
    return Math.round(Math.max(-100, Math.min(100, change)));
  }

  private static inferTriggers(events: DistractionEvent[]): string[] {
    const triggers: string[] = [];

    // Time-based triggers
    const hours = events.map(e => new Date(e.timestamp).getHours());
    const avgHour = Math.round(hours.reduce((a, b) => a + b, 0) / hours.length);

    if (avgHour >= 13 && avgHour <= 15) {
      triggers.push('Post-lunch energy dip');
    } else if (avgHour >= 16 && avgHour <= 18) {
      triggers.push('End of day fatigue');
    }

    // Duration-based
    const avgDuration = events.reduce((sum, e) => sum + e.duration, 0) / events.length;
    if (avgDuration > 120) {
      triggers.push('Extended browsing tendency');
    }

    return triggers;
  }

  private static getRecommendation(
    source: DistractionSource,
    count: number
  ): string {
    const recommendations: Record<DistractionSource, string> = {
      social_media: 'Consider blocking social media during focus sessions',
      messaging: 'Set messaging apps to priority-only mode',
      email: 'Schedule specific times for email checking',
      news: 'Limit news consumption to designated breaks',
      entertainment: 'Remove entertainment apps from your dock',
      gaming: 'Uninstall or restrict gaming apps during work hours',
      shopping: 'Use a dedicated browser for shopping',
      work_tool: 'Batch notifications from work tools',
      system: 'Review system notification settings',
      other: 'Identify and address this distraction source',
    };

    return recommendations[source] || 'Review your distraction patterns';
  }

  private static mode(arr: number[]): number {
    const counts: Record<number, number> = {};
    let maxCount = 0;
    let mode = arr[0];

    for (const val of arr) {
      counts[val] = (counts[val] || 0) + 1;
      if (counts[val] > maxCount) {
        maxCount = counts[val];
        mode = val;
      }
    }

    return mode;
  }
}
