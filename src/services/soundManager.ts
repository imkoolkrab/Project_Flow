/**
 * Sound Manager - Ambient Sounds for Focus Sessions
 *
 * Manages background sounds during focus sessions
 */

import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type SoundType =
  | 'rain'
  | 'cafe'
  | 'forest'
  | 'ocean'
  | 'white-noise'
  | 'brown-noise'
  | 'pink-noise'
  | 'lofi'
  | 'classical'
  | 'nature'
  | 'fire'
  | 'stream'
  | 'none';

export interface AmbientSound {
  id: SoundType;
  name: string;
  description: string;
  icon: string;
  category: 'nature' | 'noise' | 'music' | 'urban';
  premium?: boolean;
  color: string;
}

export const AMBIENT_SOUNDS: AmbientSound[] = [
  {
    id: 'none',
    name: 'Silence',
    description: 'Pure focus, no sounds',
    icon: 'volume-mute',
    category: 'nature',
    color: '#8E8E93',
  },
  {
    id: 'rain',
    name: 'Rain',
    description: 'Gentle rainfall',
    icon: 'rainy',
    category: 'nature',
    color: '#007AFF',
  },
  {
    id: 'ocean',
    name: 'Ocean Waves',
    description: 'Calming ocean waves',
    icon: 'water',
    category: 'nature',
    color: '#5AC8FA',
  },
  {
    id: 'forest',
    name: 'Forest',
    description: 'Birds and rustling leaves',
    icon: 'leaf',
    category: 'nature',
    color: '#34C759',
  },
  {
    id: 'stream',
    name: 'Stream',
    description: 'Flowing water',
    icon: 'water-outline',
    category: 'nature',
    color: '#30B0C7',
  },
  {
    id: 'fire',
    name: 'Fireplace',
    description: 'Crackling fire',
    icon: 'flame',
    category: 'nature',
    color: '#FF9500',
  },
  {
    id: 'cafe',
    name: 'Coffee Shop',
    description: 'Ambient cafe sounds',
    icon: 'cafe',
    category: 'urban',
    color: '#A2845E',
  },
  {
    id: 'white-noise',
    name: 'White Noise',
    description: 'Pure white noise',
    icon: 'radio',
    category: 'noise',
    color: '#C7C7CC',
  },
  {
    id: 'brown-noise',
    name: 'Brown Noise',
    description: 'Deep, bass-heavy noise',
    icon: 'radio-outline',
    category: 'noise',
    color: '#8E6C4A',
  },
  {
    id: 'pink-noise',
    name: 'Pink Noise',
    description: 'Balanced frequency noise',
    icon: 'radio',
    category: 'noise',
    color: '#FF2D55',
  },
  {
    id: 'lofi',
    name: 'Lo-fi Beats',
    description: 'Chill study music',
    icon: 'musical-notes',
    category: 'music',
    premium: true,
    color: '#AF52DE',
  },
  {
    id: 'classical',
    name: 'Classical',
    description: 'Peaceful classical music',
    icon: 'musical-note',
    category: 'music',
    premium: true,
    color: '#5856D6',
  },
];

class SoundManager {
  private sound: Audio.Sound | null = null;
  private currentSound: SoundType = 'none';
  private volume: number = 0.5;
  private isPlaying: boolean = false;

  async initialize() {
    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        shouldDuckAndroid: true,
      });
    } catch (error) {
      console.error('Audio initialization error:', error);
    }
  }

  async loadSound(soundType: SoundType) {
    if (soundType === 'none') {
      await this.stop();
      return;
    }

    try {
      // Unload previous sound
      if (this.sound) {
        await this.sound.unloadAsync();
      }

      // In production, these would be actual audio files
      // For now, we'll use a placeholder approach
      const soundUrls: Record<SoundType, string> = {
        'none': '',
        'rain': 'https://example.com/sounds/rain.mp3',
        'cafe': 'https://example.com/sounds/cafe.mp3',
        'forest': 'https://example.com/sounds/forest.mp3',
        'ocean': 'https://example.com/sounds/ocean.mp3',
        'white-noise': 'https://example.com/sounds/white-noise.mp3',
        'brown-noise': 'https://example.com/sounds/brown-noise.mp3',
        'pink-noise': 'https://example.com/sounds/pink-noise.mp3',
        'lofi': 'https://example.com/sounds/lofi.mp3',
        'classical': 'https://example.com/sounds/classical.mp3',
        'nature': 'https://example.com/sounds/nature.mp3',
        'fire': 'https://example.com/sounds/fire.mp3',
        'stream': 'https://example.com/sounds/stream.mp3',
      };

      // Load new sound
      const { sound } = await Audio.Sound.createAsync(
        { uri: soundUrls[soundType] },
        {
          shouldPlay: false,
          volume: this.volume,
          isLooping: true,
        }
      );

      this.sound = sound;
      this.currentSound = soundType;
    } catch (error) {
      console.error('Sound loading error:', error);
    }
  }

  async play(soundType?: SoundType) {
    if (soundType && soundType !== this.currentSound) {
      await this.loadSound(soundType);
    }

    if (this.sound && !this.isPlaying) {
      try {
        await this.sound.playAsync();
        this.isPlaying = true;
      } catch (error) {
        console.error('Sound play error:', error);
      }
    }
  }

  async pause() {
    if (this.sound && this.isPlaying) {
      try {
        await this.sound.pauseAsync();
        this.isPlaying = false;
      } catch (error) {
        console.error('Sound pause error:', error);
      }
    }
  }

  async stop() {
    if (this.sound) {
      try {
        await this.sound.stopAsync();
        await this.sound.unloadAsync();
        this.sound = null;
        this.isPlaying = false;
        this.currentSound = 'none';
      } catch (error) {
        console.error('Sound stop error:', error);
      }
    }
  }

  async setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.sound) {
      try {
        await this.sound.setVolumeAsync(this.volume);
      } catch (error) {
        console.error('Volume set error:', error);
      }
    }
  }

  getVolume(): number {
    return this.volume;
  }

  getCurrentSound(): SoundType {
    return this.currentSound;
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  // Persistence
  async savePreferences() {
    try {
      await AsyncStorage.setItem('soundPreferences', JSON.stringify({
        currentSound: this.currentSound,
        volume: this.volume,
      }));
    } catch (error) {
      console.error('Save preferences error:', error);
    }
  }

  async loadPreferences() {
    try {
      const prefs = await AsyncStorage.getItem('soundPreferences');
      if (prefs) {
        const { currentSound, volume } = JSON.parse(prefs);
        this.currentSound = currentSound;
        this.volume = volume;
      }
    } catch (error) {
      console.error('Load preferences error:', error);
    }
  }
}

// Singleton instance
export const soundManager = new SoundManager();
