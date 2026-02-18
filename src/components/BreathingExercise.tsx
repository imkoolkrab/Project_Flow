/**
 * BreathingExercise Component
 *
 * A premium, guided breathing exercise with beautiful animations
 * Inspired by Apple Watch breathing app and Headspace
 *
 * Techniques:
 * - Box Breathing (4-4-4-4): Navy SEAL technique for calm focus
 * - 4-7-8 Breathing: Dr. Weil's relaxation technique
 * - Focus Breath (4-6): Quick centering before focus sessions
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';
import { haptics } from '../services/sound';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CIRCLE_SIZE = Math.min(SCREEN_WIDTH * 0.7, 280);

export type BreathingTechnique =
  | 'box'
  | 'relaxing'
  | 'focus'
  | 'energizing'
  | 'coherent'
  | 'calming'
  | 'sleep'
  | 'anxiety'
  | 'wim-hof'
  | 'alternate'
  | 'ocean'
  | 'lion';

interface BreathingPattern {
  name: string;
  description: string;
  icon: string;
  inhale: number;
  hold1: number;
  exhale: number;
  hold2: number;
  cycles: number;
  category: 'focus' | 'calm' | 'energy' | 'sleep' | 'advanced';
  benefits: string[];
}

const BREATHING_PATTERNS: Record<BreathingTechnique, BreathingPattern> = {
  // FOCUS & CLARITY
  box: {
    name: 'Box Breathing',
    description: 'Navy SEAL technique for calm focus',
    icon: '🎯',
    inhale: 4,
    hold1: 4,
    exhale: 4,
    hold2: 4,
    cycles: 4,
    category: 'focus',
    benefits: ['Reduces stress', 'Improves focus', 'Calms nervous system'],
  },
  focus: {
    name: 'Quick Focus',
    description: 'Center yourself in 1 minute',
    icon: '⚡',
    inhale: 4,
    hold1: 0,
    exhale: 6,
    hold2: 0,
    cycles: 6,
    category: 'focus',
    benefits: ['Instant clarity', 'Pre-meeting prep', 'Mental reset'],
  },
  coherent: {
    name: 'Coherent Breathing',
    description: 'Heart-brain coherence at 5 breaths/min',
    icon: '💓',
    inhale: 6,
    hold1: 0,
    exhale: 6,
    hold2: 0,
    cycles: 5,
    category: 'focus',
    benefits: ['Heart rate variability', 'Emotional balance', 'Peak performance'],
  },

  // CALM & RELAXATION
  relaxing: {
    name: '4-7-8 Relaxing',
    description: 'Dr. Weil\'s natural tranquilizer',
    icon: '🧘',
    inhale: 4,
    hold1: 7,
    exhale: 8,
    hold2: 0,
    cycles: 4,
    category: 'calm',
    benefits: ['Deep relaxation', 'Reduces anxiety', 'Slows heart rate'],
  },
  calming: {
    name: 'Extended Exhale',
    description: 'Activate parasympathetic system',
    icon: '🌊',
    inhale: 4,
    hold1: 0,
    exhale: 8,
    hold2: 2,
    cycles: 6,
    category: 'calm',
    benefits: ['Instant calm', 'Reduces cortisol', 'Soothes nerves'],
  },
  anxiety: {
    name: 'Anxiety Relief',
    description: 'Grounding breath for panic moments',
    icon: '🛡️',
    inhale: 3,
    hold1: 3,
    exhale: 6,
    hold2: 3,
    cycles: 5,
    category: 'calm',
    benefits: ['Stops panic', 'Grounds you', 'Restores control'],
  },
  ocean: {
    name: 'Ocean Breath',
    description: 'Ujjayi - victorious breath for yoga',
    icon: '🌅',
    inhale: 5,
    hold1: 2,
    exhale: 5,
    hold2: 2,
    cycles: 8,
    category: 'calm',
    benefits: ['Warming', 'Meditative', 'Throat chakra'],
  },

  // ENERGY & ACTIVATION
  energizing: {
    name: 'Power Breath',
    description: 'Quick energizing bellows breath',
    icon: '🔥',
    inhale: 2,
    hold1: 0,
    exhale: 2,
    hold2: 0,
    cycles: 20,
    category: 'energy',
    benefits: ['Instant energy', 'Wakes you up', 'Clears brain fog'],
  },
  'wim-hof': {
    name: 'Wim Hof Method',
    description: 'Power breathing for resilience',
    icon: '❄️',
    inhale: 2,
    hold1: 0,
    exhale: 2,
    hold2: 0,
    cycles: 30,
    category: 'advanced',
    benefits: ['Boosts immunity', 'Increases energy', 'Mental strength'],
  },
  lion: {
    name: 'Lion\'s Breath',
    description: 'Release tension with powerful exhale',
    icon: '🦁',
    inhale: 4,
    hold1: 2,
    exhale: 4,
    hold2: 0,
    cycles: 5,
    category: 'energy',
    benefits: ['Releases tension', 'Clears throat', 'Empowering'],
  },

  // SLEEP & RECOVERY
  sleep: {
    name: 'Sleep Inducer',
    description: '4-8-8 pattern for deep sleep',
    icon: '🌙',
    inhale: 4,
    hold1: 8,
    exhale: 8,
    hold2: 0,
    cycles: 6,
    category: 'sleep',
    benefits: ['Induces sleep', 'Slows thoughts', 'Deep relaxation'],
  },

  // ADVANCED TECHNIQUES
  alternate: {
    name: 'Alternate Nostril',
    description: 'Nadi Shodhana - balance both hemispheres',
    icon: '☯️',
    inhale: 4,
    hold1: 4,
    exhale: 4,
    hold2: 4,
    cycles: 6,
    category: 'advanced',
    benefits: ['Balances mind', 'Clears channels', 'Harmony'],
  },

  // PERFORMANCE BREATHING
  tactical: {
    name: 'Tactical Breathing',
    description: 'Combat box breathing for peak performance',
    icon: '🎖️',
    inhale: 4,
    hold1: 4,
    exhale: 4,
    hold2: 4,
    cycles: 5,
    category: 'focus',
    benefits: ['Combat stress', 'Instant calm', 'Decision clarity'],
  },
  resonant: {
    name: 'Resonant Breathing',
    description: 'Optimize heart-brain synchronization',
    icon: '💓',
    inhale: 5,
    hold1: 0,
    exhale: 5,
    hold2: 0,
    cycles: 10,
    category: 'focus',
    benefits: ['HRV optimization', 'Vagal tone', 'Coherence'],
  },
  triangle: {
    name: 'Triangle Breathing',
    description: 'Simple 3-part rhythm for balance',
    icon: '△',
    inhale: 3,
    hold1: 3,
    exhale: 3,
    hold2: 0,
    cycles: 8,
    category: 'calm',
    benefits: ['Quick reset', 'Mental clarity', 'Easy to remember'],
  },
  square: {
    name: 'Square Breathing',
    description: 'Even sides for balanced energy',
    icon: '◻️',
    inhale: 5,
    hold1: 5,
    exhale: 5,
    hold2: 5,
    cycles: 4,
    category: 'focus',
    benefits: ['Symmetry', 'Grounding', 'Balanced energy'],
  },
};

type BreathPhase = 'idle' | 'inhale' | 'hold1' | 'exhale' | 'hold2' | 'complete';

interface BreathingExerciseProps {
  technique?: BreathingTechnique;
  onComplete?: () => void;
  onCancel?: () => void;
  showTechniqueSelector?: boolean;
}

export function BreathingExercise({
  technique: initialTechnique = 'focus',
  onComplete,
  onCancel,
  showTechniqueSelector = true,
}: BreathingExerciseProps) {
  const [technique, setTechnique] = useState<BreathingTechnique>(initialTechnique);
  const [phase, setPhase] = useState<BreathPhase>('idle');
  const [cycleCount, setCycleCount] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [isActive, setIsActive] = useState(false);

  const pattern = BREATHING_PATTERNS[technique];

  // Animations
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const opacityAnim = useRef(new Animated.Value(0.3)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const ringRotation = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Phase timing refs
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);

  const getPhaseText = useCallback(() => {
    switch (phase) {
      case 'idle': return 'Tap to begin';
      case 'inhale': return 'Breathe in';
      case 'hold1': return 'Hold';
      case 'exhale': return 'Breathe out';
      case 'hold2': return 'Hold';
      case 'complete': return 'Well done';
      default: return '';
    }
  }, [phase]);

  const getPhaseDuration = useCallback((p: BreathPhase): number => {
    switch (p) {
      case 'inhale': return pattern.inhale;
      case 'hold1': return pattern.hold1;
      case 'exhale': return pattern.exhale;
      case 'hold2': return pattern.hold2;
      default: return 0;
    }
  }, [pattern]);

  const getNextPhase = useCallback((currentPhase: BreathPhase): BreathPhase => {
    switch (currentPhase) {
      case 'idle': return 'inhale';
      case 'inhale': return pattern.hold1 > 0 ? 'hold1' : 'exhale';
      case 'hold1': return 'exhale';
      case 'exhale': return pattern.hold2 > 0 ? 'hold2' : 'inhale';
      case 'hold2': return 'inhale';
      default: return 'idle';
    }
  }, [pattern]);

  const animatePhase = useCallback((p: BreathPhase) => {
    const duration = getPhaseDuration(p) * 1000;

    // Reset pulse
    pulseAnim.setValue(1);

    switch (p) {
      case 'inhale':
        // Expand circle
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 1,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 1,
            duration,
            useNativeDriver: true,
          }),
        ]).start();
        break;

      case 'exhale':
        // Contract circle
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 0.6,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 0.4,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration,
            useNativeDriver: true,
          }),
        ]).start();
        break;

      case 'hold1':
      case 'hold2':
        // Gentle pulse during hold
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.02,
              duration: 500,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 500,
              useNativeDriver: true,
            }),
          ]),
          { iterations: Math.ceil(duration / 1000) }
        ).start();
        break;

      case 'complete':
        // Celebration animation
        Animated.sequence([
          Animated.spring(scaleAnim, {
            toValue: 1.1,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 0.8,
            useNativeDriver: true,
          }),
        ]).start();
        break;
    }
  }, [getPhaseDuration, scaleAnim, opacityAnim, glowAnim, pulseAnim]);

  const runPhase = useCallback((p: BreathPhase, cycle: number) => {
    const duration = getPhaseDuration(p);

    if (duration === 0) {
      // Skip to next phase immediately
      const next = getNextPhase(p);
      if (next === 'inhale' && cycle >= pattern.cycles) {
        setPhase('complete');
        setIsActive(false);
        haptics.success();
        animatePhase('complete');
        onComplete?.();
      } else {
        runPhase(next, next === 'inhale' ? cycle + 1 : cycle);
      }
      return;
    }

    setPhase(p);
    setCountdown(duration);
    animatePhase(p);

    // Haptic feedback on phase change
    if (p === 'inhale' || p === 'exhale') {
      haptics.light();
    }

    // Countdown timer
    countdownRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          if (countdownRef.current) clearInterval(countdownRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Phase duration timer
    timerRef.current = setTimeout(() => {
      if (countdownRef.current) clearInterval(countdownRef.current);

      const next = getNextPhase(p);
      const newCycle = next === 'inhale' ? cycle + 1 : cycle;

      if (next === 'inhale' && newCycle > pattern.cycles) {
        setPhase('complete');
        setCycleCount(pattern.cycles);
        setIsActive(false);
        haptics.success();
        animatePhase('complete');
        onComplete?.();
      } else {
        if (next === 'inhale') setCycleCount(newCycle);
        runPhase(next, newCycle);
      }
    }, duration * 1000);
  }, [getPhaseDuration, getNextPhase, pattern.cycles, animatePhase, onComplete]);

  const handleStart = useCallback(() => {
    if (isActive) return;

    setIsActive(true);
    setCycleCount(1);
    runPhase('inhale', 1);

    // Start ring rotation
    Animated.loop(
      Animated.timing(ringRotation, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
      })
    ).start();
  }, [isActive, runPhase, ringRotation]);

  const handleStop = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);

    setIsActive(false);
    setPhase('idle');
    setCycleCount(0);
    setCountdown(0);

    // Reset animations
    scaleAnim.setValue(0.6);
    opacityAnim.setValue(0.3);
    glowAnim.setValue(0);
    ringRotation.stopAnimation();
    ringRotation.setValue(0);

    onCancel?.();
  }, [scaleAnim, opacityAnim, glowAnim, ringRotation, onCancel]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  const ringRotationInterpolate = ringRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.6],
  });

  return (
    <View style={styles.container}>
      {/* Technique Selector */}
      {showTechniqueSelector && phase === 'idle' && (
        <View style={styles.techniqueSelector}>
          {(Object.keys(BREATHING_PATTERNS) as BreathingTechnique[]).map((t) => (
            <TouchableOpacity
              key={t}
              style={[
                styles.techniqueButton,
                technique === t && styles.techniqueButtonActive,
              ]}
              onPress={() => setTechnique(t)}
            >
              <Text style={styles.techniqueIcon}>{BREATHING_PATTERNS[t].icon}</Text>
              <Text style={[
                styles.techniqueName,
                technique === t && styles.techniqueNameActive,
              ]}>
                {BREATHING_PATTERNS[t].name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Main Breathing Circle */}
      <View style={styles.circleContainer}>
        {/* Outer glow ring */}
        <Animated.View
          style={[
            styles.glowRing,
            {
              opacity: glowOpacity,
              transform: [{ rotate: ringRotationInterpolate }],
            },
          ]}
        />

        {/* Animated circles */}
        <TouchableOpacity
          style={styles.circleWrapper}
          onPress={isActive ? handleStop : handleStart}
          activeOpacity={0.9}
        >
          {/* Outer ring */}
          <Animated.View
            style={[
              styles.outerCircle,
              {
                transform: [
                  { scale: scaleAnim },
                  { scale: pulseAnim },
                ],
                opacity: opacityAnim,
              },
            ]}
          />

          {/* Inner circle */}
          <Animated.View
            style={[
              styles.innerCircle,
              {
                transform: [
                  { scale: Animated.multiply(scaleAnim, 0.85) },
                  { scale: pulseAnim },
                ],
              },
            ]}
          >
            {/* Center content */}
            <View style={styles.centerContent}>
              <Text style={styles.phaseText}>{getPhaseText()}</Text>
              {countdown > 0 && (
                <Text style={styles.countdownText}>{countdown}</Text>
              )}
              {phase === 'complete' && (
                <Text style={styles.completedIcon}>✨</Text>
              )}
            </View>
          </Animated.View>
        </TouchableOpacity>
      </View>

      {/* Progress indicator */}
      {isActive && (
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>
            Cycle {cycleCount} of {pattern.cycles}
          </Text>
          <View style={styles.progressDots}>
            {Array.from({ length: pattern.cycles }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.progressDot,
                  i < cycleCount && styles.progressDotActive,
                ]}
              />
            ))}
          </View>
        </View>
      )}

      {/* Description */}
      {phase === 'idle' && (
        <View style={styles.descriptionContainer}>
          <Text style={styles.descriptionTitle}>{pattern.name}</Text>
          <Text style={styles.descriptionText}>{pattern.description}</Text>
          <Text style={styles.timingText}>
            {pattern.inhale}s inhale
            {pattern.hold1 > 0 && ` • ${pattern.hold1}s hold`}
            {` • ${pattern.exhale}s exhale`}
            {pattern.hold2 > 0 && ` • ${pattern.hold2}s hold`}
          </Text>
        </View>
      )}

      {/* Cancel button during exercise */}
      {isActive && (
        <TouchableOpacity style={styles.cancelButton} onPress={handleStop}>
          <Text style={styles.cancelText}>End Exercise</Text>
        </TouchableOpacity>
      )}

      {/* Start another or done */}
      {phase === 'complete' && (
        <View style={styles.completeActions}>
          <TouchableOpacity
            style={styles.doneButton}
            onPress={() => {
              setPhase('idle');
              setCycleCount(0);
            }}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },

  // Technique Selector
  techniqueSelector: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  techniqueButton: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.subtle,
    minWidth: 90,
  },
  techniqueButtonActive: {
    backgroundColor: COLORS.tintLight,
    borderWidth: 1,
    borderColor: COLORS.tint,
  },
  techniqueIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  techniqueName: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  techniqueNameActive: {
    color: COLORS.tint,
  },

  // Circle Container
  circleContainer: {
    width: CIRCLE_SIZE + 40,
    height: CIRCLE_SIZE + 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowRing: {
    position: 'absolute',
    width: CIRCLE_SIZE + 30,
    height: CIRCLE_SIZE + 30,
    borderRadius: (CIRCLE_SIZE + 30) / 2,
    borderWidth: 2,
    borderColor: BRAND.blue,
    borderStyle: 'dashed',
  },
  circleWrapper: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerCircle: {
    position: 'absolute',
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: BRAND.blueSubtle,
    borderWidth: 3,
    borderColor: BRAND.blue,
  },
  innerCircle: {
    width: CIRCLE_SIZE * 0.85,
    height: CIRCLE_SIZE * 0.85,
    borderRadius: (CIRCLE_SIZE * 0.85) / 2,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: BRAND.blue,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  centerContent: {
    alignItems: 'center',
  },
  phaseText: {
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  countdownText: {
    fontSize: 48,
    fontWeight: '200',
    color: BRAND.blue,
    marginTop: SPACING.sm,
    fontVariant: ['tabular-nums'],
  },
  completedIcon: {
    fontSize: 48,
    marginTop: SPACING.sm,
  },

  // Progress
  progressContainer: {
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  progressText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  progressDots: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.subtle,
  },
  progressDotActive: {
    backgroundColor: BRAND.blue,
  },

  // Description
  descriptionContainer: {
    alignItems: 'center',
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  descriptionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  timingText: {
    fontSize: 12,
    color: COLORS.textTertiary,
    fontVariant: ['tabular-nums'],
  },

  // Actions
  cancelButton: {
    marginTop: SPACING.xl,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  cancelText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  completeActions: {
    marginTop: SPACING.xl,
  },
  doneButton: {
    backgroundColor: BRAND.blue,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xxl,
    borderRadius: RADIUS.full,
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
