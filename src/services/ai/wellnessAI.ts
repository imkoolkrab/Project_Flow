/**
 * Wellness AI Engine
 * Personalized wellness recommendations based on focus patterns and mental state
 */

import { Session } from '../../types';
import {
  AIContext,
  UserBehaviorProfile,
  WellnessRecommendation,
  MentalStateEstimate,
} from './types';

// ============================================
// WELLNESS CONTENT LIBRARY
// ============================================

interface WellnessActivity {
  id: string;
  type: WellnessRecommendation['type'];
  name: string;
  duration: number; // minutes
  description: string;
  benefits: string[];
  bestFor: ('low_energy' | 'high_stress' | 'pre_focus' | 'post_focus' | 'break' | 'anytime')[];
  intensity: 'low' | 'medium' | 'high';
}

const WELLNESS_LIBRARY: WellnessActivity[] = [
  // Breathing exercises
  {
    id: 'breath-4-7-8',
    type: 'breathing',
    name: '4-7-8 Relaxing Breath',
    duration: 3,
    description: 'Calming breath pattern: inhale 4s, hold 7s, exhale 8s',
    benefits: ['Reduces anxiety', 'Promotes relaxation', 'Improves sleep'],
    bestFor: ['high_stress', 'post_focus', 'anytime'],
    intensity: 'low',
  },
  {
    id: 'breath-box',
    type: 'breathing',
    name: 'Box Breathing',
    duration: 4,
    description: 'Equal breathing: 4s inhale, 4s hold, 4s exhale, 4s hold',
    benefits: ['Increases focus', 'Calms nervous system', 'Reduces stress'],
    bestFor: ['pre_focus', 'high_stress', 'break'],
    intensity: 'low',
  },
  {
    id: 'breath-energizing',
    type: 'breathing',
    name: 'Energizing Breath',
    duration: 2,
    description: 'Quick rhythmic breathing to boost energy',
    benefits: ['Increases alertness', 'Boosts energy', 'Clears mind'],
    bestFor: ['low_energy', 'pre_focus'],
    intensity: 'medium',
  },
  {
    id: 'breath-coherent',
    type: 'breathing',
    name: 'Coherent Breathing',
    duration: 5,
    description: 'Slow 5-count breathing for heart-brain coherence',
    benefits: ['Balances autonomic nervous system', 'Improves focus', 'Reduces anxiety'],
    bestFor: ['pre_focus', 'anytime'],
    intensity: 'low',
  },

  // Meditations
  {
    id: 'meditation-focus',
    type: 'meditation',
    name: 'Focus Preparation',
    duration: 5,
    description: 'Brief meditation to prime your mind for deep work',
    benefits: ['Clears mental clutter', 'Sets intention', 'Improves concentration'],
    bestFor: ['pre_focus'],
    intensity: 'low',
  },
  {
    id: 'meditation-body-scan',
    type: 'meditation',
    name: 'Quick Body Scan',
    duration: 7,
    description: 'Rapid body awareness to release tension',
    benefits: ['Releases physical tension', 'Grounds awareness', 'Reduces stress'],
    bestFor: ['high_stress', 'post_focus', 'break'],
    intensity: 'low',
  },
  {
    id: 'meditation-mindful',
    type: 'meditation',
    name: 'Mindful Reset',
    duration: 10,
    description: 'Classic mindfulness meditation for mental reset',
    benefits: ['Resets attention', 'Reduces mental fatigue', 'Improves clarity'],
    bestFor: ['break', 'post_focus', 'anytime'],
    intensity: 'medium',
  },
  {
    id: 'meditation-gratitude',
    type: 'meditation',
    name: 'Gratitude Practice',
    duration: 5,
    description: 'Brief gratitude reflection to boost mood',
    benefits: ['Improves mood', 'Increases motivation', 'Reduces stress'],
    bestFor: ['post_focus', 'anytime'],
    intensity: 'low',
  },
  {
    id: 'meditation-deep',
    type: 'meditation',
    name: 'Deep Recovery',
    duration: 15,
    description: 'Extended meditation for deep mental recovery',
    benefits: ['Deep relaxation', 'Mental clarity', 'Emotional balance'],
    bestFor: ['post_focus', 'high_stress'],
    intensity: 'medium',
  },

  // Yoga
  {
    id: 'yoga-desk',
    type: 'yoga',
    name: 'Desk Stretches',
    duration: 5,
    description: 'Simple stretches you can do at your desk',
    benefits: ['Relieves tension', 'Improves posture', 'Boosts circulation'],
    bestFor: ['break', 'post_focus'],
    intensity: 'low',
  },
  {
    id: 'yoga-energize',
    type: 'yoga',
    name: 'Energizing Flow',
    duration: 10,
    description: 'Dynamic sequence to boost energy and alertness',
    benefits: ['Increases energy', 'Improves mood', 'Enhances focus'],
    bestFor: ['low_energy', 'pre_focus'],
    intensity: 'medium',
  },
  {
    id: 'yoga-calm',
    type: 'yoga',
    name: 'Calming Flow',
    duration: 15,
    description: 'Gentle sequence for relaxation and stress relief',
    benefits: ['Reduces stress', 'Calms mind', 'Improves flexibility'],
    bestFor: ['high_stress', 'post_focus'],
    intensity: 'low',
  },

  // Breaks
  {
    id: 'break-micro',
    type: 'break',
    name: 'Micro Break',
    duration: 2,
    description: 'Quick screen break with eye exercises',
    benefits: ['Reduces eye strain', 'Resets attention', 'Prevents fatigue'],
    bestFor: ['break'],
    intensity: 'low',
  },
  {
    id: 'break-movement',
    type: 'break',
    name: 'Movement Break',
    duration: 5,
    description: 'Light movement to refresh body and mind',
    benefits: ['Boosts circulation', 'Clears mental fog', 'Increases energy'],
    bestFor: ['break', 'low_energy'],
    intensity: 'medium',
  },
  {
    id: 'break-nature',
    type: 'break',
    name: 'Nature Moment',
    duration: 5,
    description: 'Step outside or look at nature imagery',
    benefits: ['Reduces stress', 'Restores attention', 'Improves mood'],
    bestFor: ['break', 'high_stress'],
    intensity: 'low',
  },

  // Ambient sounds
  {
    id: 'ambient-rain',
    type: 'ambient_sound',
    name: 'Rain Sounds',
    duration: 0, // Continuous
    description: 'Gentle rain for focus and relaxation',
    benefits: ['Masks distractions', 'Promotes focus', 'Reduces anxiety'],
    bestFor: ['pre_focus', 'anytime', 'high_stress'],
    intensity: 'low',
  },
  {
    id: 'ambient-forest',
    type: 'ambient_sound',
    name: 'Forest Ambience',
    duration: 0,
    description: 'Birds and rustling leaves for natural focus',
    benefits: ['Reduces stress', 'Improves concentration', 'Boosts creativity'],
    bestFor: ['pre_focus', 'anytime'],
    intensity: 'low',
  },
  {
    id: 'ambient-cafe',
    type: 'ambient_sound',
    name: 'Coffee Shop',
    duration: 0,
    description: 'Ambient cafe sounds for productive atmosphere',
    benefits: ['Moderate arousal', 'Boosts creativity', 'Familiar comfort'],
    bestFor: ['pre_focus', 'anytime'],
    intensity: 'low',
  },
  {
    id: 'ambient-lofi',
    type: 'ambient_sound',
    name: 'Lo-Fi Beats',
    duration: 0,
    description: 'Chill beats for sustained focus',
    benefits: ['Maintains focus', 'Reduces boredom', 'Masks distractions'],
    bestFor: ['pre_focus', 'anytime'],
    intensity: 'low',
  },
];

