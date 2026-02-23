import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';

/**
 * Smart Breaks Component
 *
 * AI-powered break recommendations with:
 * - Micro-exercises (eye rest, stretching, movement)
 * - Break timer with return reminders
 * - Break quality tracking
 * - Personalized suggestions based on session type
 */

export type BreakType = 'eye-rest' | 'stretch' | 'movement' | 'hydration' | 'mindfulness' | 'social';

export interface BreakActivity {
  id: string;
  type: BreakType;
  name: string;
  description: string;
  duration: number; // seconds
  icon: string;
  color: string;
  benefits: string[];
  steps?: string[];
  isQuick?: boolean;
}

// Pre-defined break activities
export const BREAK_ACTIVITIES: BreakActivity[] = [
  // Eye Rest
  {
    id: 'eye-20-20',
    type: 'eye-rest',
    name: '20-20-20 Rule',
    description: 'Look at something 20 feet away for 20 seconds',
    duration: 20,
    icon: '👁️',
    color: '#06B6D4',
    benefits: ['Reduces eye strain', 'Prevents dry eyes', 'Improves focus'],
    steps: [
      'Look away from your screen',
      'Focus on something 20 feet away',
      'Keep looking for 20 seconds',
      'Blink naturally',
    ],
    isQuick: true,
  },
  {
    id: 'eye-palming',
    type: 'eye-rest',
    name: 'Eye Palming',
    description: 'Relax your eyes with gentle warmth',
    duration: 60,
    icon: '🙌',
    color: '#06B6D4',
    benefits: ['Deep relaxation', 'Reduces tension', 'Soothes tired eyes'],
    steps: [
      'Rub your palms together to warm them',
      'Cup your palms over your closed eyes',
      'Don\'t press on your eyeballs',
      'Breathe deeply and relax',
    ],
  },

  // Stretches
  {
    id: 'neck-rolls',
    type: 'stretch',
    name: 'Neck Rolls',
    description: 'Release neck tension',
    duration: 45,
    icon: '🦢',
    color: '#E8863A',
    benefits: ['Relieves neck pain', 'Improves posture', 'Reduces headaches'],
    steps: [
      'Drop your chin to chest',
      'Slowly roll head to right shoulder',
      'Roll back through center',
      'Roll to left shoulder',
      'Repeat 3 times each direction',
    ],
  },
  {
    id: 'shoulder-shrugs',
    type: 'stretch',
    name: 'Shoulder Shrugs',
    description: 'Release shoulder tension',
    duration: 30,
    icon: '💪',
    color: '#E8863A',
    benefits: ['Releases tension', 'Improves circulation', 'Reduces stiffness'],
    steps: [
      'Raise shoulders towards ears',
      'Hold for 5 seconds',
      'Drop shoulders down',
      'Repeat 5 times',
    ],
    isQuick: true,
  },
  {
    id: 'wrist-stretch',
    type: 'stretch',
    name: 'Wrist Stretch',
    description: 'Prevent carpal tunnel',
    duration: 40,
    icon: '✋',
    color: '#E8863A',
    benefits: ['Prevents RSI', 'Improves flexibility', 'Reduces typing strain'],
    steps: [
      'Extend arm with palm up',
      'Pull fingers down with other hand',
      'Hold for 15 seconds',
      'Switch hands and repeat',
    ],
  },
  {
    id: 'desk-twist',
    type: 'stretch',
    name: 'Seated Twist',
    description: 'Stretch your spine',
    duration: 60,
    icon: '🔄',
    color: '#E8863A',
    benefits: ['Spinal mobility', 'Core engagement', 'Back relief'],
    steps: [
      'Sit up straight in chair',
      'Place right hand on left knee',
      'Twist gently to the left',
      'Hold for 15 seconds',
      'Switch sides',
    ],
  },

  // Movement
  {
    id: 'walk-break',
    type: 'movement',
    name: 'Quick Walk',
    description: 'Get your blood flowing',
    duration: 120,
    icon: '🚶',
    color: '#22C55E',
    benefits: ['Increases energy', 'Clears mind', 'Burns calories'],
    steps: [
      'Stand up from your desk',
      'Walk around for 2 minutes',
      'Take stairs if possible',
      'Return refreshed',
    ],
  },
  {
    id: 'jumping-jacks',
    type: 'movement',
    name: 'Jumping Jacks',
    description: 'Quick energy boost',
    duration: 30,
    icon: '⭐',
    color: '#22C55E',
    benefits: ['Energy boost', 'Heart rate up', 'Quick refresh'],
    steps: [
      'Stand with feet together',
      'Jump and spread legs',
      'Raise arms overhead',
      'Jump back to start',
      'Do 15-20 reps',
    ],
    isQuick: true,
  },
  {
    id: 'desk-squats',
    type: 'movement',
    name: 'Desk Squats',
    description: 'Strengthen legs at work',
    duration: 45,
    icon: '🏋️',
    color: '#22C55E',
    benefits: ['Leg strength', 'Core activation', 'Posture improvement'],
    steps: [
      'Stand in front of chair',
      'Lower as if sitting',
      'Stop just above seat',
      'Stand back up',
      'Repeat 10 times',
    ],
  },

  // Hydration
  {
    id: 'water-break',
    type: 'hydration',
    name: 'Hydration Break',
    description: 'Drink water for mental clarity',
    duration: 30,
    icon: '💧',
    color: '#3B82F6',
    benefits: ['Mental clarity', 'Energy boost', 'Prevents fatigue'],
    steps: [
      'Get a glass of water',
      'Drink slowly',
      'Take deep breaths between sips',
      'Finish the full glass',
    ],
    isQuick: true,
  },
  {
    id: 'tea-ritual',
    type: 'hydration',
    name: 'Tea Ritual',
    description: 'Mindful tea preparation',
    duration: 180,
    icon: '🍵',
    color: '#3B82F6',
    benefits: ['Relaxation', 'Hydration', 'Mental reset'],
    steps: [
      'Boil water mindfully',
      'Choose your tea',
      'Steep for proper time',
      'Enjoy without distractions',
    ],
  },

  // Mindfulness
  {
    id: 'breath-reset',
    type: 'mindfulness',
    name: 'Breath Reset',
    description: '5 deep breaths to center',
    duration: 30,
    icon: '🌬️',
    color: '#0D7C66',
    benefits: ['Stress relief', 'Mental clarity', 'Calms nerves'],
    steps: [
      'Close your eyes',
      'Breathe in for 4 counts',
      'Hold for 2 counts',
      'Exhale for 6 counts',
      'Repeat 5 times',
    ],
    isQuick: true,
  },
  {
    id: 'gratitude-moment',
    type: 'mindfulness',
    name: 'Gratitude Moment',
    description: 'Think of 3 things you\'re grateful for',
    duration: 60,
    icon: '🙏',
    color: '#0D7C66',
    benefits: ['Mood boost', 'Perspective shift', 'Stress reduction'],
    steps: [
      'Close your eyes',
      'Think of something you\'re grateful for',
      'Really feel the gratitude',
      'Think of 2 more things',
      'Smile and open eyes',
    ],
  },

  // Social
  {
    id: 'colleague-chat',
    type: 'social',
    name: 'Quick Chat',
    description: 'Connect with a colleague',
    duration: 120,
    icon: '💬',
    color: '#F59E0B',
    benefits: ['Social connection', 'Mental break', 'Team building'],
    steps: [
      'Find a colleague nearby',
      'Have a non-work chat',
      'Keep it brief but genuine',
      'Return to work refreshed',
    ],
  },
];

