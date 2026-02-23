import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  Platform,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/**
 * Weekly Focus Report
 *
 * A beautiful, shareable summary of the user's weekly focus performance.
 * Inspired by Apple Fitness+ weekly summaries and Spotify Wrapped.
 */

interface DailyData {
  day: string;
  minutes: number;
  sessions: number;
  avgRating: number;
}

interface WeeklyReportData {
  weekStartDate: Date;
  totalMinutes: number;
  totalSessions: number;
  avgSessionLength: number;
  longestSession: number;
  streak: number;
  dailyData: DailyData[];
  topHour: number;
  focusScore: number;
  trend: 'up' | 'down' | 'stable';
  percentileRank: number; // vs other users
  highlights: string[];
  improvement: {
    metric: string;
    value: number;
    unit: string;
  };
  challenge: {
    name: string;
    progress: number;
    target: number;
  };
}

// Animated stat card
function StatCard({
  value,
  label,
  icon,
  color,
  delay = 0,
}: {
  value: string | number;
  label: string;
  icon: string;
  color: string;
  delay?: number;
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[
      styles.statCard,
      {
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }
    ]}>
      <View style={[styles.statIconContainer, { backgroundColor: `${color}15` }]}>
        <Text style={styles.statIcon}>{icon}</Text>
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Animated.View>
  );
}

// Daily bar chart
function DailyChart({ data }: { data: DailyData[] }) {
  const maxMinutes = Math.max(...data.map(d => d.minutes), 60);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      delay: 200,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={[styles.chartContainer, { opacity: fadeAnim }]}>
      <Text style={styles.chartTitle}>Daily Focus</Text>
      <View style={styles.chartBars}>
        {data.map((day, index) => {
          const height = Math.max((day.minutes / maxMinutes) * 100, 4);
          const isToday = index === data.length - 1;

          return (
            <View key={day.day} style={styles.barContainer}>
              <View style={styles.barWrapper}>
                <LinearGradient
                  colors={isToday ? [BRAND.blue, BRAND.pink] : [`${BRAND.blue}60`, `${BRAND.blue}40`]}
                  style={[styles.bar, { height: `${height}%` }]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                />
              </View>
              <Text style={[styles.barLabel, isToday && styles.barLabelToday]}>
                {day.day}
              </Text>
              <Text style={styles.barMinutes}>{day.minutes}m</Text>
            </View>
          );
        })}
      </View>
    </Animated.View>
  );
}

// Focus Score Ring
function FocusScoreRing({ score, percentile }: { score: number; percentile: number }) {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 1000,
        delay: 300,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        delay: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const getScoreColor = () => {
    if (score >= 80) return COLORS.success;
    if (score >= 60) return BRAND.blue;
    if (score >= 40) return COLORS.warning;
    return COLORS.error;
  };

  return (
    <Animated.View style={[
      styles.scoreRingContainer,
      { transform: [{ scale: scaleAnim }] }
    ]}>
      <LinearGradient
        colors={[`${getScoreColor()}20`, 'transparent']}
        style={styles.scoreRingGlow}
      />

      <View style={styles.scoreRingOuter}>
        <View style={[styles.scoreRingProgress, { borderColor: getScoreColor() }]} />
        <View style={styles.scoreRingCenter}>
          <Text style={[styles.scoreRingValue, { color: getScoreColor() }]}>{score}</Text>
          <Text style={styles.scoreRingLabel}>Focus Score</Text>
        </View>
      </View>

      <View style={styles.percentileBadge}>
        <Text style={styles.percentileText}>Top {percentile}%</Text>
      </View>
    </Animated.View>
  );
}

// Highlight card
function HighlightCard({ text, index }: { text: string; index: number }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      delay: 400 + index * 100,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={[styles.highlightCard, { opacity: fadeAnim }]}>
      <Text style={styles.highlightEmoji}>✨</Text>
      <Text style={styles.highlightText}>{text}</Text>
    </Animated.View>
  );
}

// Improvement badge
function ImprovementBadge({
  metric,
  value,
  unit,
}: {
  metric: string;
  value: number;
  unit: string;
}) {
  const isPositive = value > 0;

  return (
    <View style={[
      styles.improvementBadge,
      { backgroundColor: isPositive ? `${COLORS.success}15` : `${COLORS.error}15` }
    ]}>
      <Text style={[
        styles.improvementValue,
        { color: isPositive ? COLORS.success : COLORS.error }
      ]}>
        {isPositive ? '+' : ''}{value}{unit}
      </Text>
      <Text style={styles.improvementMetric}>{metric}</Text>
    </View>
  );
}

