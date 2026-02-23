/**
 * HomeScreen - Clean, Professional Focus Timer
 *
 * Redesigned with FAANG-level UX principles:
 * - Clear visual hierarchy with one primary CTA
 * - Generous whitespace and consistent spacing
 * - Card-based sections with proper grouping
 * - Above-the-fold: greeting, clock, duration, start button
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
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
  SPACING,
  RADIUS,
  BRAND,
  LAYOUT,
  responsive,
  SHADOWS,
  FONT_SIZES,
  ICON_SIZE,
  ThemeColors,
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
import { StreakProtectionService, StreakRiskResult } from '../services/streakProtectionService';
import { StreakAtRiskModal } from '../components/StreakAtRiskModal';
import { PaywallScreen } from './PaywallScreen';
import { useThemeColors } from '../contexts/ThemeContext';
import {
  flowChallengeService,
  FlowChallengeMission,
  FlowChallengeProgress,
} from '../services/flowChallengeService';
import { FlowChallengeDailyPrompt } from '../components/FlowChallengeDailyPrompt';
import { ChestInventoryRow, ChestOpenAnimation } from '../components/MysteryChest';
import {
  MysteryChest as MysteryChestType,
  ChestReward,
} from '../services/mysteryChestService';
import { StreakInsuranceUpsell, StreakInsuranceBadge } from '../components/StreakInsuranceCard';
import { ContextualTriggerBanner } from '../components/ContextualTriggerBanner';
import {
  ContextualTriggerService,
  ContextualTrigger,
} from '../services/contextualTriggerService';
import { GardenCompact, DyingPlantAlert } from '../components/GardenView';
import { GardenService, GardenPlant } from '../services/gardenService';
import { ExpiringChallengeCard, ExpiringChallenge } from '../components/ExpiringChallengeCard';
import { IdentityHeaderBadge } from '../components/FocusIdentityBadge';
import { ActivePactWidget, CreatePactModal } from '../components/FocusPactCard';
import { IntentionPromptModal, IntentionWidget } from '../components/MorningIntentionModal';
import { MorningRitualService, MorningIntention } from '../services/morningRitualService';
import { LiveFeedBanner } from '../components/LiveFocusFeed';
import { BuddyComparisonWidget } from '../components/BuddyComparisonWidget';
import { ResurrectionScreenModal } from '../components/ResurrectionScreen';
import { ResurrectionService, ResurrectionBonus } from '../services/resurrectionService';

const CLOCK_SIZE = Math.min(LAYOUT.screenWidth * 0.52, 220);
const WELLNESS_CARD_WIDTH = responsive.gridWidth(3, SPACING.sm, SPACING.lg);

interface HomeScreenProps {
  onStartSession: (mode: FocusModeConfig) => void;
}

const DURATIONS = [15, 25, 45, 60];

const QUICK_WELLNESS = [
  { id: 'breathe', name: 'Breathe', icon: 'leaf', duration: '1 min', color: BRAND.blue },
  { id: 'meditate', name: 'Meditate', icon: 'flower', duration: '3 min', color: '#14A38B' },
  { id: 'stretch', name: 'Stretch', icon: 'body', duration: '5 min', color: BRAND.pink },
];

function makeStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: LAYOUT.tabBarHeight + SPACING.xl,
    },
    content: {
      flex: 1,
      paddingHorizontal: SPACING.lg,
    },

    /* ==========================================
       HEADER
       ========================================== */
    header: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'flex-start' as const,
      paddingTop: SPACING.md,
      paddingBottom: SPACING.sm,
    },
    headerLeft: {
      flex: 1,
    },
    greetingText: {
      fontSize: FONT_SIZES.title2,
      fontWeight: '700' as const,
      color: colors.textPrimary,
      letterSpacing: -0.3,
    },
    dateText: {
      fontSize: FONT_SIZES.subheadline,
      color: colors.textSecondary,
      marginTop: 2,
    },
    headerRight: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: SPACING.sm,
      paddingTop: 4,
    },
    streakPill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.warningLight,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: RADIUS.full,
      gap: 4,
    },
    streakCount: {
      fontSize: FONT_SIZES.subheadline,
      fontWeight: '700' as const,
      color: '#E8863A',
    },
    profileBtn: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.subtle,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },

    /* ==========================================
       STREAK ALERT BANNER
       ========================================== */
    alertBanner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.errorLight,
      borderRadius: RADIUS.card,
      padding: SPACING.md,
      marginBottom: SPACING.md,
    },
    alertIconBg: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: '#FFFFFF',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    alertBody: {
      flex: 1,
      marginLeft: SPACING.md,
    },
    alertTitle: {
      fontSize: FONT_SIZES.subheadline,
      fontWeight: '600' as const,
      color: colors.error,
    },
    alertSub: {
      fontSize: FONT_SIZES.caption1,
      color: colors.textSecondary,
      marginTop: 1,
    },
    alertCTA: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
    },
    alertCTAText: {
      fontSize: FONT_SIZES.subheadline,
      fontWeight: '600' as const,
      color: colors.error,
    },

    /* ==========================================
       HERO CLOCK
       ========================================== */
    heroSection: {
      alignItems: 'center' as const,
      paddingTop: SPACING.md,
      paddingBottom: SPACING.sm,
    },
    clockWrapper: {
      ...SHADOWS.md,
    },
    digitalRow: {
      flexDirection: 'row' as const,
      alignItems: 'baseline' as const,
      justifyContent: 'center' as const,
      marginTop: SPACING.sm,
      gap: 4,
    },
    digitalTime: {
      fontSize: 28,
      fontWeight: '200' as const,
      color: colors.textPrimary,
      letterSpacing: -0.5,
      fontVariant: ['tabular-nums' as const],
    },
    digitalSeconds: {
      fontSize: 16,
      fontWeight: '300' as const,
      color: colors.textTertiary,
    },
    digitalAmPm: {
      fontSize: 12,
      fontWeight: '500' as const,
      color: colors.textSecondary,
      letterSpacing: 0.5,
    },
    clockStylePill: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.card,
      paddingVertical: 5,
      paddingHorizontal: 12,
      borderRadius: RADIUS.full,
      marginTop: SPACING.sm,
      gap: 4,
      ...SHADOWS.sm,
    },
    clockStyleText: {
      fontSize: FONT_SIZES.caption1,
      fontWeight: '500' as const,
      color: colors.textSecondary,
    },

    /* ==========================================
       QUOTE
       ========================================== */
    quoteWrap: {
      alignItems: 'center' as const,
      paddingHorizontal: SPACING.xl,
      paddingVertical: SPACING.xs,
    },
    quoteText: {
      fontSize: 11,
      fontStyle: 'italic' as const,
      color: colors.textTertiary,
      textAlign: 'center' as const,
      lineHeight: 15,
    },

    /* ==========================================
       DURATION SELECTOR
       ========================================== */
    durationSection: {
      marginTop: SPACING.md,
      marginBottom: SPACING.md,
    },
    sectionLabel: {
      fontSize: FONT_SIZES.caption2,
      fontWeight: '600' as const,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: 'uppercase' as const,
      marginBottom: SPACING.sm,
    },
    sectionLabelCenter: {
      textAlign: 'center' as const,
    },
    durationRow: {
      flexDirection: 'row' as const,
      justifyContent: 'center' as const,
      gap: SPACING.sm,
    },
    durationChip: {
      flex: 1,
      maxWidth: 80,
      paddingVertical: 12,
      borderRadius: RADIUS.lg,
      backgroundColor: colors.card,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      borderWidth: 1.5,
      borderColor: 'transparent',
      ...SHADOWS.sm,
    },
    durationChipSelected: {
      backgroundColor: BRAND.blue,
      borderColor: BRAND.blue,
    },
    durationNumber: {
      fontSize: FONT_SIZES.title3,
      fontWeight: '700' as const,
      color: colors.textPrimary,
    },
    durationNumberSelected: {
      color: '#FFFFFF',
    },
    durationUnit: {
      fontSize: 10,
      fontWeight: '600' as const,
      color: colors.textTertiary,
      marginTop: -1,
    },
    durationUnitSelected: {
      color: 'rgba(255,255,255,0.75)',
    },
    suggestedDot: {
      position: 'absolute' as const,
      top: 6,
      right: 6,
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: BRAND.blue,
    },

    /* ==========================================
       START BUTTON
       ========================================== */
    startBtn: {
      marginBottom: SPACING.lg,
      borderRadius: RADIUS.lg,
      overflow: 'hidden' as const,
      ...SHADOWS.lg,
    },
    startBtnGradient: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      paddingVertical: 16,
      paddingHorizontal: SPACING.xl,
      gap: SPACING.sm,
    },
    startBtnText: {
      fontSize: FONT_SIZES.headline,
      fontWeight: '600' as const,
      color: '#FFFFFF',
    },
    startBtnDuration: {
      fontSize: FONT_SIZES.footnote,
      color: 'rgba(255,255,255,0.75)',
      marginLeft: 2,
    },

    /* ==========================================
       PROGRESS CARD
       ========================================== */
    progressCard: {
      flexDirection: 'row' as const,
      backgroundColor: colors.card,
      borderRadius: RADIUS.card,
      paddingVertical: SPACING.md,
      paddingHorizontal: SPACING.sm,
      marginBottom: SPACING.lg,
      ...SHADOWS.card,
    },
    progressItem: {
      flex: 1,
      alignItems: 'center' as const,
    },
    progressValue: {
      fontSize: FONT_SIZES.title3,
      fontWeight: '700' as const,
      color: colors.textPrimary,
    },
    progressLabel: {
      fontSize: FONT_SIZES.caption2,
      color: colors.textTertiary,
      marginTop: 2,
    },
    progressIcon: {
      marginBottom: 4,
    },
    progressDivider: {
      width: StyleSheet.hairlineWidth,
      backgroundColor: colors.divider,
      marginVertical: 4,
    },

    /* ==========================================
       QUICK WELLNESS
       ========================================== */
    sectionWrap: {
      marginBottom: SPACING.lg,
    },
    wellnessRow: {
      flexDirection: 'row' as const,
      gap: SPACING.sm,
    },
    wellnessCard: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: RADIUS.card,
      paddingVertical: 14,
      alignItems: 'center' as const,
      ...SHADOWS.card,
    },
    wellnessIconBg: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      marginBottom: SPACING.xs,
    },
    wellnessName: {
      fontSize: FONT_SIZES.caption1,
      fontWeight: '600' as const,
      color: colors.textPrimary,
    },
    wellnessDuration: {
      fontSize: 10,
      fontWeight: '600' as const,
      marginTop: 2,
    },

    /* ==========================================
       SMART SCHEDULE
       ========================================== */
    scheduleLabelRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      marginBottom: SPACING.sm,
      gap: SPACING.sm,
    },
    aiTag: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: BRAND.blue,
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: RADIUS.full,
      gap: 3,
    },
    aiTagText: {
      fontSize: 9,
      fontWeight: '700' as const,
      color: '#FFFFFF',
    },
    scheduleScroll: {
      gap: SPACING.sm,
    },
    scheduleCard: {
      width: 88,
      backgroundColor: colors.card,
      borderRadius: RADIUS.card,
      padding: SPACING.md,
      alignItems: 'center' as const,
      ...SHADOWS.sm,
    },
    scheduleCardActive: {
      backgroundColor: colors.tintLight,
      borderWidth: 1.5,
      borderColor: BRAND.blue,
    },
    scheduleCardPast: {
      opacity: 0.45,
    },
    nowBadge: {
      position: 'absolute' as const,
      top: -7,
      right: -7,
      backgroundColor: '#34C759',
      paddingHorizontal: 5,
      paddingVertical: 2,
      borderRadius: RADIUS.full,
    },
    nowBadgeText: {
      fontSize: 8,
      fontWeight: '700' as const,
      color: '#FFFFFF',
    },
    scheduleTime: {
      fontSize: FONT_SIZES.caption1,
      fontWeight: '600' as const,
      color: colors.textSecondary,
      marginTop: SPACING.xs,
    },
    scheduleTimeActive: {
      color: BRAND.blue,
    },
    scheduleTimePast: {
      color: colors.textTertiary,
    },
    scheduleConfidence: {
      backgroundColor: colors.subtle,
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: RADIUS.full,
      marginTop: SPACING.xs,
    },
    scheduleConfidenceActive: {
      backgroundColor: BRAND.blue,
    },
    scheduleConfidenceText: {
      fontSize: 10,
      fontWeight: '600' as const,
      color: colors.textSecondary,
    },
    scheduleConfidenceTextActive: {
      color: '#FFFFFF',
    },

    /* ==========================================
       STATS ROW
       ========================================== */
    statsRow: {
      flexDirection: 'row' as const,
      gap: SPACING.sm,
      marginBottom: SPACING.lg,
    },
    statCard: {
      flex: 1,
    },

    /* ==========================================
       MODALS
       ========================================== */
    modalContainer: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    modalHeader: {
      flexDirection: 'row' as const,
      justifyContent: 'flex-end' as const,
      padding: SPACING.md,
    },
    modalClose: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.subtle,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },

    /* ==========================================
       NAME MODAL
       ========================================== */
    nameModalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      padding: SPACING.lg,
    },
    nameModalContent: {
      backgroundColor: colors.card,
      borderRadius: RADIUS.xl,
      padding: SPACING.xl,
      width: '100%',
      maxWidth: 340,
      ...SHADOWS.lg,
    },
    nameModalHeader: {
      alignItems: 'center' as const,
      marginBottom: SPACING.lg,
    },
    nameModalTitle: {
      fontSize: FONT_SIZES.title2,
      fontWeight: '700' as const,
      color: colors.textPrimary,
      marginBottom: SPACING.xs,
    },
    nameModalSubtitle: {
      fontSize: FONT_SIZES.body,
      color: colors.textSecondary,
    },
    nameInputContainer: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.subtle,
      borderRadius: RADIUS.lg,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      marginBottom: SPACING.lg,
      gap: SPACING.sm,
    },
    nameInput: {
      flex: 1,
      fontSize: FONT_SIZES.body,
      color: colors.textPrimary,
      paddingVertical: SPACING.sm,
    },
    nameModalButtons: {
      flexDirection: 'row' as const,
      gap: SPACING.sm,
    },
    nameModalCancelBtn: {
      flex: 1,
      paddingVertical: SPACING.md,
      alignItems: 'center' as const,
      backgroundColor: colors.subtle,
      borderRadius: RADIUS.lg,
    },
    nameModalCancelText: {
      fontSize: FONT_SIZES.body,
      fontWeight: '600' as const,
      color: colors.textSecondary,
    },
    nameModalSaveBtn: {
      flex: 1,
      borderRadius: RADIUS.lg,
      overflow: 'hidden' as const,
    },
    nameModalSaveGradient: {
      paddingVertical: SPACING.md,
      alignItems: 'center' as const,
    },
    nameModalSaveText: {
      fontSize: FONT_SIZES.body,
      fontWeight: '600' as const,
      color: '#FFFFFF',
    },
  });
}

