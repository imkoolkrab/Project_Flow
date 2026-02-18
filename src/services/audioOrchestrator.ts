/**
 * Audio Orchestrator - Comprehensive Sound Design System
 * Manages all audio layers: UI sounds, ambient sounds, notifications
 *
 * Features:
 * - UI sound effects for interactions
 * - Ambient sound management with cross-fading
 * - Volume ducking during notifications
 * - Spatial audio hints (if available)
 * - Smooth transitions between states
 */

import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================
// SOUND LIBRARY
// ============================================

export enum SoundEffect {
  // Session sounds
  SESSION_START = 'session_start',
  SESSION_COMPLETE = 'session_complete',
  SESSION_PAUSE = 'session_pause',
  SESSION_RESUME = 'session_resume',
  SESSION_CANCEL = 'session_cancel',

  // Timer sounds
  TIMER_TICK = 'timer_tick',
  TIMER_FINAL_TICK = 'timer_final_tick',

  // Achievement sounds
  ACHIEVEMENT_UNLOCK = 'achievement_unlock',
  LEVEL_UP = 'level_up',
  XP_GAIN = 'xp_gain',
  STREAK_MILESTONE = 'streak_milestone',

  // Navigation sounds
  TAB_SWITCH = 'tab_switch',
  MODAL_OPEN = 'modal_open',
  MODAL_CLOSE = 'modal_close',
  BUTTON_TAP = 'button_tap',

  // Feedback sounds
  SUCCESS = 'success',
  WARNING = 'warning',
  ERROR = 'error',

  // Wellness sounds
  BREATH_IN = 'breath_in',
  BREATH_OUT = 'breath_out',
  MEDITATION_BELL = 'meditation_bell',
}

// UI Sound definitions (short, subtle)
const UI_SOUNDS: Record<SoundEffect, { file: string; volume: number; duration: number }> = {
  // Session
  [SoundEffect.SESSION_START]: { file: 'whoosh_up.mp3', volume: 0.4, duration: 600 },
  [SoundEffect.SESSION_COMPLETE]: { file: 'success_chord.mp3', volume: 0.5, duration: 800 },
  [SoundEffect.SESSION_PAUSE]: { file: 'tap_soft.mp3', volume: 0.3, duration: 200 },
  [SoundEffect.SESSION_RESUME]: { file: 'click_up.mp3', volume: 0.3, duration: 200 },
  [SoundEffect.SESSION_CANCEL]: { file: 'whoosh_down.mp3', volume: 0.3, duration: 400 },

  // Timer
  [SoundEffect.TIMER_TICK]: { file: 'tick_subtle.mp3', volume: 0.2, duration: 100 },
  [SoundEffect.TIMER_FINAL_TICK]: { file: 'tick_heavy.mp3', volume: 0.4, duration: 150 },

  // Achievement
  [SoundEffect.ACHIEVEMENT_UNLOCK]: { file: 'achievement.mp3', volume: 0.6, duration: 1000 },
  [SoundEffect.LEVEL_UP]: { file: 'level_up.mp3', volume: 0.6, duration: 1200 },
  [SoundEffect.XP_GAIN]: { file: 'xp_gain.mp3', volume: 0.3, duration: 300 },
  [SoundEffect.STREAK_MILESTONE]: { file: 'streak.mp3', volume: 0.6, duration: 1000 },

  // Navigation
  [SoundEffect.TAB_SWITCH]: { file: 'tick.mp3', volume: 0.2, duration: 100 },
  [SoundEffect.MODAL_OPEN]: { file: 'modal_open.mp3', volume: 0.3, duration: 300 },
  [SoundEffect.MODAL_CLOSE]: { file: 'modal_close.mp3', volume: 0.3, duration: 300 },
  [SoundEffect.BUTTON_TAP]: { file: 'tap.mp3', volume: 0.2, duration: 100 },

  // Feedback
  [SoundEffect.SUCCESS]: { file: 'success.mp3', volume: 0.5, duration: 500 },
  [SoundEffect.WARNING]: { file: 'warning.mp3', volume: 0.4, duration: 400 },
  [SoundEffect.ERROR]: { file: 'error.mp3', volume: 0.4, duration: 400 },

  // Wellness
  [SoundEffect.BREATH_IN]: { file: 'breath_in.mp3', volume: 0.3, duration: 4000 },
  [SoundEffect.BREATH_OUT]: { file: 'breath_out.mp3', volume: 0.3, duration: 4000 },
  [SoundEffect.MEDITATION_BELL]: { file: 'bell.mp3', volume: 0.5, duration: 2000 },
};

// ============================================
// AUDIO CONFIGURATION
// ============================================

interface AudioConfig {
  uiSoundsEnabled: boolean;
  ambientSoundsEnabled: boolean;
  masterVolume: number; // 0-1
  uiVolume: number; // 0-1
  ambientVolume: number; // 0-1
  crossFadeDuration: number; // ms
}

let audioConfig: AudioConfig = {
  uiSoundsEnabled: true,
  ambientSoundsEnabled: true,
  masterVolume: 0.8,
  uiVolume: 1.0,
  ambientVolume: 0.7,
  crossFadeDuration: 3000,
};