// ============================================
// WELLNESS RECOMMENDATIONS
// ============================================

/**
 * Get personalized wellness recommendations
 */
export function getWellnessRecommendations(
  context: AIContext,
  profile: UserBehaviorProfile,
  mentalState: MentalStateEstimate,
  timing: WellnessRecommendation['timing']
): WellnessRecommendation[] {
  const recommendations: WellnessRecommendation[] = [];

  // Determine what the user needs based on mental state
  const needs = identifyWellnessNeeds(context, profile, mentalState, timing);

  // Score each activity
  const scoredActivities = WELLNESS_LIBRARY.map(activity => ({
    activity,
    score: scoreActivity(activity, needs, profile, timing),
  })).filter(item => item.score > 0);

  // Sort by score and take top recommendations
  scoredActivities
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .forEach(({ activity, score }) => {
      recommendations.push({
        type: activity.type,
        activity: activity.name,
        duration: activity.duration,
        reason: generateRecommendationReason(activity, needs, mentalState),
        urgency: determineUrgency(activity, needs, mentalState),
        timing,
      });
    });

  return recommendations;
}

interface WellnessNeeds {
  needsEnergy: boolean;
  needsCalm: boolean;
  needsFocus: boolean;
  needsRecovery: boolean;
  needsMovement: boolean;
  stressLevel: 'low' | 'medium' | 'high';
  energyLevel: 'low' | 'medium' | 'high';
  availableTime: number; // minutes
}

