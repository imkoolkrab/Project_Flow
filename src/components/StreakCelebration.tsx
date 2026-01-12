/**
 * StreakCelebration Component
 *
 * Premium celebration animations for streak milestones
 * Features particle effects, haptic feedback, and dynamic messaging
 */

import React, { useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';
import { haptics } from '../services/sound';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface StreakCelebrationProps {
  streak: number;
  visible: boolean;
  onComplete?: () => void;
}

interface Particle {
  emoji: string;
  x: Animated.Value;
  y: Animated.Value;
  scale: Animated.Value;
  rotation: Animated.Value;
  opacity: Animated.Value;
}

const CELEBRATION_EMOJIS = ['🔥', '✨', '⭐', '💫', '🎉', '🏆', '💪', '🚀', '🌟', '💯', '👑', '🎊'];

const MILESTONE_MESSAGES: Record<number, { title: string; subtitle: string; emoji: string }> = {
  3: {
    title: 'Habit Forming!',
    subtitle: '3 days of focused work. You\'re building momentum!',
    emoji: '🌱',
  },
  7: {
    title: 'Week Warrior!',
    subtitle: 'A full week of focus. You\'re unstoppable!',
    emoji: '🔥',
  },
  14: {
    title: 'Fortnight Focus!',
    subtitle: 'Two weeks strong. Your habits are solidifying!',
    emoji: '⚡',
  },
  21: {
    title: 'Habit Locked!',
    subtitle: '21 days - the magic number for habits!',
    emoji: '🔐',
  },
  30: {
    title: 'Monthly Master!',
    subtitle: 'A full month of dedication. Legendary!',
    emoji: '👑',
  },
  50: {
    title: 'Half Century!',
    subtitle: '50 days of pure focus. Elite status!',
    emoji: '💎',
  },
  100: {
    title: 'Centurion!',
    subtitle: '100 days! You\'re in the top 1%!',
    emoji: '🏆',
  },
  365: {
    title: 'Year of Focus!',
    subtitle: 'One year of daily focus. Absolutely legendary!',
    emoji: '🌟',
  },
};

function getMilestoneInfo(streak: number) {
  // Check for exact milestones
  if (MILESTONE_MESSAGES[streak]) {
    return MILESTONE_MESSAGES[streak];
  }

  // For non-milestone streaks, generate dynamic message
  if (streak >= 365) {
    return {
      title: `${streak} Day Legend!`,
      subtitle: 'You\'ve transcended ordinary habits.',
      emoji: '🌟',
    };
  }
  if (streak >= 100) {
    return {
      title: `${streak} Days Strong!`,
      subtitle: 'Elite focus warrior status.',
      emoji: '🏆',
    };
  }
  if (streak >= 50) {
    return {
      title: `${streak} Day Streak!`,
      subtitle: 'You\'re in rare company.',
      emoji: '💎',
    };
  }
  if (streak >= 30) {
    return {
      title: `${streak} Days!`,
      subtitle: 'Consistency is your superpower.',
      emoji: '💪',
    };
  }
  if (streak >= 14) {
    return {
      title: `${streak} Day Streak!`,
      subtitle: 'Your focus habit is taking root.',
      emoji: '🌿',
    };
  }
  if (streak >= 7) {
    return {
      title: `${streak} Days!`,
      subtitle: 'Keep the momentum going!',
      emoji: '🔥',
    };
  }

  return {
    title: `${streak} Day Streak!`,
    subtitle: 'Every day counts. Keep going!',
    emoji: '✨',
  };
}

function isMilestone(streak: number): boolean {
  return [3, 7, 14, 21, 30, 50, 100, 365].includes(streak) || streak % 100 === 0;
}

export function StreakCelebration({ streak, visible, onComplete }: StreakCelebrationProps) {
  // Main animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const badgeRotate = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const numberScale = useRef(new Animated.Value(0)).current;

  // Create particles
  const particles = useMemo<Particle[]>(() =>
    Array.from({ length: 20 }, (_, i) => ({
      emoji: CELEBRATION_EMOJIS[i % CELEBRATION_EMOJIS.length],
      x: new Animated.Value(SCREEN_WIDTH / 2),
      y: new Animated.Value(SCREEN_HEIGHT / 2),
      scale: new Animated.Value(0),
      rotation: new Animated.Value(0),
      opacity: new Animated.Value(1),
    })),
    []
  );

  const milestoneInfo = getMilestoneInfo(streak);
  const isSpecialMilestone = isMilestone(streak);

  useEffect(() => {
    if (!visible) {
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.5);
      return;
    }

    // Trigger celebration
    haptics.success();

    // Main animations
    Animated.parallel([
      // Fade in
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      // Scale up badge
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 6,
        useNativeDriver: true,
      }),
      // Rotate badge slightly
      Animated.sequence([
        Animated.timing(badgeRotate, {
          toValue: -0.05,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(badgeRotate, {
          toValue: 0.05,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(badgeRotate, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ]),
      // Ring expand
      Animated.sequence([
        Animated.delay(200),
        Animated.spring(ringScale, {
          toValue: 1,
          tension: 30,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
      // Number pop
      Animated.sequence([
        Animated.delay(400),
        Animated.spring(numberScale, {
          toValue: 1,
          tension: 100,
          friction: 6,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
      { iterations: 3 }
    ).start();

    // Particle explosion
    if (isSpecialMilestone) {
      particles.forEach((particle, i) => {
        const angle = (i / particles.length) * Math.PI * 2;
        const distance = 150 + Math.random() * 100;
        const delay = Math.random() * 300;

        Animated.parallel([
          // Move outward
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(particle.x, {
              toValue: SCREEN_WIDTH / 2 + Math.cos(angle) * distance,
              duration: 800,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(particle.y, {
              toValue: SCREEN_HEIGHT / 2 + Math.sin(angle) * distance - 100,
              duration: 800,
              useNativeDriver: true,
            }),
          ]),
          // Scale up then down
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(particle.scale, {
              toValue: 1 + Math.random() * 0.5,
              duration: 400,
              useNativeDriver: true,
            }),
            Animated.timing(particle.scale, {
              toValue: 0,
              duration: 400,
              useNativeDriver: true,
            }),
          ]),
          // Rotate
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(particle.rotation, {
              toValue: Math.random() > 0.5 ? 360 : -360,
              duration: 800,
              useNativeDriver: true,
            }),
          ]),
          // Fade out
          Animated.sequence([
            Animated.delay(delay + 500),
            Animated.timing(particle.opacity, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
          ]),
        ]).start();
      });
    }

    // Auto dismiss
    const timeout = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        onComplete?.();
      });
    }, isSpecialMilestone ? 4000 : 3000);

    return () => clearTimeout(timeout);
  }, [visible, isSpecialMilestone, onComplete]);

  if (!visible) return null;

  const rotateInterpolate = badgeRotate.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-30deg', '30deg'],
  });

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {/* Particles */}
      {isSpecialMilestone && particles.map((particle, i) => (
        <Animated.Text
          key={i}
          style={[
            styles.particle,
            {
              transform: [
                { translateX: Animated.subtract(particle.x, SCREEN_WIDTH / 2) },
                { translateY: Animated.subtract(particle.y, SCREEN_HEIGHT / 2) },
                { scale: particle.scale },
                {
                  rotate: particle.rotation.interpolate({
                    inputRange: [-360, 360],
                    outputRange: ['-360deg', '360deg'],
                  }),
                },
              ],
              opacity: particle.opacity,
            },
          ]}
        >
          {particle.emoji}
        </Animated.Text>
      ))}

      {/* Main celebration card */}
      <Animated.View
        style={[
          styles.card,
          {
            transform: [
              { scale: Animated.multiply(scaleAnim, pulseAnim) },
              { rotate: rotateInterpolate },
            ],
          },
        ]}
      >
        {/* Outer glow ring */}
        <Animated.View
          style={[
            styles.glowRing,
            {
              transform: [{ scale: ringScale }],
              opacity: ringScale.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 0.3],
              }),
            },
          ]}
        />

        {/* Badge */}
        <View style={styles.badge}>
          <View style={styles.badgeInner}>
            <Text style={styles.badgeEmoji}>{milestoneInfo.emoji}</Text>

            {/* Streak number */}
            <Animated.View style={{ transform: [{ scale: numberScale }] }}>
              <Text style={styles.streakNumber}>{streak}</Text>
              <Text style={styles.streakLabel}>day streak</Text>
            </Animated.View>
          </View>
        </View>

        {/* Message */}
        <View style={styles.messageContainer}>
          <Text style={styles.title}>{milestoneInfo.title}</Text>
          <Text style={styles.subtitle}>{milestoneInfo.subtitle}</Text>
        </View>

        {/* Flame decorations */}
        <View style={styles.flameRow}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Text key={i} style={[styles.flame, { opacity: 0.6 + i * 0.1 }]}>
              🔥
            </Text>
          ))}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  particle: {
    position: 'absolute',
    fontSize: 32,
    top: '50%',
    left: '50%',
  },
  card: {
    alignItems: 'center',
    padding: SPACING.xl,
    borderRadius: RADIUS.xxl,
    backgroundColor: COLORS.card,
    ...Platform.select({
      ios: {
        shadowColor: BRAND.blue,
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.4,
        shadowRadius: 40,
      },
      android: {
        elevation: 24,
      },
    }),
  },
  glowRing: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    borderWidth: 3,
    borderColor: BRAND.blue,
  },
  badge: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: `${BRAND.blue}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 3,
    borderColor: BRAND.blue,
  },
  badgeInner: {
    alignItems: 'center',
  },
  badgeEmoji: {
    fontSize: 40,
    marginBottom: SPACING.xs,
  },
  streakNumber: {
    fontSize: 42,
    fontWeight: '800',
    color: BRAND.blue,
    textAlign: 'center',
    lineHeight: 46,
  },
  streakLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  messageContainer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 260,
  },
  flameRow: {
    flexDirection: 'row',
    gap: 4,
  },
  flame: {
    fontSize: 20,
  },
});
