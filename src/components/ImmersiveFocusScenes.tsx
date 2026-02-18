/**
 * Immersive Focus Scenes - Premium Visual Environments
 *
 * Features:
 * - Stunning animated backgrounds (Forest, Ocean, Space, Mountain, City)
 * - Particle effects for atmosphere
 * - Time-of-day variations
 * - Weather effects (rain, snow, aurora)
 * - Seamless transitions between scenes
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Modal,
  Platform,
  Easing,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS, FONT_SIZES, BRAND } from '../constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Scene Types
export type SceneId = 'forest' | 'ocean' | 'space' | 'mountain' | 'city' | 'aurora' | 'zen_garden' | 'cozy_cabin';
export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';
export type WeatherEffect = 'none' | 'rain' | 'snow' | 'fog' | 'stars' | 'fireflies';

interface SceneConfig {
  id: SceneId;
  name: string;
  description: string;
  emoji: string;
  gradients: Record<TimeOfDay, [string, string, string, string]>;
  particles: ParticleConfig;
  ambientColor: string;
  premium: boolean;
}

interface ParticleConfig {
  type: 'leaves' | 'bubbles' | 'stars' | 'snow' | 'fireflies' | 'sakura' | 'rain' | 'dust';
  count: number;
  speed: number;
  size: [number, number];
  colors: string[];
}

// Scene Configurations
const SCENES: Record<SceneId, SceneConfig> = {
  forest: {
    id: 'forest',
    name: 'Enchanted Forest',
    description: 'Deep woods with floating leaves',
    emoji: '🌲',
    gradients: {
      dawn: ['#2d1f3d', '#4a3d6b', '#7b6b9d', '#d4a7c8'],
      day: ['#1a3a1a', '#2d5a2d', '#4a8a4a', '#7dba7d'],
      dusk: ['#2d1f1f', '#5a3030', '#8a5050', '#d48080'],
      night: ['#0a0f14', '#1a2a3a', '#2a4050', '#3a5060'],
    },
    particles: {
      type: 'leaves',
      count: 20,
      speed: 2,
      size: [15, 30],
      colors: ['#4a8a4a', '#7dba7d', '#a8d4a8', '#d4f0d4'],
    },
    ambientColor: '#4a8a4a',
    premium: false,
  },
  ocean: {
    id: 'ocean',
    name: 'Ocean Depths',
    description: 'Calm waters with gentle waves',
    emoji: '🌊',
    gradients: {
      dawn: ['#1a2a4a', '#2d4a7a', '#4a7aaa', '#7aaada'],
      day: ['#004080', '#0066b3', '#0099e6', '#33ccff'],
      dusk: ['#2d1f4a', '#5a3080', '#8a50b0', '#ba80e0'],
      night: ['#000a14', '#001a2a', '#002a4a', '#003a6a'],
    },
    particles: {
      type: 'bubbles',
      count: 25,
      speed: 1.5,
      size: [5, 20],
      colors: ['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.5)', 'rgba(100,200,255,0.3)'],
    },
    ambientColor: '#0099e6',
    premium: false,
  },
  space: {
    id: 'space',
    name: 'Cosmic Void',
    description: 'Stars and nebulae',
    emoji: '🌌',
    gradients: {
      dawn: ['#1a0a2a', '#2d1a4a', '#4a2a6a', '#6a3a8a'],
      day: ['#0a0014', '#1a0a2a', '#2a1a4a', '#3a2a6a'],
      dusk: ['#2a0a1a', '#4a1a2a', '#6a2a4a', '#8a3a6a'],
      night: ['#000000', '#0a0014', '#140028', '#1e003c'],
    },
    particles: {
      type: 'stars',
      count: 100,
      speed: 0.5,
      size: [1, 4],
      colors: ['#ffffff', '#ffffcc', '#ccccff', '#ffcccc'],
    },
    ambientColor: '#6a3a8a',
    premium: true,
  },
  mountain: {
    id: 'mountain',
    name: 'Alpine Peak',
    description: 'Majestic mountains with mist',
    emoji: '⛰️',
    gradients: {
      dawn: ['#3d2a4a', '#6a4a7a', '#9a7aaa', '#dab0da'],
      day: ['#4a5a6a', '#7a8a9a', '#aabbcc', '#ddeeff'],
      dusk: ['#4a3020', '#7a5040', '#aa7060', '#da9080'],
      night: ['#1a1a2a', '#2a2a4a', '#3a3a5a', '#4a4a6a'],
    },
    particles: {
      type: 'dust',
      count: 15,
      speed: 0.8,
      size: [2, 6],
      colors: ['rgba(255,255,255,0.2)', 'rgba(200,200,220,0.3)'],
    },
    ambientColor: '#7a8a9a',
    premium: false,
  },
  city: {
    id: 'city',
    name: 'Night City',
    description: 'Urban skyline with neon lights',
    emoji: '🌃',
    gradients: {
      dawn: ['#2a2030', '#4a3050', '#6a5080', '#9a80b0'],
      day: ['#3a3a4a', '#5a5a6a', '#7a7a8a', '#9a9aaa'],
      dusk: ['#1a1020', '#3a2040', '#5a3060', '#7a4080'],
      night: ['#0a0810', '#1a1020', '#2a1830', '#3a2040'],
    },
    particles: {
      type: 'dust',
      count: 30,
      speed: 1,
      size: [1, 3],
      colors: ['#ff00ff', '#00ffff', '#ffff00', '#ff6600'],
    },
    ambientColor: '#ff00ff',
    premium: true,
  },
  aurora: {
    id: 'aurora',
    name: 'Northern Lights',
    description: 'Dancing aurora borealis',
    emoji: '✨',
    gradients: {
      dawn: ['#0a1a2a', '#1a3a5a', '#2a6a8a', '#4a9aba'],
      day: ['#0a2030', '#1a4060', '#2a6090', '#4a80b0'],
      dusk: ['#1a1030', '#3a2060', '#5a3090', '#7a40b0'],
      night: ['#000a14', '#001a28', '#002a3c', '#003a50'],
    },
    particles: {
      type: 'stars',
      count: 60,
      speed: 0.3,
      size: [1, 3],
      colors: ['#00ff88', '#00ffcc', '#00ccff', '#8800ff'],
    },
    ambientColor: '#00ff88',
    premium: true,
  },
  zen_garden: {
    id: 'zen_garden',
    name: 'Zen Garden',
    description: 'Peaceful Japanese garden',
    emoji: '🎋',
    gradients: {
      dawn: ['#3a2a30', '#5a4a50', '#8a7a80', '#baa0a8'],
      day: ['#4a5040', '#6a7060', '#8a9080', '#aab0a0'],
      dusk: ['#4a3030', '#6a5050', '#8a7070', '#aa9090'],
      night: ['#1a1a20', '#2a2a30', '#3a3a40', '#4a4a50'],
    },
    particles: {
      type: 'sakura',
      count: 15,
      speed: 1.2,
      size: [10, 25],
      colors: ['#ffb7c5', '#ffc1cc', '#ffd1dc', '#ffe4e8'],
    },
    ambientColor: '#ffb7c5',
    premium: true,
  },
  cozy_cabin: {
    id: 'cozy_cabin',
    name: 'Cozy Cabin',
    description: 'Warm fireplace ambiance',
    emoji: '🏠',
    gradients: {
      dawn: ['#3a2820', '#5a4840', '#7a6860', '#9a8880'],
      day: ['#4a3830', '#6a5850', '#8a7870', '#aa9890'],
      dusk: ['#3a2018', '#5a4038', '#7a6058', '#9a8078'],
      night: ['#1a1010', '#2a2020', '#3a3030', '#4a4040'],
    },
    particles: {
      type: 'fireflies',
      count: 20,
      speed: 0.5,
      size: [3, 8],
      colors: ['#ffaa44', '#ffcc66', '#ffdd88', '#ffeebb'],
    },
    ambientColor: '#ffaa44',
    premium: false,
  },
};

// ============================================
// PARTICLE COMPONENT
// ============================================

interface ParticleProps {
  config: ParticleConfig;
  index: number;
}

function Particle({ config, index }: ParticleProps) {
  const translateY = useRef(new Animated.Value(-50)).current;
  const translateX = useRef(new Animated.Value(Math.random() * SCREEN_WIDTH)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const rotation = useRef(new Animated.Value(0)).current;

  const size = config.size[0] + Math.random() * (config.size[1] - config.size[0]);
  const color = config.colors[Math.floor(Math.random() * config.colors.length)];
  const duration = (3000 + Math.random() * 4000) / config.speed;
  const delay = index * 200;

  useEffect(() => {
    const startX = Math.random() * SCREEN_WIDTH;
    translateX.setValue(startX);

    const animate = () => {
      translateY.setValue(-50);
      opacity.setValue(0);
      translateX.setValue(Math.random() * SCREEN_WIDTH);

      Animated.parallel([
        // Vertical movement
        Animated.timing(translateY, {
          toValue: SCREEN_HEIGHT + 50,
          duration: duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        // Horizontal sway
        Animated.sequence([
          Animated.timing(translateX, {
            toValue: startX + (Math.random() - 0.5) * 100,
            duration: duration / 2,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(translateX, {
            toValue: startX + (Math.random() - 0.5) * 100,
            duration: duration / 2,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        // Fade in and out
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 0.8,
            duration: duration * 0.2,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0.8,
            duration: duration * 0.6,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: duration * 0.2,
            useNativeDriver: true,
          }),
        ]),
        // Rotation
        Animated.timing(rotation, {
          toValue: Math.random() > 0.5 ? 1 : -1,
          duration: duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ]).start(() => animate());
    };

    const timeout = setTimeout(animate, delay);
    return () => clearTimeout(timeout);
  }, []);

  const spin = rotation.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-360deg', '360deg'],
  });

  const getParticleStyle = () => {
    switch (config.type) {
      case 'leaves':
      case 'sakura':
        return {
          width: size,
          height: size * 0.6,
          backgroundColor: color,
          borderRadius: size / 2,
        };
      case 'bubbles':
        return {
          width: size,
          height: size,
          backgroundColor: 'transparent',
          borderRadius: size / 2,
          borderWidth: 1,
          borderColor: color,
        };
      case 'stars':
        return {
          width: size,
          height: size,
          backgroundColor: color,
          borderRadius: size / 2,
        };
      case 'snow':
        return {
          width: size,
          height: size,
          backgroundColor: color,
          borderRadius: size / 2,
        };
      case 'fireflies':
        return {
          width: size,
          height: size,
          backgroundColor: color,
          borderRadius: size / 2,
          shadowColor: color,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 1,
          shadowRadius: size,
        };
      default:
        return {
          width: size,
          height: size,
          backgroundColor: color,
          borderRadius: size / 2,
        };
    }
  };

  return (
    <Animated.View
      style={[
        styles.particle,
        getParticleStyle(),
        {
          transform: [
            { translateX },
            { translateY },
            { rotate: spin },
            { scale },
          ],
          opacity,
        },
      ]}
    />
  );
}

// ============================================
// ANIMATED BACKGROUND
// ============================================

interface AnimatedBackgroundProps {
  scene: SceneConfig;
  timeOfDay: TimeOfDay;
  children?: React.ReactNode;
}

export function AnimatedBackground({ scene, timeOfDay, children }: AnimatedBackgroundProps) {
  const gradientColors = scene.gradients[timeOfDay];

  return (
    <View style={styles.backgroundContainer}>
      <LinearGradient
        colors={gradientColors}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        {/* Particles */}
        <View style={styles.particleContainer}>
          {Array.from({ length: scene.particles.count }).map((_, i) => (
            <Particle key={i} config={scene.particles} index={i} />
          ))}
        </View>

        {/* Ambient glow */}
        <View
          style={[
            styles.ambientGlow,
            { backgroundColor: scene.ambientColor },
          ]}
        />

        {children}
      </LinearGradient>
    </View>
  );
}

