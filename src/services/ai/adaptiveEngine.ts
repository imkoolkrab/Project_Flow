/**
 * Adaptive Focus Engine
 * Real-time adaptation and personalization during focus sessions
 */

import { Session, FocusMode } from '../../types';
import {
  AIContext,
  UserBehaviorProfile,
  CoachingStrategy,
  AdaptiveMessage,
  MentalStateEstimate,
} from './types';

// ============================================
// ADAPTIVE COACHING
// ============================================

/**
 * Determine optimal coaching strategy based on user profile
 */
export function determineCoachingStrategy(
  context: AIContext,
  profile: UserBehaviorProfile
): CoachingStrategy {
  let tone: CoachingStrategy['tone'] = 'encouraging';
  let intensity: CoachingStrategy['intensity'] = 'moderate';
  let focusArea: CoachingStrategy['focusArea'] = 'consistency';
  let communicationStyle: CoachingStrategy['communicationStyle'] = 'concise';

  // Determine tone based on user state
  if (context.streak === 0 && context.todayMinutes === 0) {
    tone = 'encouraging';
    intensity = 'gentle';
  } else if (context.streak > 21) {
    tone = 'challenging';
    intensity = 'moderate';
  } else if (context.hourOfDay >= 20) {
    tone = 'calm';
    intensity = 'gentle';
  } else if (profile.weeklyGrowthRate > 0.2) {
    tone = 'energetic';
    intensity = 'intense';
  }

  // Determine focus area
  if (profile.consistencyScore < 0.4) {
    focusArea = 'consistency';
  } else if (profile.averageSessionDuration < 25) {
    focusArea = 'duration';
  } else if (profile.averageFlowScore < 3) {
    focusArea = 'depth';
  } else if (context.todayMinutes > 120) {
    focusArea = 'recovery';
  }

  // Communication style based on maturity
  switch (profile.focusMaturityLevel) {
    case 'beginner':
      communicationStyle = 'detailed';
      break;
    case 'developing':
      communicationStyle = 'motivational';
      break;
    case 'intermediate':
      communicationStyle = 'concise';
      break;
    case 'advanced':
    case 'expert':
      communicationStyle = 'analytical';
      break;
  }

  return { tone, intensity, focusArea, communicationStyle };
}

/**
 * Generate adaptive message based on strategy
 */
export function generateAdaptiveMessage(
  context: AIContext,
  profile: UserBehaviorProfile,
  strategy: CoachingStrategy,
  scenario: 'pre_session' | 'during_session' | 'post_session' | 'idle'
): AdaptiveMessage {
  const messages = getMessageTemplates(scenario, strategy);
  const selectedMessage = selectBestMessage(messages, context, profile);

  return {
    content: personalizeMessage(selectedMessage.content, context, profile),
    type: selectedMessage.type,
    emoji: selectedMessage.emoji,
    personalizedReason: generatePersonalizedReason(context, profile, scenario),
    alternatives: messages.slice(0, 3).map(m => personalizeMessage(m.content, context, profile)),
  };
}

interface MessageTemplate {
  content: string;
  type: AdaptiveMessage['type'];
  emoji: string;
  score: number;
}

