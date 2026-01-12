import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';

/**
 * Focus Companion
 *
 * An animated character that grows and evolves based on focus sessions.
 * Similar to Forest's trees but with a zen/mindfulness theme.
 *
 * Evolution stages:
 * 1. Seed (0-10 min) - Starting out
 * 2. Sprout (10-25 min) - Growing
 * 3. Sapling (25-45 min) - Building strength
 * 4. Tree (45-60 min) - Strong focus
 * 5. Blooming Tree (60+ min) - Exceptional focus
 */

type CompanionStage = 'seed' | 'sprout' | 'sapling' | 'tree' | 'blooming';
type CompanionMood = 'idle' | 'happy' | 'focused' | 'tired' | 'celebrating';

interface FocusCompanionProps {
  minutes: number; // Current session minutes
  totalMinutes?: number; // Target duration
  mood?: CompanionMood;
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
}

// Companion configurations
const STAGE_CONFIG = {
  seed: {
    emoji: '🌱',
    label: 'Seed',
    minMinutes: 0,
    color: '#22C55E',
    scale: 0.6,
  },
  sprout: {
    emoji: '🌿',
    label: 'Sprout',
    minMinutes: 10,
    color: '#10B981',
    scale: 0.75,
  },
  sapling: {
    emoji: '🌳',
    label: 'Sapling',
    minMinutes: 25,
    color: '#059669',
    scale: 0.9,
  },
  tree: {
    emoji: '🌲',
    label: 'Tree',
    minMinutes: 45,
    color: '#047857',
    scale: 1,
  },
  blooming: {
    emoji: '🌸',
    label: 'Blooming',
    minMinutes: 60,
    color: '#EC4899',
    scale: 1.1,
  },
};

const MOOD_MESSAGES = {
  idle: ['Ready to grow!', 'Let\'s focus together', 'Waiting for you...'],
  happy: ['Yay! Great job!', 'Keep going!', 'You\'re doing amazing!'],
  focused: ['Deep in the zone...', 'Pure focus mode', 'Concentration peak'],
  tired: ['Take a breather?', 'A short break helps', 'Rest when needed'],
  celebrating: ['🎉 Amazing!', 'You did it!', 'Incredible focus!'],
};

function getStageFromMinutes(minutes: number): CompanionStage {
  if (minutes >= 60) return 'blooming';
  if (minutes >= 45) return 'tree';
  if (minutes >= 25) return 'sapling';
  if (minutes >= 10) return 'sprout';
  return 'seed';
}