// Challenge progress
function ChallengeProgress({
  name,
  progress,
  target,
}: {
  name: string;
  progress: number;
  target: number;
}) {
  const percentage = Math.min((progress / target) * 100, 100);

  return (
    <View style={styles.challengeContainer}>
      <View style={styles.challengeHeader}>
        <Text style={styles.challengeTitle}>{name}</Text>
        <Text style={styles.challengeProgress}>{progress}/{target}</Text>
      </View>
      <View style={styles.challengeBarBg}>
        <LinearGradient
          colors={[BRAND.blue, BRAND.pink]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.challengeBarFill, { width: `${percentage}%` }]}
        />
      </View>
    </View>
  );
}

// Main Weekly Report Component
export function WeeklyReport({ data }: { data: WeeklyReportData }) {
  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 6);
    return `${date.toLocaleDateString('en-US', options)} - ${endDate.toLocaleDateString('en-US', options)}`;
  };

  const formatHour = (hour: number) => {
    const h = hour > 12 ? hour - 12 : hour;
    const period = hour >= 12 ? 'PM' : 'AM';
    return `${h} ${period}`;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Weekly Report</Text>
        <Text style={styles.headerDate}>{formatDate(data.weekStartDate)}</Text>
      </View>

      {/* Focus Score */}
      <FocusScoreRing score={data.focusScore} percentile={data.percentileRank} />

      {/* Trend indicator */}
      <View style={[
        styles.trendBadge,
        { backgroundColor: data.trend === 'up' ? `${COLORS.success}15` : data.trend === 'down' ? `${COLORS.error}15` : COLORS.subtle }
      ]}>
        <Text style={[
          styles.trendText,
          { color: data.trend === 'up' ? COLORS.success : data.trend === 'down' ? COLORS.error : COLORS.textSecondary }
        ]}>
          {data.trend === 'up' ? '↑ Improving' : data.trend === 'down' ? '↓ Needs attention' : '→ Consistent'}
        </Text>
      </View>

      {/* Stats grid */}
      <View style={styles.statsGrid}>
        <StatCard
          value={`${Math.round(data.totalMinutes / 60)}h ${data.totalMinutes % 60}m`}
          label="Total Focus"
          icon="⏱️"
          color={BRAND.blue}
          delay={0}
        />
        <StatCard
          value={data.totalSessions}
          label="Sessions"
          icon="🎯"
          color={BRAND.pink}
          delay={100}
        />
        <StatCard
          value={`${data.avgSessionLength}m`}
          label="Avg Length"
          icon="📊"
          color="#E8863A"
          delay={200}
        />
        <StatCard
          value={`${data.streak}d`}
          label="Streak"
          icon="🔥"
          color={COLORS.warning}
          delay={300}
        />
      </View>

      {/* Daily chart */}
      <DailyChart data={data.dailyData} />

      {/* Peak performance */}
      <View style={styles.peakSection}>
        <View style={styles.peakCard}>
          <Text style={styles.peakIcon}>⭐</Text>
          <View style={styles.peakContent}>
            <Text style={styles.peakLabel}>Peak Focus Hour</Text>
            <Text style={styles.peakValue}>{formatHour(data.topHour)}</Text>
          </View>
        </View>
        <View style={styles.peakCard}>
          <Text style={styles.peakIcon}>🏆</Text>
          <View style={styles.peakContent}>
            <Text style={styles.peakLabel}>Longest Session</Text>
            <Text style={styles.peakValue}>{data.longestSession} min</Text>
          </View>
        </View>
      </View>

      {/* Improvement */}
      <View style={styles.improvementSection}>
        <Text style={styles.sectionTitle}>Week over Week</Text>
        <ImprovementBadge
          metric={data.improvement.metric}
          value={data.improvement.value}
          unit={data.improvement.unit}
        />
      </View>

      {/* Challenge */}
      <View style={styles.challengeSection}>
        <Text style={styles.sectionTitle}>Weekly Challenge</Text>
        <ChallengeProgress
          name={data.challenge.name}
          progress={data.challenge.progress}
          target={data.challenge.target}
        />
      </View>

      {/* Highlights */}
      <View style={styles.highlightsSection}>
        <Text style={styles.sectionTitle}>Highlights</Text>
        {data.highlights.map((highlight, index) => (
          <HighlightCard key={index} text={highlight} index={index} />
        ))}
      </View>

      {/* Share button */}
      <View style={styles.shareSection}>
        <LinearGradient
          colors={[BRAND.blue, BRAND.pink]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.shareButton}
        >
          <Text style={styles.shareButtonText}>Share Your Progress</Text>
        </LinearGradient>
        <Text style={styles.shareNote}>Inspire others with your focus journey</Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Keep going! You're building an incredible focus habit.</Text>
      </View>
    </ScrollView>
  );
}

