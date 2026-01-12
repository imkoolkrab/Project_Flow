/**
 * AI Personalization Engine
 * Deep learning-style personalization for hyper-individualized experiences
 */

import { Session, FocusMode } from '../../types';
import {
  AIContext,
  UserBehaviorProfile,
  WellnessRecommendation,
  MentalStateEstimate,
} from './types';
import { analyzeUserBehavior } from './smartPredictor';
import { estimateMentalState } from './adaptiveEngine';

// ============================================
// USER PERSONALITY PROFILING
// ============================================

export type PersonalityType =
  | 'achiever'      // Goal-oriented, loves tracking progress
  | 'explorer'      // Curious, tries different techniques
  | 'socializer'    // Motivated by community and sharing
  | 'competitor'    // Loves challenges and leaderboards
  | 'zen_master'    // Prefers calm, mindful experiences
  | 'optimizer'     // Data-driven, seeks peak performance
  | 'night_owl'     // Most productive late in day
  | 'early_bird';   // Most productive early morning

export interface PersonalityProfile {
  primaryType: PersonalityType;
  secondaryType: PersonalityType;
  traits: PersonalityTrait[];
  motivationDrivers: MotivationDriver[];
  preferredRewards: RewardType[];
  communicationPreference: CommunicationStyle;
  adaptationLevel: number; // 0-1, how much personalization to apply
}

export interface PersonalityTrait {
  trait: string;
  strength: number; // 0-100
  basedOn: string;
}

export type MotivationDriver =
  | 'streak_maintenance'
  | 'goal_achievement'
  | 'personal_growth'
  | 'competition'
  | 'routine_building'
  | 'stress_relief'
  | 'productivity'
  | 'mindfulness'
  | 'health_wellness';

export type RewardType =
  | 'badges'
  | 'xp_points'
  | 'streaks'
  | 'insights'
  | 'level_ups'
  | 'unlocks'
  | 'celebrations'
  | 'quiet_acknowledgment';

export type CommunicationStyle =
  | 'concise'        // Short, to the point
  | 'detailed'       // Full explanations
  | 'motivational'   // Encouraging language
  | 'analytical'     // Data-focused
  | 'playful'        // Fun and casual
  | 'zen';           // Calm and minimal

/**
 * Analyze user behavior to determine personality type
 */
export function analyzePersonality(
  sessions: Session[],
  profile: UserBehaviorProfile,
  context: AIContext
): PersonalityProfile {
  const traits: PersonalityTrait[] = [];
  let primaryType: PersonalityType = 'achiever';
  let secondaryType: PersonalityType = 'optimizer';
  const motivationDrivers: MotivationDriver[] = [];
  const preferredRewards: RewardType[] = [];

  // Analyze session patterns for personality signals
  const sessionVariety = calculateSessionVariety(sessions);
  const challengeAffinity = calculateChallengeAffinity(sessions, profile);
  const wellnessUsage = calculateWellnessUsage(sessions);
  const consistencyPattern = profile.consistencyScore;
  const timeOfDayPattern = analyzeTimePattern(profile);

  // Determine primary personality type
  if (challengeAffinity > 0.7) {
    primaryType = 'competitor';
    traits.push({ trait: 'Competitive Spirit', strength: challengeAffinity * 100, basedOn: 'Challenge completion rate' });
    motivationDrivers.push('competition');
    preferredRewards.push('badges', 'xp_points');
  } else if (wellnessUsage > 0.6) {
    primaryType = 'zen_master';
    traits.push({ trait: 'Mindfulness Focus', strength: wellnessUsage * 100, basedOn: 'Wellness activity usage' });
    motivationDrivers.push('mindfulness', 'stress_relief');
    preferredRewards.push('quiet_acknowledgment', 'insights');
  } else if (sessionVariety > 0.7) {
    primaryType = 'explorer';
    traits.push({ trait: 'Curiosity', strength: sessionVariety * 100, basedOn: 'Mode and duration variety' });
    motivationDrivers.push('personal_growth');
    preferredRewards.push('unlocks', 'insights');
  } else if (consistencyPattern > 0.8) {
    primaryType = 'achiever';
    traits.push({ trait: 'Goal Orientation', strength: consistencyPattern * 100, basedOn: 'Session consistency' });
    motivationDrivers.push('goal_achievement', 'streak_maintenance');
    preferredRewards.push('streaks', 'level_ups');
  } else if (profile.averageFlowScore > 4) {
    primaryType = 'optimizer';
    traits.push({ trait: 'Peak Performance', strength: profile.averageFlowScore * 20, basedOn: 'Flow scores' });
    motivationDrivers.push('productivity');
    preferredRewards.push('insights', 'celebrations');
  }

  // Determine secondary type based on time patterns
  if (timeOfDayPattern === 'morning') {
    secondaryType = 'early_bird';
    traits.push({ trait: 'Morning Energy', strength: 80, basedOn: 'Peak focus hours' });
  } else if (timeOfDayPattern === 'evening') {
    secondaryType = 'night_owl';
    traits.push({ trait: 'Evening Focus', strength: 80, basedOn: 'Peak focus hours' });
  }

  // Communication preference based on profile
  let communicationPreference: CommunicationStyle = 'concise';
  if (primaryType === 'zen_master') {
    communicationPreference = 'zen';
  } else if (primaryType === 'optimizer') {
    communicationPreference = 'analytical';
  } else if (primaryType === 'competitor') {
    communicationPreference = 'motivational';
  } else if (primaryType === 'explorer') {
    communicationPreference = 'playful';
  }

  // Calculate adaptation level
  const dataPoints = sessions.length;
  const adaptationLevel = Math.min(1, dataPoints / 50); // Full personalization after 50 sessions

  return {
    primaryType,
    secondaryType,
    traits,
    motivationDrivers,
    preferredRewards,
    communicationPreference,
    adaptationLevel,
  };
}

