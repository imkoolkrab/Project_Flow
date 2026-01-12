// Ambient sound types and configurations
// Note: In production, these would link to actual audio files

export interface AmbientSound {
  id: string;
  name: string;
  icon: string;
  category: 'nature' | 'urban' | 'music' | 'white-noise';
  description: string;
  premium: boolean;
}

export const AMBIENT_SOUNDS: AmbientSound[] = [
  // Nature sounds
  {
    id: 'rain',
    name: 'Gentle Rain',
    icon: '🌧️',
    category: 'nature',
    description: 'Soft rainfall on leaves',
    premium: false,
  },
  {
    id: 'forest',
    name: 'Forest',
    icon: '🌲',
    category: 'nature',
    description: 'Birds and rustling leaves',
    premium: false,
  },
  {
    id: 'ocean',
    name: 'Ocean Waves',
    icon: '🌊',
    category: 'nature',
    description: 'Calming beach waves',
    premium: false,
  },
  {
    id: 'thunderstorm',
    name: 'Thunderstorm',
    icon: '⛈️',
    category: 'nature',
    description: 'Distant thunder and rain',
    premium: true,
  },
  {
    id: 'fireplace',
    name: 'Fireplace',
    icon: '🔥',
    category: 'nature',
    description: 'Crackling wood fire',
    premium: true,
  },
  {
    id: 'waterfall',
    name: 'Waterfall',
    icon: '💧',
    category: 'nature',
    description: 'Rushing water sounds',
    premium: true,
  },

  // Urban sounds
  {
    id: 'cafe',
    name: 'Coffee Shop',
    icon: '☕',
    category: 'urban',
    description: 'Ambient cafe chatter',
    premium: false,
  },
  {
    id: 'library',
    name: 'Library',
    icon: '📚',
    category: 'urban',
    description: 'Quiet study ambiance',
    premium: false,
  },
  {
    id: 'train',
    name: 'Train Journey',
    icon: '🚂',
    category: 'urban',
    description: 'Rhythmic train on tracks',
    premium: true,
  },

  // White noise
  {
    id: 'white-noise',
    name: 'White Noise',
    icon: '📻',
    category: 'white-noise',
    description: 'Pure white noise',
    premium: false,
  },
  {
    id: 'pink-noise',
    name: 'Pink Noise',
    icon: '🎧',
    category: 'white-noise',
    description: 'Softer frequency noise',
    premium: false,
  },
  {
    id: 'brown-noise',
    name: 'Brown Noise',
    icon: '🔊',
    category: 'white-noise',
    description: 'Deep, rumbling noise',
    premium: true,
  },

  // Music
  {
    id: 'lo-fi',
    name: 'Lo-Fi Beats',
    icon: '🎵',
    category: 'music',
    description: 'Chill study beats',
    premium: true,
  },
  {
    id: 'classical',
    name: 'Classical',
    icon: '🎻',
    category: 'music',
    description: 'Calm classical music',
    premium: true,
  },
  {
    id: 'ambient',
    name: 'Ambient',
    icon: '🎹',
    category: 'music',
    description: 'Atmospheric soundscapes',
    premium: true,
  },
];

// Ambient sound service class
class AmbientSoundService {
  private currentSound: string | null = null;
  private volume: number = 0.5;
  private isPlaying: boolean = false;

  // Get available sounds (free or all if premium)
  getAvailableSounds(isPremium: boolean = false): AmbientSound[] {
    if (isPremium) return AMBIENT_SOUNDS;
    return AMBIENT_SOUNDS.filter(s => !s.premium);
  }

  // Get sounds by category
  getSoundsByCategory(category: AmbientSound['category']): AmbientSound[] {
    return AMBIENT_SOUNDS.filter(s => s.category === category);
  }

  // Play a sound (placeholder - would integrate with expo-av in production)
  async play(soundId: string): Promise<void> {
    console.log(`Playing ambient sound: ${soundId}`);
    this.currentSound = soundId;
    this.isPlaying = true;
    // In production: Load and play audio file using expo-av
  }

  // Pause current sound
  async pause(): Promise<void> {
    console.log('Pausing ambient sound');
    this.isPlaying = false;
    // In production: Pause audio playback
  }

  // Stop and unload
  async stop(): Promise<void> {
    console.log('Stopping ambient sound');
    this.currentSound = null;
    this.isPlaying = false;
    // In production: Stop and unload audio
  }

  // Set volume (0-1)
  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    console.log(`Volume set to: ${this.volume}`);
    // In production: Update audio volume
  }

  // Get current state
  getState() {
    return {
      currentSound: this.currentSound,
      volume: this.volume,
      isPlaying: this.isPlaying,
    };
  }

  // Check if a specific sound is playing
  isPlayingSound(soundId: string): boolean {
    return this.currentSound === soundId && this.isPlaying;
  }
}

export const ambientSoundService = new AmbientSoundService();

// Sound categories for UI
export const SOUND_CATEGORIES = [
  { id: 'nature', name: 'Nature', icon: '🌿' },
  { id: 'urban', name: 'Urban', icon: '🏙️' },
  { id: 'white-noise', name: 'White Noise', icon: '📻' },
  { id: 'music', name: 'Music', icon: '🎵' },
] as const;
