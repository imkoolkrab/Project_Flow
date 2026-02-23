/**
 * BreakFeedback — Post-break mini feedback overlay.
 * Quick "Helpful / Not Helpful / Skip" to improve future recommendations.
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

interface BreakFeedbackProps {
  visible: boolean;
  activityName: string;
  onHelpful: () => void;
  onNotHelpful: () => void;
  onSkip: () => void;
}

export function BreakFeedback({
  visible,
  activityName,
  onHelpful,
  onNotHelpful,
  onSkip,
}: BreakFeedbackProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 60,
          friction: 10,
        }),
      ]).start();
    } else {
      fadeAnim.setValue(0);
      slideAnim.setValue(30);
    }
  }, [visible, fadeAnim, slideAnim]);

  if (!visible) return null;

  return (
    <Animated.View style={[s.overlay, { opacity: fadeAnim }]}>
      <Animated.View style={[s.card, { transform: [{ translateY: slideAnim }] }]}>
        <Text style={s.title}>How was your break?</Text>
        <Text style={s.subtitle}>{activityName}</Text>

        <View style={s.buttonRow}>
          <TouchableOpacity
            style={[s.feedbackButton, s.helpfulButton]}
            onPress={onHelpful}
            activeOpacity={0.8}
            accessibilityLabel="Break was helpful"
            accessibilityRole="button"
          >
            <Text style={s.feedbackIcon}>👍</Text>
            <Text style={[s.feedbackLabel, s.helpfulLabel]}>Helpful</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.feedbackButton, s.notHelpfulButton]}
            onPress={onNotHelpful}
            activeOpacity={0.8}
            accessibilityLabel="Break was not helpful"
            accessibilityRole="button"
          >
            <Text style={s.feedbackIcon}>👎</Text>
            <Text style={[s.feedbackLabel, s.notHelpfulLabel]}>Not Helpful</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={s.skipButton}
          onPress={onSkip}
          activeOpacity={0.7}
          accessibilityLabel="Skip feedback"
          accessibilityRole="button"
        >
          <Text style={s.skipText}>Skip</Text>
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
    maxWidth: 340,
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
  title: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONT_SIZES.footnote,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  feedbackButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.card,
    gap: SPACING.xs,
  },
  helpfulButton: {
    backgroundColor: `${COLORS.success}15`,
  },
  notHelpfulButton: {
    backgroundColor: `${COLORS.warning}15`,
  },
  feedbackIcon: {
    fontSize: 28,
  },
  feedbackLabel: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
  },
  helpfulLabel: {
    color: COLORS.success,
  },
  notHelpfulLabel: {
    color: COLORS.warning,
  },
  skipButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  skipText: {
    color: COLORS.textTertiary,
    fontSize: FONT_SIZES.footnote,
  },
});
