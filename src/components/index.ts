export { Button } from './Button';
export { Card } from './Card';
export { Icon, IconCircle, IconBadge, ICONS } from './Icon';
export type { IconName } from './Icon';
export { TimerDisplay } from './TimerDisplay';
export { ModeSelector } from './ModeSelector';
export { StatsCard } from './StatsCard';
export { DurationPicker } from './DurationPicker';
export { AnalogClock } from './AnalogClock';
export type { ClockStyle } from './AnalogClock';
export { ClockPicker } from './ClockPicker';
export { LiveClock } from './LiveClock';
export { ClockSelector } from './ClockSelector';
export { ClockPickerModal } from './ClockPickerModal';
export { ErrorBoundary } from './ErrorBoundary';
export { ScreenErrorBoundary, withErrorBoundary } from './ScreenErrorBoundary';
export { SkeletonLoader, SkeletonCard, SkeletonStats } from './SkeletonLoader';
export {
  LoadingState,
  Skeleton as LoadingSkeleton,
  ScreenLoader,
  SkeletonScreen,
  SkeletonCard as SkeletonCardLoading,
  InlineLoader,
  LoadingOverlay,
  ProgressLoader,
  withLoadingState,
} from './LoadingState';
export { AmbientSoundPanel, SoundButton } from './AmbientSoundPanel';
export { SoundPicker } from './SoundPicker';

// ============================================
// PREMIUM POLISH COMPONENTS (NEW)
// ============================================

// Empty States
export {
  EmptyState,
  NoSessionsEmptyState,
  NoStatsEmptyState,
  NoStreakEmptyState,
  NoAchievementsEmptyState,
  NoFriendsEmptyState,
  NoChallengesEmptyState,
  NoImpactDataEmptyState,
  NoJournalEntriesEmptyState,
  NoProjectsEmptyState,
  NoNotificationsEmptyState,
  NetworkErrorEmptyState,
  SearchEmptyState,
  MaintenanceEmptyState,
  IllustrationEmptyState,
} from './EmptyState';

// Skeleton Loading
export {
  Skeleton,
  SkeletonCircle,
  SkeletonRect,
  SkeletonText,
  SkeletonCard as SkeletonCardNew,
  SkeletonStats as SkeletonStatsNew,
  SkeletonList,
  SkeletonAchievements,
  SkeletonProfile,
  SkeletonChart,
  SkeletonSocial,
} from './Skeleton';

// Error States
export {
  ErrorState,
  NetworkError,
  SyncError,
  PermissionError,
  LoadError,
  ValidationError,
  PaymentError,
  MaintenanceError,
  QuotaExceededError,
  VersionError,
  TimeoutError,
  NotFoundError,
  OfflineError,
  StorageFullError,
  ConflictError,
  RateLimitError,
  ErrorBanner,
  ErrorToast,
} from './ErrorState';

// Social Proof
export {
  LiveActivity,
  PercentileBadge,
  RarityIndicator,
  MilestoneCelebration,
  CommunityStats,
  TrustBadge,
  UserShowcase,
  InlineSocialProof,
  generateMockSocialData,
} from './SocialProof';

// ============================================
// TIER 2: X-FACTOR FEATURES (NEW)
// ============================================

// Optimized Onboarding
export { OptimizedOnboarding } from './OptimizedOnboarding';

// Animated Charts & Data Visualizations
export {
  AnimatedProgressRing,
  AnimatedBarChart,
  AnimatedLineChart,
  HeatmapChart,
  AnimatedStatCard,
  Sparkline,
} from './AnimatedCharts';

// New Premium Feature Components
export { AchievementBadge } from './AchievementBadge';
export { ChallengeCard } from './ChallengeCard';
export { XPProgressBar } from './XPProgressBar';
export { ProductivityHeatmap } from './ProductivityHeatmap';
export { FocusPatternCard } from './FocusPatternCard';
// ProjectSelector is exported from SessionTags below
export { MoodLogger } from './MoodLogger';

export { Logo, AnimatedLogo, AppIcon, HeaderLogo } from './Logo';
// LogoVariations removed during cleanup
export { Hourglass } from './Hourglass';
export { BreathingExercise } from './BreathingExercise';
export type { BreathingTechnique } from './BreathingExercise';
export { FocusMusicMixer } from './FocusMusicMixer';
export type { SoundLayer, SoundPreset } from './FocusMusicMixer';
export { StreakCelebration } from './StreakCelebration';
export { FocusWidget } from './FocusWidget';
export { MeditationSession, MEDITATION_LIBRARY } from './MeditationSession';
export type { MeditationType } from './MeditationSession';
export { YogaFlow, YOGA_SEQUENCES } from './YogaFlow';
export type { YogaSequence, YogaPose } from './YogaFlow';
export { AIInsightCard, AIInsightList } from './AIInsightCard';

