/**
 * AI Service - OpenAI-powered insights and smart scheduling
 *
 * Features:
 * - GPT-powered reflection prompts
 * - Smart scheduling recommendations
 * - Personalized productivity insights
 * - Natural language session notes
 * - AI coaching messages
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AIInsight {
  id: string;
  type: 'productivity' | 'pattern' | 'suggestion' | 'motivation' | 'warning';
  title: string;
  message: string;
  confidence: number;
  actionable: boolean;
  action?: {
    label: string;
    deepLink: string;
  };
  createdAt: Date;
  expiresAt?: Date;
}

export interface SmartSchedule {
  suggestedSessions: ScheduledSession[];
  reasoning: string;
  confidence: number;
  factors: ScheduleFactor[];
}

export interface ScheduledSession {
  startTime: Date;
  duration: number; // minutes
  type: 'focus' | 'break';
  priority: 'high' | 'medium' | 'low';
  reason: string;
}

export interface ScheduleFactor {
  name: string;
  impact: 'positive' | 'negative' | 'neutral';
  weight: number;
  description: string;
}

export interface AICoachMessage {
  id: string;
  message: string;
  tone: 'encouraging' | 'challenging' | 'supportive' | 'celebratory';
  context: string;
  timestamp: Date;
}

export interface UserProductivityProfile {
  peakHours: number[];
  averageSessionLength: number;
  preferredBreakLength: number;
  strongDays: string[];
  weakDays: string[];
  focusPatterns: string[];
  distractionTriggers: string[];
  motivationalStyle: 'achievement' | 'growth' | 'competition' | 'community';
}

// AI prompt templates
const PROMPT_TEMPLATES = {
  dailyInsight: `Based on the user's productivity data:
- Today's focus time: {todayMinutes} minutes
- Weekly average: {weeklyAverage} minutes
- Current streak: {streak} days
- Session completion rate: {completionRate}%
- Best performing day: {bestDay}
- Typical peak hours: {peakHours}

Generate a personalized, actionable insight that:
1. Acknowledges their progress or effort
2. Identifies one specific opportunity for improvement
3. Provides a concrete action they can take today
4. Is encouraging but not overly effusive

Keep it under 100 words and conversational.`,

  sessionReflection: `The user just completed a {duration} minute focus session on {date}.
Their notes: "{notes}"
Session quality rating: {quality}/5
Interruptions: {interruptions}

Generate a thoughtful reflection prompt that:
1. Acknowledges their accomplishment
2. Asks about what they learned or achieved
3. Helps them identify what worked well
4. Is specific to their experience

Keep it under 50 words.`,

  smartSchedule: `Create an optimal focus schedule for the user based on:
- Preferred wake time: {wakeTime}
- Preferred sleep time: {sleepTime}
- Peak performance hours: {peakHours}
- Meeting blocks: {meetingBlocks}
- Historical success times: {successTimes}
- Energy pattern: {energyPattern}
- Daily goal: {dailyGoal} minutes

Suggest 3-5 optimal focus sessions for tomorrow.`,

  motivationalMessage: `Generate a {tone} motivational message for a user who:
- Has a {streak} day streak
- Completed {todayMinutes} minutes today
- Is at {goalProgress}% of their daily goal
- Last session was {lastSessionAgo}

The message should be:
1. Personalized to their situation
2. Actionable or inspiring
3. Under 30 words
4. Natural and human-sounding`,
};

export class AIService {
  private static INSIGHTS_KEY = 'aiInsights';
  private static PROFILE_KEY = 'productivityProfile';
  private static MESSAGES_KEY = 'coachMessages';

  // OpenAI API configuration (would be set from environment/config)
  private static apiKey: string | null = null;
  private static baseUrl = 'https://api.openai.com/v1';

  /**
   * Initialize AI service with API key
   */
  static initialize(apiKey: string): void {
    this.apiKey = apiKey;
  }

  /**
   * Generate daily productivity insight
   */
  static async generateDailyInsight(userData: {
    todayMinutes: number;
    weeklyAverage: number;
    streak: number;
    completionRate: number;
    bestDay: string;
    peakHours: number[];
  }): Promise<AIInsight> {
    // For now, use rule-based insights (replace with GPT call in production)
    const insight = this.generateRuleBasedInsight(userData);

    // Save insight
    await this.saveInsight(insight);

    return insight;
  }

  /**
   * Rule-based insight generation (fallback when no API key)
   */
  private static generateRuleBasedInsight(userData: {
    todayMinutes: number;
    weeklyAverage: number;
    streak: number;
    completionRate: number;
    bestDay: string;
    peakHours: number[];
  }): AIInsight {
    const { todayMinutes, weeklyAverage, streak, completionRate, bestDay, peakHours } = userData;

    // Determine insight type based on data
    let insight: AIInsight;
    const now = new Date();

    if (streak >= 7 && completionRate > 80) {
      insight = {
        id: `insight_${Date.now()}`,
        type: 'productivity',
        title: 'You\'re on fire! 🔥',
        message: `Amazing ${streak}-day streak with ${completionRate}% completion rate! Your consistency is building real momentum. Consider increasing your daily goal by 10% to push your limits.`,
        confidence: 0.9,
        actionable: true,
        action: {
          label: 'Increase Goal',
          deepLink: 'flowapp://settings/goal',
        },
        createdAt: now,
      };
    } else if (todayMinutes < weeklyAverage * 0.5) {
      insight = {
        id: `insight_${Date.now()}`,
        type: 'suggestion',
        title: 'Quick win opportunity',
        message: `You're ${Math.round(weeklyAverage - todayMinutes)} minutes behind your average. A quick 15-minute focus session could get you back on track. Your peak hours are coming up!`,
        confidence: 0.8,
        actionable: true,
        action: {
          label: 'Start 15-min Session',
          deepLink: 'flowapp://start?duration=15',
        },
        createdAt: now,
      };
    } else if (completionRate < 60) {
      insight = {
        id: `insight_${Date.now()}`,
        type: 'pattern',
        title: 'Session length insight',
        message: `Your completion rate is ${completionRate}%. Try shorter 20-minute sessions - research shows shorter, focused bursts can be more effective than long sessions with interruptions.`,
        confidence: 0.75,
        actionable: true,
        action: {
          label: 'Try 20-min Session',
          deepLink: 'flowapp://start?duration=20',
        },
        createdAt: now,
      };
    } else {
      const currentHour = now.getHours();
      const isInPeakHour = peakHours.includes(currentHour);

      if (isInPeakHour) {
        insight = {
          id: `insight_${Date.now()}`,
          type: 'suggestion',
          title: 'Peak hour alert! ⚡',
          message: `Right now is one of your peak focus hours based on your history. This is the perfect time to tackle your most challenging work.`,
          confidence: 0.85,
          actionable: true,
          action: {
            label: 'Start Focus Session',
            deepLink: 'flowapp://start',
          },
          createdAt: now,
        };
      } else {
        insight = {
          id: `insight_${Date.now()}`,
          type: 'motivation',
          title: 'Great progress today!',
          message: `You've logged ${todayMinutes} minutes of focus today. ${bestDay} is typically your strongest day - keep building that muscle!`,
          confidence: 0.7,
          actionable: false,
          createdAt: now,
        };
      }
    }

    return insight;
  }

  /**
   * Generate smart schedule for tomorrow
   */
  static async generateSmartSchedule(userData: {
    wakeTime: number; // hour
    sleepTime: number;
    peakHours: number[];
    meetingBlocks: { start: number; end: number }[];
    dailyGoal: number;
    historicalSuccessTimes: number[];
  }): Promise<SmartSchedule> {
    const { wakeTime, sleepTime, peakHours, meetingBlocks, dailyGoal, historicalSuccessTimes } = userData;

    // Find available time slots
    const availableSlots = this.findAvailableSlots(wakeTime, sleepTime, meetingBlocks);

    // Score slots based on peak hours and history
    const scoredSlots = availableSlots.map(slot => ({
      ...slot,
      score: this.scoreTimeSlot(slot.hour, peakHours, historicalSuccessTimes),
    }));

    // Sort by score and select top slots
    scoredSlots.sort((a, b) => b.score - a.score);

    // Generate sessions to meet daily goal
    const sessions: ScheduledSession[] = [];
    let remainingMinutes = dailyGoal;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    for (const slot of scoredSlots) {
      if (remainingMinutes <= 0) break;

      const sessionDuration = Math.min(45, remainingMinutes); // Max 45 min sessions
      const startTime = new Date(tomorrow);
      startTime.setHours(slot.hour, 0, 0, 0);

      sessions.push({
        startTime,
        duration: sessionDuration,
        type: 'focus',
        priority: slot.score > 0.8 ? 'high' : slot.score > 0.5 ? 'medium' : 'low',
        reason: this.getSessionReason(slot.hour, peakHours, historicalSuccessTimes),
      });

      remainingMinutes -= sessionDuration;

      // Add break after focus session
      if (remainingMinutes > 0) {
        const breakTime = new Date(startTime);
        breakTime.setMinutes(breakTime.getMinutes() + sessionDuration);

        sessions.push({
          startTime: breakTime,
          duration: 10,
          type: 'break',
          priority: 'medium',
          reason: 'Recovery break to maintain focus quality',
        });
      }
    }

    // Generate factors
    const factors: ScheduleFactor[] = [
      {
        name: 'Peak Hours',
        impact: sessions.some(s => peakHours.includes(s.startTime.getHours())) ? 'positive' : 'neutral',
        weight: 0.4,
        description: `Sessions scheduled during your peak performance hours (${peakHours.join(', ')}:00)`,
      },
      {
        name: 'Meeting Avoidance',
        impact: 'positive',
        weight: 0.3,
        description: 'All sessions avoid your blocked meeting times',
      },
      {
        name: 'Historical Success',
        impact: 'positive',
        weight: 0.3,
        description: 'Schedule optimized based on your past successful sessions',
      },
    ];

    return {
      suggestedSessions: sessions,
      reasoning: `I've scheduled ${sessions.filter(s => s.type === 'focus').length} focus sessions totaling ${dailyGoal} minutes, prioritizing your peak hours and avoiding meetings.`,
      confidence: 0.85,
      factors,
    };
  }

  /**
   * Generate AI coaching message
   */
  static async generateCoachMessage(context: {
    streak: number;
    todayMinutes: number;
    goalProgress: number;
    lastSessionAgo: string;
    tone: AICoachMessage['tone'];
  }): Promise<AICoachMessage> {
    const { streak, todayMinutes, goalProgress, lastSessionAgo, tone } = context;

    // Rule-based message generation
    let message: string;

    switch (tone) {
      case 'encouraging':
        if (goalProgress < 30) {
          message = `Every focused minute counts. Start with just 10 minutes and build from there. You've got this!`;
        } else if (goalProgress < 70) {
          message = `You're making solid progress! ${Math.round(100 - goalProgress)}% to go. One more session could get you there.`;
        } else {
          message = `Almost at your goal! A quick push will get you across the finish line.`;
        }
        break;

      case 'challenging':
        if (streak > 7) {
          message = `${streak} days is impressive, but can you make it ${streak + 7}? Champions don't stop at good.`;
        } else {
          message = `Ready to push your limits? Try extending your next session by 5 minutes.`;
        }
        break;

      case 'supportive':
        message = `Focus isn't about perfection - it's about showing up. ${todayMinutes} minutes is ${todayMinutes} minutes more than zero.`;
        break;

      case 'celebratory':
        if (goalProgress >= 100) {
          message = `Daily goal crushed! 🎉 You've proven what you're capable of. Tomorrow, we go even further.`;
        } else if (streak > 0) {
          message = `Day ${streak} complete! Your consistency is building something special.`;
        } else {
          message = `Great session! Every win counts. Let's keep this momentum going.`;
        }
        break;

      default:
        message = `Ready when you are. Your next focus session awaits.`;
    }

    const coachMessage: AICoachMessage = {
      id: `coach_${Date.now()}`,
      message,
      tone,
      context: `streak:${streak}, progress:${goalProgress}%`,
      timestamp: new Date(),
    };

    // Save message
    await this.saveCoachMessage(coachMessage);

    return coachMessage;
  }

  /**
   * Generate reflection prompt after session
   */
  static generateReflectionPrompt(sessionData: {
    duration: number;
    quality: number;
    interruptions: number;
    completed: boolean;
  }): string {
    const { duration, quality, interruptions, completed } = sessionData;

    if (!completed) {
      return 'No worries about ending early. What came up, and how might you prepare for it next time?';
    }

    if (quality >= 4 && interruptions === 0) {
      return 'Excellent session! What made this one flow so well? Capture this for future reference.';
    }

    if (interruptions > 2) {
      return 'A few interruptions today. What patterns do you notice? How might you protect your focus time better?';
    }

    if (duration >= 45) {
      return `${duration} minutes of deep work! What did you accomplish, and what's the one thing you're most proud of?`;
    }

    return 'Nice work staying focused. What did you learn or accomplish during this session?';
  }

  /**
   * Get personalized tip based on user behavior
   */
  static async getPersonalizedTip(profile: UserProductivityProfile): Promise<string> {
    const tips: Record<string, string[]> = {
      morning: [
        'Your data shows mornings are your superpower. Protect this time fiercely!',
        'Morning focus sessions have your highest completion rate. Start strong!',
      ],
      afternoon: [
        'Post-lunch can be challenging. Try a short walk before your afternoon sessions.',
        'Your afternoon sessions work best after a quick break. Plan accordingly!',
      ],
      evening: [
        'Evening focus works for you! Just ensure it doesn\'t cut into sleep.',
        'Your night owl patterns are unique. Embrace them while maintaining sleep hygiene.',
      ],
      short_sessions: [
        'Short, focused bursts seem to work well for you. Quality over quantity!',
        'Your data suggests 25-minute sessions have the best completion rate.',
      ],
      long_sessions: [
        'You thrive in longer sessions. Make sure to schedule proper breaks!',
        'Deep work is your strength. Block out distraction-free time.',
      ],
    };

    // Determine which tip category applies
    let category = 'morning';
    if (profile.peakHours.some(h => h >= 14 && h < 18)) category = 'afternoon';
    if (profile.peakHours.some(h => h >= 18)) category = 'evening';
    if (profile.averageSessionLength < 30) category = 'short_sessions';
    if (profile.averageSessionLength > 45) category = 'long_sessions';

    const categoryTips = tips[category] || tips.morning;
    return categoryTips[Math.floor(Math.random() * categoryTips.length)];
  }

  // Helper methods

  private static findAvailableSlots(
    wakeTime: number,
    sleepTime: number,
    meetingBlocks: { start: number; end: number }[]
  ): { hour: number; available: boolean }[] {
    const slots: { hour: number; available: boolean }[] = [];

    for (let hour = wakeTime; hour < sleepTime; hour++) {
      const isBlocked = meetingBlocks.some(
        block => hour >= block.start && hour < block.end
      );
      slots.push({ hour, available: !isBlocked });
    }

    return slots.filter(s => s.available);
  }

  private static scoreTimeSlot(
    hour: number,
    peakHours: number[],
    historicalSuccessTimes: number[]
  ): number {
    let score = 0.5; // Base score

    // Boost for peak hours
    if (peakHours.includes(hour)) {
      score += 0.3;
    }

    // Boost for historically successful times
    if (historicalSuccessTimes.includes(hour)) {
      score += 0.2;
    }

    // Slight penalty for very early or late hours
    if (hour < 7 || hour > 21) {
      score -= 0.1;
    }

    return Math.max(0, Math.min(1, score));
  }

  private static getSessionReason(
    hour: number,
    peakHours: number[],
    historicalSuccessTimes: number[]
  ): string {
    if (peakHours.includes(hour)) {
      return 'Peak performance hour based on your patterns';
    }
    if (historicalSuccessTimes.includes(hour)) {
      return 'High success rate at this time historically';
    }
    return 'Good available slot in your schedule';
  }

  private static async saveInsight(insight: AIInsight): Promise<void> {
    const insights = await this.getInsights();
    insights.push(insight);
    const trimmed = insights.slice(-50); // Keep last 50
    await AsyncStorage.setItem(this.INSIGHTS_KEY, JSON.stringify(trimmed));
  }

  private static async saveCoachMessage(message: AICoachMessage): Promise<void> {
    const messages = await this.getCoachMessages();
    messages.push(message);
    const trimmed = messages.slice(-100); // Keep last 100
    await AsyncStorage.setItem(this.MESSAGES_KEY, JSON.stringify(trimmed));
  }

  static async getInsights(): Promise<AIInsight[]> {
    try {
      const data = await AsyncStorage.getItem(this.INSIGHTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static async getCoachMessages(): Promise<AICoachMessage[]> {
    try {
      const data = await AsyncStorage.getItem(this.MESSAGES_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static async getProductivityProfile(): Promise<UserProductivityProfile | null> {
    try {
      const data = await AsyncStorage.getItem(this.PROFILE_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  static async updateProductivityProfile(
    updates: Partial<UserProductivityProfile>
  ): Promise<void> {
    const current = await this.getProductivityProfile();
    const updated = { ...current, ...updates };
    await AsyncStorage.setItem(this.PROFILE_KEY, JSON.stringify(updated));
  }
}