function getMessageTemplates(
  scenario: string,
  strategy: CoachingStrategy
): MessageTemplate[] {
  const templates: Record<string, MessageTemplate[]> = {
    pre_session: [
      // Encouraging
      { content: "Ready to focus? Your {bestTime} sessions have a {successRate}% success rate.", type: 'insight', emoji: '📊', score: 0 },
      { content: "Let's build on your {streak}-day streak. Every session counts.", type: 'motivation', emoji: '🔥', score: 0 },
      { content: "Your focus muscle is ready. Time to train it.", type: 'motivation', emoji: '💪', score: 0 },

      // Challenging
      { content: "You've averaged {avgDuration} minutes. Ready to push to {nextLevel}?", type: 'challenge', emoji: '🎯', score: 0 },
      { content: "Your peers are averaging 45 minutes. Let's match that energy.", type: 'challenge', emoji: '⚡', score: 0 },

      // Calm
      { content: "Take a breath. Set an intention. Begin when ready.", type: 'tip', emoji: '🧘', score: 0 },
      { content: "Quality over quantity. Even a short focused session counts.", type: 'tip', emoji: '✨', score: 0 },

      // Energetic
      { content: "It's go time! You're in your peak focus window.", type: 'motivation', emoji: '🚀', score: 0 },
      { content: "Your brain is primed and ready. Let's crush this!", type: 'motivation', emoji: '⚡', score: 0 },
    ],

    during_session: [
      { content: "You're in the zone. Keep going.", type: 'motivation', emoji: '🎯', score: 0 },
      { content: "Distractions are temporary. Your focus is permanent.", type: 'tip', emoji: '🧠', score: 0 },
      { content: "Every second of focus rewires your brain for success.", type: 'insight', emoji: '⚡', score: 0 },
      { content: "Notice any wandering thoughts. Gently return to focus.", type: 'tip', emoji: '🌊', score: 0 },
      { content: "You're building something. Stay with it.", type: 'motivation', emoji: '🏗️', score: 0 },
      { content: "The urge to check your phone will pass. Stay strong.", type: 'challenge', emoji: '💪', score: 0 },
    ],

    post_session: [
      { content: "Excellent! That's {minutes} minutes invested in yourself.", type: 'celebration', emoji: '🎉', score: 0 },
      { content: "Session complete! Your focus score: {flowScore}/5", type: 'insight', emoji: '📊', score: 0 },
      { content: "You showed up. That's what matters most.", type: 'motivation', emoji: '✅', score: 0 },
      { content: "Your {streak}-day streak grows stronger!", type: 'celebration', emoji: '🔥', score: 0 },
      { content: "Take a moment to appreciate your focus. You earned this.", type: 'reflection', emoji: '🌟', score: 0 },
      { content: "Recovery is part of the process. Rest well.", type: 'tip', emoji: '🌙', score: 0 },
    ],

    idle: [
      { content: "Your last session was {daysSince} days ago. Ready to restart?", type: 'motivation', emoji: '👋', score: 0 },
      { content: "Missing your focus time? A quick 15-minute session awaits.", type: 'tip', emoji: '⏱️', score: 0 },
      { content: "Your focus habit is waiting. Let's rebuild it together.", type: 'motivation', emoji: '🌱', score: 0 },
      { content: "The best time to focus was yesterday. The second best is now.", type: 'challenge', emoji: '⚡', score: 0 },
    ],
  };

  const scenarioTemplates = templates[scenario] || templates.idle;

  // Score templates based on strategy
  return scenarioTemplates.map(template => {
    let score = 0;

    // Match tone
    if (strategy.tone === 'encouraging' && ['motivation', 'celebration'].includes(template.type)) {
      score += 2;
    }
    if (strategy.tone === 'challenging' && template.type === 'challenge') {
      score += 3;
    }
    if (strategy.tone === 'calm' && ['tip', 'reflection'].includes(template.type)) {
      score += 2;
    }
    if (strategy.tone === 'energetic' && template.type === 'motivation') {
      score += 2;
    }

    return { ...template, score };
  }).sort((a, b) => b.score - a.score);
}

function selectBestMessage(
  messages: MessageTemplate[],
  context: AIContext,
  profile: UserBehaviorProfile
): MessageTemplate {
  // Add context-based scoring
  const scoredMessages = messages.map(msg => {
    let contextScore = msg.score;

    // Boost streak messages if user has active streak
    if (msg.content.includes('{streak}') && context.streak > 3) {
      contextScore += 2;
    }

    // Boost time-based messages during peak hours
    if (msg.content.includes('{bestTime}') && profile.peakFocusHours.includes(context.hourOfDay)) {
      contextScore += 1;
    }

    // Prefer challenge messages for advanced users
    if (msg.type === 'challenge' && profile.focusMaturityLevel === 'advanced') {
      contextScore += 1;
    }

    return { ...msg, score: contextScore };
  });

  scoredMessages.sort((a, b) => b.score - a.score);

  // Add some randomness among top messages
  const topMessages = scoredMessages.slice(0, 3);
  return topMessages[Math.floor(Math.random() * topMessages.length)];
}