// ============================================
// SCENE CARD
// ============================================

interface SceneCardProps {
  scene: SceneConfig;
  isSelected: boolean;
  onSelect: () => void;
  timeOfDay: TimeOfDay;
}

function SceneCard({ scene, isSelected, onSelect, timeOfDay }: SceneCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <TouchableOpacity
      onPress={onSelect}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.9}
    >
      <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
        <LinearGradient
          colors={scene.gradients[timeOfDay]}
          style={[
            styles.sceneCard,
            isSelected && styles.sceneCardSelected,
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Mini particles for preview */}
          {Array.from({ length: 5 }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.miniParticle,
                {
                  backgroundColor: scene.particles.colors[0],
                  left: `${20 + i * 15}%`,
                  top: `${20 + (i % 3) * 20}%`,
                },
              ]}
            />
          ))}

          <View style={styles.sceneCardContent}>
            <Text style={styles.sceneEmoji}>{scene.emoji}</Text>
            <Text style={styles.sceneName}>{scene.name}</Text>
            <Text style={styles.sceneDescription}>{scene.description}</Text>

            {scene.premium && (
              <View style={styles.premiumBadge}>
                <Ionicons name="star" size={12} color="#FFD700" />
                <Text style={styles.premiumText}>Premium</Text>
              </View>
            )}

            {isSelected && (
              <View style={[styles.selectedIndicator, { backgroundColor: scene.ambientColor }]}>
                <Ionicons name="checkmark" size={16} color="#fff" />
              </View>
            )}
          </View>
        </LinearGradient>
      </Animated.View>
    </TouchableOpacity>
  );
}

