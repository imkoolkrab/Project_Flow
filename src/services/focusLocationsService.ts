/**
 * Focus Locations Service - Geofenced Auto-Start
 *
 * Features:
 * - Create focus locations (office, library, cafe)
 * - Auto-start focus sessions when entering location
 * - Location-specific presets (duration, mode, sounds)
 * - Entry/exit triggers
 * - Location analytics
 * - Smart location suggestions
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface FocusLocation {
  id: string;
  name: string;
  address?: string;
  coordinates: Coordinates;
  radius: number; // meters (geofence radius)
  type: LocationType;
  icon: string;
  color: string;
  isEnabled: boolean;
  createdAt: number;
  lastVisited?: number;
  visitCount: number;
}

export type LocationType =
  | 'office'
  | 'home'
  | 'library'
  | 'cafe'
  | 'coworking'
  | 'school'
  | 'gym'
  | 'custom';

export interface LocationPreset {
  locationId: string;
  autoStartEnabled: boolean;
  triggerType: 'enter' | 'dwell'; // dwell = stay for X minutes
  dwellTime?: number; // minutes before auto-start
  sessionConfig: LocationSessionConfig;
  autoEndOnExit: boolean;
  exitGracePeriod: number; // minutes to wait after exit before ending
  quietHoursEnabled: boolean;
  quietHoursStart?: string; // HH:MM
  quietHoursEnd?: string; // HH:MM
  weekdaysOnly: boolean;
}

export interface LocationSessionConfig {
  duration: number; // minutes
  mode: 'focus' | 'pomodoro' | 'deep';
  soundscapeId?: string;
  blockApps: boolean;
  showNotification: boolean;
  customMessage?: string;
}

export interface GeofenceEvent {
  id: string;
  locationId: string;
  type: 'enter' | 'exit' | 'dwell';
  timestamp: number;
  coordinates: Coordinates;
  accuracy: number;
  triggeredAction?: 'session_started' | 'session_ended' | 'none';
  sessionId?: string;
}

export interface LocationStats {
  locationId: string;
  totalSessions: number;
  totalFocusMinutes: number;
  averageSessionLength: number;
  successRate: number; // completed sessions / total
  mostProductiveHour: number;
  averageVisitDuration: number; // minutes
  weekdayDistribution: Record<number, number>; // 0-6 -> count
  lastWeekMinutes: number;
}

export interface LocationSuggestion {
  type: 'new_location' | 'optimize_preset' | 'best_location';
  title: string;
  description: string;
  locationId?: string;
  suggestedCoordinates?: Coordinates;
  suggestedName?: string;
  confidence: number;
}

// Default location types configuration
export const LOCATION_TYPE_CONFIG: Record<LocationType, {
  name: string;
  icon: string;
  color: string;
  defaultRadius: number;
  defaultDuration: number;
  defaultMode: 'focus' | 'pomodoro' | 'deep';
}> = {
  office: {
    name: 'Office',
    icon: '🏢',
    color: '#3B82F6',
    defaultRadius: 100,
    defaultDuration: 50,
    defaultMode: 'deep',
  },
  home: {
    name: 'Home',
    icon: '🏠',
    color: '#10B981',
    defaultRadius: 50,
    defaultDuration: 25,
    defaultMode: 'pomodoro',
  },
  library: {
    name: 'Library',
    icon: '📚',
    color: '#8B5CF6',
    defaultRadius: 75,
    defaultDuration: 45,
    defaultMode: 'deep',
  },
  cafe: {
    name: 'Cafe',
    icon: '☕',
    color: '#F59E0B',
    defaultRadius: 50,
    defaultDuration: 30,
    defaultMode: 'focus',
  },
  coworking: {
    name: 'Coworking',
    icon: '💼',
    color: '#EC4899',
    defaultRadius: 100,
    defaultDuration: 45,
    defaultMode: 'deep',
  },
  school: {
    name: 'School',
    icon: '🎓',
    color: '#6366F1',
    defaultRadius: 150,
    defaultDuration: 50,
    defaultMode: 'focus',
  },
  gym: {
    name: 'Gym',
    icon: '💪',
    color: '#EF4444',
    defaultRadius: 75,
    defaultDuration: 20,
    defaultMode: 'focus',
  },
  custom: {
    name: 'Custom',
    icon: '📍',
    color: '#6B7280',
    defaultRadius: 75,
    defaultDuration: 25,
    defaultMode: 'pomodoro',
  },
};

export class FocusLocationsService {
  private static LOCATIONS_KEY = 'focusLocations';
  private static PRESETS_KEY = 'locationPresets';
  private static EVENTS_KEY = 'geofenceEvents';
  private static STATS_KEY = 'locationStats';
  private static CURRENT_LOCATION_KEY = 'currentFocusLocation';

  /**
   * Get all focus locations
   */
  static async getLocations(): Promise<FocusLocation[]> {
    try {
      const data = await AsyncStorage.getItem(this.LOCATIONS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get location by ID
   */
  static async getLocation(locationId: string): Promise<FocusLocation | null> {
    const locations = await this.getLocations();
    return locations.find(l => l.id === locationId) || null;
  }

  /**
   * Add new focus location
   */
  static async addLocation(
    name: string,
    coordinates: Coordinates,
    type: LocationType,
    options?: {
      address?: string;
      radius?: number;
      icon?: string;
      color?: string;
    }
  ): Promise<FocusLocation> {
    const locations = await this.getLocations();
    const typeConfig = LOCATION_TYPE_CONFIG[type];

    const location: FocusLocation = {
      id: `loc_${Date.now()}`,
      name,
      address: options?.address,
      coordinates,
      radius: options?.radius || typeConfig.defaultRadius,
      type,
      icon: options?.icon || typeConfig.icon,
      color: options?.color || typeConfig.color,
      isEnabled: true,
      createdAt: Date.now(),
      visitCount: 0,
    };

    locations.push(location);
    await AsyncStorage.setItem(this.LOCATIONS_KEY, JSON.stringify(locations));

    // Create default preset for this location
    await this.createDefaultPreset(location);

    // Register geofence with native module
    await this.registerGeofence(location);

    return location;
  }

  /**
   * Update location
   */
  static async updateLocation(
    locationId: string,
    updates: Partial<Omit<FocusLocation, 'id' | 'createdAt'>>
  ): Promise<FocusLocation | null> {
    const locations = await this.getLocations();
    const index = locations.findIndex(l => l.id === locationId);

    if (index === -1) return null;

    locations[index] = { ...locations[index], ...updates };
    await AsyncStorage.setItem(this.LOCATIONS_KEY, JSON.stringify(locations));

    // Re-register geofence if coordinates or radius changed
    if (updates.coordinates || updates.radius) {
      await this.unregisterGeofence(locationId);
      await this.registerGeofence(locations[index]);
    }

    return locations[index];
  }

  /**
   * Delete location
   */
  static async deleteLocation(locationId: string): Promise<boolean> {
    const locations = await this.getLocations();
    const index = locations.findIndex(l => l.id === locationId);

    if (index === -1) return false;

    locations.splice(index, 1);
    await AsyncStorage.setItem(this.LOCATIONS_KEY, JSON.stringify(locations));

    // Remove preset
    const presets = await this.getAllPresets();
    const filteredPresets = presets.filter(p => p.locationId !== locationId);
    await AsyncStorage.setItem(this.PRESETS_KEY, JSON.stringify(filteredPresets));

    // Unregister geofence
    await this.unregisterGeofence(locationId);

    return true;
  }

  /**
   * Get location preset
   */
  static async getPreset(locationId: string): Promise<LocationPreset | null> {
    const presets = await this.getAllPresets();
    return presets.find(p => p.locationId === locationId) || null;
  }

  /**
   * Update location preset
   */
  static async updatePreset(
    locationId: string,
    updates: Partial<Omit<LocationPreset, 'locationId'>>
  ): Promise<LocationPreset | null> {
    const presets = await this.getAllPresets();
    const index = presets.findIndex(p => p.locationId === locationId);

    if (index === -1) return null;

    presets[index] = { ...presets[index], ...updates };
    await AsyncStorage.setItem(this.PRESETS_KEY, JSON.stringify(presets));

    return presets[index];
  }

  /**
   * Handle geofence event (called by native module)
   */
  static async handleGeofenceEvent(
    locationId: string,
    eventType: 'enter' | 'exit' | 'dwell',
    coordinates: Coordinates,
    accuracy: number
  ): Promise<GeofenceEvent> {
    const location = await this.getLocation(locationId);
    const preset = await this.getPreset(locationId);

    const event: GeofenceEvent = {
      id: `gf_${Date.now()}`,
      locationId,
      type: eventType,
      timestamp: Date.now(),
      coordinates,
      accuracy,
    };

    // Check if we should trigger an action
    if (location && preset && preset.autoStartEnabled) {
      const shouldTrigger = await this.shouldTriggerAction(location, preset, eventType);

      if (shouldTrigger) {
        if (eventType === 'enter' || eventType === 'dwell') {
          const sessionId = await this.startLocationSession(location, preset);
          event.triggeredAction = 'session_started';
          event.sessionId = sessionId;

          // Update visit count
          await this.updateLocation(locationId, {
            lastVisited: Date.now(),
            visitCount: location.visitCount + 1,
          });
        } else if (eventType === 'exit' && preset.autoEndOnExit) {
          await this.scheduleSessionEnd(locationId, preset.exitGracePeriod);
          event.triggeredAction = 'session_ended';
        }
      } else {
        event.triggeredAction = 'none';
      }
    }

    // Save event
    await this.saveEvent(event);

    return event;
  }

  /**
   * Check if current location is a focus location
   */
  static async checkCurrentLocation(
    coordinates: Coordinates
  ): Promise<FocusLocation | null> {
    const locations = await this.getLocations();

    for (const location of locations) {
      if (!location.isEnabled) continue;

      const distance = this.calculateDistance(coordinates, location.coordinates);
      if (distance <= location.radius) {
        return location;
      }
    }

    return null;
  }

  /**
   * Get location statistics
   */
  static async getLocationStats(locationId: string): Promise<LocationStats> {
    try {
      const data = await AsyncStorage.getItem(`${this.STATS_KEY}_${locationId}`);
      if (data) return JSON.parse(data);
    } catch {}

    return {
      locationId,
      totalSessions: 0,
      totalFocusMinutes: 0,
      averageSessionLength: 0,
      successRate: 0,
      mostProductiveHour: 9,
      averageVisitDuration: 0,
      weekdayDistribution: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
      lastWeekMinutes: 0,
    };
  }

  /**
   * Update location statistics (called when session completes)
   */
  static async updateLocationStats(
    locationId: string,
    sessionDuration: number,
    completed: boolean
  ): Promise<void> {
    const stats = await this.getLocationStats(locationId);
    const now = new Date();

    stats.totalSessions += 1;
    stats.totalFocusMinutes += sessionDuration;
    stats.averageSessionLength = stats.totalFocusMinutes / stats.totalSessions;
    stats.successRate = (stats.successRate * (stats.totalSessions - 1) + (completed ? 100 : 0)) / stats.totalSessions;

    // Update weekday distribution
    const weekday = now.getDay();
    stats.weekdayDistribution[weekday] = (stats.weekdayDistribution[weekday] || 0) + 1;

    // Update most productive hour
    const hour = now.getHours();
    // Simplified: just track current hour (in production, would track distribution)

    await AsyncStorage.setItem(
      `${this.STATS_KEY}_${locationId}`,
      JSON.stringify(stats)
    );
  }

  /**
   * Get top performing locations
   */
  static async getTopLocations(limit: number = 5): Promise<{
    location: FocusLocation;
    stats: LocationStats;
  }[]> {
    const locations = await this.getLocations();
    const results: { location: FocusLocation; stats: LocationStats }[] = [];

    for (const location of locations) {
      const stats = await this.getLocationStats(location.id);
      results.push({ location, stats });
    }

    return results
      .sort((a, b) => b.stats.totalFocusMinutes - a.stats.totalFocusMinutes)
      .slice(0, limit);
  }

  /**
   * Get location suggestions
   */
  static async getSuggestions(): Promise<LocationSuggestion[]> {
    const locations = await this.getLocations();
    const suggestions: LocationSuggestion[] = [];

    // Suggest optimizations for existing locations
    for (const location of locations) {
      const stats = await this.getLocationStats(location.id);

      // Low success rate suggestion
      if (stats.successRate < 70 && stats.totalSessions >= 5) {
        suggestions.push({
          type: 'optimize_preset',
          title: `Optimize ${location.name}`,
          description: `Success rate is ${Math.round(stats.successRate)}%. Try shorter sessions or different times.`,
          locationId: location.id,
          confidence: 0.8,
        });
      }
    }

    // Find best location for focus
    const topLocations = await this.getTopLocations(1);
    if (topLocations.length > 0 && topLocations[0].stats.totalSessions >= 3) {
      const best = topLocations[0];
      suggestions.push({
        type: 'best_location',
        title: 'Your Best Focus Spot',
        description: `${best.location.name} has your highest productivity. ${Math.round(best.stats.totalFocusMinutes / 60)} hours focused there.`,
        locationId: best.location.id,
        confidence: 0.9,
      });
    }

    // Suggest new location if user has few locations
    if (locations.length < 3) {
      suggestions.push({
        type: 'new_location',
        title: 'Add More Focus Zones',
        description: 'Having multiple focus locations helps maintain productivity across different contexts.',
        suggestedName: 'Coffee Shop or Library',
        confidence: 0.7,
      });
    }

    return suggestions.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Get recent geofence events
   */
  static async getRecentEvents(
    days: number = 7
  ): Promise<GeofenceEvent[]> {
    try {
      const data = await AsyncStorage.getItem(this.EVENTS_KEY);
      const events: GeofenceEvent[] = data ? JSON.parse(data) : [];

      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
      return events
        .filter(e => e.timestamp > cutoff)
        .sort((a, b) => b.timestamp - a.timestamp);
    } catch {
      return [];
    }
  }

  /**
   * Get current focus location (if in one)
   */
  static async getCurrentFocusLocation(): Promise<FocusLocation | null> {
    try {
      const data = await AsyncStorage.getItem(this.CURRENT_LOCATION_KEY);
      if (!data) return null;

      const { locationId, enteredAt } = JSON.parse(data);

      // Check if still valid (within 24 hours)
      if (Date.now() - enteredAt > 24 * 60 * 60 * 1000) {
        await AsyncStorage.removeItem(this.CURRENT_LOCATION_KEY);
        return null;
      }

      return this.getLocation(locationId);
    } catch {
      return null;
    }
  }

  // Private helper methods

  private static async createDefaultPreset(location: FocusLocation): Promise<void> {
    const typeConfig = LOCATION_TYPE_CONFIG[location.type];

    const preset: LocationPreset = {
      locationId: location.id,
      autoStartEnabled: false, // Default off for safety
      triggerType: 'dwell',
      dwellTime: 2, // 2 minutes
      sessionConfig: {
        duration: typeConfig.defaultDuration,
        mode: typeConfig.defaultMode,
        blockApps: true,
        showNotification: true,
        customMessage: `Focus mode starting at ${location.name}`,
      },
      autoEndOnExit: false,
      exitGracePeriod: 5,
      quietHoursEnabled: true,
      quietHoursStart: '22:00',
      quietHoursEnd: '07:00',
      weekdaysOnly: false,
    };

    const presets = await this.getAllPresets();
    presets.push(preset);
    await AsyncStorage.setItem(this.PRESETS_KEY, JSON.stringify(presets));
  }

  private static async getAllPresets(): Promise<LocationPreset[]> {
    try {
      const data = await AsyncStorage.getItem(this.PRESETS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private static async shouldTriggerAction(
    location: FocusLocation,
    preset: LocationPreset,
    eventType: 'enter' | 'exit' | 'dwell'
  ): Promise<boolean> {
    // Check if location is enabled
    if (!location.isEnabled) return false;

    // Check trigger type
    if (preset.triggerType === 'enter' && eventType !== 'enter') return false;
    if (preset.triggerType === 'dwell' && eventType !== 'dwell') return false;

    // Check quiet hours
    if (preset.quietHoursEnabled && preset.quietHoursStart && preset.quietHoursEnd) {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      const [startHour, startMin] = preset.quietHoursStart.split(':').map(Number);
      const [endHour, endMin] = preset.quietHoursEnd.split(':').map(Number);

      const startMinutes = startHour * 60 + startMin;
      const endMinutes = endHour * 60 + endMin;

      // Handle overnight quiet hours
      if (startMinutes > endMinutes) {
        if (currentMinutes >= startMinutes || currentMinutes < endMinutes) {
          return false;
        }
      } else {
        if (currentMinutes >= startMinutes && currentMinutes < endMinutes) {
          return false;
        }
      }
    }

    // Check weekdays only
    if (preset.weekdaysOnly) {
      const day = new Date().getDay();
      if (day === 0 || day === 6) return false; // Sunday or Saturday
    }

    return true;
  }

  private static async startLocationSession(
    location: FocusLocation,
    preset: LocationPreset
  ): Promise<string> {
    // In production, this would call the session service
    const sessionId = `session_${Date.now()}`;

    // Store current location
    await AsyncStorage.setItem(
      this.CURRENT_LOCATION_KEY,
      JSON.stringify({
        locationId: location.id,
        enteredAt: Date.now(),
        sessionId,
      })
    );

    // Show notification
    if (preset.sessionConfig.showNotification) {
      console.log(
        `[FocusLocations] Starting ${preset.sessionConfig.duration}min session at ${location.name}`
      );
      // In production: await NotificationService.show(...)
    }

    return sessionId;
  }

  private static async scheduleSessionEnd(
    locationId: string,
    gracePeriodMinutes: number
  ): Promise<void> {
    // In production, schedule a delayed action
    console.log(
      `[FocusLocations] Session at ${locationId} will end in ${gracePeriodMinutes} minutes if you don't return`
    );
  }

  private static async saveEvent(event: GeofenceEvent): Promise<void> {
    try {
      const data = await AsyncStorage.getItem(this.EVENTS_KEY);
      const events: GeofenceEvent[] = data ? JSON.parse(data) : [];

      events.push(event);

      // Keep only last 100 events
      const trimmedEvents = events.slice(-100);

      await AsyncStorage.setItem(this.EVENTS_KEY, JSON.stringify(trimmedEvents));
    } catch (error) {
      console.error('[FocusLocations] Failed to save event:', error);
    }
  }

  private static async registerGeofence(location: FocusLocation): Promise<void> {
    // In production, this would call native geofencing:
    // await Geolocation.watchPosition(...)
    // or react-native-geolocation-service / expo-location
    console.log(
      `[FocusLocations] Registered geofence for ${location.name} (${location.radius}m radius)`
    );
  }

  private static async unregisterGeofence(locationId: string): Promise<void> {
    console.log(`[FocusLocations] Unregistered geofence ${locationId}`);
  }

  private static calculateDistance(
    point1: Coordinates,
    point2: Coordinates
  ): number {
    // Haversine formula for distance between two coordinates
    const R = 6371e3; // Earth's radius in meters
    const lat1Rad = (point1.latitude * Math.PI) / 180;
    const lat2Rad = (point2.latitude * Math.PI) / 180;
    const deltaLat = ((point2.latitude - point1.latitude) * Math.PI) / 180;
    const deltaLon = ((point2.longitude - point1.longitude) * Math.PI) / 180;

    const a =
      Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
      Math.cos(lat1Rad) *
        Math.cos(lat2Rad) *
        Math.sin(deltaLon / 2) *
        Math.sin(deltaLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }
}
