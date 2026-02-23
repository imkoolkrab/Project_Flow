/**
 * BreakTransition — Overlay between focus and break phases.
 * Shows countdown, recommended activity, and start/skip controls.
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from '../constants/theme';
import { BreakRecommendation } from '../services/breakOrchestrator';

interface BreakTransitionProps {
  visible: boolean;
  recommendation: BreakRecommendation;
  breakDuration: number; // minutes
  isLongBreak: boolean;
  onStartBreak: () => void;
  onSkipBreak: () => void;
}

export function BreakTransition({
  visible,
  recommendation,
  breakDuration,
  isLongBreak,
  onStartBreak,
  onSkipBreak,
}: BreakTransitionProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const [countdown, setCountdown] = useState(3);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (visible) {
      setCountdown(3);

      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 60, friction: 10 }),
      ]).start();

      // Auto-countdown
      countdownRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            if (countdownRef.current) clearInterval(countdownRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        if (countdownRef.current) clearInterval(countdownRef.current);
      };
    } else {
      fadeAnim.setValue(0);
      slideAnim.setValue(40);
    }
  }, [visible, fadeAnim, slideAnim]);

  if (!visible) return null;

  const { activity, reason } = recommendation;

  return (
    <Animated.View style={[s.overlay, { opacity: fadeAnim }]}>
      <Animated.View style={[s.card, { transform: [{ translateY: slideAnim }] }]}>
        {/* Countdown */}
        {countdown > 0 ? (
          <View style={s.countdownContainer}>
            <Text style={s.countdownLabel}>Break starting in</Text>
            <Text style={s.countdownNumber}>{countdown}</Text>
          </View>
        ) : (
          <>
            <Text style={s.breakType}>{isLongBreak ? 'Long Break' : 'Short Break'}</Text>
            <Text style={s.duration}>{breakDuration} minutes</Text>
          </>
        )}

        {/* Recommended Activity */}
        <View style={s.activityCard}>
          <Text style={s.activityIcon}>{activity.icon}</Text>
          <Text style={s.activityName}>{activity.name}</Text>
          <Text style={s.activityInstructions}>{activity.instructions}</Text>
          <Text style={s.activityReason}>{reason}</Text>
        </View>

        {/* Controls */}
        <TouchableOpacity
          style={s.startButton}
          onPress={onStartBreak}
          activeOpacity={0.8}
          accessibilityLabel={`Start ${breakDuration} minute break with ${activity.name}`}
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
          <Text style={s.skipButtonText}>Skip break</Text>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 200,
    padding: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    maxWidth: 380,
    width: '100%',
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
  countdownContainer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  countdownLabel: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  countdownNumber: {
    fontSize: 64,
    fontWeight: '800',
    color: COLORS.tint,
  },
  breakType: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: COLORS.tint,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.xs,
  },
  duration: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
  },
  activityCard: {
    backgroundColor: COLORS.tintLight,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    alignItems: 'center',
    alignSelf: 'stretch',
    marginBottom: SPACING.lg,
  },
  activityIcon: {
    fontSize: 32,
    marginBottom: SPACING.sm,
  },
  activityName: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  activityInstructions: {
    fontSize: FONT_SIZES.footnote,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SPACING.xs,
  },
  activityReason: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.tint,
    fontStyle: 'italic',
  },
  startButton: {
    backgroundColor: COLORS.tint,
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