// ============================================
// TIME OF DAY SELECTOR
// ============================================

interface TimeOfDaySelectorProps {
  selected: TimeOfDay;
  onSelect: (time: TimeOfDay) => void;
}

function TimeOfDaySelector({ selected, onSelect }: TimeOfDaySelectorProps) {
  const times: { id: TimeOfDay; icon: string; label: string }[] = [
    { id: 'dawn', icon: 'sunny-outline', label: 'Dawn' },
    { id: 'day', icon: 'sunny', label: 'Day' },
    { id: 'dusk', icon: 'partly-sunny', label: 'Dusk' },
    { id: 'night', icon: 'moon', label: 'Night' },
  ];

  return (
    <View style={styles.timeSelector}>
      {times.map((time) => (
        <TouchableOpacity
          key={time.id}
          style={[
            styles.timeButton,
            selected === time.id && styles.timeButtonSelected,
          ]}
          onPress={() => onSelect(time.id)}
        >
          <Ionicons
            name={time.icon as keyof typeof Ionicons.glyphMap}
            size={20}
            color={selected === time.id ? '#fff' : COLORS.textTertiary}
          />
          <Text
            style={[
              styles.timeLabel,
              selected === time.id && styles.timeLabelSelected,
            ]}
          >
            {time.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ============================================
// SCENE SELECTOR MODAL
// ============================================

interface SceneSelectorProps {
  visible: boolean;
  onClose: () => void;
  selectedScene: SceneId;
  selectedTime: TimeOfDay;
  onSceneSelect: (scene: SceneId) => void;
  onTimeSelect: (time: TimeOfDay) => void;
}

export function SceneSelector({
  visible,
  onClose,
  selectedScene,
  selectedTime,
  onSceneSelect,
  onTimeSelect,
}: SceneSelectorProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <BlurView intensity={90} style={styles.modalBlur}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Focus Scenes</Text>
              <TouchableOpacity onPress={onClose} style={styles.modalClose}>
                <Ionicons name="close" size={24} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Time of Day */}
            <Text style={styles.sectionLabel}>Time of Day</Text>
            <TimeOfDaySelector selected={selectedTime} onSelect={onTimeSelect} />

            {/* Scenes */}
            <Text style={styles.sectionLabel}>Choose Your Scene</Text>
            <ScrollView
              style={styles.sceneList}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.sceneGrid}>
                {Object.values(SCENES).map((scene) => (
                  <SceneCard
                    key={scene.id}
                    scene={scene}
                    isSelected={scene.id === selectedScene}
                    timeOfDay={selectedTime}
                    onSelect={() => onSceneSelect(scene.id)}
                  />
                ))}
              </View>
            </ScrollView>
          </View>
        </BlurView>
      </View>
    </Modal>
  );
}

// ============================================
// SCENE PREVIEW WIDGET
// ============================================

interface ScenePreviewWidgetProps {
  sceneId: SceneId;
  timeOfDay: TimeOfDay;
  onPress?: () => void;
}

export function ScenePreviewWidget({ sceneId, timeOfDay, onPress }: ScenePreviewWidgetProps) {
  const scene = SCENES[sceneId];

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <LinearGradient
        colors={scene.gradients[timeOfDay]}
        style={styles.previewWidget}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Mini particles */}
        {Array.from({ length: 8 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.miniParticle,
              {
                backgroundColor: scene.particles.colors[0],
                left: `${10 + i * 10}%`,
                top: `${15 + (i % 4) * 18}%`,
                opacity: 0.6,
              },
            ]}
          />
        ))}

        <View style={styles.previewContent}>
          <View style={styles.previewLeft}>
            <Text style={styles.previewEmoji}>{scene.emoji}</Text>
          </View>
          <View style={styles.previewRight}>
            <Text style={styles.previewTitle}>{scene.name}</Text>
            <Text style={styles.previewSubtitle}>
              {timeOfDay.charAt(0).toUpperCase() + timeOfDay.slice(1)}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.6)" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ============================================
