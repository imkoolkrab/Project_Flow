/**
 * Gamification Engine - XP, Achievements, Challenges
 *
 * Complete gamification system with levels, badges, and daily challenges
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Session } from '../types';

export type ChallengeDifficulty = 'easy' | 'medium' | 'hard' | 'epic';
export type ChallengeType = 'daily' | 'weekly' | 'monthly' | 'lifetime';

export interface Challenge {
  id: string;
  type: ChallengeType;
  difficulty: ChallengeDifficulty;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  progress: number;
  target: number;
  completed: boolean;
  expiresAt?: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: number;
  progress: number;
  target: number;
  xpReward: number;
  unlocked: boolean;
}

export interface UserLevel {
  level: number;
  currentXP: number;
  xpForNextLevel: number;
  totalXP: number;
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  avatar?: string;
  totalXP: number;
  level: number;
  weeklyXP: number;
  rank: number;
}

// XP rewards for different actions
export const XP_REWARDS = {
  completeSession: 10,
  complete25Min: 25,
  complete45Min: 45,
  complete60Min: 60,
  dailyStreak: 50,
  weeklyStreak: 200,
  monthlyStreak: 500,
  firstSessionOfDay: 15,
  morningSession: 10, // Before 9am
  lateNightSession: 5, // After 10pm
  perfectWeek: 300, // 7 days in a row
  // Mystery Chest rewards
  openChestBronze: 25,
  openChestSilver: 75,
  openChestGold: 200,
  openChestDiamond: 500,
  completeChallenge: (difficulty: ChallengeDifficulty) => {
    const rewards = { easy: 50, medium: 100, hard: 200, epic: 500 };
    return rewards[difficulty];
  },
};

export class GamificationEngine {
  /**
   * Calculate user level from total XP
   */
  static calculateLevel(totalXP: number): UserLevel {
    // Level formula: Each level requires 100 * level XP
    // Level 1: 100 XP, Level 2: 200 XP, Level 3: 300 XP, etc.
    let level = 1;
    let xpNeeded = 0;
    let cumulativeXP = 0;

    while (cumulativeXP <= totalXP) {
      xpNeeded = 100 * level;
      cumulativeXP += xpNeeded;
      if (cumulativeXP <= totalXP) {
        level++;
      }
    }

    const xpInCurrentLevel = totalXP - (cumulativeXP - xpNeeded);
    const xpForNextLevel = 100 * level;

    return {
      level,
      currentXP: xpInCurrentLevel,
      xpForNextLevel,
      totalXP,
    };
  }

  /**
   * Award XP for completing a session
   */
  static calculateSessionXP(session: Session, isFirstOfDay: boolean, isMorning: boolean): number {
    let xp = XP_REWARDS.completeSession;

    if (session.completed) {
      const duration = session.duration || 0;
      if (duration >= 60) xp += XP_REWARDS.complete60Min;
      else if (duration >= 45) xp += XP_REWARDS.complete45Min;
      else if (duration >= 25) xp += XP_REWARDS.complete25Min;
    }

    if (isFirstOfDay) xp += XP_REWARDS.firstSessionOfDay;
    if (isMorning) xp += XP_REWARDS.morningSession;

    return xp;
  }

  /**
   * Generate daily challenges
   */
  static generateDailyChallenges(date: Date = new Date()): Challenge[] {
    const midnight = new Date(date);
    midnight.setHours(23, 59, 59, 999);

    return [
      {
        id: 'daily-complete-3',
        type: 'daily',
        difficulty: 'easy',
        title: 'Focus Trio',
        description: 'Complete 3 focus sessions',
        icon: '🎯',
        xpReward: 50,
        progress: 0,
        target: 3,
        completed: false,
        expiresAt: midnight.getTime(),
      },
      {
        id: 'daily-60min',
        type: 'daily',
        difficulty: 'medium',
        title: 'Hour Master',
        description: 'Accumulate 60 minutes of focus time',
        icon: '⏱️',
        xpReward: 100,
        progress: 0,
        target: 60,
        completed: false,
        expiresAt: midnight.getTime(),
      },
      {
        id: 'daily-morning',
        type: 'daily',
        difficulty: 'easy',
        title: 'Early Bird',
        description: 'Complete a session before 9 AM',
        icon: '🌅',
        xpReward: 50,
        progress: 0,
        target: 1,
        completed: false,
        expiresAt: midnight.getTime(),
      },
      {
        id: 'daily-deep-work',
        type: 'daily',
        difficulty: 'hard',
        title: 'Deep Work',
        description: 'Complete a 45+ minute session',
        icon: '🧠',
        xpReward: 150,
        progress: 0,
        target: 1,
        completed: false,
        expiresAt: midnight.getTime(),
      },
    ];
  }

  /**
   * Generate weekly challenges
   */
  static generateWeeklyChallenges(): Challenge[] {
    const endOfWeek = new Date();
    endOfWeek.setDate(endOfWeek.getDate() + (7 - endOfWeek.getDay()));
    endOfWeek.setHours(23, 59, 59, 999);

    return [
      {
        id: 'weekly-streak-7',
        type: 'weekly',
        difficulty: 'hard',
        title: 'Perfect Week',
        description: 'Focus every day this week',
        icon: '🔥',
        xpReward: 300,
        progress: 0,
        target: 7,
        completed: false,
        expiresAt: endOfWeek.getTime(),
      },
      {
        id: 'weekly-10-sessions',
        type: 'weekly',
        difficulty: 'medium',
        title: 'Consistency King',
        description: 'Complete 10 sessions this week',
        icon: '👑',
        xpReward: 200,
        progress: 0,
        target: 10,
        completed: false,
        expiresAt: endOfWeek.getTime(),
      },
      {
        id: 'weekly-5-hours',
        type: 'weekly',
        difficulty: 'epic',
        title: 'Time Champion',
        description: 'Accumulate 5 hours of focus time',
        icon: '🏆',
        xpReward: 500,
        progress: 0,
        target: 300, // minutes
        completed: false,
        expiresAt: endOfWeek.getTime(),
      },
    ];
  }

  /**
   * All available achievements
   */
  static getAllAchievements(): Achievement[] {
    return [
      // Beginner achievements
      {
        id: 'first-session',
        title: 'Getting Started',
        description: 'Complete your first focus session',
        icon: '🎯',
        rarity: 'common',
        progress: 0,
        target: 1,
        xpReward: 25,
        unlocked: false,
      },
      {
        id: 'reach-level-5',
        title: 'Rising Star',
        description: 'Reach level 5',
        icon: '⭐',
        rarity: 'common',
        progress: 0,
        target: 5,
        xpReward: 100,
        unlocked: false,
      },
      {
        id: '10-sessions',
        title: 'Dedicated',
        description: 'Complete 10 focus sessions',
        icon: '💪',
        rarity: 'common',
        progress: 0,
        target: 10,
        xpReward: 50,
        unlocked: false,
      },

      // Intermediate achievements
      {
        id: '50-sessions',
        title: 'Focused Mind',
        description: 'Complete 50 focus sessions',
        icon: '🧠',
        rarity: 'rare',
        progress: 0,
        target: 50,
        xpReward: 200,
        unlocked: false,
      },
      {
        id: 'streak-7',
        title: 'Week Warrior',
        description: 'Maintain a 7-day streak',
        icon: '🔥',
        rarity: 'rare',
        progress: 0,
        target: 7,
        xpReward: 250,
        unlocked: false,
      },
      {
        id: '10-hours',
        title: 'Time Master',
        description: 'Accumulate 10 hours of focus time',
        icon: '⏱️',
        rarity: 'rare',
        progress: 0,
        target: 600, // minutes
        xpReward: 300,
        unlocked: false,
      },
      {
        id: 'reach-level-10',
        title: 'Expert',
        description: 'Reach level 10',
        icon: '🏅',
        rarity: 'rare',
        progress: 0,
        target: 10,
        xpReward: 250,
        unlocked: false,
      },

      // Advanced achievements
      {
        id: '100-sessions',
        title: 'Centurion',
        description: 'Complete 100 focus sessions',
        icon: '💯',
        rarity: 'epic',
        progress: 0,
        target: 100,
        xpReward: 500,
        unlocked: false,
      },
      {
        id: 'streak-30',
        title: 'Month Master',
        description: 'Maintain a 30-day streak',
        icon: '🌟',
        rarity: 'epic',
        progress: 0,
        target: 30,
        xpReward: 1000,
        unlocked: false,
      },
      {
        id: '50-hours',
        title: 'Focus Legend',
        description: 'Accumulate 50 hours of focus time',
        icon: '🚀',
        rarity: 'epic',
        progress: 0,
        target: 3000, // minutes
        xpReward: 750,
        unlocked: false,
      },
      {
        id: 'reach-level-25',
        title: 'Master',
        description: 'Reach level 25',
        icon: '👑',
        rarity: 'epic',
        progress: 0,
        target: 25,
        xpReward: 500,
        unlocked: false,
      },

      // Legendary achievements
      {
        id: '500-sessions',
        title: 'Focus God',
        description: 'Complete 500 focus sessions',
        icon: '🏆',
        rarity: 'legendary',
        progress: 0,
        target: 500,
        xpReward: 2500,
        unlocked: false,
      },
      {
        id: 'streak-100',
        title: 'Unstoppable',
        description: 'Maintain a 100-day streak',
        icon: '🔥',
        rarity: 'legendary',
        progress: 0,
        target: 100,
        xpReward: 5000,
        unlocked: false,
      },
      {
        id: '200-hours',
        title: 'Zen Master',
        description: 'Accumulate 200 hours of focus time',
        icon: '🧘',
        rarity: 'legendary',
        progress: 0,
        target: 12000, // minutes
        xpReward: 3000,
        unlocked: false,
      },
      {
        id: 'reach-level-50',
        title: 'Grand Master',
        description: 'Reach level 50',
        icon: '💎',
        rarity: 'legendary',
        progress: 0,
        target: 50,
        xpReward: 2000,
        unlocked: false,
      },
      {
        id: 'perfect-month',
        title: 'Month Perfectionist',
        description: 'Complete at least one session every day for a month',
        icon: '📅',
        rarity: 'legendary',
        progress: 0,
        target: 30,
        xpReward: 3000,
        unlocked: false,
      },

      // ADHD-specific achievements
      {
        id: 'micro-focus-5',
        title: 'Micro Focus',
        description: 'Complete 5 short sessions (15 min or less)',
        icon: '⚡',
        rarity: 'common',
        progress: 0,
        target: 5,
        xpReward: 75,
        unlocked: false,
      },
      {
        id: 'adhd-streak-3',
        title: 'Consistent Spark',
        description: 'Complete 3 ADHD Focus sessions in one day',
        icon: '🔥',
        rarity: 'rare',
        progress: 0,
        target: 3,
        xpReward: 200,
        unlocked: false,
      },
      {
        id: 'break-champion',
        title: 'Break Champion',
        description: 'Take all suggested breaks in a session',
        icon: '🏆',
        rarity: 'rare',
        progress: 0,
        target: 1,
        xpReward: 150,
        unlocked: false,
      },
      {
        id: 'adhd-week',
        title: 'ADHD Week Warrior',
        description: 'Use ADHD Focus mode every day for a week',
        icon: '💎',
        rarity: 'epic',
        progress: 0,
        target: 7,
        xpReward: 500,
        unlocked: false,
      },

      // 21-Day Flow Challenge achievements
      {
        id: 'challenge-week1',
        title: 'Challenge Week 1',
        description: 'Complete the Discovery phase of the 21-Day Challenge',
        icon: '🏅',
        rarity: 'rare',
        progress: 0,
        target: 7,
        xpReward: 300,
        unlocked: false,
      },
      {
        id: 'challenge-week2',
        title: 'Challenge Week 2',
        description: 'Complete the Building phase of the 21-Day Challenge',
        icon: '🏆',
        rarity: 'epic',
        progress: 0,
        target: 14,
        xpReward: 500,
        unlocked: false,
      },
      {
        id: 'challenge-master',
        title: 'Flow Master',
        description: 'Complete the entire 21-Day Flow Challenge',
        icon: '👑',
        rarity: 'legendary',
        progress: 0,
        target: 21,
        xpReward: 1000,
        unlocked: false,
      },
    ];
  }

  /**
   * Update achievement progress
   */
  static updateAchievementProgress(
    achievements: Achievement[],
    sessions: Session[],
    streak: number,
    totalMinutes: number,
    userLevel: number
  ): Achievement[] {
    return achievements.map((achievement) => {
      let progress = achievement.progress;

      switch (achievement.id) {
        case 'first-session':
        case '10-sessions':
        case '50-sessions':
        case '100-sessions':
        case '500-sessions':
          progress = sessions.filter((s) => s.completed).length;
          break;

        case 'streak-7':
        case 'streak-30':
        case 'streak-100':
        case 'perfect-month':
          progress = streak;
          break;

        case '10-hours':
        case '50-hours':
        case '200-hours':
          progress = totalMinutes;
          break;

        case 'reach-level-5':
        case 'reach-level-10':
        case 'reach-level-25':
        case 'reach-level-50':
          progress = userLevel;
          break;
      }

      const unlocked = progress >= achievement.target;

      return {
        ...achievement,
        progress: Math.min(progress, achievement.target),
        unlocked,
        unlockedAt: unlocked && !achievement.unlocked ? Date.now() : achievement.unlockedAt,
      };
    });
  }

  /**
   * Update challenge progress
   */
  static updateChallengeProgress(
    challenges: Challenge[],
    todaySessions: Session[],
    weekSessions: Session[]
  ): Challenge[] {
    return challenges.map((challenge) => {
      let progress = 0;

      const relevantSessions = challenge.type === 'daily' ? todaySessions : weekSessions;

      switch (challenge.id) {
        case 'daily-complete-3':
          progress = relevantSessions.filter((s) => s.completed).length;
          break;

        case 'daily-60min':
          progress = relevantSessions.reduce((sum, s) => sum + (s.duration || 0), 0);
          break;

        case 'daily-morning': {
          const morningSessions = relevantSessions.filter((s) => {
            const hour = new Date(s.startTime).getHours();
            return hour < 9 && s.completed;
          });
          progress = morningSessions.length > 0 ? 1 : 0;
          break;
        }

        case 'daily-deep-work': {
          const deepSessions = relevantSessions.filter((s) => s.completed && (s.duration || 0) >= 45);
          progress = deepSessions.length > 0 ? 1 : 0;
          break;
        }

        case 'weekly-streak-7':
          // Count unique days with sessions
          const uniqueDays = new Set(
            weekSessions.map((s) => new Date(s.startTime).toDateString())
          );
          progress = uniqueDays.size;
          break;

        case 'weekly-10-sessions':
          progress = weekSessions.filter((s) => s.completed).length;
          break;

        case 'weekly-5-hours':
          progress = weekSessions.reduce((sum, s) => sum + (s.duration || 0), 0);
          break;
      }

      return {
        ...challenge,
        progress: Math.min(progress, challenge.target),
        completed: progress >= challenge.target,
      };
    });
  }

  /**
   * Persistence
   */
  static async saveGamificationData(data: {
    totalXP: number;
    achievements: Achievement[];
    dailyChallenges: Challenge[];
    weeklyChallenges: Challenge[];
  }) {
    try {
      await AsyncStorage.setItem('gamification', JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save gamification data:', error);
    }
  }

  static async loadGamificationData(): Promise<{
    totalXP: number;
    achievements: Achievement[];
    dailyChallenges: Challenge[];
    weeklyChallenges: Challenge[];
  } | null> {
    try {
      const data = await AsyncStorage.getItem('gamification');
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to load gamification data:', error);
      return null;
    }
  }
}
