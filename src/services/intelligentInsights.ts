/**
 * Intelligent Focus Insights Engine
 * AI-powered personalized insights and recommendations
 * Analyzes user patterns to provide actionable guidance
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================================================
// TYPES
// ============================================================================

export interface Session {
  id: string;
  date: number;
  mode: string;
  duration: number;
  completed: boolean;
  startTime?: number;
  endTime?: number;
  flowScore?: number;
  tags?: string[];
  projectId?: string;
}

export enum InsightType {
  SUPERPOWER = 'superpower',
  KRYPTONITE = 'kryptonite',
  IMPROVEMENT = 'improvement',
  MILESTONE = 'milestone',
  PATTERN = 'pattern',
  RECOMMENDATION = 'recommendation',
  WARNING = 'warning',
  CELEBRATION = 'celebration',
}

export interface Insight {
  id: string;
  type: InsightType;
  title: string;
  description: string;
  action?: string;
  icon: string;
  priority: number; // 1-10, higher = more important
  confidence: number; // 0-100, confidence in the insight
  generatedAt: number;
  data?: Record<string, any>;
}

export interface FocusWindow {
  hourStart: number; // 0-23
  hourEnd: number; // 0-23
  dayOfWeek?: string; // 'Monday', 'Tuesday', etc.
  label: string; // 'Wednesday mornings', 'Evening hours'
  multiplier: number; // 1.5x, 2x, etc.
  description: string; // 'Wednesday mornings 9-11 AM'
  completionRate: number; // 0-100
  sessionsCount: number;
}

export interface ImprovementMetric {
  metric: string;
  previous: number;
  current: number;
  change: number;
  positive: boolean;
  message: string;
  encouragement: string;
}

export interface Milestone {
  id: string;
  label: string;
  current: number;
  target: number;
  remaining: number;
  achievement: string;
  rank?: string; // 'top 5%', 'top 10%'
}

// ============================================================================
// INSIGHTS ENGINE SERVICE
// ============================================================================

class IntelligentInsightsService {
  private sessions: Session[] = [];
  private cachedInsights: Insight[] = [];
  private lastAnalysis: number = 0;

  async initialize(): Promise<void> {
    await this.loadSessions();
    console.log('✅ Intelligent Insights initialized');
  }

  // --------------------------------------------------------------------------
  // Data Loading
  // --------------------------------------------------------------------------

  async loadSessions(): Promise<Session[]> {
    try {
      const sessionsJson = await AsyncStorage.getItem('flow_sessions');

      if (sessionsJson) {
        this.sessions = JSON.parse(sessionsJson);
      } else {
        this.sessions = [];
      }

      return this.sessions;
    } catch (error) {
      console.error('Failed to load sessions:', error);
      return [];
    }
  }

  // --------------------------------------------------------------------------
  // Generate All Insights
  // --------------------------------------------------------------------------

  async generatePersonalizedInsights(): Promise<Insight[]> {
    await this.loadSessions();

    if (this.sessions.length < 5) {
      // Not enough data yet
      return this.getWelcomeInsights();
    }

    const insights: Insight[] = [];

    // 1. Detect superpower (best focus window)
    const superpower = await this.detectSuperpower();
    if (superpower) insights.push(superpower);

    // 2. Detect kryptonite (worst focus window)
    const kryptonite = await this.detectKryptonite();
    if (kryptonite) insights.push(kryptonite);

    // 3. Improvement metrics
    const improvement = await this.detectImprovement();
    if (improvement) insights.push(improvement);

    // 4. Next milestone
    const milestone = await this.getNextMilestone();
    if (milestone) insights.push(milestone);

    // 5. Pattern detection
    const patterns = await this.detectPatterns();
    insights.push(...patterns);

    // 6. Actionable recommendations
    const recommendations = await this.generateRecommendations();
    insights.push(...recommendations);

    // Sort by priority
    insights.sort((a, b) => b.priority - a.priority);

    this.cachedInsights = insights;
    this.lastAnalysis = Date.now();

    return insights;
  }

  private getWelcomeInsights(): Insight[] {
    return [
      {
        id: 'welcome',
        type: InsightType.CELEBRATION,
        title: 'Welcome to Flow! 🎉',
        description: 'Complete a few more sessions and we\'ll start showing you personalized insights about your focus patterns.',
        action: 'Complete 5+ sessions to unlock insights',
        icon: '🎯',
        priority: 10,
        confidence: 100,
        generatedAt: Date.now(),
      },
    ];
  }

  // --------------------------------------------------------------------------
  // Superpower Detection (Best Focus Window)
  // --------------------------------------------------------------------------

  private async detectSuperpower(): Promise<Insight | null> {
    const windows = this.analyzeFocusWindows();

    if (windows.length === 0) return null;

    // Find best window (highest completion rate + multiplier)
    const best = windows.reduce((prev, current) =>
      (current.completionRate * current.multiplier) > (prev.completionRate * prev.multiplier)
        ? current
        : prev
    );

    // Only show if significantly better (>20% higher completion)
    if (best.completionRate < 70) return null;

    return {
      id: 'superpower',
      type: InsightType.SUPERPOWER,
      title: `Your Superpower: ${best.label}`,
      description: `You're ${best.multiplier.toFixed(1)}x more productive ${best.description}. Your completion rate during this time is ${best.completionRate.toFixed(0)}%.`,
      action: 'Block this time for deep work every week',
      icon: '🔥',
      priority: 10,
      confidence: Math.min(95, 50 + best.sessionsCount * 5),
      generatedAt: Date.now(),
      data: best,
    };
  }

  // --------------------------------------------------------------------------
  // Kryptonite Detection (Worst Focus Window)
  // --------------------------------------------------------------------------

  private async detectKryptonite(): Promise<Insight | null> {
    const windows = this.analyzeFocusWindows();

    if (windows.length === 0) return null;

    // Find worst window
    const worst = windows.reduce((prev, current) =>
      current.completionRate < prev.completionRate ? current : prev
    );

    // Only show if significantly worse (<50% completion)
    if (worst.completionRate > 50 || worst.sessionsCount < 3) return null;

    return {
      id: 'kryptonite',
      type: InsightType.WARNING,
      title: `Your Kryptonite: ${worst.label}`,
      description: `Your completion rate drops to ${worst.completionRate.toFixed(0)}% ${worst.description}. You've only completed ${worst.sessionsCount} sessions during this time.`,
      action: 'Schedule meetings or light work during this time',
      icon: '⚠️',
      priority: 8,
      confidence: Math.min(90, 40 + worst.sessionsCount * 5),
      generatedAt: Date.now(),
      data: worst,
    };
  }

  // --------------------------------------------------------------------------
  // Focus Window Analysis
  // --------------------------------------------------------------------------

  private analyzeFocusWindows(): FocusWindow[] {
    if (this.sessions.length < 5) return [];

    const windows: Map<string, { completed: number; total: number; label: string }> = new Map();

    // Analyze by hour of day
    for (const session of this.sessions) {
      const date = new Date(session.date);
      const hour = date.getHours();

      const key = `hour_${hour}`;
      const existing = windows.get(key) || { completed: 0, total: 0, label: this.formatHourLabel(hour) };

      existing.total++;
      if (session.completed) existing.completed++;

      windows.set(key, existing);
    }

    // Convert to FocusWindow objects
    const results: FocusWindow[] = [];

    for (const [key, data] of windows.entries()) {
      if (data.total < 2) continue; // Need at least 2 sessions

      const hour = parseInt(key.split('_')[1]);
      const completionRate = (data.completed / data.total) * 100;

      // Calculate multiplier based on completion rate vs average
      const avgCompletion = this.calculateAverageCompletion();
      const multiplier = avgCompletion > 0 ? completionRate / avgCompletion : 1;

      results.push({
        hourStart: hour,
        hourEnd: hour + 1,
        label: this.getTimeOfDayLabel(hour),
        multiplier,
        description: data.label,
        completionRate,
        sessionsCount: data.total,
      });
    }

    return results;
  }

  private formatHourLabel(hour: number): string {
    if (hour < 12) return `${hour}:00 AM`;
    if (hour === 12) return '12:00 PM';
    return `${hour - 12}:00 PM`;
  }

  private getTimeOfDayLabel(hour: number): string {
    if (hour >= 5 && hour < 12) return 'Morning';
    if (hour >= 12 && hour < 17) return 'Afternoon';
    if (hour >= 17 && hour < 21) return 'Evening';
    return 'Night';
  }

  private calculateAverageCompletion(): number {
    if (this.sessions.length === 0) return 0;

    const completed = this.sessions.filter(s => s.completed).length;
    return (completed / this.sessions.length) * 100;
  }

  // --------------------------------------------------------------------------
  // Improvement Detection
  // --------------------------------------------------------------------------

  private async detectImprovement(): Promise<Insight | null> {
    const recent = this.sessions.slice(0, 14); // Last 14 sessions
    const older = this.sessions.slice(14, 28); // Previous 14 sessions

    if (older.length < 7) return null; // Not enough history

    const improvement = this.calculateImprovementMetric(older, recent);

    if (!improvement.positive || improvement.change < 10) return null; // Not significant

    return {
      id: 'improvement',
      type: InsightType.IMPROVEMENT,
      title: "You're improving! 📈",
      description: improvement.message,
      action: improvement.encouragement,
      icon: '📈',
      priority: 9,
      confidence: 85,
      generatedAt: Date.now(),
      data: improvement,
    };
  }

  private calculateImprovementMetric(older: Session[], recent: Session[]): ImprovementMetric {
    // Calculate average session length
    const olderAvg = older.reduce((sum, s) => sum + s.duration, 0) / older.length;
    const recentAvg = recent.reduce((sum, s) => sum + s.duration, 0) / recent.length;

    const change = ((recentAvg - olderAvg) / olderAvg) * 100;

    if (change > 10) {
      return {
        metric: 'session_length',
        previous: olderAvg,
        current: recentAvg,
        change,
        positive: true,
        message: `Your average session length increased from ${Math.round(olderAvg)} → ${Math.round(recentAvg)} minutes.`,
        encouragement: 'You\'re building deeper focus. Keep going!',
      };
    }

    // Check completion rate
    const olderCompletion = (older.filter(s => s.completed).length / older.length) * 100;
    const recentCompletion = (recent.filter(s => s.completed).length / recent.length) * 100;
    const completionChange = recentCompletion - olderCompletion;

    if (completionChange > 10) {
      return {
        metric: 'completion_rate',
        previous: olderCompletion,
        current: recentCompletion,
        change: completionChange,
        positive: true,
        message: `Your completion rate improved from ${olderCompletion.toFixed(0)}% → ${recentCompletion.toFixed(0)}%.`,
        encouragement: 'You\'re getting better at finishing what you start!',
      };
    }

    // No significant improvement
    return {
      metric: 'none',
      previous: 0,
      current: 0,
      change: 0,
      positive: false,
      message: '',
      encouragement: '',
    };
  }

  // --------------------------------------------------------------------------
  // Milestone Detection
  // --------------------------------------------------------------------------

  private async getNextMilestone(): Promise<Insight | null> {
    const totalMinutes = this.sessions.reduce((sum, s) => sum + s.duration, 0);
    const totalHours = totalMinutes / 60;

    let milestone: Milestone;

    if (totalHours < 10) {
      milestone = {
        id: 'first_10_hours',
        label: '10 hours',
        current: totalHours,
        target: 10,
        remaining: 10 - totalHours,
        achievement: 'join the Flow Beginners club',
      };
    } else if (totalHours < 50) {
      milestone = {
        id: 'intermediate_50_hours',
        label: '50 hours',
        current: totalHours,
        target: 50,
        remaining: 50 - totalHours,
        achievement: 'join the Flow Practitioners (top 20% of users)',
        rank: 'top 20%',
      };
    } else if (totalHours < 100) {
      milestone = {
        id: 'flow_masters_100_hours',
        label: '100 hours',
        current: totalHours,
        target: 100,
        remaining: 100 - totalHours,
        achievement: 'join the Flow Masters club (top 5% of users)',
        rank: 'top 5%',
      };
    } else {
      milestone = {
        id: 'centurion_1000_hours',
        label: '1,000 hours',
        current: totalHours,
        target: 1000,
        remaining: 1000 - totalHours,
        achievement: 'achieve Centurion status (top 1%)',
        rank: 'top 1%',
      };
    }

    const percentComplete = (milestone.current / milestone.target) * 100;

    return {
      id: 'milestone',
      type: InsightType.MILESTONE,
      title: `Next milestone: ${milestone.label}`,
      description: `You're at ${milestone.current.toFixed(1)} hours. ${milestone.remaining.toFixed(1)} more hours to ${milestone.achievement}.`,
      action: `Keep going! You're ${percentComplete.toFixed(0)}% there.`,
      icon: '🎯',
      priority: 7,
      confidence: 100,
      generatedAt: Date.now(),
      data: milestone,
    };
  }

  // --------------------------------------------------------------------------
  // Pattern Detection
  // --------------------------------------------------------------------------

  private async detectPatterns(): Promise<Insight[]> {
    const insights: Insight[] = [];

    // Check for consistency
    const consistencyInsight = this.detectConsistencyPattern();
    if (consistencyInsight) insights.push(consistencyInsight);

    // Check for mode preferences
    const modeInsight = this.detectModePreference();
    if (modeInsight) insights.push(modeInsight);

    return insights;
  }

  private detectConsistencyPattern(): Insight | null {
    // Check last 7 days
    const last7Days = this.getSessionsInLastNDays(7);
    const daysWithSessions = new Set(
      last7Days.map(s => new Date(s.date).toDateString())
    ).size;

    if (daysWithSessions >= 5) {
      return {
        id: 'consistency_pattern',
        type: InsightType.PATTERN,
        title: 'Consistency Champion 🏆',
        description: `You focused on ${daysWithSessions} out of the last 7 days. Amazing consistency!`,
        action: 'Keep this momentum going',
        icon: '🔥',
        priority: 6,
        confidence: 100,
        generatedAt: Date.now(),
      };
    }

    return null;
  }

  private detectModePreference(): Insight | null {
    if (this.sessions.length < 10) return null;

    const modeCounts = new Map<string, number>();

    for (const session of this.sessions) {
      modeCounts.set(session.mode, (modeCounts.get(session.mode) || 0) + 1);
    }

    const favorite = Array.from(modeCounts.entries()).reduce((a, b) =>
      b[1] > a[1] ? b : a
    );

    if (favorite[1] < 5) return null; // Need at least 5 sessions

    return {
      id: 'mode_preference',
      type: InsightType.PATTERN,
      title: 'You love the Deep Work mode 💼',
      description: `${favorite[1]} of your sessions used ${favorite[0]} mode. It's your go-to choice!`,
      icon: '💡',
      priority: 5,
      confidence: 80,
      generatedAt: Date.now(),
    };
  }

  // --------------------------------------------------------------------------
  // Recommendations
  // --------------------------------------------------------------------------

  private async generateRecommendations(): Promise<Insight[]> {
    const recommendations: Insight[] = [];

    // Recommend increasing session length
    const avgDuration = this.sessions.reduce((sum, s) => sum + s.duration, 0) / this.sessions.length;

    if (avgDuration < 45 && this.sessions.length > 10) {
      recommendations.push({
        id: 'increase_duration',
        type: InsightType.RECOMMENDATION,
        title: 'Try Longer Sessions',
        description: `Your average session is ${Math.round(avgDuration)} minutes. Research shows 60-90 minute sessions are optimal for deep work.`,
        action: 'Try a 60-minute Deep Work session',
        icon: '💪',
        priority: 4,
        confidence: 75,
        generatedAt: Date.now(),
      });
    }

    // Recommend daily goal
    const last7Days = this.getSessionsInLastNDays(7);
    if (last7Days.length < 7 && last7Days.length > 0) {
      recommendations.push({
        id: 'daily_goal',
        type: InsightType.RECOMMENDATION,
        title: 'Set a Daily Goal',
        description: 'You focused on some days but not all. Setting a daily goal can help build consistency.',
        action: 'Try focusing for at least 25 minutes every day',
        icon: '🎯',
        priority: 6,
        confidence: 80,
        generatedAt: Date.now(),
      });
    }

    return recommendations;
  }

  // --------------------------------------------------------------------------
  // Utilities
  // --------------------------------------------------------------------------

  private getSessionsInLastNDays(days: number): Session[] {
    const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000);
    return this.sessions.filter(s => s.date >= cutoff);
  }

  getCachedInsights(): Insight[] {
    return this.cachedInsights;
  }

  shouldRefreshInsights(): boolean {
    const hoursSinceLastAnalysis = (Date.now() - this.lastAnalysis) / (60 * 60 * 1000);
    return hoursSinceLastAnalysis > 24; // Refresh once per day
  }

  // --------------------------------------------------------------------------
  // Dashboard Data
  // --------------------------------------------------------------------------

  async getInsightsDashboard(): Promise<{
    insights: Insight[];
    superpower?: FocusWindow;
    kryptonite?: FocusWindow;
    nextMilestone?: Milestone;
  }> {
    const insights = await this.generatePersonalizedInsights();

    const superpower = insights.find(i => i.type === InsightType.SUPERPOWER);
    const kryptonite = insights.find(i => i.type === InsightType.WARNING);
    const milestone = insights.find(i => i.type === InsightType.MILESTONE);

    return {
      insights,
      superpower: superpower?.data,
      kryptonite: kryptonite?.data,
      nextMilestone: milestone?.data,
    };
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const intelligentInsights = new IntelligentInsightsService();