// FULLSCREEN FOCUS SCENE
// ============================================

interface FocusSceneViewProps {
  sceneId: SceneId;
  timeOfDay: TimeOfDay;
  onSettingsPress?: () => void;
  children?: React.ReactNode;
}

export function FocusSceneView({
  sceneId,
  timeOfDay,
  onSettingsPress,
  children,
}: FocusSceneViewProps) {
  const scene = SCENES[sceneId];

  return (
    <AnimatedBackground scene={scene} timeOfDay={timeOfDay}>
      {/* Settings button */}
      <TouchableOpacity style={styles.sceneSettingsButton} onPress={onSettingsPress}>
        <BlurView intensity={30} style={styles.sceneSettingsBlur}>
          <Ionicons name="options" size={20} color="#fff" />
        </BlurView>
      </TouchableOpacity>

      {/* Content overlay */}
      <View style={styles.sceneContent}>{children}</View>
    </AnimatedBackground>
  );
}

// ============================================
// EXPORTS
// ============================================

export { SCENES };
export type { SceneConfig, ParticleConfig };

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  backgroundContainer: {
    flex: 1,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  gradient: {
    flex: 1,
  },
  particleContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  particle: {
    position: 'absolute',
  },
  ambientGlow: {
    position: 'absolute',
    bottom: -100,
    left: '50%',
    marginLeft: -150,
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0.1,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBlur: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingTop: SPACING.lg,
    paddingBottom: Platform.select({ ios: 40, default: 20 }),
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  modalClose: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionLabel: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },

  // Time Selector
  timeSelector: {
    flexDirection: 'row',
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.lg,
    padding: SPACING.xs,
  },
  timeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
  },
  timeButtonSelected: {
    backgroundColor: BRAND.blue,
  },
  timeLabel: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
    marginLeft: SPACING.xs,
  },
  timeLabelSelected: {
    color: '#fff',
    fontWeight: '600',
  },

  // Scene List
  sceneList: {
    flex: 1,
    paddingHorizontal: SPACING.md,
  },
  sceneGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: SPACING.lg,
  },

  // Scene Card
  sceneCard: {
    width: (SCREEN_WIDTH - SPACING.lg * 3) / 2,
    height: 160,
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  sceneCardSelected: {
    borderWidth: 3,
    borderColor: '#fff',
  },
  sceneCardContent: {
    flex: 1,
    padding: SPACING.md,
    justifyContent: 'flex-end',
  },
  sceneEmoji: {
    fontSize: 32,
    marginBottom: SPACING.xs,
  },
  sceneName: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '700',
    color: '#fff',
  },
  sceneDescription: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.7)',
    marginTop: SPACING.xxs,
  },
  miniParticle: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    opacity: 0.5,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingVertical: SPACING.xxs,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  premiumText: {
    fontSize: FONT_SIZES.caption2,
    color: '#FFD700',
    fontWeight: '600',
    marginLeft: SPACING.xxs,
  },
  selectedIndicator: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Preview Widget
  previewWidget: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.lg,
  },
  previewContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  previewLeft: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  previewEmoji: {
    fontSize: 28,
  },
  previewRight: {
    flex: 1,
  },
  previewTitle: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
  },
  previewSubtitle: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.7)',
    marginTop: SPACING.xxs,
  },

  // Fullscreen Scene
  sceneSettingsButton: {
    position: 'absolute',
    top: Platform.select({ ios: 60, default: 40 }),
    right: SPACING.lg,
    zIndex: 10,
  },
  sceneSettingsBlur: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  sceneContent: {
    flex: 1,
  },
});
