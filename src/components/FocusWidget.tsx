/**
 * FocusWidget Component
 *
 * Compact widget-style display for focus stats
 * Designed to match iOS widget aesthetic for home screen integration
 *
 * Variants:
 * - small: Quick stats (streak, today's minutes)
 * - medium: Stats + progress ring
 * - large: Full stats with weekly chart
 */

import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Dimensions,
} from 'react-native';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type WidgetSize = 'small' | 'medium' | 'large';

interface FocusWidgetProps {
  size?: WidgetSize;
  streak: number;
  todayMinutes: number;
  todaySessions: number;
  dailyGoal?: number;
  weeklyData?: number[]; // 7 days of minutes
  onPress?: () => void;
}

// Progress ring component
function ProgressRing({
  progress,
  size = 60,
  strokeWidth = 6,
  color = BRAND.blue,
  backgroundColor = COLORS.subtle,
}: {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressAngle = Math.min(progress, 100) * 3.6; // Convert to degrees

  return (
    <View style={{ width: size, height: size }}>
      {/* Background ring */}
      <View
        style={[
          styles.ringBase,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: backgroundColor,
          },
        ]}
      />
      {/* Progress overlay - using border styling for simple implementation */}
      <View
        style={[
          styles.ringProgress,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: 'transparent',
            borderTopColor: progress > 0 ? color : 'transparent',
            borderRightColor: progress > 25 ? color : 'transparent',
            borderBottomColor: progress > 50 ? color : 'transparent',
            borderLeftColor: progress > 75 ? color : 'transparent',
            transform: [{ rotate: '-90deg' }],
          },
        ]}
      />
    </View>
  );
}

// Small widget (2x2)
function SmallWidget({
  streak,
  todayMinutes,
  onPress,
}: Pick<FocusWidgetProps, 'streak' | 'todayMinutes' | 'onPress'>) {
  return (
    <TouchableOpacity
      style={[styles.widget, styles.smallWidget]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.smallContent}>
        {/* Streak */}
        <View style={styles.smallStat}>
          <Text style={styles.smallStatIcon}>🔥</Text>
          <Text style={styles.smallStatValue}>{streak}</Text>
          <Text style={styles.smallStatLabel}>streak</Text>
        </View>

        {/* Today's time */}
        <View style={styles.smallStat}>
          <Text style={styles.smallStatIcon}>⏱️</Text>
          <Text style={styles.smallStatValue}>{todayMinutes}</Text>
          <Text style={styles.smallStatLabel}>min today</Text>
        </View>
      </View>

      {/* App branding */}
      <View style={styles.brandingSmall}>
        <Text style={styles.brandingText}>Flow</Text>
      </View>
    </TouchableOpacity>
  );
}

// Medium widget (4x2)
function MediumWidget({
  streak,
  todayMinutes,
  todaySessions,
  dailyGoal = 60,
  onPress,
}: Pick<FocusWidgetProps, 'streak' | 'todayMinutes' | 'todaySessions' | 'dailyGoal' | 'onPress'>) {
  const progress = Math.min((todayMinutes / dailyGoal) * 100, 100);

  return (
    <TouchableOpacity
      style={[styles.widget, styles.mediumWidget]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.mediumContent}>
        {/* Left - Progress ring */}
        <View style={styles.progressSection}>
          <ProgressRing progress={progress} size={80} strokeWidth={8} />
          <View style={styles.progressCenter}>
            <Text style={styles.progressValue}>{Math.round(progress)}%</Text>
            <Text style={styles.progressLabel}>of goal</Text>
          </View>
        </View>

        {/* Right - Stats */}
        <View style={styles.statsSection}>
          <View style={styles.mediumStat}>
            <View style={styles.statRow}>
              <Text style={styles.statIcon}>🔥</Text>
              <Text style={styles.statValue}>{streak}</Text>
            </View>
            <Text style={styles.statLabel}>day streak</Text>
          </View>

          <View style={styles.mediumStat}>
            <View style={styles.statRow}>
              <Text style={styles.statIcon}>⏱️</Text>
              <Text style={styles.statValue}>{todayMinutes}m</Text>
            </View>
            <Text style={styles.statLabel}>focused today</Text>
          </View>

          <View style={styles.mediumStat}>
            <View style={styles.statRow}>
              <Text style={styles.statIcon}>🎯</Text>
              <Text style={styles.statValue}>{todaySessions}</Text>
            </View>
            <Text style={styles.statLabel}>sessions</Text>
          </View>
        </View>
      </View>

      {/* CTA */}
      <View style={styles.ctaContainer}>
        <Text style={styles.ctaText}>Tap to start focusing</Text>
        <Text style={styles.ctaArrow}>→</Text>
      </View>
    </TouchableOpacity>
  );
}