function calculateSessionVariety(sessions: Session[]): number {
  if (sessions.length < 5) return 0.5;
  const modes = new Set(sessions.map(s => s.mode));
  const durations = new Set(sessions.map(s => Math.floor(s.duration / 10) * 10));
  return Math.min(1, (modes.size + durations.size) / 10);
}

function calculateChallengeAffinity(sessions: Session[], profile: UserBehaviorProfile): number {
  // Users who push beyond average duration have challenge affinity
  const pushSessions = sessions.filter(s => s.duration > profile.averageSessionDuration * 1.2);
  return sessions.length > 0 ? pushSessions.length / sessions.length : 0;
}

function calculateWellnessUsage(sessions: Session[]): number {
  // Simulated - would check wellness activity logs
  return 0.3;
}

function analyzeTimePattern(profile: UserBehaviorProfile): 'morning' | 'afternoon' | 'evening' {
  const morningHours = profile.peakFocusHours.filter(h => h >= 5 && h < 12).length;
  const afternoonHours = profile.peakFocusHours.filter(h => h >= 12 && h < 17).length;
  const eveningHours = profile.peakFocusHours.filter(h => h >= 17 || h < 5).length;

  if (morningHours >= afternoonHours && morningHours >= eveningHours) return 'morning';
  if (eveningHours >= afternoonHours) return 'evening';
  return 'afternoon';
}

// ============================================
// ADAPTIVE CONTENT PERSONALIZATION
// ============================================

export interface PersonalizedContent {
  greeting: string;
  motivation: string;
  insight: string;
  recommendation: PersonalizedRecommendation;
  celebration?: string;
  challenge?: PersonalizedChallenge;
}

export interface PersonalizedRecommendation {
  type: 'session' | 'wellness' | 'break' | 'goal_adjustment';
  title: string;
  description: string;
  reason: string;
  confidence: number;
  parameters?: Record<string, unknown>;
}

export interface PersonalizedChallenge {
  title: string;
  description: string;
  duration: string;
  difficulty: 'easy' | 'medium' | 'hard';
  reward: string;
  personalReason: string;
}

/**
 * Generate personalized content based on user profile
 */
export function generatePersonalizedContent(
  context: AIContext,
  profile: UserBehaviorProfile,
  personality: PersonalityProfile,
  mentalState: MentalStateEstimate
): PersonalizedContent {
  const timeOfDay = getTimeOfDay(context.hourOfDay);
  const greeting = generatePersonalizedGreeting(context, personality, timeOfDay);
  const motivation = generatePersonalizedMotivation(context, profile, personality);
  const insight = generatePersonalizedInsight(context, profile, personality);
  const recommendation = generatePersonalizedRecommendation(context, profile, personality, mentalState);

  const content: PersonalizedContent = {
    greeting,
    motivation,
    insight,
    recommendation,
  };

  // Add celebration for milestones
  if (shouldCelebrate(context, profile)) {
    content.celebration = generateCelebration(context, personality);
  }

  // Add challenge for competitive types
  if (personality.primaryType === 'competitor' || personality.motivationDrivers.includes('competition')) {
    content.challenge = generatePersonalizedChallenge(context, profile, personality);
  }

  return content;
}