function identifyWellnessNeeds(
  context: AIContext,
  profile: UserBehaviorProfile,
  mentalState: MentalStateEstimate,
  timing: WellnessRecommendation['timing']
): WellnessNeeds {
  const needs: WellnessNeeds = {
    needsEnergy: mentalState.energy < 40,
    needsCalm: mentalState.stress > 50,
    needsFocus: timing === 'before_session',
    needsRecovery: timing === 'after_session' || context.todayMinutes > 90,
    needsMovement: context.todayMinutes > 60,
    stressLevel: mentalState.stress > 60 ? 'high' : mentalState.stress > 30 ? 'medium' : 'low',
    energyLevel: mentalState.energy > 60 ? 'high' : mentalState.energy > 30 ? 'medium' : 'low',
    availableTime: timing === 'before_session' ? 5 : timing === 'during_break' ? 10 : 15,
  };

  // Adjust based on time of day
  if (context.hourOfDay >= 6 && context.hourOfDay <= 9) {
    needs.needsEnergy = true;
  }
  if (context.hourOfDay >= 21) {
    needs.needsCalm = true;
    needs.needsEnergy = false;
  }

  return needs;
}

function scoreActivity(
  activity: WellnessActivity,
  needs: WellnessNeeds,
  profile: UserBehaviorProfile,
  timing: WellnessRecommendation['timing']
): number {
  let score = 0;

  // Duration fit
  if (activity.duration <= needs.availableTime) {
    score += 2;
  } else if (activity.duration <= needs.availableTime + 5) {
    score += 1;
  } else {
    return 0; // Too long
  }

  // Match timing
  const timingMap: Record<WellnessRecommendation['timing'], typeof activity.bestFor[number][]> = {
    before_session: ['pre_focus'],
    after_session: ['post_focus'],
    during_break: ['break'],
    anytime: ['anytime'],
  };

  const relevantBestFor = timingMap[timing];
  if (activity.bestFor.some(b => relevantBestFor.includes(b))) {
    score += 3;
  }

  // Match needs
  if (needs.needsEnergy && activity.bestFor.includes('low_energy')) {
    score += 2;
  }
  if (needs.needsCalm && activity.bestFor.includes('high_stress')) {
    score += 2;
  }
  if (needs.needsFocus && activity.bestFor.includes('pre_focus')) {
    score += 2;
  }
  if (needs.needsRecovery && activity.bestFor.includes('post_focus')) {
    score += 2;
  }

  // Intensity match
  if (needs.energyLevel === 'low' && activity.intensity !== 'high') {
    score += 1;
  }
  if (needs.stressLevel === 'high' && activity.intensity === 'low') {
    score += 1;
  }

  // Variety bonus (don't recommend same type twice)
  if (profile.preferredBreathingExercise === activity.id) {
    score -= 1; // Slight penalty for repetition
  }

  return score;
}

function generateRecommendationReason(
  activity: WellnessActivity,
  needs: WellnessNeeds,
  mentalState: MentalStateEstimate
): string {
  const reasons: string[] = [];

  if (needs.needsEnergy && activity.bestFor.includes('low_energy')) {
    reasons.push('to boost your energy');
  }
  if (needs.needsCalm && activity.bestFor.includes('high_stress')) {
    reasons.push('to reduce stress');
  }
  if (needs.needsFocus && activity.bestFor.includes('pre_focus')) {
    reasons.push('to prepare your mind for focus');
  }
  if (needs.needsRecovery && activity.bestFor.includes('post_focus')) {
    reasons.push('to recover and recharge');
  }

  if (reasons.length === 0) {
    reasons.push('to enhance your wellbeing');
  }

  return `Recommended ${reasons.join(' and ')}. ${activity.benefits[0]}.`;
}

