/**
 * Share Service - Generate viral share cards for social media
 *
 * Features:
 * - Beautiful session completion cards
 * - Streak celebration graphics
 * - Achievement share cards
 * - Challenge invites
 * - Instagram/TikTok optimized
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type ShareCardType =
  | 'session_complete'
  | 'streak_milestone'
  | 'achievement'
  | 'challenge_invite'
  | 'weekly_recap'
  | 'level_up'
  | 'tree_planted';

export type SharePlatform = 'instagram_story' | 'instagram_post' | 'tiktok' | 'twitter' | 'general';

export interface ShareCardData {
  type: ShareCardType;
  platform: SharePlatform;

  // Session data
  focusMinutes?: number;
  sessionsToday?: number;

  // Streak data
  streakDays?: number;
  streakMilestone?: number;

  // Achievement data
  achievementName?: string;
  achievementIcon?: string;

  // Challenge data
  challengeName?: string;
  challengeCode?: string;

  // Weekly recap
  weeklyMinutes?: number;
  weeklyGoalPercent?: number;
  topDay?: string;

  // Level data
  newLevel?: number;
  levelName?: string;

  // Tree data
  treesPlanted?: number;
  treeSpecies?: string;

  // Common
  userName?: string;
  date: string;
  timestamp: number;
}

export interface ShareCardTemplate {
  id: string;
  type: ShareCardType;
  name: string;
  description: string;
  gradient: [string, string];
  icon: string;
  aspectRatio: '9:16' | '1:1' | '4:5' | '16:9';
  textElements: {
    headline: string;
    subheadline?: string;
    stat?: string;
    callToAction: string;
  };
}

// Share card templates
export const SHARE_TEMPLATES: Record<ShareCardType, ShareCardTemplate> = {
  session_complete: {
    id: 'session_complete',
    type: 'session_complete',
    name: 'Session Complete',
    description: 'Share your focus session achievement',
    gradient: ['#667eea', '#764ba2'],
    icon: '✅',
    aspectRatio: '9:16',
    textElements: {
      headline: 'Focus Session Complete',
      subheadline: 'Deep work done right',
      stat: '{minutes} minutes of pure focus',
      callToAction: 'Join me on Flow',
    },
  },
  streak_milestone: {
    id: 'streak_milestone',
    type: 'streak_milestone',
    name: 'Streak Milestone',
    description: 'Celebrate your focus streak',
    gradient: ['#f093fb', '#f5576c'],
    icon: '🔥',
    aspectRatio: '9:16',
    textElements: {
      headline: '{days} Day Streak!',
      subheadline: 'Consistency is key',
      stat: 'Focused every day for {days} days',
      callToAction: 'Can you beat my streak?',
    },
  },
  achievement: {
    id: 'achievement',
    type: 'achievement',
    name: 'Achievement Unlocked',
    description: 'Share your new achievement',
    gradient: ['#FFD700', '#FFA500'],
    icon: '🏆',
    aspectRatio: '1:1',
    textElements: {
      headline: 'Achievement Unlocked!',
      subheadline: '{achievement}',
      stat: 'One step closer to mastery',
      callToAction: 'Start your journey',
    },
  },
  challenge_invite: {
    id: 'challenge_invite',
    type: 'challenge_invite',
    name: 'Challenge Invite',
    description: 'Invite friends to a focus challenge',
    gradient: ['#4facfe', '#00f2fe'],
    icon: '⚔️',
    aspectRatio: '9:16',
    textElements: {
      headline: 'Focus Challenge',
      subheadline: '{challenge}',
      stat: 'Think you can beat me?',
      callToAction: 'Join with code: {code}',
    },
  },
  weekly_recap: {
    id: 'weekly_recap',
    type: 'weekly_recap',
    name: 'Weekly Recap',
    description: 'Share your weekly focus stats',
    gradient: ['#43e97b', '#38f9d7'],
    icon: '📊',
    aspectRatio: '1:1',
    textElements: {
      headline: 'My Week in Focus',
      subheadline: '{minutes} minutes focused',
      stat: '{percent}% of weekly goal',
      callToAction: 'Track your focus too',
    },
  },
  level_up: {
    id: 'level_up',
    type: 'level_up',
    name: 'Level Up',
    description: 'Celebrate reaching a new level',
    gradient: ['#a18cd1', '#fbc2eb'],
    icon: '⬆️',
    aspectRatio: '9:16',
    textElements: {
      headline: 'Level {level}!',
      subheadline: '{levelName}',
      stat: 'Unlocked through dedication',
      callToAction: 'Level up with Flow',
    },
  },
  tree_planted: {
    id: 'tree_planted',
    type: 'tree_planted',
    name: 'Tree Planted',
    description: 'Share your environmental impact',
    gradient: ['#56ab2f', '#a8e063'],
    icon: '🌳',
    aspectRatio: '1:1',
    textElements: {
      headline: 'Tree Planted!',
      subheadline: 'Real impact, real trees',
      stat: '{trees} trees planted total',
      callToAction: 'Focus for good',
    },
  },
};

// Platform-specific dimensions
export const PLATFORM_DIMENSIONS: Record<SharePlatform, { width: number; height: number }> = {
  instagram_story: { width: 1080, height: 1920 },
  instagram_post: { width: 1080, height: 1080 },
  tiktok: { width: 1080, height: 1920 },
  twitter: { width: 1200, height: 675 },
  general: { width: 1080, height: 1080 },
};

// Motivational captions
const CAPTIONS = {
  session_complete: [
    "Another session in the books 📚✨ #FlowState #DeepWork",
    "Focus mode: activated 🎯 #Productivity #Focus",
    "Built different. Focused different. 💪 #GrindMode",
    "While they scroll, I focus 🔥 #SelfImprovement",
  ],
  streak_milestone: [
    "🔥 {days} days and counting! Consistency is everything #StreakMode",
    "Day {days} of choosing focus over distraction 💪 #Discipline",
    "They said I couldn't... {days} days later 🏆 #ProveThemWrong",
  ],
  achievement: [
    "Unlocked! 🏆 Every achievement starts with a single focus session",
    "Level up unlocked 🎮 #Achievement #GrowthMindset",
    "New milestone achieved! The grind never stops 💪",
  ],
  weekly_recap: [
    "This week's focus recap 📊 Proud of the progress! #WeeklyWins",
    "{minutes} minutes of pure productivity this week 🚀 #Progress",
    "Week {week} in the books. Onwards and upwards! 📈",
  ],
  tree_planted: [
    "Focus for good 🌳 Real trees, real impact #PlantTrees",
    "My focus planted a real tree today 🌱 #EcoFocus",
    "One focus session = one tree closer to a better planet 🌍",
  ],
};

export class ShareService {
  private static HISTORY_KEY = 'shareHistory';

  /**
   * Generate share card data
   */
  static generateCardData(
    type: ShareCardType,
    data: Partial<ShareCardData>,
    platform: SharePlatform = 'instagram_story'
  ): ShareCardData {
    return {
      type,
      platform,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      timestamp: Date.now(),
      ...data,
    };
  }

  /**
   * Get template for card type
   */
  static getTemplate(type: ShareCardType): ShareCardTemplate {
    return SHARE_TEMPLATES[type];
  }

  /**
   * Generate caption for share
   */
  static generateCaption(type: ShareCardType, data: ShareCardData): string {
    const captions = CAPTIONS[type as keyof typeof CAPTIONS];
    if (!captions) return '';

    let caption = captions[Math.floor(Math.random() * captions.length)];

    // Replace placeholders
    caption = caption.replace('{days}', String(data.streakDays || 0));
    caption = caption.replace('{minutes}', String(data.focusMinutes || data.weeklyMinutes || 0));
    caption = caption.replace('{week}', String(Math.ceil(Date.now() / (7 * 24 * 60 * 60 * 1000))));

    return caption;
  }

  /**
   * Generate share card render data
   */
  static generateRenderData(cardData: ShareCardData): {
    template: ShareCardTemplate;
    dimensions: { width: number; height: number };
    headline: string;
    subheadline: string;
    stat: string;
    cta: string;
  } {
    const template = this.getTemplate(cardData.type);
    const dimensions = PLATFORM_DIMENSIONS[cardData.platform];

    // Replace template placeholders
    let headline = template.textElements.headline;
    let subheadline = template.textElements.subheadline || '';
    let stat = template.textElements.stat || '';
    let cta = template.textElements.callToAction;

    // Session complete
    headline = headline.replace('{minutes}', String(cardData.focusMinutes || 0));
    stat = stat.replace('{minutes}', String(cardData.focusMinutes || 0));

    // Streak
    headline = headline.replace('{days}', String(cardData.streakDays || 0));
    stat = stat.replace('{days}', String(cardData.streakDays || 0));

    // Achievement
    subheadline = subheadline.replace('{achievement}', cardData.achievementName || '');

    // Challenge
    subheadline = subheadline.replace('{challenge}', cardData.challengeName || '');
    cta = cta.replace('{code}', cardData.challengeCode || '');

    // Weekly
    subheadline = subheadline.replace('{minutes}', String(cardData.weeklyMinutes || 0));
    stat = stat.replace('{percent}', String(cardData.weeklyGoalPercent || 0));

    // Level
    headline = headline.replace('{level}', String(cardData.newLevel || 0));
    subheadline = subheadline.replace('{levelName}', cardData.levelName || '');

    // Trees
    stat = stat.replace('{trees}', String(cardData.treesPlanted || 0));

    return {
      template,
      dimensions,
      headline,
      subheadline,
      stat,
      cta,
    };
  }

  /**
   * Track share event
   */
  static async trackShare(cardData: ShareCardData): Promise<void> {
    const history = await this.getShareHistory();
    history.push({
      ...cardData,
      sharedAt: Date.now(),
    });

    // Keep last 100 shares
    const trimmed = history.slice(-100);
    await AsyncStorage.setItem(this.HISTORY_KEY, JSON.stringify(trimmed));
  }

  /**
   * Get share history
   */
  static async getShareHistory(): Promise<(ShareCardData & { sharedAt: number })[]> {
    try {
      const data = await AsyncStorage.getItem(this.HISTORY_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get share stats
   */
  static async getShareStats(): Promise<{
    totalShares: number;
    sharesByType: Record<ShareCardType, number>;
    sharesByPlatform: Record<SharePlatform, number>;
    lastShared?: Date;
  }> {
    const history = await this.getShareHistory();

    const sharesByType: Record<string, number> = {};
    const sharesByPlatform: Record<string, number> = {};

    history.forEach((share) => {
      sharesByType[share.type] = (sharesByType[share.type] || 0) + 1;
      sharesByPlatform[share.platform] = (sharesByPlatform[share.platform] || 0) + 1;
    });

    return {
      totalShares: history.length,
      sharesByType: sharesByType as Record<ShareCardType, number>,
      sharesByPlatform: sharesByPlatform as Record<SharePlatform, number>,
      lastShared: history.length > 0 ? new Date(history[history.length - 1].sharedAt) : undefined,
    };
  }

  /**
   * Generate referral link
   */
  static generateReferralLink(userId: string): string {
    // In production, this would generate a unique trackable link
    return `https://flowapp.com/invite/${userId}`;
  }

  /**
   * Generate challenge invite link
   */
  static generateChallengeLink(challengeCode: string): string {
    return `https://flowapp.com/challenge/${challengeCode}`;
  }

  /**
   * Get optimal share time based on platform
   */
  static getOptimalShareTime(platform: SharePlatform): {
    hour: number;
    day: string;
    reason: string;
  } {
    // Based on social media engagement research
    const times: Record<SharePlatform, { hour: number; day: string; reason: string }> = {
      instagram_story: {
        hour: 11,
        day: 'Wednesday',
        reason: 'Peak engagement during lunch hours',
      },
      instagram_post: {
        hour: 17,
        day: 'Friday',
        reason: 'End of work week browsing',
      },
      tiktok: {
        hour: 19,
        day: 'Tuesday',
        reason: 'Evening scroll time',
      },
      twitter: {
        hour: 9,
        day: 'Monday',
        reason: 'Morning news consumption',
      },
      general: {
        hour: 12,
        day: 'Any',
        reason: 'Universal lunch break',
      },
    };

    return times[platform];
  }

  /**
   * Get hashtag suggestions
   */
  static getHashtags(type: ShareCardType): string[] {
    const baseTags = ['#FlowApp', '#Focus', '#Productivity', '#DeepWork'];

    const typeTags: Record<ShareCardType, string[]> = {
      session_complete: ['#FocusSession', '#GettingThingsDone', '#NoDistractions'],
      streak_milestone: ['#Streak', '#Consistency', '#DailyHabits', '#Discipline'],
      achievement: ['#Achievement', '#Unlocked', '#Progress', '#Goals'],
      challenge_invite: ['#Challenge', '#FocusChallenge', '#CompeteWithMe'],
      weekly_recap: ['#WeeklyWins', '#Progress', '#ReflectAndGrow'],
      level_up: ['#LevelUp', '#Growth', '#SelfImprovement'],
      tree_planted: ['#PlantTrees', '#EcoFriendly', '#Sustainability', '#FocusForGood'],
    };

    return [...baseTags, ...(typeTags[type] || [])];
  }
}
