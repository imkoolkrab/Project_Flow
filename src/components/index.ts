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
export { SkeletonLoader, SkeletonCard, SkeletonStats } from './SkeletonLoader';
export { AmbientSoundPanel, SoundButton } from './AmbientSoundPanel';
export { Logo, AnimatedLogo, AppIcon, HeaderLogo } from './Logo';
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
