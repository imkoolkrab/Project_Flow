/**
 * AI Types - Core type definitions for the AI engine
 */

import { Session, FocusMode } from '../../types';

// ============================================
// CORE AI TYPES
// ============================================

export interface AIContext {
  sessions: Session[];
  currentTime: Date;
  dayOfWeek: number;
  hourOfDay: number;
  isWeekend: boolean;
  streak: number;
  todayMinutes: number;
  todaySessions: number;
  weeklyMinutes: number;
  monthlyMinutes: number;
  dailyGoal: number;
  lastSessionDate?: Date;
  consecutiveDaysActive: number;
}

export interface UserBehaviorProfile {
  // Time patterns
  peakFocusHours: number[];
  preferredSessionDurations: number[];
  averageSessionDuration: number;
  longestSession: number;

  // Success patterns
  completionRate: number;
  averageFlowScore: number;
  bestPerformingMode: FocusMode;

  // Habit patterns
  consistencyScore: number;
  weekdayVsWeekendRatio: number;
  morningVsEveningRatio: number;

  // Growth trajectory
  weeklyGrowthRate: number;
  isImproving: boolean;
  focusMaturityLevel: 'beginner' | 'developing' | 'intermediate' | 'advanced' | 'expert';

  // Wellness preferences
  preferredBreathingExercise?: string;
  preferredMeditationType?: string;
  preferredAmbientSounds?: string[];
}

export interface FocusPrediction {
  successProbability: number;
  optimalDuration: number;
  optimalMode: FocusMode;
  recommendedStartTime: Date;
  riskFactors: RiskFactor[];
  confidenceScore: number;
  reasoning: string;
}

export interface RiskFactor {
  factor: string;
  impact: 'low' | 'medium' | 'high';
  mitigation: string;
}

// ============================================
// SMART INSIGHTS
// ============================================

export interface AIInsight {
  id: string;
  type: InsightType;
  title: string;
  description: string;
  data?: Record<string, unknown>;
  priority: 'low' | 'medium' | 'high' | 'critical';
  actionable: boolean;
  action?: InsightAction;
  createdAt: Date;
  expiresAt?: Date;
}

export type InsightType =
  | 'pattern_discovery'
  | 'performance_trend'
  | 'habit_formation'
  | 'optimization_opportunity'
  | 'milestone_approaching'
  | 'streak_insight'
  | 'wellness_recommendation'
  | 'goal_adjustment'
  | 'time_optimization'
  | 'anomaly_detected';

export interface InsightAction {
  label: string;
  type: 'start_session' | 'adjust_goal' | 'view_stats' | 'try_wellness' | 'schedule_session';
  payload?: Record<string, unknown>;
}

// ============================================
// ADAPTIVE COACHING
// ============================================

export interface CoachingStrategy {
  tone: 'encouraging' | 'challenging' | 'calm' | 'energetic';
  intensity: 'gentle' | 'moderate' | 'intense';
  focusArea: 'consistency' | 'duration' | 'depth' | 'recovery';
  communicationStyle: 'concise' | 'detailed' | 'motivational' | 'analytical';
}

export interface AdaptiveMessage {
  content: string;
  type: 'motivation' | 'insight' | 'tip' | 'celebration' | 'challenge' | 'reflection';
  emoji: string;
  personalizedReason: string;
  alternatives?: string[];
}

// ============================================
// SMART SCHEDULING
// ============================================

export interface SmartSchedule {
  suggestedSessions: ScheduledSession[];
  dailyOptimalWindows: TimeWindow[];
  weeklyPattern: WeeklyPattern;
  recoveryPeriods: TimeWindow[];
}

export interface ScheduledSession {
  startTime: Date;
  duration: number;
  mode: FocusMode;
  confidence: number;
  reason: string;
}

export interface TimeWindow {
  start: number; // hour (0-23)
  end: number;
  quality: 'optimal' | 'good' | 'acceptable' | 'avoid';
  reason: string;
}

export interface WeeklyPattern {
  monday: TimeWindow[];
  tuesday: TimeWindow[];
  wednesday: TimeWindow[];
  thursday: TimeWindow[];
  friday: TimeWindow[];
  saturday: TimeWindow[];
  sunday: TimeWindow[];
}

// ============================================
// WELLNESS AI
// ============================================

export interface WellnessRecommendation {
  type: 'breathing' | 'meditation' | 'yoga' | 'break' | 'ambient_sound';
  activity: string;
  duration: number;
  reason: string;
  urgency: 'optional' | 'suggested' | 'recommended' | 'important';
  timing: 'before_session' | 'after_session' | 'during_break' | 'anytime';
}

export interface MentalStateEstimate {
  energy: number; // 0-100
  focus: number; // 0-100
  stress: number; // 0-100
  confidence: number; // how confident AI is in this estimate
  basedOn: string[];
}

// ============================================
// GAMIFICATION AI
// ============================================

export interface AchievementPrediction {
  achievementId: string;
  name: string;
  currentProgress: number;
  targetValue: number;
  estimatedUnlockDate: Date;
  daysRemaining: number;
  onTrack: boolean;
  tip: string;
}

export interface ChallengeRecommendation {
  id: string;
  name: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'epic';
  duration: number; // days
  targetMetric: string;
  targetValue: number;
  reward: string;
  personalizedReason: string;
}

// ============================================
// ML MODEL TYPES
// ============================================

export interface ModelWeights {
  timeOfDay: number[];
  dayOfWeek: number[];
  sessionHistory: number[];
  moodFactors: number[];
  streakImpact: number;
  consistencyBonus: number;
}

export interface TrainingData {
  features: number[][];
  labels: number[];
  timestamps: Date[];
}

export interface PredictionResult {
  value: number;
  confidence: number;
  features: Record<string, number>;
}
