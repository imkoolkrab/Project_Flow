/**
 * Focus Mode Profiles Service
 *
 * Features:
 * - Context-aware presets (Work, Study, Creative, Exercise)
 * - Auto-switching based on time/location/calendar
 * - Custom profile creation
 * - Profile scheduling
 * - App/notification settings per profile
 * - Profile analytics and optimization
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type ProfileType =
  | 'work'
  | 'study'
  | 'creative'
  | 'exercise'
  | 'meditation'
  | 'reading'
  | 'deep_work'
  | 'meetings'
  | 'custom';

export interface FocusModeProfile {
  id: string;
  name: string;
  type: ProfileType;
  icon: string;
  color: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt: number;
  lastUsed?: number;
  usageCount: number;

  // Session settings
  sessionConfig: ProfileSessionConfig;

  // Environment settings
  environmentConfig: ProfileEnvironmentConfig;

  // Notification settings
  notificationConfig: ProfileNotificationConfig;

  // Auto-activation triggers
  triggers: ProfileTrigger[];

  // Analytics
  stats: ProfileStats;
}

export interface ProfileSessionConfig {
  defaultDuration: number; // minutes
  breakDuration: number;
  sessionsBeforeLongBreak: number;
  longBreakDuration: number;
  autoStartBreaks: boolean;
  autoStartNextSession: boolean;
  mode: 'focus' | 'pomodoro' | 'deep' | 'flexible';
}

export interface ProfileEnvironmentConfig {
  soundscapeId?: string;
  soundscapeVolume: number;
  enableBinauralBeats: boolean;
  binauralFrequency?: number; // Hz
  themeId?: string;
  enableHaptics: boolean;
  screenBrightness?: number; // 0-1
  enableDND: boolean;
  blockApps: boolean;
  blockedAppIds?: string[];
}

export interface ProfileNotificationConfig {
  allowUrgentOnly: boolean;
  allowedContacts: string[]; // Contact IDs
  allowedApps: string[]; // App IDs
  silenceAll: boolean;
  showTimerOnLockScreen: boolean;
  enableBreakReminders: boolean;
  enableStretchReminders: boolean;
  stretchReminderInterval: number; // minutes
}

export interface ProfileTrigger {
  id: string;
  type: TriggerType;
  isEnabled: boolean;
  config: TriggerConfig;
  priority: number; // Higher = takes precedence
}

export type TriggerType =
  | 'time_schedule'
  | 'location'
  | 'calendar_event'
  | 'app_opened'
  | 'widget_tap'
  | 'shortcut'
  | 'manual';

export interface TriggerConfig {
  // Time schedule
  schedule?: {
    days: number[]; // 0-6 (Sunday-Saturday)
    startTime: string; // HH:MM
    endTime: string;
  };

  // Location
  locationId?: string;

  // Calendar
  calendarKeywords?: string[]; // Event titles containing these words
  calendarIds?: string[];

  // App
  appIds?: string[];
}

export interface ProfileStats {
  totalSessions: number;
  totalMinutes: number;
  averageSessionLength: number;
  completionRate: number;
  averageFocusScore: number;
  bestTimeOfDay: string;
  bestDayOfWeek: number;
}

export interface ProfileSuggestion {
  type: 'new_profile' | 'optimize' | 'auto_switch' | 'schedule';
  title: string;
  description: string;
  profileId?: string;
  suggestedConfig?: Partial<FocusModeProfile>;
  confidence: number;
}

export interface ActiveProfileContext {
  profile: FocusModeProfile;
  activatedBy: TriggerType;
  activatedAt: number;
  expiresAt?: number;
  overrideUntil?: number;
}

// Default profiles
export const DEFAULT_PROFILES: Omit<FocusModeProfile, 'id' | 'createdAt' | 'stats'>[] = [
  {
    name: 'Deep Work',
    type: 'deep_work',
    icon: '🎯',
    color: '#E8863A',
    isDefault: true,
    isActive: false,
    usageCount: 0,
    sessionConfig: {
      defaultDuration: 90,
      breakDuration: 15,
      sessionsBeforeLongBreak: 2,
      longBreakDuration: 30,
      autoStartBreaks: false,
      autoStartNextSession: false,
      mode: 'deep',
    },
    environmentConfig: {
      soundscapeId: 'brown_noise',
      soundscapeVolume: 0.5,
      enableBinauralBeats: true,
      binauralFrequency: 40, // Gamma for focus
      enableHaptics: false,
      enableDND: true,
      blockApps: true,
    },
    notificationConfig: {
      allowUrgentOnly: true,
      allowedContacts: [],
      allowedApps: [],
      silenceAll: false,
      showTimerOnLockScreen: true,
      enableBreakReminders: true,
      enableStretchReminders: true,
      stretchReminderInterval: 45,
    },
    triggers: [],
  },
  {
    name: 'Study Session',
    type: 'study',
    icon: '📚',
    color: '#3B82F6',
    isDefault: true,
    isActive: false,
    usageCount: 0,
    sessionConfig: {
      defaultDuration: 50,
      breakDuration: 10,
      sessionsBeforeLongBreak: 4,
      longBreakDuration: 20,
      autoStartBreaks: true,
      autoStartNextSession: false,
      mode: 'pomodoro',
    },
    environmentConfig: {
      soundscapeId: 'library_ambience',
      soundscapeVolume: 0.3,
      enableBinauralBeats: true,
      binauralFrequency: 14, // Beta for learning
      enableHaptics: true,
      enableDND: true,
      blockApps: true,
    },
    notificationConfig: {
      allowUrgentOnly: true,
      allowedContacts: [],
      allowedApps: [],
      silenceAll: false,
      showTimerOnLockScreen: true,
      enableBreakReminders: true,
      enableStretchReminders: false,
      stretchReminderInterval: 60,
    },
    triggers: [],
  },
  {
    name: 'Creative Flow',
    type: 'creative',
    icon: '🎨',
    color: '#0D7C66',
    isDefault: true,
    isActive: false,
    usageCount: 0,
    sessionConfig: {
      defaultDuration: 60,
      breakDuration: 10,
      sessionsBeforeLongBreak: 3,
      longBreakDuration: 20,
      autoStartBreaks: false,
      autoStartNextSession: false,
      mode: 'flexible',
    },
    environmentConfig: {
      soundscapeId: 'lo_fi_beats',
      soundscapeVolume: 0.4,
      enableBinauralBeats: false,
      enableHaptics: false,
      enableDND: true,
      blockApps: false,
    },
    notificationConfig: {
      allowUrgentOnly: false,
      allowedContacts: [],
      allowedApps: ['spotify', 'apple_music'],
      silenceAll: false,
      showTimerOnLockScreen: true,
      enableBreakReminders: false,
      enableStretchReminders: true,
      stretchReminderInterval: 30,
    },
    triggers: [],
  },
  {
    name: 'Work Focus',
    type: 'work',
    icon: '💼',
    color: '#10B981',
    isDefault: true,
    isActive: false,
    usageCount: 0,
    sessionConfig: {
      defaultDuration: 25,
      breakDuration: 5,
      sessionsBeforeLongBreak: 4,
      longBreakDuration: 15,
      autoStartBreaks: true,
      autoStartNextSession: true,
      mode: 'pomodoro',
    },
    environmentConfig: {
      soundscapeId: 'office_ambience',
      soundscapeVolume: 0.2,
      enableBinauralBeats: false,
      enableHaptics: true,
      enableDND: false,
      blockApps: false,
    },
    notificationConfig: {
      allowUrgentOnly: false,
      allowedContacts: [],
      allowedApps: ['slack', 'teams', 'email'],
      silenceAll: false,
      showTimerOnLockScreen: true,
      enableBreakReminders: true,
      enableStretchReminders: true,
      stretchReminderInterval: 60,
    },
    triggers: [],
  },
  {
    name: 'Exercise',
    type: 'exercise',
    icon: '💪',
    color: '#EF4444',
    isDefault: true,
    isActive: false,
    usageCount: 0,
    sessionConfig: {
      defaultDuration: 45,
      breakDuration: 2,
      sessionsBeforeLongBreak: 1,
      longBreakDuration: 5,
      autoStartBreaks: false,
      autoStartNextSession: false,
      mode: 'focus',
    },
    environmentConfig: {
      soundscapeId: 'workout_beats',
      soundscapeVolume: 0.7,
      enableBinauralBeats: false,
      enableHaptics: true,
      enableDND: true,
      blockApps: true,
    },
    notificationConfig: {
      allowUrgentOnly: true,
      allowedContacts: [],
      allowedApps: [],
      silenceAll: true,
      showTimerOnLockScreen: true,
      enableBreakReminders: false,
      enableStretchReminders: false,
      stretchReminderInterval: 0,
    },
    triggers: [],
  },
  {
    name: 'Meditation',
    type: 'meditation',
    icon: '🧘',
    color: '#6366F1',
    isDefault: true,
    isActive: false,
    usageCount: 0,
    sessionConfig: {
      defaultDuration: 15,
      breakDuration: 0,
      sessionsBeforeLongBreak: 1,
      longBreakDuration: 0,
      autoStartBreaks: false,
      autoStartNextSession: false,
      mode: 'focus',
    },
    environmentConfig: {
      soundscapeId: 'nature_sounds',
      soundscapeVolume: 0.4,
      enableBinauralBeats: true,
      binauralFrequency: 7, // Theta for meditation
      enableHaptics: false,
      screenBrightness: 0.3,
      enableDND: true,
      blockApps: true,
    },
    notificationConfig: {
      allowUrgentOnly: false,
      allowedContacts: [],
      allowedApps: [],
      silenceAll: true,
      showTimerOnLockScreen: false,
      enableBreakReminders: false,
      enableStretchReminders: false,
      stretchReminderInterval: 0,
    },
    triggers: [],
  },
  {
    name: 'ADHD Focus',
    type: 'custom',
    icon: '⚡',
    color: '#F59E0B',
    isDefault: true,
    isActive: false,
    usageCount: 0,
    sessionConfig: {
      defaultDuration: 15,
      breakDuration: 5,
      sessionsBeforeLongBreak: 3,
      longBreakDuration: 15,
      autoStartBreaks: true,
      autoStartNextSession: true,
      mode: 'pomodoro',
    },
    environmentConfig: {
      soundscapeId: 'lo_fi_beats',
      soundscapeVolume: 0.5,
      enableBinauralBeats: true,
      binauralFrequency: 18, // Beta for sustained attention
      enableHaptics: true,
      enableDND: true,
      blockApps: true,
    },
    notificationConfig: {
      allowUrgentOnly: true,
      allowedContacts: [],
      allowedApps: [],
      silenceAll: false,
      showTimerOnLockScreen: true,
      enableBreakReminders: true,
      enableStretchReminders: true,
      stretchReminderInterval: 15,
    },
    triggers: [],
  },
];

export class FocusModeProfilesService {
  private static PROFILES_KEY = 'focusModeProfiles';
  private static ACTIVE_KEY = 'activeProfile';
  private static HISTORY_KEY = 'profileHistory';

  /**
   * Get all profiles
   */
  static async getProfiles(): Promise<FocusModeProfile[]> {
    try {
      const data = await AsyncStorage.getItem(this.PROFILES_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    // Initialize with defaults
    const profiles = await this.initializeDefaults();
    return profiles;
  }

  /**
   * Get profile by ID
   */
  static async getProfile(profileId: string): Promise<FocusModeProfile | null> {
    const profiles = await this.getProfiles();
    return profiles.find(p => p.id === profileId) || null;
  }

  /**
   * Get active profile
   */
  static async getActiveProfile(): Promise<ActiveProfileContext | null> {
    try {
      const data = await AsyncStorage.getItem(this.ACTIVE_KEY);
      if (!data) return null;

      const context: ActiveProfileContext = JSON.parse(data);

      // Check if expired
      if (context.expiresAt && Date.now() > context.expiresAt) {
        await this.deactivateProfile();
        return null;
      }

      return context;
    } catch {
      return null;
    }
  }

  /**
   * Activate a profile
   */
  static async activateProfile(
    profileId: string,
    trigger: TriggerType = 'manual',
    duration?: number // minutes, optional auto-deactivate
  ): Promise<ActiveProfileContext | null> {
    const profile = await this.getProfile(profileId);
    if (!profile) return null;

    // Deactivate current if any
    await this.deactivateProfile();

    const context: ActiveProfileContext = {
      profile,
      activatedBy: trigger,
      activatedAt: Date.now(),
      expiresAt: duration ? Date.now() + duration * 60 * 1000 : undefined,
    };

    // Update profile usage
    profile.isActive = true;
    profile.lastUsed = Date.now();
    profile.usageCount += 1;
    await this.updateProfile(profileId, profile);

    // Save active context
    await AsyncStorage.setItem(this.ACTIVE_KEY, JSON.stringify(context));

    // Apply environment settings
    await this.applyEnvironmentSettings(profile);

    // Log to history
    await this.logProfileActivation(context);

    console.log(`[FocusProfiles] Activated: ${profile.name} via ${trigger}`);

    return context;
  }

  /**
   * Deactivate current profile
   */
  static async deactivateProfile(): Promise<void> {
    const current = await this.getActiveProfile();
    if (!current) return;

    // Update profile
    const profile = await this.getProfile(current.profile.id);
    if (profile) {
      profile.isActive = false;
      await this.updateProfile(profile.id, profile);
    }

    // Clear active context
    await AsyncStorage.removeItem(this.ACTIVE_KEY);

    // Restore default settings
    await this.restoreDefaultSettings();

    console.log(`[FocusProfiles] Deactivated: ${current.profile.name}`);
  }

  /**
   * Create custom profile
   */
  static async createProfile(
    config: Partial<Omit<FocusModeProfile, 'id' | 'createdAt' | 'stats'>>
  ): Promise<FocusModeProfile> {
    const profiles = await this.getProfiles();

    const profile: FocusModeProfile = {
      id: `profile_${Date.now()}`,
      name: config.name || 'Custom Profile',
      type: config.type || 'custom',
      icon: config.icon || '⚡',
      color: config.color || '#6B7280',
      isDefault: false,
      isActive: false,
      createdAt: Date.now(),
      usageCount: 0,
      sessionConfig: config.sessionConfig || {
        defaultDuration: 25,
        breakDuration: 5,
        sessionsBeforeLongBreak: 4,
        longBreakDuration: 15,
        autoStartBreaks: true,
        autoStartNextSession: false,
        mode: 'pomodoro',
      },
      environmentConfig: config.environmentConfig || {
        soundscapeVolume: 0.5,
        enableBinauralBeats: false,
        enableHaptics: true,
        enableDND: true,
        blockApps: false,
      },
      notificationConfig: config.notificationConfig || {
        allowUrgentOnly: false,
        allowedContacts: [],
        allowedApps: [],
        silenceAll: false,
        showTimerOnLockScreen: true,
        enableBreakReminders: true,
        enableStretchReminders: false,
        stretchReminderInterval: 60,
      },
      triggers: config.triggers || [],
      stats: {
        totalSessions: 0,
        totalMinutes: 0,
        averageSessionLength: 0,
        completionRate: 0,
        averageFocusScore: 0,
        bestTimeOfDay: '',
        bestDayOfWeek: 0,
      },
    };

    profiles.push(profile);
    await AsyncStorage.setItem(this.PROFILES_KEY, JSON.stringify(profiles));

    return profile;
  }

  /**
   * Update profile
   */
  static async updateProfile(
    profileId: string,
    updates: Partial<FocusModeProfile>
  ): Promise<FocusModeProfile | null> {
    const profiles = await this.getProfiles();
    const index = profiles.findIndex(p => p.id === profileId);

    if (index === -1) return null;

    profiles[index] = { ...profiles[index], ...updates };
    await AsyncStorage.setItem(this.PROFILES_KEY, JSON.stringify(profiles));

    return profiles[index];
  }

  /**
   * Delete profile
   */
  static async deleteProfile(profileId: string): Promise<boolean> {
    const profiles = await this.getProfiles();
    const profile = profiles.find(p => p.id === profileId);

    if (!profile || profile.isDefault) return false;

    const filtered = profiles.filter(p => p.id !== profileId);
    await AsyncStorage.setItem(this.PROFILES_KEY, JSON.stringify(filtered));

    return true;
  }

  /**
   * Add trigger to profile
   */
  static async addTrigger(
    profileId: string,
    trigger: Omit<ProfileTrigger, 'id'>
  ): Promise<ProfileTrigger | null> {
    const profile = await this.getProfile(profileId);
    if (!profile) return null;

    const newTrigger: ProfileTrigger = {
      ...trigger,
      id: `trigger_${Date.now()}`,
    };

    profile.triggers.push(newTrigger);
    await this.updateProfile(profileId, { triggers: profile.triggers });

    // Register trigger with appropriate service
    await this.registerTrigger(profileId, newTrigger);

    return newTrigger;
  }

  /**
   * Remove trigger from profile
   */
  static async removeTrigger(
    profileId: string,
    triggerId: string
  ): Promise<boolean> {
    const profile = await this.getProfile(profileId);
    if (!profile) return false;

    profile.triggers = profile.triggers.filter(t => t.id !== triggerId);
    await this.updateProfile(profileId, { triggers: profile.triggers });

    return true;
  }

  /**
   * Check triggers and auto-activate if matched
   */
  static async checkTriggers(context: {
    currentTime: Date;
    locationId?: string;
    calendarEvents?: { title: string; calendarId: string }[];
    openedAppId?: string;
  }): Promise<FocusModeProfile | null> {
    const profiles = await this.getProfiles();
    const current = await this.getActiveProfile();

    let bestMatch: { profile: FocusModeProfile; trigger: ProfileTrigger; priority: number } | null = null;

    for (const profile of profiles) {
      for (const trigger of profile.triggers) {
        if (!trigger.isEnabled) continue;

        const matches = this.doesTriggerMatch(trigger, context);
        if (matches) {
          if (!bestMatch || trigger.priority > bestMatch.priority) {
            bestMatch = { profile, trigger, priority: trigger.priority };
          }
        }
      }
    }

    if (bestMatch && (!current || bestMatch.priority > 0)) {
      await this.activateProfile(bestMatch.profile.id, bestMatch.trigger.type);
      return bestMatch.profile;
    }

    return null;
  }

  /**
   * Get profile suggestions
   */
  static async getSuggestions(): Promise<ProfileSuggestion[]> {
    const profiles = await this.getProfiles();
    const suggestions: ProfileSuggestion[] = [];

    // Check for profiles that could use auto-switching
    for (const profile of profiles) {
      if (profile.triggers.length === 0 && profile.usageCount >= 5) {
        suggestions.push({
          type: 'auto_switch',
          title: `Auto-activate ${profile.name}`,
          description: `You use this profile often. Set up automatic activation based on time or location.`,
          profileId: profile.id,
          confidence: 0.8,
        });
      }

      // Check for optimization opportunities
      if (profile.stats.completionRate < 70 && profile.stats.totalSessions >= 10) {
        suggestions.push({
          type: 'optimize',
          title: `Optimize ${profile.name}`,
          description: `Completion rate is ${Math.round(profile.stats.completionRate)}%. Try shorter sessions.`,
          profileId: profile.id,
          suggestedConfig: {
            sessionConfig: {
              ...profile.sessionConfig,
              defaultDuration: Math.max(15, profile.sessionConfig.defaultDuration - 10),
            },
          },
          confidence: 0.7,
        });
      }
    }

    // Suggest new profile based on usage patterns
    const workProfile = profiles.find(p => p.type === 'work');
    const studyProfile = profiles.find(p => p.type === 'study');

    if (workProfile && studyProfile) {
      const combinedUsage = workProfile.usageCount + studyProfile.usageCount;
      if (combinedUsage > 20) {
        suggestions.push({
          type: 'schedule',
          title: 'Schedule Your Focus',
          description: 'Set up a weekly focus schedule based on your patterns.',
          confidence: 0.85,
        });
      }
    }

    return suggestions.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Update profile stats after session
   */
  static async updateProfileStats(
    profileId: string,
    sessionData: {
      duration: number;
      completed: boolean;
      focusScore: number;
      timeOfDay: string;
      dayOfWeek: number;
    }
  ): Promise<void> {
    const profile = await this.getProfile(profileId);
    if (!profile) return;

    const stats = profile.stats;
    stats.totalSessions += 1;
    stats.totalMinutes += sessionData.duration;
    stats.averageSessionLength = stats.totalMinutes / stats.totalSessions;
    stats.completionRate =
      ((stats.completionRate * (stats.totalSessions - 1)) +
        (sessionData.completed ? 100 : 0)) /
      stats.totalSessions;
    stats.averageFocusScore =
      ((stats.averageFocusScore * (stats.totalSessions - 1)) +
        sessionData.focusScore) /
      stats.totalSessions;

    // Track best time (simplified)
    if (sessionData.focusScore > stats.averageFocusScore) {
      stats.bestTimeOfDay = sessionData.timeOfDay;
      stats.bestDayOfWeek = sessionData.dayOfWeek;
    }

    await this.updateProfile(profileId, { stats });
  }

  /**
   * Get profile for quick selection
   */
  static async getQuickProfiles(): Promise<FocusModeProfile[]> {
    const profiles = await this.getProfiles();

    // Return top 4 most used profiles
    return profiles
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, 4);
  }

  /**
   * Duplicate profile
   */
  static async duplicateProfile(profileId: string): Promise<FocusModeProfile | null> {
    const profile = await this.getProfile(profileId);
    if (!profile) return null;

    const newProfile = await this.createProfile({
      ...profile,
      name: `${profile.name} (Copy)`,
      isDefault: false,
      triggers: [],
    });

    return newProfile;
  }

  // Private helpers

  private static async initializeDefaults(): Promise<FocusModeProfile[]> {
    const profiles: FocusModeProfile[] = DEFAULT_PROFILES.map((p, index) => ({
      ...p,
      id: `profile_default_${index}`,
      createdAt: Date.now(),
      stats: {
        totalSessions: 0,
        totalMinutes: 0,
        averageSessionLength: 0,
        completionRate: 0,
        averageFocusScore: 0,
        bestTimeOfDay: '',
        bestDayOfWeek: 0,
      },
    }));

    await AsyncStorage.setItem(this.PROFILES_KEY, JSON.stringify(profiles));
    return profiles;
  }

  private static doesTriggerMatch(
    trigger: ProfileTrigger,
    context: {
      currentTime: Date;
      locationId?: string;
      calendarEvents?: { title: string; calendarId: string }[];
      openedAppId?: string;
    }
  ): boolean {
    switch (trigger.type) {
      case 'time_schedule':
        if (!trigger.config.schedule) return false;
        const { days, startTime, endTime } = trigger.config.schedule;
        const currentDay = context.currentTime.getDay();
        if (!days.includes(currentDay)) return false;

        const currentMinutes =
          context.currentTime.getHours() * 60 + context.currentTime.getMinutes();
        const [startHour, startMin] = startTime.split(':').map(Number);
        const [endHour, endMin] = endTime.split(':').map(Number);
        const startMinutes = startHour * 60 + startMin;
        const endMinutes = endHour * 60 + endMin;

        return currentMinutes >= startMinutes && currentMinutes <= endMinutes;

      case 'location':
        return trigger.config.locationId === context.locationId;

      case 'calendar_event':
        if (!context.calendarEvents || !trigger.config.calendarKeywords) return false;
        return context.calendarEvents.some(event =>
          trigger.config.calendarKeywords!.some(keyword =>
            event.title.toLowerCase().includes(keyword.toLowerCase())
          )
        );

      case 'app_opened':
        return trigger.config.appIds?.includes(context.openedAppId || '') || false;

      default:
        return false;
    }
  }

  private static async applyEnvironmentSettings(
    profile: FocusModeProfile
  ): Promise<void> {
    const { environmentConfig } = profile;

    // In production, these would call native modules
    console.log(`[FocusProfiles] Applying environment for ${profile.name}:`);

    if (environmentConfig.enableDND) {
      console.log('  - Enabling Do Not Disturb');
      // await DNDService.enable();
    }

    if (environmentConfig.soundscapeId) {
      console.log(`  - Playing soundscape: ${environmentConfig.soundscapeId}`);
      // await SoundscapeService.play(environmentConfig.soundscapeId);
    }

    if (environmentConfig.blockApps) {
      console.log('  - Blocking distracting apps');
      // await AppBlockingService.activate(environmentConfig.blockedAppIds);
    }

    if (environmentConfig.screenBrightness !== undefined) {
      console.log(`  - Setting brightness: ${environmentConfig.screenBrightness}`);
      // await Brightness.setBrightnessAsync(environmentConfig.screenBrightness);
    }
  }

  private static async restoreDefaultSettings(): Promise<void> {
    console.log('[FocusProfiles] Restoring default settings');
    // Restore DND, brightness, stop sounds, unblock apps
  }

  private static async registerTrigger(
    profileId: string,
    trigger: ProfileTrigger
  ): Promise<void> {
    console.log(`[FocusProfiles] Registering trigger: ${trigger.type} for ${profileId}`);
    // Register with location service, calendar service, etc.
  }

  private static async logProfileActivation(
    context: ActiveProfileContext
  ): Promise<void> {
    try {
      const data = await AsyncStorage.getItem(this.HISTORY_KEY);
      const history: ActiveProfileContext[] = data ? JSON.parse(data) : [];

      history.push(context);

      // Keep last 100 activations
      const trimmed = history.slice(-100);
      await AsyncStorage.setItem(this.HISTORY_KEY, JSON.stringify(trimmed));
    } catch (error) {
      console.error('[FocusProfiles] Failed to log activation:', error);
    }
  }
}
