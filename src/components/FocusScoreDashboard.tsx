import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/**
 * Focus Score Dashboard
 *
 * A premium Apple-style dashboard showing the user's focus health
 * with animated ring progress, trend indicators, and AI insights.
 */

interface FocusScoreProps {
  score: number; // 0-100
  trend: 'up' | 'down' | 'stable';
  consistency: number; // 0-100
  streak: number;
  todayMinutes: number;
  weeklyAvg: number;
  peakHour: number;
  focusMaturity: 'beginner' | 'developing' | 'intermediate' | 'advanced' | 'master';
}

// Focus Score Ring Component
function ScoreRing({
  score,
  size = 180,
  strokeWidth = 14
}: {
  score: number;
  size?: number;
  strokeWidth?: number;
}) {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    Animated.spring(animatedValue, {
      toValue: score / 100,
      friction: 8,
      tension: 40,
      useNativeDriver: false,
    }).start();
  }, [score]);

  const getScoreColor = () => {
    if (score >= 80) return COLORS.success;
    if (score >= 60) return BRAND.blue;
    if (score >= 40) return COLORS.warning;
    return COLORS.error;
  };

  const getScoreLabel = () => {
    if (score >= 90) return 'Exceptional';
    if (score >= 80) return 'Excellent';
    if (score >= 70) return 'Great';
    if (score >= 60) return 'Good';
    if (score >= 50) return 'Building';
    if (score >= 40) return 'Developing';
    return 'Starting';
  };

  return (
    <View style={[styles.ringContainer, { width: size, height: size }]}>
      {/* Background ring */}
      <View style={[
        styles.ringBackground,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: strokeWidth,
        }
      ]} />

      {/* Animated progress ring - simulated with View */}
      <Animated.View style={[
        styles.ringProgress,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: strokeWidth,
          borderColor: getScoreColor(),
          transform: [{
            rotate: animatedValue.interpolate({
              inputRange: [0, 1],
              outputRange: ['-90deg', '270deg'],
            }),
          }],
        }
      ]} />

      {/* Center content */}
      <View style={styles.ringCenter}>
        <Text style={[styles.scoreNumber, { color: getScoreColor() }]}>
          {score}
        </Text>
        <Text style={styles.scoreLabel}>{getScoreLabel()}</Text>
      </View>

      {/* Glow effect */}
      <View style={[
        styles.ringGlow,
        {
          width: size + 20,
          height: size + 20,
          borderRadius: (size + 20) / 2,
          backgroundColor: `${getScoreColor()}10`,
        }
      ]} />
    </View>
  );
}

// Mini Metric Card
function MetricCard({
  icon,
  value,
  label,
  trend,
  color = BRAND.blue,
}: {
  icon: string;
  value: string | number;
  label: string;
  trend?: 'up' | 'down' | 'stable';
  color?: string;
}) {
  return (
    <View style={styles.metricCard}>
      <View style={[styles.metricIconContainer, { backgroundColor: `${color}15` }]}>
        <Text style={styles.metricIcon}>{icon}</Text>
      </View>
      <View style={styles.metricContent}>
        <View style={styles.metricValueRow}>
          <Text style={[styles.metricValue, { color }]}>{value}</Text>
          {trend && (
            <Text style={[
              styles.trendIndicator,
              { color: trend === 'up' ? COLORS.success : trend === 'down' ? COLORS.error : COLORS.textTertiary }
            ]}>
              {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
            </Text>
          )}
        </View>
        <Text style={styles.metricLabel}>{label}</Text>
      </View>
    </View>
  );
}

// Focus Maturity Badge
function MaturityBadge({ level }: { level: string }) {
  const config = {
    beginner: { emoji: '🌱', label: 'Beginner', color: '#22C55E' },
    developing: { emoji: '🌿', label: 'Developing', color: '#3B82F6' },
    intermediate: { emoji: '🌳', label: 'Intermediate', color: '#E8863A' },
    advanced: { emoji: '🌲', label: 'Advanced', color: '#F59E0B' },
    master: { emoji: '🏔️', label: 'Master', color: '#0D7C66' },
  }[level] || { emoji: '🌱', label: 'Beginner', color: '#22C55E' };

  return (
    <View style={[styles.maturityBadge, { backgroundColor: `${config.color}15` }]}>
      <Text style={styles.maturityEmoji}>{config.emoji}</Text>
      <Text style={[styles.maturityLabel, { color: config.color }]}>{config.label}</Text>
    </View>
  );
}

export function FocusScoreDashboard({
  score,
  trend,
  consistency,
  streak,
  todayMinutes,
  weeklyAvg,
  peakHour,
  focusMaturity,
}: FocusScoreProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const formatPeakHour = (hour: number) => {
    const h = hour > 12 ? hour - 12 : hour;
    const period = hour >= 12 ? 'PM' : 'AM';
    return `${h}${period}`;
  };

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Focus Score</Text>
          <Text style={styles.subtitle}>Your focus health at a glance</Text>
        </View>
        <MaturityBadge level={focusMaturity} />
      </View>

      {/* Main Score Ring */}
      <View style={styles.scoreSection}>
        <ScoreRing score={score} />

        {/* Trend indicator */}
        <View style={styles.trendBadge}>
          <Text style={[
            styles.trendText,
            { color: trend === 'up' ? COLORS.success : trend === 'down' ? COLORS.error : COLORS.textSecondary }
          ]}>
            {trend === 'up' ? '↑ Improving' : trend === 'down' ? '↓ Needs attention' : '→ Stable'}
          </Text>
        </View>
      </View>

      {/* Metric Cards Grid */}
      <View style={styles.metricsGrid}>
        <MetricCard
          icon="🔥"
          value={streak}
          label="Day Streak"
          color={COLORS.warning}
        />
        <MetricCard
          icon="⏱️"
          value={`${todayMinutes}m`}
          label="Today"
          trend={todayMinutes > weeklyAvg ? 'up' : todayMinutes < weeklyAvg ? 'down' : 'stable'}
          color={BRAND.blue}
        />
        <MetricCard
          icon="📊"
          value={`${consistency}%`}
          label="Consistency"
          color={BRAND.pink}
        />
        <MetricCard
          icon="⭐"
          value={formatPeakHour(peakHour)}
          label="Peak Hour"
          color="#E8863A"
        />
      </View>

      {/* Weekly Average Bar */}
      <View style={styles.weeklyBar}>
        <View style={styles.weeklyHeader}>
          <Text style={styles.weeklyLabel}>Weekly Average</Text>
          <Text style={styles.weeklyValue}>{weeklyAvg} min/day</Text>
        </View>
        <View style={styles.progressBarBg}>
          <LinearGradient
            colors={[BRAND.blue, BRAND.pink]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[
              styles.progressBarFill,
              { width: `${Math.min((weeklyAvg / 120) * 100, 100)}%` }
            ]}
          />
        </View>
        <View style={styles.progressLabels}>
          <Text style={styles.progressLabelText}>0</Text>
          <Text style={styles.progressLabelText}>60 min</Text>
          <Text style={styles.progressLabelText}>120 min</Text>
        </View>
      </View>
    </Animated.View>
  );
}

