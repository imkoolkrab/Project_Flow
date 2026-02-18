/**
 * Focus Quests Service - Narrative-driven focus challenges
 *
 * Features:
 * - Multi-day narrative quests
 * - Character progression
 * - Story unlocks through focus
 * - Seasonal events
 * - Community goals
 * - Limited-time rewards
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type QuestDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'master';
export type QuestStatus = 'locked' | 'available' | 'in_progress' | 'completed' | 'expired';
export type QuestCategory = 'story' | 'challenge' | 'seasonal' | 'community' | 'daily';

export interface Quest {
  id: string;
  title: string;
  description: string;
  category: QuestCategory;
  difficulty: QuestDifficulty;

  // Story elements
  storyIntro: string;
  storyChapters: QuestChapter[];
  character?: QuestCharacter;

  // Requirements
  requirements: QuestRequirement[];
  totalSteps: number;
  completedSteps: number;

  // Rewards
  rewards: QuestReward[];

  // Timing
  startDate?: number;
  endDate?: number;
  duration?: number; // days to complete

  // Status
  status: QuestStatus;
  progress: number; // 0-100
  unlockedAt?: number;
  completedAt?: number;

  // Prerequisites
  prerequisiteQuestIds: string[];
  requiredLevel?: number;

  // Visual
  icon: string;
  bannerImage?: string;
  accentColor: string;
}

export interface QuestChapter {
  id: string;
  title: string;
  storyText: string;
  requirement: QuestRequirement;
  reward?: QuestReward;
  completed: boolean;
  unlockedAt?: number;
}

export interface QuestCharacter {
  id: string;
  name: string;
  avatar: string;
  description: string;
  personality: string;
  dialogue: {
    greeting: string;
    encouragement: string[];
    completion: string;
  };
}

export interface QuestRequirement {
  type: 'focus_minutes' | 'sessions' | 'streak' | 'category' | 'time_of_day' | 'consecutive_days';
  target: number;
  current: number;
  description: string;
  category?: string; // For category-specific requirements
  timeWindow?: { start: number; end: number }; // For time_of_day
}

export interface QuestReward {
  type: 'xp' | 'coins' | 'badge' | 'tree' | 'sound' | 'theme' | 'character' | 'title';
  value: string | number;
  name: string;
  description: string;
  icon: string;
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
}

// Characters
export const QUEST_CHARACTERS: QuestCharacter[] = [
  {
    id: 'sage',
    name: 'Sage the Wise Owl',
    avatar: '🦉',
    description: 'An ancient owl who has mastered the art of deep focus',
    personality: 'Calm, wise, encouraging',
    dialogue: {
      greeting: 'Hoot! Ready to sharpen your focus today?',
      encouragement: [
        'Remember, every minute of focus is a step toward mastery.',
        'The quietest minds achieve the greatest things.',
        'Trust the process. You\'re doing wonderfully.',
      ],
      completion: 'Outstanding! Your focus grows stronger with each session.',
    },
  },
  {
    id: 'blaze',
    name: 'Blaze the Phoenix',
    avatar: '🔥',
    description: 'A fiery spirit that rises with each challenge',
    personality: 'Energetic, motivating, fierce',
    dialogue: {
      greeting: 'Let\'s ignite that focus! Ready to burn bright?',
      encouragement: [
        'Feel the fire within! You\'re unstoppable!',
        'Rise above the distractions!',
        'Your focus is blazing! Keep going!',
      ],
      completion: 'You did it! Rising from the ashes, stronger than ever!',
    },
  },
  {
    id: 'luna',
    name: 'Luna the Moon Fox',
    avatar: '🦊',
    description: 'A mystical fox who thrives in peaceful focus',
    personality: 'Gentle, mystical, supportive',
    dialogue: {
      greeting: 'The stars align for your focus journey today...',
      encouragement: [
        'Let the calm of night guide your thoughts.',
        'In stillness, you find your greatest power.',
        'The universe supports your dedication.',
      ],
      completion: 'Magnificent! Your focus shines like moonlight.',
    },
  },
];

// Quest definitions
export const STORY_QUESTS: Quest[] = [
  {
    id: 'awakening',
    title: 'The Awakening',
    description: 'Begin your journey to master focus',
    category: 'story',
    difficulty: 'beginner',
    storyIntro: 'In a world of endless distractions, a new hero emerges. You have been chosen to master the ancient art of Deep Focus...',
    storyChapters: [
      {
        id: 'ch1',
        title: 'Chapter 1: First Steps',
        storyText: 'Every master was once a beginner. Complete your first focus session to begin your training.',
        requirement: { type: 'sessions', target: 1, current: 0, description: 'Complete 1 focus session' },
        completed: false,
      },
      {
        id: 'ch2',
        title: 'Chapter 2: Building Momentum',
        storyText: 'Consistency is the key to mastery. Show your commitment by completing sessions on consecutive days.',
        requirement: { type: 'consecutive_days', target: 3, current: 0, description: 'Focus for 3 consecutive days' },
        completed: false,
      },
      {
        id: 'ch3',
        title: 'Chapter 3: The First Test',
        storyText: 'You\'ve shown dedication. Now prove your endurance with a longer session.',
        requirement: { type: 'focus_minutes', target: 60, current: 0, description: 'Complete a 60-minute session' },
        reward: { type: 'badge', value: 'awakened', name: 'Awakened', description: 'Completed The Awakening quest', icon: '🌟', rarity: 'rare' },
        completed: false,
      },
    ],
    character: QUEST_CHARACTERS[0],
    requirements: [],
    totalSteps: 3,
    completedSteps: 0,
    rewards: [
      { type: 'xp', value: 500, name: '500 XP', description: 'Experience points', icon: '⭐' },
      { type: 'coins', value: 200, name: '200 Coins', description: 'Plant real trees', icon: '🪙' },
      { type: 'badge', value: 'awakened', name: 'Awakened Badge', description: 'Mark of the focused', icon: '🌟', rarity: 'rare' },
    ],
    status: 'available',
    progress: 0,
    prerequisiteQuestIds: [],
    icon: '🌅',
    accentColor: '#FF9500',
  },
  {
    id: 'deep_dive',
    title: 'The Deep Dive',
    description: 'Master the art of extended focus',
    category: 'story',
    difficulty: 'intermediate',
    storyIntro: 'Having awakened your potential, it\'s time to dive deeper into the ocean of focus...',
    storyChapters: [
      {
        id: 'ch1',
        title: 'Chapter 1: Descent',
        storyText: 'The surface is easy. True masters go deep. Accumulate 5 hours of focus this week.',
        requirement: { type: 'focus_minutes', target: 300, current: 0, description: 'Focus for 5 hours this week' },
        completed: false,
      },
      {
        id: 'ch2',
        title: 'Chapter 2: The Abyss',
        storyText: 'In the deepest waters, distractions fade away. Complete a 90-minute deep work session.',
        requirement: { type: 'focus_minutes', target: 90, current: 0, description: 'Complete a 90-minute session' },
        completed: false,
      },
      {
        id: 'ch3',
        title: 'Chapter 3: Treasure',
        storyText: 'Those who reach the depths find treasures unknown. Maintain a 7-day streak.',
        requirement: { type: 'streak', target: 7, current: 0, description: 'Achieve a 7-day focus streak' },
        reward: { type: 'theme', value: 'ocean_depths', name: 'Ocean Depths Theme', description: 'A calming deep-sea theme', icon: '🌊', rarity: 'epic' },
        completed: false,
      },
    ],
    character: QUEST_CHARACTERS[2],
    requirements: [],
    totalSteps: 3,
    completedSteps: 0,
    rewards: [
      { type: 'xp', value: 1000, name: '1000 XP', description: 'Experience points', icon: '⭐' },
      { type: 'coins', value: 500, name: '500 Coins', description: 'Plant real trees', icon: '🪙' },
      { type: 'theme', value: 'ocean_depths', name: 'Ocean Depths Theme', description: 'Unlock a new theme', icon: '🌊', rarity: 'epic' },
    ],
    status: 'locked',
    progress: 0,
    prerequisiteQuestIds: ['awakening'],
    requiredLevel: 5,
    icon: '🌊',
    accentColor: '#007AFF',
  },
  {
    id: 'phoenix_rise',
    title: 'Rise of the Phoenix',
    description: 'Transform through the fire of discipline',
    category: 'story',
    difficulty: 'advanced',
    storyIntro: 'The phoenix must first burn before it can rise. Embrace the challenge of transformation...',
    storyChapters: [
      {
        id: 'ch1',
        title: 'Chapter 1: The Spark',
        storyText: 'Every transformation begins with a single spark. Complete 10 sessions this week.',
        requirement: { type: 'sessions', target: 10, current: 0, description: 'Complete 10 sessions this week' },
        completed: false,
      },
      {
        id: 'ch2',
        title: 'Chapter 2: The Flames',
        storyText: 'The fire intensifies. Focus for 2 hours in a single day.',
        requirement: { type: 'focus_minutes', target: 120, current: 0, description: '2 hours of focus in one day' },
        completed: false,
      },
      {
        id: 'ch3',
        title: 'Chapter 3: Rebirth',
        storyText: 'From the ashes, rise anew. Achieve a 14-day streak.',
        requirement: { type: 'streak', target: 14, current: 0, description: 'Maintain a 14-day streak' },
        reward: { type: 'character', value: 'blaze', name: 'Blaze Companion', description: 'Unlock Blaze as your companion', icon: '🔥', rarity: 'legendary' },
        completed: false,
      },
    ],
    character: QUEST_CHARACTERS[1],
    requirements: [],
    totalSteps: 3,
    completedSteps: 0,
    rewards: [
      { type: 'xp', value: 2000, name: '2000 XP', description: 'Experience points', icon: '⭐' },
      { type: 'coins', value: 1000, name: '1000 Coins', description: 'Plant real trees', icon: '🪙' },
      { type: 'character', value: 'blaze', name: 'Blaze Companion', description: 'A legendary companion', icon: '🔥', rarity: 'legendary' },
      { type: 'title', value: 'Phoenix', name: 'Phoenix Title', description: 'Display this title on your profile', icon: '🏆', rarity: 'legendary' },
    ],
    status: 'locked',
    progress: 0,
    prerequisiteQuestIds: ['deep_dive'],
    requiredLevel: 15,
    icon: '🔥',
    accentColor: '#FF3B30',
  },
];

export class FocusQuestsService {
  private static QUESTS_KEY = 'focusQuests';
  private static ACTIVE_QUEST_KEY = 'activeQuest';
  private static COMPLETED_QUESTS_KEY = 'completedQuests';

  /**
   * Initialize quests for a new user
   */
  static async initializeQuests(): Promise<void> {
    const existingQuests = await this.getAllQuests();
    if (existingQuests.length > 0) return;

    await AsyncStorage.setItem(this.QUESTS_KEY, JSON.stringify(STORY_QUESTS));
  }

  /**
   * Get all quests
   */
  static async getAllQuests(): Promise<Quest[]> {
    try {
      const data = await AsyncStorage.getItem(this.QUESTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get available quests (unlocked but not completed)
   */
  static async getAvailableQuests(): Promise<Quest[]> {
    const quests = await this.getAllQuests();
    return quests.filter((q) => q.status === 'available' || q.status === 'in_progress');
  }

  /**
   * Get a specific quest
   */
  static async getQuest(id: string): Promise<Quest | null> {
    const quests = await this.getAllQuests();
    return quests.find((q) => q.id === id) || null;
  }

  /**
   * Start a quest
   */
  static async startQuest(questId: string): Promise<Quest | null> {
    const quests = await this.getAllQuests();
    const index = quests.findIndex((q) => q.id === questId);

    if (index === -1) return null;

    const quest = quests[index];
    if (quest.status !== 'available') return null;

    quest.status = 'in_progress';
    quest.unlockedAt = Date.now();

    await AsyncStorage.setItem(this.QUESTS_KEY, JSON.stringify(quests));
    await AsyncStorage.setItem(this.ACTIVE_QUEST_KEY, questId);

    return quest;
  }

  /**
   * Update quest progress after a focus session
   */
  static async updateQuestProgress(
    sessionMinutes: number,
    category?: string
  ): Promise<{ quest: Quest; chapterCompleted?: QuestChapter; questCompleted: boolean } | null> {
    const activeQuestId = await AsyncStorage.getItem(this.ACTIVE_QUEST_KEY);
    if (!activeQuestId) return null;

    const quests = await this.getAllQuests();
    const questIndex = quests.findIndex((q) => q.id === activeQuestId);
    if (questIndex === -1) return null;

    const quest = quests[questIndex];
    let chapterCompleted: QuestChapter | undefined;
    let questCompleted = false;

    // Find current chapter
    const currentChapter = quest.storyChapters.find((ch) => !ch.completed);
    if (!currentChapter) return null;

    // Update requirement progress
    const req = currentChapter.requirement;
    switch (req.type) {
      case 'focus_minutes':
        req.current += sessionMinutes;
        break;
      case 'sessions':
        req.current += 1;
        break;
      // Other types handled by daily checks
    }

    // Check if chapter is completed
    if (req.current >= req.target) {
      currentChapter.completed = true;
      currentChapter.unlockedAt = Date.now();
      chapterCompleted = currentChapter;
      quest.completedSteps++;
    }

    // Calculate overall progress
    quest.progress = (quest.completedSteps / quest.totalSteps) * 100;

    // Check if quest is completed
    if (quest.completedSteps >= quest.totalSteps) {
      quest.status = 'completed';
      quest.completedAt = Date.now();
      questCompleted = true;

      // Unlock next quests
      await this.unlockNextQuests(quest.id, quests);

      // Clear active quest
      await AsyncStorage.removeItem(this.ACTIVE_QUEST_KEY);

      // Add to completed quests
      const completed = await this.getCompletedQuestIds();
      completed.push(quest.id);
      await AsyncStorage.setItem(this.COMPLETED_QUESTS_KEY, JSON.stringify(completed));
    }

    await AsyncStorage.setItem(this.QUESTS_KEY, JSON.stringify(quests));

    return { quest, chapterCompleted, questCompleted };
  }

  /**
   * Unlock quests that have this quest as prerequisite
   */
  private static async unlockNextQuests(completedQuestId: string, quests: Quest[]): Promise<void> {
    for (const quest of quests) {
      if (quest.prerequisiteQuestIds.includes(completedQuestId) && quest.status === 'locked') {
        // Check if all prerequisites are met
        const allPrereqsMet = quest.prerequisiteQuestIds.every((prereqId) =>
          quests.find((q) => q.id === prereqId)?.status === 'completed'
        );

        if (allPrereqsMet) {
          quest.status = 'available';
        }
      }
    }
  }

  /**
   * Get completed quest IDs
   */
  static async getCompletedQuestIds(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(this.COMPLETED_QUESTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get active quest
   */
  static async getActiveQuest(): Promise<Quest | null> {
    const activeId = await AsyncStorage.getItem(this.ACTIVE_QUEST_KEY);
    if (!activeId) return null;
    return this.getQuest(activeId);
  }

  /**
   * Get character dialogue based on context
   */
  static getCharacterDialogue(
    character: QuestCharacter,
    context: 'greeting' | 'encouragement' | 'completion'
  ): string {
    if (context === 'encouragement') {
      const encouragements = character.dialogue.encouragement;
      return encouragements[Math.floor(Math.random() * encouragements.length)];
    }
    return character.dialogue[context];
  }

  /**
   * Check and update streak-based requirements
   */
  static async updateStreakProgress(currentStreak: number): Promise<void> {
    const activeQuest = await this.getActiveQuest();
    if (!activeQuest) return;

    const quests = await this.getAllQuests();
    const quest = quests.find((q) => q.id === activeQuest.id);
    if (!quest) return;

    for (const chapter of quest.storyChapters) {
      if (!chapter.completed && chapter.requirement.type === 'streak') {
        chapter.requirement.current = currentStreak;
      }
      if (!chapter.completed && chapter.requirement.type === 'consecutive_days') {
        chapter.requirement.current = currentStreak;
      }
    }

    await AsyncStorage.setItem(this.QUESTS_KEY, JSON.stringify(quests));
  }

  /**
   * Get quest rewards summary
   */
  static getQuestRewardsSummary(quest: Quest): string {
    const rewards = quest.rewards;
    const parts: string[] = [];

    const xp = rewards.find((r) => r.type === 'xp');
    if (xp) parts.push(`${xp.value} XP`);

    const coins = rewards.find((r) => r.type === 'coins');
    if (coins) parts.push(`${coins.value} Coins`);

    const special = rewards.filter((r) => !['xp', 'coins'].includes(r.type));
    if (special.length > 0) parts.push(`+ ${special.length} special reward${special.length > 1 ? 's' : ''}`);

    return parts.join(' • ');
  }
}
