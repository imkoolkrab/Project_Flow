/**
 * Immersive Experience Features
 * Next-level visual and audio experiences
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  Modal,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Path, G, Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { LAYOUT } from '../constants/theme';

const { screenWidth: width, screenHeight: height } = LAYOUT;

// ============================================
// TYPES
// ============================================

export type ThemeMode = 'light' | 'dark' | 'auto' | 'focus' | 'zen' | 'night';
export type VisualEffect = 'none' | 'particles' | 'aurora' | 'waves' | 'rain' | 'stars' | 'fire';
export type AmbientScene = 'forest' | 'ocean' | 'mountain' | 'space' | 'cafe' | 'library' | 'garden';

export interface Theme {
  id: string;
  name: string;
  colors: ThemeColors;
  icon: string;
  premium: boolean;
}

export interface ThemeColors {
  background: string;
  surface: string;
  primary: string;
  secondary: string;
  text: string;
  textSecondary: string;
  accent: string;
}

export interface VisualPreset {
  id: string;
  name: string;
  effect: VisualEffect;
  scene?: AmbientScene;
  colors: string[];
  intensity: number;
  icon: string;
  premium: boolean;
}

// ============================================
// THEMES
// ============================================

export const THEMES: Theme[] = [
  {
    id: 'dark',
    name: 'Midnight',
    icon: '🌙',
    premium: false,
    colors: {
      background: '#0a0a0a',
      surface: '#1a1a1a',
      primary: '#6C5CE7',
      secondary: '#a29bfe',
      text: '#ffffff',
      textSecondary: '#888888',
      accent: '#FFD93D',
    },
  },
  {
    id: 'focus',
    name: 'Deep Focus',
    icon: '🎯',
    premium: false,
    colors: {
      background: '#0d1b2a',
      surface: '#1b263b',
      primary: '#00b4d8',
      secondary: '#90e0ef',
      text: '#ffffff',
      textSecondary: '#778da9',
      accent: '#48cae4',
    },
  },
  {
    id: 'zen',
    name: 'Zen Garden',
    icon: '🧘',
    premium: true,
    colors: {
      background: '#1a1a2e',
      surface: '#16213e',
      primary: '#00bf63',
      secondary: '#55efc4',
      text: '#ffffff',
      textSecondary: '#7f8c8d',
      accent: '#00d68f',
    },
  },
  {
    id: 'aurora',
    name: 'Aurora',
    icon: '✨',
    premium: true,
    colors: {
      background: '#0f0c29',
      surface: '#1a1640',
      primary: '#a855f7',
      secondary: '#e879f9',
      text: '#ffffff',
      textSecondary: '#9ca3af',
      accent: '#22d3ee',
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    icon: '🌅',
    premium: true,
    colors: {
      background: '#1f1d36',
      surface: '#3b3460',
      primary: '#ff6b6b',
      secondary: '#ffa502',
      text: '#ffffff',
      textSecondary: '#a8a8a8',
      accent: '#feca57',
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    icon: '🌲',
    premium: true,
    colors: {
      background: '#0b1613',
      surface: '#152821',
      primary: '#2ecc71',
      secondary: '#1abc9c',
      text: '#ffffff',
      textSecondary: '#7f8fa6',
      accent: '#f1c40f',
    },
  },
];

export const VISUAL_PRESETS: VisualPreset[] = [
  { id: 'none', name: 'Clean', effect: 'none', colors: [], intensity: 0, icon: '✨', premium: false },
  { id: 'particles', name: 'Particles', effect: 'particles', colors: ['#6C5CE7', '#a29bfe'], intensity: 0.6, icon: '💫', premium: false },
  { id: 'aurora', name: 'Aurora', effect: 'aurora', colors: ['#22d3ee', '#a855f7', '#ec4899'], intensity: 0.8, icon: '🌌', premium: true },
  { id: 'waves', name: 'Calm Waves', effect: 'waves', colors: ['#00b4d8', '#0077b6'], intensity: 0.5, icon: '🌊', premium: false },
  { id: 'rain', name: 'Rain', effect: 'rain', colors: ['#6b7280', '#9ca3af'], intensity: 0.4, icon: '🌧️', premium: true },
  { id: 'stars', name: 'Starfield', effect: 'stars', colors: ['#fbbf24', '#f59e0b'], intensity: 0.7, icon: '⭐', premium: true },
  { id: 'fire', name: 'Fireplace', effect: 'fire', colors: ['#ff6b35', '#f7931e'], intensity: 0.6, icon: '🔥', premium: true },
];

// ============================================
// ANIMATED BACKGROUND
// ============================================

interface AnimatedBackgroundProps {
  effect: VisualEffect;
  colors: string[];
  intensity: number;
}

export const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({
  effect,
  colors,
  intensity,
}) => {
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; size: number; speed: number }[]>([]);
  const animValues = useRef(Array(20).fill(0).map(() => new Animated.Value(0))).current;

  useEffect(() => {
    if (effect === 'particles' || effect === 'stars') {
      const newParticles = Array(20).fill(0).map((_, i) => ({
        id: i,
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 4 + 2,
        speed: Math.random() * 3000 + 2000,
      }));
      setParticles(newParticles);

      newParticles.forEach((p, i) => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(animValues[i], {
              toValue: 1,
              duration: p.speed,
              easing: Easing.linear,
              useNativeDriver: true,
            }),
            Animated.timing(animValues[i], {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
          ])
        ).start();
      });
    }
  }, [effect]);

  if (effect === 'none') return null;

  if (effect === 'particles' || effect === 'stars') {
    return (
      <View style={styles.backgroundContainer} pointerEvents="none">
        {particles.map((p, i) => (
          <Animated.View
            key={p.id}
            style={[
              styles.particle,
              {
                left: p.x,
                width: p.size,
                height: p.size,
                borderRadius: p.size / 2,
                backgroundColor: effect === 'stars' ? '#fbbf24' : colors[0],
                opacity: intensity,
                transform: [{
                  translateY: animValues[i].interpolate({
                    inputRange: [0, 1],
                    outputRange: [height, -20],
                  }),
                }],
              },
            ]}
          />
        ))}
      </View>
    );
  }

  if (effect === 'aurora') {
    return (
      <View style={styles.backgroundContainer} pointerEvents="none">
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="aurora1" cx="30%" cy="50%" rx="50%" ry="50%">
              <Stop offset="0%" stopColor={colors[0]} stopOpacity={intensity * 0.3} />
              <Stop offset="100%" stopColor={colors[0]} stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="aurora2" cx="70%" cy="40%" rx="40%" ry="60%">
              <Stop offset="0%" stopColor={colors[1]} stopOpacity={intensity * 0.25} />
              <Stop offset="100%" stopColor={colors[1]} stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="aurora3" cx="50%" cy="60%" rx="45%" ry="40%">
              <Stop offset="0%" stopColor={colors[2] || colors[0]} stopOpacity={intensity * 0.2} />
              <Stop offset="100%" stopColor={colors[2] || colors[0]} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width={width} height={height} fill="url(#aurora1)" />
          <Rect x="0" y="0" width={width} height={height} fill="url(#aurora2)" />
          <Rect x="0" y="0" width={width} height={height} fill="url(#aurora3)" />
        </Svg>
      </View>
    );
  }

  if (effect === 'waves') {
    return (
      <View style={styles.backgroundContainer} pointerEvents="none">
        <LinearGradient
          colors={[`${colors[0]}20`, `${colors[1]}10`, 'transparent']}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 1 }}
          end={{ x: 0, y: 0 }}
        />
      </View>
    );
  }

  return null;
};

// ============================================
// THEME SELECTOR
// ============================================

interface ThemeSelectorProps {
  currentTheme: Theme;
  onSelectTheme: (theme: Theme) => void;
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({
  currentTheme,
  onSelectTheme,
}) => {
  return (
    <View style={styles.themeSelectorContainer}>
      <Text style={styles.sectionTitle}>App Theme</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {THEMES.map((theme) => (
          <TouchableOpacity
            key={theme.id}
            style={[
              styles.themeCard,
              currentTheme.id === theme.id && styles.themeCardSelected,
            ]}
            onPress={() => onSelectTheme(theme)}
          >
            <LinearGradient
              colors={[theme.colors.primary, theme.colors.secondary]}
              style={styles.themePreview}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.themeIcon}>{theme.icon}</Text>
            </LinearGradient>
            <Text style={styles.themeName}>{theme.name}</Text>
            {theme.premium && (
              <View style={styles.premiumBadge}>
                <Text style={styles.premiumText}>PRO</Text>
              </View>
            )}
            {currentTheme.id === theme.id && (
              <View style={styles.selectedIndicator}>
                <Ionicons name="checkmark" size={12} color="#fff" />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

// ============================================
// VISUAL EFFECTS SELECTOR
// ============================================

interface VisualEffectsSelectorProps {
  currentPreset: VisualPreset;
  onSelectPreset: (preset: VisualPreset) => void;
}

export const VisualEffectsSelector: React.FC<VisualEffectsSelectorProps> = ({
  currentPreset,
  onSelectPreset,
}) => {
  return (
    <View style={styles.effectsContainer}>
      <Text style={styles.sectionTitle}>Visual Effects</Text>
      <Text style={styles.sectionSubtitle}>Add ambient visuals during focus sessions</Text>

      <View style={styles.effectsGrid}>
        {VISUAL_PRESETS.map((preset) => (
          <TouchableOpacity
            key={preset.id}
            style={[
              styles.effectCard,
              currentPreset.id === preset.id && styles.effectCardSelected,
            ]}
            onPress={() => onSelectPreset(preset)}
          >
            <View style={styles.effectPreview}>
              {preset.colors.length >= 2 ? (
                <LinearGradient
                  colors={preset.colors as [string, string, ...string[]]}
                  style={styles.effectGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.effectIcon}>{preset.icon}</Text>
                </LinearGradient>
              ) : (
                <View style={styles.effectClean}>
                  <Text style={styles.effectIcon}>{preset.icon}</Text>
                </View>
              )}
            </View>
            <Text style={styles.effectName}>{preset.name}</Text>
            {preset.premium && (
              <View style={styles.premiumBadgeSmall}>
                <Ionicons name="star" size={8} color="#FFD93D" />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

// ============================================
// FOCUS SCENE
// ============================================

interface FocusSceneProps {
  scene: AmbientScene;
  isActive: boolean;
}

const AMBIENT_SCENES: Record<AmbientScene, {
  name: string;
  icon: string;
  colors: [string, string, string];
  sounds: string[];
  description: string;
}> = {
  forest: {
    name: 'Forest Retreat',
    icon: '🌲',
    colors: ['#0b1613', '#152821', '#1a3a2f'],
    sounds: ['birds', 'wind', 'leaves'],
    description: 'Peaceful woodland ambiance',
  },
  ocean: {
    name: 'Ocean Waves',
    icon: '🌊',
    colors: ['#0a192f', '#0d3b66', '#1a5276'],
    sounds: ['waves', 'seagulls', 'breeze'],
    description: 'Calming coastal environment',
  },
  mountain: {
    name: 'Mountain Peak',
    icon: '🏔️',
    colors: ['#1a1a2e', '#2d3a4a', '#4a5568'],
    sounds: ['wind', 'eagles', 'stream'],
    description: 'Serene alpine atmosphere',
  },
  space: {
    name: 'Deep Space',
    icon: '🌌',
    colors: ['#0a0a1a', '#1a1a3a', '#2a2a5a'],
    sounds: ['ambient', 'cosmic', 'drone'],
    description: 'Infinite cosmic expanse',
  },
  cafe: {
    name: 'Coffee Shop',
    icon: '☕',
    colors: ['#2c2c2c', '#3a3a3a', '#4a4a4a'],
    sounds: ['chatter', 'coffee', 'music'],
    description: 'Cozy café atmosphere',
  },
  library: {
    name: 'Library',
    icon: '📚',
    colors: ['#1a1a1a', '#2a2a2a', '#3a3a3a'],
    sounds: ['pages', 'clock', 'whispers'],
    description: 'Quiet study environment',
  },
  garden: {
    name: 'Zen Garden',
    icon: '🌸',
    colors: ['#1a1a2e', '#2d3a4a', '#4a5568'],
    sounds: ['water', 'chimes', 'birds'],
    description: 'Tranquil Japanese garden',
  },
};

export const FocusScene: React.FC<FocusSceneProps> = ({ scene, isActive }) => {
  const sceneData = AMBIENT_SCENES[scene];

  if (!isActive) return null;

  return (
    <View style={styles.sceneContainer} pointerEvents="none">
      <LinearGradient
        colors={sceneData.colors}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <View style={styles.sceneOverlay}>
        <Text style={styles.sceneIcon}>{sceneData.icon}</Text>
        <Text style={styles.sceneName}>{sceneData.name}</Text>
      </View>
    </View>
  );
};

// ============================================
// AMBIENT SCENE SELECTOR
// ============================================

interface AmbientSceneSelectorProps {
  currentScene: AmbientScene | null;
  onSelectScene: (scene: AmbientScene | null) => void;
}

export const AmbientSceneSelector: React.FC<AmbientSceneSelectorProps> = ({
  currentScene,
  onSelectScene,
}) => {
  return (
    <View style={styles.scenesContainer}>
      <Text style={styles.sectionTitle}>Ambient Scenes</Text>
      <Text style={styles.sectionSubtitle}>Immersive backgrounds for deep focus</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {/* None option */}
        <TouchableOpacity
          style={[styles.sceneCard, currentScene === null && styles.sceneCardSelected]}
          onPress={() => onSelectScene(null)}
        >
          <View style={styles.scenePreviewNone}>
            <Ionicons name="close-circle" size={32} color="#666" />
          </View>
          <Text style={styles.sceneCardName}>None</Text>
        </TouchableOpacity>

        {Object.entries(AMBIENT_SCENES).map(([key, scene]) => (
          <TouchableOpacity
            key={key}
            style={[styles.sceneCard, currentScene === key && styles.sceneCardSelected]}
            onPress={() => onSelectScene(key as AmbientScene)}
          >
            <LinearGradient
              colors={scene.colors}
              style={styles.scenePreview}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.scenePreviewIcon}>{scene.icon}</Text>
            </LinearGradient>
            <Text style={styles.sceneCardName}>{scene.name}</Text>
            <View style={styles.sceneSounds}>
              {scene.sounds.slice(0, 2).map((sound, i) => (
                <View key={i} style={styles.sceneSoundTag}>
                  <Text style={styles.sceneSoundText}>{sound}</Text>
                </View>
              ))}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

// ============================================
// HAPTIC SETTINGS
// ============================================

interface HapticSettingsProps {
  enabled: boolean;
  intensity: 'light' | 'medium' | 'heavy';
  onToggle: () => void;
  onIntensityChange: (intensity: 'light' | 'medium' | 'heavy') => void;
}

export const HapticSettings: React.FC<HapticSettingsProps> = ({
  enabled,
  intensity,
  onToggle,
  onIntensityChange,
}) => {
  const intensities: ('light' | 'medium' | 'heavy')[] = ['light', 'medium', 'heavy'];

  return (
    <View style={styles.hapticContainer}>
      <View style={styles.hapticHeader}>
        <View style={styles.hapticInfo}>
          <Ionicons name="radio-button-on" size={20} color="#6C5CE7" />
          <Text style={styles.hapticTitle}>Haptic Feedback</Text>
        </View>
        <TouchableOpacity
          style={[styles.hapticToggle, enabled && styles.hapticToggleEnabled]}
          onPress={onToggle}
        >
          <View style={[styles.hapticToggleThumb, enabled && styles.hapticToggleThumbEnabled]} />
        </TouchableOpacity>
      </View>

      {enabled && (
        <View style={styles.hapticIntensity}>
          <Text style={styles.hapticIntensityLabel}>Intensity</Text>
          <View style={styles.hapticButtons}>
            {intensities.map((int) => (
              <TouchableOpacity
                key={int}
                style={[
                  styles.hapticButton,
                  intensity === int && styles.hapticButtonActive,
                ]}
                onPress={() => onIntensityChange(int)}
              >
                <Text style={[
                  styles.hapticButtonText,
                  intensity === int && styles.hapticButtonTextActive,
                ]}>
                  {int.charAt(0).toUpperCase() + int.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

// ============================================
// FOCUS MODE COUNTDOWN
// ============================================

interface FocusModeCountdownProps {
  duration: number; // total seconds
  remaining: number; // remaining seconds
  isActive: boolean;
  visualEffect?: VisualEffect;
  onPause: () => void;
  onEnd: () => void;
}

export const FocusModeCountdown: React.FC<FocusModeCountdownProps> = ({
  duration,
  remaining,
  isActive,
  visualEffect = 'particles',
  onPause,
  onEnd,
}) => {
  const progress = 1 - (remaining / duration);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.02,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 3000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [isActive]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const circumference = 2 * Math.PI * 120;
  const dashOffset = circumference * (1 - progress);

  return (
    <View style={styles.countdownContainer}>
      <AnimatedBackground
        effect={visualEffect}
        colors={['#6C5CE7', '#a29bfe']}
        intensity={0.5}
      />

      <Animated.View
        style={[
          styles.countdownRing,
          { transform: [{ scale: pulseAnim }] },
        ]}
      >
        <Svg width={280} height={280}>
          {/* Background ring */}
          <Circle
            cx={140}
            cy={140}
            r={120}
            stroke="#2a2a2a"
            strokeWidth={8}
            fill="transparent"
          />
          {/* Progress ring */}
          <Circle
            cx={140}
            cy={140}
            r={120}
            stroke="#6C5CE7"
            strokeWidth={8}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            transform="rotate(-90 140 140)"
          />
        </Svg>

        <View style={styles.countdownCenter}>
          <Text style={styles.countdownTime}>{formatTime(remaining)}</Text>
          <Text style={styles.countdownLabel}>
            {isActive ? 'Focusing' : 'Paused'}
          </Text>
        </View>
      </Animated.View>

      <View style={styles.countdownControls}>
        <TouchableOpacity style={styles.controlButton} onPress={onPause}>
          <Ionicons
            name={isActive ? 'pause' : 'play'}
            size={32}
            color="#fff"
          />
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButtonEnd} onPress={onEnd}>
          <Ionicons name="stop" size={28} color="#ff6b6b" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ============================================
// MAIN SETTINGS SCREEN
// ============================================

interface ImmersiveSettingsScreenProps {
  onThemeChange?: (theme: Theme) => void;
  onVisualChange?: (preset: VisualPreset) => void;
  onSceneChange?: (scene: AmbientScene | null) => void;
}

export const ImmersiveSettingsScreen: React.FC<ImmersiveSettingsScreenProps> = ({
  onThemeChange,
  onVisualChange,
  onSceneChange,
}) => {
  const [currentTheme, setCurrentTheme] = useState(THEMES[0]);
  const [currentVisual, setCurrentVisual] = useState(VISUAL_PRESETS[0]);
  const [currentScene, setCurrentScene] = useState<AmbientScene | null>(null);
  const [hapticEnabled, setHapticEnabled] = useState(true);
  const [hapticIntensity, setHapticIntensity] = useState<'light' | 'medium' | 'heavy'>('medium');

  const handleThemeChange = (theme: Theme) => {
    setCurrentTheme(theme);
    onThemeChange?.(theme);
  };

  const handleVisualChange = (preset: VisualPreset) => {
    setCurrentVisual(preset);
    onVisualChange?.(preset);
  };

  const handleSceneChange = (scene: AmbientScene | null) => {
    setCurrentScene(scene);
    onSceneChange?.(scene);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.screenTitle}>Appearance</Text>
      <Text style={styles.screenSubtitle}>Customize your focus experience</Text>

      <ThemeSelector
        currentTheme={currentTheme}
        onSelectTheme={handleThemeChange}
      />

      <VisualEffectsSelector
        currentPreset={currentVisual}
        onSelectPreset={handleVisualChange}
      />

      <AmbientSceneSelector
        currentScene={currentScene}
        onSelectScene={handleSceneChange}
      />

      <HapticSettings
        enabled={hapticEnabled}
        intensity={hapticIntensity}
        onToggle={() => setHapticEnabled(!hapticEnabled)}
        onIntensityChange={setHapticIntensity}
      />

      {/* Preview */}
      <View style={styles.previewSection}>
        <Text style={styles.sectionTitle}>Preview</Text>
        <View style={styles.previewContainer}>
          <LinearGradient
            colors={[currentTheme.colors.background, currentTheme.colors.surface]}
            style={styles.previewGradient}
          >
            {currentVisual.effect !== 'none' && (
              <AnimatedBackground
                effect={currentVisual.effect}
                colors={currentVisual.colors}
                intensity={currentVisual.intensity * 0.5}
              />
            )}
            <View style={styles.previewContent}>
              <Text style={[styles.previewTitle, { color: currentTheme.colors.text }]}>
                25:00
              </Text>
              <Text style={[styles.previewSubtitle, { color: currentTheme.colors.textSecondary }]}>
                Focus Session
              </Text>
              <View style={[styles.previewButton, { backgroundColor: currentTheme.colors.primary }]}>
                <Text style={styles.previewButtonText}>Start Focus</Text>
              </View>
            </View>
          </LinearGradient>
        </View>
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    padding: 16,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  screenSubtitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#888',
    marginBottom: 16,
  },
  // Background
  backgroundContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  particle: {
    position: 'absolute',
  },
  // Theme Selector
  themeSelectorContainer: {
    marginBottom: 24,
  },
  themeCard: {
    width: 90,
    alignItems: 'center',
    marginRight: 12,
    position: 'relative',
  },
  themeCardSelected: {
    transform: [{ scale: 1.05 }],
  },
  themePreview: {
    width: 72,
    height: 72,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  themeIcon: {
    fontSize: 28,
  },
  themeName: {
    fontSize: 12,
    color: '#fff',
    textAlign: 'center',
  },
  premiumBadge: {
    position: 'absolute',
    top: -4,
    right: 4,
    backgroundColor: '#FFD93D',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  premiumText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#000',
  },
  selectedIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Effects
  effectsContainer: {
    marginBottom: 24,
  },
  effectsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  effectCard: {
    width: (width - 56) / 3,
    alignItems: 'center',
    position: 'relative',
  },
  effectCardSelected: {
    transform: [{ scale: 1.05 }],
  },
  effectPreview: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 16,
    marginBottom: 8,
    overflow: 'hidden',
  },
  effectGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  effectClean: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
  },
  effectIcon: {
    fontSize: 28,
  },
  effectName: {
    fontSize: 11,
    color: '#fff',
    textAlign: 'center',
  },
  premiumBadgeSmall: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  // Scenes
  scenesContainer: {
    marginBottom: 24,
  },
  sceneCard: {
    width: 140,
    marginRight: 12,
  },
  sceneCardSelected: {
    borderWidth: 2,
    borderColor: '#6C5CE7',
    borderRadius: 18,
  },
  scenePreview: {
    width: '100%',
    height: 80,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  scenePreviewNone: {
    width: '100%',
    height: 80,
    borderRadius: 16,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  scenePreviewIcon: {
    fontSize: 32,
  },
  sceneCardName: {
    fontSize: 13,
    fontWeight: '500',
    color: '#fff',
    marginBottom: 6,
  },
  sceneSounds: {
    flexDirection: 'row',
    gap: 4,
  },
  sceneSoundTag: {
    backgroundColor: '#2a2a2a',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  sceneSoundText: {
    fontSize: 9,
    color: '#888',
  },
  // Scene Overlay
  sceneContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  sceneOverlay: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 12,
    borderRadius: 12,
  },
  sceneIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  sceneName: {
    fontSize: 11,
    color: '#fff',
  },
  // Haptic
  hapticContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  hapticHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hapticInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hapticTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  hapticToggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#333',
    padding: 2,
  },
  hapticToggleEnabled: {
    backgroundColor: '#6C5CE7',
  },
  hapticToggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#888',
  },
  hapticToggleThumbEnabled: {
    backgroundColor: '#fff',
    transform: [{ translateX: 20 }],
  },
  hapticIntensity: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  hapticIntensityLabel: {
    fontSize: 13,
    color: '#888',
    marginBottom: 12,
  },
  hapticButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  hapticButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
  },
  hapticButtonActive: {
    backgroundColor: '#6C5CE7',
  },
  hapticButtonText: {
    fontSize: 13,
    color: '#888',
  },
  hapticButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  // Countdown
  countdownContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0a0a0a',
  },
  countdownRing: {
    position: 'relative',
  },
  countdownCenter: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countdownTime: {
    fontSize: 56,
    fontWeight: '200',
    color: '#fff',
    fontVariant: ['tabular-nums'],
  },
  countdownLabel: {
    fontSize: 16,
    color: '#888',
    marginTop: 8,
  },
  countdownControls: {
    flexDirection: 'row',
    gap: 24,
    marginTop: 40,
  },
  controlButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#6C5CE7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonEnd: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Preview
  previewSection: {
    marginBottom: 24,
  },
  previewContainer: {
    borderRadius: 20,
    overflow: 'hidden',
    height: 200,
  },
  previewGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewContent: {
    alignItems: 'center',
    zIndex: 1,
  },
  previewTitle: {
    fontSize: 48,
    fontWeight: '200',
  },
  previewSubtitle: {
    fontSize: 14,
    marginTop: 8,
    marginBottom: 20,
  },
  previewButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  previewButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});

export default ImmersiveSettingsScreen;
