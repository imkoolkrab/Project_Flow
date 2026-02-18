/**
 * Session Reflection Service - Mindful post-session reflection
 *
 * Inspired by Session app's approach to mindful productivity.
 * Encourages users to reflect on what they accomplished and learned.
 *
 * Features:
 * - Post-session reflection prompts
 * - Accomplishment tracking
 * - Distraction analysis
 * - Productivity self-rating
 * - Learning/insight capture
 * - Daily review summaries
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type ProductivityRating = 1 | 2 | 3 | 4 | 5;
export type DistractionLevel = 'none' | 'minimal' | 'moderate' | 'significant' | 'overwhelming';
export type FlowState = 'deep_flow' | 'focused' | 'distracted' | 'struggling';

export interface SessionReflection {
  id: string;
  sessionId: string;
  timestamp: number;
  duration: number; // minutes

  // What was accomplished
  accomplishments: string[];
  mainTask: string;
  taskCompleted: boolean;
  progressPercentage?: number; // 0-100

  // Self-assessment
  productivityRating: ProductivityRating;
  flowState: FlowState;
  distractionLevel: DistractionLevel;

  // Insights
  learnings: string[];
  blockers: string[];
  improvements: string[];

  // Emotional state
  energyAfter: number; // 1-5
  satisfactionLevel: number; // 1-5
  stressLevel: number; // 1-5

  // Tags
  tags: string[];
  category?: string;

  // Quick reflection (if user skips detailed)
  quickNote?: string;
  skippedDetailedReflection: boolean;
}

export interface DailyReview {
  date: string; // YYYY-MM-DD
  totalSessions: number;
  totalFocusMinutes: number;
  averageProductivity: number;
  averageFlowState: FlowState;

  // Aggregated accomplishments
  topAccomplishments: string[];
  tasksCompleted: number;
  tasksInProgress: number;

  // Patterns
  mostProductiveTime: string;
  commonDistractions: string[];
  keyLearnings: string[];

  // Overall assessment
  dayRating: number; // 1-5
  dayHighlight?: string;
  tomorrowPriority?: string;

  // AI-generated insights
  insights: string[];
}

export interface ReflectionPrompt {
  id: string;
  category: 'accomplishment' | 'learning' | 'blocker' | 'improvement' | 'general';
  text: string;
  followUp?: string;
}

// Reflection prompts library
export const REFLECTION_PROMPTS: ReflectionPrompt[] = [
  // Accomplishments
  { id: 'acc_1', category: 'accomplishment', text: 'What did you accomplish in this session?', followUp: 'How does this move you toward your goal?' },
  { id: 'acc_2', category: 'accomplishment', text: 'What\'s one thing you\'re proud of from this session?' },
  { id: 'acc_3', category: 'accomplishment', text: 'Did you complete what you set out to do?', followUp: 'If not, what stopped you?' },
  { id: 'acc_4', category: 'accomplishment', text: 'What progress did you make, even if small?' },

  // Learnings
  { id: 'learn_1', category: 'learning', text: 'What did you learn during this session?' },
  { id: 'learn_2', category: 'learning', text: 'Did anything surprise you while working?' },
  { id: 'learn_3', category: 'learning', text: 'What would you do differently next time?' },
  { id: 'learn_4', category: 'learning', text: 'Did you discover a better way to approach your task?' },

  // Blockers
  { id: 'block_1', category: 'blocker', text: 'What distracted you the most?', followUp: 'How can you prevent this next time?' },
  { id: 'block_2', category: 'blocker', text: 'Did you encounter any obstacles?' },
  { id: 'block_3', category: 'blocker', text: 'What almost derailed your focus?' },
  { id: 'block_4', category: 'blocker', text: 'Were there moments you wanted to quit?' },

  // Improvements
  { id: 'imp_1', category: 'improvement', text: 'How could you make your next session more productive?' },
  { id: 'imp_2', category: 'improvement', text: 'What environment changes would help you focus better?' },
  { id: 'imp_3', category: 'improvement', text: 'Is there a tool or technique that could help?' },

  // General
  { id: 'gen_1', category: 'general', text: 'How do you feel after this session?' },
  { id: 'gen_2', category: 'general', text: 'Rate your focus from 1-5. Why that rating?' },
  { id: 'gen_3', category: 'general', text: 'Were you in a flow state at any point?' },
  { id: 'gen_4', category: 'general', text: 'What will you focus on next?' },
];

// Quick reflection options
export const QUICK_ACCOMPLISHMENT_OPTIONS = [
  'Made great progress',
  'Completed my task',
  'Got started on something new',
  'Solved a problem',
  'Learned something new',
  'Hit a milestone',
  'Just showed up (and that counts!)',
];

export const DISTRACTION_OPTIONS: { level: DistractionLevel; label: string; emoji: string }[] = [
  { level: 'none', label: 'Completely focused', emoji: '🎯' },
  { level: 'minimal', label: 'Minor distractions', emoji: '✨' },
  { level: 'moderate', label: 'Some distractions', emoji: '😐' },
  { level: 'significant', label: 'Frequently distracted', emoji: '😕' },
  { level: 'overwhelming', label: 'Couldn\'t focus', emoji: '😩' },
];

export const FLOW_STATE_OPTIONS: { state: FlowState; label: string; description: string; emoji: string }[] = [
  { state: 'deep_flow', label: 'Deep Flow', description: 'Time flew by, completely absorbed', emoji: '🚀' },
  { state: 'focused', label: 'Focused', description: 'Good concentration, steady work', emoji: '💪' },
  { state: 'distracted', label: 'Distracted', description: 'Mind wandered often', emoji: '🤔' },
  { state: 'struggling', label: 'Struggling', description: 'Hard to get into it', emoji: '😓' },
];

export class SessionReflectionService {
  private static REFLECTIONS_KEY = 'sessionReflections';
  private static DAILY_REVIEWS_KEY = 'dailyReviews';
  private static SETTINGS_KEY = 'reflectionSettings';

  /**
   * Create a new reflection for a completed session
   */
  static async createReflection(
    sessionId: string,
    duration: number,
    reflection: Partial<SessionReflection>
  ): Promise<SessionReflection> {
    const newReflection: SessionReflection = {
      id: `reflection_${Date.now()}`,
      sessionId,
      timestamp: Date.now(),
      duration,
      accomplishments: reflection.accomplishments || [],
      mainTask: reflection.mainTask || '',
      taskCompleted: reflection.taskCompleted || false,
      progressPercentage: reflection.progressPercentage,
      productivityRating: reflection.productivityRating || 3,
      flowState: reflection.flowState || 'focused',
      distractionLevel: reflection.distractionLevel || 'minimal',
      learnings: reflection.learnings || [],
      blockers: reflection.blockers || [],
      improvements: reflection.improvements || [],
      energyAfter: reflection.energyAfter || 3,
      satisfactionLevel: reflection.satisfactionLevel || 3,
      stressLevel: reflection.stressLevel || 2,
      tags: reflection.tags || [],
      category: reflection.category,
      quickNote: reflection.quickNote,
      skippedDetailedReflection: reflection.skippedDetailedReflection || false,
    };

    const reflections = await this.getAllReflections();
    reflections.push(newReflection);
    await AsyncStorage.setItem(this.REFLECTIONS_KEY, JSON.stringify(reflections));

    // Update daily review
    await this.updateDailyReview(newReflection);

    return newReflection;
  }

  /**
   * Create a quick reflection (minimal input)
   */
  static async createQuickReflection(
    sessionId: string,
    duration: number,
    options: {
      quickAccomplishment: string;
      productivityRating: ProductivityRating;
      flowState?: FlowState;
    }
  ): Promise<SessionReflection> {
    return this.createReflection(sessionId, duration, {
      accomplishments: [options.quickAccomplishment],
      mainTask: options.quickAccomplishment,
      productivityRating: options.productivityRating,
      flowState: options.flowState || 'focused',
      skippedDetailedReflection: true,
    });
  }

  /**
   * Get all reflections
   */
  static async getAllReflections(): Promise<SessionReflection[]> {
    try {
      const data = await AsyncStorage.getItem(this.REFLECTIONS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get reflections for a specific date
   */
  static async getReflectionsForDate(date: Date): Promise<SessionReflection[]> {
    const reflections = await this.getAllReflections();
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return reflections.filter(
      (r) => r.timestamp >= startOfDay.getTime() && r.timestamp <= endOfDay.getTime()
    );
  }

  /**
   * Get reflection prompts for a session
   */
  static getPromptsForSession(
    sessionDuration: number,
    category?: string
  ): ReflectionPrompt[] {
    const prompts: ReflectionPrompt[] = [];

    // Always include accomplishment prompt
    prompts.push(REFLECTION_PROMPTS.find((p) => p.id === 'acc_1')!);

    // Add learning prompt for longer sessions
    if (sessionDuration >= 25) {
      prompts.push(REFLECTION_PROMPTS.find((p) => p.id === 'learn_1')!);
    }

    // Add flow state question
    prompts.push(REFLECTION_PROMPTS.find((p) => p.id === 'gen_3')!);

    // Add improvement prompt for sessions with lower productivity
    prompts.push(REFLECTION_PROMPTS.find((p) => p.id === 'imp_1')!);

    return prompts;
  }

  /**
   * Get random prompt from category
   */
  static getRandomPrompt(category: ReflectionPrompt['category']): ReflectionPrompt {
    const categoryPrompts = REFLECTION_PROMPTS.filter((p) => p.category === category);
    return categoryPrompts[Math.floor(Math.random() * categoryPrompts.length)];
  }

  /**
   * Update or create daily review
   */
  private static async updateDailyReview(reflection: SessionReflection): Promise<void> {
    const dateKey = new Date(reflection.timestamp).toISOString().split('T')[0];
    const reviews = await this.getAllDailyReviews();

    let review = reviews.find((r) => r.date === dateKey);

    if (!review) {
      review = {
        date: dateKey,
        totalSessions: 0,
        totalFocusMinutes: 0,
        averageProductivity: 0,
        averageFlowState: 'focused',
        topAccomplishments: [],
        tasksCompleted: 0,
        tasksInProgress: 0,
        mostProductiveTime: '',
        commonDistractions: [],
        keyLearnings: [],
        dayRating: 3,
        insights: [],
      };
      reviews.push(review);
    }

    // Update review stats
    review.totalSessions++;
    review.totalFocusMinutes += reflection.duration;

    // Recalculate averages
    const dayReflections = await this.getReflectionsForDate(new Date(reflection.timestamp));
    review.averageProductivity =
      dayReflections.reduce((sum, r) => sum + r.productivityRating, 0) / dayReflections.length;

    // Count flow states
    const flowStates = dayReflections.map((r) => r.flowState);
    review.averageFlowState = this.getMostCommonFlowState(flowStates);

    // Update accomplishments
    if (reflection.accomplishments.length > 0) {
      review.topAccomplishments = [
        ...new Set([...review.topAccomplishments, ...reflection.accomplishments]),
      ].slice(0, 5);
    }

    // Task tracking
    if (reflection.taskCompleted) {
      review.tasksCompleted++;
    } else if (reflection.mainTask) {
      review.tasksInProgress++;
    }

    // Learning aggregation
    if (reflection.learnings.length > 0) {
      review.keyLearnings = [
        ...new Set([...review.keyLearnings, ...reflection.learnings]),
      ].slice(0, 3);
    }

    // Generate insights
    review.insights = this.generateDailyInsights(review, dayReflections);

    await AsyncStorage.setItem(this.DAILY_REVIEWS_KEY, JSON.stringify(reviews));
  }

  /**
   * Get all daily reviews
   */
  static async getAllDailyReviews(): Promise<DailyReview[]> {
    try {
      const data = await AsyncStorage.getItem(this.DAILY_REVIEWS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get daily review for a specific date
   */
  static async getDailyReview(date: Date): Promise<DailyReview | null> {
    const dateKey = date.toISOString().split('T')[0];
    const reviews = await this.getAllDailyReviews();
    return reviews.find((r) => r.date === dateKey) || null;
  }

  /**
   * Complete daily review with user input
   */
  static async completeDailyReview(
    date: Date,
    input: {
      dayRating: number;
      dayHighlight?: string;
      tomorrowPriority?: string;
    }
  ): Promise<DailyReview | null> {
    const dateKey = date.toISOString().split('T')[0];
    const reviews = await this.getAllDailyReviews();
    const index = reviews.findIndex((r) => r.date === dateKey);

    if (index === -1) return null;

    reviews[index] = {
      ...reviews[index],
      ...input,
    };

    await AsyncStorage.setItem(this.DAILY_REVIEWS_KEY, JSON.stringify(reviews));
    return reviews[index];
  }

  /**
   * Get most common flow state
   */
  private static getMostCommonFlowState(states: FlowState[]): FlowState {
    const counts: Record<FlowState, number> = {
      deep_flow: 0,
      focused: 0,
      distracted: 0,
      struggling: 0,
    };

    states.forEach((state) => counts[state]++);

    return Object.entries(counts).reduce((a, b) => (b[1] > a[1] ? b : a))[0] as FlowState;
  }

  /**
   * Generate daily insights based on reflections
   */
  private static generateDailyInsights(
    review: DailyReview,
    reflections: SessionReflection[]
  ): string[] {
    const insights: string[] = [];

    // Productivity insight
    if (review.averageProductivity >= 4) {
      insights.push('🎯 Highly productive day! Your focus strategies are working well.');
    } else if (review.averageProductivity <= 2) {
      insights.push('💡 Consider trying shorter sessions tomorrow to build momentum.');
    }

    // Session count insight
    if (review.totalSessions >= 6) {
      insights.push('🏆 You completed many sessions today! Great consistency.');
    }

    // Flow state insight
    if (review.averageFlowState === 'deep_flow') {
      insights.push('🚀 You achieved deep flow states! Note what conditions helped.');
    } else if (review.averageFlowState === 'struggling') {
      insights.push('🌱 Struggling days happen. Tomorrow is a fresh start.');
    }

    // Task completion insight
    const completionRate = review.tasksCompleted / review.totalSessions;
    if (completionRate >= 0.8) {
      insights.push('✅ Excellent task completion rate! You\'re finishing what you start.');
    }

    // Time insight
    if (review.totalFocusMinutes >= 180) {
      insights.push(`⏱️ ${review.totalFocusMinutes} minutes of focused work - impressive!`);
    }

    return insights.slice(0, 3);
  }

  /**
   * Get reflection streak (consecutive days with reflections)
   */
  static async getReflectionStreak(): Promise<number> {
    const reviews = await this.getAllDailyReviews();
    if (reviews.length === 0) return 0;

    reviews.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < reviews.length; i++) {
      const reviewDate = new Date(reviews[i].date);
      const expectedDate = new Date(today);
      expectedDate.setDate(expectedDate.getDate() - i);

      if (reviewDate.getTime() === expectedDate.getTime()) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  }

  /**
   * Get productivity trends over time
   */
  static async getProductivityTrends(
    days: number = 7
  ): Promise<{ date: string; productivity: number; sessions: number }[]> {
    const reviews = await this.getAllDailyReviews();
    const today = new Date();

    const trends: { date: string; productivity: number; sessions: number }[] = [];

    for (let i = 0; i < days; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split('T')[0];

      const review = reviews.find((r) => r.date === dateKey);

      trends.unshift({
        date: dateKey,
        productivity: review?.averageProductivity || 0,
        sessions: review?.totalSessions || 0,
      });
    }

    return trends;
  }
}
