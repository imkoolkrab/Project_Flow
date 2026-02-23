/**
 * Calendar Integration Service
 *
 * Features:
 * - Google Calendar / Apple Calendar sync
 * - Auto-block focus time on calendar
 * - Smart gap detection for focus sessions
 * - Meeting prep reminders
 * - Calendar-aware notifications
 * - Focus time scheduling assistant
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type CalendarProvider = 'google' | 'apple' | 'outlook' | 'caldav';

export interface CalendarAccount {
  id: string;
  provider: CalendarProvider;
  email: string;
  displayName: string;
  isConnected: boolean;
  lastSynced?: number;
  accessToken?: string;
  refreshToken?: string;
  calendars: CalendarInfo[];
}

export interface CalendarInfo {
  id: string;
  name: string;
  color: string;
  isPrimary: boolean;
  isEnabled: boolean; // Sync enabled for this calendar
  accessRole: 'owner' | 'writer' | 'reader';
}

export interface CalendarEvent {
  id: string;
  calendarId: string;
  title: string;
  description?: string;
  location?: string;
  startTime: number; // timestamp
  endTime: number;
  isAllDay: boolean;
  isRecurring: boolean;
  recurrenceRule?: string;
  attendees: EventAttendee[];
  meetingUrl?: string;
  status: 'confirmed' | 'tentative' | 'cancelled';
  isFocusBlock: boolean; // Created by Flow app
  focusSessionId?: string;
}

export interface EventAttendee {
  email: string;
  name?: string;
  status: 'accepted' | 'declined' | 'tentative' | 'needsAction';
  isOrganizer: boolean;
}

export interface FocusBlock {
  id: string;
  calendarEventId?: string;
  title: string;
  startTime: number;
  endTime: number;
  duration: number; // minutes
  type: 'scheduled' | 'auto_blocked' | 'recurring';
  sessionConfig?: {
    mode: 'focus' | 'pomodoro' | 'deep';
    soundscapeId?: string;
  };
  recurrence?: {
    frequency: 'daily' | 'weekly';
    days?: number[]; // 0-6 for weekly
    until?: number;
  };
  status: 'pending' | 'active' | 'completed' | 'skipped';
}

export interface CalendarGap {
  startTime: number;
  endTime: number;
  duration: number; // minutes
  beforeEvent?: CalendarEvent;
  afterEvent?: CalendarEvent;
  quality: 'optimal' | 'good' | 'short';
  suggestedDuration: number;
}

export interface CalendarAnalysis {
  totalMeetingHours: number;
  availableHours: number;
  focusBlockedHours: number;
  meetingDensity: number; // 0-1
  busiestDay: string;
  quietestDay: string;
  averageGapDuration: number;
  optimalFocusWindows: CalendarGap[];
}

export interface CalendarSyncSettings {
  syncEnabled: boolean;
  syncInterval: number; // minutes
  autoBlockEnabled: boolean;
  autoBlockCalendarId?: string;
  blockTitle: string;
  blockColor: string;
  showAsBusy: boolean;
  notifyBeforeBlock: boolean;
  notifyMinutesBefore: number;
  respectExistingBlocks: boolean;
  minimumGapMinutes: number;
}

// Default sync settings
const DEFAULT_SYNC_SETTINGS: CalendarSyncSettings = {
  syncEnabled: true,
  syncInterval: 15,
  autoBlockEnabled: false,
  blockTitle: '🎯 Focus Time',
  blockColor: '#E8863A',
  showAsBusy: true,
  notifyBeforeBlock: true,
  notifyMinutesBefore: 5,
  respectExistingBlocks: true,
  minimumGapMinutes: 30,
};

export class CalendarIntegrationService {
  private static ACCOUNTS_KEY = 'calendarAccounts';
  private static EVENTS_KEY = 'calendarEvents';
  private static BLOCKS_KEY = 'focusBlocks';
  private static SETTINGS_KEY = 'calendarSyncSettings';

  /**
   * Get all connected calendar accounts
   */
  static async getAccounts(): Promise<CalendarAccount[]> {
    try {
      const data = await AsyncStorage.getItem(this.ACCOUNTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Connect a calendar account
   */
  static async connectAccount(
    provider: CalendarProvider,
    authResult: {
      email: string;
      displayName: string;
      accessToken: string;
      refreshToken: string;
    }
  ): Promise<CalendarAccount> {
    const accounts = await this.getAccounts();

    // Check if already connected
    const existing = accounts.find(
      a => a.provider === provider && a.email === authResult.email
    );

    if (existing) {
      existing.isConnected = true;
      existing.accessToken = authResult.accessToken;
      existing.refreshToken = authResult.refreshToken;
      existing.lastSynced = Date.now();
      await AsyncStorage.setItem(this.ACCOUNTS_KEY, JSON.stringify(accounts));
      return existing;
    }

    // Fetch calendars from provider
    const calendars = await this.fetchCalendars(provider, authResult.accessToken);

    const account: CalendarAccount = {
      id: `cal_${provider}_${Date.now()}`,
      provider,
      email: authResult.email,
      displayName: authResult.displayName,
      isConnected: true,
      lastSynced: Date.now(),
      accessToken: authResult.accessToken,
      refreshToken: authResult.refreshToken,
      calendars,
    };

    accounts.push(account);
    await AsyncStorage.setItem(this.ACCOUNTS_KEY, JSON.stringify(accounts));

    // Initial sync
    await this.syncCalendar(account.id);

    return account;
  }

  /**
   * Disconnect calendar account
   */
  static async disconnectAccount(accountId: string): Promise<boolean> {
    const accounts = await this.getAccounts();
    const index = accounts.findIndex(a => a.id === accountId);

    if (index === -1) return false;

    accounts[index].isConnected = false;
    accounts[index].accessToken = undefined;
    accounts[index].refreshToken = undefined;

    await AsyncStorage.setItem(this.ACCOUNTS_KEY, JSON.stringify(accounts));
    return true;
  }

  /**
   * Sync calendar events
   */
  static async syncCalendar(
    accountId: string,
    daysAhead: number = 14
  ): Promise<CalendarEvent[]> {
    const accounts = await this.getAccounts();
    const account = accounts.find(a => a.id === accountId);

    if (!account || !account.isConnected) {
      throw new Error('Account not connected');
    }

    // In production, fetch from provider API
    const events = await this.fetchEvents(
      account.provider,
      account.accessToken!,
      account.calendars.filter(c => c.isEnabled).map(c => c.id),
      daysAhead
    );

    // Save events
    await this.saveEvents(accountId, events);

    // Update last synced
    account.lastSynced = Date.now();
    await AsyncStorage.setItem(this.ACCOUNTS_KEY, JSON.stringify(accounts));

    return events;
  }

  /**
   * Get events for date range
   */
  static async getEvents(
    startDate: Date,
    endDate: Date
  ): Promise<CalendarEvent[]> {
    try {
      const data = await AsyncStorage.getItem(this.EVENTS_KEY);
      const allEvents: Record<string, CalendarEvent[]> = data ? JSON.parse(data) : {};

      const events: CalendarEvent[] = [];
      for (const accountEvents of Object.values(allEvents)) {
        events.push(...accountEvents);
      }

      return events.filter(
        e =>
          e.startTime >= startDate.getTime() &&
          e.startTime <= endDate.getTime() &&
          e.status !== 'cancelled'
      ).sort((a, b) => a.startTime - b.startTime);
    } catch {
      return [];
    }
  }

  /**
   * Get today's events
   */
  static async getTodayEvents(): Promise<CalendarEvent[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.getEvents(today, tomorrow);
  }

  /**
   * Find gaps in calendar for focus sessions
   */
  static async findFocusGaps(
    date: Date,
    minimumMinutes: number = 30
  ): Promise<CalendarGap[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(8, 0, 0, 0); // Working hours start

    const endOfDay = new Date(date);
    endOfDay.setHours(18, 0, 0, 0); // Working hours end

    const events = await this.getEvents(startOfDay, endOfDay);
    const gaps: CalendarGap[] = [];

    // Add gap before first event
    if (events.length === 0) {
      gaps.push({
        startTime: startOfDay.getTime(),
        endTime: endOfDay.getTime(),
        duration: (endOfDay.getTime() - startOfDay.getTime()) / 60000,
        quality: 'optimal',
        suggestedDuration: 90,
      });
      return gaps;
    }

    // Gap before first event
    if (events[0].startTime > startOfDay.getTime()) {
      const duration = (events[0].startTime - startOfDay.getTime()) / 60000;
      if (duration >= minimumMinutes) {
        gaps.push({
          startTime: startOfDay.getTime(),
          endTime: events[0].startTime,
          duration,
          afterEvent: events[0],
          quality: this.getGapQuality(duration),
          suggestedDuration: this.getSuggestedDuration(duration),
        });
      }
    }

    // Gaps between events
    for (let i = 0; i < events.length - 1; i++) {
      const currentEnd = events[i].endTime;
      const nextStart = events[i + 1].startTime;
      const duration = (nextStart - currentEnd) / 60000;

      if (duration >= minimumMinutes) {
        gaps.push({
          startTime: currentEnd,
          endTime: nextStart,
          duration,
          beforeEvent: events[i],
          afterEvent: events[i + 1],
          quality: this.getGapQuality(duration),
          suggestedDuration: this.getSuggestedDuration(duration),
        });
      }
    }

    // Gap after last event
    const lastEvent = events[events.length - 1];
    if (lastEvent.endTime < endOfDay.getTime()) {
      const duration = (endOfDay.getTime() - lastEvent.endTime) / 60000;
      if (duration >= minimumMinutes) {
        gaps.push({
          startTime: lastEvent.endTime,
          endTime: endOfDay.getTime(),
          duration,
          beforeEvent: lastEvent,
          quality: this.getGapQuality(duration),
          suggestedDuration: this.getSuggestedDuration(duration),
        });
      }
    }

    return gaps.sort((a, b) => {
      // Sort by quality first, then by duration
      const qualityOrder = { optimal: 0, good: 1, short: 2 };
      if (qualityOrder[a.quality] !== qualityOrder[b.quality]) {
        return qualityOrder[a.quality] - qualityOrder[b.quality];
      }
      return b.duration - a.duration;
    });
  }

  /**
   * Create focus block on calendar
   */
  static async createFocusBlock(
    calendarId: string,
    startTime: Date,
    duration: number, // minutes
    options?: {
      title?: string;
      description?: string;
      mode?: 'focus' | 'pomodoro' | 'deep';
      recurrence?: FocusBlock['recurrence'];
    }
  ): Promise<FocusBlock> {
    const settings = await this.getSettings();
    const endTime = new Date(startTime.getTime() + duration * 60000);

    const focusBlock: FocusBlock = {
      id: `fb_${Date.now()}`,
      title: options?.title || settings.blockTitle,
      startTime: startTime.getTime(),
      endTime: endTime.getTime(),
      duration,
      type: options?.recurrence ? 'recurring' : 'scheduled',
      sessionConfig: options?.mode ? { mode: options.mode } : undefined,
      recurrence: options?.recurrence,
      status: 'pending',
    };

    // Create calendar event
    const calendarEvent = await this.createCalendarEvent(calendarId, {
      title: focusBlock.title,
      description: options?.description || 'Focus session scheduled by Flow',
      startTime: startTime.getTime(),
      endTime: endTime.getTime(),
      showAsBusy: settings.showAsBusy,
      color: settings.blockColor,
    });

    focusBlock.calendarEventId = calendarEvent.id;

    // Save focus block
    const blocks = await this.getFocusBlocks();
    blocks.push(focusBlock);
    await AsyncStorage.setItem(this.BLOCKS_KEY, JSON.stringify(blocks));

    // Schedule notification
    if (settings.notifyBeforeBlock) {
      await this.scheduleBlockReminder(focusBlock, settings.notifyMinutesBefore);
    }

    return focusBlock;
  }

  /**
   * Get scheduled focus blocks
   */
  static async getFocusBlocks(
    startDate?: Date,
    endDate?: Date
  ): Promise<FocusBlock[]> {
    try {
      const data = await AsyncStorage.getItem(this.BLOCKS_KEY);
      let blocks: FocusBlock[] = data ? JSON.parse(data) : [];

      if (startDate && endDate) {
        blocks = blocks.filter(
          b =>
            b.startTime >= startDate.getTime() &&
            b.startTime <= endDate.getTime()
        );
      }

      return blocks.sort((a, b) => a.startTime - b.startTime);
    } catch {
      return [];
    }
  }

  /**
   * Cancel focus block
   */
  static async cancelFocusBlock(blockId: string): Promise<boolean> {
    const blocks = await this.getFocusBlocks();
    const block = blocks.find(b => b.id === blockId);

    if (!block) return false;

    // Remove from calendar
    if (block.calendarEventId) {
      await this.deleteCalendarEvent(block.calendarEventId);
    }

    // Update status
    block.status = 'skipped';
    await AsyncStorage.setItem(this.BLOCKS_KEY, JSON.stringify(blocks));

    return true;
  }

  /**
   * Analyze calendar for focus optimization
   */
  static async analyzeCalendar(days: number = 7): Promise<CalendarAnalysis> {
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);

    const events = await this.getEvents(startDate, endDate);
    const blocks = await this.getFocusBlocks(startDate, endDate);

    // Calculate metrics
    let totalMeetingMinutes = 0;
    const dayMeetingMinutes: Record<string, number> = {};

    for (const event of events) {
      if (!event.isFocusBlock) {
        const duration = (event.endTime - event.startTime) / 60000;
        totalMeetingMinutes += duration;

        const dayKey = new Date(event.startTime).toISOString().split('T')[0];
        dayMeetingMinutes[dayKey] = (dayMeetingMinutes[dayKey] || 0) + duration;
      }
    }

    const focusBlockedMinutes = blocks.reduce((sum, b) => sum + b.duration, 0);
    const workingHoursPerDay = 10 * 60; // 10 hours
    const totalWorkingMinutes = days * workingHoursPerDay;
    const availableMinutes = totalWorkingMinutes - totalMeetingMinutes - focusBlockedMinutes;

    // Find busiest and quietest days
    const dayEntries = Object.entries(dayMeetingMinutes);
    const busiestDay = dayEntries.length > 0
      ? dayEntries.reduce((a, b) => (a[1] > b[1] ? a : b))[0]
      : new Date().toISOString().split('T')[0];
    const quietestDay = dayEntries.length > 0
      ? dayEntries.reduce((a, b) => (a[1] < b[1] ? a : b))[0]
      : new Date().toISOString().split('T')[0];

    // Find optimal focus windows
    const optimalWindows: CalendarGap[] = [];
    for (let i = 0; i < days; i++) {
      const checkDate = new Date();
      checkDate.setDate(checkDate.getDate() + i);
      const gaps = await this.findFocusGaps(checkDate, 45);
      optimalWindows.push(...gaps.filter(g => g.quality === 'optimal').slice(0, 2));
    }

    // Calculate average gap duration
    let totalGapDuration = 0;
    let gapCount = 0;
    for (let i = 0; i < days; i++) {
      const checkDate = new Date();
      checkDate.setDate(checkDate.getDate() + i);
      const gaps = await this.findFocusGaps(checkDate, 15);
      totalGapDuration += gaps.reduce((sum, g) => sum + g.duration, 0);
      gapCount += gaps.length;
    }

    return {
      totalMeetingHours: Math.round(totalMeetingMinutes / 60 * 10) / 10,
      availableHours: Math.round(availableMinutes / 60 * 10) / 10,
      focusBlockedHours: Math.round(focusBlockedMinutes / 60 * 10) / 10,
      meetingDensity: totalMeetingMinutes / totalWorkingMinutes,
      busiestDay,
      quietestDay,
      averageGapDuration: gapCount > 0 ? Math.round(totalGapDuration / gapCount) : 0,
      optimalFocusWindows: optimalWindows.slice(0, 5),
    };
  }

  /**
   * Smart schedule focus time
   */
  static async smartScheduleFocus(
    duration: number,
    preferences: {
      preferMorning?: boolean;
      preferAfternoon?: boolean;
      avoidBackToBack?: boolean;
      daysAhead?: number;
    } = {}
  ): Promise<CalendarGap[]> {
    const daysAhead = preferences.daysAhead || 7;
    const recommendations: CalendarGap[] = [];

    for (let i = 0; i < daysAhead; i++) {
      const checkDate = new Date();
      checkDate.setDate(checkDate.getDate() + i);

      const gaps = await this.findFocusGaps(checkDate, duration);

      for (const gap of gaps) {
        // Apply preferences
        const gapHour = new Date(gap.startTime).getHours();

        if (preferences.preferMorning && gapHour >= 12) continue;
        if (preferences.preferAfternoon && gapHour < 12) continue;

        if (preferences.avoidBackToBack) {
          // Check if there's buffer before/after
          if (gap.beforeEvent) {
            const bufferBefore = (gap.startTime - gap.beforeEvent.endTime) / 60000;
            if (bufferBefore < 15) continue;
          }
          if (gap.afterEvent) {
            const bufferAfter = (gap.afterEvent.startTime - gap.endTime) / 60000;
            if (bufferAfter < 15) continue;
          }
        }

        recommendations.push(gap);
      }
    }

    return recommendations.slice(0, 10);
  }

  /**
   * Get upcoming meeting for prep reminder
   */
  static async getNextMeeting(): Promise<{
    event: CalendarEvent;
    minutesUntil: number;
    prepSuggestion: string;
  } | null> {
    const now = Date.now();
    const events = await this.getTodayEvents();

    const upcoming = events.find(e => e.startTime > now && !e.isFocusBlock);
    if (!upcoming) return null;

    const minutesUntil = Math.round((upcoming.startTime - now) / 60000);
    let prepSuggestion = '';

    if (minutesUntil <= 5) {
      prepSuggestion = 'Time to wrap up and join the meeting';
    } else if (minutesUntil <= 15) {
      prepSuggestion = 'Good time to finish current task and prepare';
    } else if (minutesUntil <= 30) {
      prepSuggestion = 'Consider a quick focus session before the meeting';
    } else {
      prepSuggestion = `${minutesUntil} minutes of focus time available`;
    }

    return {
      event: upcoming,
      minutesUntil,
      prepSuggestion,
    };
  }

  /**
   * Get sync settings
   */
  static async getSettings(): Promise<CalendarSyncSettings> {
    try {
      const data = await AsyncStorage.getItem(this.SETTINGS_KEY);
      return data ? { ...DEFAULT_SYNC_SETTINGS, ...JSON.parse(data) } : DEFAULT_SYNC_SETTINGS;
    } catch {
      return DEFAULT_SYNC_SETTINGS;
    }
  }

  /**
   * Update sync settings
   */
  static async updateSettings(
    updates: Partial<CalendarSyncSettings>
  ): Promise<CalendarSyncSettings> {
    const current = await this.getSettings();
    const updated = { ...current, ...updates };
    await AsyncStorage.setItem(this.SETTINGS_KEY, JSON.stringify(updated));
    return updated;
  }

  // Private helper methods

  private static async fetchCalendars(
    provider: CalendarProvider,
    accessToken: string
  ): Promise<CalendarInfo[]> {
    // In production, call provider API
    console.log(`[Calendar] Fetching calendars from ${provider}`);

    // Simulated response
    return [
      {
        id: `${provider}_primary`,
        name: 'Primary Calendar',
        color: '#4285F4',
        isPrimary: true,
        isEnabled: true,
        accessRole: 'owner',
      },
      {
        id: `${provider}_work`,
        name: 'Work',
        color: '#0B8043',
        isPrimary: false,
        isEnabled: true,
        accessRole: 'owner',
      },
    ];
  }

  private static async fetchEvents(
    provider: CalendarProvider,
    accessToken: string,
    calendarIds: string[],
    daysAhead: number
  ): Promise<CalendarEvent[]> {
    // In production, call provider API
    console.log(`[Calendar] Fetching events from ${provider} for ${daysAhead} days`);

    // Return simulated events for demo
    const events: CalendarEvent[] = [];
    const now = new Date();

    for (let i = 0; i < daysAhead; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() + i);

      // Add 2-4 random meetings per day
      const meetingCount = 2 + Math.floor(Math.random() * 3);

      for (let j = 0; j < meetingCount; j++) {
        const hour = 9 + Math.floor(Math.random() * 8); // 9 AM - 5 PM
        const duration = [30, 45, 60][Math.floor(Math.random() * 3)];

        const startTime = new Date(date);
        startTime.setHours(hour, 0, 0, 0);

        const endTime = new Date(startTime);
        endTime.setMinutes(endTime.getMinutes() + duration);

        events.push({
          id: `evt_${date.toISOString().split('T')[0]}_${j}`,
          calendarId: calendarIds[0],
          title: ['Team Standup', 'Project Review', '1:1 Meeting', 'Planning Session'][
            Math.floor(Math.random() * 4)
          ],
          startTime: startTime.getTime(),
          endTime: endTime.getTime(),
          isAllDay: false,
          isRecurring: false,
          attendees: [],
          status: 'confirmed',
          isFocusBlock: false,
        });
      }
    }

    return events;
  }

  private static async saveEvents(
    accountId: string,
    events: CalendarEvent[]
  ): Promise<void> {
    const data = await AsyncStorage.getItem(this.EVENTS_KEY);
    const allEvents: Record<string, CalendarEvent[]> = data ? JSON.parse(data) : {};

    allEvents[accountId] = events;

    await AsyncStorage.setItem(this.EVENTS_KEY, JSON.stringify(allEvents));
  }

  private static async createCalendarEvent(
    calendarId: string,
    event: {
      title: string;
      description?: string;
      startTime: number;
      endTime: number;
      showAsBusy: boolean;
      color: string;
    }
  ): Promise<CalendarEvent> {
    // In production, call provider API to create event
    console.log(`[Calendar] Creating event "${event.title}" on ${calendarId}`);

    return {
      id: `evt_${Date.now()}`,
      calendarId,
      title: event.title,
      description: event.description,
      startTime: event.startTime,
      endTime: event.endTime,
      isAllDay: false,
      isRecurring: false,
      attendees: [],
      status: 'confirmed',
      isFocusBlock: true,
    };
  }

  private static async deleteCalendarEvent(eventId: string): Promise<void> {
    // In production, call provider API
    console.log(`[Calendar] Deleting event ${eventId}`);
  }

  private static async scheduleBlockReminder(
    block: FocusBlock,
    minutesBefore: number
  ): Promise<void> {
    // In production, schedule local notification
    const reminderTime = new Date(block.startTime - minutesBefore * 60000);
    console.log(
      `[Calendar] Reminder scheduled for ${block.title} at ${reminderTime.toISOString()}`
    );
  }

  private static getGapQuality(durationMinutes: number): CalendarGap['quality'] {
    if (durationMinutes >= 90) return 'optimal';
    if (durationMinutes >= 45) return 'good';
    return 'short';
  }

  private static getSuggestedDuration(gapMinutes: number): number {
    if (gapMinutes >= 120) return 90;
    if (gapMinutes >= 90) return 60;
    if (gapMinutes >= 60) return 45;
    if (gapMinutes >= 45) return 30;
    return 25;
  }
}
