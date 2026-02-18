/**
 * Apple Watch Service - Standalone watch app support
 *
 * Features:
 * - Full standalone timer on wrist
 * - Haptic break notifications
 * - Watch complications
 * - Heart rate → focus intensity tracking
 * - Quick session start from wrist
 * - WatchConnectivity for phone-watch sync
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type WatchConnectionState = 'notSupported' | 'notPaired' | 'notReachable' | 'connected';

export interface WatchSessionData {
  // Current session
  isActive: boolean;
  sessionType: 'focus' | 'break';
  startTime?: number;
  duration?: number; // seconds
  remainingTime?: number;
  progress?: number; // 0-1

  // Stats for watch display
  todayFocusMinutes: number;
  todaySessionsCompleted: number;
  currentStreak: number;

  // Health data
  currentHeartRate?: number;
  averageHeartRate?: number;
  focusIntensity?: number; // Calculated from HR
}

export interface WatchComplicationData {
  type: ComplicationType;
  title: string;
  shortText?: string;
  longText?: string;
  progress?: number; // 0-1 for circular/ring complications
  tintColor?: string;
  imageSystemName?: string;
}

export type ComplicationType =
  | 'circularSmall'
  | 'modularSmall'
  | 'modularLarge'
  | 'utilitarianSmall'
  | 'utilitarianLarge'
  | 'graphicCorner'
  | 'graphicCircular'
  | 'graphicRectangular'
  | 'graphicExtraLarge';

export interface WatchHapticPattern {
  type: 'start' | 'break' | 'complete' | 'milestone' | 'warning';
  haptics: WatchHaptic[];
}

export interface WatchHaptic {
  type: 'notification' | 'directionUp' | 'directionDown' | 'success' | 'failure' | 'retry' | 'start' | 'stop' | 'click';
  delay?: number; // ms before this haptic
}

// Haptic patterns for different events
export const HAPTIC_PATTERNS: Record<WatchHapticPattern['type'], WatchHaptic[]> = {
  start: [
    { type: 'start', delay: 0 },
    { type: 'directionUp', delay: 200 },
  ],
  break: [
    { type: 'notification', delay: 0 },
    { type: 'directionDown', delay: 300 },
    { type: 'success', delay: 500 },
  ],
  complete: [
    { type: 'success', delay: 0 },
    { type: 'notification', delay: 200 },
    { type: 'success', delay: 400 },
  ],
  milestone: [
    { type: 'success', delay: 0 },
    { type: 'directionUp', delay: 150 },
    { type: 'success', delay: 300 },
    { type: 'directionUp', delay: 450 },
  ],
  warning: [
    { type: 'retry', delay: 0 },
    { type: 'retry', delay: 200 },
  ],
};

// Complication templates
export const COMPLICATION_TEMPLATES: Record<ComplicationType, (data: WatchSessionData) => WatchComplicationData> = {
  circularSmall: (data) => ({
    type: 'circularSmall',
    title: 'Focus',
    progress: data.isActive ? data.progress : data.todayFocusMinutes / 90,
    imageSystemName: data.isActive ? 'timer' : 'target',
    tintColor: data.isActive ? '#007AFF' : '#34C759',
  }),
  modularSmall: (data) => ({
    type: 'modularSmall',
    title: data.isActive ? formatTime(data.remainingTime || 0) : `${data.todayFocusMinutes}m`,
    imageSystemName: data.isActive ? 'timer' : 'flame.fill',
    tintColor: '#007AFF',
  }),
  modularLarge: (data) => ({
    type: 'modularLarge',
    title: data.isActive ? 'Focusing' : 'Flow',
    shortText: data.isActive ? formatTime(data.remainingTime || 0) : `${data.todayFocusMinutes}m today`,
    longText: data.isActive
      ? `${Math.round((data.progress || 0) * 100)}% complete`
      : `${data.currentStreak} day streak`,
    progress: data.isActive ? data.progress : undefined,
    tintColor: '#007AFF',
  }),
  utilitarianSmall: (data) => ({
    type: 'utilitarianSmall',
    title: data.isActive ? formatTime(data.remainingTime || 0) : `${data.todayFocusMinutes}m`,
    imageSystemName: 'target',
  }),
  utilitarianLarge: (data) => ({
    type: 'utilitarianLarge',
    title: 'Flow',
    longText: data.isActive
      ? `Focusing: ${formatTime(data.remainingTime || 0)} left`
      : `Today: ${data.todayFocusMinutes}m • ${data.currentStreak} day streak`,
    imageSystemName: data.isActive ? 'timer' : 'chart.bar.fill',
  }),
  graphicCorner: (data) => ({
    type: 'graphicCorner',
    title: data.isActive ? 'Focus' : 'Flow',
    shortText: data.isActive ? formatTime(data.remainingTime || 0) : `${data.todayFocusMinutes}m`,
    progress: data.isActive ? data.progress : data.todayFocusMinutes / 90,
    tintColor: '#007AFF',
  }),
  graphicCircular: (data) => ({
    type: 'graphicCircular',
    title: data.isActive ? formatTime(data.remainingTime || 0) : `${data.todayFocusMinutes}`,
    shortText: data.isActive ? undefined : 'min',
    progress: data.isActive ? data.progress : data.todayFocusMinutes / 90,
    imageSystemName: data.isActive ? 'timer' : 'target',
    tintColor: '#007AFF',
  }),
  graphicRectangular: (data) => ({
    type: 'graphicRectangular',
    title: data.isActive ? 'Deep Focus' : 'Today\'s Focus',
    shortText: data.isActive ? formatTime(data.remainingTime || 0) : `${data.todayFocusMinutes} minutes`,
    longText: data.isActive
      ? `${data.currentHeartRate ? `${data.currentHeartRate} BPM • ` : ''}${Math.round((data.progress || 0) * 100)}%`
      : `${data.todaySessionsCompleted} sessions • ${data.currentStreak} day streak`,
    progress: data.isActive ? data.progress : undefined,
    tintColor: '#007AFF',
  }),
  graphicExtraLarge: (data) => ({
    type: 'graphicExtraLarge',
    title: data.isActive ? formatTime(data.remainingTime || 0) : `${data.todayFocusMinutes}`,
    shortText: data.isActive ? 'remaining' : 'minutes',
    progress: data.isActive ? data.progress : data.todayFocusMinutes / 90,
    tintColor: '#007AFF',
  }),
};

// Helper function to format time
function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export class AppleWatchService {
  private static WATCH_DATA_KEY = 'watchSessionData';
  private static CONNECTION_STATE_KEY = 'watchConnectionState';

  private static connectionState: WatchConnectionState = 'notSupported';
  private static lastSyncTime: number = 0;

  /**
   * Check if Apple Watch is supported and connected
   */
  static async checkConnection(): Promise<WatchConnectionState> {
    // Native implementation required:
    // WCSession.default.isPaired
    // WCSession.default.isReachable
    // WCSession.default.isWatchAppInstalled

    // Placeholder - actual implementation needs native bridge
    const state = await AsyncStorage.getItem(this.CONNECTION_STATE_KEY);
    this.connectionState = (state as WatchConnectionState) || 'notSupported';
    return this.connectionState;
  }

  /**
   * Initialize Watch Connectivity session
   */
  static async initialize(): Promise<boolean> {
    // Native implementation:
    // if WCSession.isSupported() {
    //   let session = WCSession.default
    //   session.delegate = self
    //   session.activate()
    //   return true
    // }

    console.log('Initializing Apple Watch connectivity');
    return true; // Placeholder
  }

  /**
   * Send session data to watch
   */
  static async syncSessionData(data: WatchSessionData): Promise<boolean> {
    try {
      await AsyncStorage.setItem(this.WATCH_DATA_KEY, JSON.stringify(data));

      // Native implementation:
      // try WCSession.default.updateApplicationContext(data.toDictionary())
      // or for immediate transfer:
      // WCSession.default.sendMessage(data.toDictionary(), replyHandler: nil)

      console.log('Synced session data to watch:', data);
      this.lastSyncTime = Date.now();
      return true;
    } catch (error) {
      console.error('Failed to sync to watch:', error);
      return false;
    }
  }

  /**
   * Start a focus session from watch
   */
  static async startSessionFromWatch(duration: number): Promise<WatchSessionData> {
    const data: WatchSessionData = {
      isActive: true,
      sessionType: 'focus',
      startTime: Date.now(),
      duration: duration * 60,
      remainingTime: duration * 60,
      progress: 0,
      todayFocusMinutes: await this.getTodayMinutes(),
      todaySessionsCompleted: await this.getTodaySessionCount(),
      currentStreak: await this.getCurrentStreak(),
    };

    await this.syncSessionData(data);
    await this.triggerHaptic('start');

    return data;
  }

  /**
   * Update session progress
   */
  static async updateProgress(elapsedSeconds: number): Promise<void> {
    const dataStr = await AsyncStorage.getItem(this.WATCH_DATA_KEY);
    if (!dataStr) return;

    const data: WatchSessionData = JSON.parse(dataStr);
    if (!data.isActive || !data.duration) return;

    data.remainingTime = Math.max(0, data.duration - elapsedSeconds);
    data.progress = elapsedSeconds / data.duration;

    await this.syncSessionData(data);

    // Haptic at milestones
    if (data.progress >= 0.5 && data.progress < 0.51) {
      await this.triggerHaptic('milestone');
    }
    if (data.progress >= 0.75 && data.progress < 0.76) {
      await this.triggerHaptic('milestone');
    }
  }

  /**
   * End the current session
   */
  static async endSession(completed: boolean): Promise<void> {
    const dataStr = await AsyncStorage.getItem(this.WATCH_DATA_KEY);
    if (!dataStr) return;

    const data: WatchSessionData = JSON.parse(dataStr);

    if (completed) {
      data.todaySessionsCompleted++;
      data.todayFocusMinutes += Math.floor((data.duration || 0) / 60);
      await this.triggerHaptic('complete');
    }

    data.isActive = false;
    data.startTime = undefined;
    data.duration = undefined;
    data.remainingTime = undefined;
    data.progress = undefined;

    await this.syncSessionData(data);
  }

  /**
   * Start a break
   */
  static async startBreak(duration: number): Promise<void> {
    const data = await this.getSessionData();

    data.isActive = true;
    data.sessionType = 'break';
    data.startTime = Date.now();
    data.duration = duration * 60;
    data.remainingTime = duration * 60;
    data.progress = 0;

    await this.syncSessionData(data);
    await this.triggerHaptic('break');
  }

  /**
   * Get current session data
   */
  static async getSessionData(): Promise<WatchSessionData> {
    try {
      const dataStr = await AsyncStorage.getItem(this.WATCH_DATA_KEY);
      if (dataStr) {
        return JSON.parse(dataStr);
      }
    } catch {}

    return {
      isActive: false,
      sessionType: 'focus',
      todayFocusMinutes: await this.getTodayMinutes(),
      todaySessionsCompleted: await this.getTodaySessionCount(),
      currentStreak: await this.getCurrentStreak(),
    };
  }

  /**
   * Update heart rate data
   */
  static async updateHeartRate(bpm: number): Promise<void> {
    const data = await this.getSessionData();
    data.currentHeartRate = bpm;

    // Calculate focus intensity based on heart rate
    // Lower HR during focus = better focus (generally)
    // Normal resting: 60-100, focused state: typically 65-85
    if (bpm < 65) {
      data.focusIntensity = 100; // Very focused/meditative
    } else if (bpm < 75) {
      data.focusIntensity = 85; // Good focus
    } else if (bpm < 85) {
      data.focusIntensity = 70; // Moderate focus
    } else if (bpm < 100) {
      data.focusIntensity = 50; // Some stress/distraction
    } else {
      data.focusIntensity = 30; // High stress
    }

    await this.syncSessionData(data);
  }

  /**
   * Trigger haptic feedback on watch
   */
  static async triggerHaptic(type: WatchHapticPattern['type']): Promise<void> {
    const pattern = HAPTIC_PATTERNS[type];

    // Native implementation:
    // for haptic in pattern {
    //   DispatchQueue.main.asyncAfter(deadline: .now() + haptic.delay / 1000) {
    //     WKInterfaceDevice.current().play(haptic.type)
    //   }
    // }

    console.log('Triggering watch haptic:', type, pattern);
  }

  /**
   * Update complications
   */
  static async updateComplications(): Promise<void> {
    const data = await this.getSessionData();

    // Generate complication data for all types
    const complications: WatchComplicationData[] = Object.entries(COMPLICATION_TEMPLATES).map(
      ([type, generator]) => generator(data)
    );

    // Native implementation:
    // let server = CLKComplicationServer.sharedInstance()
    // for complication in server.activeComplications ?? [] {
    //   server.reloadTimeline(for: complication)
    // }

    console.log('Updating watch complications:', complications.length);
  }

  /**
   * Get complication data for specific type
   */
  static async getComplicationData(type: ComplicationType): Promise<WatchComplicationData> {
    const data = await this.getSessionData();
    return COMPLICATION_TEMPLATES[type](data);
  }

  /**
   * Quick actions from watch
   */
  static getQuickActions(): { id: string; title: string; icon: string }[] {
    return [
      { id: 'quick_25', title: '25 min Focus', icon: 'timer' },
      { id: 'quick_45', title: '45 min Focus', icon: 'flame.fill' },
      { id: 'quick_60', title: '60 min Deep Work', icon: 'brain.head.profile' },
      { id: 'break_5', title: '5 min Break', icon: 'cup.and.saucer.fill' },
    ];
  }

  /**
   * Handle quick action from watch
   */
  static async handleQuickAction(actionId: string): Promise<void> {
    switch (actionId) {
      case 'quick_25':
        await this.startSessionFromWatch(25);
        break;
      case 'quick_45':
        await this.startSessionFromWatch(45);
        break;
      case 'quick_60':
        await this.startSessionFromWatch(60);
        break;
      case 'break_5':
        await this.startBreak(5);
        break;
    }
  }

  // Helper methods
  private static async getTodayMinutes(): Promise<number> {
    const stats = await AsyncStorage.getItem('todayStats');
    return stats ? JSON.parse(stats).focusMinutes || 0 : 0;
  }

  private static async getTodaySessionCount(): Promise<number> {
    const stats = await AsyncStorage.getItem('todayStats');
    return stats ? JSON.parse(stats).sessionsCompleted || 0 : 0;
  }

  private static async getCurrentStreak(): Promise<number> {
    const streak = await AsyncStorage.getItem('currentStreak');
    return streak ? parseInt(streak, 10) : 0;
  }

  /**
   * Get connection state
   */
  static getConnectionState(): WatchConnectionState {
    return this.connectionState;
  }

  /**
   * Get last sync time
   */
  static getLastSyncTime(): number {
    return this.lastSyncTime;
  }
}
