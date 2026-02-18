/**
 * HomeScreen - Premium iOS Design
 *
 * Apple HIG compliant with:
 * - SF Symbols style icons (Ionicons)
 * - Proper typography hierarchy
 * - iOS-standard spacing and touch targets
 * - Smooth animations
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
  ScrollView,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  COLORS,
  SPACING,
  RADIUS,
  BRAND,
  LAYOUT,
  responsive,
  SHADOWS,
  FONT_SIZES,
  ICON_SIZE,
} from '../constants/theme';
import {
  LiveClock,
  ClockPickerModal,
  Logo,
  HeaderLogo,
  BreathingExercise,
  MeditationSession,
  YogaFlow,
  YOGA_SEQUENCES,
  FocusScoreCompact,
  FocusCompanionCompact,
  HabitStackSelector,
  PRESET_STACKS,
  WeeklyReportMini,
} from '../components';
import { FEATURED_CLOCKS, getClockById } from '../constants/clockStyles';
import { useSettings } from '../hooks/useSettings';
import { useSession } from '../hooks/useSession';
import { useStore } from '../hooks/useStore';
import { FocusModeConfig } from '../types';
import { useAI, useSmartSchedule } from '../hooks/useAI';
import { featureGating, UpgradeTrigger } from '../services/featureGating';
import { productAnalytics } from '../services/productAnalytics';
import { challengesAndStreaks } from '../services/challengesAndStreaks';
import { PaywallScreen } from './PaywallScreen';

const CLOCK_SIZE = Math.min(LAYOUT.screenWidth * 0.75, 300);
const WELLNESS_CARD_WIDTH = responsive.gridWidth(3, SPACING.sm, SPACING.lg);

interface HomeScreenProps {
  onStartSession: (mode: FocusModeConfig) => void;
}

const DURATIONS = [15, 25, 45, 60];

// Quick wellness with iOS icons
const QUICK_WELLNESS = [
  { id: 'breathe', name: 'Breathe', icon: 'leaf', duration: '1 min', color: BRAND.blue },
  { id: 'meditate', name: 'Meditate', icon: 'flower', duration: '3 min', color: '#5856D6' },
  { id: 'stretch', name: 'Stretch', icon: 'body', duration: '5 min', color: BRAND.pink },
];

// Digital Time Display Component - Tap to toggle 12/24 hour
function DigitalTimeDisplay() {
  const [time, setTime] = useState(new Date());
  const [is24Hour, setIs24Hour] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = time.getHours();
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();
  const displayHours = is24Hour ? hours : (hours % 12 || 12);
  const isPM = hours >= 12;
  const pad = (n: number) => n.toString().padStart(2, '0');

  return (
    <TouchableOpacity
      style={styles.digitalDisplay}
      onPress={() => setIs24Hour(!is24Hour)}
      activeOpacity={0.7}
    >
      <Text style={styles.digitalTime}>
        {pad(displayHours)}:{pad(minutes)}
        <Text style={styles.digitalSeconds}>:{pad(seconds)}</Text>
      </Text>
      {!is24Hour && <Text style={styles.digitalAmPm}>{isPM ? 'PM' : 'AM'}</Text>}
    </TouchableOpacity>
  );
}

export function HomeScreen({ onStartSession }: HomeScreenProps) {
  const insets = useSafeAreaInsets();
  const { clockId, setClockId } = useSettings();
  const { stats, sessions } = useSession();
  const [dailyGoal] = useStore<number>('dailyGoal', 60);
  const [userName, setUserName] = useStore<string>('userName', '');
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [tempName, setTempName] = useState('');

  const {
    suggestedDuration,
    coachMessage,
    topInsight,
    preSessionWellness,
    successProbability,
  } = useAI({ sessions, streak: stats.streak, dailyGoal });

  const { suggestedSessions, peakHours } = useSmartSchedule(sessions, stats.streak, dailyGoal);

  const [selectedDuration, setSelectedDuration] = useState(suggestedDuration);
  const [showClockPicker, setShowClockPicker] = useState(false);
  const [showBreathing, setShowBreathing] = useState(false);
  const [showMeditation, setShowMeditation] = useState(false);
  const [showStretching, setShowStretching] = useState(false);

  // Monetization states
  const [sessionsRemaining, setSessionsRemaining] = useState<number | string>('∞');
  const [currentStreakDays, setCurrentStreakDays] = useState(0);
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallTrigger, setPaywallTrigger] = useState<UpgradeTrigger>('' as UpgradeTrigger);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  const selectedClock = getClockById(clockId);
  const hour = new Date().getHours();

  useEffect(() => {
    setSelectedDuration(suggestedDuration);
  }, [suggestedDuration]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Load session limits and streak
  useEffect(() => {
    const loadMonetizationStatus = () => {
      const remaining = featureGating.getSessionsRemainingToday();
      const streak = challengesAndStreaks.getCurrentStreak();

      setSessionsRemaining(remaining === Infinity ? '∞' : remaining);
      setCurrentStreakDays(streak);
    };

    loadMonetizationStatus();

    // Refresh when returning to screen
    const interval = setInterval(loadMonetizationStatus, 5000); // Refresh every 5s
    return () => clearInterval(interval);
  }, []);

  const handleStart = async () => {
    // Check if user can start session (free tier limit)
    const canStart = await featureGating.canStartSession();

    if (!canStart.allowed) {
      // User hit free tier limit - show paywall screen
      setPaywallTrigger(canStart.trigger!);
      setShowPaywall(true);
      return;
    }

    const mode: FocusModeConfig = {
      id: selectedDuration <= 20 ? 'quick' : selectedDuration <= 30 ? 'pomodoro' : 'deep',
      name: `${selectedDuration} min`,
      duration: selectedDuration,
      icon: '🎯',
    };

    // Track session start
    await productAnalytics.trackSessionStart(mode.id, mode.duration);

    // Start the session
    onStartSession(mode);
  };

  const getGreeting = () => {
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getSubGreeting = () => {
    if (stats.streak >= 7) return "You're on fire! Keep going.";
    if (stats.todayMinutes >= 60) return 'Great focus today!';
    if (stats.streak > 0) return `${stats.streak} day streak`;
    return 'Ready to focus?';
  };

  const handleSaveName = () => {
    if (tempName.trim()) {
      setUserName(tempName.trim());
    }
    setShowNamePrompt(false);
    setTempName('');
  };

  const handleGreetingPress = () => {
    setTempName(userName);
    setShowNamePrompt(true);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [
                { translateY: slideAnim },
                { scale: scaleAnim },
              ],
            },
          ]}
        >
          {/* Streak Alert Banner */}
          {stats.streak > 0 && stats.todayMinutes === 0 && hour >= 18 && (
            <TouchableOpacity
              style={styles.alertBanner}
              onPress={handleStart}
              activeOpacity={0.9}
            >
              <View style={styles.alertIconContainer}>
                <Ionicons name="flame" size={ICON_SIZE.lg} color={COLORS.error} />
              </View>
              <View style={styles.alertTextContainer}>
                <Text style={styles.alertTitle}>Streak at Risk</Text>
                <Text style={styles.alertSubtitle}>
                  {24 - hour}h left to save your {stats.streak}-day streak
                </Text>
              </View>
              <View style={styles.alertAction}>
                <Text style={styles.alertActionText}>Start</Text>
                <Ionicons name="chevron-forward" size={ICON_SIZE.sm} color={COLORS.error} />
              </View>
            </TouchableOpacity>
          )}

          {/* Header with Logo */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.logoRow}>
                <Logo size={48} variant="full" animated />
                <View style={styles.logoTextContainer}>
                  <Text style={styles.tagline}>Master your minutes</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.greetingRow}
                onPress={handleGreetingPress}
                activeOpacity={0.7}
              >
                <Text style={styles.greeting}>
                  {getGreeting()}{userName ? `, ${userName}` : ''}
                </Text>
                {!userName && (
                  <View style={styles.addNameHint}>
                    <Ionicons name="person-add-outline" size={14} color={BRAND.blue} />
                    <Text style={styles.addNameText}>Add name</Text>
                  </View>
                )}
                {stats.streak > 0 && (
                  <View style={styles.streakBadge}>
                    <Ionicons name="flame" size={ICON_SIZE.sm} color="#FF9500" />
                    <Text style={styles.streakText}>{stats.streak}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Session Status Bar */}
          <View style={styles.statusBar}>
            <View style={styles.statusItem}>
              <Ionicons name="flash" size={16} color={BRAND.pink} />
              <Text style={styles.statusLabel}>Sessions today</Text>
              <Text style={styles.statusValue}>{sessionsRemaining}</Text>
            </View>
            <View style={styles.statusDivider} />
            <View style={styles.statusItem}>
              <Ionicons name="flame" size={16} color="#FF9500" />
              <Text style={styles.statusLabel}>Streak</Text>
              <Text style={styles.statusValue}>{currentStreakDays} days</Text>
            </View>
          </View>

          {/* Hero Clock Section */}
          <View style={styles.heroSection}>
            <TouchableOpacity
              onPress={() => setShowClockPicker(true)}
              activeOpacity={0.95}
              style={styles.clockContainer}
            >
              <LiveClock size={CLOCK_SIZE} clockStyle={selectedClock} />
            </TouchableOpacity>

            {/* Digital Clock Display */}
            <DigitalTimeDisplay />

            <TouchableOpacity
              style={styles.clockLabel}
              onPress={() => setShowClockPicker(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.clockName}>{selectedClock.name}</Text>
              <Ionicons name="chevron-forward" size={ICON_SIZE.sm} color={COLORS.textTertiary} />
            </TouchableOpacity>
          </View>

          {/* Daily Quote - Simple text display */}
          {coachMessage && (
            <View style={styles.quoteContainer}>
              <Text style={styles.quoteText}>"{coachMessage.content}"</Text>
            </View>
          )}

          {/* Duration Selection */}
          <View style={styles.durationSection}>
            <Text style={styles.sectionLabel}>DURATION</Text>
            <View style={styles.durationRow}>
              {DURATIONS.map((duration) => {
                const isSelected = selectedDuration === duration;
                const isSuggested = suggestedDuration === duration;
                return (
                  <TouchableOpacity
                    key={duration}
                    style={[
                      styles.durationPill,
                      isSelected && styles.durationPillSelected,
                    ]}
                    onPress={() => setSelectedDuration(duration)}
                    activeOpacity={0.7}
                  >
                    {isSuggested && !isSelected && (
                      <View style={styles.suggestedIndicator}>
                        <Ionicons name="sparkles" size={10} color={BRAND.blue} />
                      </View>
                    )}
                    <Text
                      style={[
                        styles.durationNumber,
                        isSelected && styles.durationNumberSelected,
                      ]}
                    >
                      {duration}
                    </Text>
                    <Text
                      style={[
                        styles.durationUnit,
                        isSelected && styles.durationUnitSelected,
                      ]}
                    >
                      min
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Start Button */}
          <TouchableOpacity
            style={styles.startButton}
            onPress={handleStart}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={[BRAND.blue, BRAND.gradientEnd] as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.startButtonGradient}
            >
              <Ionicons name="play-circle" size={ICON_SIZE.lg} color="#FFFFFF" />
              <Text style={styles.startButtonText}>Begin Focus</Text>
              <Text style={styles.startButtonDuration}>{selectedDuration} min</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Today's Progress */}
          <View style={styles.progressCard}>
            <View style={styles.progressItem}>
              <View style={styles.progressIconBg}>
                <Ionicons name="time-outline" size={ICON_SIZE.md} color={BRAND.blue} />
              </View>
              <Text style={styles.progressValue}>{stats.todayMinutes}</Text>
              <Text style={styles.progressLabel}>minutes</Text>
            </View>
            <View style={styles.progressDivider} />
            <View style={styles.progressItem}>
              <View style={styles.progressIconBg}>
                <Ionicons name="checkmark-circle-outline" size={ICON_SIZE.md} color="#34C759" />
              </View>
              <Text style={styles.progressValue}>{stats.todaySessions}</Text>
              <Text style={styles.progressLabel}>sessions</Text>
            </View>
            <View style={styles.progressDivider} />
            <View style={styles.progressItem}>
              <View style={styles.progressIconBg}>
                <Ionicons name="trophy-outline" size={ICON_SIZE.md} color="#FF9500" />
              </View>
              <Text style={styles.progressValue}>{Math.round((stats.todayMinutes / dailyGoal) * 100)}%</Text>
              <Text style={styles.progressLabel}>goal</Text>
            </View>
          </View>

          {/* Quick Wellness */}
          <View style={styles.wellnessSection}>
            <Text style={styles.sectionLabel}>QUICK WELLNESS</Text>
            <View style={styles.wellnessRow}>
              {QUICK_WELLNESS.map((activity) => (
                <TouchableOpacity
                  key={activity.id}
                  style={styles.wellnessCard}
                  onPress={() => {
                    if (activity.id === 'breathe') setShowBreathing(true);
                    else if (activity.id === 'meditate') setShowMeditation(true);
                    else if (activity.id === 'stretch') setShowStretching(true);
                  }}
                  activeOpacity={0.8}
                >
                  <View style={[styles.wellnessIconBg, { backgroundColor: `${activity.color}15` }]}>
                    <Ionicons
                      name={activity.icon as any}
                      size={ICON_SIZE.lg}
                      color={activity.color}
                    />
                  </View>
                  <Text style={styles.wellnessName}>{activity.name}</Text>
                  <Text style={[styles.wellnessDuration, { color: activity.color }]}>
                    {activity.duration}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Smart Schedule */}
          {suggestedSessions.length > 0 && (
            <View style={styles.scheduleSection}>
              <View style={styles.scheduleLabelRow}>
                <Text style={styles.sectionLabel}>OPTIMAL FOCUS TIMES</Text>
                <View style={styles.aiTag}>
                  <Ionicons name="sparkles" size={10} color="#FFFFFF" />
                  <Text style={styles.aiTagText}>AI</Text>
                </View>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scheduleScroll}
              >
                {suggestedSessions.slice(0, 4).map((session, index) => {
                  const sessionHour = session.startTime.getHours();
                  const isNow = sessionHour === hour;
                  const isPast = session.startTime < new Date();

                  return (
                    <TouchableOpacity
                      key={`${sessionHour}-${index}`}
                      style={[
                        styles.scheduleCard,
                        isNow && styles.scheduleCardActive,
                        isPast && styles.scheduleCardPast,
                      ]}
                      onPress={() => !isPast && setSelectedDuration(session.duration)}
                      activeOpacity={isPast ? 1 : 0.8}
                      disabled={isPast}
                    >
                      {isNow && (
                        <View style={styles.nowBadge}>
                          <Text style={styles.nowBadgeText}>NOW</Text>
                        </View>
                      )}
                      <Ionicons
                        name="time-outline"
                        size={ICON_SIZE.md}
                        color={isNow ? BRAND.blue : isPast ? COLORS.textTertiary : COLORS.textSecondary}
                      />
                      <Text style={[
                        styles.scheduleTime,
                        isNow && styles.scheduleTimeActive,
                        isPast && styles.scheduleTimePast,
                      ]}>
                        {sessionHour > 12 ? sessionHour - 12 : sessionHour}:00 {sessionHour >= 12 ? 'PM' : 'AM'}
                      </Text>
                      <View style={[
                        styles.scheduleConfidence,
                        isNow && styles.scheduleConfidenceActive,
                      ]}>
                        <Text style={[
                          styles.scheduleConfidenceText,
                          isNow && styles.scheduleConfidenceTextActive,
                        ]}>
                          {Math.round(session.confidence * 100)}%
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Premium Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <FocusScoreCompact
                score={Math.min(Math.round((stats.todayMinutes / dailyGoal) * 100), 100)}
                trend={stats.todayMinutes > 30 ? 'up' : stats.todayMinutes > 0 ? 'stable' : 'down'}
              />
            </View>
            <View style={styles.statCard}>
              <WeeklyReportMini
                totalMinutes={(stats as any).weekMinutes || stats.todayMinutes * 5}
                trend={stats.streak > 3 ? 'up' : stats.streak > 0 ? 'stable' : 'down'}
                focusScore={Math.min(Math.round((stats.todayMinutes / dailyGoal) * 100), 100)}
                onPress={() => {}}
              />
            </View>
          </View>

          {/* Habit Stacks */}
          <HabitStackSelector
            stacks={PRESET_STACKS}
            selectedId={null}
            onSelect={(stack) => {
              setSelectedDuration(stack.items.find(i => i.type === 'focus')?.duration || 25);
            }}
          />

          {/* Bottom spacing for tab bar */}
          <View style={{ height: LAYOUT.tabBarHeight + SPACING.lg }} />
        </Animated.View>
      </ScrollView>

      {/* Breathing Modal */}
      <Modal
        visible={showBreathing}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setShowBreathing(false)}
              style={styles.modalClose}
            >
              <Ionicons name="close" size={ICON_SIZE.lg} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <BreathingExercise
            onComplete={() => setShowBreathing(false)}
            onCancel={() => setShowBreathing(false)}
          />
        </View>
      </Modal>

      {/* Meditation Modal */}
      <Modal
        visible={showMeditation}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setShowMeditation(false)}
              style={styles.modalClose}
            >
              <Ionicons name="close" size={ICON_SIZE.lg} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <MeditationSession
            onComplete={() => setShowMeditation(false)}
            onCancel={() => setShowMeditation(false)}
          />
        </View>
      </Modal>

      {/* Stretching/Yoga Modal */}
      <Modal
        visible={showStretching}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setShowStretching(false)}
              style={styles.modalClose}
            >
              <Ionicons name="close" size={ICON_SIZE.lg} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <YogaFlow
            sequence={YOGA_SEQUENCES[0]}
            onComplete={() => setShowStretching(false)}
            onCancel={() => setShowStretching(false)}
          />
        </View>
      </Modal>

      {/* Clock Picker */}
      <ClockPickerModal
        visible={showClockPicker}
        onClose={() => setShowClockPicker(false)}
        clocks={FEATURED_CLOCKS}
        selectedId={clockId}
        onSelect={(clock) => setClockId(clock.id)}
      />

      {/* Name Prompt Modal */}
      <Modal
        visible={showNamePrompt}
        animationType="fade"
        transparent={true}
      >
        <View style={styles.nameModalOverlay}>
          <View style={styles.nameModalContent}>
            <View style={styles.nameModalHeader}>
              <Text style={styles.nameModalTitle}>Personalize Flow</Text>
              <Text style={styles.nameModalSubtitle}>What should we call you?</Text>
            </View>
            <View style={styles.nameInputContainer}>
              <Ionicons name="person-outline" size={20} color={COLORS.textSecondary} />
              <TextInput
                style={styles.nameInput}
                placeholder="Enter your name"
                placeholderTextColor={COLORS.textTertiary}
                value={tempName}
                onChangeText={setTempName}
                autoCapitalize="words"
                autoFocus={true}
                onSubmitEditing={handleSaveName}
              />
            </View>
            <View style={styles.nameModalButtons}>
              <TouchableOpacity
                style={styles.nameModalCancelBtn}
                onPress={() => {
                  setShowNamePrompt(false);
                  setTempName('');
                }}
              >
                <Text style={styles.nameModalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.nameModalSaveBtn}
                onPress={handleSaveName}
              >
                <LinearGradient
                  colors={[BRAND.blue, BRAND.gradientEnd] as [string, string]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.nameModalSaveGradient}
                >
                  <Text style={styles.nameModalSaveText}>Save</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Paywall Modal */}
      <PaywallScreen
        visible={showPaywall}
        trigger={paywallTrigger}
        onClose={() => {
          setShowPaywall(false);
          // Refresh session count after closing paywall
          const remaining = featureGating.getSessionsRemainingToday();
          setSessionsRemaining(remaining === Infinity ? '∞' : remaining);
        }}
        onSubscribe={(tier) => {
          console.log('Subscribed to:', tier);
          // Refresh session count
          const remaining = featureGating.getSessionsRemainingToday();
          setSessionsRemaining(remaining === Infinity ? '∞' : remaining);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },

  // Alert Banner
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.errorLight,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    marginTop: SPACING.sm,
  },
  alertIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertTextContainer: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  alertTitle: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '600',
    color: COLORS.error,
  },
  alertSubtitle: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  alertAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertActionText: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: COLORS.error,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  headerLeft: {},
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  logoTextContainer: {
    justifyContent: 'center',
  },
  logoTitle: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '700',
    color: BRAND.blue,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '500',
    color: BRAND.pink,
    letterSpacing: 0.3,
    marginTop: -2,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  greeting: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warningLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    marginLeft: SPACING.sm,
    gap: 4,
  },
  streakText: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '700',
    color: '#FF9500',
  },

  // Hero Clock
  heroSection: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  clockContainer: {
    ...SHADOWS.lg,
  },
  digitalDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginTop: SPACING.md,
    gap: 6,
  },
  digitalTime: {
    fontSize: 32,
    fontWeight: '200',
    color: COLORS.textPrimary,
    letterSpacing: -1,
    fontVariant: ['tabular-nums' as const],
  },
  digitalSeconds: {
    fontSize: 20,
    fontWeight: '300',
    color: COLORS.textTertiary,
  },
  digitalAmPm: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
    letterSpacing: 1,
  },
  clockLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    marginTop: SPACING.md,
    gap: SPACING.xs,
    ...SHADOWS.sm,
  },
  clockName: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  // Daily Quote - Simple text
  quoteContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  quoteText: {
    fontSize: FONT_SIZES.subheadline,
    fontStyle: 'italic',
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },

  // Duration Selection
  durationSection: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  sectionLabel: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: COLORS.textTertiary,
    letterSpacing: 1,
    marginBottom: SPACING.md,
  },
  durationRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  durationPill: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  durationPillSelected: {
    backgroundColor: BRAND.blue,
  },
  durationNumber: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  durationNumberSelected: {
    color: '#FFFFFF',
  },
  durationUnit: {
    fontSize: FONT_SIZES.caption2,
    fontWeight: '600',
    color: COLORS.textTertiary,
    marginTop: -2,
  },
  durationUnitSelected: {
    color: 'rgba(255,255,255,0.8)',
  },
  suggestedIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.tintLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Start Button
  startButton: {
    marginBottom: SPACING.lg,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.lg,
  },
  startButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: SPACING.xl,
    gap: SPACING.sm,
  },
  startButtonText: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  startButtonDuration: {
    fontSize: FONT_SIZES.subheadline,
    color: 'rgba(255,255,255,0.8)',
  },

  // Progress Card
  progressCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.card,
  },
  progressItem: {
    flex: 1,
    alignItems: 'center',
  },
  progressIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  progressValue: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  progressLabel: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  progressDivider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.divider,
    marginHorizontal: SPACING.sm,
  },

  // Quick Wellness
  wellnessSection: {
    marginBottom: SPACING.lg,
  },
  wellnessRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  wellnessCard: {
    width: WELLNESS_CARD_WIDTH,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  wellnessIconBg: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  wellnessName: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  wellnessDuration: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    marginTop: 4,
  },

  // Smart Schedule
  scheduleSection: {
    marginBottom: SPACING.lg,
  },
  scheduleLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  aiTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BRAND.blue,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  aiTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scheduleScroll: {
    gap: SPACING.sm,
  },
  scheduleCard: {
    width: 90,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  scheduleCardActive: {
    backgroundColor: COLORS.tintLight,
    borderWidth: 1.5,
    borderColor: BRAND.blue,
  },
  scheduleCardPast: {
    opacity: 0.5,
  },
  nowBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#34C759',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  nowBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scheduleTime: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  scheduleTimeActive: {
    color: BRAND.blue,
  },
  scheduleTimePast: {
    color: COLORS.textTertiary,
  },
  scheduleConfidence: {
    backgroundColor: COLORS.subtle,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    marginTop: SPACING.xs,
  },
  scheduleConfidenceActive: {
    backgroundColor: BRAND.blue,
  },
  scheduleConfidenceText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  scheduleConfidenceTextActive: {
    color: '#FFFFFF',
  },

  // Stats Row
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  statCard: {
    flex: 1,
  },

  // Modal
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: SPACING.md,
  },
  modalClose: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Add Name Hint
  addNameHint: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.tintLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    marginLeft: SPACING.sm,
    gap: 4,
  },
  addNameText: {
    fontSize: FONT_SIZES.caption2,
    fontWeight: '600',
    color: BRAND.blue,
  },

  // Session Status Bar
  statusBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.sm,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statusItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusLabel: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  statusValue: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginLeft: 'auto' as any,
  },
  statusDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.sm,
  },

  // Name Modal
  nameModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  nameModalContent: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    width: '100%',
    maxWidth: 340,
    ...SHADOWS.lg,
  },
  nameModalHeader: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  nameModalTitle: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  nameModalSubtitle: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
  },
  nameInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  nameInput: {
    flex: 1,
    fontSize: FONT_SIZES.body,
    color: COLORS.textPrimary,
    paddingVertical: SPACING.sm,
  },
  nameModalButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  nameModalCancelBtn: {
    flex: 1,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.lg,
  },
  nameModalCancelText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  nameModalSaveBtn: {
    flex: 1,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  nameModalSaveGradient: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  nameModalSaveText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