function determineUrgency(
  activity: WellnessActivity,
  needs: WellnessNeeds,
  mentalState: MentalStateEstimate
): WellnessRecommendation['urgency'] {
  if (mentalState.stress > 70 && activity.bestFor.includes('high_stress')) {
    return 'important';
  }
  if (mentalState.energy < 25 && activity.bestFor.includes('low_energy')) {
    return 'recommended';
  }
  if (needs.needsRecovery) {
    return 'suggested';
  }
  return 'optional';
}

// ============================================
// CONTEXTUAL WELLNESS SUGGESTIONS
// ============================================

/**
 * Get pre-session wellness suggestion
 */
export function getPreSessionWellness(
  context: AIContext,
  profile: UserBehaviorProfile,
  mentalState: MentalStateEstimate
): WellnessRecommendation | null {
  // Don't suggest if user is in a hurry (streak at risk late at night)
  if (context.todayMinutes === 0 && context.streak > 0 && context.hourOfDay >= 22) {
    return null;
  }

  const recommendations = getWellnessRecommendations(
    context,
    profile,
    mentalState,
    'before_session'
  );

  // Only return if there's a clear recommendation
  const topRec = recommendations[0];
  if (topRec && topRec.urgency !== 'optional') {
    return topRec;
  }

  // Default quick breathing for high stress
  if (mentalState.stress > 50) {
    return {
      type: 'breathing',
      activity: 'Box Breathing',
      duration: 2,
      reason: 'A quick 2-minute breathing exercise will help you focus better.',
      urgency: 'suggested',
      timing: 'before_session',
    };
  }

  return null;
}

/**
 * Get post-session wellness suggestion
 */
export function getPostSessionWellness(
  sessionDuration: number,
  flowScore: number,
  context: AIContext,
  profile: UserBehaviorProfile,
  mentalState: MentalStateEstimate
): WellnessRecommendation | null {
  // After long sessions, suggest recovery
  if (sessionDuration >= 45) {
    return {
      type: 'break',
      activity: 'Movement Break',
      duration: 5,
      reason: 'Great session! A 5-minute movement break will help you recover.',
      urgency: 'recommended',
      timing: 'after_session',
    };
  }

  // After challenging sessions (low flow score)
  if (flowScore <= 2) {
    return {
      type: 'breathing',
      activity: '4-7-8 Relaxing Breath',
      duration: 3,
      reason: 'Challenging session? This calming breath will reset your mind.',
      urgency: 'suggested',
      timing: 'after_session',
    };
  }

  // After flow state sessions
  if (flowScore >= 4) {
    return {
      type: 'meditation',
      activity: 'Gratitude Practice',
      duration: 3,
      reason: 'Amazing flow state! Take a moment to appreciate your focus.',
      urgency: 'optional',
      timing: 'after_session',
    };
  }

  return null;
}

/**
 * Get break wellness suggestion
 */
export function getBreakWellness(
  minutesSinceLastBreak: number,
  totalTodayMinutes: number,
  mentalState: MentalStateEstimate
): WellnessRecommendation {
  // Eye strain prevention
  if (minutesSinceLastBreak >= 25) {
    return {
      type: 'break',
      activity: 'Micro Break',
      duration: 2,
      reason: 'Time for a quick screen break. Your eyes will thank you.',
      urgency: 'recommended',
      timing: 'during_break',
    };
  }

  // Stress relief
  if (mentalState.stress > 60) {
    return {
      type: 'breathing',
      activity: 'Box Breathing',
      duration: 4,
      reason: 'Feeling tense? Box breathing will help you reset.',
      urgency: 'suggested',
      timing: 'during_break',
    };
  }

  // Energy boost
  if (mentalState.energy < 40) {
    return {
      type: 'break',
      activity: 'Movement Break',
      duration: 5,
      reason: 'Low energy? A quick movement break will refresh you.',
      urgency: 'suggested',
      timing: 'during_break',
    };
  }

  // Default suggestion
  return {
    type: 'break',
    activity: 'Nature Moment',
    duration: 3,
    reason: 'A brief connection with nature restores attention.',
    urgency: 'optional',
    timing: 'during_break',
  };
}

