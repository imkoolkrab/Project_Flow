/**
 * AI Focus Coach Service - GPT-4 Powered Productivity Coach
 *
 * Features:
 * - Conversational AI coach for productivity tips
 * - Session debriefs and analysis
 * - Personalized advice based on patterns
 * - Goal setting and tracking assistance
 * - Motivational support
 * - Learning from user feedback
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type CoachPersonality =
  | 'supportive' // Encouraging, gentle
  | 'direct' // Straightforward, no-nonsense
  | 'analytical' // Data-focused, precise
  | 'motivational' // High-energy, enthusiastic
  | 'zen'; // Calm, mindful

export type ConversationType =
  | 'check_in' // Daily/weekly check-in
  | 'session_debrief' // After focus session
  | 'goal_setting' // Setting or reviewing goals
  | 'troubleshooting' // Addressing focus issues
  | 'motivation' // Seeking encouragement
  | 'planning' // Planning focus schedule
  | 'free_chat'; // Open conversation

export interface CoachMessage {
  id: string;
  role: 'user' | 'coach' | 'system';
  content: string;
  timestamp: number;
  conversationType?: ConversationType;
  metadata?: {
    sentiment?: 'positive' | 'neutral' | 'negative';
    actionItems?: string[];
    insights?: string[];
    suggestedFollowUp?: string;
  };
}

export interface CoachConversation {
  id: string;
  type: ConversationType;
  messages: CoachMessage[];
  startedAt: number;
  lastMessageAt: number;
  resolved: boolean;
  summary?: string;
  actionItems?: string[];
  userRating?: number;
}

export interface CoachSettings {
  personality: CoachPersonality;
  name: string;
  enableDailyCheckIns: boolean;
  checkInTime: string; // HH:MM
  enableSessionDebriefs: boolean;
  enableProactiveAdvice: boolean;
  adviceFrequency: 'low' | 'medium' | 'high';
  focusAreas: FocusArea[];
  communicationStyle: CommunicationStyle;
}

export type FocusArea =
  | 'productivity'
  | 'work_life_balance'
  | 'habit_building'
  | 'stress_management'
  | 'goal_achievement'
  | 'time_management'
  | 'deep_work'
  | 'creativity';

export interface CommunicationStyle {
  useEmojis: boolean;
  messageLength: 'concise' | 'detailed' | 'balanced';
  formalityLevel: 'casual' | 'professional' | 'balanced';
  includeDataInsights: boolean;
  includeActionItems: boolean;
}

export interface UserContext {
  // Current state
  currentStreak: number;
  todayMinutes: number;
  todayGoal: number;
  currentMood?: string;
  lastSessionScore?: number;

  // Patterns
  averageDailyMinutes: number;
  bestTimeOfDay: string;
  strugglingAreas: string[];
  recentAchievements: string[];

  // Goals
  weeklyGoal: number;
  monthlyGoal: number;
  customGoals: string[];
}

export interface SessionDebriefInput {
  duration: number;
  completed: boolean;
  focusScore: number;
  distractions: number;
  mood: string;
  notes?: string;
  projectName?: string;
}

export interface CoachInsight {
  id: string;
  type: 'pattern' | 'suggestion' | 'warning' | 'celebration';
  title: string;
  content: string;
  priority: 'high' | 'medium' | 'low';
  actionable: boolean;
  action?: {
    label: string;
    deepLink: string;
  };
  createdAt: number;
  dismissed: boolean;
}

// Coach personalities configuration
const COACH_PERSONALITIES: Record<CoachPersonality, {
  name: string;
  greeting: string;
  style: string;
  emoji: string;
}> = {
  supportive: {
    name: 'Emma',
    greeting: "Hi there! I'm here to help you on your focus journey. How are you feeling today?",
    style: 'warm, encouraging, patient, celebrates small wins',
    emoji: '💚',
  },
  direct: {
    name: 'Max',
    greeting: "Let's get to work. What do you want to accomplish today?",
    style: 'straightforward, efficient, action-oriented, no fluff',
    emoji: '⚡',
  },
  analytical: {
    name: 'Dr. Alex',
    greeting: "Based on your recent data, I have some insights to share. Ready to optimize?",
    style: 'data-driven, precise, evidence-based, systematic',
    emoji: '📊',
  },
  motivational: {
    name: 'Coach Jordan',
    greeting: "CHAMPION! Ready to crush it today? Let's make it happen!",
    style: 'high-energy, enthusiastic, inspiring, challenging',
    emoji: '🔥',
  },
  zen: {
    name: 'Sage',
    greeting: "Take a breath. Let's find your center and approach today mindfully.",
    style: 'calm, mindful, philosophical, balanced',
    emoji: '🧘',
  },
};

// Prompt templates for different conversation types
const PROMPT_TEMPLATES: Record<ConversationType, string> = {
  check_in: `You are a focus coach doing a daily check-in. Ask about:
- How they're feeling
- Their main priority for today
- Any challenges they anticipate
Provide 1-2 specific, actionable suggestions based on their response.`,

  session_debrief: `You are reviewing a focus session with the user. Based on the session data:
- Acknowledge their effort appropriately
- Highlight one positive aspect
- Suggest one specific improvement for next time
- If they struggled, be empathetic and offer practical solutions`,

  goal_setting: `Help the user set SMART focus goals:
- Ask clarifying questions about their objectives
- Break down large goals into actionable steps
- Suggest reasonable timeframes based on their patterns
- Create accountability checkpoints`,

  troubleshooting: `The user is struggling with focus. Your approach:
- Ask diagnostic questions to understand the root cause
- Provide specific, tested strategies
- Offer to adjust their settings/schedule if relevant
- Be empathetic but solution-focused`,

  motivation: `The user needs encouragement. Your approach:
- Acknowledge their feelings
- Remind them of past achievements
- Provide perspective on their progress
- Share a brief, relevant motivational insight
- Suggest one small action they can take right now`,

  planning: `Help the user plan their focus schedule:
- Review their available time blocks
- Prioritize tasks by importance/urgency
- Account for energy levels throughout the day
- Build in breaks and buffer time
- Create a realistic, achievable plan`,

  free_chat: `Have a natural conversation about productivity and focus.
- Be helpful and responsive to their topic
- Share relevant insights when appropriate
- Gently guide toward actionable outcomes
- Remember context from earlier in the conversation`,
};

export class AIFocusCoachService {
  private static SETTINGS_KEY = 'coachSettings';
  private static CONVERSATIONS_KEY = 'coachConversations';
  private static INSIGHTS_KEY = 'coachInsights';
  private static CONTEXT_KEY = 'userContext';

  /**
   * Get coach settings
   */
  static async getSettings(): Promise<CoachSettings> {
    try {
      const data = await AsyncStorage.getItem(this.SETTINGS_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    return {
      personality: 'supportive',
      name: COACH_PERSONALITIES.supportive.name,
      enableDailyCheckIns: true,
      checkInTime: '09:00',
      enableSessionDebriefs: true,
      enableProactiveAdvice: true,
      adviceFrequency: 'medium',
      focusAreas: ['productivity', 'habit_building'],
      communicationStyle: {
        useEmojis: true,
        messageLength: 'balanced',
        formalityLevel: 'casual',
        includeDataInsights: true,
        includeActionItems: true,
      },
    };
  }

  /**
   * Update coach settings
   */
  static async updateSettings(
    updates: Partial<CoachSettings>
  ): Promise<CoachSettings> {
    const current = await this.getSettings();
    const updated = { ...current, ...updates };

    // Update name if personality changed
    if (updates.personality && updates.personality !== current.personality) {
      updated.name = COACH_PERSONALITIES[updates.personality].name;
    }

    await AsyncStorage.setItem(this.SETTINGS_KEY, JSON.stringify(updated));
    return updated;
  }

  /**
   * Start new conversation
   */
  static async startConversation(
    type: ConversationType,
    initialContext?: Partial<UserContext>
  ): Promise<CoachConversation> {
    const settings = await this.getSettings();
    const context = await this.getUserContext();
    const mergedContext = { ...context, ...initialContext };

    const personality = COACH_PERSONALITIES[settings.personality];

    // Generate initial coach message
    const greeting = await this.generateCoachResponse(
      type,
      [],
      mergedContext,
      settings
    );

    const conversation: CoachConversation = {
      id: `conv_${Date.now()}`,
      type,
      messages: [
        {
          id: `msg_${Date.now()}`,
          role: 'coach',
          content: greeting,
          timestamp: Date.now(),
          conversationType: type,
        },
      ],
      startedAt: Date.now(),
      lastMessageAt: Date.now(),
      resolved: false,
    };

    await this.saveConversation(conversation);
    return conversation;
  }

  /**
   * Send message in conversation
   */
  static async sendMessage(
    conversationId: string,
    userMessage: string
  ): Promise<CoachMessage> {
    const conversation = await this.getConversation(conversationId);
    if (!conversation) throw new Error('Conversation not found');

    const settings = await this.getSettings();
    const context = await this.getUserContext();

    // Add user message
    const userMsg: CoachMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: userMessage,
      timestamp: Date.now(),
    };
    conversation.messages.push(userMsg);

    // Generate coach response
    const responseContent = await this.generateCoachResponse(
      conversation.type,
      conversation.messages,
      context,
      settings
    );

    const coachMsg: CoachMessage = {
      id: `msg_${Date.now() + 1}`,
      role: 'coach',
      content: responseContent,
      timestamp: Date.now(),
      metadata: this.extractMetadata(responseContent),
    };
    conversation.messages.push(coachMsg);
    conversation.lastMessageAt = Date.now();

    await this.saveConversation(conversation);
    return coachMsg;
  }

  /**
   * Generate session debrief
   */
  static async generateSessionDebrief(
    session: SessionDebriefInput
  ): Promise<CoachConversation> {
    const settings = await this.getSettings();
    const context = await this.getUserContext();

    // Update context with session data
    context.lastSessionScore = session.focusScore;

    const conversation = await this.startConversation('session_debrief', context);

    // Generate debrief message
    const debrief = await this.generateDebriefMessage(session, context, settings);

    const debriefMsg: CoachMessage = {
      id: `msg_${Date.now()}`,
      role: 'coach',
      content: debrief,
      timestamp: Date.now(),
      conversationType: 'session_debrief',
      metadata: {
        sentiment: session.completed && session.focusScore >= 70 ? 'positive' : 'neutral',
        actionItems: this.extractActionItems(debrief),
        insights: this.extractInsights(debrief),
      },
    };

    conversation.messages.push(debriefMsg);
    await this.saveConversation(conversation);

    return conversation;
  }

  /**
   * Get daily check-in prompt
   */
  static async getDailyCheckIn(): Promise<CoachMessage> {
    const settings = await this.getSettings();
    const context = await this.getUserContext();
    const personality = COACH_PERSONALITIES[settings.personality];

    let checkInMessage = '';

    // Personalize based on context
    if (context.currentStreak > 0) {
      checkInMessage = `${personality.emoji} Good morning! You're on a ${context.currentStreak}-day streak. `;
    } else {
      checkInMessage = `${personality.emoji} Good morning! Today's a fresh start. `;
    }

    // Add personalized question
    if (context.todayMinutes === 0) {
      checkInMessage += "What's your main focus priority today?";
    } else {
      checkInMessage += `You've already logged ${context.todayMinutes} minutes today. How's your energy level?`;
    }

    // Add insight if analytical personality
    if (settings.personality === 'analytical' && context.bestTimeOfDay) {
      checkInMessage += ` Based on your data, ${context.bestTimeOfDay} tends to be your peak focus time.`;
    }

    return {
      id: `checkin_${Date.now()}`,
      role: 'coach',
      content: checkInMessage,
      timestamp: Date.now(),
      conversationType: 'check_in',
    };
  }

  /**
   * Get proactive advice based on current state
   */
  static async getProactiveAdvice(): Promise<CoachInsight[]> {
    const context = await this.getUserContext();
    const settings = await this.getSettings();
    const insights: CoachInsight[] = [];

    // Streak protection
    if (context.currentStreak > 0 && context.todayMinutes < 15) {
      const hour = new Date().getHours();
      if (hour >= 18) {
        insights.push({
          id: `insight_streak_${Date.now()}`,
          type: 'warning',
          title: 'Protect Your Streak!',
          content: `Your ${context.currentStreak}-day streak is at risk. A quick 15-minute session will keep it alive.`,
          priority: 'high',
          actionable: true,
          action: {
            label: 'Quick Focus',
            deepLink: 'flowapp://start-session?duration=15',
          },
          createdAt: Date.now(),
          dismissed: false,
        });
      }
    }

    // Goal progress
    const goalProgress = (context.todayMinutes / context.todayGoal) * 100;
    if (goalProgress >= 80 && goalProgress < 100) {
      insights.push({
        id: `insight_goal_${Date.now()}`,
        type: 'suggestion',
        title: 'Almost There!',
        content: `You're ${Math.round(goalProgress)}% to your daily goal. Just ${context.todayGoal - context.todayMinutes} more minutes to go!`,
        priority: 'medium',
        actionable: true,
        action: {
          label: 'Finish Goal',
          deepLink: `flowapp://start-session?duration=${context.todayGoal - context.todayMinutes}`,
        },
        createdAt: Date.now(),
        dismissed: false,
      });
    }

    // Achievement celebration
    if (context.recentAchievements.length > 0) {
      insights.push({
        id: `insight_achieve_${Date.now()}`,
        type: 'celebration',
        title: 'Nice Work!',
        content: `You just earned: ${context.recentAchievements[0]}`,
        priority: 'low',
        actionable: false,
        createdAt: Date.now(),
        dismissed: false,
      });
    }

    // Pattern-based insight
    if (context.averageDailyMinutes > 0) {
      const todayVsAverage = context.todayMinutes / context.averageDailyMinutes;
      if (todayVsAverage > 1.2) {
        insights.push({
          id: `insight_pattern_${Date.now()}`,
          type: 'pattern',
          title: 'Above Average Day!',
          content: `You've focused ${Math.round((todayVsAverage - 1) * 100)}% more than your daily average. Great momentum!`,
          priority: 'low',
          actionable: false,
          createdAt: Date.now(),
          dismissed: false,
        });
      }
    }

    // Struggling area advice
    if (context.strugglingAreas.length > 0 && settings.adviceFrequency !== 'low') {
      const area = context.strugglingAreas[0];
      const advice = this.getAdviceForArea(area, settings);
      if (advice) {
        insights.push({
          id: `insight_advice_${Date.now()}`,
          type: 'suggestion',
          title: 'Quick Tip',
          content: advice,
          priority: 'medium',
          actionable: false,
          createdAt: Date.now(),
          dismissed: false,
        });
      }
    }

    // Save insights
    await this.saveInsights(insights);

    return insights.filter(i => !i.dismissed);
  }

  /**
   * Get motivational quote
   */
  static async getMotivationalQuote(): Promise<{
    quote: string;
    author: string;
  }> {
    const quotes = [
      { quote: "The secret of getting ahead is getting started.", author: "Mark Twain" },
      { quote: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
      { quote: "Starve your distractions, feed your focus.", author: "Unknown" },
      { quote: "The successful warrior is the average person, with laser-like focus.", author: "Bruce Lee" },
      { quote: "Concentrate all your thoughts upon the work at hand.", author: "Alexander Graham Bell" },
      { quote: "It's not that I'm so smart, it's just that I stay with problems longer.", author: "Albert Einstein" },
      { quote: "Where focus goes, energy flows.", author: "Tony Robbins" },
      { quote: "The shorter way to do many things is to do only one thing at a time.", author: "Mozart" },
      { quote: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
      { quote: "Small disciplines repeated with consistency lead to great achievements.", author: "John C. Maxwell" },
    ];

    return quotes[Math.floor(Math.random() * quotes.length)];
  }

  /**
   * Dismiss insight
   */
  static async dismissInsight(insightId: string): Promise<void> {
    const insights = await this.getInsights();
    const insight = insights.find(i => i.id === insightId);
    if (insight) {
      insight.dismissed = true;
      await this.saveInsights(insights);
    }
  }

  /**
   * Rate conversation
   */
  static async rateConversation(
    conversationId: string,
    rating: number
  ): Promise<void> {
    const conversation = await this.getConversation(conversationId);
    if (conversation) {
      conversation.userRating = rating;
      await this.saveConversation(conversation);
    }
  }

  /**
   * End conversation
   */
  static async endConversation(
    conversationId: string,
    summary?: string
  ): Promise<CoachConversation | null> {
    const conversation = await this.getConversation(conversationId);
    if (!conversation) return null;

    conversation.resolved = true;
    conversation.summary = summary || await this.generateSummary(conversation);
    conversation.actionItems = this.extractAllActionItems(conversation);

    await this.saveConversation(conversation);
    return conversation;
  }

  /**
   * Get conversation history
   */
  static async getConversationHistory(
    limit: number = 10
  ): Promise<CoachConversation[]> {
    try {
      const data = await AsyncStorage.getItem(this.CONVERSATIONS_KEY);
      const conversations: CoachConversation[] = data ? JSON.parse(data) : [];

      return conversations
        .sort((a, b) => b.lastMessageAt - a.lastMessageAt)
        .slice(0, limit);
    } catch {
      return [];
    }
  }

  /**
   * Update user context
   */
  static async updateUserContext(
    updates: Partial<UserContext>
  ): Promise<UserContext> {
    const current = await this.getUserContext();
    const updated = { ...current, ...updates };
    await AsyncStorage.setItem(this.CONTEXT_KEY, JSON.stringify(updated));
    return updated;
  }

  // Private helpers

  private static async getUserContext(): Promise<UserContext> {
    try {
      const data = await AsyncStorage.getItem(this.CONTEXT_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    return {
      currentStreak: 0,
      todayMinutes: 0,
      todayGoal: 60,
      averageDailyMinutes: 0,
      bestTimeOfDay: '',
      strugglingAreas: [],
      recentAchievements: [],
      weeklyGoal: 300,
      monthlyGoal: 1200,
      customGoals: [],
    };
  }

  private static async getConversation(
    conversationId: string
  ): Promise<CoachConversation | null> {
    const conversations = await this.getConversationHistory(100);
    return conversations.find(c => c.id === conversationId) || null;
  }

  private static async saveConversation(
    conversation: CoachConversation
  ): Promise<void> {
    const conversations = await this.getConversationHistory(100);
    const index = conversations.findIndex(c => c.id === conversation.id);

    if (index >= 0) {
      conversations[index] = conversation;
    } else {
      conversations.unshift(conversation);
    }

    // Keep last 50 conversations
    const trimmed = conversations.slice(0, 50);
    await AsyncStorage.setItem(this.CONVERSATIONS_KEY, JSON.stringify(trimmed));
  }

  private static async getInsights(): Promise<CoachInsight[]> {
    try {
      const data = await AsyncStorage.getItem(this.INSIGHTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private static async saveInsights(insights: CoachInsight[]): Promise<void> {
    // Merge with existing, keep last 20
    const existing = await this.getInsights();
    const existingIds = new Set(existing.map(i => i.id));

    for (const insight of insights) {
      if (!existingIds.has(insight.id)) {
        existing.push(insight);
      }
    }

    const trimmed = existing.slice(-20);
    await AsyncStorage.setItem(this.INSIGHTS_KEY, JSON.stringify(trimmed));
  }

  private static async generateCoachResponse(
    type: ConversationType,
    messages: CoachMessage[],
    context: UserContext,
    settings: CoachSettings
  ): Promise<string> {
    const personality = COACH_PERSONALITIES[settings.personality];

    // In production, this would call GPT-4 API
    // For demo, generate contextual response

    if (messages.length === 0) {
      return personality.greeting;
    }

    const lastUserMessage = messages.filter(m => m.role === 'user').pop();
    if (!lastUserMessage) return personality.greeting;

    // Generate response based on conversation type and context
    return this.generateContextualResponse(
      type,
      lastUserMessage.content,
      context,
      settings
    );
  }

  private static generateContextualResponse(
    type: ConversationType,
    userMessage: string,
    context: UserContext,
    settings: CoachSettings
  ): string {
    const personality = COACH_PERSONALITIES[settings.personality];
    const emoji = settings.communicationStyle.useEmojis ? personality.emoji : '';

    // Simple response generation (in production, use GPT-4)
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('tired') || lowerMessage.includes('exhausted')) {
      return `${emoji} I hear you. Rest is just as important as focus. Consider a shorter session today (15-20 min) or try our breathing exercise first. What sounds more manageable?`;
    }

    if (lowerMessage.includes('motivated') || lowerMessage.includes('excited')) {
      return `${emoji} Love that energy! Let's channel it into a productive session. Your streak is ${context.currentStreak} days - let's keep it going! Ready to start?`;
    }

    if (lowerMessage.includes('struggling') || lowerMessage.includes('hard')) {
      return `${emoji} Struggling is part of the process. What specifically feels challenging right now? Is it starting, staying focused, or something else?`;
    }

    if (lowerMessage.includes('goal') || lowerMessage.includes('target')) {
      return `${emoji} Great thinking about goals! Your current daily target is ${context.todayGoal} minutes. You've done ${context.todayMinutes} today. Would you like to adjust your goals or create a specific plan for the week?`;
    }

    // Default contextual response
    const progressPercent = Math.round((context.todayMinutes / context.todayGoal) * 100);
    return `${emoji} Thanks for sharing. You're at ${progressPercent}% of your daily goal. What would you like to focus on in your next session?`;
  }

  private static async generateDebriefMessage(
    session: SessionDebriefInput,
    context: UserContext,
    settings: CoachSettings
  ): Promise<string> {
    const personality = COACH_PERSONALITIES[settings.personality];
    const emoji = settings.communicationStyle.useEmojis ? personality.emoji : '';

    let message = '';

    // Acknowledge the session
    if (session.completed && session.focusScore >= 80) {
      message = `${emoji} Excellent session! ${session.duration} minutes with a focus score of ${session.focusScore}. `;
    } else if (session.completed && session.focusScore >= 60) {
      message = `${emoji} Good work completing your ${session.duration}-minute session! Score: ${session.focusScore}. `;
    } else if (session.completed) {
      message = `${emoji} You pushed through and finished! That takes discipline. `;
    } else {
      message = `${emoji} Every minute counts! ${session.duration} minutes of focused effort is progress. `;
    }

    // Add insight
    if (session.distractions > 3) {
      message += `I noticed ${session.distractions} distractions - try enabling app blocking next time. `;
    } else if (session.distractions === 0) {
      message += "Zero distractions - that's impressive focus! ";
    }

    // Mood-based advice
    if (session.mood === 'stressed' || session.mood === 'anxious') {
      message += "Consider starting your next session with a 2-minute breathing exercise.";
    } else if (session.mood === 'energized') {
      message += "Great energy! You might be ready for a longer session next time.";
    }

    return message;
  }

  private static extractMetadata(content: string): CoachMessage['metadata'] {
    return {
      sentiment: content.includes('!') ? 'positive' : 'neutral',
      actionItems: this.extractActionItems(content),
      insights: this.extractInsights(content),
    };
  }

  private static extractActionItems(content: string): string[] {
    // Simple extraction - in production, use NLP
    const items: string[] = [];
    if (content.includes('try')) items.push('Try suggested approach');
    if (content.includes('consider')) items.push('Consider suggestion');
    if (content.includes('start')) items.push('Start a session');
    return items;
  }

  private static extractInsights(content: string): string[] {
    // Simple extraction - in production, use NLP
    const insights: string[] = [];
    if (content.includes('streak')) insights.push('Streak mentioned');
    if (content.includes('%')) insights.push('Progress tracked');
    return insights;
  }

  private static extractAllActionItems(
    conversation: CoachConversation
  ): string[] {
    const items: string[] = [];
    for (const msg of conversation.messages) {
      if (msg.metadata?.actionItems) {
        items.push(...msg.metadata.actionItems);
      }
    }
    return [...new Set(items)];
  }

  private static async generateSummary(
    conversation: CoachConversation
  ): Promise<string> {
    const messageCount = conversation.messages.length;
    const duration = Math.round(
      (conversation.lastMessageAt - conversation.startedAt) / 60000
    );

    return `${conversation.type} conversation with ${messageCount} messages over ${duration} minutes.`;
  }

  private static getAdviceForArea(
    area: string,
    settings: CoachSettings
  ): string | null {
    const advice: Record<string, string> = {
      starting: "Try the 2-minute rule: commit to just 2 minutes. Once you start, momentum often carries you forward.",
      distractions: "Environment matters. Consider using a dedicated focus space or enabling app blocking.",
      energy: "Match your tasks to your energy. Save deep work for peak hours, lighter tasks for low-energy periods.",
      consistency: "Habit stacking works: attach your focus session to an existing habit, like after your morning coffee.",
      motivation: "Remember your 'why'. What goal is this focus session helping you achieve?",
    };

    return advice[area] || null;
  }
}
