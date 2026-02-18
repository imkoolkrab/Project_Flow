/**
 * Productivity Heatmap - Week x Hour visualization
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from '../constants/theme';
import type { WeeklyHeatmap } from '../services/analyticsEngine';

interface ProductivityHeatmapProps {
  data: WeeklyHeatmap[];
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function ProductivityHeatmap({ data }: ProductivityHeatmapProps) {
  const getIntensityColor = (intensity: number) => {
    if (intensity === 0) return COLORS.border;
    if (intensity < 20) return '#007AFF20';
    if (intensity < 40) return '#007AFF40';
    if (intensity < 60) return '#007AFF60';
    if (intensity < 80) return '#007AFF80';
    return '#007AFF';
  };

  const getCell = (day: string, hour: number) => {
    return data.find((d) => d.day === day && d.hour === hour);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Productivity Heatmap</Text>
      <Text style={styles.subtitle}>
        Your most productive hours throughout the week
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
      >
        <View style={styles.heatmap}>
          {/* Hour Labels */}
          <View style={styles.hourLabels}>
            <View style={styles.cornerCell} />
            {HOURS.map((hour) => (
              <Text key={hour} style={styles.hourLabel}>
                {hour === 0 ? '12a' : hour < 12 ? `${hour}a` : hour === 12 ? '12p' : `${hour - 12}p`}
              </Text>
            ))}
          </View>

          {/* Heatmap Grid */}
          {DAYS.map((day) => (
            <View key={day} style={styles.row}>
              <Text style={styles.dayLabel}>{day}</Text>
              {HOURS.map((hour) => {
                const cell = getCell(day, hour);
                const intensity = cell?.intensity || 0;
                return (
                  <View
                    key={hour}
                    style={[
                      styles.cell,
                      {
                        backgroundColor: getIntensityColor(intensity),
                      },
                    ]}
                  />
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Legend */}
      <View style={styles.legend}>
        <Text style={styles.legendLabel}>Less</Text>
        {[0, 20, 40, 60, 80, 100].map((intensity) => (
          <View
            key={intensity}
            style={[
              styles.legendCell,
              { backgroundColor: getIntensityColor(intensity) },
            ]}
          />
        ))}
        <Text style={styles.legendLabel}>More</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.cardBg,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  scrollView: {
    marginHorizontal: -SPACING.md,
  },
  heatmap: {
    paddingHorizontal: SPACING.md,
  },
  hourLabels: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  cornerCell: {
    width: 36,
    height: 20,
  },
  hourLabel: {
    width: 28,
    height: 20,
    fontSize: 9,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  dayLabel: {
    width: 36,
    height: 28,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    textAlignVertical: 'center',
  },
  cell: {
    width: 28,
    height: 28,
    borderRadius: 4,
    marginRight: 4,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  legendLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginHorizontal: SPACING.xs,
  },
  legendCell: {
    width: 16,
    height: 16,
    borderRadius: 3,
    marginHorizontal: 2,
  },
});