/**
 * Get a contextual break recommendation from the SmartBreaks catalog.
 * Standalone function usable outside the SmartBreaksSelector component.
 */
export function getContextualBreakRecommendation(context: {
  sessionType?: string;
  blockNumber: number;
  timeOfDay: number;
}): BreakActivity {
  let type: BreakType;
  if (context.blockNumber <= 1) type = 'eye-rest';
  else if (context.blockNumber === 2) type = 'hydration';
  else if (context.blockNumber >= 3) type = 'movement';
  else type = 'stretch';

  if (context.timeOfDay >= 21 || context.timeOfDay < 6) type = 'mindfulness';

  const candidates = BREAK_ACTIVITIES.filter((a) => a.type === type);
  return candidates[Math.floor(Math.random() * candidates.length)] || BREAK_ACTIVITIES[0];
}

/**
 * Find a SmartBreaks activity by ID, with optional type fallback.
 */
export function findBreakActivityById(
  id: string,
  fallbackType?: BreakType,
): BreakActivity | null {
  return (
    BREAK_ACTIVITIES.find((a) => a.id === id) ||
    (fallbackType ? BREAK_ACTIVITIES.find((a) => a.type === fallbackType) : null) ||
    null
  );
}

// Break Activity Card
function BreakActivityCard({
  activity,
  onStart,
  isRecommended,
}: {
  activity: BreakActivity;
  onStart: () => void;
  isRecommended?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[styles.activityCard, isRecommended && styles.activityCardRecommended]}
      onPress={onStart}
      activeOpacity={0.8}
    >
      {isRecommended && (
        <View style={styles.recommendedBadge}>
          <Text style={styles.recommendedText}>AI Pick</Text>
        </View>
      )}

      <View style={[styles.activityIcon, { backgroundColor: `${activity.color}15` }]}>
        <Text style={styles.activityEmoji}>{activity.icon}</Text>
        {activity.isQuick && (
          <View style={styles.quickBadge}>
            <Text style={styles.quickText}>⚡</Text>
          </View>
        )}
      </View>

      <View style={styles.activityInfo}>
        <Text style={styles.activityName}>{activity.name}</Text>
        <Text style={styles.activityDescription}>{activity.description}</Text>
        <Text style={[styles.activityDuration, { color: activity.color }]}>
          {activity.duration < 60 ? `${activity.duration}s` : `${Math.round(activity.duration / 60)}m`}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// Active Break Screen
export function ActiveBreak({
  activity,
  onComplete,
  onSkip,
}: {
  activity: BreakActivity;
  onComplete: () => void;
  onSkip: () => void;
}) {
  const [timeLeft, setTimeLeft] = useState(activity.duration);
  const [currentStep, setCurrentStep] = useState(0);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Timer countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Auto-complete when timer ends
  useEffect(() => {
    if (timeLeft === 0) {
      onComplete();
    }
  }, [timeLeft]);

  // Progress animation
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: (activity.duration - timeLeft) / activity.duration,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [timeLeft]);

  // Pulse animation
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Step navigation
  const steps = activity.steps || [];
  const stepDuration = activity.duration / Math.max(steps.length, 1);

  useEffect(() => {
    if (steps.length > 0) {
      const elapsed = activity.duration - timeLeft;
      const newStep = Math.min(Math.floor(elapsed / stepDuration), steps.length - 1);
      setCurrentStep(newStep);
    }
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}:${secs.toString().padStart(2, '0')}` : `${secs}s`;
  };

  return (
    <View style={styles.activeBreakContainer}>
      <LinearGradient
        colors={[`${activity.color}20`, COLORS.bg]}
        style={styles.activeBreakGradient}
      />

      {/* Header */}
      <View style={styles.activeBreakHeader}>
        <TouchableOpacity style={styles.skipButton} onPress={onSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Main content */}
      <View style={styles.activeBreakContent}>
        {/* Icon */}
        <Animated.View style={[
          styles.activeBreakIcon,
          { backgroundColor: `${activity.color}20`, transform: [{ scale: pulseAnim }] }
        ]}>
          <Text style={styles.activeBreakEmoji}>{activity.icon}</Text>
        </Animated.View>

        {/* Title */}
        <Text style={styles.activeBreakTitle}>{activity.name}</Text>

        {/* Timer */}
        <Text style={[styles.activeBreakTimer, { color: activity.color }]}>
          {formatTime(timeLeft)}
        </Text>

        {/* Progress ring */}
        <View style={styles.progressRingContainer}>
          <View style={styles.progressRingBg} />
          <Animated.View style={[
            styles.progressRingFill,
            {
              backgroundColor: activity.color,
              transform: [{
                rotate: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg'],
                }),
              }],
            }
          ]} />
        </View>

        {/* Current step */}
        {steps.length > 0 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepNumber}>Step {currentStep + 1}/{steps.length}</Text>
            <Text style={styles.stepText}>{steps[currentStep]}</Text>
          </View>
        )}

        {/* Benefits */}
        <View style={styles.benefitsContainer}>
          {activity.benefits.map((benefit, index) => (
            <View key={index} style={[styles.benefitBadge, { backgroundColor: `${activity.color}15` }]}>
              <Text style={[styles.benefitText, { color: activity.color }]}>✓ {benefit}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Complete button (appears when timer ends) */}
      {timeLeft === 0 && (
        <TouchableOpacity
          style={[styles.completeButton, { backgroundColor: activity.color }]}
          onPress={onComplete}
        >
          <Text style={styles.completeButtonText}>Done!</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// Break Timer Widget
export function BreakTimerWidget({
  breakDuration,
  onBreakEnd,
  onExtend,
}: {
  breakDuration: number;
  onBreakEnd: () => void;
  onExtend: () => void;
}) {
  const [timeLeft, setTimeLeft] = useState(breakDuration);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onBreakEnd();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = (breakDuration - timeLeft) / breakDuration;

  return (
    <View style={styles.timerWidget}>
      <View style={styles.timerHeader}>
        <Text style={styles.timerLabel}>Break Time</Text>
        <Text style={styles.timerValue}>{formatTime(timeLeft)}</Text>
      </View>
      <View style={styles.timerProgressBg}>
        <LinearGradient
          colors={[BRAND.blue, BRAND.pink]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.timerProgressFill, { width: `${progress * 100}%` }]}
        />
      </View>
      <View style={styles.timerActions}>
        <TouchableOpacity style={styles.timerActionButton} onPress={onBreakEnd}>
          <Text style={styles.timerActionText}>End Break</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.timerActionButtonPrimary} onPress={onExtend}>
          <Text style={styles.timerActionTextPrimary}>+5 min</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Main Smart Breaks Selector
export function SmartBreaksSelector({
  recommendedActivity,
  onSelectActivity,
  sessionType,
}: {
  recommendedActivity?: BreakActivity;
  onSelectActivity: (activity: BreakActivity) => void;
  sessionType?: 'work' | 'study' | 'creative';
}) {
  const [selectedType, setSelectedType] = useState<BreakType | 'all'>('all');

  const types: Array<{ id: BreakType | 'all'; label: string; icon: string }> = [
    { id: 'all', label: 'All', icon: '✨' },
    { id: 'eye-rest', label: 'Eyes', icon: '👁️' },
    { id: 'stretch', label: 'Stretch', icon: '🧘' },
    { id: 'movement', label: 'Move', icon: '🚶' },
    { id: 'mindfulness', label: 'Mind', icon: '🧠' },
    { id: 'hydration', label: 'Hydrate', icon: '💧' },
  ];

  const filteredActivities = selectedType === 'all'
    ? BREAK_ACTIVITIES
    : BREAK_ACTIVITIES.filter(a => a.type === selectedType);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Take a Break</Text>
        <Text style={styles.subtitle}>Choose an activity to recharge</Text>
      </View>

      {/* Type filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.typesScroll}
      >
        {types.map((type) => (
          <TouchableOpacity
            key={type.id}
            style={[styles.typeButton, selectedType === type.id && styles.typeButtonActive]}
            onPress={() => setSelectedType(type.id)}
          >
            <Text style={styles.typeIcon}>{type.icon}</Text>
            <Text style={[
              styles.typeLabel,
              selectedType === type.id && styles.typeLabelActive
            ]}>
              {type.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Recommended */}
      {recommendedActivity && selectedType === 'all' && (
        <View style={styles.recommendedSection}>
          <Text style={styles.sectionTitle}>Recommended for You</Text>
          <BreakActivityCard
            activity={recommendedActivity}
            onStart={() => onSelectActivity(recommendedActivity)}
            isRecommended
          />
        </View>
      )}

      {/* Quick breaks */}
      {selectedType === 'all' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Breaks (Under 1 min)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.quickBreaksRow}>
              {BREAK_ACTIVITIES.filter(a => a.isQuick).map((activity) => (
                <TouchableOpacity
                  key={activity.id}
                  style={[styles.quickBreakCard, { backgroundColor: `${activity.color}15` }]}
                  onPress={() => onSelectActivity(activity)}
                >
                  <Text style={styles.quickBreakIcon}>{activity.icon}</Text>
                  <Text style={styles.quickBreakName}>{activity.name}</Text>
                  <Text style={[styles.quickBreakDuration, { color: activity.color }]}>
                    {activity.duration}s
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      {/* All activities */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {selectedType === 'all' ? 'All Activities' : types.find(t => t.id === selectedType)?.label}
        </Text>
        <ScrollView showsVerticalScrollIndicator={false}>
          {filteredActivities.map((activity) => (
            <BreakActivityCard
              key={activity.id}
              activity={activity}
              onStart={() => onSelectActivity(activity)}
            />
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 4,
  },

  // Type filters
  typesScroll: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    gap: SPACING.sm,
  },
  typeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.subtle,
    gap: 6,
  },
  typeButtonActive: {
    backgroundColor: BRAND.blue,
  },
  typeIcon: {
    fontSize: 14,
  },
  typeLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  typeLabelActive: {
    color: '#FFFFFF',
  },

  // Sections
  section: {
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
  },
  recommendedSection: {
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
    letterSpacing: -0.3,
  },

  // Activity card
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  activityCardRecommended: {
    borderColor: BRAND.blue,
    backgroundColor: `${BRAND.blue}05`,
  },
  recommendedBadge: {
    position: 'absolute',
    top: -8,
    right: 12,
    backgroundColor: BRAND.blue,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  recommendedText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  activityIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  activityEmoji: {
    fontSize: 26,
  },
  quickBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.warning,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickText: {
    fontSize: 10,
  },
  activityInfo: {
    flex: 1,
  },
  activityName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  activityDescription: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  activityDuration: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },

  // Quick breaks
  quickBreaksRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  quickBreakCard: {
    width: 100,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
  },
  quickBreakIcon: {
    fontSize: 28,
    marginBottom: 4,
  },
  quickBreakName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  quickBreakDuration: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },

  // Active break
  activeBreakContainer: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  activeBreakGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  activeBreakHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: SPACING.md,
  },
  skipButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  activeBreakContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  activeBreakIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  activeBreakEmoji: {
    fontSize: 56,
  },
  activeBreakTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
    marginBottom: SPACING.sm,
  },
  activeBreakTimer: {
    fontSize: 64,
    fontWeight: '800',
    letterSpacing: -2,
    marginBottom: SPACING.lg,
  },
  progressRingContainer: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    opacity: 0.3,
  },
  progressRingBg: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 8,
    borderColor: COLORS.subtle,
  },
  progressRingFill: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 8,
    borderLeftColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: 'transparent',
  },
  stepContainer: {
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  stepNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textTertiary,
    marginBottom: 4,
  },
  stepText: {
    fontSize: 18,
    fontWeight: '500',
    color: COLORS.textPrimary,
    textAlign: 'center',
    lineHeight: 26,
  },
  benefitsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.xl,
  },
  benefitBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  benefitText: {
    fontSize: 12,
    fontWeight: '600',
  },
  completeButton: {
    margin: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
  },
  completeButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Timer widget
  timerWidget: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  timerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  timerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  timerValue: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  timerProgressBg: {
    height: 6,
    backgroundColor: COLORS.subtle,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  timerProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  timerActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  timerActionButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.subtle,
  },
  timerActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  timerActionButtonPrimary: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: RADIUS.md,
    backgroundColor: BRAND.blue,
  },
  timerActionTextPrimary: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default SmartBreaksSelector;