// Mini report card for home screen
export function WeeklyReportMini({
  totalMinutes,
  trend,
  focusScore,
  onPress,
}: {
  totalMinutes: number;
  trend: 'up' | 'down' | 'stable';
  focusScore: number;
  onPress: () => void;
}) {
  return (
    <View style={styles.miniContainer}>
      <LinearGradient
        colors={[`${BRAND.blue}10`, `${BRAND.pink}05`]}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <View style={styles.miniHeader}>
        <Text style={styles.miniTitle}>This Week</Text>
        <View style={[
          styles.miniTrendBadge,
          { backgroundColor: trend === 'up' ? `${COLORS.success}20` : trend === 'down' ? `${COLORS.error}20` : COLORS.subtle }
        ]}>
          <Text style={[
            styles.miniTrendText,
            { color: trend === 'up' ? COLORS.success : trend === 'down' ? COLORS.error : COLORS.textSecondary }
          ]}>
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
          </Text>
        </View>
      </View>

      <View style={styles.miniStats}>
        <View style={styles.miniStat}>
          <Text style={styles.miniStatValue}>{Math.round(totalMinutes / 60)}h</Text>
          <Text style={styles.miniStatLabel}>focused</Text>
        </View>
        <View style={styles.miniDivider} />
        <View style={styles.miniStat}>
          <Text style={[styles.miniStatValue, { color: BRAND.pink }]}>{focusScore}</Text>
          <Text style={styles.miniStatLabel}>score</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },

  // Header
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  headerDate: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 4,
  },

  // Score ring
  scoreRingContainer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  scoreRingGlow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
  },
  scoreRingOuter: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 8,
    borderColor: COLORS.subtle,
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
  scoreRingProgress: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 8,
    borderLeftColor: 'transparent',
    borderBottomColor: 'transparent',
    transform: [{ rotate: '-45deg' }],
  },
  scoreRingCenter: {
    alignItems: 'center',
  },
  scoreRingValue: {
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: -2,
  },
  scoreRingLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: -4,
  },
  percentileBadge: {
    marginTop: SPACING.sm,
    backgroundColor: `${BRAND.pink}15`,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  percentileText: {
    fontSize: 12,
    fontWeight: '700',
    color: BRAND.pink,
  },

  // Trend badge
  trendBadge: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.xl,
  },
  trendText: {
    fontSize: 13,
    fontWeight: '600',
  },

  // Stats grid
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -SPACING.xs,
    marginBottom: SPACING.lg,
  },
  statCard: {
    width: '50%',
    padding: SPACING.xs,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  statIcon: {
    fontSize: 20,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 2,
  },

  // Chart
  chartContainer: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
  },
  chartBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: 120,
    alignItems: 'flex-end',
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
  },
  barWrapper: {
    width: 24,
    height: 100,
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textTertiary,
    marginTop: 6,
  },
  barLabelToday: {
    color: BRAND.blue,
    fontWeight: '700',
  },
  barMinutes: {
    fontSize: 9,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 2,
  },

  // Peak section
  peakSection: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  peakCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
    gap: SPACING.sm,
  },
  peakIcon: {
    fontSize: 24,
  },
  peakContent: {
    flex: 1,
  },
  peakLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textTertiary,
  },
  peakValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 2,
  },

  // Sections
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },

  // Improvement
  improvementSection: {
    marginBottom: SPACING.lg,
  },
  improvementBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    gap: SPACING.sm,
  },
  improvementValue: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  improvementMetric: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  // Challenge
  challengeSection: {
    marginBottom: SPACING.lg,
  },
  challengeContainer: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  challengeTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  challengeProgress: {
    fontSize: 13,
    fontWeight: '700',
    color: BRAND.blue,
  },
  challengeBarBg: {
    height: 8,
    backgroundColor: COLORS.subtle,
    borderRadius: 4,
    overflow: 'hidden',
  },
  challengeBarFill: {
    height: '100%',
    borderRadius: 4,
  },

  // Highlights
  highlightsSection: {
    marginBottom: SPACING.xl,
  },
  highlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.divider,
    gap: SPACING.sm,
  },
  highlightEmoji: {
    fontSize: 18,
  },
  highlightText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textPrimary,
    lineHeight: 20,
  },

  // Share
  shareSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  shareButton: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.full,
  },
  shareButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  shareNote: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: SPACING.sm,
  },

  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  footerText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },

  // Mini report
  miniContainer: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
    overflow: 'hidden',
  },
  miniHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  miniTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  miniTrendBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniTrendText: {
    fontSize: 14,
    fontWeight: '700',
  },
  miniStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniStat: {
    flex: 1,
  },
  miniStatValue: {
    fontSize: 24,
    fontWeight: '800',
    color: BRAND.blue,
    letterSpacing: -0.5,
  },
  miniStatLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textTertiary,
  },
  miniDivider: {
    width: 1,
    height: 30,
    backgroundColor: COLORS.divider,
    marginHorizontal: SPACING.md,
  },
});

export default WeeklyReport;
