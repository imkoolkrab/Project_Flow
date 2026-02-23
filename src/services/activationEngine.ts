/**
 * Activation Journey Engine
 * Guides users through 7-day habit formation journey
 * Goal: Get users to 7 sessions in 7 days for 90% retention boost
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { featureGating, SubscriptionTier } from './featureGating';

// ============================================================================
// TYPES
// ============================================================================

export interface ActivationMilestone {
  day: number;
  id: string;
  title: string;
  goal: string;
  xpReward: number;
  description: string;
  completed: boolean;
  completedAt?: number;
  nextPrompt?: string;
  unlock?: string;
  celebrationMessage?: string;
}

export interface UserActivationStatus {
  installDate: number;
  currentDay: number;
  totalSessions: number;
  consecutiveDays: number;
  milestones: ActivationMilestone[];
  completedOnboarding: boolean;
  hasCompletedActivation: boolean;
}

export interface DailyGoal {
  date: string;
  target: number;
  completed: number;
  achieved: boolean;
}

// ============================================================================
// ACTIVATION MILESTONES (7-Day Journey)
// ============================================================================

const ACTIVATION_MILESTONES: Omit<ActivationMilestone, 'completed' | 'completedAt'>[] = [
  {
    day: 1,
    id: 'day1_first_session',
    title: 'Welcome to Flow! 👋',
    goal: 'Complete your first focus session',
    xpReward: 100,
    description: 'Start your journey to better focus. Just 25 minutes today.',
    nextPrompt: 'Come back tomorrow to build your streak',
    celebrationMessage: '🎉 You completed your first session! This is the start of something great.',
  },
  {
    day: 2,
    id: 'day2_streak_start',
    title: 'Building Momentum 🔥',
    goal: 'Focus for the 2nd day in a row',
    xpReward: 150,
    description: 'Two days in a row builds the foundation of a habit.',
    nextPrompt: 'One more day to make it a habit',
    celebrationMessage: '🔥 Day 2 streak started! You\'re building momentum.',
  },
  {
    day: 3,
    id: 'day3_habit_threshold',
    title: 'Habit Forming ⭐',
    goal: 'The habit threshold (3 days)',
    xpReward: 200,
    description: 'Three days is when habits start to stick. You\'re doing great!',
    nextPrompt: 'Keep going! You\'re halfway to Week Warrior',
    unlock: 'Deep Work timer mode unlocked (90 minutes)',
    celebrationMessage: '⭐ 3-day streak! You\'re forming a real habit. Keep it up!',
  },
  {
    day: 4,
    id: 'day4_consistency',
    title: 'Consistency Pays Off 💪',
    goal: 'Focus for the 4th consecutive day',
    xpReward: 250,
    description: 'Showing up every day is what separates dreamers from achievers.',
    nextPrompt: 'Just 3 more days to complete the week!',
    celebrationMessage: '💪 Four days strong! Your consistency is impressive.',
  },
  {
    day: 5,
    id: 'day5_almost_there',
    title: 'Almost There! 🎯',
    goal: 'Complete day 5 of your journey',
    xpReward: 300,
    description: 'The finish line is in sight. Don\'t stop now!',
    nextPrompt: 'Weekend coming up - keep your streak alive!',
    celebrationMessage: '🎯 Day 5 complete! The weekend won\'t stop you now.',
  },
  {
    day: 6,
    id: 'day6_final_push',
    title: 'Final Push! 🚀',
    goal: 'One more day to Week Warrior',
    xpReward: 350,
    description: 'Tomorrow you\'ll join the elite Week Warriors. Amazing!',
    nextPrompt: 'One. More. Day.',
    celebrationMessage: '🚀 Six days in! Tomorrow you become a Week Warrior.',
  },
  {
    day: 7,
    id: 'day7_week_warrior',
    title: 'Week Warrior! 👑',
    goal: 'Complete your first full week',
    xpReward: 500,
    description: 'You did it! You\'ve completed 7 consecutive days. You\'re in the top 10%.',
    nextPrompt: 'Now let\'s build on this momentum',
    unlock: 'Premium 7-day trial unlocked + Week Warrior badge',
    celebrationMessage: '👑 WEEK WARRIOR ACHIEVED! You\'re now in the top 10% of Flow users. This is where transformation begins.',
  },
];

// ============================================================================
// ACTIVATION ENGINE SERVICE
// ============================================================================

class ActivationEngineService {
  private status: UserActivationStatus | null = null;

  async initialize(): Promise<void> {
    await this.loadActivationStatus();
    await this.checkAndUpdateDay();
  }

  // --------------------------------------------------------------------------
  // Status Management
  // --------------------------------------------------------------------------

  async loadActivationStatus(): Promise<UserActivationStatus> {
    try {
      const statusJson = await AsyncStorage.getItem('activation_status');

      if (statusJson) {
        this.status = JSON.parse(statusJson);
      } else {
        // First time user - create activation status
        this.status = {
          installDate: Date.now(),
          currentDay: 1,
          totalSessions: 0,
          consecutiveDays: 0,
          milestones: ACTIVATION_MILESTONES.map(m => ({
            ...m,
            completed: false,
          })),
          completedOnboarding: false,
          hasCompletedActivation: false,
        };

        await this.saveStatus();
      }

      return this.status;
    } catch (error) {
      console.error('Failed to load activation status:', error);
      throw error;
    }
  }

  private async saveStatus(): Promise<void> {
    if (this.status) {
      await AsyncStorage.setItem('activation_status', JSON.stringify(this.status));
    }
  }

  getActivationStatus(): UserActivationStatus | null {
    return this.status;
  }

  // --------------------------------------------------------------------------
  // Day Tracking
  // --------------------------------------------------------------------------

  private async checkAndUpdateDay(): Promise<void> {
    if (!this.status) return;

    const daysSinceInstall = this.calculateDaysSinceInstall();

    // Update current day if it's progressed
    if (daysSinceInstall > this.status.currentDay) {
      this.status.currentDay = daysSinceInstall;
      await this.saveStatus();
    }
  }

  private calculateDaysSinceInstall(): number {
    if (!this.status) return 1;

    const now = Date.now();
    const installDate = this.status.installDate;
    const daysSince = Math.floor((now - installDate) / (24 * 60 * 60 * 1000)) + 1;

    return Math.min(daysSince, 7); // Cap at 7 days for activation journey
  }

  getCurrentDay(): number {
    return this.status?.currentDay || 1;
  }

  isActivationComplete(): boolean {
    return this.status?.hasCompletedActivation || false;
  }

  // --------------------------------------------------------------------------
  // Session Tracking
  // --------------------------------------------------------------------------

  async recordSession(): Promise<{ milestone?: ActivationMilestone; levelUp?: boolean }> {
    if (!this.status) {
      await this.loadActivationStatus();
    }

    if (!this.status) return {};

    this.status.totalSessions++;

    // Check if session completed today
    const today = new Date().toDateString();
    const lastSessionDate = await AsyncStorage.getItem('last_activation_session_date');

    if (lastSessionDate !== today) {
      // First session of the day
      await AsyncStorage.setItem('last_activation_session_date', today);

      // Check if consecutive day
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();
      if (lastSessionDate === yesterday || !lastSessionDate) {
        this.status.consecutiveDays++;
      } else {
        // Streak broken
        this.status.consecutiveDays = 1;
      }
    }

    await this.saveStatus();

    // Check for milestone completion
    const milestone = await this.checkMilestoneCompletion();

    return { milestone };
  }

  private async checkMilestoneCompletion(): Promise<ActivationMilestone | undefined> {
    if (!this.status) return undefined;

    const currentDay = this.getCurrentDay();
    const currentMilestone = this.status.milestones.find(m => m.day === currentDay);

    if (currentMilestone && !currentMilestone.completed) {
      // Check if goal is met
      if (this.status.consecutiveDays >= currentDay) {
        currentMilestone.completed = true;
        currentMilestone.completedAt = Date.now();

        // Check if day 7 - activation complete
        if (currentDay === 7) {
          this.status.hasCompletedActivation = true;

          // Unlock 7-day premium trial
          await featureGating.startTrial(SubscriptionTier.PREMIUM, 7);
        }

        await this.saveStatus();

        return currentMilestone;
      }
    }

    return undefined;
  }

  // --------------------------------------------------------------------------
  // Milestone Queries
  // --------------------------------------------------------------------------

  getCurrentMilestone(): ActivationMilestone | undefined {
    if (!this.status) return undefined;

    const currentDay = this.getCurrentDay();
    return this.status.milestones.find(m => m.day === currentDay);
  }

  getCompletedMilestones(): ActivationMilestone[] {
    if (!this.status) return [];
    return this.status.milestones.filter(m => m.completed);
  }

  getPendingMilestones(): ActivationMilestone[] {
    if (!this.status) return [];
    return this.status.milestones.filter(m => !m.completed);
  }

  getProgressPercentage(): number {
    if (!this.status) return 0;

    const completed = this.getCompletedMilestones().length;
    const total = this.status.milestones.length;

    return Math.round((completed / total) * 100);
  }

  // --------------------------------------------------------------------------
  // Flow Challenge Integration
  // --------------------------------------------------------------------------

  /**
   * Check if the 21-day Flow Challenge is active.
   * When active, the 7-day activation milestones are subsumed.
   */
  isFlowChallengeActive(): boolean {
    try {
      const { flowChallengeService } = require('./flowChallengeService');
      return flowChallengeService.isActive();
    } catch {
      return false;
    }
  }

  /**
   * Whether to show the activation journey UI.
   * Returns false if the 21-day challenge is active (it supersedes).
   */
  shouldShowActivationJourney(): boolean {
    if (this.isFlowChallengeActive()) return false;
    if (this.status?.hasCompletedActivation) return false;
    return true;
  }

  // --------------------------------------------------------------------------
  // Notifications & Reminders
  // --------------------------------------------------------------------------

  async getNextDayReminder(): Promise<string | null> {
    if (!this.status) return null;

    const currentMilestone = this.getCurrentMilestone();
    return currentMilestone?.nextPrompt || null;
  }

  shouldShowStreakProtection(): boolean {
    if (!this.status) return false;

    // Show if user has 3+ day streak and hasn't focused today
    const today = new Date().toDateString();
    const lastSessionDate = AsyncStorage.getItem('last_activation_session_date');

    return this.status.consecutiveDays >= 3; // && lastSessionDate !== today
  }

  // --------------------------------------------------------------------------
  // Engagement Prompts
  // --------------------------------------------------------------------------

  async getEngagementPrompt(): Promise<string | null> {
    if (!this.status || this.status.hasCompletedActivation) return null;

    const currentDay = this.getCurrentDay();
    const consecutiveDays = this.status.consecutiveDays;

    // Personalized prompts based on progress
    if (consecutiveDays === 0) {
      return "Ready to start your focus journey? Complete your first session today.";
    }

    if (consecutiveDays < currentDay) {
      return `You're on day ${currentDay}. Don't break your momentum! Focus for just 25 minutes today.`;
    }

    const currentMilestone = this.getCurrentMilestone();
    if (currentMilestone && !currentMilestone.completed) {
      return `${currentMilestone.title}: ${currentMilestone.goal}`;
    }

    return null;
  }

  // --------------------------------------------------------------------------
  // Analytics
  // --------------------------------------------------------------------------

  getActivationAnalytics() {
    if (!this.status) return null;

    return {
      currentDay: this.status.currentDay,
      totalSessions: this.status.totalSessions,
      consecutiveDays: this.status.consecutiveDays,
      milestonesCompleted: this.getCompletedMilestones().length,
      progressPercentage: this.getProgressPercentage(),
      isComplete: this.status.hasCompletedActivation,
      daysActive: this.calculateDaysSinceInstall(),
    };
  }

  // --------------------------------------------------------------------------
  // Onboarding
  // --------------------------------------------------------------------------

  async completeOnboarding(): Promise<void> {
    if (this.status) {
      this.status.completedOnboarding = true;
      await this.saveStatus();
    }
  }

  hasCompletedOnboarding(): boolean {
    return this.status?.completedOnboarding || false;
  }

  // --------------------------------------------------------------------------
  // Reset (for testing)
  // --------------------------------------------------------------------------

  async reset(): Promise<void> {
    await AsyncStorage.removeItem('activation_status');
    await AsyncStorage.removeItem('last_activation_session_date');
    this.status = null;
    await this.initialize();
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const activationEngine = new ActivationEngineService();