// ============================================
// SOUND CACHE
// ============================================

const soundCache = new Map<SoundEffect, Audio.Sound>();
let currentAmbientSound: Audio.Sound | null = null;
let isInitialized = false;

// ============================================
// INITIALIZATION
// ============================================

export async function initializeAudio() {
  if (isInitialized) return;

  try {
    // Configure audio mode
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });

    // Load user preferences
    const prefs = await AsyncStorage.getItem('audioPreferences');
    if (prefs) {
      const parsed = JSON.parse(prefs);
      audioConfig = { ...audioConfig, ...parsed };
    }

    // Preload critical UI sounds for instant playback
    await preloadCriticalSounds();

    isInitialized = true;
    console.log('✅ Audio orchestrator initialized');
  } catch (error) {
    console.error('❌ Audio initialization failed:', error);
  }
}

async function preloadCriticalSounds() {
  const critical = [
    SoundEffect.SESSION_START,
    SoundEffect.SESSION_COMPLETE,
    SoundEffect.BUTTON_TAP,
    SoundEffect.SUCCESS,
  ];

  await Promise.all(
    critical.map(async (effect) => {
      try {
        const { sound } = await Audio.Sound.createAsync(
          { uri: `assets/sounds/${UI_SOUNDS[effect].file}` },
          { shouldPlay: false, volume: 0 }
        );
        soundCache.set(effect, sound);
      } catch (error) {
        // Sound file not found - use silent fallback
        console.warn(`Sound not found: ${effect}`);
      }
    })
  );
}

// ============================================
// UI SOUND PLAYBACK
// ============================================

export async function playSound(effect: SoundEffect) {
  if (!audioConfig.uiSoundsEnabled) return;

  try {
    const soundConfig = UI_SOUNDS[effect];
    let sound = soundCache.get(effect);

    if (!sound) {
      // Load on demand
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: `assets/sounds/${soundConfig.file}` },
        {
          shouldPlay: false,
          volume: soundConfig.volume * audioConfig.uiVolume * audioConfig.masterVolume,
        }
      );
      sound = newSound;
      soundCache.set(effect, sound);
    }

    // Set volume
    await sound.setVolumeAsync(soundConfig.volume * audioConfig.uiVolume * audioConfig.masterVolume);

    // Play
    await sound.replayAsync();
  } catch (error) {
    // Fail silently - audio is not critical
    console.warn(`Failed to play sound: ${effect}`, error);
  }
}

// ============================================
// AMBIENT SOUND MANAGEMENT
// ============================================

export async function playAmbientSound(soundId: string, volume?: number) {
  if (!audioConfig.ambientSoundsEnabled) return;

  try {
    // Cross-fade out current sound
    if (currentAmbientSound) {
      await crossFadeOut(currentAmbientSound, audioConfig.crossFadeDuration);
      await currentAmbientSound.unloadAsync();
      currentAmbientSound = null;
    }

    // Load and play new sound
    const { sound } = await Audio.Sound.createAsync(
      { uri: `assets/sounds/ambient/${soundId}.mp3` },
      {
        shouldPlay: true,
        isLooping: true,
        volume: 0, // Start silent for cross-fade
      }
    );

    currentAmbientSound = sound;

    // Cross-fade in
    const targetVolume = (volume ?? audioConfig.ambientVolume) * audioConfig.masterVolume;
    await crossFadeIn(sound, targetVolume, audioConfig.crossFadeDuration);
  } catch (error) {
    console.error('Failed to play ambient sound:', error);
  }
}

export async function stopAmbientSound() {
  if (currentAmbientSound) {
    await crossFadeOut(currentAmbientSound, audioConfig.crossFadeDuration);
    await currentAmbientSound.unloadAsync();
    currentAmbientSound = null;
  }
}

export async function setAmbientVolume(volume: number) {
  if (currentAmbientSound) {
    await currentAmbientSound.setVolumeAsync(volume * audioConfig.masterVolume);
  }
  audioConfig.ambientVolume = volume;
  await saveAudioPreferences();
}

// ============================================
// CROSS-FADE UTILITIES
// ============================================

async function crossFadeIn(sound: Audio.Sound, targetVolume: number, duration: number) {
  const steps = 20;
  const stepDuration = duration / steps;
  const volumeStep = targetVolume / steps;

  for (let i = 0; i <= steps; i++) {
    await sound.setVolumeAsync(volumeStep * i);
    await new Promise((resolve) => setTimeout(resolve, stepDuration));
  }
}

async function crossFadeOut(sound: Audio.Sound, duration: number) {
  const status = await sound.getStatusAsync();
  if (!status.isLoaded) return;

  const currentVolume = status.volume || 0;
  const steps = 20;
  const stepDuration = duration / steps;
  const volumeStep = currentVolume / steps;

  for (let i = steps; i >= 0; i--) {
    await sound.setVolumeAsync(volumeStep * i);
    await new Promise((resolve) => setTimeout(resolve, stepDuration));
  }
}

// ============================================
// VOLUME DUCKING (for notifications)
// ============================================

let originalAmbientVolume = 0;