function personalizeMessage(
  template: string,
  context: AIContext,
  profile: UserBehaviorProfile
): string {
  const hour = context.hourOfDay;
  const timeOfDay = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  const successRate = Math.round(profile.completionRate * 100);
  const nextLevel = [15, 25, 35, 45, 60].find(d => d > profile.averageSessionDuration) || 60;

  const daysSinceLastSession = context.lastSessionDate
    ? Math.floor((context.currentTime.getTime() - context.lastSessionDate.getTime()) / (1000 * 60 * 60 * 24))
    : 7;

  return template
    .replace('{streak}', context.streak.toString())
    .replace('{bestTime}', timeOfDay)
    .replace('{successRate}', successRate.toString())
    .replace('{avgDuration}', Math.round(profile.averageSessionDuration).toString())
    .replace('{nextLevel}', nextLevel.toString())
    .replace('{minutes}', context.todayMinutes.toString())
    .replace('{flowScore}', profile.averageFlowScore.toFixed(1))
    .replace('{daysSince}', daysSinceLastSession.toString());
}

function generatePersonalizedReason(
  context: AIContext,
  profile: UserBehaviorProfile,
  scenario: string
): string {
  const reasons: string[] = [];

  if (scenario === 'pre_session') {
    if (profile.peakFocusHours.includes(context.hourOfDay)) {
      reasons.push("This is your optimal focus time");
    }
    if (context.streak > 7) {
      reasons.push("Maintaining your momentum");
    }
    if (context.todayMinutes === 0) {
      reasons.push("Starting fresh today");
    }
  } else if (scenario === 'post_session') {
    if (context.todayMinutes >= context.dailyGoal) {
      reasons.push("You've reached your daily goal");
    }
    if (profile.isImproving) {
      reasons.push("Your focus is trending upward");
    }
  }

  return reasons.length > 0 ? reasons.join('. ') : "Based on your personal patterns";
}

// ============================================
// MENTAL STATE ESTIMATION
// ============================================

/**
 * Estimate user's mental state based on available signals
 */
export function estimateMentalState(
  context: AIContext,
  profile: UserBehaviorProfile,
  recentRatings: number[]
): MentalStateEstimate {
  const basedOn: string[] = [];
  let energy = 50;
  let focus = 50;
  let stress = 30;

  // Time-based adjustments
  if (context.hourOfDay >= 6 && context.hourOfDay <= 10) {
    energy += 15;
    focus += 10;
    basedOn.push('morning freshness');
  } else if (context.hourOfDay >= 13 && context.hourOfDay <= 15) {
    energy -= 15;
    basedOn.push('post-lunch dip');
  } else if (context.hourOfDay >= 21) {
    energy -= 20;
    focus -= 10;
    basedOn.push('evening fatigue');
  }

  // Recent session impact
  if (context.todayMinutes > 120) {
    energy -= 20;
    focus -= 15;
    stress += 10;
    basedOn.push('high focus load today');
  } else if (context.todayMinutes > 0 && context.todayMinutes < 60) {
    energy += 5;
    focus += 10;
    basedOn.push('warmed up but not fatigued');
  }

  // Streak impact
  if (context.streak > 14) {
    focus += 10;
    stress -= 5;
    basedOn.push('strong habit momentum');
  } else if (context.streak === 0 && context.consecutiveDaysActive > 3) {
    stress += 15;
    basedOn.push('recent streak break');
  }

  // Recent ratings impact
  if (recentRatings.length > 0) {
    const avgRating = recentRatings.reduce((a, b) => a + b, 0) / recentRatings.length;
    if (avgRating >= 4) {
      energy += 10;
      focus += 15;
      basedOn.push('recent positive ratings');
    } else if (avgRating <= 2) {
      energy -= 10;
      stress += 15;
      basedOn.push('recent challenging sessions');
    }
  }

  // Weekend factor
  if (context.isWeekend) {
    stress -= 10;
    basedOn.push('weekend relaxation');
  }

  // Normalize values
  energy = Math.max(0, Math.min(100, energy));
  focus = Math.max(0, Math.min(100, focus));
  stress = Math.max(0, Math.min(100, stress));

  // Confidence based on data availability
  const confidence = Math.min(0.9, 0.3 + context.sessions.length * 0.01 + recentRatings.length * 0.05);

  return {
    energy,
    focus,
    stress,
    confidence,
    basedOn,
  };
}

// ============================================
// ADAPTIVE SESSION PARAMETERS
// ============================================

/**
 * Dynamically adjust session parameters based on state
 */
