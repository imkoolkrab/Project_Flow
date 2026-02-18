// Mindfulness Minutes - Micro-Meditation & Breathing Exercises
// Premium mindfulness feature for $99/year subscription

import React, { useState, useRef, useEffect, useCallback } from 'react';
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
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Path, Defs, RadialGradient, Stop, G } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

// ============================================================================
// TYPES
// ============================================================================

interface BreathingPattern {
  id: string;
  name: string;
  description: string;
  inhale: number; // seconds
  hold: number;
  exhale: number;
  holdAfter: number;
  cycles: number;
  icon: string;
  gradient: string[];
  benefit: string;
}

interface MeditationSession {
  id: string;
  name: string;
  duration: number; // seconds
  description: string;
  icon: string;
  gradient: string[];
  type: 'breathing' | 'body_scan' | 'visualization' | 'gratitude';
  guidedSteps?: string[];
}

interface MindfulnessStats {
  totalSessions: number;
  totalMinutes: number;
  currentStreak: number;
  longestStreak: number;
  favoritePattern: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const BREATHING_PATTERNS: BreathingPattern[] = [
  {
    id: 'box',
    name: 'Box Breathing',
    description: 'Equal parts inhale, hold, exhale, hold',
    inhale: 4,
    hold: 4,
    exhale: 4,
    holdAfter: 4,
    cycles: 4,
    icon: 'square-outline',
    gradient: ['#6366F1', '#8B5CF6'],
    benefit: 'Reduces stress & anxiety',
  },
  {
    id: '478',
    name: '4-7-8 Relaxing',
    description: 'Calming technique for sleep',
    inhale: 4,
    hold: 7,
    exhale: 8,
    holdAfter: 0,
    cycles: 4,
    icon: 'moon',
    gradient: ['#8B5CF6', '#A855F7'],
    benefit: 'Promotes deep relaxation',
  },
  {
    id: 'energize',
    name: 'Energizing Breath',
    description: 'Quick bursts to boost energy',
    inhale: 2,
    hold: 0,
    exhale: 2,
    holdAfter: 0,
    cycles: 10,
    icon: 'flash',
    gradient: ['#F59E0B', '#FBBF24'],
    benefit: 'Increases alertness',
  },
  {
    id: 'calm',
    name: 'Calming Wave',
    description: 'Long exhales for relaxation',
    inhale: 4,
    hold: 2,
    exhale: 6,
    holdAfter: 0,
    cycles: 5,
    icon: 'water',
    gradient: ['#06B6D4', '#22D3EE'],
    benefit: 'Activates parasympathetic',
  },
];

const QUICK_SESSIONS: MeditationSession[] = [
  {
    id: 'focus_reset',
    name: 'Focus Reset',
    duration: 60,
    description: 'Quick reset between tasks',
    icon: 'refresh',
    gradient: ['#6366F1', '#8B5CF6'],
    type: 'breathing',
    guidedSteps: [
      'Close your eyes and take a deep breath',
      'Release any tension in your shoulders',
      'Let go of your previous task',
      'Set your intention for the next task',
      'Take three deep breaths',
      'Open your eyes, refreshed and focused',
    ],
  },
  {
    id: 'stress_relief',
    name: 'Stress Relief',
    duration: 180,
    description: 'Release tension and worry',
    icon: 'leaf',
    gradient: ['#10B981', '#34D399'],
    type: 'body_scan',
    guidedSteps: [
      'Find a comfortable position',
      'Notice where you hold tension',
      'Breathe into those areas',
      'Release with each exhale',
      'Feel the tension melting away',
      'Return feeling lighter',
    ],
  },
  {
    id: 'clarity',
    name: 'Mental Clarity',
    duration: 120,
    description: 'Clear your mind for decisions',
    icon: 'bulb',
    gradient: ['#F59E0B', '#FBBF24'],
    type: 'visualization',
    guidedSteps: [
      'Imagine a clear blue sky',
      'Let thoughts pass like clouds',
      'Focus on the vast open space',
      'Feel mental clarity emerging',
      'Hold this clear space',
      'Return with fresh perspective',
    ],
  },
  {
    id: 'gratitude',
    name: 'Gratitude Moment',
    duration: 90,
    description: 'Cultivate appreciation',
    icon: 'heart',
    gradient: ['#EF4444', '#F87171'],
    type: 'gratitude',
    guidedSteps: [
      'Think of something you\'re grateful for',
      'Feel the warmth of appreciation',
      'Think of a person you appreciate',
      'Send them positive thoughts',
      'Feel gratitude in your heart',
      'Carry this feeling forward',
    ],
  },
];

// ============================================================================
// ANIMATED BREATHING CIRCLE
// ============================================================================

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const BreathingCircle: React.FC<{
  phase: 'inhale' | 'hold' | 'exhale' | 'holdAfter' | 'idle';
  pattern: BreathingPattern;
  progress: number;
}> = ({ phase, pattern, progress }) => {
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const opacityAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const duration = (() => {
      switch (phase) {
        case 'inhale':
          return pattern.inhale * 1000;
        case 'hold':
          return pattern.hold * 1000;
        case 'exhale':
          return pattern.exhale * 1000;
        case 'holdAfter':
          return pattern.holdAfter * 1000;
        default:
          return 1000;
      }
    })();

    const targetScale = (() => {
      switch (phase) {
        case 'inhale':
          return 1;
        case 'hold':
          return 1;
        case 'exhale':
          return 0.6;
        case 'holdAfter':
          return 0.6;
        default:
          return 0.6;
      }
    })();

    const targetOpacity = phase === 'hold' || phase === 'holdAfter' ? 0.8 : 0.5;

    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: targetScale,
        duration,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: targetOpacity,
        duration,
        useNativeDriver: true,
      }),
    ]).start();
  }, [phase]);

  const size = width * 0.7;
  const center = size / 2;
  const radius = size / 2 - 20;

  return (
    <View style={[styles.breathingCircleContainer, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id="breathGradient" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={pattern.gradient[0]} stopOpacity="0.8" />
            <Stop offset="70%" stopColor={pattern.gradient[1]} stopOpacity="0.4" />
            <Stop offset="100%" stopColor={pattern.gradient[1]} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={center} cy={center} r={radius} fill="url(#breathGradient)" />
      </Svg>

      <Animated.View
        style={[
          styles.breathingInnerCircle,
          {
            width: size * 0.6,
            height: size * 0.6,
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        <LinearGradient
          colors={pattern.gradient}
          style={styles.breathingInnerGradient}
        >
          <Text style={styles.breathingPhaseText}>
            {phase === 'idle' ? 'Ready' : phase === 'holdAfter' ? 'Hold' : phase.charAt(0).toUpperCase() + phase.slice(1)}
          </Text>
        </LinearGradient>
      </Animated.View>

      {/* Progress ring */}
      <View style={styles.progressRingContainer}>
        <Svg width={size} height={size}>
          <Circle
            cx={center}
            cy={center}
            r={radius - 5}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth={4}
            fill="none"
          />
          <Circle
            cx={center}
            cy={center}
            r={radius - 5}
            stroke={pattern.gradient[0]}
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * (radius - 5)}
            strokeDashoffset={2 * Math.PI * (radius - 5) * (1 - progress)}
            transform={`rotate(-90 ${center} ${center})`}
          />
        </Svg>
      </View>
    </View>
  );
};

// ============================================================================
// PATTERN CARD
// ============================================================================

const PatternCard: React.FC<{
  pattern: BreathingPattern;
  onSelect: () => void;
  isSelected: boolean;
}> = ({ pattern, onSelect, isSelected }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
        <LinearGradient
          colors={isSelected ? pattern.gradient : ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
          style={[styles.patternCard, isSelected && styles.patternCardSelected]}
        >
          <View style={[styles.patternIcon, { backgroundColor: `${pattern.gradient[0]}30` }]}>
            <Ionicons name={pattern.icon as any} size={24} color={isSelected ? '#fff' : pattern.gradient[0]} />
          </View>
          <Text style={[styles.patternName, isSelected && styles.patternNameSelected]}>
            {pattern.name}
          </Text>
          <Text style={[styles.patternTiming, isSelected && styles.patternTimingSelected]}>
            {pattern.inhale}-{pattern.hold}-{pattern.exhale}
            {pattern.holdAfter > 0 ? `-${pattern.holdAfter}` : ''}
          </Text>
          <Text style={styles.patternBenefit}>{pattern.benefit}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ============================================================================
// SESSION CARD
// ============================================================================

const SessionCard: React.FC<{
  session: MeditationSession;
  onStart: () => void;
}> = ({ session, onStart }) => {
  return (
    <TouchableOpacity
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onStart();
      }}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={[`${session.gradient[0]}20`, `${session.gradient[1]}10`]}
        style={styles.sessionCard}
      >
        <View style={[styles.sessionIcon, { backgroundColor: `${session.gradient[0]}30` }]}>
          <Ionicons name={session.icon as any} size={24} color={session.gradient[0]} />
        </View>
        <View style={styles.sessionInfo}>
          <Text style={styles.sessionName}>{session.name}</Text>
          <Text style={styles.sessionDesc}>{session.description}</Text>
        </View>
        <View style={styles.sessionDuration}>
          <Text style={[styles.sessionDurationText, { color: session.gradient[0] }]}>
            {Math.floor(session.duration / 60)}:{(session.duration % 60).toString().padStart(2, '0')}
          </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

// ============================================================================
// BREATHING SESSION SCREEN
// ============================================================================

const BreathingSession: React.FC<{
  pattern: BreathingPattern;
  onComplete: () => void;
  onCancel: () => void;
}> = ({ pattern, onComplete, onCancel }) => {
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale' | 'holdAfter' | 'idle'>('idle');
  const [currentCycle, setCurrentCycle] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const [isCountingDown, setIsCountingDown] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalCycleTime = pattern.inhale + pattern.hold + pattern.exhale + pattern.holdAfter;
  const totalTime = totalCycleTime * pattern.cycles;

  const startSession = () => {
    setIsCountingDown(true);
    setCountdown(3);

    const countdownInterval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          setIsCountingDown(false);
          setIsActive(true);
          runCycle(0);
          return 0;
        }
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return prev - 1;
      });
    }, 1000);
  };

  const runCycle = (cycleIndex: number) => {
    if (cycleIndex >= pattern.cycles) {
      setIsActive(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onComplete();
      return;
    }

    setCurrentCycle(cycleIndex + 1);

    // Inhale
    setPhase('inhale');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    timerRef.current = setTimeout(() => {
      if (pattern.hold > 0) {
        // Hold
        setPhase('hold');
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        timerRef.current = setTimeout(() => {
          // Exhale
          setPhase('exhale');
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

          timerRef.current = setTimeout(() => {
            if (pattern.holdAfter > 0) {
              // Hold after exhale
              setPhase('holdAfter');
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

              timerRef.current = setTimeout(() => {
                runCycle(cycleIndex + 1);
              }, pattern.holdAfter * 1000);
            } else {
              runCycle(cycleIndex + 1);
            }
          }, pattern.exhale * 1000);
        }, pattern.hold * 1000);
      } else {
        // No hold, go straight to exhale
        setPhase('exhale');
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        timerRef.current = setTimeout(() => {
          runCycle(cycleIndex + 1);
        }, pattern.exhale * 1000);
      }
    }, pattern.inhale * 1000);
  };

  useEffect(() => {
    if (isActive) {
      const interval = setInterval(() => {
        setProgress((currentCycle - 1 + 0.5) / pattern.cycles);
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isActive, currentCycle]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <View style={styles.sessionScreen}>
      <LinearGradient
        colors={['#0F172A', '#1E1B4B', '#0F172A']}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <View style={styles.sessionHeader}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => {
            if (timerRef.current) clearTimeout(timerRef.current);
            onCancel();
          }}
        >
          <Ionicons name="close" size={24} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>
        <Text style={styles.sessionTitle}>{pattern.name}</Text>
        <View style={styles.cycleIndicator}>
          <Text style={styles.cycleText}>{currentCycle}/{pattern.cycles}</Text>
        </View>
      </View>

      {/* Breathing visualization */}
      <View style={styles.breathingArea}>
        {isCountingDown ? (
          <View style={styles.countdownContainer}>
            <Text style={styles.countdownNumber}>{countdown}</Text>
            <Text style={styles.countdownText}>Get ready...</Text>
          </View>
        ) : (
          <BreathingCircle
            phase={phase}
            pattern={pattern}
            progress={currentCycle / pattern.cycles}
          />
        )}
      </View>

      {/* Instructions */}
      {!isCountingDown && !isActive && (
        <View style={styles.instructionsArea}>
          <Text style={styles.instructionsTitle}>How it works</Text>
          <View style={styles.instructionSteps}>
            <View style={styles.instructionStep}>
              <View style={[styles.instructionDot, { backgroundColor: '#10B981' }]} />
              <Text style={styles.instructionText}>Inhale for {pattern.inhale}s</Text>
            </View>
            {pattern.hold > 0 && (
              <View style={styles.instructionStep}>
                <View style={[styles.instructionDot, { backgroundColor: '#F59E0B' }]} />
                <Text style={styles.instructionText}>Hold for {pattern.hold}s</Text>
              </View>
            )}
            <View style={styles.instructionStep}>
              <View style={[styles.instructionDot, { backgroundColor: '#8B5CF6' }]} />
              <Text style={styles.instructionText}>Exhale for {pattern.exhale}s</Text>
            </View>
            {pattern.holdAfter > 0 && (
              <View style={styles.instructionStep}>
                <View style={[styles.instructionDot, { backgroundColor: '#6366F1' }]} />
                <Text style={styles.instructionText}>Hold for {pattern.holdAfter}s</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Start button */}
      {!isActive && !isCountingDown && (
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            startSession();
          }}
        >
          <LinearGradient
            colors={pattern.gradient}
            style={styles.startButton}
          >
            <Ionicons name="play" size={24} color="#fff" />
            <Text style={styles.startButtonText}>Begin Session</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* Active session info */}
      {isActive && (
        <View style={styles.activeInfo}>
          <Text style={styles.phaseInstruction}>
            {phase === 'inhale' && 'Breathe in slowly...'}
            {phase === 'hold' && 'Hold your breath...'}
            {phase === 'exhale' && 'Release slowly...'}
            {phase === 'holdAfter' && 'Stay empty...'}
          </Text>
        </View>
      )}
    </View>
  );
};

// ============================================================================
// COMPLETION SCREEN
// ============================================================================

const CompletionScreen: React.FC<{
  pattern: BreathingPattern;
  onDone: () => void;
}> = ({ pattern, onDone }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const totalTime = (pattern.inhale + pattern.hold + pattern.exhale + pattern.holdAfter) * pattern.cycles;

  return (
    <View style={styles.completionScreen}>
      <LinearGradient
        colors={['#0F172A', '#1E1B4B', '#0F172A']}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View style={[styles.completionContent, { transform: [{ scale: scaleAnim }] }]}>
        <LinearGradient
          colors={pattern.gradient}
          style={styles.completionIcon}
        >
          <Ionicons name="checkmark" size={48} color="#fff" />
        </LinearGradient>

        <Text style={styles.completionTitle}>Session Complete</Text>
        <Text style={styles.completionSubtitle}>Great job! You completed {pattern.name}</Text>

        <View style={styles.completionStats}>
          <View style={styles.completionStat}>
            <Text style={styles.completionStatValue}>{pattern.cycles}</Text>
            <Text style={styles.completionStatLabel}>Cycles</Text>
          </View>
          <View style={styles.completionDivider} />
          <View style={styles.completionStat}>
            <Text style={styles.completionStatValue}>{Math.floor(totalTime / 60)}:{(totalTime % 60).toString().padStart(2, '0')}</Text>
            <Text style={styles.completionStatLabel}>Duration</Text>
          </View>
        </View>
      </Animated.View>

      <Animated.View style={{ opacity: fadeAnim, width: '100%', paddingHorizontal: 24 }}>
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onDone();
          }}
        >
          <LinearGradient
            colors={pattern.gradient}
            style={styles.doneButton}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const MindfulnessMinutesScreen: React.FC<{
  onBack?: () => void;
}> = ({ onBack }) => {
  const [selectedPattern, setSelectedPattern] = useState<BreathingPattern | null>(null);
  const [isInSession, setIsInSession] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [activeTab, setActiveTab] = useState<'breathing' | 'guided'>('breathing');

  const stats: MindfulnessStats = {
    totalSessions: 47,
    totalMinutes: 142,
    currentStreak: 5,
    longestStreak: 12,
    favoritePattern: 'Box Breathing',
  };

  const handleStartBreathing = (pattern: BreathingPattern) => {
    setSelectedPattern(pattern);
    setIsInSession(true);
  };

  const handleComplete = () => {
    setIsInSession(false);
    setIsComplete(true);
  };

  const handleDone = () => {
    setIsComplete(false);
    setSelectedPattern(null);
  };

  const handleCancel = () => {
    setIsInSession(false);
    setSelectedPattern(null);
  };

  // Show breathing session
  if (isInSession && selectedPattern) {
    return (
      <BreathingSession
        pattern={selectedPattern}
        onComplete={handleComplete}
        onCancel={handleCancel}
      />
    );
  }

  // Show completion screen
  if (isComplete && selectedPattern) {
    return (
      <CompletionScreen
        pattern={selectedPattern}
        onDone={handleDone}
      />
    );
  }

  // Main screen
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0F172A', '#1E1B4B', '#0F172A']}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <View style={styles.header}>
        {onBack && (
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        )}
        <View>
          <Text style={styles.headerTitle}>Mindfulness</Text>
          <Text style={styles.headerSubtitle}>Breathe & reset your focus</Text>
        </View>
      </View>

      {/* Stats banner */}
      <View style={styles.statsBanner}>
        <LinearGradient
          colors={['rgba(99, 102, 241, 0.15)', 'rgba(139, 92, 246, 0.08)']}
          style={styles.statsBannerGradient}
        >
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.totalSessions}</Text>
            <Text style={styles.statLabel}>Sessions</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.totalMinutes}m</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <View style={styles.streakBadge}>
              <Ionicons name="flame" size={16} color="#EF4444" />
              <Text style={styles.streakValue}>{stats.currentStreak}</Text>
            </View>
            <Text style={styles.statLabel}>Streak</Text>
          </View>
        </LinearGradient>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {[
          { id: 'breathing', label: 'Breathing', icon: 'fitness' },
          { id: 'guided', label: 'Quick Sessions', icon: 'time' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.tabActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveTab(tab.id as any);
            }}
          >
            <Ionicons
              name={tab.icon as any}
              size={18}
              color={activeTab === tab.id ? '#8B5CF6' : 'rgba(255,255,255,0.5)'}
            />
            <Text style={[styles.tabLabel, activeTab === tab.id && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      {activeTab === 'breathing' ? (
        <View style={styles.patternsGrid}>
          {BREATHING_PATTERNS.map((pattern) => (
            <PatternCard
              key={pattern.id}
              pattern={pattern}
              isSelected={selectedPattern?.id === pattern.id}
              onSelect={() => handleStartBreathing(pattern)}
            />
          ))}
        </View>
      ) : (
        <View style={styles.sessionsList}>
          {QUICK_SESSIONS.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              onStart={() => {
                // Would start guided session
              }}
            />
          ))}
        </View>
      )}
    </View>
  );
};

// ============================================================================
// WIDGET
// ============================================================================

export const MindfulnessWidget: React.FC<{
  onPress?: () => void;
}> = ({ onPress }) => {
  return (
    <TouchableOpacity onPress={onPress}>
      <LinearGradient
        colors={['rgba(99, 102, 241, 0.15)', 'rgba(139, 92, 246, 0.08)']}
        style={styles.widgetContainer}
      >
        <View style={styles.widgetHeader}>
          <View style={styles.widgetIcon}>
            <Ionicons name="leaf" size={20} color="#10B981" />
          </View>
          <Text style={styles.widgetTitle}>Mindfulness</Text>
          <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.5)" />
        </View>

        <Text style={styles.widgetText}>Take a mindful break between focus sessions</Text>

        <View style={styles.widgetQuickActions}>
          {BREATHING_PATTERNS.slice(0, 3).map((pattern) => (
            <View key={pattern.id} style={styles.widgetQuickAction}>
              <View style={[styles.widgetQuickIcon, { backgroundColor: `${pattern.gradient[0]}20` }]}>
                <Ionicons name={pattern.icon as any} size={16} color={pattern.gradient[0]} />
              </View>
              <Text style={styles.widgetQuickLabel}>{pattern.name.split(' ')[0]}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

// ============================================================================
// EXPORTS
// ============================================================================

export {
  BREATHING_PATTERNS,
  QUICK_SESSIONS,
};

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
    gap: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },

  // Stats banner
  statsBanner: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  statsBannerGradient: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  streakValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#EF4444',
  },

  // Tabs
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 20,
    gap: 12,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  tabActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.5)',
  },
  tabLabelActive: {
    color: '#8B5CF6',
  },

  // Patterns grid
  patternsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    gap: 12,
  },
  patternCard: {
    width: (width - 36) / 2,
    padding: 16,
    borderRadius: 20,
    alignItems: 'center',
  },
  patternCardSelected: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  patternIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  patternName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
    textAlign: 'center',
  },
  patternNameSelected: {
    color: '#fff',
  },
  patternTiming: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 8,
  },
  patternTimingSelected: {
    color: 'rgba(255,255,255,0.8)',
  },
  patternBenefit: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
  },

  // Sessions list
  sessionsList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  sessionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    gap: 16,
  },
  sessionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionInfo: {
    flex: 1,
  },
  sessionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  sessionDesc: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  sessionDuration: {},
  sessionDurationText: {
    fontSize: 16,
    fontWeight: '600',
  },

  // Breathing session screen
  sessionScreen: {
    flex: 1,
    alignItems: 'center',
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
    width: '100%',
  },
  cancelButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  cycleIndicator: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  cycleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8B5CF6',
  },
  breathingArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breathingCircleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  breathingInnerCircle: {
    position: 'absolute',
    borderRadius: 1000,
    overflow: 'hidden',
  },
  breathingInnerGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breathingPhaseText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  progressRingContainer: {
    position: 'absolute',
  },
  countdownContainer: {
    alignItems: 'center',
  },
  countdownNumber: {
    fontSize: 80,
    fontWeight: '700',
    color: '#fff',
  },
  countdownText: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 8,
  },
  instructionsArea: {
    paddingHorizontal: 32,
    paddingBottom: 32,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
    textAlign: 'center',
  },
  instructionSteps: {
    gap: 12,
  },
  instructionStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  instructionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  instructionText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 16,
    marginBottom: 40,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  activeInfo: {
    paddingBottom: 60,
  },
  phaseInstruction: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },

  // Completion screen
  completionScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completionContent: {
    alignItems: 'center',
    marginBottom: 48,
  },
  completionIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  completionTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  completionSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 32,
  },
  completionStats: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 20,
  },
  completionStat: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  completionStatValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  completionStatLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  completionDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  doneButton: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  doneButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },

  // Widget
  widgetContainer: {
    borderRadius: 16,
    padding: 16,
  },
  widgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  widgetIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  widgetTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  widgetText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 16,
  },
  widgetQuickActions: {
    flexDirection: 'row',
    gap: 12,
  },
  widgetQuickAction: {
    alignItems: 'center',
    gap: 6,
  },
  widgetQuickIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  widgetQuickLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
  },
});

export default MindfulnessMinutesScreen;