export async function duckAmbientVolume() {
  if (currentAmbientSound) {
    const status = await currentAmbientSound.getStatusAsync();
    if (status.isLoaded) {
      originalAmbientVolume = status.volume || 0;
      await currentAmbientSound.setVolumeAsync(originalAmbientVolume * 0.3); // -12dB
    }
  }
}

export async function restoreAmbientVolume() {
  if (currentAmbientSound && originalAmbientVolume > 0) {
    await currentAmbientSound.setVolumeAsync(originalAmbientVolume);
  }
}

// ============================================
// CONFIGURATION
// ============================================

export function setUISoundsEnabled(enabled: boolean) {
  audioConfig.uiSoundsEnabled = enabled;
  saveAudioPreferences();
}

export function setAmbientSoundsEnabled(enabled: boolean) {
  audioConfig.ambientSoundsEnabled = enabled;
  if (!enabled && currentAmbientSound) {
    stopAmbientSound();
  }
  saveAudioPreferences();
}

export function setMasterVolume(volume: number) {
  audioConfig.masterVolume = Math.max(0, Math.min(1, volume));
  if (currentAmbientSound) {
    currentAmbientSound.setVolumeAsync(audioConfig.ambientVolume * audioConfig.masterVolume);
  }
  saveAudioPreferences();
}

export function setUIVolume(volume: number) {
  audioConfig.uiVolume = Math.max(0, Math.min(1, volume));
  saveAudioPreferences();
}

export function getAudioConfig(): AudioConfig {
  return { ...audioConfig };
}

async function saveAudioPreferences() {
  try {
    await AsyncStorage.setItem('audioPreferences', JSON.stringify(audioConfig));
  } catch (error) {
    console.error('Failed to save audio preferences:', error);
  }
}

// ============================================
// CLEANUP
// ============================================

export async function cleanupAudio() {
  // Stop ambient sound
  if (currentAmbientSound) {
    await currentAmbientSound.stopAsync();
    await currentAmbientSound.unloadAsync();
    currentAmbientSound = null;
  }

  // Unload cached sounds
  for (const [, sound] of soundCache) {
    await sound.unloadAsync();
  }
  soundCache.clear();

  isInitialized = false;
}

// ============================================
// CONVENIENCE FUNCTIONS
// ============================================

export const AudioOrchestrator = {
  // Initialize
  initialize: initializeAudio,
  cleanup: cleanupAudio,

  // UI Sounds
  play: playSound,

  // Session sounds
  sessionStart: () => playSound(SoundEffect.SESSION_START),
  sessionComplete: () => playSound(SoundEffect.SESSION_COMPLETE),
  sessionPause: () => playSound(SoundEffect.SESSION_PAUSE),
  sessionResume: () => playSound(SoundEffect.SESSION_RESUME),
  sessionCancel: () => playSound(SoundEffect.SESSION_CANCEL),

  // Timer sounds
  timerTick: () => playSound(SoundEffect.TIMER_TICK),
  timerFinalTick: () => playSound(SoundEffect.TIMER_FINAL_TICK),

  // Achievement sounds
  achievementUnlock: () => playSound(SoundEffect.ACHIEVEMENT_UNLOCK),
  levelUp: () => playSound(SoundEffect.LEVEL_UP),
  xpGain: () => playSound(SoundEffect.XP_GAIN),
  streakMilestone: () => playSound(SoundEffect.STREAK_MILESTONE),

  // Navigation sounds
  tabSwitch: () => playSound(SoundEffect.TAB_SWITCH),
  modalOpen: () => playSound(SoundEffect.MODAL_OPEN),
  modalClose: () => playSound(SoundEffect.MODAL_CLOSE),
  buttonTap: () => playSound(SoundEffect.BUTTON_TAP),

  // Feedback sounds
  success: () => playSound(SoundEffect.SUCCESS),
  warning: () => playSound(SoundEffect.WARNING),
  error: () => playSound(SoundEffect.ERROR),

  // Wellness sounds
  breathIn: () => playSound(SoundEffect.BREATH_IN),
  breathOut: () => playSound(SoundEffect.BREATH_OUT),
  meditationBell: () => playSound(SoundEffect.MEDITATION_BELL),

  // Ambient sounds
  playAmbient: playAmbientSound,
  stopAmbient: stopAmbientSound,
  setAmbientVolume,

  // Volume management
  duck: duckAmbientVolume,
  restore: restoreAmbientVolume,

  // Configuration
  setUISoundsEnabled,
  setAmbientSoundsEnabled,
  setMasterVolume,
  setUIVolume,
  getConfig: getAudioConfig,
};

// Default export
export default AudioOrchestrator;

// ============================================
// REACT HOOK
// ============================================

import { useEffect, useState } from 'react';

export function useAudio() {
  const [config, setConfig] = useState<AudioConfig>(audioConfig);

  useEffect(() => {
    initializeAudio();

    return () => {
      cleanupAudio();
    };
  }, []);

  const updateConfig = () => {
    setConfig(getAudioConfig());
  };

  return {
    config,
    audio: AudioOrchestrator,
    refresh: updateConfig,
  };
}