// Premium Components - Next Level
export { FocusScoreDashboard, FocusScoreCompact } from './FocusScoreDashboard';
export {
  HabitStackCard,
  HabitStackSelector,
  PostSessionHabitSuggestion,
  PRESET_STACKS,
} from './HabitStack';
export type { HabitItem, HabitStack } from './HabitStack';
export {
  FocusCompanion,
  FocusCompanionCompact,
  CompanionGarden,
  EvolutionPreview,
} from './FocusCompanion';
export {
  SoundscapeSelector,
  SoundscapeWidget,
  AISoundscapeRecommendation,
  SOUNDSCAPES,
} from './BinauralBeats';
export type { Soundscape } from './BinauralBeats';
export { WeeklyReport, WeeklyReportMini } from './WeeklyReport';

// Focus Challenges & Gamification 2.0
export {
  ChallengesScreen,
  XPDisplay,
  ChallengeWidget,
  DAILY_CHALLENGES,
  WEEKLY_CHALLENGES,
  ACHIEVEMENTS,
} from './FocusChallenges';
export type { Challenge, Achievement, ChallengeType, ChallengeDifficulty } from './FocusChallenges';

// Smart Breaks with Micro-Exercises
export {
  SmartBreaksSelector,
  ActiveBreak,
  BreakTimerWidget,
  BREAK_ACTIVITIES,
} from './SmartBreaks';
export type { BreakActivity, BreakType } from './SmartBreaks';

// Focus Journal & Reflections
export {
  PostSessionJournal,
  JournalEntryCard,
  WeeklyJournalSummary,
  QuickPromptWidget,
} from './FocusJournal';
export type { JournalEntry, Mood, JournalPrompt } from './FocusJournal';

// Session Tags & Project Tracking
export {
  TagSelector,
  ProjectSelector,
  ProjectDetail,
  CategoryAnalytics,
  SessionTagWidget,
  DEFAULT_TAGS,
} from './SessionTags';
export type { Tag, Project, TaggedSession } from './SessionTags';

// Focus Rituals Builder
export {
  ActiveRitual,
  RitualCard,
  RitualBuilder,
  RitualSelector,
  PRESET_RITUALS,
  RITUAL_ITEMS,
} from './FocusRituals';
export type { RitualItem, Ritual, RitualItemType } from './FocusRituals';

// ============================================
// NEXT-LEVEL PREMIUM FEATURES
// ============================================

// Social & Accountability
export {
  BuddyCard,
  FocusBuddies,
  FocusRooms,
  FocusRoomCard,
  AccountabilityPactCard,
  Leaderboard,
  GroupCard,
  FocusGroups,
  ShareAchievement,
  FocusTogetherWidget,
  SocialScreen,
} from './SocialFeatures';
export type { FocusBuddy, FocusGroup, FocusRoom, AccountabilityPact, LeaderboardEntry } from './SocialFeatures';

// Advanced Analytics Dashboard
export {
  ProductivityRing,
  ActivityHeatmap,
  TimeDistributionChart,
  ModeBreakdownChart,
  TrendCards,
  PatternCards,
  StreakTimeline,
  WeeklyComparison,
  AnalyticsScreen,
} from './AdvancedAnalytics';
export type { DailyStats, TimeDistribution, ModeBreakdown, ProductivityScore, Trend, FocusPattern } from './AdvancedAnalytics';

// Integration Ecosystem
export {
  IntegrationCard,
  IntegrationDetail,
  ConnectedIntegrationsWidget,
  CalendarSyncPreview,
  SpotifyWidget,
  IntegrationHub,
  INTEGRATIONS,
} from './IntegrationHub';
export type { Integration, IntegrationCategory, CalendarEvent, SpotifyTrack, HealthData } from './IntegrationHub';

// Focus Pets (Gamification 3.0)
export {
  AnimatedPet,
  PetStats,
  PetAbilities,
  EvolutionPreviewCard,
  PetCollection,
  EggHatchery,
  FocusPetScreen,
  PET_SPECIES,
  EVOLUTION_STAGES,
  PET_FOODS,
} from './FocusPets';
export type { FocusPet, PetSpecies, PetRarity, PetMood, EvolutionStage, PetAbility, PetFood } from './FocusPets';

// Immersive Experience
export {
  AnimatedBackground,
  ThemeSelector,
  VisualEffectsSelector,
  FocusScene,
  AmbientSceneSelector,
  HapticSettings,
  FocusModeCountdown,
  ImmersiveSettingsScreen,
  THEMES,
  VISUAL_PRESETS,
} from './ImmersiveFeatures';
export type { Theme, ThemeColors, ThemeMode, VisualEffect, VisualPreset, AmbientScene } from './ImmersiveFeatures';

// Premium & Paywall
export {
  FeatureCard,
  PricingCard,
  PaywallModal,
  PremiumStatusWidget,
  FeatureComparison,
  OfflineModeIndicator,
  PremiumScreen,
  PREMIUM_FEATURES,
  SUBSCRIPTION_PLANS,
} from './PremiumFeatures';
export type { PremiumFeature, SubscriptionPlan, SubscriptionDetails } from './PremiumFeatures';

// ============================================
// NEXT-LEVEL ENHANCEMENTS V2
// ============================================

// Onboarding
export { OnboardingFlow } from './Onboarding';

// Focus Spaces
export { SpaceSelector } from './FocusSpaces';

