/**
 * JournalAIService — AI-generated insights from journal entries.
 *
 * Weekly summaries, pattern detection, encouragement.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface JournalInsight {
  id: string;
  type: 'weekly_summary' | 'pattern' | 'encouragement' | 'tip';
  title: string;
  content: string;
  emoji: string;
  generatedAt: number;
}

const INSIGHTS_KEY = 'journal_ai_reflections';

export class JournalAIService {
  /**
   * Generate insights from recent journal entries and session data.
   */
  static async generateInsights(
    recentMoods: string[],
    sessionsThisWeek: number,
    avgDuration: number,
    streakDays: number,
  ): Promise<JournalInsight[]> {
    const insights: JournalInsight[] = [];

    // Mood pattern detection
    if (recentMoods.length >= 3) {
      const positiveCount = recentMoods.filter(m => ['energized', 'focused', 'calm', 'accomplished'].includes(m)).length;
      const posRate = positiveCount / recentMoods.length;

      if (posRate >= 0.7) {
        insights.push({
          id: `insight_${Date.now()}_mood`,
          type: 'pattern',
          title: 'Positive Momentum',
          content: `${Math.round(posRate * 100)}% of your recent sessions ended with positive energy. Your focus practice is clearly working.`,
          emoji: '📈',
          generatedAt: Date.now(),
        });
      } else if (posRate <= 0.3) {
        insights.push({
          id: `insight_${Date.now()}_mood`,
          type: 'tip',
          title: 'Energy Check',
          content: 'Your post-session energy has been lower than usual. Consider shorter sessions or a different time of day.',
          emoji: '💡',
          generatedAt: Date.now(),
        });
      }
    }

    // Session frequency insight
    if (sessionsThisWeek >= 7) {
      insights.push({
        id: `insight_${Date.now()}_freq`,
        type: 'encouragement',
        title: 'Consistency Champion',
        content: `${sessionsThisWeek} sessions this week! You're averaging more than one per day.`,
        emoji: '🏆',
        generatedAt: Date.now(),
      });
    }

    // Duration insight
    if (avgDuration >= 40) {
      insights.push({
        id: `insight_${Date.now()}_dur`,
        type: 'pattern',
        title: 'Deep Focus Builder',
        content: `Your average session is ${avgDuration} minutes — well above the 25-minute norm. You're building serious deep work capacity.`,
        emoji: '🧠',
        generatedAt: Date.now(),
      });
    }

    // Streak insight
    if (streakDays >= 7) {
      insights.push({
        id: `insight_${Date.now()}_streak`,
        type: 'encouragement',
        title: 'Streak Power',
        content: `${streakDays} days of consistent focus. Research shows habits solidify around day 21. Keep going!`,
        emoji: '🔥',
        generatedAt: Date.now(),
      });
    }

    // Weekly summary
    insights.push({
      id: `insight_${Date.now()}_summary`,
      type: 'weekly_summary',
      title: 'Weekly Reflection',
      content: `This week: ${sessionsThisWeek} sessions, ~${avgDuration}min avg, ${streakDays}-day streak. ${
        sessionsThisWeek >= 5 ? 'Outstanding consistency!' : 'Room to grow — every session counts.'
      }`,
      emoji: '📊',
      generatedAt: Date.now(),
    });

    // Save insights
    await this.saveInsights(insights);

    return insights;
  }

  static async getRecentInsights(): Promise<JournalInsight[]> {
    try {
      const raw = await AsyncStorage.getItem(INSIGHTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  private static async saveInsights(insights: JournalInsight[]): Promise<void> {
    try {
      const existing = await this.getRecentInsights();
      const all = [...existing, ...insights];
      // Keep last 50
      if (all.length > 50) all.splice(0, all.length - 50);
      await AsyncStorage.setItem(INSIGHTS_KEY, JSON.stringify(all));
    } catch (e) {
      console.warn('[JournalAI] Save failed:', e);
    }
  }
}
