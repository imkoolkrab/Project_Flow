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
import { ADHDBreakReminder } from '../components/ADHDBreakReminder';
import { ADHD_HIGH_CONTRAST } from '../constants/theme';
import { BreakConfig } from '../services/breakOrchestrator';
import { useBreakSession, BreakSummaryData } from '../hooks/useBreakSession';
import { BreakTransition } from '../components/BreakTransition';
import { BreakFeedback } from '../components/BreakFeedback';
import {
  ActiveBreak,
  BREAK_ACTIVITIES as SMART_BREAK_ACTIVITIES,
  BreakActivity as SmartBreakActivity,
  BreakType as SmartBreakType,
} from '../components/SmartBreaks';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FocusRoomView } from '../components/FocusRoomView';
import { FocusRoom } from '../services/focusRoomsService';
import { LiveActivityService } from '../services/liveActivityService';
import { siriIntegrationService } from '../services/siriIntegrationService';

interface FocusScreenProps {
  mode: FocusModeConfig;
  onComplete: () => void;
  onCancel: () => void;
  profileId?: string;
  breakConfig?: BreakConfig;
  activeRoom?: FocusRoom | null;
  currentUserId?: string;
}

const BREAK_TYPE_COLORS: Record<string, string> = {
  'eye-rest': '#06B6D4',
  stretch: '#E8863A',
  movement: '#22C55E',
  hydration: '#3B82F6',
  mindfulness: '#0D7C66',
  social: '#F59E0B',
};

const DEFAULT_BREAK_CONFIG: BreakConfig = {
  breakDuration: 5,
  longBreakDuration: 15,
  sessionsBeforeLongBreak: 4,
  autoStartBreaks: false,
  breakEnabled: false,
};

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

