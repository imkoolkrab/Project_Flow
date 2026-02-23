/**
 * ADHDOnboardingQuestion — Onboarding screen asking about focus style.
 * Suggests ADHD Focus mode for users who identify with attention difficulties.
 */
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from '../constants/theme';

export type FocusStyle = 'adhd' | 'gentle' | 'standard';

interface ADHDOnboardingQuestionProps {
  onSelect: (style: FocusStyle) => void;
}

const FOCUS_STYLES: { id: FocusStyle; icon: string; title: string; description: string; color: string }[] = [
  {
    id: 'adhd',
    icon: '⚡',
    title: 'ADHD Focus',
    description: 'Short sessions, frequent breaks, extra rewards. Designed for minds that need more stimulation.',
    color: '#F59E0B',
  },
  {
    id: 'gentle',
    icon: '🌿',
    title: 'Gentle Focus',
    description: 'Flexible timing, calming sounds, no pressure. For those who prefer a relaxed approach.',
    color: '#0D7C66',
  },
  {
    id: 'standard',
    icon: '🎯',
    title: 'Standard Focus',
    description: 'Classic Pomodoro and deep work modes. For experienced focusers who know their rhythm.',
    color: '#3B82F6',
  },
];

export function ADHDOnboardingQuestion({ onSelect }: ADHDOnboardingQuestionProps) {
  const [selected, setSelected] = useState<FocusStyle | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 50, friction: 10 }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const handleSelect = (style: FocusStyle) => {
    setSelected(style);
    setTimeout(() => onSelect(style), 300);
  };

  return (
    <Animated.View style={[s.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <Text style={s.title}>How do you focus best?</Text>
      <Text style={s.subtitle}>
        We'll customize your experience based on your style. You can always change this later.
      </Text>

      <View style={s.options}>
        {FOCUS_STYLES.map((style) => (
          <TouchableOpacity
            key={style.id}
            style={[
              s.option,
              selected === style.id && { borderColor: style.color, borderWidth: 2 },
            ]}
            onPress={() => handleSelect(style.id)}
            activeOpacity={0.8}
            accessibilityLabel={`${style.title}: ${style.description}`}
            accessibilityRole="button"
          >
            <View style={[s.iconCircle, { backgroundColor: `${style.color}15` }]}>
              <Text style={s.icon}>{style.icon}</Text>
            </View>
            <View style={s.optionText}>
              <Text style={[s.optionTitle, { color: style.color }]}>{style.title}</Text>
              <Text style={s.optionDesc}>{style.description}</Text>
            </View>
            {selected === style.id && (
              <View style={[s.checkmark, { backgroundColor: style.color }]}>
                <Text style={s.checkmarkText}>✓</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <Text style={s.note}>
        No judgment here — everyone's brain works differently.
      </Text>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
  },
  title: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    lineHeight: 24,
    marginBottom: SPACING.xl,
  },
  options: {
    gap: SPACING.md,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: { elevation: 2 },
    }),
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  icon: {
    fontSize: 24,
  },
  optionText: {
    flex: 1,
  },
  optionTitle: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '600',
    marginBottom: 2,
  },
  optionDesc: {
    fontSize: FONT_SIZES.footnote,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
  },
  checkmarkText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  note: {
    fontSize: FONT_SIZES.footnote,
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginTop: SPACING.xl,
    fontStyle: 'italic',
  },
});