function useStyles() {
  const { colors } = useThemeColors();
  return useMemo(() => makeStyles(colors), [colors]);
}

/* ==========================================
   Digital Time Display - Tap to toggle 12/24h
   ========================================== */
function DigitalTimeDisplay() {
  const styles = useStyles();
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
      style={styles.digitalRow}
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

/* ==========================================
   Date Formatter
   ========================================== */
function formatDate(): string {
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  };
  return now.toLocaleDateString('en-US', options);
}

/* ==========================================
   HomeScreen
   ========================================== */
export function HomeScreen({ onStartSession }: HomeScreenProps) {
  const styles = useStyles();
  const { colors: themeColors, isDark } = useThemeColors();
  const insets = useSafeAreaInsets();
  const { clockId, setClockId } = useSettings();
  const { stats, sessions, addSession } = useSession();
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
  const [sessionsRemaining, setSessionsRemaining] = useState<number | string>('\u221E');
  const [currentStreakDays, setCurrentStreakDays] = useState(0);
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallTrigger, setPaywallTrigger] = useState<UpgradeTrigger>('' as UpgradeTrigger);

  // Streak protection states
  const [showStreakRiskModal, setShowStreakRiskModal] = useState(false);
  const [streakRisk, setStreakRisk] = useState<StreakRiskResult | null>(null);

  // 21-Day Flow Challenge states
  const [challengeActive, setChallengeActive] = useState(false);
  const [challengeProgress, setChallengeProgress] = useState<FlowChallengeProgress | null>(null);
  const [todayMission, setTodayMission] = useState<FlowChallengeMission | undefined>(undefined);

  // Mystery Chest states
  const [chestToOpen, setChestToOpen] = useState<MysteryChestType | null>(null);
  const [showChestOpen, setShowChestOpen] = useState(false);

  // Contextual trigger states
  const [activeTrigger, setActiveTrigger] = useState<ContextualTrigger | null>(null);

  // Garden states
  const [dyingPlants, setDyingPlants] = useState<GardenPlant[]>([]);

  // Expiring challenges
  const [expiringChallenges, setExpiringChallenges] = useState<ExpiringChallenge[]>([]);

  // Pact states
  const [showCreatePact, setShowCreatePact] = useState(false);

  // Morning intention states
  const [showIntentionPrompt, setShowIntentionPrompt] = useState(false);
  const [todayIntention, setTodayIntention] = useState<MorningIntention | null>(null);

  // Resurrection states
  const [showResurrection, setShowResurrection] = useState(false);
  const [resurrectionBonus, setResurrectionBonus] = useState<ResurrectionBonus | null>(null);
  const [resurrectionDays, setResurrectionDays] = useState(0);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  const selectedClock = getClockById(clockId);
  const hour = new Date().getHours();

  useEffect(() => {
    setSelectedDuration(suggestedDuration);
  }, [suggestedDuration]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 60,
        friction: 10,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Load session limits and streak
  useEffect(() => {
    const loadMonetizationStatus = () => {
      const remaining = featureGating.getSessionsRemainingToday();
      const streak = challengesAndStreaks.getCurrentStreak();

      setSessionsRemaining(remaining === Infinity ? '\u221E' : remaining);
      setCurrentStreakDays(streak);
    };

    loadMonetizationStatus();
    const interval = setInterval(loadMonetizationStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  // Streak risk check on mount
  useEffect(() => {
    const checkStreak = async () => {
      try {
        const result = await StreakProtectionService.checkStreakAtRisk();
        if (result.status === 'at_risk' && result.currentStreak > 0) {
          setStreakRisk(result);
          setShowStreakRiskModal(true);
        }
      } catch (e) {
        console.warn('[HomeScreen] Streak risk check failed:', e);
      }
    };
    checkStreak();

    // Load 21-day challenge data
    const loadChallenge = async () => {
      try {
        await flowChallengeService.initialize();
        await flowChallengeService.updateCurrentDay();
        const active = flowChallengeService.isActive();
        setChallengeActive(active);
        if (active) {
          setChallengeProgress(flowChallengeService.getProgress());
          setTodayMission(flowChallengeService.getTodayMission());
        }
      } catch (e) {
        console.warn('[HomeScreen] Flow challenge load failed:', e);
      }
    };
    loadChallenge();

    // Load expiring challenges
    try {
      const expiring = challengesAndStreaks.getExpiringChallenges(8);
      setExpiringChallenges(expiring.map(c => ({
        id: c.id,
        title: c.title,
        description: c.description,
        icon: c.icon,
        xpReward: c.xpReward,
        progress: c.progress,
        target: c.target,
        expiresAt: c.expiresAt || Date.now() + 24 * 60 * 60 * 1000,
        completed: c.completed,
      })));
    } catch (e) {}

    // Check garden health
    GardenService.checkGardenHealth()
      .then(({ witherPlants }) => {
        if (witherPlants.length > 0) setDyingPlants(witherPlants);
      })
      .catch(() => {});

    // Check contextual triggers on foreground
    ContextualTriggerService.onAppForeground()
      .then((trigger) => {
        if (trigger) setActiveTrigger(trigger);
      })
      .catch(() => {});

    // Check morning intention
    MorningRitualService.shouldShowPrompt()
      .then((should) => {
        if (should) setShowIntentionPrompt(true);
      })
      .catch(() => {});
    MorningRitualService.getTodayIntention()
      .then(setTodayIntention)
      .catch(() => {});

    // Check resurrection (returning after absence)
    ResurrectionService.checkForResurrection()
      .then(({ eligible, bonus, daysAway }) => {
        if (eligible && bonus) {
          setResurrectionBonus(bonus);
          setResurrectionDays(daysAway || 0);
          setShowResurrection(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleStart = async () => {
    const canStart = await featureGating.canStartSession();

    if (!canStart.allowed) {
      setPaywallTrigger(canStart.trigger!);
      setShowPaywall(true);
      return;
    }

    const mode: FocusModeConfig = {
      id: selectedDuration <= 20 ? 'quick' : selectedDuration <= 30 ? 'pomodoro' : 'deep',
      name: `${selectedDuration} min`,
      duration: selectedDuration,
      icon: '\uD83C\uDFAF',
    };

    await productAnalytics.trackSessionStart(mode.id, mode.duration);
    onStartSession(mode);
  };

  const getGreeting = () => {
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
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
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* ========== HEADER ========== */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.headerLeft}
              onPress={handleGreetingPress}
              activeOpacity={0.7}
            >
              <Text style={styles.greetingText}>
                {getGreeting()}{userName ? `, ${userName}` : ''}
              </Text>
              <Text style={styles.dateText}>{formatDate()}</Text>
              <IdentityHeaderBadge />
            </TouchableOpacity>

            <View style={styles.headerRight}>
              {currentStreakDays > 0 && (
                <View style={{ position: 'relative' }}>
                  <View style={styles.streakPill}>
                    <Ionicons name="flame" size={16} color="#E8863A" />
                    <Text style={styles.streakCount}>{currentStreakDays}</Text>
                  </View>
                  <StreakInsuranceBadge />
                </View>
              )}
              {!userName && (
                <TouchableOpacity
                  style={styles.profileBtn}
                  onPress={handleGreetingPress}
                  activeOpacity={0.7}
                >
                  <Ionicons name="person-add-outline" size={18} color={BRAND.blue} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* ========== TODAY'S INTENTION ========== */}
          {todayIntention && (
            <IntentionWidget
              intention={todayIntention}
              onPress={handleStart}
            />
          )}

          {/* ========== CONTEXTUAL TRIGGER ========== */}
          {activeTrigger && (
            <ContextualTriggerBanner
              trigger={activeTrigger}
              onAction={() => {
                setActiveTrigger(null);
                handleStart();
              }}
              onDismiss={() => setActiveTrigger(null)}
            />
          )}

          {/* ========== STREAK ALERT ========== */}
          {stats.streak > 0 && stats.todayMinutes === 0 && hour >= 18 && (
            <TouchableOpacity
              style={styles.alertBanner}
              onPress={handleStart}
              activeOpacity={0.9}
            >
              <View style={styles.alertIconBg}>
                <Ionicons name="flame" size={22} color={themeColors.error} />
              </View>
              <View style={styles.alertBody}>
                <Text style={styles.alertTitle}>Streak at Risk</Text>
                <Text style={styles.alertSub}>
                  {24 - hour}h left to save your {stats.streak}-day streak
                </Text>
              </View>
              <View style={styles.alertCTA}>
                <Text style={styles.alertCTAText}>Start</Text>
                <Ionicons name="chevron-forward" size={16} color={themeColors.error} />
              </View>
            </TouchableOpacity>
          )}

          {/* ========== STREAK INSURANCE UPSELL ========== */}
          <StreakInsuranceUpsell
            currentStreak={currentStreakDays}
            onPurchased={() => {
              // Force re-render of streak badge
              setCurrentStreakDays(prev => prev);
            }}
          />

          {/* ========== DYING PLANT ALERT ========== */}
          <DyingPlantAlert
            plants={dyingPlants}
            onPress={handleStart}
          />

          {/* ========== HERO CLOCK ========== */}
          <View style={styles.heroSection}>
            <TouchableOpacity
              onPress={() => setShowClockPicker(true)}
              activeOpacity={0.95}
              style={styles.clockWrapper}
            >
              <LiveClock size={CLOCK_SIZE} clockStyle={selectedClock} />
            </TouchableOpacity>

            <DigitalTimeDisplay />

            <TouchableOpacity
              style={styles.clockStylePill}
              onPress={() => setShowClockPicker(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="color-palette-outline" size={14} color={themeColors.textSecondary} />
              <Text style={styles.clockStyleText}>{selectedClock.name}</Text>
              <Ionicons name="chevron-forward" size={12} color={themeColors.textTertiary} />
            </TouchableOpacity>
          </View>

          {/* ========== COACH QUOTE ========== */}
          {coachMessage && (
            <View style={styles.quoteWrap}>
              <Text style={styles.quoteText} numberOfLines={2}>
                "{coachMessage.content}"
              </Text>
            </View>
          )}

          {/* ========== 21-DAY CHALLENGE PROMPT ========== */}
          {challengeActive && todayMission && challengeProgress && (
            <View style={{ marginBottom: SPACING.md }}>
              <FlowChallengeDailyPrompt
                mission={todayMission}
                currentDay={Math.min(challengeProgress.currentDay, 21)}
                completedCount={challengeProgress.completedMissions.length}
                isCompleted={challengeProgress.completedMissions.includes(todayMission.id)}
                onStartMission={handleStart}
                onViewChallenge={() => {}}
              />
            </View>
          )}

          {/* ========== EXPIRING CHALLENGES ========== */}
          {expiringChallenges.length > 0 && (
            <View style={{ marginBottom: SPACING.sm }}>
              {expiringChallenges.slice(0, 2).map((ch) => (
                <ExpiringChallengeCard
                  key={ch.id}
                  challenge={ch}
                  onStart={handleStart}
                />
              ))}
            </View>
          )}

          {/* ========== DURATION SELECTOR ========== */}
          <View style={styles.durationSection}>
            <Text style={[styles.sectionLabel, styles.sectionLabelCenter]}>DURATION</Text>
            <View style={styles.durationRow}>
              {DURATIONS.map((duration) => {
                const isSelected = selectedDuration === duration;
                const isSuggested = suggestedDuration === duration;
                return (
                  <TouchableOpacity
                    key={duration}
                    style={[
                      styles.durationChip,
                      isSelected && styles.durationChipSelected,
                    ]}
                    onPress={() => setSelectedDuration(duration)}
                    activeOpacity={0.7}
                  >
                    {isSuggested && !isSelected && (
                      <View style={styles.suggestedDot} />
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

          {/* ========== START BUTTON ========== */}
          <TouchableOpacity
            style={styles.startBtn}
            onPress={handleStart}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={[BRAND.blue, BRAND.gradientEnd] as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.startBtnGradient}
            >
              <Ionicons name="play-circle" size={ICON_SIZE.lg} color="#FFFFFF" />
              <Text style={styles.startBtnText}>Begin Focus</Text>
              <Text style={styles.startBtnDuration}>{selectedDuration} min</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* ========== LIVE FEED ========== */}
          <LiveFeedBanner />

          {/* ========== TODAY'S PROGRESS ========== */}
          <View style={styles.progressCard}>
            <View style={styles.progressItem}>
              <Ionicons name="time-outline" size={18} color={BRAND.blue} style={styles.progressIcon} />
              <Text style={styles.progressValue}>{stats.todayMinutes}</Text>
              <Text style={styles.progressLabel}>minutes</Text>
            </View>
            <View style={styles.progressDivider} />
            <View style={styles.progressItem}>
              <Ionicons name="checkmark-circle-outline" size={18} color="#34C759" style={styles.progressIcon} />
              <Text style={styles.progressValue}>{stats.todaySessions}</Text>
              <Text style={styles.progressLabel}>sessions</Text>
            </View>
            <View style={styles.progressDivider} />
            <View style={styles.progressItem}>
              <Ionicons name="trophy-outline" size={18} color="#E8863A" style={styles.progressIcon} />
              <Text style={styles.progressValue}>{Math.round((stats.todayMinutes / dailyGoal) * 100)}%</Text>
              <Text style={styles.progressLabel}>of goal</Text>
            </View>
          </View>

          {/* ========== GARDEN COMPACT ========== */}
          <GardenCompact />

          {/* ========== MYSTERY CHESTS ========== */}
          <ChestInventoryRow
            onOpenChest={(chest) => {
              setChestToOpen(chest);
              setShowChestOpen(true);
            }}
          />

          {/* ========== QUICK WELLNESS ========== */}
          <View style={styles.sectionWrap}>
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
                  <View style={[styles.wellnessIconBg, { backgroundColor: `${activity.color}12` }]}>
                    <Ionicons name={activity.icon as any} size={22} color={activity.color} />
                  </View>
                  <Text style={styles.wellnessName}>{activity.name}</Text>
                  <Text style={[styles.wellnessDuration, { color: activity.color }]}>
                    {activity.duration}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ========== ACTIVE PACTS ========== */}
          <ActivePactWidget onCreatePact={() => setShowCreatePact(true)} />

          {/* ========== SMART SCHEDULE ========== */}
          {suggestedSessions.length > 0 && (
            <View style={styles.sectionWrap}>
              <View style={styles.scheduleLabelRow}>
                <Text style={styles.sectionLabel}>OPTIMAL FOCUS TIMES</Text>
                <View style={styles.aiTag}>
                  <Ionicons name="sparkles" size={9} color="#FFFFFF" />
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
                        color={isNow ? BRAND.blue : isPast ? themeColors.textTertiary : themeColors.textSecondary}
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

          {/* ========== STATS ROW ========== */}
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

          {/* ========== BUDDY COMPARISON ========== */}
          <BuddyComparisonWidget
            userMinutes={stats.todayMinutes}
            userStreak={currentStreakDays}
            onNudge={handleStart}
          />

          {/* ========== HABIT STACKS ========== */}
          <HabitStackSelector
            stacks={PRESET_STACKS}
            selectedId={null}
            onSelect={(stack) => {
              setSelectedDuration(stack.items.find(i => i.type === 'focus')?.duration || 25);
            }}
          />
        </Animated.View>
      </ScrollView>

      {/* ========== MODALS ========== */}

      {/* Breathing */}
      <Modal visible={showBreathing} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowBreathing(false)} style={styles.modalClose}>
              <Ionicons name="close" size={ICON_SIZE.lg} color={themeColors.textSecondary} />
            </TouchableOpacity>
          </View>
          <BreathingExercise
            onComplete={() => { addSession('breathe', 1, true); setShowBreathing(false); }}
            onCancel={() => setShowBreathing(false)}
          />
        </View>
      </Modal>

      {/* Meditation */}
      <Modal visible={showMeditation} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowMeditation(false)} style={styles.modalClose}>
              <Ionicons name="close" size={ICON_SIZE.lg} color={themeColors.textSecondary} />
            </TouchableOpacity>
          </View>
          <MeditationSession
            onComplete={() => { addSession('meditate', 3, true); setShowMeditation(false); }}
            onCancel={() => setShowMeditation(false)}
          />
        </View>
      </Modal>

      {/* Stretching/Yoga */}
      <Modal visible={showStretching} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowStretching(false)} style={styles.modalClose}>
              <Ionicons name="close" size={ICON_SIZE.lg} color={themeColors.textSecondary} />
            </TouchableOpacity>
          </View>
          <YogaFlow
            onComplete={() => { addSession('stretch', 5, true); setShowStretching(false); }}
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

      {/* Name Prompt */}
      <Modal visible={showNamePrompt} animationType="fade" transparent={true}>
        <View style={styles.nameModalOverlay}>
          <View style={styles.nameModalContent}>
            <View style={styles.nameModalHeader}>
              <Text style={styles.nameModalTitle}>Personalize Flow</Text>
              <Text style={styles.nameModalSubtitle}>What should we call you?</Text>
            </View>
            <View style={styles.nameInputContainer}>
              <Ionicons name="person-outline" size={20} color={themeColors.textSecondary} />
              <TextInput
                style={styles.nameInput}
                placeholder="Enter your name"
                placeholderTextColor={themeColors.textTertiary}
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

      {/* Paywall */}
      <PaywallScreen
        visible={showPaywall}
        trigger={paywallTrigger}
        onClose={() => {
          setShowPaywall(false);
          const remaining = featureGating.getSessionsRemainingToday();
          setSessionsRemaining(remaining === Infinity ? '\u221E' : remaining);
        }}
        onSubscribe={(tier) => {
          console.log('Subscribed to:', tier);
          const remaining = featureGating.getSessionsRemainingToday();
          setSessionsRemaining(remaining === Infinity ? '\u221E' : remaining);
        }}
      />

      {/* Morning Intention */}
      <IntentionPromptModal
        visible={showIntentionPrompt}
        onDismiss={() => setShowIntentionPrompt(false)}
        onSet={(intention) => {
          setTodayIntention(intention);
          setShowIntentionPrompt(false);
        }}
      />

      {/* Resurrection Welcome Back */}
      {resurrectionBonus && (
        <ResurrectionScreenModal
          visible={showResurrection}
          bonus={resurrectionBonus}
          daysAway={resurrectionDays}
          onClaim={() => setShowResurrection(false)}
        />
      )}

      {/* Create Pact */}
      <CreatePactModal
        visible={showCreatePact}
        onClose={() => setShowCreatePact(false)}
        onCreated={() => setShowCreatePact(false)}
      />

      {/* Mystery Chest Open */}
      {chestToOpen && (
        <ChestOpenAnimation
          chest={chestToOpen}
          visible={showChestOpen}
          onComplete={() => {
            setShowChestOpen(false);
            setChestToOpen(null);
          }}
        />
      )}

      {/* Streak At Risk Modal */}
      {streakRisk && (
        <StreakAtRiskModal
          visible={showStreakRiskModal}
          currentStreak={streakRisk.currentStreak}
          freezesAvailable={streakRisk.freezesAvailable}
          userTier={streakRisk.userTier}
          onDismiss={() => setShowStreakRiskModal(false)}
          onUpgrade={() => {
            setShowStreakRiskModal(false);
            setPaywallTrigger(UpgradeTrigger.STREAK_FREEZE_NEEDED);
            setShowPaywall(true);
          }}
        />
      )}
    </View>
  );
}
