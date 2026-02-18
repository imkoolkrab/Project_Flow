/**
 * Breathing Exercise Component - Animated breathing guide
 *
 * Features:
 * - Circular breathing animation
 * - Phase indicators (inhale, hold, exhale)
 * - Haptic feedback
 * - Progress tracking
 * - Multiple exercise patterns
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from '../../constants/theme';
import {
  BiometricsService,
  type BreathingExercise as BreathingExerciseType,
  BREATHING_EXERCISES,
} from '../../services/biometricsService';

const { width } = Dimensions.get('window');
const CIRCLE_SIZE = width * 0.7;

interface BreathingExerciseProps {
  exercise?: BreathingExerciseType;
  onComplete?: () => void;
  onCancel?: () => void;
}

type BreathPhase = 'inhale' | 'hold' | 'exhale' | 'holdEmpty' | 'ready';

const PHASE_CONFIG: Record<BreathPhase, { label: string; color: string; instruction: string }> = {
  ready: { label: 'Ready', color: '#8E8E93', instruction: 'Tap to begin' },
  inhale: { label: 'Inhale', color: '#4facfe', instruction: 'Breathe in slowly' },
  hold: { label: 'Hold', color: '#43e97b', instruction: 'Hold your breath' },
  exhale: { label: 'Exhale', color: '#f093fb', instruction: 'Release slowly' },
  holdEmpty: { label: 'Hold', color: '#fa709a', instruction: 'Pause empty' },
};

export function BreathingExercise({
  exercise = BREATHING_EXERCISES[0],
  onComplete,
  onCancel,
}: BreathingExerciseProps) {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<BreathPhase>('ready');
  const [cycleCount, setCycleCount] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);

  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const opacityAnim = useRef(new Animated.Value(0.3)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);

  const totalDuration = exercise.duration * 60; // seconds
  const cycleLength =
    exercise.pattern.inhale +
    exercise.pattern.hold +
    exercise.pattern.exhale +
    exercise.pattern.holdEmpty;

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (animationRef.current) animationRef.current.stop();
    };
  }, []);

  useEffect(() => {
    if (isActive) {
      startBreathingCycle();
    } else {
      stopBreathingCycle();
    }
  }, [isActive]);

  const startBreathingCycle = () => {
    setElapsedTime(0);
    setCycleCount(1);
    runCycle();

    intervalRef.current = setInterval(() => {
      setElapsedTime((prev) => {
        const next = prev + 1;
        if (next >= totalDuration) {
          handleComplete();
          return prev;
        }
        return next;
      });
    }, 1000);
  };

  const stopBreathingCycle = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (animationRef.current) {
      animationRef.current.stop();
    }
    resetAnimations();
    setPhase('ready');
  };

  const resetAnimations = () => {
    scaleAnim.setValue(0.6);
    opacityAnim.setValue(0.3);
    progressAnim.setValue(0);
  };

  const runCycle = () => {
    const { inhale, hold, exhale, holdEmpty } = exercise.pattern;

    // Create animation sequence
    const sequence: Animated.CompositeAnimation[] = [];

    // Inhale
    if (inhale > 0) {
      sequence.push(
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: inhale * 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 1,
            duration: inhale * 1000,
            useNativeDriver: true,
          }),
        ])
      );
    }

    // Hold (after inhale)
    if (hold > 0) {
      sequence.push(
        Animated.delay(hold * 1000)
      );
    }

    // Exhale
    if (exhale > 0) {
      sequence.push(
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 0.6,
            duration: exhale * 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 0.3,
            duration: exhale * 1000,
            useNativeDriver: true,
          }),
        ])
      );
    }

    // Hold empty
    if (holdEmpty > 0) {
      sequence.push(
        Animated.delay(holdEmpty * 1000)
      );
    }

    animationRef.current = Animated.loop(
      Animated.sequence(sequence)
    );

    animationRef.current.start();

    // Phase tracking
    trackPhases();
  };

  const trackPhases = () => {
    const { inhale, hold, exhale, holdEmpty } = exercise.pattern;
    let phaseTime = 0;

    const updatePhase = () => {
      const cycleTime = (elapsedTime % cycleLength);

      if (cycleTime < inhale) {
        if (phase !== 'inhale') {
          setPhase('inhale');
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      } else if (cycleTime < inhale + hold) {
        if (phase !== 'hold') {
          setPhase('hold');
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
      } else if (cycleTime < inhale + hold + exhale) {
        if (phase !== 'exhale') {
          setPhase('exhale');
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      } else {
        if (phase !== 'holdEmpty' && holdEmpty > 0) {
          setPhase('holdEmpty');
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
      }
    };

    // Update phase every 100ms
    const phaseInterval = setInterval(updatePhase, 100);
    return () => clearInterval(phaseInterval);
  };

  // Update phase based on elapsed time
  useEffect(() => {
    if (!isActive) return;

    const { inhale, hold, exhale, holdEmpty } = exercise.pattern;
    const cycleTime = elapsedTime % cycleLength;
    const newCycle = Math.floor(elapsedTime / cycleLength) + 1;

    if (newCycle !== cycleCount) {
      setCycleCount(newCycle);
    }

    if (cycleTime < inhale) {
      if (phase !== 'inhale') {
        setPhase('inhale');
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } else if (cycleTime < inhale + hold) {
      if (phase !== 'hold') {
        setPhase('hold');
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    } else if (cycleTime < inhale + hold + exhale) {
      if (phase !== 'exhale') {
        setPhase('exhale');
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } else if (holdEmpty > 0) {
      if (phase !== 'holdEmpty') {
        setPhase('holdEmpty');
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    }
  }, [elapsedTime, isActive]);

  const handleComplete = () => {
    setIsActive(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onComplete?.();
  };

  const handleStart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsActive(true);
  };

  const handleStop = () => {
    setIsActive(false);
    onCancel?.();
  };

  const phaseConfig = PHASE_CONFIG[phase];
  const progress = elapsedTime / totalDuration;
  const remainingTime = totalDuration - elapsedTime;
  const minutes = Math.floor(remainingTime / 60);
  const seconds = remainingTime % 60;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1a1a2e', '#16213e', '#0f3460']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={handleStop}>
            <Ionicons name="close" size={28} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.exerciseName}>{exercise.name}</Text>
            <Text style={styles.exerciseDesc}>{exercise.description}</Text>
          </View>
        </View>

        {/* Main Circle */}
        <View style={styles.circleContainer}>
          {/* Outer ring */}
          <View style={styles.outerRing}>
            {/* Progress ring */}
            <View style={[styles.progressRing, { opacity: isActive ? 1 : 0.3 }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: phaseConfig.color,
                    transform: [{ rotate: `${progress * 360}deg` }],
                  },
                ]}
              />
            </View>
          </View>

          {/* Breathing circle */}
          <Animated.View
            style={[
              styles.breathCircle,
              {
                transform: [{ scale: scaleAnim }],
                opacity: opacityAnim,
                backgroundColor: phaseConfig.color,
              },
            ]}
          >
            <LinearGradient
              colors={[phaseConfig.color, phaseConfig.color + '80']}
              style={styles.breathGradient}
            >
              {/* Phase indicator */}
              <Text style={styles.phaseLabel}>{phaseConfig.label}</Text>
              <Text style={styles.phaseInstruction}>{phaseConfig.instruction}</Text>
            </LinearGradient>
          </Animated.View>

          {/* Tap to start overlay */}
          {!isActive && (
            <TouchableOpacity
              style={styles.startOverlay}
              onPress={handleStart}
              activeOpacity={0.8}
            >
              <BlurView intensity={20} style={styles.startButton}>
                <Ionicons name="play" size={48} color="#FFFFFF" />
                <Text style={styles.startText}>Tap to Begin</Text>
              </BlurView>
            </TouchableOpacity>
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{cycleCount}</Text>
            <Text style={styles.statLabel}>Cycle</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>
              {minutes}:{seconds.toString().padStart(2, '0')}
            </Text>
            <Text style={styles.statLabel}>Remaining</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{Math.round(progress * 100)}%</Text>
            <Text style={styles.statLabel}>Complete</Text>
          </View>
        </View>

        {/* Pattern Info */}
        <View style={styles.patternContainer}>
          <Text style={styles.patternTitle}>Breathing Pattern</Text>
          <View style={styles.patternRow}>
            <PatternStep
              label="Inhale"
              seconds={exercise.pattern.inhale}
              isActive={phase === 'inhale'}
              color="#4facfe"
            />
            {exercise.pattern.hold > 0 && (
              <PatternStep
                label="Hold"
                seconds={exercise.pattern.hold}
                isActive={phase === 'hold'}
                color="#43e97b"
              />
            )}
            <PatternStep
              label="Exhale"
              seconds={exercise.pattern.exhale}
              isActive={phase === 'exhale'}
              color="#f093fb"
            />
            {exercise.pattern.holdEmpty > 0 && (
              <PatternStep
                label="Hold"
                seconds={exercise.pattern.holdEmpty}
                isActive={phase === 'holdEmpty'}
                color="#fa709a"
              />
            )}
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

interface PatternStepProps {
  label: string;
  seconds: number;
  isActive: boolean;
  color: string;
}

function PatternStep({ label, seconds, isActive, color }: PatternStepProps) {
  return (
    <View style={[styles.patternStep, isActive && { backgroundColor: color + '30' }]}>
      <Text style={[styles.patternStepLabel, isActive && { color }]}>{label}</Text>
      <Text style={[styles.patternStepValue, isActive && { color }]}>{seconds}s</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  exerciseName: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  exerciseDesc: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  circleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerRing: {
    width: CIRCLE_SIZE + 20,
    height: CIRCLE_SIZE + 20,
    borderRadius: (CIRCLE_SIZE + 20) / 2,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  progressRing: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: (CIRCLE_SIZE + 20) / 2,
    overflow: 'hidden',
  },
  progressFill: {
    position: 'absolute',
    width: '50%',
    height: '100%',
    left: '50%',
    transformOrigin: 'left center',
  },
  breathCircle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    overflow: 'hidden',
  },
  breathGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseLabel: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  phaseInstruction: {
    fontSize: FONT_SIZES.md,
    color: 'rgba(255,255,255,0.9)',
    marginTop: SPACING.sm,
  },
  startOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButton: {
    width: CIRCLE_SIZE * 0.6,
    height: CIRCLE_SIZE * 0.6,
    borderRadius: (CIRCLE_SIZE * 0.6) / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  startText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: SPACING.sm,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  patternContainer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 40,
  },
  patternTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  patternRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  patternStep: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  patternStepLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  patternStepValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 2,
  },
});

export default BreathingExercise;
