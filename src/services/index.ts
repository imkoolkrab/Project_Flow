export { soundService, haptics } from './sound';

// Core services
export { ProjectManager } from './projectManager';
export type { Project, Tag } from './projectManager';

// Premium feature services
export { AchievementService } from './achievementService';
export type { Achievement, AchievementProgress } from './achievementService';

export { SocialService } from './socialService';
export type { Challenge, Leaderboard, FocusGroup } from './socialService';

export { AnalyticsEngine } from './analyticsEngine';
export type { FocusPattern, ProductivityReport } from './analyticsEngine';

export { GamificationService } from './gamificationService';
export type { UserLevel, XPTransaction, DailyChallenge } from './gamificationService';

// Next-level enhancement services
export { LiveActivityService } from './liveActivityService';
export type { LiveActivityData, DynamicIslandConfig } from './liveActivityService';

export { AppBlockingService } from './appBlockingService';
export type { BlockingProfile, BlockedApp } from './appBlockingService';

export { SessionReflectionService } from './sessionReflectionService';
export type { SessionReflection, DailyReview } from './sessionReflectionService';

export { RealWorldImpactService } from './realWorldImpactService';
export type { UserForest, VirtualTree, TreePlantingDonation } from './realWorldImpactService';

export { FocusQuestsService } from './focusQuestsService';
export type { Quest, QuestChapter, QuestProgress } from './focusQuestsService';

export { AdaptiveSoundscapeService } from './adaptiveSoundscapeService';
export type { SoundscapeParameters, SoundscapePreset } from './adaptiveSoundscapeService';

export { AppleWatchService } from './appleWatchService';
export type { WatchSessionData, WatchComplication } from './appleWatchService';

export { StandByModeService } from './standbyModeService';
export type { StandByConfiguration, StandByDisplayData } from './standbyModeService';

export { FocusScoreService } from './focusScoreService';
export type { FocusScore, ProductivityInsight, WeeklyReport } from './focusScoreService';

export { BiometricsService } from './biometricsService';
export type {
  HeartRateData,
  HRVData,
  StressLevel,
  FatigueIndicator,
  SleepData,
  BiometricSession,
  FocusPrediction,
  BreathingExercise,
} from './biometricsService';

export { FocusSpacesService } from './focusSpacesService';
export type {
  FocusSpace,
  SpaceCategory,
  TimeOfDay,
  Season,
  WeatherType,
  SpaceAmbience,
  SpaceLighting,
  SpaceWeatherEffect,
  SpaceSession,
  UserSpacePreferences,
} from './focusSpacesService';

// Monetization
export { MonetizationService } from './monetizationService';
export type {
  SubscriptionTier,
  SubscriptionProduct,
  UserSubscription,
  Entitlement,
} from './monetizationService';

// Share/Viral features
export { ShareService } from './shareService';
export type {
  ShareCardType,
  SharePlatform,
  ShareCardData,
  ShareCardTemplate,
} from './shareService';

// iOS Widgets
export { WidgetsService } from './widgetsService';
export type {
  WidgetSize,
  WidgetType,
  WidgetConfiguration,
  WidgetData,
  WidgetTemplate,
} from './widgetsService';

// AI Services
export { AIService } from './aiService';
export type {
  AIInsight,
  SmartSchedule,
  ScheduledSession,
  ScheduleFactor,
  AICoachMessage,
  UserProductivityProfile,
} from './aiService';

// Focus Battles (Real-time 1v1)
export { FocusBattlesService } from './focusBattlesService';
export type {
  FocusBattle,
  BattlePlayer,
  BattleType,
  BattleStatus,
  BattleRank,
  BattleStats,
  BattleTournament,
} from './focusBattlesService';

// Lock Screen Widgets (iOS 16+)
export { LockScreenWidgetsService } from './lockScreenWidgetsService';
export type {
  LockScreenWidget,
  LockScreenWidgetFamily,
  LockScreenWidgetType,
  LockScreenWidgetData,
  LockScreenWidgetTemplate,
} from './lockScreenWidgetsService';