// Animated Companion Character
export function FocusCompanion({
  minutes,
  totalMinutes = 25,
  mood = 'idle',
  size = 'medium',
  showLabel = true,
}: FocusCompanionProps) {
  const stage = getStageFromMinutes(minutes);
  const config = STAGE_CONFIG[stage];

  // Animations
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const glowAnim = useRef(new Animated.Value(0.5)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const [currentMessage, setCurrentMessage] = useState(0);

  // Size configurations
  const sizeConfig = {
    small: { container: 80, emoji: 40, glow: 100 },
    medium: { container: 120, emoji: 60, glow: 160 },
    large: { container: 180, emoji: 90, glow: 240 },
  }[size];

  // Initial animation
  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: config.scale,
      friction: 8,
      tension: 40,
      useNativeDriver: true,
    }).start();
  }, [stage]);

  // Breathing glow animation
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.5,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Gentle bounce for happy/celebrating moods
  useEffect(() => {
    if (mood === 'happy' || mood === 'celebrating') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(bounceAnim, {
            toValue: -10,
            duration: 400,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(bounceAnim, {
            toValue: 0,
            duration: 400,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      bounceAnim.setValue(0);
    }
  }, [mood]);

  // Gentle sway for focused mood
  useEffect(() => {
    if (mood === 'focused') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 3000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(rotateAnim, {
            toValue: -1,
            duration: 3000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      rotateAnim.setValue(0);
    }
  }, [mood]);

  // Cycle through messages
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMessage((prev) => (prev + 1) % MOOD_MESSAGES[mood].length);
    }, 4000);
    return () => clearInterval(interval);
  }, [mood]);

  const progress = Math.min(minutes / totalMinutes, 1);

  return (
    <View style={[styles.container, { width: sizeConfig.container, height: sizeConfig.container + 40 }]}>
      {/* Glow effect */}
      <Animated.View style={[
        styles.glowOuter,
        {
          width: sizeConfig.glow,
          height: sizeConfig.glow,
          borderRadius: sizeConfig.glow / 2,
          opacity: glowAnim,
        }
      ]}>
        <LinearGradient
          colors={[`${config.color}30`, `${config.color}10`, 'transparent']}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0.5, y: 0.5 }}
          end={{ x: 1, y: 1 }}
        />
      </Animated.View>

      {/* Main character */}
      <Animated.View style={[
        styles.characterContainer,
        {
          width: sizeConfig.container,
          height: sizeConfig.container,
          transform: [
            { scale: scaleAnim },
            { translateY: bounceAnim },
            {
              rotate: rotateAnim.interpolate({
                inputRange: [-1, 1],
                outputRange: ['-3deg', '3deg'],
              }),
            },
          ],
        }
      ]}>
        {/* Character base circle */}
        <View style={[
          styles.characterBase,
          {
            width: sizeConfig.container * 0.85,
            height: sizeConfig.container * 0.85,
            borderRadius: sizeConfig.container * 0.425,
            backgroundColor: `${config.color}15`,
          }
        ]}>
          {/* Progress ring */}
          <View style={[
            styles.progressRing,
            {
              width: sizeConfig.container * 0.85,
              height: sizeConfig.container * 0.85,
              borderRadius: sizeConfig.container * 0.425,
              borderWidth: 3,
              borderColor: `${config.color}30`,
            }
          ]} />

          {/* Emoji */}
          <Text style={[styles.emoji, { fontSize: sizeConfig.emoji }]}>
            {config.emoji}
          </Text>
        </View>

        {/* Celebration particles */}
        {mood === 'celebrating' && (
          <>
            <Animated.Text style={[styles.particle, styles.particle1]}>✨</Animated.Text>
            <Animated.Text style={[styles.particle, styles.particle2]}>🌟</Animated.Text>
            <Animated.Text style={[styles.particle, styles.particle3]}>✨</Animated.Text>
          </>
        )}
      </Animated.View>

      {/* Label and message */}
      {showLabel && (
        <View style={styles.labelContainer}>
          <Text style={[styles.stageLabel, { color: config.color }]}>
            {config.label}
          </Text>
          <Text style={styles.moodMessage}>
            {MOOD_MESSAGES[mood][currentMessage]}
          </Text>
        </View>
      )}
    </View>
  );
}

// Compact companion for inline display
export function FocusCompanionCompact({
  minutes,
  showProgress = true,
}: {
  minutes: number;
  showProgress?: boolean;
}) {
  const stage = getStageFromMinutes(minutes);
  const config = STAGE_CONFIG[stage];

  return (
    <View style={styles.compactContainer}>
      <View style={[styles.compactBadge, { backgroundColor: `${config.color}15` }]}>
        <Text style={styles.compactEmoji}>{config.emoji}</Text>
      </View>
      {showProgress && (
        <View style={styles.compactInfo}>
          <Text style={[styles.compactLabel, { color: config.color }]}>{config.label}</Text>
          <Text style={styles.compactMinutes}>{minutes}m</Text>
        </View>
      )}
    </View>
  );
}

// Garden view - shows collection of grown companions
export function CompanionGarden({
  companions,
}: {
  companions: Array<{ minutes: number; date: string }>;
}) {
  const recentCompanions = companions.slice(-12); // Show last 12

  return (
    <View style={styles.gardenContainer}>
      <Text style={styles.gardenTitle}>Your Focus Garden</Text>
      <View style={styles.gardenGrid}>
        {recentCompanions.map((companion, index) => {
          const stage = getStageFromMinutes(companion.minutes);
          const config = STAGE_CONFIG[stage];
          return (
            <View key={index} style={styles.gardenItem}>
              <View style={[styles.gardenItemBg, { backgroundColor: `${config.color}10` }]}>
                <Text style={styles.gardenEmoji}>{config.emoji}</Text>
              </View>
              <Text style={styles.gardenMinutes}>{companion.minutes}m</Text>
            </View>
          );
        })}
        {/* Empty slots */}
        {Array(Math.max(0, 12 - recentCompanions.length)).fill(null).map((_, index) => (
          <View key={`empty-${index}`} style={styles.gardenItem}>
            <View style={[styles.gardenItemBg, styles.gardenItemEmpty]}>
              <Text style={styles.gardenEmptyText}>?</Text>
            </View>
          </View>
        ))}
      </View>
      <Text style={styles.gardenSubtitle}>
        {recentCompanions.length}/12 companions grown this week
      </Text>
    </View>
  );
}

