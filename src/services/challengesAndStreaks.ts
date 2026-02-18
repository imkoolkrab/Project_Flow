/**
 * Challenges & Streaks System
 * Gamification engine for daily/weekly challenges and streak tracking
 * Designed for maximum retention and engagement (Duolingo-style)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { featureGating, SubscriptionTier } from './featureGating';

// ============================================================================
// TYPES
// ============================================================================

export enum ChallengeDifficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
  EXTREME = 'extreme',
}

export enum ChallengeFrequency {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: ChallengeDifficulty;
  frequency: ChallengeFrequency;
  xpReward: number;
  progress: number;
  target: number;
  completed: boolean;
  expiresAt: number;
  icon: string;
  unlockReward?: string;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastFocusDate: string;
  streakFreezes: number;
  streakFreezeUsedToday: boolean;
}

export interface StreakMilestone {
  days: number;
  title: string;
  badge: string;
  reward: string;
  unlocked: boolean;
}

// ============================================================================
// CHALLENGE TEMPLATES
// ============================================================================

const DAILY_CHALLENGE_TEMPLATES = [
  {
    id: 'daily_focus',
    title: 'Daily Focus',
    description: 'Complete 1 focus session today',
    difficulty: ChallengeDifficulty.EASY,
    target: 1,
    xpReward: 100,
    icon: '🎯',
  },
  {
    id: 'morning_warrior',
    title: 'Morning Warrior',
    description: 'Focus before 10 AM',
    difficulty: ChallengeDifficulty.EASY,
    target: 1,
    xpReward: 150,
    icon: '🌅',
  },
  {
    id: 'pomodoro_master',
    title: 'Pomodoro Master',
    description: 'Complete 4 Pomodoro sessions',
    difficulty: ChallengeDifficulty.MEDIUM,
    target: 4,
    xpReward: 300,
    icon: '🍅',
  },
  {
    id: 'deep_work_warrior',
    title: 'Deep Work Warrior',
    description: 'Complete a 90-minute Deep Work session',
    difficulty: ChallengeDifficulty.MEDIUM,
    target: 1,
    xpReward: 400,
    icon: '💪',
  },
  {
    id: 'flow_state',
    title: 'Enter Flow State',
    description: 'Focus for 120+ minutes today',
    difficulty: ChallengeDifficulty.HARD,
    target: 120,
    xpReward: 500,
    icon: '🌊',
  },
  {
    id: 'triple_threat',
    title: 'Triple Threat',
    description: 'Complete 3 different timer modes today',
    difficulty: ChallengeDifficulty.MEDIUM,
    target: 3,
    xpReward: 350,
    icon: '🎭',
  },
  {
    id: 'early_bird',
    title: 'Early Bird',
    description: 'Start focusing before 7 AM',
    difficulty: ChallengeDifficulty.HARD,
    target: 1,
    xpReward: 400,
    icon: '🐦',
  },
  {
    id: 'night_owl',
    title: 'Night Owl',
    description: 'Focus after 9 PM',
    difficulty: ChallengeDifficulty.MEDIUM,
    target: 1,
    xpReward: 250,
    icon: '🦉',
  },
];

const WEEKLY_CHALLENGE_TEMPLATES = [
  {
    id: 'perfect_week',
    title: 'Perfect Week',
    description: 'Focus every day this week (7/7 days)',
    difficulty: ChallengeDifficulty.HARD,
    target: 7,
    xpReward: 1000,
    icon: '👑',
    unlockReward: 'Perfect Week badge + 7-day Premium trial',
  },
  {
    id: 'power_user',
    title: 'Power User',
    description: 'Complete 20+ sessions this week',
    difficulty: ChallengeDifficulty.HARD,
    target: 20,
    xpReward: 800,
    icon: '⚡',
  },
  {
    id: 'focused_warrior',
    title: 'Focused Warrior',
    description: 'Focus for 10+ hours this week',
    difficulty: ChallengeDifficulty.MEDIUM,
    target: 600, // minutes
    xpReward: 600,
    icon: '🛡️',
  },
  {
    id: 'consistency_king',
    title: 'Consistency King',
    description: 'Focus for 5+ days this week',
    difficulty: ChallengeDifficulty.MEDIUM,
    target: 5,
    xpReward: 500,
    icon: '🔥',
  },
];

const MONTHLY_CHALLENGE_TEMPLATES = [
  {
    id: 'centurion',
    title: 'Centurion',
    description: 'Focus for 100 hours this month',
    difficulty: ChallengeDifficulty.EXTREME,
    target: 6000, // minutes
    xpReward: 5000,
    icon: '💯',
    unlockReward: 'Centurion badge + 20% lifetime discount',
  },
  {
    id: 'marathon_master',
    title: 'Marathon Master',
    description: 'Complete 100+ sessions this month',
    difficulty: ChallengeDifficulty.EXTREME,
    target: 100,
    xpReward: 3000,
    icon: '🏃',
  },
];

// ============================================================================
// STREAK MILESTONES
// ============================================================================

const STREAK_MILESTONES: StreakMilestone[] = [
  {
    days: 3,
    title: '3-Day Streak',
    badge: '🔥',
    reward: 'Habit Starter badge',
    unlocked: false,
  },
  {
    days: 7,
    title: 'Week Warrior',
    badge: '👑',
    reward: 'Week Warrior badge + 7-day Premium trial',
    unlocked: false,
  },
  {
    days: 14,
    title: '2-Week Champion',
    badge: '💪',
    reward: '2-Week Champion badge + 500 XP',
    unlocked: false,
  },
  {
    days: 30,
    title: 'Month Master',
    badge: '🏆',
    reward: 'Month Master badge + 1000 XP',
    unlocked: false,
  },
  {
    days: 50,
    title: '50-Day Legend',
    badge: '⭐',
    reward: '50-Day Legend badge + Premium+ trial',
    unlocked: false,
  },
  {
    days: 100,
    title: 'Centurion',
    badge: '💯',
    reward: 'Centurion badge + Lifetime 10% discount',
    unlocked: false,
  },
  {
    days: 365,
    title: 'Year Master',
    badge: '🎖️',
    reward: 'Year Master badge + Lifetime Premium',
    unlocked: false,
  },
];

// ============================================================================
// CHALLENGES & STREAKS SERVICE
// ============================================================================

class ChallengesAndStreaksService {
  private streakData: StreakData | null = null;
  private activeChallenges: Challenge[] = [];
  private completedChallenges: Challenge[] = [];

  async initialize(): Promise<void> {
    await this.loadStreakData();
    await this.loadChallenges();
    await this.refreshDailyChallenges();
    await this.updateStreak();

    console.log('✅ Challenges & Streaks initialized');
  }

  // --------------------------------------------------------------------------
  // Streak Management
  // --------------------------------------------------------------------------

  async loadStreakData(): Promise<StreakData> {
    try {
      const dataJson = await AsyncStorage.getItem('streak_data');

      if (dataJson) {
        this.streakData = JSON.parse(dataJson);
      } else {
        this.streakData = {
          currentStreak: 0,
          longestStreak: 0,
          lastFocusDate: '',
          streakFreezes: 1, // 1 free freeze per month
          streakFreezeUsedToday: false,
        };

        await this.saveStreakData();
      }

      return this.streakData;
    } catch (error) {
      console.error('Failed to load streak data:', error);
      throw error;
    }
  }

  private async saveStreakData(): Promise<void> {
    if (this.streakData) {
      await AsyncStorage.setItem('streak_data', JSON.stringify(this.streakData));
    }
  }

  async updateStreak(): Promise<{ streakChanged: boolean; milestone?: StreakMilestone }> {
    if (!this.streakData) {
      await this.loadStreakData();
    }

    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();

    if (this.streakData!.lastFocusDate === today) {
      // Already counted today
      return { streakChanged: false };
    }

    const lastDate = this.streakData!.lastFocusDate;

    if (lastDate === yesterday) {
      // Continue streak
      this.streakData!.currentStreak++;
      this.streakData!.lastFocusDate = today;

      if (this.streakData!.currentStreak > this.streakData!.longestStreak) {
        this.streakData!.longestStreak = this.streakData!.currentStreak;
      }

      await this.saveStreakData();

      // Check for milestone
      const milestone = await this.checkStreakMilestone();

      return { streakChanged: true, milestone };
    } else if (lastDate !== '' && lastDate !== today) {
      // Streak broken
      this.streakData!.currentStreak = 1; // Start new streak
      this.streakData!.lastFocusDate = today;

      await this.saveStreakData();

      return { streakChanged: true };
    } else {
      // First session ever
      this.streakData!.currentStreak = 1;
      this.streakData!.longestStreak = 1;
      this.streakData!.lastFocusDate = today;

      await this.saveStreakData();

      return { streakChanged: true };
    }
  }

  private async checkStreakMilestone(): Promise<StreakMilestone | undefined> {
    const currentStreak = this.streakData?.currentStreak || 0;

    for (const milestone of STREAK_MILESTONES) {
      if (milestone.days === currentStreak && !milestone.unlocked) {
        milestone.unlocked = true;
        await this.unlockStreakMilestone(milestone);
        return milestone;
      }
    }

    return undefined;
  }

  private async unlockStreakMilestone(milestone: StreakMilestone): Promise<void> {
    console.log(`🎉 Streak milestone unlocked: ${milestone.title}`);

    // Handle rewards
    if (milestone.days === 7) {
      // Week Warrior: Grant 7-day trial
      await featureGating.startTrial(SubscriptionTier.PREMIUM, 7);
    } else if (milestone.days === 50) {
      // 50-Day Legend: Grant Premium+ trial
      await featureGating.startTrial(SubscriptionTier.PREMIUM_PLUS, 14);
    }

    // Save unlocked milestone
    const milestones = await this.getUnlockedMilestones();
    await AsyncStorage.setItem('unlocked_milestones', JSON.stringify([...milestones, milestone]));
  }

  async getUnlockedMilestones(): Promise<StreakMilestone[]> {
    try {
      const milestonesJson = await AsyncStorage.getItem('unlocked_milestones');
      return milestonesJson ? JSON.parse(milestonesJson) : [];
    } catch (error) {
      return [];
    }
  }

  getCurrentStreak(): number {
    return this.streakData?.currentStreak || 0;
  }

  getLongestStreak(): number {
    return this.streakData?.longestStreak || 0;
  }

  // --------------------------------------------------------------------------
  // Streak Freeze Feature
  // --------------------------------------------------------------------------

  async useStreakFreeze(): Promise<boolean> {
    if (!this.streakData) return false;

    if (this.streakData.streakFreezes <= 0) {
      return false; // No freezes available
    }

    if (this.streakData.streakFreezeUsedToday) {
      return false; // Already used today
    }

    // Use freeze
    this.streakData.streakFreezes--;
    this.streakData.streakFreezeUsedToday = true;
    this.streakData.lastFocusDate = new Date().toDateString(); // Extend streak

    await this.saveStreakData();

    console.log('❄️ Streak freeze used');
    return true;
  }

  canUseStreakFreeze(): boolean {
    return (this.streakData?.streakFreezes || 0) > 0 && !(this.streakData?.streakFreezeUsedToday || false);
  }

  async refillStreakFreezes(): Promise<void> {
    // Called monthly to refill freezes
    if (this.streakData) {
      this.streakData.streakFreezes = 1; // 1 per month for free users
      this.streakData.streakFreezeUsedToday = false;

      // Premium users get more
      const tier = featureGating.getCurrentTier();
      if (tier === SubscriptionTier.PREMIUM) {
        this.streakData.streakFreezes = 3;
      } else if (tier === SubscriptionTier.PREMIUM_PLUS) {
        this.streakData.streakFreezes = 5;
      }

      await this.saveStreakData();
    }
  }

  // --------------------------------------------------------------------------
  // Challenge Management
  // --------------------------------------------------------------------------

  async loadChallenges(): Promise<void> {
    try {
      const challengesJson = await AsyncStorage.getItem('active_challenges');

      if (challengesJson) {
        this.activeChallenges = JSON.parse(challengesJson);
      } else {
        this.activeChallenges = [];
      }

      const completedJson = await AsyncStorage.getItem('completed_challenges');
      this.completedChallenges = completedJson ? JSON.parse(completedJson) : [];
    } catch (error) {
      console.error('Failed to load challenges:', error);
    }
  }

  private async saveChallenges(): Promise<void> {
    await AsyncStorage.setItem('active_challenges', JSON.stringify(this.activeChallenges));
    await AsyncStorage.setItem('completed_challenges', JSON.stringify(this.completedChallenges));
  }

  async refreshDailyChallenges(): Promise<void> {
    const today = new Date().toDateString();
    const lastRefresh = await AsyncStorage.getItem('last_challenge_refresh');

    if (lastRefresh === today) {
      return; // Already refreshed today
    }

    // Remove expired challenges
    this.activeChallenges = this.activeChallenges.filter(c => c.expiresAt > Date.now());

    // Generate new daily challenges (3 random)
    const dailyChallenges = this.generateRandomChallenges(DAILY_CHALLENGE_TEMPLATES, 3, ChallengeFrequency.DAILY);
    this.activeChallenges.push(...dailyChallenges);

    // Check if we need weekly challenges (Monday)
    const dayOfWeek = new Date().getDay();
    if (dayOfWeek === 1) { // Monday
      const weeklyChallenges = this.generateRandomChallenges(WEEKLY_CHALLENGE_TEMPLATES, 2, ChallengeFrequency.WEEKLY);
      this.activeChallenges.push(...weeklyChallenges);
    }

    await this.saveChallenges();
    await AsyncStorage.setItem('last_challenge_refresh', today);

    console.log(`✅ Generated ${dailyChallenges.length} daily challenges`);
  }

  private generateRandomChallenges(
    templates: any[],
    count: number,
    frequency: ChallengeFrequency
  ): Challenge[] {
    const shuffled = [...templates].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, count);

    const expiresAt = frequency === ChallengeFrequency.DAILY
      ? this.getEndOfDay()
      : frequency === ChallengeFrequency.WEEKLY
      ? this.getEndOfWeek()
      : this.getEndOfMonth();

    return selected.map(template => ({
      ...template,
      frequency,
      progress: 0,
      completed: false,
      expiresAt,
    }));
  }

  private getEndOfDay(): number {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    return tomorrow.getTime();
  }

  private getEndOfWeek(): number {
    const nextMonday = new Date();
    nextMonday.setDate(nextMonday.getDate() + (8 - nextMonday.getDay()));
    nextMonday.setHours(0, 0, 0, 0);
    return nextMonday.getTime();
  }

  private getEndOfMonth(): number {
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1, 1);
    nextMonth.setHours(0, 0, 0, 0);
    return nextMonth.getTime();
  }

  // --------------------------------------------------------------------------
  // Challenge Progress
  // --------------------------------------------------------------------------

  async updateChallengeProgress(sessionData: {
    mode: string;
    duration: number;
    completed: boolean;
    startTime: number;
  }): Promise<Challenge[]> {
    const completedChallenges: Challenge[] = [];

    for (const challenge of this.activeChallenges) {
      if (challenge.completed) continue;

      let progressIncrement = 0;

      // Update based on challenge type
      if (challenge.id === 'daily_focus' || challenge.id === 'morning_warrior' || challenge.id === 'early_bird') {
        progressIncrement = 1;
      } else if (challenge.id === 'pomodoro_master' && sessionData.mode === 'pomodoro') {
        progressIncrement = 1;
      } else if (challenge.id === 'deep_work_warrior' && sessionData.mode === 'deep_work') {
        progressIncrement = 1;
      } else if (challenge.id === 'flow_state') {
        progressIncrement = sessionData.duration;
      } else if (challenge.id.includes('perfect_week') || challenge.id.includes('consistency')) {
        // Check if focused today
        progressIncrement = 1; // Once per day
      }

      challenge.progress += progressIncrement;

      if (challenge.progress >= challenge.target && !challenge.completed) {
        challenge.completed = true;
        completedChallenges.push(challenge);

        // Move to completed challenges
        this.completedChallenges.push(challenge);
      }
    }

    await this.saveChallenges();

    return completedChallenges;
  }

  getActiveChallenges(): Challenge[] {
    return this.activeChallenges.filter(c => !c.completed && c.expiresAt > Date.now());
  }

  getCompletedChallenges(): Challenge[] {
    return this.completedChallenges;
  }

  // --------------------------------------------------------------------------
  // Analytics
  // --------------------------------------------------------------------------

  getChallengeStats() {
    const active = this.getActiveChallenges();

    return {
      activeCount: active.length,
      completedToday: this.completedChallenges.filter(
        c => c.expiresAt > Date.now() - 24 * 60 * 60 * 1000
      ).length,
      totalCompleted: this.completedChallenges.length,
      currentStreak: this.getCurrentStreak(),
      longestStreak: this.getLongestStreak(),
      streakFreezesAvailable: this.streakData?.streakFreezes || 0,
    };
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const challengesAndStreaks = new ChallengesAndStreaksService();
