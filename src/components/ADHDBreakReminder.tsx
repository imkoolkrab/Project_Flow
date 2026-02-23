/**
 * ADHDBreakReminder — Gentle break nudge overlay for ADHD Focus mode.
 * Shows an animated pulse with encouraging text when a break is due.
 */
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from '../constants/theme';

interface ADHDBreakReminderProps {
  visible: boolean;
  breakDuration: number; // minutes
  sessionBlock: number; // which focus block just completed (1-based)
  onStartBreak: () => void;
  onSkipBreak: () => void;
}

export function ADHDBreakReminder({
  visible,
  breakDuration,
  sessionBlock,
  onStartBreak,
  onSkipBreak,
}: ADHDBreakReminderProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    if (visible) {
      // Fade in
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 60, friction: 10 }),
      ]).start();

      // Gentle pulse loop
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.08, duration: 1200, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
        ])
      );
      pulse.start();

      return () => pulse.stop();
    } else {
      fadeAnim.setValue(0);
      slideAnim.setValue(50);
    }
  }, [visible, fadeAnim, slideAnim, pulseAnim]);

  if (!visible) return null;

  const encouragements = [
    "You've earned a break! Your brain will thank you.",
    "Great focus! Time to recharge for the next round.",
    "Mini breaks = better focus. Science says so!",
    "Stretch, breathe, move. You're doing amazing.",
    "Rest is part of the process. Take a moment.",
  ];
  const message = encouragements[sessionBlock % encouragements.length];

  return (
    <Animated.View
      style={[s.overlay, { opacity: fadeAnim }]}
      accessibilityLabel="Break reminder"
      accessibilityRole="alert"
    >
      <Animated.View style={[s.card, { transform: [{ translateY: slideAnim }, { scale: pulseAnim }] }]}>
        <Text style={s.emoji}>🧠</Text>
        <Text style={s.title}>Break Time!</Text>
        <Text style={s.message}>{message}</Text>
        <Text style={s.duration}>{breakDuration} min break suggested</Text>

        <TouchableOpacity
          style={s.startButton}
          onPress={onStartBreak}
          activeOpacity={0.8}
          accessibilityLabel={`Start ${breakDuration} minute break`}
          accessibilityRole="button"
        >
          <Text style={s.startButtonText}>Start Break</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={s.skipButton}
          onPress={onSkipBreak}
          activeOpacity={0.7}
          accessibilityLabel="Skip break"
          accessibilityRole="button"
        >
          <Text style={s.skipButtonText}>Skip this time</Text>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 200,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    marginHorizontal: SPACING.xl,
    alignItems: 'center',
    maxWidth: 340,
    width: '85%',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 24,
      },
      android: { elevation: 12 },
    }),
  },
  emoji: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: '#F59E0B',
    marginBottom: SPACING.sm,
  },
  message: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.sm,
  },
  duration: {
    fontSize: FONT_SIZES.footnote,
    color: COLORS.textTertiary,
    marginBottom: SPACING.lg,
  },
  startButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.button,
    width: '100%',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  startButtonText: {
    color: '#FFF',
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
  },
  skipButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  skipButtonText: {
    color: COLORS.textTertiary,
    fontSize: FONT_SIZES.footnote,
  },
});