// Smart Notifications
export { SmartNotificationsService } from './smartNotificationsService';
export type {
  SmartNotification,
  NotificationType,
  NotificationPriority,
  NotificationPreferences,
  NotificationSchedule,
} from './smartNotificationsService';

// Sleep-Focus Integration
export { SleepFocusService } from './sleepFocusService';
export type {
  SleepRecord,
  SleepStage,
  SleepAnalysis,
  FocusCapacity,
  SleepRecommendation,
  BedtimeReminder,
  SleepGoal,
} from './sleepFocusService';

// Focus Locations (Geofenced Auto-Start)
export { FocusLocationsService } from './focusLocationsService';
export type {
  FocusLocation,
  LocationType,
  LocationPreset,
  LocationSessionConfig,
  GeofenceEvent,
  LocationStats,
  LocationSuggestion,
} from './focusLocationsService';

// Calendar Integration
export { CalendarIntegrationService } from './calendarIntegrationService';
export type {
  CalendarAccount,
  CalendarProvider,
  CalendarInfo,
  CalendarEvent,
  FocusBlock,
  CalendarGap,
  CalendarAnalysis,
  CalendarSyncSettings,
} from './calendarIntegrationService';

// Referral Program
export { ReferralService } from './referralService';
export type {
  ReferralCode,
  Referral,
  ReferralStatus,
  ReferralReward,
  RewardType,
  ReferralTier,
  ReferralStats,
  ReferralCampaign,
  ReferralLeaderboardEntry,
} from './referralService';

// Focus Mode Profiles
export { FocusModeProfilesService } from './focusModeProfilesService';
export type {
  FocusModeProfile,
  ProfileType,
  ProfileSessionConfig,
  ProfileEnvironmentConfig,
  ProfileNotificationConfig,
  ProfileTrigger,
  TriggerType,
  ProfileStats,
  ActiveProfileContext,
} from './focusModeProfilesService';

// AI Focus Coach
export { AIFocusCoachService } from './aiFocusCoachService';
export type {
  CoachMessage,
  CoachConversation,
  CoachSettings,
  CoachPersonality,
  ConversationType,
  CoachInsight,
  SessionDebriefInput,
  UserContext,
} from './aiFocusCoachService';

// Distraction Analytics
export { DistractionAnalyticsService } from './distractionAnalyticsService';
export type {
  DistractionEvent,
  DistractionType,
  DistractionSource,
  DistractionPattern,
  FocusKiller,
  SessionDistractionSummary,
  DistractionAnalytics,
  DistractionAlert,
} from './distractionAnalyticsService';

// Energy Mapping
export { EnergyMappingService } from './energyMappingService';
export type {
  EnergyReading,
  EnergyFactor,
  FactorType,
  EnergyPattern,
  EnergyProfile,
  Chronotype,
  EnergyForecast,
  FocusWindow,
  EnergyCorrelation,
} from './energyMappingService';

// Education Tier
export { EducationTierService } from './educationTierService';
export type {
  EducationProfile,
  EducationRole,
  Institution,
  Classroom,
  ClassroomStudent,
  Assignment,
  StudySession,
  TeacherDashboard,
  ExamModeConfig,
} from './educationTierService';

// Voice Control
export { VoiceControlService } from './voiceControlService';
export type {
  VoiceCommand,
  VoiceCommandConfig,
  VoiceCommandResult,
  VoiceSettings,
  SiriShortcut,
  VoiceSession,
} from './voiceControlService';

// EEG/Muse Integration
export { EEGMuseService } from './eegMuseService';
export type {
  EEGDevice,
  EEGDeviceInfo,
  BrainwaveData,
  BrainwaveType,
  FocusState,
  MentalState,
  EEGSession,
  EEGSessionSummary,
  NeurofeedbackConfig,
  NeurofeedbackSession,
  BrainProfile,
  EEGCalibration,
} from './eegMuseService';