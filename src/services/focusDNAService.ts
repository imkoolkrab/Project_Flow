/**
 * FocusDNAService — Connect FocusDNA.tsx to real session data.
 *
 * Uses session history to generate DNA profile with real metrics.
 * Monthly snapshots for evolution tracking.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface DNAProfile {
  deepWorkCapacity: number; // 0-100
  consistency: number; // 0-100
  peakPerformance: number; // 0-100
  recoverySpeed: number; // 0-100
  focusEndurance: number; // 0-100
  adaptability: number; // 0-100
  dominantTrait: string;
  focusType: string;
  generatedAt: number;
}

export interface DNASnapshot {
  month: string; // "2026-02"
  profile: DNAProfile;
}

const PROFILE_KEY = 'focus_dna_profile';
const SNAPSHOTS_KEY = 'dna_snapshots';

export class FocusDNAService {
  /**
   * Generate DNA profile from session data.
   */
  static async generateDNAProfile(
    totalSessions: number,
    avgDuration: number,
    streakDays: number,
    completionRate: number,
    peakHours: number[],
    weekdayDistribution: number[],
  ): Promise<DNAProfile> {
    const deepWorkCapacity = Math.min(100, Math.round(avgDuration * 2));
    const consistency = Math.min(100, Math.round(streakDays * 3 + completionRate * 50));
    const peakPerformance = Math.min(100, Math.round(totalSessions * 0.5 + avgDuration));
    const recoverySpeed = Math.min(100, Math.round(completionRate * 80 + 20));
    const focusEndurance = Math.min(100, Math.round(avgDuration * 1.5 + streakDays * 0.5));

    // Adaptability: how varied are session times
    const dayVariance = weekdayDistribution.length > 0
      ? weekdayDistribution.filter(d => d > 0).length / 7 * 100
      : 50;
    const adaptability = Math.min(100, Math.round(dayVariance));

    // Determine dominant trait
    const traits = { deepWorkCapacity, consistency, peakPerformance, recoverySpeed, focusEndurance, adaptability };
    const dominantTrait = Object.entries(traits).sort((a, b) => b[1] - a[1])[0][0];

    // Focus type
    const focusTypes = [
      { type: 'Deep Diver', condition: deepWorkCapacity > 70 },
      { type: 'Consistent Runner', condition: consistency > 70 },
      { type: 'Peak Performer', condition: peakPerformance > 70 },
      { type: 'Quick Recoverer', condition: recoverySpeed > 70 },
      { type: 'Endurance Master', condition: focusEndurance > 70 },
      { type: 'Adaptive Focuser', condition: adaptability > 70 },
    ];
    const focusType = focusTypes.find(t => t.condition)?.type || 'Balanced Focuser';

    const profile: DNAProfile = {
      deepWorkCapacity,
      consistency,
      peakPerformance,
      recoverySpeed,
      focusEndurance,
      adaptability,
      dominantTrait,
      focusType,
      generatedAt: Date.now(),
    };

    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));

    // Monthly snapshot
    const month = new Date().toISOString().slice(0, 7);
    await this.saveSnapshot(month, profile);

    return profile;
  }

  static async getProfile(): Promise<DNAProfile | null> {
    try {
      const raw = await AsyncStorage.getItem(PROFILE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  static async getSnapshots(): Promise<DNASnapshot[]> {
    try {
      const raw = await AsyncStorage.getItem(SNAPSHOTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  private static async saveSnapshot(month: string, profile: DNAProfile): Promise<void> {
    try {
      const snapshots = await this.getSnapshots();
      const existing = snapshots.findIndex(s => s.month === month);
      if (existing >= 0) {
        snapshots[existing].profile = profile;
      } else {
        snapshots.push({ month, profile });
      }
      // Keep last 12 months
      if (snapshots.length > 12) snapshots.splice(0, snapshots.length - 12);
      await AsyncStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(snapshots));
    } catch (e) {
      console.warn('[FocusDNA] Snapshot save failed:', e);
    }
  }
}