export function FocusScreen({ mode, onComplete, onCancel, profileId, breakConfig, activeRoom, currentUserId }: FocusScreenProps) {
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

  // ADHD mode state
  const isADHDMode = profileId === 'profile_default_6';
  const [adhdBreakPending, setAdhdBreakPending] = useState(false);
  const [adhdFocusBlock, setAdhdFocusBlock] = useState(1);
  const adhdBreakDuration = isADHDMode ? 5 : 0;

  // General break flow (non-ADHD profiles with breaks enabled)
  const breakEnabled = !!(breakConfig?.breakEnabled && !isADHDMode);
  const breakSession = useBreakSession(
    breakConfig || DEFAULT_BREAK_CONFIG,
    mode.id,
  );

  // Map orchestrator recommendation to SmartBreaks BreakActivity for ActiveBreak
  const breakActiveSmartActivity = useMemo((): SmartBreakActivity | null => {
    if (!breakSession.recommendation) return null;
    const { activity } = breakSession.recommendation;
    // Try to find a richer SmartBreaks version by ID
    const found = SMART_BREAK_ACTIVITIES.find((a) => a.id === activity.id);
    if (found) return found;
    // Fallback: construct from orchestrator data
    return {
      id: activity.id,
      type: activity.type as SmartBreakType,
      name: activity.name,
      description: activity.instructions,
      duration: activity.duration,
      icon: activity.icon,
      color: BREAK_TYPE_COLORS[activity.type] || '#0D7C66',
      benefits: [],
      steps: activity.instructions.split('. ').filter((s) => s.trim()),
    };
  }, [breakSession.recommendation]);

  const hasCompletedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const addSessionRef = useRef(addSession);
  const startRef = useRef<() => void>(() => {});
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

    // ADHD mode: show break reminder instead of completing (for first N blocks)
    if (isADHDMode && adhdFocusBlock < 3 && !adhdBreakPending) {
      setAdhdBreakPending(true);
      if (soundEnabled || hapticsEnabled) {
        soundService.playComplete(soundEnabled);
      }
      if (hapticsEnabled) haptics.medium();
      AccessibilityInfo.announceForAccessibility('Focus block complete! Time for a break.');
      return;
    }

    // General break flow: trigger break for non-ADHD profiles with breaks enabled
    if (breakEnabled) {
      breakSession.triggerBreak(elapsedMinutes);
      if (soundEnabled || hapticsEnabled) {
        soundService.playComplete(soundEnabled);
      }
      if (hapticsEnabled) haptics.medium();
      AccessibilityInfo.announceForAccessibility('Focus block complete! Time for a break.');
      return;
    }

    hasCompletedRef.current = true;

    // End Live Activity + Siri Focus Mode
    LiveActivityService.endActivity(true).catch(() => {});
    siriIntegrationService.setFocusModeFilter(false).catch(() => {});
    siriIntegrationService.donateInteraction({ action: 'complete_session' }).catch(() => {});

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
  }, [mode.id, mode.duration, soundEnabled, hapticsEnabled, isADHDMode, adhdFocusBlock, adhdBreakPending, breakEnabled, breakSession, elapsedMinutes]);

  // ADHD break handlers
  const handleADHDStartBreak = useCallback(() => {
    setAdhdBreakPending(false);
    // Log the partial session for this block
    addSessionRef.current(mode.id, mode.duration, true);
    setAdhdFocusBlock((prev) => prev + 1);
    // After break duration, restart timer automatically
    setTimeout(() => {
      hasCompletedRef.current = false;
      startRef.current();
      if (hapticsEnabled) haptics.light();
      AccessibilityInfo.announceForAccessibility('Break complete. Starting next focus block.');
    }, adhdBreakDuration * 60 * 1000);
  }, [mode.id, mode.duration, adhdBreakDuration, hapticsEnabled]);

  const handleADHDSkipBreak = useCallback(() => {
    setAdhdBreakPending(false);
    setAdhdFocusBlock((prev) => prev + 1);
    hasCompletedRef.current = false;
    startRef.current();
  }, []);

  // Handle break phase transitions for general break flow
  useEffect(() => {
    if (!breakEnabled || breakSession.phase !== 'complete') return;

    if (breakSession.isLongBreak) {
      // Final cycle complete → session done
      if (!hasCompletedRef.current) {
        hasCompletedRef.current = true;
        addSessionRef.current(mode.id, mode.duration, true);
        // Store break summary for CompleteScreen
        const summary: BreakSummaryData = {
          breaksTaken: breakSession.breaksTaken,
          totalBreakTime: breakSession.totalBreakTime,
          breakHistory: breakSession.breakHistory,
        };
        AsyncStorage.setItem(
          'last_break_summary',
          JSON.stringify(summary),
        ).catch(() => {});
        AccessibilityInfo.announceForAccessibility('Focus session complete! Great job!');
        setTimeout(() => onCompleteRef.current(), 100);
      }
    } else {
      // More blocks to go → restart timer
      breakSession.resetForNextBlock();
      hasCompletedRef.current = false;
      startRef.current();
      if (hapticsEnabled) haptics.light();
      AccessibilityInfo.announceForAccessibility('Starting next focus block.');
    }
  }, [breakSession.phase, breakEnabled, breakSession.isLongBreak, mode.id, mode.duration, hapticsEnabled]);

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

    // Update Live Activity (every 5s to reduce overhead)
    if (elapsedSeconds % 5 === 0) {
      LiveActivityService.updateProgress(elapsedSeconds).catch(() => {});
    }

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
    startRef.current = start;
  }, [start]);

  useEffect(() => {
    hasCompletedRef.current = false;
  }, []);

  const handlePlayPause = useCallback(() => {
    if (hapticsEnabled) haptics.medium();

    if (!isRunning) {
      start();
      // Start Live Activity + Siri Focus Mode
      LiveActivityService.startFocusActivity(
        `session_${Date.now()}`,
        mode.duration,
        mode.name,
      ).catch(() => {});
      siriIntegrationService.setFocusModeFilter(true).catch(() => {});
      siriIntegrationService.donateInteraction({ action: 'start_focus', params: { duration: mode.duration } }).catch(() => {});
      AccessibilityInfo.announceForAccessibility('Timer started');
    } else if (isPaused) {
      resume();
      LiveActivityService.resumeActivity().catch(() => {});
      AccessibilityInfo.announceForAccessibility('Timer resumed');
    } else {
      pause();
      LiveActivityService.pauseActivity().catch(() => {});
      AccessibilityInfo.announceForAccessibility('Timer paused');
    }
  }, [hapticsEnabled, isRunning, isPaused, start, pause, resume, mode.duration, mode.name]);

  const handleCancel = useCallback(() => {
    if (hapticsEnabled) haptics.light();
    stop();
    LiveActivityService.endActivity(false).catch(() => {});
    siriIntegrationService.setFocusModeFilter(false).catch(() => {});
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

      {/* Focus Room Ambient Presence Strip */}
      {activeRoom && currentUserId && (
        <FocusRoomView
          participants={activeRoom.participants}
          roomName={activeRoom.name}
          currentUserId={currentUserId}
        />
      )}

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

      {/* ADHD Focus Block Indicator */}
      {isADHDMode && (
        <View style={styles.adhdBlockIndicator}>
          {[1, 2, 3].map((block) => (
            <View
              key={block}
              style={[
                styles.adhdBlockDot,
                block <= adhdFocusBlock
                  ? styles.adhdBlockDotActive
                  : styles.adhdBlockDotInactive,
                block === adhdFocusBlock && styles.adhdBlockDotCurrent,
              ]}
            >
              <Text style={[
                styles.adhdBlockLabel,
                block <= adhdFocusBlock && styles.adhdBlockLabelActive,
              ]}>
                {block}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Progress Bar */}
      <View
        style={styles.progressContainer}
        accessibilityLabel={`Progress: ${Math.round(progress * 100)}% complete`}
      >
        <View style={[styles.progressTrack, isADHDMode && styles.adhdProgressTrack]}>
          <View
            style={[
              styles.progressFill,
              { width: `${progress * 100}%` },
              isUrgent && styles.progressUrgent,
              isADHDMode && styles.adhdProgressFill,
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {isADHDMode
            ? `Block ${adhdFocusBlock}/3 · ${Math.round(progress * 100)}%`
            : breakEnabled && breakConfig
            ? `Block ${breakSession.currentBlock + 1}/${breakConfig.sessionsBeforeLongBreak} · ${Math.round(progress * 100)}%`
            : `${Math.round(progress * 100)}% complete`}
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

      {/* ADHD Break Reminder Overlay */}
      <ADHDBreakReminder
        visible={adhdBreakPending}
        breakDuration={adhdBreakDuration}
        sessionBlock={adhdFocusBlock}
        onStartBreak={handleADHDStartBreak}
        onSkipBreak={handleADHDSkipBreak}
      />

      {/* General Break Flow: Transition Overlay */}
      {breakEnabled && breakSession.phase === 'pending' && breakSession.recommendation && (
        <BreakTransition
          visible
          recommendation={breakSession.recommendation}
          breakDuration={breakSession.breakDuration}
          isLongBreak={breakSession.isLongBreak}
          onStartBreak={breakSession.startBreak}
          onSkipBreak={breakSession.skipBreak}
        />
      )}

      {/* General Break Flow: Active Break */}
      {breakEnabled && breakSession.phase === 'active' && breakActiveSmartActivity && (
        <View style={StyleSheet.absoluteFillObject}>
          <ActiveBreak
            activity={breakActiveSmartActivity}
            onComplete={breakSession.completeBreak}
            onSkip={breakSession.completeBreak}
          />
        </View>
      )}

      {/* General Break Flow: Feedback */}
      {breakEnabled && breakSession.phase === 'feedback' && breakSession.recommendation && (
        <BreakFeedback
          visible
          activityName={breakSession.recommendation.activity.name}
          onHelpful={() => breakSession.submitFeedback(true)}
          onNotHelpful={() => breakSession.submitFeedback(false)}
          onSkip={() => breakSession.submitFeedback(null)}
        />
      )}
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

  // ADHD Mode styles
  adhdBlockIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginBottom: SPACING.sm,
  },
  adhdBlockDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adhdBlockDotActive: {
    backgroundColor: ADHD_HIGH_CONTRAST.primary,
  },
  adhdBlockDotInactive: {
    backgroundColor: COLORS.subtle,
  },
  adhdBlockDotCurrent: {
    borderWidth: 2,
    borderColor: ADHD_HIGH_CONTRAST.primaryDark,
  },
  adhdBlockLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textTertiary,
  },
  adhdBlockLabelActive: {
    color: '#FFF',
  },
  adhdProgressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: ADHD_HIGH_CONTRAST.progressTrack,
  },
  adhdProgressFill: {
    backgroundColor: ADHD_HIGH_CONTRAST.progressFill,
  },
});
