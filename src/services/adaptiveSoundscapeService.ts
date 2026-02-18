/**
 * Adaptive Soundscape Service - AI-powered context-aware audio
 *
 * Inspired by Endel app's approach to personalized soundscapes.
 * Adapts audio based on biometrics, time, weather, and user state.
 *
 * Features:
 * - Heart rate responsive audio
 * - Time-of-day adaptive sounds
 * - Weather-aware ambient audio
 * - ADHD-specific frequency modes (40Hz Gamma)
 * - Circadian rhythm alignment
 * - Focus state detection
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type SoundscapeMode = 'focus' | 'relax' | 'energy' | 'sleep' | 'adhd' | 'custom';
export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';
export type WeatherCondition = 'clear' | 'cloudy' | 'rainy' | 'stormy' | 'snowy' | 'windy';

export interface BiometricData {
  heartRate?: number; // bpm
  heartRateVariability?: number; // ms
  stressLevel?: number; // 0-100
  breathingRate?: number; // breaths per minute
  sleepQuality?: number; // 0-100 (from last night)
  stepCount?: number; // today's steps
}

export interface EnvironmentData {
  timeOfDay: TimeOfDay;
  hour: number;
  weather?: WeatherCondition;
  temperature?: number; // celsius
  isWorkHours: boolean;
  location?: 'home' | 'office' | 'transit' | 'unknown';
}

export interface SoundscapeParameters {
  // Base layer
  baseFrequency: number; // Hz
  tempo: number; // bpm
  intensity: number; // 0-100

  // Audio characteristics
  brightness: number; // 0-100 (high freq content)
  warmth: number; // 0-100 (low freq content)
  complexity: number; // 0-100 (number of layers)
  movement: number; // 0-100 (how much sounds change)

  // Special frequencies
  binauralBeat?: number; // Hz (for focus: 40Hz gamma, for relax: 10Hz alpha)
  isochronicPulse?: number; // Hz

  // Volume levels
  masterVolume: number; // 0-100
  natureSoundsVolume: number; // 0-100
  musicVolume: number; // 0-100
  binauralVolume: number; // 0-100
}

export interface SoundLayer {
  id: string;
  name: string;
  type: 'nature' | 'ambient' | 'music' | 'binaural' | 'noise';
  audioFile: string;
  volume: number;
  isActive: boolean;
  fadeInDuration: number; // ms
  fadeOutDuration: number; // ms
}

export interface AdaptiveSoundscape {
  id: string;
  name: string;
  mode: SoundscapeMode;
  parameters: SoundscapeParameters;
  layers: SoundLayer[];
  lastUpdated: number;
  adaptationHistory: AdaptationEvent[];
}

export interface AdaptationEvent {
  timestamp: number;
  trigger: 'heartRate' | 'time' | 'weather' | 'manual' | 'stress' | 'session_phase';
  previousParams: Partial<SoundscapeParameters>;
  newParams: Partial<SoundscapeParameters>;
  reason: string;
}

// Brainwave frequency bands
export const BRAINWAVE_FREQUENCIES = {
  delta: { min: 0.5, max: 4, effect: 'Deep sleep' },
  theta: { min: 4, max: 8, effect: 'Meditation, creativity' },
  alpha: { min: 8, max: 13, effect: 'Relaxation, calm focus' },
  beta: { min: 13, max: 30, effect: 'Active thinking, focus' },
  gamma: { min: 30, max: 100, effect: 'Peak focus, cognitive processing' },
};

// ADHD-specific frequencies
export const ADHD_FREQUENCIES = {
  focus40Hz: {
    frequency: 40,
    description: '40Hz Gamma - Enhances focus and cognitive processing',
    recommended: true,
  },
  calming10Hz: {
    frequency: 10,
    description: '10Hz Alpha - Reduces anxiety while maintaining alertness',
    recommended: true,
  },
  energy15Hz: {
    frequency: 15,
    description: '15Hz Beta - Boosts energy without overstimulation',
    recommended: false,
  },
};

// Preset soundscape configurations
export const SOUNDSCAPE_PRESETS: Record<SoundscapeMode, Partial<SoundscapeParameters>> = {
  focus: {
    baseFrequency: 40, // Gamma for focus
    tempo: 60,
    intensity: 50,
    brightness: 30,
    warmth: 70,
    complexity: 40,
    movement: 20,
    binauralBeat: 40,
    masterVolume: 60,
    natureSoundsVolume: 40,
    musicVolume: 30,
    binauralVolume: 50,
  },
  relax: {
    baseFrequency: 10, // Alpha for relaxation
    tempo: 45,
    intensity: 30,
    brightness: 20,
    warmth: 80,
    complexity: 30,
    movement: 40,
    binauralBeat: 10,
    masterVolume: 50,
    natureSoundsVolume: 60,
    musicVolume: 40,
    binauralVolume: 40,
  },
  energy: {
    baseFrequency: 18, // Beta for alertness
    tempo: 90,
    intensity: 70,
    brightness: 60,
    warmth: 50,
    complexity: 60,
    movement: 50,
    binauralBeat: 18,
    masterVolume: 65,
    natureSoundsVolume: 30,
    musicVolume: 50,
    binauralVolume: 45,
  },
  sleep: {
    baseFrequency: 2, // Delta for sleep
    tempo: 30,
    intensity: 20,
    brightness: 10,
    warmth: 90,
    complexity: 20,
    movement: 30,
    binauralBeat: 2,
    masterVolume: 40,
    natureSoundsVolume: 70,
    musicVolume: 20,
    binauralVolume: 50,
  },
  adhd: {
    baseFrequency: 40, // 40Hz Gamma for ADHD
    tempo: 65,
    intensity: 55,
    brightness: 35,
    warmth: 65,
    complexity: 35, // Reduced complexity
    movement: 15, // Minimal movement to reduce distraction
    binauralBeat: 40,
    isochronicPulse: 40, // Added for enhanced effect
    masterVolume: 55,
    natureSoundsVolume: 50,
    musicVolume: 25,
    binauralVolume: 60, // Higher binaural for ADHD
  },
  custom: {
    baseFrequency: 40,
    tempo: 60,
    intensity: 50,
    brightness: 50,
    warmth: 50,
    complexity: 50,
    movement: 50,
    masterVolume: 60,
    natureSoundsVolume: 50,
    musicVolume: 50,
    binauralVolume: 50,
  },
};

export class AdaptiveSoundscapeService {
  private static SOUNDSCAPE_KEY = 'adaptiveSoundscape';
  private static PREFERENCES_KEY = 'soundscapePreferences';
  private static BIOMETRIC_KEY = 'lastBiometricData';

  private static currentSoundscape: AdaptiveSoundscape | null = null;
  private static updateInterval: NodeJS.Timeout | null = null;

  /**
   * Initialize the adaptive soundscape system
   */
  static async initialize(mode: SoundscapeMode = 'focus'): Promise<AdaptiveSoundscape> {
    const environment = this.getEnvironmentData();
    const biometrics = await this.getBiometricData();

    const parameters = this.calculateOptimalParameters(mode, environment, biometrics);
    const layers = this.generateSoundLayers(mode, parameters);

    const soundscape: AdaptiveSoundscape = {
      id: `soundscape_${Date.now()}`,
      name: `${mode.charAt(0).toUpperCase() + mode.slice(1)} Soundscape`,
      mode,
      parameters,
      layers,
      lastUpdated: Date.now(),
      adaptationHistory: [],
    };

    this.currentSoundscape = soundscape;
    await this.saveSoundscape(soundscape);

    // Start adaptive updates
    this.startAdaptiveUpdates();

    return soundscape;
  }

  /**
   * Calculate optimal parameters based on context
   */
  private static calculateOptimalParameters(
    mode: SoundscapeMode,
    environment: EnvironmentData,
    biometrics: BiometricData
  ): SoundscapeParameters {
    // Start with preset
    const baseParams = { ...SOUNDSCAPE_PRESETS[mode] } as SoundscapeParameters;

    // Adapt to time of day
    const timeAdjustment = this.getTimeOfDayAdjustment(environment);
    baseParams.brightness += timeAdjustment.brightness;
    baseParams.warmth += timeAdjustment.warmth;
    baseParams.intensity += timeAdjustment.intensity;

    // Adapt to heart rate if available
    if (biometrics.heartRate) {
      const hrAdjustment = this.getHeartRateAdjustment(biometrics.heartRate, mode);
      baseParams.tempo += hrAdjustment.tempo;
      baseParams.intensity += hrAdjustment.intensity;
    }

    // Adapt to stress level if available
    if (biometrics.stressLevel !== undefined) {
      const stressAdjustment = this.getStressAdjustment(biometrics.stressLevel);
      baseParams.complexity += stressAdjustment.complexity;
      baseParams.movement += stressAdjustment.movement;
    }

    // Adapt to weather if available
    if (environment.weather) {
      const weatherAdjustment = this.getWeatherAdjustment(environment.weather);
      baseParams.warmth += weatherAdjustment.warmth;
    }

    // Clamp all values to valid ranges
    return this.clampParameters(baseParams);
  }

  /**
   * Get time of day adjustments
   */
  private static getTimeOfDayAdjustment(environment: EnvironmentData): {
    brightness: number;
    warmth: number;
    intensity: number;
  } {
    switch (environment.timeOfDay) {
      case 'morning':
        return { brightness: 10, warmth: -5, intensity: 5 }; // Brighter, energizing
      case 'afternoon':
        return { brightness: 0, warmth: 0, intensity: 10 }; // Peak focus
      case 'evening':
        return { brightness: -10, warmth: 10, intensity: -5 }; // Warmer, calmer
      case 'night':
        return { brightness: -20, warmth: 15, intensity: -15 }; // Much calmer
      default:
        return { brightness: 0, warmth: 0, intensity: 0 };
    }
  }

  /**
   * Get heart rate adjustments
   */
  private static getHeartRateAdjustment(heartRate: number, mode: SoundscapeMode): {
    tempo: number;
    intensity: number;
  } {
    // Normal resting HR: 60-100 bpm
    const targetHR = mode === 'focus' ? 70 : mode === 'relax' ? 60 : 75;
    const diff = heartRate - targetHR;

    if (diff > 20) {
      // HR too high, calm down
      return { tempo: -10, intensity: -15 };
    } else if (diff > 10) {
      return { tempo: -5, intensity: -8 };
    } else if (diff < -10) {
      // HR too low, energize slightly
      return { tempo: 5, intensity: 5 };
    }

    return { tempo: 0, intensity: 0 };
  }

  /**
   * Get stress level adjustments
   */
  private static getStressAdjustment(stressLevel: number): {
    complexity: number;
    movement: number;
  } {
    if (stressLevel > 70) {
      // High stress: simplify soundscape
      return { complexity: -20, movement: -15 };
    } else if (stressLevel > 50) {
      return { complexity: -10, movement: -5 };
    } else if (stressLevel < 30) {
      // Low stress: can handle more complexity
      return { complexity: 5, movement: 5 };
    }

    return { complexity: 0, movement: 0 };
  }

  /**
   * Get weather adjustments
   */
  private static getWeatherAdjustment(weather: WeatherCondition): { warmth: number } {
    switch (weather) {
      case 'rainy':
      case 'stormy':
        return { warmth: 10 }; // Cozy sounds
      case 'snowy':
        return { warmth: 15 }; // Extra warm
      case 'clear':
        return { warmth: -5 }; // Brighter feel
      default:
        return { warmth: 0 };
    }
  }

  /**
   * Clamp parameters to valid ranges
   */
  private static clampParameters(params: SoundscapeParameters): SoundscapeParameters {
    const clamp = (value: number, min: number = 0, max: number = 100) =>
      Math.max(min, Math.min(max, value));

    return {
      ...params,
      intensity: clamp(params.intensity),
      brightness: clamp(params.brightness),
      warmth: clamp(params.warmth),
      complexity: clamp(params.complexity),
      movement: clamp(params.movement),
      masterVolume: clamp(params.masterVolume),
      natureSoundsVolume: clamp(params.natureSoundsVolume),
      musicVolume: clamp(params.musicVolume),
      binauralVolume: clamp(params.binauralVolume),
    };
  }

  /**
   * Generate sound layers based on parameters
   */
  private static generateSoundLayers(
    mode: SoundscapeMode,
    params: SoundscapeParameters
  ): SoundLayer[] {
    const layers: SoundLayer[] = [];

    // Binaural/Isochronic layer
    if (params.binauralBeat) {
      layers.push({
        id: 'binaural',
        name: `${params.binauralBeat}Hz ${this.getBrainwaveName(params.binauralBeat)}`,
        type: 'binaural',
        audioFile: `binaural_${params.binauralBeat}hz.mp3`,
        volume: params.binauralVolume,
        isActive: true,
        fadeInDuration: 3000,
        fadeOutDuration: 2000,
      });
    }

    // Nature sounds layer
    const natureSounds = this.selectNatureSounds(mode, params);
    natureSounds.forEach((sound, index) => {
      layers.push({
        id: `nature_${index}`,
        name: sound.name,
        type: 'nature',
        audioFile: sound.file,
        volume: (params.natureSoundsVolume * sound.volumeMultiplier) / 100,
        isActive: true,
        fadeInDuration: 2000,
        fadeOutDuration: 2000,
      });
    });

    // Ambient music layer (if complexity allows)
    if (params.complexity > 30) {
      layers.push({
        id: 'ambient_music',
        name: 'Ambient Music',
        type: 'music',
        audioFile: this.selectAmbientMusic(mode, params),
        volume: params.musicVolume,
        isActive: params.complexity > 30,
        fadeInDuration: 5000,
        fadeOutDuration: 3000,
      });
    }

    return layers;
  }

  /**
   * Get brainwave name for frequency
   */
  private static getBrainwaveName(frequency: number): string {
    if (frequency <= 4) return 'Delta';
    if (frequency <= 8) return 'Theta';
    if (frequency <= 13) return 'Alpha';
    if (frequency <= 30) return 'Beta';
    return 'Gamma';
  }

  /**
   * Select nature sounds based on mode and parameters
   */
  private static selectNatureSounds(
    mode: SoundscapeMode,
    params: SoundscapeParameters
  ): { name: string; file: string; volumeMultiplier: number }[] {
    const sounds = [];

    if (mode === 'focus' || mode === 'adhd') {
      if (params.warmth > 50) {
        sounds.push({ name: 'Soft Rain', file: 'rain_soft.mp3', volumeMultiplier: 80 });
      } else {
        sounds.push({ name: 'Forest Stream', file: 'stream.mp3', volumeMultiplier: 70 });
      }
    }

    if (mode === 'relax' || mode === 'sleep') {
      sounds.push({ name: 'Ocean Waves', file: 'ocean.mp3', volumeMultiplier: 90 });
      if (params.warmth > 60) {
        sounds.push({ name: 'Crackling Fire', file: 'fire.mp3', volumeMultiplier: 50 });
      }
    }

    if (mode === 'energy') {
      sounds.push({ name: 'Birds & Forest', file: 'birds_forest.mp3', volumeMultiplier: 60 });
    }

    return sounds;
  }

  /**
   * Select ambient music based on mode
   */
  private static selectAmbientMusic(mode: SoundscapeMode, params: SoundscapeParameters): string {
    const musicMap: Record<SoundscapeMode, string[]> = {
      focus: ['ambient_focus_1.mp3', 'ambient_focus_2.mp3'],
      relax: ['ambient_relax_1.mp3', 'ambient_relax_2.mp3'],
      energy: ['ambient_energy_1.mp3'],
      sleep: ['ambient_sleep_1.mp3'],
      adhd: ['ambient_adhd_1.mp3'], // Simpler, more consistent
      custom: ['ambient_focus_1.mp3'],
    };

    const options = musicMap[mode];
    return options[Math.floor(Math.random() * options.length)];
  }

  /**
   * Get environment data
   */
  private static getEnvironmentData(): EnvironmentData {
    const now = new Date();
    const hour = now.getHours();

    let timeOfDay: TimeOfDay;
    if (hour >= 5 && hour < 12) timeOfDay = 'morning';
    else if (hour >= 12 && hour < 17) timeOfDay = 'afternoon';
    else if (hour >= 17 && hour < 21) timeOfDay = 'evening';
    else timeOfDay = 'night';

    const isWorkHours = hour >= 9 && hour < 18;

    return {
      timeOfDay,
      hour,
      isWorkHours,
      location: 'unknown',
    };
  }

  /**
   * Get biometric data from HealthKit/Google Fit
   */
  static async getBiometricData(): Promise<BiometricData> {
    try {
      const data = await AsyncStorage.getItem(this.BIOMETRIC_KEY);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  /**
   * Update biometric data (called from native health integration)
   */
  static async updateBiometricData(data: Partial<BiometricData>): Promise<void> {
    const current = await this.getBiometricData();
    const updated = { ...current, ...data };
    await AsyncStorage.setItem(this.BIOMETRIC_KEY, JSON.stringify(updated));

    // Trigger soundscape adaptation
    if (this.currentSoundscape) {
      await this.adaptToContext('heartRate');
    }
  }

  /**
   * Adapt soundscape to current context
   */
  static async adaptToContext(
    trigger: AdaptationEvent['trigger']
  ): Promise<AdaptiveSoundscape | null> {
    if (!this.currentSoundscape) return null;

    const environment = this.getEnvironmentData();
    const biometrics = await this.getBiometricData();

    const oldParams = { ...this.currentSoundscape.parameters };
    const newParams = this.calculateOptimalParameters(
      this.currentSoundscape.mode,
      environment,
      biometrics
    );

    // Only update if significant change
    const hasSignificantChange = this.hasSignificantParameterChange(oldParams, newParams);

    if (hasSignificantChange) {
      const event: AdaptationEvent = {
        timestamp: Date.now(),
        trigger,
        previousParams: oldParams,
        newParams,
        reason: this.getAdaptationReason(trigger, oldParams, newParams),
      };

      this.currentSoundscape.parameters = newParams;
      this.currentSoundscape.layers = this.generateSoundLayers(
        this.currentSoundscape.mode,
        newParams
      );
      this.currentSoundscape.adaptationHistory.push(event);
      this.currentSoundscape.lastUpdated = Date.now();

      // Keep only last 50 adaptations
      if (this.currentSoundscape.adaptationHistory.length > 50) {
        this.currentSoundscape.adaptationHistory =
          this.currentSoundscape.adaptationHistory.slice(-50);
      }

      await this.saveSoundscape(this.currentSoundscape);
    }

    return this.currentSoundscape;
  }

  /**
   * Check if parameter change is significant
   */
  private static hasSignificantParameterChange(
    old: SoundscapeParameters,
    current: SoundscapeParameters
  ): boolean {
    const threshold = 5; // 5% change threshold
    return (
      Math.abs(old.tempo - current.tempo) > threshold ||
      Math.abs(old.intensity - current.intensity) > threshold ||
      Math.abs(old.brightness - current.brightness) > threshold ||
      Math.abs(old.warmth - current.warmth) > threshold
    );
  }

  /**
   * Get human-readable adaptation reason
   */
  private static getAdaptationReason(
    trigger: AdaptationEvent['trigger'],
    old: Partial<SoundscapeParameters>,
    current: Partial<SoundscapeParameters>
  ): string {
    switch (trigger) {
      case 'heartRate':
        return current.intensity! < old.intensity!
          ? 'Heart rate elevated, calming soundscape'
          : 'Heart rate normal, maintaining focus';
      case 'time':
        return 'Adjusting for time of day';
      case 'weather':
        return 'Adapting to weather conditions';
      case 'stress':
        return 'Responding to stress level changes';
      case 'session_phase':
        return 'Adapting to session phase';
      default:
        return 'Manual adjustment';
    }
  }

  /**
   * Start adaptive updates
   */
  private static startAdaptiveUpdates(): void {
    // Update every 5 minutes
    this.updateInterval = setInterval(() => {
      this.adaptToContext('time');
    }, 5 * 60 * 1000);
  }

  /**
   * Stop adaptive updates
   */
  static stopAdaptiveUpdates(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  /**
   * Save soundscape to storage
   */
  private static async saveSoundscape(soundscape: AdaptiveSoundscape): Promise<void> {
    await AsyncStorage.setItem(this.SOUNDSCAPE_KEY, JSON.stringify(soundscape));
  }

  /**
   * Get current soundscape
   */
  static getCurrentSoundscape(): AdaptiveSoundscape | null {
    return this.currentSoundscape;
  }

  /**
   * Change soundscape mode
   */
  static async changeMode(mode: SoundscapeMode): Promise<AdaptiveSoundscape> {
    this.stopAdaptiveUpdates();
    return this.initialize(mode);
  }
}