function getTimeOfDay(hour: number): 'morning' | 'afternoon' | 'evening' | 'night' {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

function generatePersonalizedGreeting(
  context: AIContext,
  personality: PersonalityProfile,
  timeOfDay: string
): string {
  const greetings: Record<PersonalityType, Record<string, string[]>> = {
    achiever: {
      morning: ["Ready to crush your goals today?", "New day, new achievements await.", "Let's build on yesterday's success."],
      afternoon: ["Peak performance time.", "Your focus zone awaits.", "Time to make progress."],
      evening: ["Evening focus session?", "Finish strong today.", "One more push before rest."],
      night: ["Night owl productivity mode.", "Quiet hours, deep focus.", "The night is yours."],
    },
    explorer: {
      morning: ["What will you discover today?", "A fresh canvas for focus.", "Adventure in focus awaits."],
      afternoon: ["Explore new productivity depths.", "Time for a focus journey.", "Let curiosity guide you."],
      evening: ["Evening exploration time.", "Discover your evening flow.", "New territories await."],
      night: ["Night discovery mode.", "The quiet reveals insights.", "Explore the stillness."],
    },
    competitor: {
      morning: ["Game on! Let's beat yesterday.", "Champions train in the morning.", "Time to level up."],
      afternoon: ["Competition awaits.", "Show them what you've got.", "Your personal best is calling."],
      evening: ["Evening power session?", "One more round?", "Finish ahead of the pack."],
      night: ["Night mode: activated.", "While others sleep, you conquer.", "Earn that late-night edge."],
    },
    zen_master: {
      morning: ["Peace and presence await.", "Begin with intention.", "Breathe. Focus. Flow."],
      afternoon: ["Find your center.", "Stillness brings clarity.", "Your calm awaits."],
      evening: ["Evening tranquility.", "Settle into focus.", "The mind settles like water."],
      night: ["Night's quiet embrace.", "Deep stillness, deep focus.", "In silence, wisdom."],
    },
    optimizer: {
      morning: ["Peak performance window open.", "Optimal conditions detected.", "Your best hours begin."],
      afternoon: ["Efficiency mode: engaged.", "Maximize your afternoon.", "Data says: it's time."],
      evening: ["Evening optimization time.", "Efficient focus ahead.", "Make every minute count."],
      night: ["Late shift: optimized.", "Night efficiency mode.", "Strategic focus time."],
    },
    socializer: {
      morning: ["Your focus community is active!", "Join thousands focusing now.", "Be part of the movement."],
      afternoon: ["The afternoon focus wave.", "Others are counting on you.", "Community focus time."],
      evening: ["Evening focus party!", "Your friends are focusing too.", "Together we focus."],
      night: ["Night crew checking in.", "Late-night focus club.", "You're not alone tonight."],
    },
    night_owl: {
      morning: ["Morning... your warm-up round.", "Ease into the day.", "Building toward your peak."],
      afternoon: ["Getting into your zone.", "Energy building.", "Almost prime time."],
      evening: ["Your power hours begin!", "This is your time.", "Peak performance incoming."],
      night: ["You're in your element!", "Night is where you shine.", "Maximum power engaged."],
    },
    early_bird: {
      morning: ["Your peak hours are NOW!", "Maximum power mode!", "This is your time to shine."],
      afternoon: ["Riding the morning momentum.", "Sustained excellence.", "Keep the flow going."],
      evening: ["Winding down gracefully.", "Evening cool-down.", "Rest is earned."],
      night: ["Rest well, champion.", "Tomorrow's victories start with tonight's rest.", "Recharge mode."],
    },
  };

  const typeGreetings = greetings[personality.primaryType] || greetings.achiever;
  const timeGreetings = typeGreetings[timeOfDay] || typeGreetings.morning;
  return timeGreetings[Math.floor(Math.random() * timeGreetings.length)];
}

function generatePersonalizedMotivation(
  context: AIContext,
  profile: UserBehaviorProfile,
  personality: PersonalityProfile
): string {
  const motivations: Record<MotivationDriver, string[]> = {
    streak_maintenance: [
      `Your ${context.streak}-day streak is fire! Keep it alive.`,
      `${context.streak} days strong. Don't break the chain!`,
      `Day ${context.streak} of your focus journey continues.`,
    ],
    goal_achievement: [
      `${Math.round((context.todayMinutes / context.dailyGoal) * 100)}% of daily goal reached.`,
      `${context.dailyGoal - context.todayMinutes} minutes from today's goal.`,
      "Every session brings you closer to your goals.",
    ],
    personal_growth: [
      "Each session rewires your brain for deeper focus.",
      "You're literally building focus muscle right now.",
      "Growth happens one session at a time.",
    ],
    competition: [
      "Top performers hit 45 minutes. You've got this.",
      "Challenge accepted? Beat your best.",
      "Rise in the ranks with every session.",
    ],
    routine_building: [
      "Consistency compounds. You're proof.",
      "Building habits that last a lifetime.",
      "Same time, same focus, unstoppable.",
    ],
    stress_relief: [
      "Focus as meditation. Calm as productivity.",
      "Let the session melt away the stress.",
      "Deep focus, deep peace.",
    ],
    productivity: [
      "Maximum output mode engaged.",
      "Efficiency is your superpower.",
      "Make every minute count.",
    ],
    mindfulness: [
      "Present moment, powerful focus.",
      "Awareness is the first step to mastery.",
      "Mind fully here, fully now.",
    ],
    health_wellness: [
      "Focus sessions boost cognitive health.",
      "Your brain thanks you for this session.",
      "Mental fitness in progress.",
    ],
  };

  const primaryDriver = personality.motivationDrivers[0] || 'goal_achievement';
  const driverMotivations = motivations[primaryDriver];
  return driverMotivations[Math.floor(Math.random() * driverMotivations.length)];
}

function generatePersonalizedInsight(
  context: AIContext,
  profile: UserBehaviorProfile,
  personality: PersonalityProfile
): string {
  const insights: string[] = [];

  // Time-based insights
  if (profile.peakFocusHours.includes(context.hourOfDay)) {
    insights.push(`You're in your peak focus window (${context.hourOfDay}:00). Success rate: ${Math.round(profile.completionRate * 100)}%`);
  }

  // Pattern insights
  if (profile.morningVsEveningRatio > 1.5) {
    insights.push("Your morning sessions outperform evenings by 50%. Schedule accordingly.");
  } else if (profile.morningVsEveningRatio < 0.67) {
    insights.push("You're an evening focus champion. Your best work happens after sunset.");
  }

  // Progress insights
  if (profile.isImproving) {
    insights.push(`Your focus is improving! Weekly growth: +${Math.round(profile.weeklyGrowthRate * 100)}%`);
  }

  // Personality-specific insights
  if (personality.primaryType === 'optimizer') {
    insights.push(`Optimal session length for you: ${Math.round(profile.averageSessionDuration)} minutes.`);
  } else if (personality.primaryType === 'competitor') {
    insights.push(`Your longest session: ${profile.longestSession} minutes. Ready to beat it?`);
  }

  return insights[Math.floor(Math.random() * insights.length)] || "Every session builds your focus capacity.";
}

function generatePersonalizedRecommendation(
  context: AIContext,
  profile: UserBehaviorProfile,
  personality: PersonalityProfile,
  mentalState: MentalStateEstimate
): PersonalizedRecommendation {
  // High stress recommendation
  if (mentalState.stress > 60) {
    return {
      type: 'wellness',
      title: 'Stress Relief First',
      description: personality.primaryType === 'zen_master'
        ? 'A 5-minute breathing exercise to center yourself'
        : 'Quick stress reset before diving in',
      reason: 'Your stress indicators suggest a brief calm-down would improve focus',
      confidence: 0.85,
      parameters: { activity: 'breathing', duration: 5 },
    };
  }

  // Low energy recommendation
  if (mentalState.energy < 40) {
    return {
      type: 'session',
      title: 'Gentle Start',
      description: 'A shorter, manageable session to build momentum',
      reason: 'Your energy levels suggest starting light',
      confidence: 0.8,
      parameters: { duration: 15, mode: 'quick' },
    };
  }

  // High energy, high focus - perfect conditions
  if (mentalState.energy > 70 && mentalState.focus > 70) {
    return {
      type: 'session',
      title: 'Deep Dive Time',
      description: 'Conditions are optimal for a deep focus session',
      reason: 'Your mental state is primed for peak performance',
      confidence: 0.9,
      parameters: { duration: 45, mode: 'deep' },
    };
  }

  // Default recommendation based on personality
  const defaultDuration = profile.preferredSessionDurations[0] || 25;
  return {
    type: 'session',
    title: personality.primaryType === 'competitor' ? 'Challenge Session' : 'Focus Session',
    description: `Your personalized ${defaultDuration}-minute session`,
    reason: 'Based on your typical success patterns',
    confidence: 0.75,
    parameters: { duration: defaultDuration, mode: profile.bestPerformingMode },
  };
}

function shouldCelebrate(context: AIContext, profile: UserBehaviorProfile): boolean {
  // Celebrate milestones
  if (context.streak === 7 || context.streak === 21 || context.streak === 30 || context.streak === 100) {
    return true;
  }
  if (context.todayMinutes >= context.dailyGoal && context.todaySessions === 1) {
    return true;
  }
  return false;
}

function generateCelebration(context: AIContext, personality: PersonalityProfile): string {
  if (context.streak === 7) return "Week streak! You've mastered the first checkpoint.";
  if (context.streak === 21) return "21 days! Science says this is a habit now.";
  if (context.streak === 30) return "30-day legend! You're in the elite now.";
  if (context.streak === 100) return "100 DAYS! You are absolutely unstoppable!";
  return "Goal crushed! You showed up and delivered.";
}

function generatePersonalizedChallenge(
  context: AIContext,
  profile: UserBehaviorProfile,
  personality: PersonalityProfile
): PersonalizedChallenge {
  const challenges: PersonalizedChallenge[] = [
    {
      title: "Beat Your Best",
      description: `Complete a ${profile.longestSession + 5}-minute session`,
      duration: "Today",
      difficulty: 'hard',
      reward: "Personal record badge",
      personalReason: `Your current record is ${profile.longestSession} minutes`,
    },
    {
      title: "Early Bird Special",
      description: "Complete a session before 8 AM",
      duration: "Tomorrow",
      difficulty: 'medium',
      reward: "Dawn Warrior badge",
      personalReason: "Morning sessions boost your entire day",
    },
    {
      title: "Marathon Mode",
      description: "Accumulate 120 minutes of focus today",
      duration: "Today",
      difficulty: 'hard',
      reward: "Endurance Champion badge",
      personalReason: `Your current daily best: ${Math.max(60, context.todayMinutes)} minutes`,
    },
    {
      title: "Perfect Week",
      description: "Hit your daily goal 7 days in a row",
      duration: "This week",
      difficulty: 'medium',
      reward: "Consistency Crown",
      personalReason: "Build unbreakable momentum",
    },
  ];

  return challenges[Math.floor(Math.random() * challenges.length)];
}

// ============================================
// SMART LEARNING ENGINE
// ============================================

export interface LearningProfile {
  sessionPreferences: SessionPreference[];
  optimalConditions: OptimalConditions;
  avoidancePatterns: AvoidancePattern[];
  successFactors: SuccessFactor[];
  adaptations: Adaptation[];
}

export interface SessionPreference {
  category: string;
  preference: string;
  strength: number;
  learnedFrom: string;
}

export interface OptimalConditions {
  bestDayOfWeek: number;
  bestHourRange: [number, number];
  bestDuration: number;
  bestMode: FocusMode;
  bestAmbientSound: string | null;
  confidence: number;
}

export interface AvoidancePattern {
  pattern: string;
  reason: string;
  severity: 'mild' | 'moderate' | 'strong';
}

export interface SuccessFactor {
  factor: string;
  impact: number;
  description: string;
}

export interface Adaptation {
  type: 'content' | 'timing' | 'duration' | 'mode' | 'notification';
  change: string;
  appliedAt: Date;
  effectiveness: number;
}

/**
 * Build a learning profile from user data
 */
export function buildLearningProfile(
  sessions: Session[],
  profile: UserBehaviorProfile,
  context: AIContext
): LearningProfile {
  const sessionPreferences = analyzeSessionPreferences(sessions, profile);
  const optimalConditions = findOptimalConditions(sessions, profile);
  const avoidancePatterns = detectAvoidancePatterns(sessions, context);
  const successFactors = identifySuccessFactors(sessions, profile);

  return {
    sessionPreferences,
    optimalConditions,
    avoidancePatterns,
    successFactors,
    adaptations: [],
  };
}

function analyzeSessionPreferences(sessions: Session[], profile: UserBehaviorProfile): SessionPreference[] {
  const preferences: SessionPreference[] = [];

  // Duration preference
  preferences.push({
    category: 'duration',
    preference: `${Math.round(profile.averageSessionDuration)} minutes`,
    strength: 0.8,
    learnedFrom: `Average of ${sessions.length} sessions`,
  });

  // Mode preference
  preferences.push({
    category: 'mode',
    preference: profile.bestPerformingMode,
    strength: 0.75,
    learnedFrom: 'Mode with highest completion rate',
  });

  // Time preference
  if (profile.peakFocusHours.length > 0) {
    preferences.push({
      category: 'time',
      preference: `${profile.peakFocusHours[0]}:00 - ${profile.peakFocusHours[profile.peakFocusHours.length - 1]}:00`,
      strength: 0.7,
      learnedFrom: 'Historical success patterns',
    });
  }

  return preferences;
}

function findOptimalConditions(sessions: Session[], profile: UserBehaviorProfile): OptimalConditions {
  // Analyze sessions to find optimal conditions
  const sessionsByHour: Record<number, { total: number; completed: number }> = {};
  const sessionsByDay: Record<number, { total: number; completed: number }> = {};

  sessions.forEach(session => {
    const date = new Date(session.date);
    const hour = date.getHours();
    const day = date.getDay();

    if (!sessionsByHour[hour]) sessionsByHour[hour] = { total: 0, completed: 0 };
    if (!sessionsByDay[day]) sessionsByDay[day] = { total: 0, completed: 0 };

    sessionsByHour[hour].total++;
    sessionsByDay[day].total++;

    if (session.completed !== false) {
      sessionsByHour[hour].completed++;
      sessionsByDay[day].completed++;
    }
  });

  // Find best hour range
  let bestHourStart = 9;
  let bestHourEnd = 11;
  let bestHourRate = 0;

  Object.entries(sessionsByHour).forEach(([hour, data]) => {
    const rate = data.total > 0 ? data.completed / data.total : 0;
    if (rate > bestHourRate && data.total >= 3) {
      bestHourRate = rate;
      bestHourStart = parseInt(hour);
      bestHourEnd = Math.min(23, bestHourStart + 2);
    }
  });

  // Find best day
  let bestDay = 1;
  let bestDayRate = 0;

  Object.entries(sessionsByDay).forEach(([day, data]) => {
    const rate = data.total > 0 ? data.completed / data.total : 0;
    if (rate > bestDayRate) {
      bestDayRate = rate;
      bestDay = parseInt(day);
    }
  });

  return {
    bestDayOfWeek: bestDay,
    bestHourRange: [bestHourStart, bestHourEnd],
    bestDuration: Math.round(profile.averageSessionDuration),
    bestMode: profile.bestPerformingMode,
    bestAmbientSound: profile.preferredAmbientSounds?.[0] || null,
    confidence: Math.min(0.95, sessions.length / 100),
  };
}

function detectAvoidancePatterns(sessions: Session[], context: AIContext): AvoidancePattern[] {
  const patterns: AvoidancePattern[] = [];

  // Detect day-of-week avoidance
  const dayCount = new Array(7).fill(0);
  sessions.forEach(s => {
    dayCount[new Date(s.date).getDay()]++;
  });

  const avgDayCount = sessions.length / 7;
  dayCount.forEach((count, day) => {
    if (count < avgDayCount * 0.3) {
      const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day];
      patterns.push({
        pattern: `Low activity on ${dayName}s`,
        reason: 'Historically fewer sessions on this day',
        severity: count === 0 ? 'strong' : 'moderate',
      });
    }
  });

  return patterns;
}

