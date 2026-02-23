/**
 * App Blocking Service - Block distracting apps during focus sessions
 *
 * Features:
 * - Block specific apps during sessions
 * - Whitelist/blacklist management
 * - Commitment mode (strict blocking)
 * - Screen Time API integration (iOS)
 * - Usage Access integration (Android)
 * - Break app access
 *
 * Requires:
 * - iOS: Screen Time API (FamilyControls, ManagedSettings)
 * - Android: UsageStatsManager, DevicePolicyManager
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type BlockingMode = 'off' | 'standard' | 'strict' | 'commitment';

export interface BlockedApp {
  id: string;
  name: string;
  bundleId: string; // iOS bundle ID or Android package name
  icon?: string;
  category: AppCategory;
  isBlocked: boolean;
  allowDuringBreaks: boolean;
}

export type AppCategory =
  | 'social'
  | 'entertainment'
  | 'games'
  | 'shopping'
  | 'news'
  | 'productivity'
  | 'communication'
  | 'other';

export interface BlockingProfile {
  id: string;
  name: string;
  icon: string;
  color: string;
  blockedApps: string[]; // App bundle IDs
  blockedCategories: AppCategory[];
  blockedWebsites: string[];
  mode: BlockingMode;
  allowEmergencyBypass: boolean;
  bypassCooldown: number; // seconds before bypass allowed
  isDefault: boolean;
}

export interface BlockingSession {
  profileId: string;
  startTime: number;
  endTime?: number;
  mode: BlockingMode;
  bypassAttempts: number;
  appsBlocked: number;
  websitesBlocked: number;
}

export interface BlockingStats {
  totalBlockedAttempts: number;
  appBreakdowns: { [bundleId: string]: number };
  websiteBreakdowns: { [domain: string]: number };
  timeSaved: number; // estimated minutes
  streakDays: number;
  lastBypassDate?: number;
}

// Common distracting apps (pre-configured)
export const COMMON_DISTRACTING_APPS: BlockedApp[] = [
  // Social Media
  { id: 'instagram', name: 'Instagram', bundleId: 'com.burbn.instagram', category: 'social', isBlocked: true, allowDuringBreaks: false },
  { id: 'tiktok', name: 'TikTok', bundleId: 'com.zhiliaoapp.musically', category: 'social', isBlocked: true, allowDuringBreaks: false },
  { id: 'facebook', name: 'Facebook', bundleId: 'com.facebook.Facebook', category: 'social', isBlocked: true, allowDuringBreaks: false },
  { id: 'twitter', name: 'X (Twitter)', bundleId: 'com.atebits.Tweetie2', category: 'social', isBlocked: true, allowDuringBreaks: false },
  { id: 'snapchat', name: 'Snapchat', bundleId: 'com.toyopagroup.picaboo', category: 'social', isBlocked: true, allowDuringBreaks: false },
  { id: 'reddit', name: 'Reddit', bundleId: 'com.reddit.Reddit', category: 'social', isBlocked: true, allowDuringBreaks: true },
  { id: 'linkedin', name: 'LinkedIn', bundleId: 'com.linkedin.LinkedIn', category: 'social', isBlocked: false, allowDuringBreaks: true },
  { id: 'threads', name: 'Threads', bundleId: 'com.burbn.barcelona', category: 'social', isBlocked: true, allowDuringBreaks: false },

  // Entertainment
  { id: 'youtube', name: 'YouTube', bundleId: 'com.google.ios.youtube', category: 'entertainment', isBlocked: true, allowDuringBreaks: true },
  { id: 'netflix', name: 'Netflix', bundleId: 'com.netflix.Netflix', category: 'entertainment', isBlocked: true, allowDuringBreaks: false },
  { id: 'twitch', name: 'Twitch', bundleId: 'tv.twitch', category: 'entertainment', isBlocked: true, allowDuringBreaks: true },
  { id: 'disney', name: 'Disney+', bundleId: 'com.disney.disneyplus', category: 'entertainment', isBlocked: true, allowDuringBreaks: false },
  { id: 'hulu', name: 'Hulu', bundleId: 'com.hulu.plus', category: 'entertainment', isBlocked: true, allowDuringBreaks: false },
  { id: 'spotify', name: 'Spotify', bundleId: 'com.spotify.client', category: 'entertainment', isBlocked: false, allowDuringBreaks: true },

  // Games
  { id: 'games_category', name: 'All Games', bundleId: 'CATEGORY_GAMES', category: 'games', isBlocked: true, allowDuringBreaks: true },

  // Shopping
  { id: 'amazon', name: 'Amazon', bundleId: 'com.amazon.Amazon', category: 'shopping', isBlocked: true, allowDuringBreaks: true },
  { id: 'ebay', name: 'eBay', bundleId: 'com.ebay.iphone', category: 'shopping', isBlocked: true, allowDuringBreaks: true },

  // News
  { id: 'news', name: 'Apple News', bundleId: 'com.apple.news', category: 'news', isBlocked: false, allowDuringBreaks: true },

  // Communication (usually allowed)
  { id: 'messages', name: 'Messages', bundleId: 'com.apple.MobileSMS', category: 'communication', isBlocked: false, allowDuringBreaks: true },
  { id: 'whatsapp', name: 'WhatsApp', bundleId: 'net.whatsapp.WhatsApp', category: 'communication', isBlocked: false, allowDuringBreaks: true },
  { id: 'slack', name: 'Slack', bundleId: 'com.tinyspeck.chatlyio', category: 'communication', isBlocked: false, allowDuringBreaks: true },
];

// Common distracting websites
export const COMMON_DISTRACTING_WEBSITES: string[] = [
  'facebook.com',
  'instagram.com',
  'twitter.com',
  'x.com',
  'tiktok.com',
  'reddit.com',
  'youtube.com',
  'netflix.com',
  'twitch.tv',
  'amazon.com',
  'ebay.com',
  'buzzfeed.com',
  'tumblr.com',
  'pinterest.com',
  '9gag.com',
];

// Default blocking profiles
export const DEFAULT_PROFILES: BlockingProfile[] = [
  {
    id: 'deep_work',
    name: 'Deep Work',
    icon: '🎯',
    color: '#0D7C66',
    blockedApps: ['instagram', 'tiktok', 'facebook', 'twitter', 'snapchat', 'youtube', 'netflix', 'games_category'],
    blockedCategories: ['social', 'entertainment', 'games'],
    blockedWebsites: COMMON_DISTRACTING_WEBSITES,
    mode: 'strict',
    allowEmergencyBypass: true,
    bypassCooldown: 300, // 5 minutes
    isDefault: true,
  },
  {
    id: 'light_focus',
    name: 'Light Focus',
    icon: '💡',
    color: '#34C759',
    blockedApps: ['tiktok', 'instagram', 'games_category'],
    blockedCategories: ['games'],
    blockedWebsites: ['tiktok.com', 'instagram.com'],
    mode: 'standard',
    allowEmergencyBypass: true,
    bypassCooldown: 60,
    isDefault: false,
  },
  {
    id: 'study_mode',
    name: 'Study Mode',
    icon: '📚',
    color: '#E8863A',
    blockedApps: ['instagram', 'tiktok', 'facebook', 'twitter', 'youtube', 'netflix', 'snapchat', 'games_category'],
    blockedCategories: ['social', 'entertainment', 'games', 'shopping'],
    blockedWebsites: [...COMMON_DISTRACTING_WEBSITES, 'shopping.google.com'],
    mode: 'strict',
    allowEmergencyBypass: false,
    bypassCooldown: 0,
    isDefault: false,
  },
  {
    id: 'commitment',
    name: 'Commitment Mode',
    icon: '🔒',
    color: '#FF3B30',
    blockedApps: COMMON_DISTRACTING_APPS.filter(a => a.isBlocked).map(a => a.id),
    blockedCategories: ['social', 'entertainment', 'games', 'shopping', 'news'],
    blockedWebsites: COMMON_DISTRACTING_WEBSITES,
    mode: 'commitment',
    allowEmergencyBypass: false,
    bypassCooldown: 0,
    isDefault: false,
  },
];

export class AppBlockingService {
  private static PROFILES_KEY = 'blockingProfiles';
  private static ACTIVE_SESSION_KEY = 'blockingSession';
  private static STATS_KEY = 'blockingStats';
  private static CUSTOM_APPS_KEY = 'customBlockedApps';

  private static isBlocking = false;
  private static currentSession: BlockingSession | null = null;

  /**
   * Initialize the blocking service
   */
  static async initialize(): Promise<void> {
    // Load profiles or create defaults
    const profiles = await this.getProfiles();
    if (profiles.length === 0) {
      await this.saveProfiles(DEFAULT_PROFILES);
    }

    // Check for Screen Time authorization (iOS)
    const authorized = await this.checkAuthorization();
    if (!authorized) {
      console.log('Screen Time authorization required');
    }
  }

  /**
   * Check if app blocking is authorized
   */
  static async checkAuthorization(): Promise<boolean> {
    // iOS: Check FamilyControls authorization
    // AuthorizationCenter.shared.authorizationStatus
    //
    // Android: Check UsageStats permission
    // AppOpsManager.checkOpNoThrow(...)

    // Placeholder - actual check needs native module
    return true;
  }

  /**
   * Request authorization for app blocking
   */
  static async requestAuthorization(): Promise<boolean> {
    // iOS: AuthorizationCenter.shared.requestAuthorization(for: .individual)
    // Android: Open UsageStats settings

    console.log('Requesting app blocking authorization');
    return true; // Placeholder
  }

  /**
   * Start blocking with a profile
   */
  static async startBlocking(profileId: string): Promise<boolean> {
    const profile = await this.getProfile(profileId);
    if (!profile) {
      console.error('Profile not found:', profileId);
      return false;
    }

    const session: BlockingSession = {
      profileId,
      startTime: Date.now(),
      mode: profile.mode,
      bypassAttempts: 0,
      appsBlocked: 0,
      websitesBlocked: 0,
    };

    await AsyncStorage.setItem(this.ACTIVE_SESSION_KEY, JSON.stringify(session));
    this.currentSession = session;
    this.isBlocking = true;

    // Native implementation needed:
    // iOS:
    // let store = ManagedSettingsStore()
    // store.shield.applications = profile.blockedApps
    // store.shield.webDomains = profile.blockedWebsites
    //
    // Android:
    // DevicePolicyManager.setPackagesSuspended(...)

    console.log('Started blocking with profile:', profile.name);
    return true;
  }

  /**
   * Stop blocking
   */
  static async stopBlocking(): Promise<void> {
    if (this.currentSession) {
      this.currentSession.endTime = Date.now();
      await this.updateStats(this.currentSession);
    }

    await AsyncStorage.removeItem(this.ACTIVE_SESSION_KEY);
    this.currentSession = null;
    this.isBlocking = false;

    // Native: Remove shields
    // iOS: store.shield.applications = nil
    // Android: DevicePolicyManager.setPackagesSuspended(false)

    console.log('Stopped blocking');
  }

  /**
   * Attempt to bypass blocking (for emergencies)
   */
  static async attemptBypass(reason?: string): Promise<{ allowed: boolean; waitTime?: number }> {
    if (!this.currentSession) {
      return { allowed: true };
    }

    const profile = await this.getProfile(this.currentSession.profileId);
    if (!profile) {
      return { allowed: true };
    }

    // Commitment mode - no bypass allowed
    if (profile.mode === 'commitment') {
      this.currentSession.bypassAttempts++;
      await AsyncStorage.setItem(this.ACTIVE_SESSION_KEY, JSON.stringify(this.currentSession));
      return { allowed: false };
    }

    // Check emergency bypass allowance
    if (!profile.allowEmergencyBypass) {
      return { allowed: false };
    }

    // Check cooldown
    const stats = await this.getStats();
    if (stats.lastBypassDate) {
      const timeSinceBypass = (Date.now() - stats.lastBypassDate) / 1000;
      if (timeSinceBypass < profile.bypassCooldown) {
        return {
          allowed: false,
          waitTime: profile.bypassCooldown - timeSinceBypass,
        };
      }
    }

    // Allow bypass and record it
    this.currentSession.bypassAttempts++;
    stats.lastBypassDate = Date.now();
    await this.saveStats(stats);

    console.log('Bypass allowed. Reason:', reason);
    return { allowed: true };
  }

  /**
   * Record a blocked app attempt
   */
  static async recordBlockedAttempt(bundleId: string): Promise<void> {
    if (!this.currentSession) return;

    this.currentSession.appsBlocked++;
    await AsyncStorage.setItem(this.ACTIVE_SESSION_KEY, JSON.stringify(this.currentSession));

    const stats = await this.getStats();
    stats.totalBlockedAttempts++;
    stats.appBreakdowns[bundleId] = (stats.appBreakdowns[bundleId] || 0) + 1;
    await this.saveStats(stats);
  }

  /**
   * Record a blocked website attempt
   */
  static async recordBlockedWebsite(domain: string): Promise<void> {
    if (!this.currentSession) return;

    this.currentSession.websitesBlocked++;
    await AsyncStorage.setItem(this.ACTIVE_SESSION_KEY, JSON.stringify(this.currentSession));

    const stats = await this.getStats();
    stats.totalBlockedAttempts++;
    stats.websiteBreakdowns[domain] = (stats.websiteBreakdowns[domain] || 0) + 1;
    await this.saveStats(stats);
  }

  /**
   * Get all profiles
   */
  static async getProfiles(): Promise<BlockingProfile[]> {
    try {
      const data = await AsyncStorage.getItem(this.PROFILES_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get a specific profile
   */
  static async getProfile(id: string): Promise<BlockingProfile | null> {
    const profiles = await this.getProfiles();
    return profiles.find(p => p.id === id) || null;
  }

  /**
   * Save profiles
   */
  static async saveProfiles(profiles: BlockingProfile[]): Promise<void> {
    await AsyncStorage.setItem(this.PROFILES_KEY, JSON.stringify(profiles));
  }

  /**
   * Create a custom profile
   */
  static async createProfile(profile: Omit<BlockingProfile, 'id'>): Promise<BlockingProfile> {
    const profiles = await this.getProfiles();
    const newProfile: BlockingProfile = {
      ...profile,
      id: `profile_${Date.now()}`,
    };
    profiles.push(newProfile);
    await this.saveProfiles(profiles);
    return newProfile;
  }

  /**
   * Update a profile
   */
  static async updateProfile(id: string, updates: Partial<BlockingProfile>): Promise<void> {
    const profiles = await this.getProfiles();
    const index = profiles.findIndex(p => p.id === id);
    if (index !== -1) {
      profiles[index] = { ...profiles[index], ...updates };
      await this.saveProfiles(profiles);
    }
  }

  /**
   * Delete a profile
   */
  static async deleteProfile(id: string): Promise<void> {
    const profiles = await this.getProfiles();
    const filtered = profiles.filter(p => p.id !== id && !p.isDefault);
    await this.saveProfiles(filtered.length > 0 ? filtered : DEFAULT_PROFILES);
  }

  /**
   * Get blocking stats
   */
  static async getStats(): Promise<BlockingStats> {
    try {
      const data = await AsyncStorage.getItem(this.STATS_KEY);
      return data ? JSON.parse(data) : {
        totalBlockedAttempts: 0,
        appBreakdowns: {},
        websiteBreakdowns: {},
        timeSaved: 0,
        streakDays: 0,
      };
    } catch {
      return {
        totalBlockedAttempts: 0,
        appBreakdowns: {},
        websiteBreakdowns: {},
        timeSaved: 0,
        streakDays: 0,
      };
    }
  }

  /**
   * Save stats
   */
  private static async saveStats(stats: BlockingStats): Promise<void> {
    await AsyncStorage.setItem(this.STATS_KEY, JSON.stringify(stats));
  }

  /**
   * Update stats after session ends
   */
  private static async updateStats(session: BlockingSession): Promise<void> {
    const stats = await this.getStats();

    // Estimate time saved (average 2 min per blocked attempt)
    const estimatedTimeSaved = session.appsBlocked * 2 + session.websitesBlocked * 1;
    stats.timeSaved += estimatedTimeSaved;

    await this.saveStats(stats);
  }

  /**
   * Get all available apps for blocking
   */
  static async getAvailableApps(): Promise<BlockedApp[]> {
    const customApps = await this.getCustomApps();
    return [...COMMON_DISTRACTING_APPS, ...customApps];
  }

  /**
   * Get custom blocked apps
   */
  static async getCustomApps(): Promise<BlockedApp[]> {
    try {
      const data = await AsyncStorage.getItem(this.CUSTOM_APPS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Add a custom app to block
   */
  static async addCustomApp(app: Omit<BlockedApp, 'id'>): Promise<BlockedApp> {
    const customApps = await this.getCustomApps();
    const newApp: BlockedApp = {
      ...app,
      id: `custom_${Date.now()}`,
    };
    customApps.push(newApp);
    await AsyncStorage.setItem(this.CUSTOM_APPS_KEY, JSON.stringify(customApps));
    return newApp;
  }

  /**
   * Check if blocking is active
   */
  static isBlockingActive(): boolean {
    return this.isBlocking;
  }

  /**
   * Get current blocking session
   */
  static getCurrentSession(): BlockingSession | null {
    return this.currentSession;
  }

  /**
   * Get most blocked apps
   */
  static async getMostBlockedApps(limit: number = 5): Promise<{ app: BlockedApp; count: number }[]> {
    const stats = await this.getStats();
    const apps = await this.getAvailableApps();

    const sorted = Object.entries(stats.appBreakdowns)
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit);

    return sorted.map(([bundleId, count]) => ({
      app: apps.find(a => a.bundleId === bundleId) || {
        id: bundleId,
        name: bundleId,
        bundleId,
        category: 'other' as AppCategory,
        isBlocked: true,
        allowDuringBreaks: false,
      },
      count,
    }));
  }
}
