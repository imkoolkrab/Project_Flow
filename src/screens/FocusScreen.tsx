import React, { useCallback, useRef, useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Animated,
  StatusBar,
  AccessibilityInfo,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, LAYOUT, responsive } from '../constants/theme';
import { useTimer } from '../hooks/useTimer';
import { useSession } from '../hooks/useSession';
import { useSettings } from '../hooks/useSettings';
import { useStore } from '../hooks/useStore';
import { AnalogClock, Hourglass } from '../components';
import { AmbientSoundPanel, SoundButton } from '../components/AmbientSoundPanel';
import { getClockById, isHourglass } from '../constants/clockStyles';
import { soundService, haptics } from '../services/sound';
import { ambientSoundService } from '../services/ambientSounds';
import { FocusModeConfig } from '../types';
import { formatTime } from '../utils/formatTime';
import { useSessionAI } from '../hooks/useAI';
import { getAmbientSoundRecommendation, buildAIContext, analyzeUserBehavior, estimateMentalState } from '../services/ai';

interface FocusScreenProps {
  mode: FocusModeConfig;
  onComplete: () => void;
  onCancel: () => void;
}

// AI Coaching Toast Component
function CoachingToast({
  message,
  emoji,
  visible,
  onDismiss
}: {
  message: string;
  emoji: string;
  visible: boolean;
  onDismiss: () => void;
}) {
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 50,
          friction: 8,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto dismiss after 5 seconds
      const timer = setTimeout(() => {
        Animated.parallel([
          Animated.timing(slideAnim, {
            toValue: -100,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start(() => onDismiss());
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [visible, onDismiss]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.coachingToast,
        {
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.coachingToastContent}
        onPress={onDismiss}
        activeOpacity={0.9}
      >
        <Text style={styles.coachingEmoji}>{emoji}</Text>
        <Text style={styles.coachingMessage}>{message}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export function FocusScreen({ mode, onComplete, onCancel }: FocusScreenProps) {
  const { addSession, sessions, stats } = useSession();
  const { clockId, soundEnabled, hapticsEnabled, tickSound } = useSettings();
  const [dailyGoal] = useStore<number>('dailyGoal', 60);
  const clockStyle = getClockById(clockId);

  const [showSoundPanel, setShowSoundPanel] = useState(false);
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const [coachingVisible, setCoachingVisible] = useState(false);
  const [coachingMessage, setCoachingMessage] = useState({ message: '', emoji: '' });
  const [elapsedMinutes, setElapsedMinutes] = useState(0);
  const [shownInterventions, setShownInterventions] = useState<Set<string>>(new Set());

  const hasCompletedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const addSessionRef = useRef(addSession);
  const lastTickRef = useRef<number>(0);

  // AI session coaching
  const {
    intervention,
    shouldShowIntervention,
    interventionMessage,
  } = useSessionAI(sessions, stats.streak, mode.duration, elapsedMinutes);

  // Get AI-recommended ambient sound
  const recommendedSound = useMemo(() => {
    const context = buildAIContext(sessions, stats.streak, dailyGoal);
    const profile = analyzeUserBehavior(sessions);
    const mentalState = estimateMentalState(context, profile, []);
    const modeType = mode.id === 'quick' ? 'quick' : mode.id === 'deep' ? 'deep' : 'pomodoro';
    return getAmbientSoundRecommendation(context, profile, mentalState, modeType);
  }, [sessions, stats.streak, dailyGoal, mode.id]);

  // Show AI intervention when triggered
  useEffect(() => {
    if (shouldShowIntervention && interventionMessage && !shownInterventions.has(`${elapsedMinutes}`)) {
      setCoachingMessage({
        message: interventionMessage.content,
        emoji: interventionMessage.emoji,
      });
      setCoachingVisible(true);
      setShownInterventions(prev => new Set(prev).add(`${elapsedMinutes}`));

      // Light haptic feedback for coaching
      if (hapticsEnabled) {
        haptics.light();
      }
    }
  }, [shouldShowIntervention, interventionMessage, elapsedMinutes, shownInterventions, hapticsEnabled]);

  // Pulse animation
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    addSessionRef.current = addSession;
  }, [addSession]);

  // Initialize and cleanup sound service
  useEffect(() => {
    soundService.init();

    return () => {
      soundService.cleanup();
      ambientSoundService.stop();
    };
  }, []);

  const handleTimerComplete = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;

    // Play completion feedback
    if (soundEnabled || hapticsEnabled) {
      soundService.playComplete(soundEnabled);
    }

    // Announce completion for accessibility
    AccessibilityInfo.announceForAccessibility('Focus session complete! Great job!');

    addSessionRef.current(mode.id, mode.duration, true);

    setTimeout(() => {
      onCompleteRef.current();
    }, 100);
  }, [mode.id, mode.duration, soundEnabled, hapticsEnabled]);

  const handleTick = useCallback((timeLeft: number) => {
    // Tick feedback (every second)
    if (tickSound && hapticsEnabled && timeLeft !== lastTickRef.current) {
      lastTickRef.current = timeLeft;
      soundService.playTick(true);
    }

    // Update elapsed minutes for AI coaching
    const totalSeconds = mode.duration * 60;
    const elapsedSeconds = totalSeconds - timeLeft;
    const newElapsedMinutes = Math.floor(elapsedSeconds / 60);
    setElapsedMinutes(newElapsedMinutes);

    // Pulse animation in last 10 seconds
    if (timeLeft <= 10 && timeLeft > 0) {
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [tickSound, hapticsEnabled, pulseAnim, mode.duration]);

  const {
    time,
    isRunning,
    isPaused,
    progress,
    start,
    pause,
    resume,
    stop,
  } = useTimer({
    initialTime: mode.duration * 60,
    onComplete: handleTimerComplete,
    onTick: handleTick,
  });

  useEffect(() => {
    hasCompletedRef.current = false;
  }, []);

  const handlePlayPause = useCallback(() => {
    if (hapticsEnabled) haptics.medium();

    if (!isRunning) {
      start();
      AccessibilityInfo.announceForAccessibility('Timer started');
    } else if (isPaused) {
      resume();
      AccessibilityInfo.announceForAccessibility('Timer resumed');
    } else {
      pause();
      AccessibilityInfo.announceForAccessibility('Timer paused');
    }
  }, [hapticsEnabled, isRunning, isPaused, start, pause, resume]);

  const handleCancel = useCallback(() => {
    if (hapticsEnabled) haptics.light();
    stop();
    onCancel();
  }, [hapticsEnabled, stop, onCancel]);

  const getStatusText = () => {
    if (!isRunning) return 'Ready to focus';
    if (isPaused) return 'Paused';
    if (time <= 10) return 'Almost there!';
    return 'Focusing...';
  };

  const getPlayPauseLabel = () => {
    if (!isRunning) return 'Start timer';
    if (isPaused) return 'Resume timer';
    return 'Pause timer';
  };

  const isUrgent = time <= 10 && isRunning && !isPaused;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={handleCancel}
          style={styles.cancelButton}
          accessibilityLabel="Cancel session"
          accessibilityRole="button"
          accessibilityHint="Ends the current focus session"
        >
          <Text style={styles.cancelText}>✕</Text>
        </TouchableOpacity>
        <View
          style={[styles.modeIndicator, isUrgent && styles.modeIndicatorUrgent]}
          accessibilityLabel={`${mode.name} mode, ${formatTime(time)} remaining`}
        >
          <Text style={styles.modeIcon}>{mode.icon}</Text>
          <Text style={styles.modeName}>{mode.name}</Text>
        </View>
        <SoundButton
          activeSound={activeSound}
          onPress={() => setShowSoundPanel(true)}
        />
      </View>

      {/* Clock */}
      <Animated.View
        style={[
          styles.clockContainer,
          { transform: [{ scale: pulseAnim }] }
        ]}
        accessibilityLabel={`${formatTime(time)} remaining, ${Math.round(progress * 100)}% complete`}
      >
        {isHourglass(clockId) ? (
          <Hourglass
            time={time}
            totalTime={mode.duration * 60}
            size={280}
            isRunning={isRunning && !isPaused}
          />
        ) : (
          <AnalogClock
            time={time}
            totalTime={mode.duration * 60}
            size={280}
            clockStyle={clockStyle}
            isRunning={isRunning && !isPaused}
          />
        )}

        {/* Digital time below clock */}
        <View style={styles.digitalTime}>
          <Text
            style={[styles.digitalTimeText, isUrgent && styles.urgentText]}
            accessibilityLabel={`Time remaining: ${formatTime(time)}`}
          >
            {formatTime(time)}
          </Text>
          <Text style={[styles.statusText, isUrgent && styles.urgentSubtext]}>
            {getStatusText()}
          </Text>
        </View>
      </Animated.View>

      {/* Progress Bar */}
      <View
        style={styles.progressContainer}
        accessibilityLabel={`Progress: ${Math.round(progress * 100)}% complete`}
      >
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${progress * 100}%` },
              isUrgent && styles.progressUrgent
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {Math.round(progress * 100)}% complete
        </Text>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleCancel}
          accessibilityLabel="End session"
          accessibilityRole="button"
        >
          <Text style={styles.secondaryButtonText}>End</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.playPauseButton, isUrgent && styles.playPauseUrgent]}
          onPress={handlePlayPause}
          activeOpacity={0.8}
          accessibilityLabel={getPlayPauseLabel()}
          accessibilityRole="button"
          accessibilityState={{ selected: isRunning && !isPaused }}
        >
          <Text style={styles.playPauseIcon}>
            {!isRunning || isPaused ? '▶' : '⏸'}
          </Text>
        </TouchableOpacity>

        <View style={styles.secondaryButton} accessibilityElementsHidden>
          <Text style={[styles.secondaryButtonText, { opacity: 0 }]}>End</Text>
        </View>
      </View>

      {/* Clock Name */}
      <View style={styles.clockInfo}>
        <Text style={styles.clockName}>{clockStyle.name}</Text>
        <Text style={styles.clockCategory}>{clockStyle.category}</Text>
      </View>

      {/* AI Sound Suggestion */}
      {!activeSound && recommendedSound && (
        <TouchableOpacity
          style={styles.soundSuggestion}
          onPress={() => setShowSoundPanel(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.soundSuggestionIcon}>🎵</Text>
          <Text style={styles.soundSuggestionText}>
            AI suggests: {recommendedSound.soundId}
          </Text>
          <Text style={styles.soundSuggestionArrow}>→</Text>
        </TouchableOpacity>
      )}

      {/* AI Coaching Toast */}
      <CoachingToast
        message={coachingMessage.message}
        emoji={coachingMessage.emoji}
        visible={coachingVisible}
        onDismiss={() => setCoachingVisible(false)}
      />

      {/* Ambient Sound Panel */}
      <AmbientSoundPanel
        visible={showSoundPanel}
        onClose={() => setShowSoundPanel(false)}
        onSoundChange={setActiveSound}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  cancelButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 20,
    color: COLORS.textSecondary,
  },
  modeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.subtle,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
  },
  modeIndicatorUrgent: {
    backgroundColor: `${COLORS.warning}30`,
  },
  modeIcon: {
    fontSize: 16,
  },
  modeName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  clockContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitalTime: {
    marginTop: SPACING.lg,
    alignItems: 'center',
  },
  digitalTimeText: {
    fontSize: 32,
    fontWeight: '200',
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  urgentText: {
    color: COLORS.warning,
  },
  statusText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  urgentSubtext: {
    color: COLORS.warning,
  },
  progressContainer: {
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.md,
  },
  progressTrack: {
    height: 4,
    backgroundColor: COLORS.subtle,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.tint,
    borderRadius: 2,
  },
  progressUrgent: {
    backgroundColor: COLORS.warning,
  },
  progressText: {
    fontSize: 12,
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.lg,
    paddingVertical: SPACING.xl,
  },
  playPauseButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.tint,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.tint,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  playPauseUrgent: {
    backgroundColor: COLORS.warning,
    shadowColor: COLORS.warning,
  },
  playPauseIcon: {
    fontSize: 28,
    color: '#ffffff',
    marginLeft: 4,
  },
  secondaryButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  clockInfo: {
    alignItems: 'center',
    paddingBottom: SPACING.xl,
  },
  clockName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  clockCategory: {
    fontSize: 12,
    color: COLORS.textTertiary,
    marginTop: 2,
  },

  // AI Coaching Toast
  coachingToast: {
    position: 'absolute',
    top: 100,
    left: SPACING.md,
    right: SPACING.md,
    zIndex: 100,
  },
  coachingToastContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
    gap: SPACING.sm,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: { elevation: 8 },
    }),
  },
  coachingEmoji: {
    fontSize: 24,
  },
  coachingMessage: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textPrimary,
    lineHeight: 20,
  },

  // AI Sound Suggestion
  soundSuggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.tintLight,
    marginHorizontal: SPACING.xl,
    marginBottom: SPACING.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
  },
  soundSuggestionIcon: {
    fontSize: 14,
  },
  soundSuggestionText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.tint,
  },
  soundSuggestionArrow: {
    fontSize: 12,
    color: COLORS.tint,
  },
});