function identifySuccessFactors(sessions: Session[], profile: UserBehaviorProfile): SuccessFactor[] {
  const factors: SuccessFactor[] = [];

  if (profile.consistencyScore > 0.7) {
    factors.push({
      factor: 'Consistent Schedule',
      impact: 0.8,
      description: 'Regular timing boosts your focus by 30%',
    });
  }

  if (profile.completionRate > 0.8) {
    factors.push({
      factor: 'Right Duration',
      impact: 0.7,
      description: 'Your chosen durations match your capacity',
    });
  }

  if (profile.peakFocusHours.length > 0) {
    factors.push({
      factor: 'Peak Hour Awareness',
      impact: 0.6,
      description: 'You often focus during your best hours',
    });
  }

  return factors;
}

// ============================================
// UNIFIED PERSONALIZATION API
// ============================================

export interface FullPersonalization {
  personality: PersonalityProfile;
  content: PersonalizedContent;
  learning: LearningProfile;
  mentalState: MentalStateEstimate;
  nextActions: PersonalizedAction[];
}

export interface PersonalizedAction {
  priority: number;
  type: 'session' | 'wellness' | 'insight' | 'challenge' | 'rest';
  title: string;
  description: string;
  ctaText: string;
  parameters?: Record<string, unknown>;
}

