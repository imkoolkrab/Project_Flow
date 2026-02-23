/**
 * PasswordStrengthMeter — Visual strength bar + requirements checklist
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SPACING, FONT_SIZES } from '../../constants/theme';
import { getPasswordStrength } from '../../utils/validation';

interface PasswordStrengthMeterProps {
  password: string;
  style?: ViewStyle;
}

const STRENGTH_COLORS = ['#CBD5E1', '#E04545', '#E8863A', '#34C759', '#30D158'];
const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Strong', 'Very Strong'];

const REQUIREMENTS = [
  { key: 'minLength' as const, label: 'At least 6 characters' },
  { key: 'hasUppercase' as const, label: 'One uppercase letter' },
  { key: 'hasNumber' as const, label: 'One number' },
  { key: 'hasSpecialChar' as const, label: 'One special character' },
];

export function PasswordStrengthMeter({ password, style }: PasswordStrengthMeterProps) {
  const strength = getPasswordStrength(password);
  const barWidths = useRef([0, 1, 2, 3].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    barWidths.forEach((anim, i) => {
      Animated.timing(anim, {
        toValue: i < strength.score ? 1 : 0,
        duration: 200,
        useNativeDriver: false,
      }).start();
    });
  }, [strength.score]);

  if (!password) return null;

  const color = STRENGTH_COLORS[strength.score];

  return (
    <View style={[styles.container, style]}>
      {/* Strength bar */}
      <View style={styles.barRow}>
        {barWidths.map((anim, i) => (
          <View key={i} style={styles.barSegmentBg}>
            <Animated.View
              style={[
                styles.barSegmentFill,
                {
                  backgroundColor: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['#E2E8F0', STRENGTH_COLORS[strength.score]],
                  }),
                  width: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>
        ))}
      </View>

      {/* Label */}
      <Text style={[styles.label, { color }]}>{STRENGTH_LABELS[strength.score]}</Text>

      {/* Requirements checklist */}
      <View style={styles.checklist}>
        {REQUIREMENTS.map((req) => {
          const met = strength.checks[req.key];
          return (
            <View key={req.key} style={styles.checkRow}>
              <Ionicons
                name={met ? 'checkmark-circle' : 'ellipse-outline'}
                size={16}
                color={met ? '#34C759' : '#CBD5E1'}
              />
              <Text style={[styles.checkText, met && styles.checkTextMet]}>{req.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  barRow: {
    flexDirection: 'row',
    gap: 3,
    height: 4,
    borderRadius: 2,
  },
  barSegmentBg: {
    flex: 1,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  barSegmentFill: {
    height: '100%',
    borderRadius: 2,
  },
  label: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    marginTop: 6,
  },
  checklist: {
    marginTop: 8,
    gap: 4,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  checkText: {
    fontSize: FONT_SIZES.caption1,
    color: '#94A3B8',
  },
  checkTextMet: {
    color: '#64748B',
  },
});