export function getAdaptiveSessionParams(
  context: AIContext,
  profile: UserBehaviorProfile,
  mentalState: MentalStateEstimate
): {
  suggestedDuration: number;
  suggestedMode: FocusMode;
  breakReminders: boolean;
  ambientSoundSuggestion: string | null;
  intensityLevel: 'low' | 'medium' | 'high';
} {
  let suggestedDuration = profile.preferredSessionDurations[0] || 25;
  let suggestedMode: FocusMode = profile.bestPerformingMode;
  let breakReminders = false;
  let ambientSoundSuggestion: string | null = null;
  let intensityLevel: 'low' | 'medium' | 'high' = 'medium';

  // Adjust based on energy
  if (mentalState.energy < 30) {
    suggestedDuration = Math.min(suggestedDuration, 15);
    suggestedMode = 'quick';
    intensityLevel = 'low';
    ambientSoundSuggestion = 'lo-fi beats';
  } else if (mentalState.energy > 70) {
    suggestedDuration = Math.min(suggestedDuration + 10, 60);
    intensityLevel = 'high';
  }

  // Adjust based on stress
  if (mentalState.stress > 60) {
    breakReminders = true;
    ambientSoundSuggestion = ambientSoundSuggestion || 'rain sounds';
    suggestedDuration = Math.min(suggestedDuration, 25);
  }

  // Adjust based on focus capacity
  if (mentalState.focus > 70) {
    suggestedMode = 'deep';
    suggestedDuration = Math.min(45, suggestedDuration + 15);
  } else if (mentalState.focus < 40) {
    suggestedMode = 'quick';
    suggestedDuration = Math.min(suggestedDuration, 15);
    breakReminders = true;
  }

  // Time of day adjustments
  if (context.hourOfDay >= 20) {
    intensityLevel = 'low';
    ambientSoundSuggestion = 'brown noise';
  } else if (context.hourOfDay >= 6 && context.hourOfDay <= 9) {
    ambientSoundSuggestion = ambientSoundSuggestion || 'nature sounds';
  }

  return {
    suggestedDuration,
    suggestedMode,
    breakReminders,
    ambientSoundSuggestion,
    intensityLevel,
  };
}

// ============================================
// REAL-TIME ADAPTATIONS
// ============================================

/**
 * Get mid-session intervention if needed
 */
export function getMidSessionIntervention(
  elapsedMinutes: number,
  totalDuration: number,
  profile: UserBehaviorProfile
): { shouldIntervene: boolean; intervention: AdaptiveMessage | null } {
  const progress = elapsedMinutes / totalDuration;

  // Struggle point detection (typically around 40-60% of session)
  if (progress >= 0.4 && progress <= 0.6) {
    // Users with lower completion rates may need encouragement
    if (profile.completionRate < 0.7) {
      return {
        shouldIntervene: true,
        intervention: {
          content: "You're past the halfway point. The hardest part is behind you.",
          type: 'motivation',
          emoji: '💪',
          personalizedReason: 'This is typically when focus wavers',
        },
      };
    }
  }

  // Final push encouragement
  if (progress >= 0.85 && progress < 0.95) {
    return {
      shouldIntervene: true,
      intervention: {
        content: "Almost there! Just a few more minutes to victory.",
        type: 'motivation',
        emoji: '🏁',
        personalizedReason: 'Final stretch encouragement',
      },
    };
  }

  return { shouldIntervene: false, intervention: null };
}

/**
 * Suggest session extension if user is in flow
 */
export function suggestSessionExtension(
  completedDuration: number,
  flowScore: number,
  profile: UserBehaviorProfile,
  context: AIContext
): { shouldExtend: boolean; suggestedExtension: number; reason: string } {
  // Only suggest extension for high flow states
  if (flowScore < 4) {
    return { shouldExtend: false, suggestedExtension: 0, reason: '' };
  }

  // Don't extend if already at max or fatigued
  if (completedDuration >= 60 || context.todayMinutes > 120) {
    return { shouldExtend: false, suggestedExtension: 0, reason: '' };
  }

  // Advanced users get extension suggestions
  if (profile.focusMaturityLevel === 'advanced' || profile.focusMaturityLevel === 'expert') {
    const extension = 15;
    return {
      shouldExtend: true,
      suggestedExtension: extension,
      reason: `You're in a flow state! Add ${extension} more minutes?`,
    };
  }

  return { shouldExtend: false, suggestedExtension: 0, reason: '' };
}
