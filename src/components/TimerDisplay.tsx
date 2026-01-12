import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';
import { formatTime } from '../utils/formatTime';

interface TimerDisplayProps {
  time: number;
  progress: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export function TimerDisplay({
  time,
  progress,
  size = 'lg',
  label,
}: TimerDisplayProps) {
  const dimensions = {
    sm: { outer: 120, inner: 100, fontSize: 28, strokeWidth: 4 },
    md: { outer: 180, inner: 156, fontSize: 40, strokeWidth: 5 },
    lg: { outer: 240, inner: 210, fontSize: 56, strokeWidth: 6 },
  }[size];

  const radius = (dimensions.outer - dimensions.strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <View style={[styles.container, { width: dimensions.outer, height: dimensions.outer }]}>
      {/* Background circle */}
      <View style={styles.svgContainer}>
        <View
          style={[
            styles.circleBackground,
            {
              width: dimensions.outer,
              height: dimensions.outer,
              borderRadius: dimensions.outer / 2,
              borderWidth: dimensions.strokeWidth,
            },
          ]}
        />
      </View>

      {/* Progress circle using SVG-like approach */}
      <View style={[styles.progressContainer, { transform: [{ rotate: '-90deg' }] }]}>
        <View
          style={{
            width: dimensions.outer,
            height: dimensions.outer,
            borderRadius: dimensions.outer / 2,
            borderWidth: dimensions.strokeWidth,
            borderColor: COLORS.tint,
            borderLeftColor: progress > 0.25 ? COLORS.tint : 'transparent',
            borderBottomColor: progress > 0.5 ? COLORS.tint : 'transparent',
            borderRightColor: progress > 0.75 ? COLORS.tint : 'transparent',
            opacity: progress > 0 ? 1 : 0,
          }}
        />
      </View>

      {/* Inner content */}
      <View
        style={[
          styles.innerCircle,
          {
            width: dimensions.inner,
            height: dimensions.inner,
            borderRadius: dimensions.inner / 2,
          },
        ]}
      >
        <Text style={[styles.time, { fontSize: dimensions.fontSize }]}>
          {formatTime(time)}
        </Text>
        {label && <Text style={styles.label}>{label}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svgContainer: {
    position: 'absolute',
  },
  circleBackground: {
    borderColor: COLORS.subtle,
  },
  progressContainer: {
    position: 'absolute',
  },
  innerCircle: {
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  time: {
    color: COLORS.textPrimary,
    fontWeight: '200',
    fontVariant: ['tabular-nums'],
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 4,
  },
});