/**
 * Get complete personalization package for a user
 */
export function getFullPersonalization(
  sessions: Session[],
  streak: number,
  dailyGoal: number
): FullPersonalization {
  // Build all necessary context
  const now = new Date();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const todaySessions = sessions.filter(s => new Date(s.date) >= today);
  const todayMinutes = todaySessions.reduce((sum, s) => sum + s.duration, 0);

  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekSessions = sessions.filter(s => new Date(s.date) >= weekAgo);
  const weeklyMinutes = weekSessions.reduce((sum, s) => sum + s.duration, 0);

  const monthAgo = new Date(today);
  monthAgo.setMonth(monthAgo.getMonth() - 1);
  const monthSessions = sessions.filter(s => new Date(s.date) >= monthAgo);
  const monthlyMinutes = monthSessions.reduce((sum, s) => sum + s.duration, 0);

  const context: AIContext = {
    sessions,
    currentTime: now,
    dayOfWeek: now.getDay(),
    hourOfDay: now.getHours(),
    isWeekend: now.getDay() === 0 || now.getDay() === 6,
    streak,
    todayMinutes,
    todaySessions: todaySessions.length,
    weeklyMinutes,
    monthlyMinutes,
    dailyGoal,
    consecutiveDaysActive: streak,
  };

  const profile = analyzeUserBehavior(sessions);
  const personality = analyzePersonality(sessions, profile, context);
  const mentalState = estimateMentalState(context, profile, []);
  const content = generatePersonalizedContent(context, profile, personality, mentalState);
  const learning = buildLearningProfile(sessions, profile, context);
  const nextActions = generateNextActions(context, profile, personality, mentalState);

  return {
    personality,
    content,
    learning,
    mentalState,
    nextActions,
  };
}