// ============================================
// AMBIENT SOUND RECOMMENDATIONS
// ============================================

/**
 * Get recommended ambient sound for session
 */
export function getAmbientSoundRecommendation(
  context: AIContext,
  profile: UserBehaviorProfile,
  mentalState: MentalStateEstimate,
  sessionMode: 'quick' | 'pomodoro' | 'deep'
): { soundId: string; reason: string } {
  // High stress - calming sounds
  if (mentalState.stress > 60) {
    return {
      soundId: 'rain',
      reason: 'Rain sounds to calm your mind and mask distractions.',
    };
  }

  // Deep work - minimal distractions
  if (sessionMode === 'deep') {
    if (profile.preferredAmbientSounds?.includes('lo-fi')) {
      return {
        soundId: 'lofi',
        reason: 'Lo-fi beats for sustained deep focus.',
      };
    }
    return {
      soundId: 'brown-noise',
      reason: 'Brown noise for deep concentration.',
    };
  }

  // Morning sessions - nature sounds
  if (context.hourOfDay >= 6 && context.hourOfDay <= 10) {
    return {
      soundId: 'forest',
      reason: 'Forest sounds to match your morning energy.',
    };
  }

  // Afternoon - cafe ambience
  if (context.hourOfDay >= 12 && context.hourOfDay <= 17) {
    return {
      soundId: 'cafe',
      reason: 'Coffee shop vibes for afternoon productivity.',
    };
  }

  // Default based on preference or random
  if (profile.preferredAmbientSounds && profile.preferredAmbientSounds.length > 0) {
    return {
      soundId: profile.preferredAmbientSounds[0],
      reason: 'Your preferred focus soundtrack.',
    };
  }

  return {
    soundId: 'rain',
    reason: 'Classic rain sounds for focus.',
  };
}

// ============================================
// WELLNESS TRACKING
// ============================================

export interface WellnessSession {
  id: string;
  activityId: string;
  type: WellnessRecommendation['type'];
  duration: number;
  completedAt: Date;
  rating?: number;
  preStress?: number;
  postStress?: number;
}

/**
 * Analyze wellness effectiveness
 */
export function analyzeWellnessEffectiveness(
  wellnessSessions: WellnessSession[]
): {
  mostEffective: string[];
  averageStressReduction: number;
  totalWellnessMinutes: number;
  preferredTypes: WellnessRecommendation['type'][];
} {
  if (wellnessSessions.length === 0) {
    return {
      mostEffective: [],
      averageStressReduction: 0,
      totalWellnessMinutes: 0,
      preferredTypes: [],
    };
  }

  // Calculate stress reduction for sessions with before/after data
  const withStressData = wellnessSessions.filter(
    s => s.preStress !== undefined && s.postStress !== undefined
  );

  const stressReductions = withStressData.map(s => s.preStress! - s.postStress!);
  const averageStressReduction =
    stressReductions.length > 0
      ? stressReductions.reduce((a, b) => a + b, 0) / stressReductions.length
      : 0;

  // Find most effective activities
  const activityEffectiveness: Map<string, number[]> = new Map();
  withStressData.forEach(s => {
    const reduction = s.preStress! - s.postStress!;
    const current = activityEffectiveness.get(s.activityId) || [];
    activityEffectiveness.set(s.activityId, [...current, reduction]);
  });

  const mostEffective = Array.from(activityEffectiveness.entries())
    .map(([id, reductions]) => ({
      id,
      avgReduction: reductions.reduce((a, b) => a + b, 0) / reductions.length,
    }))
    .sort((a, b) => b.avgReduction - a.avgReduction)
    .slice(0, 3)
    .map(item => item.id);

  // Count type preferences
  const typeCounts: Map<WellnessRecommendation['type'], number> = new Map();
  wellnessSessions.forEach(s => {
    typeCounts.set(s.type, (typeCounts.get(s.type) || 0) + 1);
  });

  const preferredTypes = Array.from(typeCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([type]) => type);

  return {
    mostEffective,
    averageStressReduction,
    totalWellnessMinutes: wellnessSessions.reduce((sum, s) => sum + s.duration, 0),
    preferredTypes,
  };
}