// Large widget (4x4)
function LargeWidget({
  streak,
  todayMinutes,
  todaySessions,
  dailyGoal = 60,
  weeklyData = [0, 0, 0, 0, 0, 0, 0],
  onPress,
}: FocusWidgetProps) {
  const progress = Math.min((todayMinutes / dailyGoal) * 100, 100);
  const maxWeekly = Math.max(...weeklyData, dailyGoal);
  const weeklyTotal = weeklyData.reduce((sum, m) => sum + m, 0);
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const today = new Date().getDay();
  const todayIndex = today === 0 ? 6 : today - 1;

  return (
    <TouchableOpacity
      style={[styles.widget, styles.largeWidget]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Header */}
      <View style={styles.largeHeader}>
        <View>
          <Text style={styles.largeTitle}>Focus</Text>
          <Text style={styles.largeSubtitle}>
            {progress >= 100 ? 'Goal achieved!' : `${Math.round(progress)}% of daily goal`}
          </Text>
        </View>
        <View style={styles.streakBadge}>
          <Text style={styles.streakIcon}>🔥</Text>
          <Text style={styles.streakValue}>{streak}</Text>
        </View>
      </View>

      {/* Main stats row */}
      <View style={styles.mainStats}>
        <View style={styles.mainStat}>
          <Text style={styles.mainStatValue}>{todayMinutes}</Text>
          <Text style={styles.mainStatLabel}>min today</Text>
        </View>
        <View style={styles.mainStatDivider} />
        <View style={styles.mainStat}>
          <Text style={styles.mainStatValue}>{todaySessions}</Text>
          <Text style={styles.mainStatLabel}>sessions</Text>
        </View>
        <View style={styles.mainStatDivider} />
        <View style={styles.mainStat}>
          <Text style={styles.mainStatValue}>{weeklyTotal}</Text>
          <Text style={styles.mainStatLabel}>this week</Text>
        </View>
      </View>

      {/* Weekly chart */}
      <View style={styles.weeklyChart}>
        {weeklyData.map((minutes, i) => {
          const height = maxWeekly > 0 ? (minutes / maxWeekly) * 60 : 4;
          const isToday = i === todayIndex;

          return (
            <View key={i} style={styles.chartColumn}>
              <View style={styles.barWrapper}>
                <View
                  style={[
                    styles.chartBar,
                    {
                      height: Math.max(height, 4),
                      backgroundColor: isToday ? BRAND.blue : COLORS.subtle,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.chartLabel, isToday && styles.chartLabelActive]}>
                {days[i]}
              </Text>
            </View>
          );
        })}
      </View>

      {/* Goal progress bar */}
      <View style={styles.goalBar}>
        <View style={[styles.goalFill, { width: `${progress}%` }]} />
        <View style={styles.goalMarker} />
      </View>

      {/* Footer CTA */}
      <View style={styles.largeCta}>
        <Text style={styles.largeCtaText}>Start focusing</Text>
        <View style={styles.playButton}>
          <Text style={styles.playIcon}>▶</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export function FocusWidget({
  size = 'medium',
  streak,
  todayMinutes,
  todaySessions,
  dailyGoal,
  weeklyData,
  onPress,
}: FocusWidgetProps) {
  switch (size) {
    case 'small':
      return <SmallWidget streak={streak} todayMinutes={todayMinutes} onPress={onPress} />;
    case 'medium':
      return (
        <MediumWidget
          streak={streak}
          todayMinutes={todayMinutes}
          todaySessions={todaySessions}
          dailyGoal={dailyGoal}
          onPress={onPress}
        />
      );
    case 'large':
      return (
        <LargeWidget
          streak={streak}
          todayMinutes={todayMinutes}
          todaySessions={todaySessions}
          dailyGoal={dailyGoal}
          weeklyData={weeklyData}
          onPress={onPress}
        />
      );
  }
}

const styles = StyleSheet.create({
  // Base widget
  widget: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: { elevation: 4 },
    }),
  },

  // Ring components
  ringBase: {
    position: 'absolute',
  },
  ringProgress: {
    position: 'absolute',
  },

  // Small widget
  smallWidget: {
    width: 160,
    height: 160,
    padding: SPACING.md,
    justifyContent: 'space-between',
  },
  smallContent: {
    flex: 1,
    justifyContent: 'center',
    gap: SPACING.md,
  },
  smallStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  smallStatIcon: {
    fontSize: 18,
  },
  smallStatValue: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  smallStatLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  brandingSmall: {
    alignItems: 'flex-end',
  },
  brandingText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textTertiary,
    letterSpacing: 0.5,
  },

  // Medium widget
  mediumWidget: {
    width: SCREEN_WIDTH - SPACING.lg * 2,
    padding: SPACING.md,
  },
  mediumContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  progressSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.lg,
  },
  progressCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  progressValue: {
    fontSize: 18,
    fontWeight: '700',
    color: BRAND.blue,
  },
  progressLabel: {
    fontSize: 10,
    color: COLORS.textTertiary,
  },
  statsSection: {
    flex: 1,
    gap: SPACING.sm,
  },
  mediumStat: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  statIcon: {
    fontSize: 14,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  ctaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BRAND.blueSubtle,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    gap: SPACING.xs,
  },
  ctaText: {
    fontSize: 13,
    fontWeight: '600',
    color: BRAND.blue,
  },
  ctaArrow: {
    fontSize: 14,
    color: BRAND.blue,
  },

  // Large widget
  largeWidget: {
    width: SCREEN_WIDTH - SPACING.lg * 2,
    padding: SPACING.lg,
  },
  largeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.lg,
  },
  largeTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  largeSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${COLORS.warning}15`,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  streakIcon: {
    fontSize: 14,
  },
  streakValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.warning,
  },
  mainStats: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
  },
  mainStat: {
    flex: 1,
    alignItems: 'center',
  },
  mainStatValue: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  mainStatLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  mainStatDivider: {
    width: 1,
    backgroundColor: COLORS.divider,
    marginVertical: SPACING.xs,
  },

  // Weekly chart
  weeklyChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.xs,
  },
  chartColumn: {
    alignItems: 'center',
    flex: 1,
  },
  barWrapper: {
    height: 60,
    justifyContent: 'flex-end',
  },
  chartBar: {
    width: 20,
    borderRadius: 4,
    minHeight: 4,
  },
  chartLabel: {
    fontSize: 10,
    color: COLORS.textTertiary,
    marginTop: 4,
    fontWeight: '500',
  },
  chartLabelActive: {
    color: BRAND.blue,
    fontWeight: '700',
  },

  // Goal bar
  goalBar: {
    height: 6,
    backgroundColor: COLORS.subtle,
    borderRadius: 3,
    marginBottom: SPACING.md,
    overflow: 'visible',
    position: 'relative',
  },
  goalFill: {
    height: '100%',
    backgroundColor: BRAND.blue,
    borderRadius: 3,
  },
  goalMarker: {
    position: 'absolute',
    right: 0,
    top: -2,
    width: 2,
    height: 10,
    backgroundColor: COLORS.textTertiary,
    borderRadius: 1,
  },

  // Large CTA
  largeCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BRAND.blue,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    gap: SPACING.sm,
  },
  largeCtaText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  playButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    fontSize: 10,
    color: '#FFFFFF',
    marginLeft: 2,
  },
});