// Breathing Exercises
export { BreathingExercise as BreathingExerciseUI } from './Breathing';

// Quest System
export { QuestStoryScreen } from './Quests';

// Biometrics
export { BiometricsDashboard } from './Biometrics';

// Paywall & Monetization
export { PaywallScreen } from './Paywall';

// Share Cards
export { ShareCardGenerator } from './ShareCard';

// Real-World Impact
export { ImpactDashboard, ImpactWidget } from './ImpactDashboard';

// ============================================
// X-FACTOR NEXT-LEVEL FEATURES
// ============================================

// AI Focus Oracle
export {
  FocusOracle,
  FocusOracleWidget,
  LiveGuidance,
  AnimatedOrb,
  ORACLE_CONFIGS,
  WISDOM_MESSAGES,
} from './FocusOracle';
export type { OraclePersonality, OracleConfig, FocusPrediction } from './FocusOracle';

// Immersive Focus Scenes
export {
  AnimatedBackground as SceneAnimatedBackground,
  SceneSelector,
  ScenePreviewWidget,
  FocusSceneView,
  SCENES,
} from './ImmersiveFocusScenes';
export type { SceneId, TimeOfDay, WeatherEffect, SceneConfig, ParticleConfig } from './ImmersiveFocusScenes';

// Focus Streaks with Viral Sharing
export {
  StreakDisplay,
  ShareableStreakCard,
  MilestoneCelebration as StreakMilestoneCelebration,
  StreakFreezeShop,
  StreakWidget,
  shareStreak,
  STREAK_MILESTONES,
  STREAK_FREEZES,
} from './FocusStreaks';
export type { StreakMilestone, StreakFreeze } from './FocusStreaks';

// Focus Battles - Competitive 1v1
export {
  FocusBattlesScreen,
  MatchmakingScreen,
  LiveBattleScreen,
  BattleResult,
  BattleWidget,
  RANKS,
  BATTLE_MODES,
} from './FocusBattles';
export type { Rank, BattleMode, BattleState, BattlePlayer, BattleType } from './FocusBattles';

// Time Capsule - Messages to Future Self
export {
  TimeCapsuleScreen,
  CreateCapsuleModal,
  OpenCapsuleCelebration,
  TimeCapsuleWidget,
  CAPSULE_TYPES,
  DELIVERY_OPTIONS,
} from './TimeCapsule';
export type { TimeCapsuleData, CapsuleType, CapsuleTypeConfig, DeliveryTrigger, DeliveryOption } from './TimeCapsule';

// Focus DNA - Unique Productivity Fingerprint
export {
  FocusDNAScreen,
  FocusDNAWidget,
  ShareableDNACard,
  DNAHelix,
  TraitRadar,
  PeakHours,
  WeeklyPattern,
  generateMockDNAProfile,
  PERSONALITY_CONFIG,
  RARITY_CONFIG,
} from './FocusDNA';
export type { FocusDNAProfile, FocusPersonality, DNATrait } from './FocusDNA';

// Deep Focus Mode - App Blocking
export {
  DeepFocusModeSetup,
  DeepFocusWidget,
  LockedScreen,
  FocusScoreResult,
  FocusRitual,
  DEFAULT_CATEGORIES,
  COMMITMENT_LEVELS,
} from './DeepFocusMode';
export type { DeepFocusConfig, AppCategory, CommitmentLevel } from './DeepFocusMode';

// Smart Scheduling - Calendar AI
export {
  SmartSchedulingScreen,
  SmartSchedulingWidget,
} from './SmartScheduling';

// Achievement Showcase - Shareable Cards
export {
  AchievementShowcaseScreen,
  AchievementWidget,
  ShareableAchievementCard,
  UnlockCelebration,
} from './AchievementShowcase';

// Premium Onboarding - AI Personalization
export {
  PremiumOnboarding,
  OnboardingProgress,
} from './PremiumOnboarding';

// Focus Insights - AI Dashboard
export {
  FocusInsightsDashboard,
  FocusInsightsWidget,
  generateMockDailyData,
  generateMockInsights,
  generateMockMetrics,
  generateMockPredictions,
} from './FocusInsights';

// Accountability Partner - Social Matching
export {
  AccountabilityPartnerScreen,
  AccountabilityWidget,
  generateMockPartners,
  generateMockPartnerships,
  FOCUS_PERSONALITIES,
  BADGES,
} from './AccountabilityPartner';

// Weekly Digest - Summary Reports
export {
  WeeklyDigestScreen,
  WeeklyDigestWidget,
  generateMockDigest,
} from './WeeklyDigest';

// Focus Zones - Location Triggers
export {
  FocusZonesScreen,
  FocusZonesWidget,
  generateMockZones,
  generateMockActivity,
  ZONE_TYPES,
  RADIUS_OPTIONS,
} from './FocusZones';

// Mindfulness Minutes - Micro-Meditation
export {
  MindfulnessMinutesScreen,
  MindfulnessWidget,
  BREATHING_PATTERNS,
  QUICK_SESSIONS,
} from './MindfulnessMinutes';