function generateNextActions(
  context: AIContext,
  profile: UserBehaviorProfile,
  personality: PersonalityProfile,
  mentalState: MentalStateEstimate
): PersonalizedAction[] {
  const actions: PersonalizedAction[] = [];

  // Primary action based on state
  if (context.todayMinutes === 0) {
    actions.push({
      priority: 1,
      type: 'session',
      title: 'Start Your Day',
      description: personality.primaryType === 'achiever'
        ? 'Kick off your streak continuation'
        : 'Begin with a focused session',
      ctaText: 'Start Session',
      parameters: { duration: profile.preferredSessionDurations[0] || 25 },
    });
  } else if (context.todayMinutes < context.dailyGoal) {
    const remaining = context.dailyGoal - context.todayMinutes;
    actions.push({
      priority: 1,
      type: 'session',
      title: `${remaining} Minutes to Goal`,
      description: 'One more session to complete your daily target',
      ctaText: 'Continue',
      parameters: { duration: Math.min(remaining, 30) },
    });
  }

  // Wellness suggestion if stress is high
  if (mentalState.stress > 50) {
    actions.push({
      priority: 2,
      type: 'wellness',
      title: 'Quick Reset',
      description: 'A 3-minute breathing exercise to lower stress',
      ctaText: 'Breathe',
      parameters: { activity: 'box-breathing', duration: 3 },
    });
  }

  // Challenge for competitive types
  if (personality.primaryType === 'competitor' && actions.length < 3) {
    actions.push({
      priority: 3,
      type: 'challenge',
      title: 'Beat Your Record',
      description: `Your longest session is ${profile.longestSession} minutes`,
      ctaText: 'Accept Challenge',
    });
  }

  // Rest suggestion if overworked
  if (context.todayMinutes > 120) {
    actions.push({
      priority: 2,
      type: 'rest',
      title: 'Recovery Time',
      description: "You've earned a break. Rest is productive too.",
      ctaText: 'Take Break',
    });
  }

  return actions.sort((a, b) => a.priority - b.priority);
}
