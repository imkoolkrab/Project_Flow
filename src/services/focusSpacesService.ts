/**
 * Focus Spaces Service - Immersive 3D environments for focus
 *
 * Features:
 * - 3D animated environments (coffee shop, library, nature, etc.)
 * - Spatial audio support
 * - Day/night cycle matching real time
 * - Weather effects matching local weather
 * - Seasonal themes
 * - Unlockable premium spaces
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Space types
export type SpaceCategory = 'indoor' | 'outdoor' | 'fantasy' | 'minimal' | 'seasonal';
export type TimeOfDay = 'dawn' | 'morning' | 'afternoon' | 'evening' | 'night';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type WeatherType = 'clear' | 'cloudy' | 'rainy' | 'snowy' | 'foggy' | 'stormy';

export interface SpaceAmbience {
  primarySounds: string[];
  secondarySounds: string[];
  volume: number;
  spatialAudio: boolean;
  musicTrack?: string;
}

export interface SpaceLighting {
  ambientColor: string;
  ambientIntensity: number;
  sunColor: string;
  sunIntensity: number;
  shadowIntensity: number;
  fogColor: string;
  fogDensity: number;
}

export interface SpaceWeatherEffect {
  type: WeatherType;
  intensity: number; // 0-1
  particleCount: number;
  windSpeed: number;
  visibility: number; // 0-1
}

export interface FocusSpace {
  id: string;
  name: string;
  description: string;
  category: SpaceCategory;
  preview: string; // Preview image URL
  icon: string;

  // 3D Scene configuration
  sceneFile: string; // GLB/GLTF file
  cameraPosition: { x: number; y: number; z: number };
  cameraTarget: { x: number; y: number; z: number };

  // Ambience
  ambience: SpaceAmbience;

  // Visual settings
  supportsDayNightCycle: boolean;
  supportsWeather: boolean;
  supportsSeasons: boolean;

  // Lighting presets by time
  lightingPresets: Record<TimeOfDay, SpaceLighting>;

  // Unlock requirements
  unlocked: boolean;
  unlockRequirement?: {
    type: 'level' | 'achievement' | 'purchase' | 'streak';
    value: string | number;
    description: string;
  };

  // Stats
  popularity: number;
  avgSessionLength: number;
  focusBoost: number; // Percentage boost to focus score
}

export interface SpaceSession {
  spaceId: string;
  startTime: Date;
  endTime?: Date;
  timeOfDay: TimeOfDay;
  weather?: WeatherType;
  season: Season;
}

export interface UserSpacePreferences {
  favoriteSpaces: string[];
  autoTimeOfDay: boolean;
  autoWeather: boolean;
  autoSeason: boolean;
  preferredVolume: number;
  spatialAudioEnabled: boolean;
  reducedMotion: boolean;
}

// Built-in focus spaces
export const FOCUS_SPACES: FocusSpace[] = [
  // INDOOR SPACES
  {
    id: 'cozy_cafe',
    name: 'Cozy Café',
    description: 'A warm coffee shop with ambient chatter and espresso machines',
    category: 'indoor',
    preview: 'spaces/cozy_cafe_preview.jpg',
    icon: '☕',
    sceneFile: 'spaces/cozy_cafe.glb',
    cameraPosition: { x: 0, y: 1.6, z: 3 },
    cameraTarget: { x: 0, y: 1.2, z: 0 },
    ambience: {
      primarySounds: ['coffee_shop_ambient', 'espresso_machine'],
      secondarySounds: ['quiet_chatter', 'cup_clinking'],
      volume: 0.4,
      spatialAudio: true,
      musicTrack: 'lofi_cafe',
    },
    supportsDayNightCycle: true,
    supportsWeather: true,
    supportsSeasons: false,
    lightingPresets: {
      dawn: { ambientColor: '#FFE4C4', ambientIntensity: 0.3, sunColor: '#FFA500', sunIntensity: 0.5, shadowIntensity: 0.3, fogColor: '#FFE4C4', fogDensity: 0.02 },
      morning: { ambientColor: '#FFFAF0', ambientIntensity: 0.5, sunColor: '#FFD700', sunIntensity: 0.7, shadowIntensity: 0.4, fogColor: '#FFFFFF', fogDensity: 0.01 },
      afternoon: { ambientColor: '#FFFFFF', ambientIntensity: 0.6, sunColor: '#FFFF00', sunIntensity: 0.8, shadowIntensity: 0.5, fogColor: '#FFFFFF', fogDensity: 0.01 },
      evening: { ambientColor: '#FFD4A8', ambientIntensity: 0.4, sunColor: '#FF6B35', sunIntensity: 0.5, shadowIntensity: 0.4, fogColor: '#FFD4A8', fogDensity: 0.02 },
      night: { ambientColor: '#2F4F4F', ambientIntensity: 0.2, sunColor: '#4169E1', sunIntensity: 0.1, shadowIntensity: 0.2, fogColor: '#1C1C1C', fogDensity: 0.03 },
    },
    unlocked: true,
    popularity: 95,
    avgSessionLength: 45,
    focusBoost: 10,
  },
  {
    id: 'study_library',
    name: 'Grand Library',
    description: 'An elegant library with towering bookshelves and quiet ambiance',
    category: 'indoor',
    preview: 'spaces/library_preview.jpg',
    icon: '📚',
    sceneFile: 'spaces/grand_library.glb',
    cameraPosition: { x: 0, y: 1.5, z: 4 },
    cameraTarget: { x: 0, y: 1.5, z: 0 },
    ambience: {
      primarySounds: ['library_silence', 'page_turning'],
      secondarySounds: ['distant_footsteps', 'clock_ticking'],
      volume: 0.2,
      spatialAudio: true,
    },
    supportsDayNightCycle: true,
    supportsWeather: true,
    supportsSeasons: false,
    lightingPresets: {
      dawn: { ambientColor: '#DEB887', ambientIntensity: 0.3, sunColor: '#DAA520', sunIntensity: 0.4, shadowIntensity: 0.4, fogColor: '#DEB887', fogDensity: 0.01 },
      morning: { ambientColor: '#F5DEB3', ambientIntensity: 0.5, sunColor: '#FFD700', sunIntensity: 0.6, shadowIntensity: 0.5, fogColor: '#FFFFFF', fogDensity: 0.01 },
      afternoon: { ambientColor: '#FAEBD7', ambientIntensity: 0.6, sunColor: '#FFD700', sunIntensity: 0.7, shadowIntensity: 0.5, fogColor: '#FFFFFF', fogDensity: 0.01 },
      evening: { ambientColor: '#D2691E', ambientIntensity: 0.4, sunColor: '#FF8C00', sunIntensity: 0.4, shadowIntensity: 0.4, fogColor: '#D2691E', fogDensity: 0.02 },
      night: { ambientColor: '#8B4513', ambientIntensity: 0.2, sunColor: '#FFD700', sunIntensity: 0.3, shadowIntensity: 0.3, fogColor: '#1C1C1C', fogDensity: 0.02 },
    },
    unlocked: true,
    popularity: 88,
    avgSessionLength: 55,
    focusBoost: 15,
  },
  {
    id: 'japanese_room',
    name: 'Zen Room',
    description: 'A peaceful Japanese-style room with tatami and garden view',
    category: 'indoor',
    preview: 'spaces/zen_room_preview.jpg',
    icon: '🏯',
    sceneFile: 'spaces/japanese_room.glb',
    cameraPosition: { x: 2, y: 0.8, z: 2 },
    cameraTarget: { x: 0, y: 0.5, z: -2 },
    ambience: {
      primarySounds: ['zen_garden', 'wind_chimes'],
      secondarySounds: ['bamboo_water', 'birds_japanese'],
      volume: 0.3,
      spatialAudio: true,
      musicTrack: 'japanese_ambient',
    },
    supportsDayNightCycle: true,
    supportsWeather: true,
    supportsSeasons: true,
    lightingPresets: {
      dawn: { ambientColor: '#FFE4E1', ambientIntensity: 0.4, sunColor: '#FFB6C1', sunIntensity: 0.5, shadowIntensity: 0.3, fogColor: '#FFE4E1', fogDensity: 0.02 },
      morning: { ambientColor: '#FFFFF0', ambientIntensity: 0.6, sunColor: '#FFFFE0', sunIntensity: 0.7, shadowIntensity: 0.4, fogColor: '#FFFFFF', fogDensity: 0.01 },
      afternoon: { ambientColor: '#FFFFFF', ambientIntensity: 0.7, sunColor: '#FFFF00', sunIntensity: 0.8, shadowIntensity: 0.5, fogColor: '#FFFFFF', fogDensity: 0.01 },
      evening: { ambientColor: '#FFE4B5', ambientIntensity: 0.5, sunColor: '#FF7F50', sunIntensity: 0.5, shadowIntensity: 0.4, fogColor: '#FFE4B5', fogDensity: 0.02 },
      night: { ambientColor: '#191970', ambientIntensity: 0.2, sunColor: '#4169E1', sunIntensity: 0.1, shadowIntensity: 0.2, fogColor: '#0D0D2B', fogDensity: 0.03 },
    },
    unlocked: false,
    unlockRequirement: {
      type: 'level',
      value: 10,
      description: 'Reach Level 10 to unlock',
    },
    popularity: 92,
    avgSessionLength: 50,
    focusBoost: 20,
  },

  // OUTDOOR SPACES
  {
    id: 'forest_clearing',
    name: 'Forest Clearing',
    description: 'A serene clearing in an ancient forest with dappled sunlight',
    category: 'outdoor',
    preview: 'spaces/forest_preview.jpg',
    icon: '🌲',
    sceneFile: 'spaces/forest_clearing.glb',
    cameraPosition: { x: 0, y: 1.2, z: 5 },
    cameraTarget: { x: 0, y: 1, z: 0 },
    ambience: {
      primarySounds: ['forest_ambience', 'birds_forest'],
      secondarySounds: ['leaves_rustling', 'distant_stream'],
      volume: 0.5,
      spatialAudio: true,
    },
    supportsDayNightCycle: true,
    supportsWeather: true,
    supportsSeasons: true,
    lightingPresets: {
      dawn: { ambientColor: '#98FB98', ambientIntensity: 0.3, sunColor: '#FFD700', sunIntensity: 0.4, shadowIntensity: 0.4, fogColor: '#98FB98', fogDensity: 0.04 },
      morning: { ambientColor: '#90EE90', ambientIntensity: 0.5, sunColor: '#FFFF00', sunIntensity: 0.6, shadowIntensity: 0.5, fogColor: '#FFFFFF', fogDensity: 0.02 },
      afternoon: { ambientColor: '#ADFF2F', ambientIntensity: 0.6, sunColor: '#FFFF00', sunIntensity: 0.8, shadowIntensity: 0.6, fogColor: '#FFFFFF', fogDensity: 0.01 },
      evening: { ambientColor: '#BDB76B', ambientIntensity: 0.4, sunColor: '#FF8C00', sunIntensity: 0.4, shadowIntensity: 0.4, fogColor: '#BDB76B', fogDensity: 0.03 },
      night: { ambientColor: '#006400', ambientIntensity: 0.15, sunColor: '#4169E1', sunIntensity: 0.1, shadowIntensity: 0.2, fogColor: '#001400', fogDensity: 0.05 },
    },
    unlocked: true,
    popularity: 90,
    avgSessionLength: 40,
    focusBoost: 12,
  },
  {
    id: 'mountain_cabin',
    name: 'Mountain Cabin',
    description: 'A cozy cabin overlooking snowy mountain peaks',
    category: 'outdoor',
    preview: 'spaces/cabin_preview.jpg',
    icon: '🏔️',
    sceneFile: 'spaces/mountain_cabin.glb',
    cameraPosition: { x: 3, y: 1.5, z: 3 },
    cameraTarget: { x: -2, y: 1, z: -5 },
    ambience: {
      primarySounds: ['mountain_wind', 'fireplace_crackling'],
      secondarySounds: ['distant_birds', 'wood_creaking'],
      volume: 0.4,
      spatialAudio: true,
      musicTrack: 'acoustic_guitar',
    },
    supportsDayNightCycle: true,
    supportsWeather: true,
    supportsSeasons: true,
    lightingPresets: {
      dawn: { ambientColor: '#FFF0F5', ambientIntensity: 0.3, sunColor: '#FFB6C1', sunIntensity: 0.5, shadowIntensity: 0.3, fogColor: '#FFF0F5', fogDensity: 0.03 },
      morning: { ambientColor: '#F0FFFF', ambientIntensity: 0.5, sunColor: '#87CEEB', sunIntensity: 0.6, shadowIntensity: 0.4, fogColor: '#FFFFFF', fogDensity: 0.02 },
      afternoon: { ambientColor: '#FFFFFF', ambientIntensity: 0.6, sunColor: '#FFFF00', sunIntensity: 0.7, shadowIntensity: 0.5, fogColor: '#FFFFFF', fogDensity: 0.02 },
      evening: { ambientColor: '#FFA07A', ambientIntensity: 0.4, sunColor: '#FF6347', sunIntensity: 0.5, shadowIntensity: 0.4, fogColor: '#FFA07A', fogDensity: 0.03 },
      night: { ambientColor: '#191970', ambientIntensity: 0.2, sunColor: '#6495ED', sunIntensity: 0.1, shadowIntensity: 0.2, fogColor: '#0D0D2B', fogDensity: 0.04 },
    },
    unlocked: false,
    unlockRequirement: {
      type: 'streak',
      value: 7,
      description: '7-day focus streak to unlock',
    },
    popularity: 85,
    avgSessionLength: 60,
    focusBoost: 18,
  },
  {
    id: 'beach_sunset',
    name: 'Sunset Beach',
    description: 'A tranquil beach at golden hour with gentle waves',
    category: 'outdoor',
    preview: 'spaces/beach_preview.jpg',
    icon: '🏖️',
    sceneFile: 'spaces/beach_sunset.glb',
    cameraPosition: { x: 0, y: 1.2, z: 4 },
    cameraTarget: { x: 0, y: 0.8, z: -10 },
    ambience: {
      primarySounds: ['ocean_waves', 'seagulls'],
      secondarySounds: ['beach_wind', 'distant_boats'],
      volume: 0.5,
      spatialAudio: true,
    },
    supportsDayNightCycle: true,
    supportsWeather: true,
    supportsSeasons: false,
    lightingPresets: {
      dawn: { ambientColor: '#FFE4E1', ambientIntensity: 0.4, sunColor: '#FF69B4', sunIntensity: 0.5, shadowIntensity: 0.3, fogColor: '#FFE4E1', fogDensity: 0.02 },
      morning: { ambientColor: '#87CEEB', ambientIntensity: 0.6, sunColor: '#FFD700', sunIntensity: 0.7, shadowIntensity: 0.4, fogColor: '#FFFFFF', fogDensity: 0.01 },
      afternoon: { ambientColor: '#00CED1', ambientIntensity: 0.7, sunColor: '#FFFF00', sunIntensity: 0.9, shadowIntensity: 0.5, fogColor: '#FFFFFF', fogDensity: 0.01 },
      evening: { ambientColor: '#FF7F50', ambientIntensity: 0.5, sunColor: '#FF4500', sunIntensity: 0.6, shadowIntensity: 0.4, fogColor: '#FF7F50', fogDensity: 0.02 },
      night: { ambientColor: '#000080', ambientIntensity: 0.2, sunColor: '#4169E1', sunIntensity: 0.1, shadowIntensity: 0.2, fogColor: '#000033', fogDensity: 0.03 },
    },
    unlocked: true,
    popularity: 82,
    avgSessionLength: 35,
    focusBoost: 8,
  },

  // FANTASY SPACES
  {
    id: 'space_station',
    name: 'Space Station',
    description: 'An orbital station with stunning Earth views',
    category: 'fantasy',
    preview: 'spaces/space_preview.jpg',
    icon: '🚀',
    sceneFile: 'spaces/space_station.glb',
    cameraPosition: { x: 0, y: 1.5, z: 3 },
    cameraTarget: { x: 0, y: 1.5, z: -5 },
    ambience: {
      primarySounds: ['space_ambient', 'station_hum'],
      secondarySounds: ['computer_beeps', 'air_circulation'],
      volume: 0.3,
      spatialAudio: true,
      musicTrack: 'space_ambient_music',
    },
    supportsDayNightCycle: false,
    supportsWeather: false,
    supportsSeasons: false,
    lightingPresets: {
      dawn: { ambientColor: '#4169E1', ambientIntensity: 0.4, sunColor: '#87CEEB', sunIntensity: 0.6, shadowIntensity: 0.4, fogColor: '#000033', fogDensity: 0.01 },
      morning: { ambientColor: '#4169E1', ambientIntensity: 0.5, sunColor: '#87CEEB', sunIntensity: 0.7, shadowIntensity: 0.4, fogColor: '#000033', fogDensity: 0.01 },
      afternoon: { ambientColor: '#4169E1', ambientIntensity: 0.5, sunColor: '#87CEEB', sunIntensity: 0.7, shadowIntensity: 0.4, fogColor: '#000033', fogDensity: 0.01 },
      evening: { ambientColor: '#4169E1', ambientIntensity: 0.5, sunColor: '#87CEEB', sunIntensity: 0.7, shadowIntensity: 0.4, fogColor: '#000033', fogDensity: 0.01 },
      night: { ambientColor: '#191970', ambientIntensity: 0.3, sunColor: '#4169E1', sunIntensity: 0.5, shadowIntensity: 0.3, fogColor: '#000011', fogDensity: 0.02 },
    },
    unlocked: false,
    unlockRequirement: {
      type: 'achievement',
      value: 'space_explorer',
      description: 'Complete 50 focus sessions',
    },
    popularity: 78,
    avgSessionLength: 45,
    focusBoost: 15,
  },
  {
    id: 'underwater_dome',
    name: 'Underwater Sanctuary',
    description: 'A glass dome beneath the ocean surrounded by marine life',
    category: 'fantasy',
    preview: 'spaces/underwater_preview.jpg',
    icon: '🐠',
    sceneFile: 'spaces/underwater_dome.glb',
    cameraPosition: { x: 0, y: 1.2, z: 2 },
    cameraTarget: { x: 0, y: 1, z: -3 },
    ambience: {
      primarySounds: ['underwater_ambient', 'whale_songs'],
      secondarySounds: ['bubbles', 'distant_sonar'],
      volume: 0.4,
      spatialAudio: true,
      musicTrack: 'ocean_meditation',
    },
    supportsDayNightCycle: true,
    supportsWeather: false,
    supportsSeasons: false,
    lightingPresets: {
      dawn: { ambientColor: '#20B2AA', ambientIntensity: 0.3, sunColor: '#40E0D0', sunIntensity: 0.4, shadowIntensity: 0.2, fogColor: '#008B8B', fogDensity: 0.05 },
      morning: { ambientColor: '#48D1CC', ambientIntensity: 0.5, sunColor: '#00CED1', sunIntensity: 0.6, shadowIntensity: 0.3, fogColor: '#008B8B', fogDensity: 0.04 },
      afternoon: { ambientColor: '#00CED1', ambientIntensity: 0.6, sunColor: '#40E0D0', sunIntensity: 0.7, shadowIntensity: 0.3, fogColor: '#20B2AA', fogDensity: 0.03 },
      evening: { ambientColor: '#008080', ambientIntensity: 0.4, sunColor: '#20B2AA', sunIntensity: 0.4, shadowIntensity: 0.2, fogColor: '#006666', fogDensity: 0.05 },
      night: { ambientColor: '#004040', ambientIntensity: 0.2, sunColor: '#008080', sunIntensity: 0.2, shadowIntensity: 0.1, fogColor: '#002020', fogDensity: 0.06 },
    },
    unlocked: false,
    unlockRequirement: {
      type: 'purchase',
      value: 'premium',
      description: 'Premium subscription required',
    },
    popularity: 88,
    avgSessionLength: 50,
    focusBoost: 20,
  },

  // MINIMAL SPACES
  {
    id: 'void_white',
    name: 'White Void',
    description: 'Pure minimalism - just you and infinite white space',
    category: 'minimal',
    preview: 'spaces/void_white_preview.jpg',
    icon: '⬜',
    sceneFile: 'spaces/void_white.glb',
    cameraPosition: { x: 0, y: 1.5, z: 0 },
    cameraTarget: { x: 0, y: 1.5, z: -5 },
    ambience: {
      primarySounds: ['white_noise_soft'],
      secondarySounds: [],
      volume: 0.1,
      spatialAudio: false,
    },
    supportsDayNightCycle: false,
    supportsWeather: false,
    supportsSeasons: false,
    lightingPresets: {
      dawn: { ambientColor: '#FFFFFF', ambientIntensity: 0.9, sunColor: '#FFFFFF', sunIntensity: 0.1, shadowIntensity: 0.05, fogColor: '#FFFFFF', fogDensity: 0 },
      morning: { ambientColor: '#FFFFFF', ambientIntensity: 0.9, sunColor: '#FFFFFF', sunIntensity: 0.1, shadowIntensity: 0.05, fogColor: '#FFFFFF', fogDensity: 0 },
      afternoon: { ambientColor: '#FFFFFF', ambientIntensity: 0.9, sunColor: '#FFFFFF', sunIntensity: 0.1, shadowIntensity: 0.05, fogColor: '#FFFFFF', fogDensity: 0 },
      evening: { ambientColor: '#FFFFFF', ambientIntensity: 0.9, sunColor: '#FFFFFF', sunIntensity: 0.1, shadowIntensity: 0.05, fogColor: '#FFFFFF', fogDensity: 0 },
      night: { ambientColor: '#F5F5F5', ambientIntensity: 0.8, sunColor: '#FFFFFF', sunIntensity: 0.1, shadowIntensity: 0.05, fogColor: '#F5F5F5', fogDensity: 0 },
    },
    unlocked: true,
    popularity: 65,
    avgSessionLength: 30,
    focusBoost: 5,
  },
  {
    id: 'void_dark',
    name: 'Dark Void',
    description: 'Deep focus in total darkness with subtle accents',
    category: 'minimal',
    preview: 'spaces/void_dark_preview.jpg',
    icon: '⬛',
    sceneFile: 'spaces/void_dark.glb',
    cameraPosition: { x: 0, y: 1.5, z: 0 },
    cameraTarget: { x: 0, y: 1.5, z: -5 },
    ambience: {
      primarySounds: ['deep_ambient'],
      secondarySounds: [],
      volume: 0.15,
      spatialAudio: false,
    },
    supportsDayNightCycle: false,
    supportsWeather: false,
    supportsSeasons: false,
    lightingPresets: {
      dawn: { ambientColor: '#1A1A1A', ambientIntensity: 0.3, sunColor: '#333333', sunIntensity: 0.1, shadowIntensity: 0.1, fogColor: '#000000', fogDensity: 0 },
      morning: { ambientColor: '#1A1A1A', ambientIntensity: 0.3, sunColor: '#333333', sunIntensity: 0.1, shadowIntensity: 0.1, fogColor: '#000000', fogDensity: 0 },
      afternoon: { ambientColor: '#1A1A1A', ambientIntensity: 0.3, sunColor: '#333333', sunIntensity: 0.1, shadowIntensity: 0.1, fogColor: '#000000', fogDensity: 0 },
      evening: { ambientColor: '#1A1A1A', ambientIntensity: 0.3, sunColor: '#333333', sunIntensity: 0.1, shadowIntensity: 0.1, fogColor: '#000000', fogDensity: 0 },
      night: { ambientColor: '#0D0D0D', ambientIntensity: 0.2, sunColor: '#1A1A1A', sunIntensity: 0.05, shadowIntensity: 0.05, fogColor: '#000000', fogDensity: 0 },
    },
    unlocked: true,
    popularity: 70,
    avgSessionLength: 40,
    focusBoost: 8,
  },

  // SEASONAL SPACES
  {
    id: 'autumn_park',
    name: 'Autumn Park',
    description: 'Golden leaves falling in a peaceful city park',
    category: 'seasonal',
    preview: 'spaces/autumn_preview.jpg',
    icon: '🍂',
    sceneFile: 'spaces/autumn_park.glb',
    cameraPosition: { x: 2, y: 1.3, z: 3 },
    cameraTarget: { x: 0, y: 1, z: 0 },
    ambience: {
      primarySounds: ['autumn_wind', 'leaves_falling'],
      secondarySounds: ['distant_traffic', 'birds_autumn'],
      volume: 0.4,
      spatialAudio: true,
    },
    supportsDayNightCycle: true,
    supportsWeather: true,
    supportsSeasons: false,
    lightingPresets: {
      dawn: { ambientColor: '#DEB887', ambientIntensity: 0.3, sunColor: '#FFA500', sunIntensity: 0.4, shadowIntensity: 0.3, fogColor: '#DEB887', fogDensity: 0.03 },
      morning: { ambientColor: '#F4A460', ambientIntensity: 0.5, sunColor: '#FFD700', sunIntensity: 0.6, shadowIntensity: 0.4, fogColor: '#FAEBD7', fogDensity: 0.02 },
      afternoon: { ambientColor: '#DAA520', ambientIntensity: 0.6, sunColor: '#FFD700', sunIntensity: 0.7, shadowIntensity: 0.5, fogColor: '#FFFFFF', fogDensity: 0.01 },
      evening: { ambientColor: '#CD853F', ambientIntensity: 0.4, sunColor: '#FF8C00', sunIntensity: 0.5, shadowIntensity: 0.4, fogColor: '#CD853F', fogDensity: 0.03 },
      night: { ambientColor: '#8B4513', ambientIntensity: 0.2, sunColor: '#4169E1', sunIntensity: 0.1, shadowIntensity: 0.2, fogColor: '#1C1C1C', fogDensity: 0.04 },
    },
    unlocked: true, // Available in autumn months
    popularity: 75,
    avgSessionLength: 35,
    focusBoost: 10,
  },
  {
    id: 'winter_chalet',
    name: 'Winter Chalet',
    description: 'A snowy alpine retreat with a warm fireplace',
    category: 'seasonal',
    preview: 'spaces/winter_preview.jpg',
    icon: '❄️',
    sceneFile: 'spaces/winter_chalet.glb',
    cameraPosition: { x: 2, y: 1.4, z: 3 },
    cameraTarget: { x: -1, y: 1, z: -2 },
    ambience: {
      primarySounds: ['winter_wind', 'fireplace_warm'],
      secondarySounds: ['snow_falling', 'wood_crackling'],
      volume: 0.4,
      spatialAudio: true,
      musicTrack: 'winter_ambient',
    },
    supportsDayNightCycle: true,
    supportsWeather: true,
    supportsSeasons: false,
    lightingPresets: {
      dawn: { ambientColor: '#E6E6FA', ambientIntensity: 0.3, sunColor: '#FFB6C1', sunIntensity: 0.4, shadowIntensity: 0.3, fogColor: '#E6E6FA', fogDensity: 0.04 },
      morning: { ambientColor: '#F0FFFF', ambientIntensity: 0.5, sunColor: '#87CEEB', sunIntensity: 0.6, shadowIntensity: 0.4, fogColor: '#FFFFFF', fogDensity: 0.03 },
      afternoon: { ambientColor: '#FFFFFF', ambientIntensity: 0.6, sunColor: '#FFFAFA', sunIntensity: 0.7, shadowIntensity: 0.4, fogColor: '#FFFFFF', fogDensity: 0.02 },
      evening: { ambientColor: '#B0C4DE', ambientIntensity: 0.4, sunColor: '#FF6347', sunIntensity: 0.4, shadowIntensity: 0.3, fogColor: '#B0C4DE', fogDensity: 0.04 },
      night: { ambientColor: '#191970', ambientIntensity: 0.2, sunColor: '#4169E1', sunIntensity: 0.1, shadowIntensity: 0.2, fogColor: '#0D0D2B', fogDensity: 0.05 },
    },
    unlocked: true, // Available in winter months
    popularity: 80,
    avgSessionLength: 50,
    focusBoost: 15,
  },
];

// Weather effects configuration
export const WEATHER_EFFECTS: Record<WeatherType, SpaceWeatherEffect> = {
  clear: { type: 'clear', intensity: 0, particleCount: 0, windSpeed: 0, visibility: 1 },
  cloudy: { type: 'cloudy', intensity: 0.3, particleCount: 0, windSpeed: 0.2, visibility: 0.9 },
  rainy: { type: 'rainy', intensity: 0.6, particleCount: 5000, windSpeed: 0.4, visibility: 0.7 },
  snowy: { type: 'snowy', intensity: 0.5, particleCount: 3000, windSpeed: 0.3, visibility: 0.75 },
  foggy: { type: 'foggy', intensity: 0.7, particleCount: 0, windSpeed: 0.1, visibility: 0.4 },
  stormy: { type: 'stormy', intensity: 0.9, particleCount: 8000, windSpeed: 0.8, visibility: 0.5 },
};

export class FocusSpacesService {
  private static PREFERENCES_KEY = 'spacePreferences';
  private static UNLOCKED_KEY = 'unlockedSpaces';
  private static SESSIONS_KEY = 'spaceSessions';
  private static currentSession: SpaceSession | null = null;

  /**
   * Get all available spaces
   */
  static async getAllSpaces(): Promise<FocusSpace[]> {
    const unlockedIds = await this.getUnlockedSpaceIds();

    return FOCUS_SPACES.map(space => ({
      ...space,
      unlocked: space.unlocked || unlockedIds.includes(space.id),
    }));
  }

  /**
   * Get spaces by category
   */
  static async getSpacesByCategory(category: SpaceCategory): Promise<FocusSpace[]> {
    const spaces = await this.getAllSpaces();
    return spaces.filter(s => s.category === category);
  }

  /**
   * Get unlocked spaces only
   */
  static async getUnlockedSpaces(): Promise<FocusSpace[]> {
    const spaces = await this.getAllSpaces();
    return spaces.filter(s => s.unlocked);
  }

  /**
   * Get a specific space by ID
   */
  static async getSpace(id: string): Promise<FocusSpace | null> {
    const spaces = await this.getAllSpaces();
    return spaces.find(s => s.id === id) || null;
  }

  /**
   * Unlock a space
   */
  static async unlockSpace(spaceId: string): Promise<boolean> {
    const space = FOCUS_SPACES.find(s => s.id === spaceId);
    if (!space) return false;

    const unlockedIds = await this.getUnlockedSpaceIds();
    if (!unlockedIds.includes(spaceId)) {
      unlockedIds.push(spaceId);
      await AsyncStorage.setItem(this.UNLOCKED_KEY, JSON.stringify(unlockedIds));
    }

    return true;
  }

  /**
   * Get current time of day
   */
  static getCurrentTimeOfDay(): TimeOfDay {
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 8) return 'dawn';
    if (hour >= 8 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 20) return 'evening';
    return 'night';
  }

  /**
   * Get current season
   */
  static getCurrentSeason(): Season {
    const month = new Date().getMonth();

    if (month >= 2 && month <= 4) return 'spring';
    if (month >= 5 && month <= 7) return 'summer';
    if (month >= 8 && month <= 10) return 'autumn';
    return 'winter';
  }

  /**
   * Get lighting for a space based on time
   */
  static getLighting(space: FocusSpace, timeOfDay?: TimeOfDay): SpaceLighting {
    const time = timeOfDay || (space.supportsDayNightCycle ? this.getCurrentTimeOfDay() : 'afternoon');
    return space.lightingPresets[time];
  }

  /**
   * Get weather effect
   */
  static async getWeatherEffect(
    space: FocusSpace,
    weather?: WeatherType
  ): Promise<SpaceWeatherEffect | null> {
    if (!space.supportsWeather) return null;

    const effectiveWeather = weather || await this.fetchLocalWeather();
    return WEATHER_EFFECTS[effectiveWeather];
  }

  /**
   * Fetch local weather (placeholder - needs location API)
   */
  private static async fetchLocalWeather(): Promise<WeatherType> {
    // In a real implementation, this would use a weather API
    // For now, return based on season/time with some randomness
    const season = this.getCurrentSeason();
    const random = Math.random();

    if (season === 'winter') {
      if (random < 0.3) return 'snowy';
      if (random < 0.5) return 'cloudy';
    }

    if (season === 'spring' || season === 'autumn') {
      if (random < 0.2) return 'rainy';
      if (random < 0.4) return 'cloudy';
    }

    if (random < 0.1) return 'foggy';
    return 'clear';
  }

  /**
   * Start a space session
   */
  static async startSession(spaceId: string): Promise<SpaceSession | null> {
    const space = await this.getSpace(spaceId);
    if (!space || !space.unlocked) return null;

    this.currentSession = {
      spaceId,
      startTime: new Date(),
      timeOfDay: space.supportsDayNightCycle ? this.getCurrentTimeOfDay() : 'afternoon',
      weather: space.supportsWeather ? await this.fetchLocalWeather() : undefined,
      season: this.getCurrentSeason(),
    };

    return this.currentSession;
  }

  /**
   * End current session
   */
  static async endSession(): Promise<SpaceSession | null> {
    if (!this.currentSession) return null;

    this.currentSession.endTime = new Date();

    // Save session history
    const sessions = await this.getSessionHistory();
    sessions.push(this.currentSession);

    // Keep last 100 sessions
    const trimmed = sessions.slice(-100);
    await AsyncStorage.setItem(this.SESSIONS_KEY, JSON.stringify(trimmed));

    const completedSession = this.currentSession;
    this.currentSession = null;

    return completedSession;
  }

  /**
   * Get user preferences
   */
  static async getPreferences(): Promise<UserSpacePreferences> {
    try {
      const data = await AsyncStorage.getItem(this.PREFERENCES_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    return {
      favoriteSpaces: [],
      autoTimeOfDay: true,
      autoWeather: true,
      autoSeason: true,
      preferredVolume: 0.5,
      spatialAudioEnabled: true,
      reducedMotion: false,
    };
  }

  /**
   * Update preferences
   */
  static async updatePreferences(prefs: Partial<UserSpacePreferences>): Promise<void> {
    const current = await this.getPreferences();
    const updated = { ...current, ...prefs };
    await AsyncStorage.setItem(this.PREFERENCES_KEY, JSON.stringify(updated));
  }

  /**
   * Toggle favorite space
   */
  static async toggleFavorite(spaceId: string): Promise<boolean> {
    const prefs = await this.getPreferences();
    const index = prefs.favoriteSpaces.indexOf(spaceId);

    if (index === -1) {
      prefs.favoriteSpaces.push(spaceId);
    } else {
      prefs.favoriteSpaces.splice(index, 1);
    }

    await this.updatePreferences(prefs);
    return index === -1; // Returns true if now favorited
  }

  /**
   * Get recommended space based on context
   */
  static async getRecommendedSpace(): Promise<FocusSpace | null> {
    const spaces = await this.getUnlockedSpaces();
    const prefs = await this.getPreferences();
    const timeOfDay = this.getCurrentTimeOfDay();
    const season = this.getCurrentSeason();

    // Score spaces based on context
    const scored = spaces.map(space => {
      let score = space.popularity;

      // Boost favorites
      if (prefs.favoriteSpaces.includes(space.id)) {
        score += 30;
      }

      // Time of day preferences
      if (timeOfDay === 'night' && space.category === 'minimal') {
        score += 15;
      }
      if (timeOfDay === 'morning' && space.category === 'outdoor') {
        score += 10;
      }

      // Season matching
      if (space.category === 'seasonal') {
        if (space.id.includes(season)) {
          score += 25;
        }
      }

      // Focus boost factor
      score += space.focusBoost;

      return { space, score };
    });

    // Sort by score and return top
    scored.sort((a, b) => b.score - a.score);
    return scored[0]?.space || null;
  }

  /**
   * Get space usage statistics
   */
  static async getSpaceStats(spaceId: string): Promise<{
    totalSessions: number;
    totalMinutes: number;
    avgSessionLength: number;
    lastUsed?: Date;
  }> {
    const sessions = await this.getSessionHistory();
    const spaceSessions = sessions.filter(s => s.spaceId === spaceId);

    if (spaceSessions.length === 0) {
      return {
        totalSessions: 0,
        totalMinutes: 0,
        avgSessionLength: 0,
      };
    }

    let totalMinutes = 0;
    spaceSessions.forEach(session => {
      if (session.endTime) {
        const duration = (new Date(session.endTime).getTime() - new Date(session.startTime).getTime()) / 1000 / 60;
        totalMinutes += duration;
      }
    });

    const lastSession = spaceSessions[spaceSessions.length - 1];

    return {
      totalSessions: spaceSessions.length,
      totalMinutes: Math.round(totalMinutes),
      avgSessionLength: Math.round(totalMinutes / spaceSessions.length),
      lastUsed: lastSession ? new Date(lastSession.startTime) : undefined,
    };
  }

  /**
   * Get all categories with counts
   */
  static async getCategoriesWithCounts(): Promise<{
    category: SpaceCategory;
    name: string;
    icon: string;
    totalSpaces: number;
    unlockedSpaces: number;
  }[]> {
    const spaces = await this.getAllSpaces();

    const categories: { category: SpaceCategory; name: string; icon: string }[] = [
      { category: 'indoor', name: 'Indoor', icon: '🏠' },
      { category: 'outdoor', name: 'Outdoor', icon: '🌳' },
      { category: 'fantasy', name: 'Fantasy', icon: '✨' },
      { category: 'minimal', name: 'Minimal', icon: '◻️' },
      { category: 'seasonal', name: 'Seasonal', icon: '🍁' },
    ];

    return categories.map(cat => {
      const categorySpaces = spaces.filter(s => s.category === cat.category);
      return {
        ...cat,
        totalSpaces: categorySpaces.length,
        unlockedSpaces: categorySpaces.filter(s => s.unlocked).length,
      };
    });
  }

  /**
   * Calculate focus boost for current space
   */
  static async getCurrentFocusBoost(): Promise<number> {
    if (!this.currentSession) return 0;

    const space = await this.getSpace(this.currentSession.spaceId);
    return space?.focusBoost || 0;
  }

  // Private helpers

  private static async getUnlockedSpaceIds(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(this.UNLOCKED_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private static async getSessionHistory(): Promise<SpaceSession[]> {
    try {
      const data = await AsyncStorage.getItem(this.SESSIONS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }
}