// Compact version for HomeScreen
export function FocusScoreCompact({
  score,
  trend,
}: {
  score: number;
  trend: 'up' | 'down' | 'stable';
}) {
  const getScoreColor = () => {
    if (score >= 80) return COLORS.success;
    if (score >= 60) return BRAND.blue;
    if (score >= 40) return COLORS.warning;
    return COLORS.error;
  };

  return (
    <View style={styles.compactContainer}>
      <LinearGradient
        colors={[`${getScoreColor()}15`, `${getScoreColor()}05`]}
        style={styles.compactGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <View style={styles.compactContent}>
        <View style={styles.compactScoreContainer}>
          <Text style={[styles.compactScore, { color: getScoreColor() }]}>{score}</Text>
          <Text style={styles.compactScoreLabel}>Focus Score</Text>
        </View>
        <View style={[styles.compactTrendBadge, { backgroundColor: `${getScoreColor()}20` }]}>
          <Text style={[styles.compactTrendText, { color: getScoreColor() }]}>
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.divider,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: { elevation: 4 },
    }),
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '400',
    color: COLORS.textTertiary,
    marginTop: 2,
  },

  // Maturity Badge
  maturityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    gap: 6,
  },
  maturityEmoji: {
    fontSize: 14,
  },
  maturityLabel: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Score Ring
  scoreSection: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  ringContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringBackground: {
    position: 'absolute',
    borderColor: COLORS.subtle,
  },
  ringProgress: {
    position: 'absolute',
    borderLeftColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  ringCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringGlow: {
    position: 'absolute',
    zIndex: -1,
  },
  scoreNumber: {
    fontSize: 48,
    fontWeight: '700',
    letterSpacing: -2,
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: -4,
  },
  trendBadge: {
    marginTop: SPACING.sm,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.subtle,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Metrics Grid
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -SPACING.xs,
    marginBottom: SPACING.md,
  },
  metricCard: {
    width: '50%',
    padding: SPACING.xs,
  },
  metricIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  metricIcon: {
    fontSize: 18,
  },
  metricContent: {
    flex: 1,
  },
  metricValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  trendIndicator: {
    fontSize: 14,
    fontWeight: '600',
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 2,
  },

  // Weekly Bar
  weeklyBar: {
    marginTop: SPACING.sm,
  },
  weeklyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  weeklyLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  weeklyValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: COLORS.subtle,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  progressLabelText: {
    fontSize: 10,
    fontWeight: '500',
    color: COLORS.textTertiary,
  },

  // Compact version
  compactContainer: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  compactGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  compactContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
  },
  compactScoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  compactScore: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -1,
  },
  compactScoreLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  compactTrendBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactTrendText: {
    fontSize: 16,
    fontWeight: '700',
  },
});

export default FocusScoreDashboard;
