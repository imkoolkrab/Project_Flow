/**
 * FlowChallengeService — 21-Day guided focus challenge.
 *
 * Three phases:
 *   Days 1–7:   Discovery (core features, first habits)
 *   Days 8–14:  Building  (wellness, analytics, modes)
 *   Days 15–21: Mastery   (advanced features, social, streaks)
 *
 * Completion reward: special badge + 7-day premium trial.
 * Subsumes the 7-day activation journey if active.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { featureGating, SubscriptionTier } from './featureGating';

// ============================================================================
// TYPES
// ============================================================================

export type ChallengePhase = 'discovery' | 'building' | 'mastery';

export type MissionType =
  | 'complete_session'
  | 'try_mode'
  | 'multi_session'
  | 'wellness_activity'
  | 'duration_goal'
  | 'use_feature'
  | 'break_activity'
  | 'rate_mood'
  | 'social'
  | 'milestone';

export interface FlowChallengeMission {
  day: number;
  id: string;
  phase: ChallengePhase;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  missionType: MissionType;
  targetValue?: number;
  featureUnlock?: string;
}

export interface FlowChallengeProgress {
  startDate: number;
  currentDay: number;
  completedMissions: string[]; // mission IDs
  missedDays: number[];
  totalXPEarned: number;
  isComplete: boolean;
  isActive: boolean;
  lastCompletionDate?: string; // YYYY-MM-DD
}

// ============================================================================
// 21-DAY MISSION CATALOG
// ============================================================================

const CHALLENGE_MISSIONS: FlowChallengeMission[] = [
  // ---- DISCOVERY (Days 1-7) ----
  {
    day: 1, id: 'day1_first_focus', phase: 'discovery',
    title: 'First Focus', description: 'Complete your first focus session.',
    icon: '🎯', xpReward: 100, missionType: 'complete_session',
  },
  {
    day: 2, id: 'day2_second_day', phase: 'discovery',
    title: 'Back for More', description: 'Focus for 2 days in a row.',
    icon: '🔥', xpReward: 150, missionType: 'complete_session',
  },
  {
    day: 3, id: 'day3_try_mode', phase: 'discovery',
    title: 'Mode Explorer', description: 'Try a different focus mode (Pomodoro, Deep Work, etc.).',
    icon: '🧭', xpReward: 150, missionType: 'try_mode',
    featureUnlock: 'Deep Work mode unlocked',
  },
  {
    day: 4, id: 'day4_double_up', phase: 'discovery',
    title: 'Double Up', description: 'Complete 2 focus sessions today.',
    icon: '✌️', xpReward: 200, missionType: 'multi_session', targetValue: 2,
  },
  {
    day: 5, id: 'day5_breathing', phase: 'discovery',
    title: 'Breathe Easy', description: 'Try a breathing exercise after your session.',
    icon: '🌬️', xpReward: 200, missionType: 'wellness_activity',
    featureUnlock: 'Breathing exercises unlocked',
  },
  {
    day: 6, id: 'day6_30min_goal', phase: 'discovery',
    title: '30-Minute Mark', description: 'Accumulate 30+ minutes of focus today.',
    icon: '⏱️', xpReward: 250, missionType: 'duration_goal', targetValue: 30,
  },
  {
    day: 7, id: 'day7_week_one', phase: 'discovery',
    title: 'Week One Champion', description: 'Complete your first week of the challenge!',
    icon: '🏅', xpReward: 400, missionType: 'milestone',
  },

  // ---- BUILDING (Days 8-14) ----
  {
    day: 8, id: 'day8_deep_work', phase: 'building',
    title: 'Deep Diver', description: 'Complete a 45+ minute session.',
    icon: '🤿', xpReward: 250, missionType: 'duration_goal', targetValue: 45,
  },
  {
    day: 9, id: 'day9_ambient_sound', phase: 'building',
    title: 'Sound Focus', description: 'Use ambient sounds during a session.',
    icon: '🎵', xpReward: 200, missionType: 'use_feature',
  },
  {
    day: 10, id: 'day10_triple_session', phase: 'building',
    title: 'Triple Threat', description: 'Complete 3 sessions in one day.',
    icon: '🔱', xpReward: 300, missionType: 'multi_session', targetValue: 3,
  },
  {
    day: 11, id: 'day11_guided_break', phase: 'building',
    title: 'Smart Break', description: 'Take a guided break activity between sessions.',
    icon: '🧘', xpReward: 250, missionType: 'break_activity',
    featureUnlock: 'Full break activity catalog',
  },
  {
    day: 12, id: 'day12_60min_goal', phase: 'building',
    title: 'Hour of Power', description: 'Focus for 60+ minutes total today.',
    icon: '💎', xpReward: 300, missionType: 'duration_goal', targetValue: 60,
  },
  {
    day: 13, id: 'day13_mood_rate', phase: 'building',
    title: 'Self Aware', description: 'Rate your mood after completing a session.',
    icon: '🪞', xpReward: 200, missionType: 'rate_mood',
  },
  {
    day: 14, id: 'day14_week_two', phase: 'building',
    title: 'Two Weeks Strong', description: 'You\'ve reached the halfway mark!',
    icon: '🏆', xpReward: 500, missionType: 'milestone',
    featureUnlock: 'Analytics dashboard unlocked',
  },

  // ---- MASTERY (Days 15-21) ----
  {
    day: 15, id: 'day15_new_profile', phase: 'mastery',
    title: 'Profile Pro', description: 'Try a different focus profile.',
    icon: '⚡', xpReward: 250, missionType: 'try_mode',
  },
  {
    day: 16, id: 'day16_90min_goal', phase: 'mastery',
    title: 'Focus Marathon', description: 'Accumulate 90+ minutes of focus today.',
    icon: '🏃', xpReward: 350, missionType: 'duration_goal', targetValue: 90,
  },
  {
    day: 17, id: 'day17_all_breaks', phase: 'mastery',
    title: 'Break Champion', description: 'Take all suggested breaks in a session.',
    icon: '🏆', xpReward: 300, missionType: 'break_activity',
  },
  {
    day: 18, id: 'day18_quad_session', phase: 'mastery',
    title: 'Quad Focus', description: 'Complete 4 sessions in one day.',
    icon: '🎯', xpReward: 400, missionType: 'multi_session', targetValue: 4,
  },
  {
    day: 19, id: 'day19_analytics', phase: 'mastery',
    title: 'Data Driven', description: 'Check your focus analytics and stats.',
    icon: '📊', xpReward: 200, missionType: 'use_feature',
  },
  {
    day: 20, id: 'day20_share', phase: 'mastery',
    title: 'Inspire Others', description: 'Share your progress or invite a friend.',
    icon: '🌱', xpReward: 300, missionType: 'social',
  },
  {
    day: 21, id: 'day21_complete', phase: 'mastery',
    title: 'Flow Master!', description: 'Complete the 21-Day Flow Challenge!',
    icon: '👑', xpReward: 1000, missionType: 'milestone',
    featureUnlock: 'Flow Master badge + 7-day Premium trial',
  },
];

// ============================================================================
// SERVICE
// ============================================================================

const STORAGE_KEY = 'flow_challenge_progress';

class FlowChallengeServiceClass {
  private progress: FlowChallengeProgress | null = null;

  // --------------------------------------------------------------------------
  // Initialization
  // --------------------------------------------------------------------------

  async initialize(): Promise<void> {
    await this.loadProgress();
  }

  private async loadProgress(): Promise<FlowChallengeProgress | null> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      this.progress = raw ? JSON.parse(raw) : null;
      return this.progress;
    } catch {
      return null;
    }
  }

  private async saveProgress(): Promise<void> {
    if (this.progress) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    }
  }

  // --------------------------------------------------------------------------
  // Challenge Lifecycle
  // --------------------------------------------------------------------------

  /** Start the 21-day challenge. */
  async startChallenge(): Promise<void> {
    this.progress = {
      startDate: Date.now(),
      currentDay: 1,
      completedMissions: [],
      missedDays: [],
      totalXPEarned: 0,
      isComplete: false,
      isActive: true,
    };
    await this.saveProgress();
  }

  /** Abandon/reset the challenge. */
  async resetChallenge(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEY);
    this.progress = null;
  }

  isActive(): boolean {
    return this.progress?.isActive === true && !this.progress.isComplete;
  }

  isComplete(): boolean {
    return this.progress?.isComplete === true;
  }

  getProgress(): FlowChallengeProgress | null {
    return this.progress;
  }

  // --------------------------------------------------------------------------
  // Day Management
  // --------------------------------------------------------------------------

  /** Call on app foreground to update the current day. */
  async updateCurrentDay(): Promise<void> {
    if (!this.progress || !this.progress.isActive) return;

    const daysSinceStart =
      Math.floor((Date.now() - this.progress.startDate) / (24 * 60 * 60 * 1000)) + 1;

    const newDay = Math.min(daysSinceStart, 22); // cap 1 past 21 to detect completion

    // Mark missed days (days where no mission was completed)
    for (let d = this.progress.currentDay; d < newDay; d++) {
      const mission = CHALLENGE_MISSIONS.find((m) => m.day === d);
      if (mission && !this.progress.completedMissions.includes(mission.id)) {
        if (!this.progress.missedDays.includes(d)) {
          this.progress.missedDays.push(d);
        }
      }
    }

    this.progress.currentDay = newDay;

    // Auto-complete if past day 21
    if (newDay > 21 && !this.progress.isComplete) {
      await this.completeChallenge();
    }

    await this.saveProgress();
  }

  // --------------------------------------------------------------------------
  // Mission Queries
  // --------------------------------------------------------------------------

  getAllMissions(): FlowChallengeMission[] {
    return CHALLENGE_MISSIONS;
  }

  getDailyMission(day?: number): FlowChallengeMission | undefined {
    const targetDay = day ?? this.progress?.currentDay ?? 1;
    return CHALLENGE_MISSIONS.find((m) => m.day === targetDay);
  }

  isMissionCompleted(missionId: string): boolean {
    return this.progress?.completedMissions.includes(missionId) ?? false;
  }

  getTodayMission(): FlowChallengeMission | undefined {
    if (!this.progress || !this.progress.isActive) return undefined;
    const day = Math.min(this.progress.currentDay, 21);
    return this.getDailyMission(day);
  }

  getPhaseForDay(day: number): ChallengePhase {
    if (day <= 7) return 'discovery';
    if (day <= 14) return 'building';
    return 'mastery';
  }

  getPhaseProgress(): { discovery: number; building: number; mastery: number } {
    if (!this.progress) return { discovery: 0, building: 0, mastery: 0 };

    const completed = new Set(this.progress.completedMissions);

    const count = (phase: ChallengePhase) =>
      CHALLENGE_MISSIONS.filter(
        (m) => m.phase === phase && completed.has(m.id),
      ).length;

    return {
      discovery: count('discovery'),
      building: count('building'),
      mastery: count('mastery'),
    };
  }

  // --------------------------------------------------------------------------
  // Mission Completion
  // --------------------------------------------------------------------------

  /** Complete a mission by ID. Returns XP earned. */
  async completeMission(missionId: string): Promise<{ xpEarned: number; isPhaseComplete: boolean }> {
    if (!this.progress || this.progress.isComplete) {
      return { xpEarned: 0, isPhaseComplete: false };
    }

    if (this.progress.completedMissions.includes(missionId)) {
      return { xpEarned: 0, isPhaseComplete: false };
    }

    const mission = CHALLENGE_MISSIONS.find((m) => m.id === missionId);
    if (!mission) return { xpEarned: 0, isPhaseComplete: false };

    this.progress.completedMissions.push(missionId);
    this.progress.totalXPEarned += mission.xpReward;
    this.progress.lastCompletionDate = new Date().toISOString().slice(0, 10);

    // Check if phase milestone is completed
    const isPhaseComplete = mission.missionType === 'milestone';

    // Check if day 21 mission completed
    if (missionId === 'day21_complete') {
      await this.completeChallenge();
    }

    await this.saveProgress();
    return { xpEarned: mission.xpReward, isPhaseComplete };
  }

  /** Auto-complete today's mission based on user action. */
  async tryAutoComplete(action: {
    type: MissionType;
    value?: number;
    modeId?: string;
  }): Promise<{ missionId: string; xpEarned: number } | null> {
    if (!this.progress || !this.progress.isActive) return null;

    const today = Math.min(this.progress.currentDay, 21);
    const mission = this.getDailyMission(today);
    if (!mission || this.progress.completedMissions.includes(mission.id)) return null;

    let shouldComplete = false;

    switch (mission.missionType) {
      case 'complete_session':
        shouldComplete = action.type === 'complete_session';
        break;
      case 'try_mode':
        shouldComplete = action.type === 'try_mode' || action.type === 'complete_session';
        break;
      case 'multi_session':
        shouldComplete =
          action.type === 'multi_session' &&
          (action.value ?? 0) >= (mission.targetValue ?? 2);
        break;
      case 'duration_goal':
        shouldComplete =
          action.type === 'duration_goal' &&
          (action.value ?? 0) >= (mission.targetValue ?? 30);
        break;
      case 'wellness_activity':
        shouldComplete = action.type === 'wellness_activity';
        break;
      case 'break_activity':
        shouldComplete = action.type === 'break_activity';
        break;
      case 'use_feature':
        shouldComplete = action.type === 'use_feature';
        break;
      case 'rate_mood':
        shouldComplete = action.type === 'rate_mood';
        break;
      case 'social':
        shouldComplete = action.type === 'social';
        break;
      case 'milestone':
        // Milestones auto-complete if the user has reached this day
        shouldComplete = action.type === 'complete_session';
        break;
    }

    if (shouldComplete) {
      const { xpEarned } = await this.completeMission(mission.id);
      return { missionId: mission.id, xpEarned };
    }

    return null;
  }

  // --------------------------------------------------------------------------
  // Challenge Completion
  // --------------------------------------------------------------------------

  private async completeChallenge(): Promise<void> {
    if (!this.progress) return;

    this.progress.isComplete = true;
    this.progress.isActive = false;

    // Award 7-day premium trial
    try {
      await featureGating.startTrial(SubscriptionTier.PREMIUM, 7);
    } catch {
      // Silently fail if trial can't be started
    }

    await this.saveProgress();
  }

  // --------------------------------------------------------------------------
  // Stats
  // --------------------------------------------------------------------------

  getChallengeStats(): {
    completedCount: number;
    totalMissions: number;
    progressPercent: number;
    totalXP: number;
    currentStreak: number;
    longestStreak: number;
  } {
    if (!this.progress) {
      return {
        completedCount: 0,
        totalMissions: 21,
        progressPercent: 0,
        totalXP: 0,
        currentStreak: 0,
        longestStreak: 0,
      };
    }

    const completed = this.progress.completedMissions.length;

    // Calculate streaks from completed missions
    let currentStreak = 0;
    let longestStreak = 0;
    let streak = 0;
    for (let d = 1; d <= 21; d++) {
      const mission = CHALLENGE_MISSIONS.find((m) => m.day === d);
      if (mission && this.progress.completedMissions.includes(mission.id)) {
        streak++;
        longestStreak = Math.max(longestStreak, streak);
      } else if (d <= this.progress.currentDay) {
        streak = 0;
      }
    }
    currentStreak = streak;

    return {
      completedCount: completed,
      totalMissions: 21,
      progressPercent: Math.round((completed / 21) * 100),
      totalXP: this.progress.totalXPEarned,
      currentStreak,
      longestStreak,
    };
  }
}

// ============================================================================
// SINGLETON
// ============================================================================

export const flowChallengeService = new FlowChallengeServiceClass();
