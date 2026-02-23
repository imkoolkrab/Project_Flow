/**
 * Calendar Integration - Sync focus sessions with device calendar
 *
 * Features:
 * - Create calendar events for focus sessions
 * - Auto-schedule focus time based on free slots
 * - Meeting-aware focus suggestions
 * - Import calendar events as focus sessions
 */

import * as Calendar from 'expo-calendar';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CalendarEvent {
  id: string;
  title: string;
  startDate: Date;
  endDate: Date;
  allDay: boolean;
  location?: string;
  notes?: string;
  calendarId: string;
}

export interface FocusSlot {
  startTime: Date;
  endTime: Date;
  duration: number; // minutes
  quality: 'excellent' | 'good' | 'fair'; // Based on time of day
}

export class CalendarIntegration {
  private static FLOW_CALENDAR_NAME = 'Flow - Focus Sessions';
  private static flowCalendarId: string | null = null;

  /**
   * Request calendar permissions
   */
  static async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await Calendar.requestCalendarPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Calendar permission error:', error);
      return false;
    }
  }

  /**
   * Get or create Flow calendar
   */
  static async getFlowCalendar(): Promise<string | null> {
    try {
      if (this.flowCalendarId) {
        return this.flowCalendarId;
      }

      // Check if calendar exists
      const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
      const flowCalendar = calendars.find((cal) => cal.title === this.FLOW_CALENDAR_NAME);

      if (flowCalendar) {
        this.flowCalendarId = flowCalendar.id;
        return flowCalendar.id;
      }

      // Create new calendar
      const defaultCalendar = calendars.find(
        (cal) =>
          cal.allowsModifications &&
          (Platform.OS === 'ios'
            ? cal.source && cal.source.type === 'caldav'
            : cal.accessLevel === 'owner')
      );

      if (!defaultCalendar) {
        console.error('No default calendar found');
        return null;
      }

      const newCalendarId = await Calendar.createCalendarAsync({
        title: this.FLOW_CALENDAR_NAME,
        color: '#0D7C66',
        entityType: Calendar.EntityTypes.EVENT,
        sourceId: defaultCalendar.source.id,
        source: defaultCalendar.source,
        name: this.FLOW_CALENDAR_NAME,
        ownerAccount: 'personal',
        accessLevel: Calendar.CalendarAccessLevel.OWNER,
      });

      this.flowCalendarId = newCalendarId;
      return newCalendarId;
    } catch (error) {
      console.error('Get Flow calendar error:', error);
      return null;
    }
  }

  /**
   * Create calendar event for focus session
   */
  static async createFocusEvent(
    title: string,
    startTime: Date,
    duration: number,
    notes?: string
  ): Promise<string | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error('Calendar permission denied');
      }

      const calendarId = await this.getFlowCalendar();
      if (!calendarId) {
        throw new Error('Could not get Flow calendar');
      }

      const endTime = new Date(startTime.getTime() + duration * 60 * 1000);

      const eventId = await Calendar.createEventAsync(calendarId, {
        title: `🎯 ${title}`,
        startDate: startTime,
        endDate: endTime,
        notes: notes || 'Focus session created by Flow app',
        timeZone: 'UTC',
        alarms: [{ relativeOffset: -5 }], // 5 minutes before
      });

      return eventId;
    } catch (error) {
      console.error('Create focus event error:', error);
      return null;
    }
  }

  /**
   * Get events for a date range
   */
  static async getEvents(startDate: Date, endDate: Date): Promise<CalendarEvent[]> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return [];
      }

      const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
      const calendarIds = calendars.map((cal) => cal.id);

      const events = await Calendar.getEventsAsync(calendarIds, startDate, endDate);

      return events.map((event) => ({
        id: event.id,
        title: event.title,
        startDate: new Date(event.startDate),
        endDate: new Date(event.endDate),
        allDay: event.allDay,
        location: event.location,
        notes: event.notes,
        calendarId: event.calendarId,
      }));
    } catch (error) {
      console.error('Get events error:', error);
      return [];
    }
  }

  /**
   * Find free time slots for focus sessions
   */
  static async findFreeSlots(
    date: Date,
    minDuration: number = 25,
    workingHoursStart: number = 9,
    workingHoursEnd: number = 18
  ): Promise<FocusSlot[]> {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(workingHoursStart, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(workingHoursEnd, 0, 0, 0);

      // Get all events for the day
      const events = await this.getEvents(startOfDay, endOfDay);

      // Sort events by start time
      events.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

      const freeSlots: FocusSlot[] = [];
      let currentTime = startOfDay.getTime();

      // Find gaps between events
      for (const event of events) {
        const eventStart = event.startDate.getTime();
        const eventEnd = event.endDate.getTime();

        // Check if there's a gap before this event
        if (eventStart > currentTime) {
          const gapDuration = (eventStart - currentTime) / (60 * 1000); // minutes

          if (gapDuration >= minDuration) {
            const slotStart = new Date(currentTime);
            const slotEnd = new Date(eventStart);
            const quality = this.assessSlotQuality(slotStart);

            freeSlots.push({
              startTime: slotStart,
              endTime: slotEnd,
              duration: gapDuration,
              quality,
            });
          }
        }

        currentTime = Math.max(currentTime, eventEnd);
      }

      // Check for time after last event
      if (currentTime < endOfDay.getTime()) {
        const gapDuration = (endOfDay.getTime() - currentTime) / (60 * 1000);

        if (gapDuration >= minDuration) {
          const slotStart = new Date(currentTime);
          const quality = this.assessSlotQuality(slotStart);

          freeSlots.push({
            startTime: slotStart,
            endTime: endOfDay,
            duration: gapDuration,
            quality,
          });
        }
      }

      return freeSlots;
    } catch (error) {
      console.error('Find free slots error:', error);
      return [];
    }
  }

  /**
   * Assess quality of a time slot based on time of day
   */
  private static assessSlotQuality(time: Date): 'excellent' | 'good' | 'fair' {
    const hour = time.getHours();

    // Peak focus hours: 9-11 AM and 2-4 PM
    if ((hour >= 9 && hour < 11) || (hour >= 14 && hour < 16)) {
      return 'excellent';
    }

    // Good focus hours: 8-9 AM, 11-12 PM, 4-5 PM
    if ((hour >= 8 && hour < 9) || (hour >= 11 && hour < 12) || (hour >= 16 && hour < 17)) {
      return 'good';
    }

    // Fair focus hours: rest of working hours
    return 'fair';
  }

  /**
   * Suggest optimal focus times for the week
   */
  static async suggestWeeklyFocusTimes(
    targetMinutesPerDay: number = 90
  ): Promise<Map<string, FocusSlot[]>> {
    try {
      const suggestions = new Map<string, FocusSlot[]>();
      const today = new Date();

      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);

        const freeSlots = await this.findFreeSlots(date);

        // Filter for high-quality slots
        const bestSlots = freeSlots
          .filter((slot) => slot.quality === 'excellent' || slot.quality === 'good')
          .sort((a, b) => {
            // Prioritize excellent quality slots
            if (a.quality === 'excellent' && b.quality !== 'excellent') return -1;
            if (b.quality === 'excellent' && a.quality !== 'excellent') return 1;

            // Then by duration
            return b.duration - a.duration;
          });

        // Select slots that add up to target minutes
        const selectedSlots: FocusSlot[] = [];
        let totalMinutes = 0;

        for (const slot of bestSlots) {
          if (totalMinutes >= targetMinutesPerDay) break;

          const neededMinutes = targetMinutesPerDay - totalMinutes;
          const slotDuration = Math.min(slot.duration, neededMinutes, 60); // Max 60 min per session

          selectedSlots.push({
            ...slot,
            duration: slotDuration,
            endTime: new Date(slot.startTime.getTime() + slotDuration * 60 * 1000),
          });

          totalMinutes += slotDuration;
        }

        const dateKey = date.toISOString().split('T')[0];
        suggestions.set(dateKey, selectedSlots);
      }

      return suggestions;
    } catch (error) {
      console.error('Suggest weekly focus times error:', error);
      return new Map();
    }
  }

  /**
   * Auto-schedule focus sessions in calendar
   */
  static async autoScheduleFocusSessions(
    sessionsPerDay: number = 3,
    sessionDuration: number = 25
  ): Promise<string[]> {
    try {
      const today = new Date();
      const eventIds: string[] = [];

      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);

        const freeSlots = await this.findFreeSlots(date, sessionDuration);

        // Take best slots
        const bestSlots = freeSlots
          .filter((slot) => slot.duration >= sessionDuration)
          .sort((a, b) => {
            if (a.quality === 'excellent' && b.quality !== 'excellent') return -1;
            if (b.quality === 'excellent' && a.quality !== 'excellent') return 1;
            return 0;
          })
          .slice(0, sessionsPerDay);

        // Create events
        for (const slot of bestSlots) {
          const eventId = await this.createFocusEvent(
            `Focus Session (${sessionDuration}min)`,
            slot.startTime,
            sessionDuration,
            `Auto-scheduled focus time`
          );

          if (eventId) {
            eventIds.push(eventId);
          }
        }
      }

      return eventIds;
    } catch (error) {
      console.error('Auto-schedule error:', error);
      return [];
    }
  }

  /**
   * Delete a focus event
   */
  static async deleteFocusEvent(eventId: string): Promise<boolean> {
    try {
      await Calendar.deleteEventAsync(eventId);
      return true;
    } catch (error) {
      console.error('Delete focus event error:', error);
      return false;
    }
  }

  /**
   * Settings
   */
  static async setCalendarSyncEnabled(enabled: boolean) {
    await AsyncStorage.setItem('calendarSyncEnabled', enabled.toString());
  }

  static async isCalendarSyncEnabled(): Promise<boolean> {
    const value = await AsyncStorage.getItem('calendarSyncEnabled');
    return value === 'true';
  }
}