// Evolution preview - shows what's next
export function EvolutionPreview({
  currentMinutes,
  targetMinutes,
}: {
  currentMinutes: number;
  targetMinutes: number;
}) {
  const currentStage = getStageFromMinutes(currentMinutes);
  const targetStage = getStageFromMinutes(targetMinutes);
  const stages: CompanionStage[] = ['seed', 'sprout', 'sapling', 'tree', 'blooming'];
  const currentIndex = stages.indexOf(currentStage);

  return (
    <View style={styles.evolutionContainer}>
      <Text style={styles.evolutionTitle}>Evolution Path</Text>
      <View style={styles.evolutionPath}>
        {stages.map((stage, index) => {
          const config = STAGE_CONFIG[stage];
          const isPast = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isFuture = index > currentIndex;

          return (
            <View key={stage} style={styles.evolutionStep}>
              <View style={[
                styles.evolutionNode,
                isPast && styles.evolutionNodePast,
                isCurrent && styles.evolutionNodeCurrent,
                isFuture && styles.evolutionNodeFuture,
                { borderColor: isCurrent ? config.color : COLORS.divider }
              ]}>
                <Text style={[
                  styles.evolutionEmoji,
                  isFuture && styles.evolutionEmojiFuture,
                ]}>
                  {config.emoji}
                </Text>
              </View>
              <Text style={[
                styles.evolutionLabel,
                isCurrent && { color: config.color, fontWeight: '700' },
              ]}>
                {config.label}
              </Text>
              <Text style={styles.evolutionMinutes}>{config.minMinutes}m+</Text>

              {/* Connector */}
              {index < stages.length - 1 && (
                <View style={[
                  styles.evolutionConnector,
                  isPast && styles.evolutionConnectorPast,
                ]} />
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Main container
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowOuter: {
    position: 'absolute',
    overflow: 'hidden',
  },
  characterContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  characterBase: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressRing: {
    position: 'absolute',
  },
  emoji: {
    textAlign: 'center',
  },
  particle: {
    position: 'absolute',
    fontSize: 16,
  },
  particle1: {
    top: 0,
    right: 10,
  },
  particle2: {
    top: 10,
    left: 5,
  },
  particle3: {
    bottom: 20,
    right: 0,
  },
  labelContainer: {
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  stageLabel: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  moodMessage: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 2,
  },

  // Compact
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  compactBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactEmoji: {
    fontSize: 20,
  },
  compactInfo: {
    alignItems: 'flex-start',
  },
  compactLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  compactMinutes: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textTertiary,
  },

  // Garden
  gardenContainer: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  gardenTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
    letterSpacing: -0.3,
  },
  gardenGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    justifyContent: 'flex-start',
  },
  gardenItem: {
    alignItems: 'center',
    width: '22%',
  },
  gardenItemBg: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  gardenItemEmpty: {
    backgroundColor: COLORS.subtle,
    borderWidth: 2,
    borderColor: COLORS.divider,
    borderStyle: 'dashed',
  },
  gardenEmoji: {
    fontSize: 24,
  },
  gardenEmptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textTertiary,
  },
  gardenMinutes: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textTertiary,
  },
  gardenSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginTop: SPACING.md,
  },

  // Evolution
  evolutionContainer: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  evolutionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
    letterSpacing: -0.3,
  },
  evolutionPath: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  evolutionStep: {
    alignItems: 'center',
    flex: 1,
    position: 'relative',
  },
  evolutionNode: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    marginBottom: SPACING.xs,
  },
  evolutionNodePast: {
    backgroundColor: `${COLORS.success}15`,
    borderColor: COLORS.success,
  },
  evolutionNodeCurrent: {
    backgroundColor: COLORS.card,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: { elevation: 2 },
    }),
  },
  evolutionNodeFuture: {
    opacity: 0.5,
  },
  evolutionEmoji: {
    fontSize: 22,
  },
  evolutionEmojiFuture: {
    opacity: 0.5,
  },
  evolutionLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  evolutionMinutes: {
    fontSize: 9,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  evolutionConnector: {
    position: 'absolute',
    top: 22,
    right: -20,
    width: 40,
    height: 2,
    backgroundColor: COLORS.divider,
  },
  evolutionConnectorPast: {
    backgroundColor: COLORS.success,
  },
});

export default FocusCompanion;
