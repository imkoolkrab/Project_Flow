/**
 * Focus Pattern Card - Display user's focus pattern analysis
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES, SHADOWS } from '../constants/theme';
import type { FocusPattern } from '../services/analyticsEngine';

interface FocusPatternCardProps {
  pattern: FocusPattern;
}

const PATTERN_CONFIG = {
  'morning-person': {
    icon: 'sunny',
    color: '#E8863A',
    gradient: ['#E8863A', '#D67830'],
    emoji: '🌅',
  },
  'night-owl': {
    icon: 'moon',
    color: '#14A38B',
    gradient: ['#14A38B', '#0D7C66'],
    emoji: '🦉',
  },
  'afternoon-peak': {
    icon: 'partly-sunny',
    color: '#34C759',
    gradient: ['#34C759', '#28A745'],
    emoji: '☀️',
  },
  'consistent': {
    icon: 'stats-chart',
    color: '#0D7C66',
    gradient: ['#0D7C66', '#095C4B'],
    emoji: '📊',
  },
};

export function FocusPatternCard({ pattern }: FocusPatternCardProps) {
  const config = PATTERN_CONFIG[pattern.type];

  const formatHour = (hour: number) => {
    if (hour === 0) return '12 AM';
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return '12 PM';
    return `${hour - 12} PM`;
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={config.gradient}
        style={styles.card}
      >
        {/* Icon */}
        <View style={styles.iconContainer}>
          <Text style={styles.emoji}>{config.emoji}</Text>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.title}>Your Focus Pattern</Text>
          <Text style={styles.patternType}>
            {pattern.type.split('-').map(word =>
              word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' ')}
          </Text>
          <Text style={styles.description}>{pattern.description}</Text>

          {/* Peak Hours */}
          {pattern.peakHours.length > 0 && (
            <View style={styles.peakHours}>
              <View style={styles.peakHoursHeader}>
                <Ionicons name="flame" size={16} color="#FFFFFF" />
                <Text style={styles.peakHoursTitle}>Peak Focus Hours</Text>
              </View>
              <View style={styles.hoursRow}>
                {pattern.peakHours.map((hour, index) => (
                  <View key={hour} style={styles.hourBadge}>
                    <Text style={styles.hourText}>{formatHour(hour)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Confidence Bar */}
          {pattern.confidence > 0 && (
            <View style={styles.confidenceContainer}>
              <View style={styles.confidenceBar}>
                <View
                  style={[
                    styles.confidenceFill,
                    { width: `${pattern.confidence * 100}%` },
                  ]}
                />
              </View>
              <Text style={styles.confidenceText}>
                {Math.round(pattern.confidence * 100)}% confidence
              </Text>
            </View>
          )}
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  card: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.medium,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emoji: {
    fontSize: 32,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  patternType: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: SPACING.xs,
  },
  description: {
    fontSize: FONT_SIZES.md,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 22,
    marginBottom: SPACING.md,
  },
  peakHours: {
    marginTop: SPACING.sm,
  },
  peakHoursHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  peakHoursTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: SPACING.xs,
  },
  hoursRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: SPACING.xs,
  },
  hourBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginRight: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  hourText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  confidenceContainer: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  confidenceBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: SPACING.xs,
  },
  confidenceFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 3,
  },
  confidenceText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
});
