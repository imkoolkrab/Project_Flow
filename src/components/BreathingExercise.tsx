/**
 * BreathingExercise Component
 *
 * Library → Select Technique → Preview → Active Session
 * Same UX pattern as MeditationSession
 */

import React, { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
  Platform,
  ScrollView,
  FlatList,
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
  | 'lion'
  | 'tactical'
  | 'resonant'
  | 'triangle'
  | 'square';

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

const BREATHING_PATTERNS: Record<string, BreathingPattern> = {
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
    icon: '🌀',
    inhale: 5,
    hold1: 0,
    exhale: 5,
    hold2: 0,
    cycles: 10,
    category: 'focus',
    benefits: ['HRV optimization', 'Vagal tone', 'Coherence'],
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
  square: {
    name: 'Square Breathing',
    description: 'Even sides for balanced energy',
    icon: '◻️',
    inhale: 5,
    hold1: 5,
    exhale: 5,
    hold2: 5,
    cycles: 4,
    category: 'advanced',
    benefits: ['Symmetry', 'Grounding', 'Balanced energy'],
  },
};

const CATEGORIES = [
  { id: 'all' as const, label: 'All', icon: '💨' },
  { id: 'focus' as const, label: 'Focus', icon: '🎯' },
  { id: 'calm' as const, label: 'Calm', icon: '🌊' },
  { id: 'energy' as const, label: 'Energy', icon: '🔥' },
  { id: 'sleep' as const, label: 'Sleep', icon: '🌙' },
  { id: 'advanced' as const, label: 'Advanced', icon: '☯️' },
];

type BreathPhase = 'idle' | 'inhale' | 'hold1' | 'exhale' | 'hold2' | 'complete';
type CategoryId = 'all' | 'focus' | 'calm' | 'energy' | 'sleep' | 'advanced';

// All technique keys pre-computed once
const ALL_TECHNIQUE_KEYS = Object.keys(BREATHING_PATTERNS) as BreathingTechnique[];

// Card height constant for getItemLayout (card ~92px + gap 10px)
const CARD_HEIGHT = 102;

// Memoized card component — prevents re-renders when parent state changes
const TechniqueCard = memo(function TechniqueCard({
  technique,
  pattern,
  onPress,
}: {
  technique: BreathingTechnique;
  pattern: BreathingPattern;
  onPress: (t: BreathingTechnique) => void;
}) {
  const totalSec = (pattern.inhale + pattern.hold1 + pattern.exhale + pattern.hold2) * pattern.cycles;
  const mins = Math.max(1, Math.ceil(totalSec / 60));
  return (
    <TouchableOpacity
      style={styles.techniqueCard}
      onPress={() => onPress(technique)}
      activeOpacity={0.8}
    >
      <View style={styles.cardIcon}>
        <Text style={styles.cardIconText}>{pattern.icon}</Text>
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{pattern.name}</Text>
        <Text style={styles.cardDescription}>{pattern.description}</Text>
        <View style={styles.cardMeta}>
          <Text style={styles.cardDuration}>{pattern.cycles} cycles • ~{mins} min</Text>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{pattern.category}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.cardArrow}>›</Text>
    </TouchableOpacity>
  );
});

interface BreathingExerciseProps {
  technique?: BreathingTechnique;
  onComplete?: () => void;
  onCancel?: () => void;
  showTechniqueSelector?: boolean;
}

export function BreathingExercise({
  technique: initialTechnique,
  onComplete,
  onCancel,
  showTechniqueSelector = true,
}: BreathingExerciseProps) {
  const [selectedTechnique, setSelectedTechnique] = useState<BreathingTechnique | null>(
    initialTechnique || null
  );
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [phase, setPhase] = useState<BreathPhase>('idle');
  const [cycleCount, setCycleCount] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [isActive, setIsActive] = useState(false);

  const pattern = selectedTechnique ? BREATHING_PATTERNS[selectedTechnique] : null;

  // Animations
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const opacityAnim = useRef(new Animated.Value(0.3)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const ringRotation = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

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
    if (!pattern) return 0;
    switch (p) {
      case 'inhale': return pattern.inhale;
      case 'hold1': return pattern.hold1;
      case 'exhale': return pattern.exhale;
      case 'hold2': return pattern.hold2;
      default: return 0;
    }
  }, [pattern]);

  const getNextPhase = useCallback((currentPhase: BreathPhase): BreathPhase => {
    if (!pattern) return 'idle';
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
    pulseAnim.setValue(1);

    switch (p) {
      case 'inhale':
        Animated.parallel([
          Animated.timing(scaleAnim, { toValue: 1, duration, useNativeDriver: true }),
          Animated.timing(opacityAnim, { toValue: 1, duration, useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 1, duration, useNativeDriver: true }),
        ]).start();
        break;
      case 'exhale':
        Animated.parallel([
          Animated.timing(scaleAnim, { toValue: 0.6, duration, useNativeDriver: true }),
          Animated.timing(opacityAnim, { toValue: 0.4, duration, useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0, duration, useNativeDriver: true }),
        ]).start();
        break;
      case 'hold1':
      case 'hold2':
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, { toValue: 1.02, duration: 500, useNativeDriver: true }),
            Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
          ]),
          { iterations: Math.ceil(duration / 1000) }
        ).start();
        break;
      case 'complete':
        Animated.sequence([
          Animated.spring(scaleAnim, { toValue: 1.1, useNativeDriver: true }),
          Animated.spring(scaleAnim, { toValue: 0.8, useNativeDriver: true }),
        ]).start();
        break;
    }
  }, [getPhaseDuration, scaleAnim, opacityAnim, glowAnim, pulseAnim]);

  const runPhase = useCallback((p: BreathPhase, cycle: number) => {
    if (!pattern) return;
    const duration = getPhaseDuration(p);

    if (duration === 0) {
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

    if (p === 'inhale' || p === 'exhale') {
      haptics.light();
    }

    countdownRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          if (countdownRef.current) clearInterval(countdownRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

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
  }, [getPhaseDuration, getNextPhase, pattern, animatePhase, onComplete]);

  const handleStart = useCallback(() => {
    if (isActive || !pattern) return;
    setIsActive(true);
    setCycleCount(1);
    runPhase('inhale', 1);

    Animated.loop(
      Animated.timing(ringRotation, { toValue: 1, duration: 20000, useNativeDriver: true })
    ).start();
  }, [isActive, pattern, runPhase, ringRotation]);

  const handleStop = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);

    setIsActive(false);
    setPhase('idle');
    setCycleCount(0);
    setCountdown(0);

    scaleAnim.setValue(0.6);
    opacityAnim.setValue(0.3);
    glowAnim.setValue(0);
    ringRotation.stopAnimation();
    ringRotation.setValue(0);

    onCancel?.();
  }, [scaleAnim, opacityAnim, glowAnim, ringRotation, onCancel]);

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

  const filteredTechniques = useMemo(
    () => ALL_TECHNIQUE_KEYS.filter(
      t => selectedCategory === 'all' || BREATHING_PATTERNS[t].category === selectedCategory
    ),
    [selectedCategory]
  );

  const handleSelectTechnique = useCallback((t: BreathingTechnique) => {
    setSelectedTechnique(t);
  }, []);

  const renderTechniqueCard = useCallback(({ item: t }: { item: BreathingTechnique }) => (
    <TechniqueCard technique={t} pattern={BREATHING_PATTERNS[t]} onPress={handleSelectTechnique} />
  ), [handleSelectTechnique]);

  const keyExtractor = useCallback((item: BreathingTechnique) => item, []);

  const getItemLayout = useCallback((_: any, index: number) => ({
    length: CARD_HEIGHT,
    offset: CARD_HEIGHT * index,
    index,
  }), []);

  // ─── ACTIVE SESSION ─────────────────────────────────────────────
  if ((isActive || phase === 'complete') && selectedTechnique && pattern) {
    return (
      <View style={styles.activeContainer}>
        {/* Dark immersive background glow */}
        <Animated.View style={[styles.backgroundGlow, { opacity: glowOpacity }]} />

        {/* Timer header */}
        <View style={styles.sessionTimerContainer}>
          <Text style={styles.sessionTechName}>{pattern.name}</Text>
          <Text style={styles.sessionTimerLabel}>
            Cycle {cycleCount} of {pattern.cycles}
          </Text>
        </View>

        {/* Breathing orb - same pattern as MeditationSession */}
        <View style={styles.circleContainer}>
          <Animated.View
            style={[
              styles.glowRing,
              { opacity: glowOpacity, transform: [{ rotate: ringRotationInterpolate }] },
            ]}
          />
          <TouchableOpacity
            style={styles.circleWrapper}
            onPress={isActive ? handleStop : undefined}
            activeOpacity={0.9}
          >
            <Animated.View
              style={[
                styles.outerCircle,
                { transform: [{ scale: scaleAnim }, { scale: pulseAnim }], opacity: opacityAnim },
              ]}
            />
            <Animated.View
              style={[
                styles.innerCircle,
                { transform: [{ scale: Animated.multiply(scaleAnim, 0.85) }, { scale: pulseAnim }] },
              ]}
            >
              <View style={styles.centerContent}>
                <Text style={styles.orbEmoji}>{pattern.icon}</Text>
                {phase === 'complete' && <Text style={styles.completedIcon}>✨</Text>}
              </View>
            </Animated.View>
          </TouchableOpacity>
        </View>

        {/* Instruction text - like MeditationSession */}
        <View style={styles.instructionContainer}>
          <Text style={styles.phaseText}>{getPhaseText()}</Text>
          {countdown > 0 && <Text style={styles.countdownText}>{countdown}</Text>}
        </View>

        {/* Progress dots */}
        {isActive && (
          <View style={styles.progressContainer}>
            <View style={styles.progressDots}>
              {Array.from({ length: Math.min(pattern.cycles, 30) }).map((_, i) => (
                <View
                  key={i}
                  style={[styles.progressDot, i < cycleCount && styles.progressDotActive]}
                />
              ))}
            </View>
          </View>
        )}

        {isActive && (
          <TouchableOpacity style={styles.cancelButton} onPress={handleStop}>
            <Text style={styles.cancelText}>End Exercise</Text>
          </TouchableOpacity>
        )}

        {phase === 'complete' && (
          <View style={styles.completeActions}>
            <TouchableOpacity
              style={styles.doneButton}
              onPress={() => { setPhase('idle'); setCycleCount(0); onComplete?.(); }}
            >
              <Text style={styles.doneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  // ─── PREVIEW VIEW ────────────────────────────────────────────────
  if (selectedTechnique && pattern && !isActive) {
    const totalSec = (pattern.inhale + pattern.hold1 + pattern.exhale + pattern.hold2) * pattern.cycles;
    const durationMin = Math.max(1, Math.ceil(totalSec / 60));

    return (
      <ScrollView
        style={styles.previewScroll}
        contentContainerStyle={styles.previewContainer}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setSelectedTechnique(null)}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.previewIcon}>
          <Text style={styles.previewIconText}>{pattern.icon}</Text>
        </View>

        <Text style={styles.previewTitle}>{pattern.name}</Text>
        <Text style={styles.previewDescription}>{pattern.description}</Text>

        <View style={styles.previewMeta}>
          <View style={styles.metaItem}>
            <Text style={styles.metaValue}>{pattern.cycles}</Text>
            <Text style={styles.metaLabel}>cycles</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Text style={styles.metaValue}>~{durationMin}</Text>
            <Text style={styles.metaLabel}>minutes</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Text style={styles.metaValueSmall}>
              {pattern.inhale}-{pattern.hold1}-{pattern.exhale}-{pattern.hold2}
            </Text>
            <Text style={styles.metaLabel}>rhythm</Text>
          </View>
        </View>

        <Text style={styles.timingDetail}>
          {pattern.inhale}s inhale
          {pattern.hold1 > 0 ? ` • ${pattern.hold1}s hold` : ''}
          {` • ${pattern.exhale}s exhale`}
          {pattern.hold2 > 0 ? ` • ${pattern.hold2}s hold` : ''}
        </Text>

        <View style={styles.benefitsContainer}>
          {pattern.benefits.map((benefit, i) => (
            <View key={i} style={styles.benefitRow}>
              <Text style={styles.benefitCheck}>✓</Text>
              <Text style={styles.benefitText}>{benefit}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.startButton} onPress={handleStart}>
          <Text style={styles.startButtonText}>Begin Session</Text>
        </TouchableOpacity>

        <Text style={styles.tipText}>
          Find a comfortable position and relax
        </Text>
      </ScrollView>
    );
  }

  // ─── LIBRARY VIEW ────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Breathe</Text>
        <Text style={styles.subtitle}>Choose a breathing technique</Text>
      </View>

      {/* Category filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryRow}
      >
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.categoryChip, selectedCategory === cat.id && styles.categoryChipActive]}
            onPress={() => setSelectedCategory(cat.id)}
          >
            <Text style={styles.categoryIcon}>{cat.icon}</Text>
            <Text style={[styles.categoryLabel, selectedCategory === cat.id && styles.categoryLabelActive]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Technique cards — FlatList for virtualized smooth scroll */}
      <FlatList
        data={filteredTechniques}
        renderItem={renderTechniqueCard}
        keyExtractor={keyExtractor}
        getItemLayout={getItemLayout}
        style={styles.libraryScroll}
        contentContainerStyle={styles.libraryContent}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={Platform.OS !== 'web'}
        windowSize={7}
        maxToRenderPerBatch={8}
        initialNumToRender={8}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // ─── Library ────────────────────────────────────────────────────
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    padding: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  categoryScroll: {
    maxHeight: 50,
    marginBottom: SPACING.md,
  },
  categoryRow: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    flexDirection: 'row',
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.subtle,
    gap: 6,
  },
  categoryChipActive: {
    backgroundColor: BRAND.blueSubtle,
    borderWidth: 1,
    borderColor: BRAND.blue,
  },
  categoryIcon: {
    fontSize: 14,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  categoryLabelActive: {
    color: BRAND.blue,
  },
  libraryScroll: {
    flex: 1,
  },
  libraryContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl * 2,
    gap: SPACING.sm,
  },
  techniqueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: { elevation: 2 },
    }),
  },
  cardIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  cardIconText: {
    fontSize: 28,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  cardDuration: {
    fontSize: 12,
    color: COLORS.textTertiary,
    fontWeight: '500',
  },
  categoryBadge: {
    backgroundColor: COLORS.subtle,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  categoryBadgeText: {
    fontSize: 10,
    color: COLORS.textTertiary,
    textTransform: 'capitalize',
  },
  cardArrow: {
    fontSize: 24,
    color: COLORS.textTertiary,
  },

  // ─── Preview ────────────────────────────────────────────────────
  previewScroll: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  previewContainer: {
    alignItems: 'center',
    padding: SPACING.lg,
    paddingBottom: SPACING.xl * 2,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  backButtonText: {
    fontSize: 16,
    color: BRAND.blue,
    fontWeight: '500',
  },
  previewIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  previewIconText: {
    fontSize: 56,
  },
  previewTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  previewDescription: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  previewMeta: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  metaItem: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  metaValue: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  metaValueSmall: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  metaLabel: {
    fontSize: 12,
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  metaDivider: {
    width: 1,
    backgroundColor: COLORS.divider,
  },
  timingDetail: {
    fontSize: 13,
    color: COLORS.textTertiary,
    marginBottom: SPACING.xl,
    fontVariant: ['tabular-nums'],
  },
  benefitsContainer: {
    alignSelf: 'stretch',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.xl * 2,
    gap: SPACING.sm,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  benefitCheck: {
    fontSize: 14,
    color: BRAND.blue,
    fontWeight: '700',
  },
  benefitText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  startButton: {
    backgroundColor: BRAND.blue,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xxl * 2,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.lg,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  tipText: {
    fontSize: 14,
    color: COLORS.textTertiary,
    fontStyle: 'italic',
  },

  // ─── Active Session ──────────────────────────────────────────────
  activeContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0A0A1A',
    padding: SPACING.lg,
  },
  backgroundGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: BRAND.blue,
  },
  sessionTimerContainer: {
    position: 'absolute',
    top: 60,
    alignItems: 'center',
  },
  sessionTechName: {
    fontSize: 18,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  sessionTimerLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
  },
  circleContainer: {
    width: CIRCLE_SIZE + 40,
    height: CIRCLE_SIZE + 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl * 2,
  },
  glowRing: {
    position: 'absolute',
    width: CIRCLE_SIZE + 30,
    height: CIRCLE_SIZE + 30,
    borderRadius: (CIRCLE_SIZE + 30) / 2,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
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
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  innerCircle: {
    width: CIRCLE_SIZE * 0.85,
    height: CIRCLE_SIZE * 0.85,
    borderRadius: (CIRCLE_SIZE * 0.85) / 2,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    alignItems: 'center',
  },
  orbEmoji: {
    fontSize: 56,
  },
  instructionContainer: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  phaseText: {
    fontSize: 22,
    fontWeight: '400',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  countdownText: {
    fontSize: 48,
    fontWeight: '200',
    color: 'rgba(255,255,255,0.9)',
    marginTop: SPACING.sm,
    fontVariant: ['tabular-nums'],
  },
  completedIcon: {
    fontSize: 48,
    marginTop: SPACING.sm,
  },
  progressContainer: {
    position: 'absolute',
    bottom: 120,
    alignItems: 'center',
  },
  progressDots: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: 300,
  },
  progressDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  progressDotActive: {
    backgroundColor: '#FFFFFF',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cancelButton: {
    position: 'absolute',
    bottom: 50,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  cancelText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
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
