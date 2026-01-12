/**
 * Advanced Analytics Dashboard
 * Deep insights with beautiful visualizations
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Circle, Line, Rect, G, Text as SvgText, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { COLORS, SPACING, RADIUS, LAYOUT, BRAND } from '../constants/theme';

const width = LAYOUT.screenWidth;

// ============================================
// TYPES
// ============================================

export interface DailyStats {
  date: Date;
  minutes: number;
  sessions: number;
  avgFlowScore: number;
  streak: number;
  goalMet: boolean;
}

export interface TimeDistribution {
  hour: number;
  minutes: number;
  percentage: number;
}

export interface ModeBreakdown {
  mode: string;
  minutes: number;
  sessions: number;
  percentage: number;
  avgDuration: number;
  color: string;
}

export interface ProductivityScore {
  overall: number;
  consistency: number;
  duration: number;
  quality: number;
  growth: number;
}

export interface Trend {
  metric: string;
  current: number;
  previous: number;
  change: number;
  changeType: 'up' | 'down' | 'same';
  insight: string;
}

export interface FocusPattern {
  pattern: string;
  description: string;
  strength: number;
  recommendation: string;
  icon: string;
}

// ============================================
// MOCK DATA
// ============================================

const generateMockDailyStats = (): DailyStats[] => {
  const stats: DailyStats[] = [];
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const baseMinutes = isWeekend ? 30 : 60;
    const variance = Math.random() * 60 - 30;

    stats.push({
      date,
      minutes: Math.max(0, Math.round(baseMinutes + variance)),
      sessions: Math.floor(Math.random() * 4) + 1,
      avgFlowScore: 3 + Math.random() * 2,
      streak: i < 15 ? 30 - i : 0,
      goalMet: Math.random() > 0.3,
    });
  }
  return stats;
};

const MOCK_DAILY_STATS = generateMockDailyStats();

const MOCK_TIME_DISTRIBUTION: TimeDistribution[] = [
  { hour: 6, minutes: 15, percentage: 3 },
  { hour: 7, minutes: 25, percentage: 5 },
  { hour: 8, minutes: 60, percentage: 12 },
  { hour: 9, minutes: 90, percentage: 18 },
  { hour: 10, minutes: 75, percentage: 15 },
  { hour: 11, minutes: 45, percentage: 9 },
  { hour: 12, minutes: 20, percentage: 4 },
  { hour: 13, minutes: 30, percentage: 6 },
  { hour: 14, minutes: 55, percentage: 11 },
  { hour: 15, minutes: 40, percentage: 8 },
  { hour: 16, minutes: 25, percentage: 5 },
  { hour: 17, minutes: 10, percentage: 2 },
  { hour: 18, minutes: 5, percentage: 1 },
  { hour: 19, minutes: 5, percentage: 1 },
];

const MOCK_MODE_BREAKDOWN: ModeBreakdown[] = [
  { mode: 'Deep Focus', minutes: 540, sessions: 18, percentage: 45, avgDuration: 30, color: '#6C5CE7' },
  { mode: 'Quick Focus', minutes: 240, sessions: 16, percentage: 20, avgDuration: 15, color: '#00cec9' },
  { mode: 'Standard', minutes: 300, sessions: 12, percentage: 25, avgDuration: 25, color: '#fdcb6e' },
  { mode: 'Custom', minutes: 120, sessions: 4, percentage: 10, avgDuration: 30, color: '#e17055' },
];

const MOCK_PRODUCTIVITY_SCORE: ProductivityScore = {
  overall: 78,
  consistency: 85,
  duration: 72,
  quality: 80,
  growth: 75,
};

const MOCK_TRENDS: Trend[] = [
  { metric: 'Weekly Focus Time', current: 420, previous: 350, change: 20, changeType: 'up', insight: 'Your best week this month!' },
  { metric: 'Average Session', current: 28, previous: 24, change: 17, changeType: 'up', insight: 'Sessions are getting longer' },
  { metric: 'Streak', current: 15, previous: 8, change: 87, changeType: 'up', insight: 'Incredible consistency!' },
  { metric: 'Flow Score', current: 4.2, previous: 4.5, change: -7, changeType: 'down', insight: 'Slightly lower focus quality' },
];

const MOCK_PATTERNS: FocusPattern[] = [
  { pattern: 'Morning Champion', description: 'You perform 40% better between 8-11 AM', strength: 0.85, recommendation: 'Schedule important work in mornings', icon: 'sunny' },
  { pattern: 'Session Optimizer', description: '25-30 min sessions have your highest completion rate', strength: 0.75, recommendation: 'Stick to this sweet spot', icon: 'timer' },
  { pattern: 'Weekday Warrior', description: 'Your weekday focus is 60% higher than weekends', strength: 0.9, recommendation: 'Consider light weekend sessions', icon: 'calendar' },
  { pattern: 'Streak Builder', description: 'Your focus improves after day 7 of a streak', strength: 0.7, recommendation: 'Push through the first week', icon: 'flame' },
];

// ============================================
// ANIMATED NUMBER
// ============================================

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  style?: object;
}

const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  duration = 1000,
  suffix = '',
  prefix = '',
  decimals = 0,
  style,
}) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(value * easeOut);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [value, duration]);

  return (
    <Text style={style}>
      {prefix}{displayValue.toFixed(decimals)}{suffix}
    </Text>
  );
};

// ============================================
// PRODUCTIVITY SCORE RING
// ============================================

interface ProductivityRingProps {
  score: ProductivityScore;
  size?: number;
}

export const ProductivityRing: React.FC<ProductivityRingProps> = ({ score, size = 200 }) => {
  const strokeWidth = 12;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = score.overall / 100;
  const dashOffset = circumference * (1 - progress);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.02, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const categories = [
    { label: 'Consistency', value: score.consistency, color: '#4CAF50' },
    { label: 'Duration', value: score.duration, color: '#2196F3' },
    { label: 'Quality', value: score.quality, color: '#FF9800' },
    { label: 'Growth', value: score.growth, color: '#E91E63' },
  ];

  return (
    <View style={styles.ringContainer}>
      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <Svg width={size} height={size}>
          <Defs>
            <SvgGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#6C5CE7" />
              <Stop offset="100%" stopColor="#a29bfe" />
            </SvgGradient>
          </Defs>
          {/* Background ring */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#2a2a2a"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress ring */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="url(#ringGradient)"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
      </Animated.View>
      <View style={[styles.ringCenter, { width: size, height: size }]}>
        <AnimatedNumber value={score.overall} style={styles.ringScore} suffix="" />
        <Text style={styles.ringLabel}>Productivity Score</Text>
      </View>
      <View style={styles.ringCategories}>
        {categories.map((cat) => (
          <View key={cat.label} style={styles.ringCategory}>
            <View style={[styles.categoryDot, { backgroundColor: cat.color }]} />
            <Text style={styles.categoryLabel}>{cat.label}</Text>
            <Text style={styles.categoryValue}>{cat.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// ============================================
// ACTIVITY HEATMAP
// ============================================

interface ActivityHeatmapProps {
  data?: DailyStats[];
  weeks?: number;
}

export const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({
  data = MOCK_DAILY_STATS,
  weeks = 4,
}) => {
  const cellSize = 14;
  const gap = 3;
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const getIntensity = (minutes: number): string => {
    if (minutes === 0) return '#1a1a1a';
    if (minutes < 15) return '#2d1f4e';
    if (minutes < 30) return '#4a3578';
    if (minutes < 60) return '#6C5CE7';
    return '#a29bfe';
  };

  const weeksData = useMemo(() => {
    const result: DailyStats[][] = [];
    for (let w = 0; w < weeks; w++) {
      const weekData: DailyStats[] = [];
      for (let d = 0; d < 7; d++) {
        const idx = w * 7 + d;
        if (idx < data.length) {
          weekData.push(data[idx]);
        }
      }
      result.push(weekData);
    }
    return result;
  }, [data, weeks]);

  return (
    <View style={styles.heatmapContainer}>
      <Text style={styles.heatmapTitle}>Activity Heatmap</Text>
      <View style={styles.heatmap}>
        <View style={styles.heatmapDays}>
          {days.map((day, i) => (
            <Text key={i} style={[styles.heatmapDay, { height: cellSize + gap }]}>{day}</Text>
          ))}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.heatmapGrid}>
            {weeksData.map((week, wi) => (
              <View key={wi} style={styles.heatmapWeek}>
                {week.map((day, di) => (
                  <View
                    key={di}
                    style={[
                      styles.heatmapCell,
                      {
                        width: cellSize,
                        height: cellSize,
                        backgroundColor: getIntensity(day.minutes),
                        marginBottom: gap,
                      },
                    ]}
                  />
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
      <View style={styles.heatmapLegend}>
        <Text style={styles.heatmapLegendText}>Less</Text>
        {[0, 15, 30, 60, 90].map((m) => (
          <View
            key={m}
            style={[styles.heatmapLegendCell, { backgroundColor: getIntensity(m) }]}
          />
        ))}
        <Text style={styles.heatmapLegendText}>More</Text>
      </View>
    </View>
  );
};

// ============================================
// TIME DISTRIBUTION CHART
// ============================================

interface TimeDistributionChartProps {
  data?: TimeDistribution[];
}

export const TimeDistributionChart: React.FC<TimeDistributionChartProps> = ({
  data = MOCK_TIME_DISTRIBUTION,
}) => {
  const chartWidth = width - 64;
  const chartHeight = 120;
  const barWidth = (chartWidth - 40) / data.length - 2;
  const maxMinutes = Math.max(...data.map(d => d.minutes));

  return (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>Focus Time by Hour</Text>
      <View style={styles.chart}>
        <Svg width={chartWidth} height={chartHeight + 30}>
          <Defs>
            <SvgGradient id="barGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor="#6C5CE7" />
              <Stop offset="100%" stopColor="#4a3578" />
            </SvgGradient>
          </Defs>
          {data.map((item, i) => {
            const barHeight = (item.minutes / maxMinutes) * chartHeight;
            const x = 20 + i * (barWidth + 2);
            const y = chartHeight - barHeight;
            const isHighest = item.minutes === maxMinutes;

            return (
              <G key={i}>
                <Rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={3}
                  fill={isHighest ? '#FFD93D' : 'url(#barGradient)'}
                />
                <SvgText
                  x={x + barWidth / 2}
                  y={chartHeight + 15}
                  fontSize={9}
                  fill="#666"
                  textAnchor="middle"
                >
                  {item.hour}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      </View>
      <View style={styles.chartInsight}>
        <Ionicons name="bulb" size={16} color="#FFD93D" />
        <Text style={styles.chartInsightText}>Peak focus: 9-10 AM (90 minutes)</Text>
      </View>
    </View>
  );
};

// ============================================
// MODE BREAKDOWN
// ============================================

interface ModeBreakdownChartProps {
  data?: ModeBreakdown[];
}

export const ModeBreakdownChart: React.FC<ModeBreakdownChartProps> = ({
  data = MOCK_MODE_BREAKDOWN,
}) => {
  const totalMinutes = data.reduce((sum, m) => sum + m.minutes, 0);

  return (
    <View style={styles.modeContainer}>
      <Text style={styles.chartTitle}>Session Types</Text>
      <View style={styles.modeChart}>
        {/* Stacked bar */}
        <View style={styles.stackedBar}>
          {data.map((mode) => (
            <View
              key={mode.mode}
              style={[
                styles.stackedSegment,
                { width: `${mode.percentage}%`, backgroundColor: mode.color },
              ]}
            />
          ))}
        </View>
        {/* Legend */}
        <View style={styles.modeLegend}>
          {data.map((mode) => (
            <View key={mode.mode} style={styles.modeItem}>
              <View style={[styles.modeColor, { backgroundColor: mode.color }]} />
              <View style={styles.modeInfo}>
                <Text style={styles.modeName}>{mode.mode}</Text>
                <Text style={styles.modeStats}>
                  {mode.minutes}m • {mode.sessions} sessions • avg {mode.avgDuration}m
                </Text>
              </View>
              <Text style={styles.modePercentage}>{mode.percentage}%</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

// ============================================
// TREND CARDS
// ============================================

interface TrendCardsProps {
  trends?: Trend[];
}

export const TrendCards: React.FC<TrendCardsProps> = ({ trends = MOCK_TRENDS }) => {
  return (
    <View style={styles.trendsContainer}>
      <Text style={styles.chartTitle}>Trends vs Last Period</Text>
      <View style={styles.trendsGrid}>
        {trends.map((trend) => (
          <View key={trend.metric} style={styles.trendCard}>
            <Text style={styles.trendMetric}>{trend.metric}</Text>
            <View style={styles.trendValues}>
              <Text style={styles.trendCurrent}>
                {typeof trend.current === 'number' && trend.current % 1 !== 0
                  ? trend.current.toFixed(1)
                  : trend.current}
              </Text>
              <View style={[
                styles.trendChange,
                { backgroundColor: trend.changeType === 'up' ? '#1b5e20' : trend.changeType === 'down' ? '#b71c1c' : '#424242' }
              ]}>
                <Ionicons
                  name={trend.changeType === 'up' ? 'arrow-up' : trend.changeType === 'down' ? 'arrow-down' : 'remove'}
                  size={12}
                  color="#fff"
                />
                <Text style={styles.trendChangeText}>
                  {Math.abs(trend.change)}%
                </Text>
              </View>
            </View>
            <Text style={styles.trendInsight}>{trend.insight}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// ============================================
// PATTERN CARDS
// ============================================

interface PatternCardsProps {
  patterns?: FocusPattern[];
}

export const PatternCards: React.FC<PatternCardsProps> = ({ patterns = MOCK_PATTERNS }) => {
  return (
    <View style={styles.patternsContainer}>
      <Text style={styles.chartTitle}>Your Focus Patterns</Text>
      {patterns.map((pattern) => (
        <View key={pattern.pattern} style={styles.patternCard}>
          <View style={styles.patternHeader}>
            <View style={styles.patternIcon}>
              <Ionicons name={pattern.icon as any} size={20} color="#6C5CE7" />
            </View>
            <View style={styles.patternInfo}>
              <Text style={styles.patternName}>{pattern.pattern}</Text>
              <Text style={styles.patternDescription}>{pattern.description}</Text>
            </View>
          </View>
          <View style={styles.patternStrength}>
            <View style={styles.strengthBar}>
              <View style={[styles.strengthFill, { width: `${pattern.strength * 100}%` }]} />
            </View>
            <Text style={styles.strengthText}>{Math.round(pattern.strength * 100)}%</Text>
          </View>
          <View style={styles.patternRecommendation}>
            <Ionicons name="bulb-outline" size={14} color="#FFD93D" />
            <Text style={styles.recommendationText}>{pattern.recommendation}</Text>
          </View>
        </View>
      ))}
    </View>
  );
};

// ============================================
// STREAK TIMELINE
// ============================================

interface StreakTimelineProps {
  currentStreak: number;
  longestStreak: number;
  streakHistory: { start: Date; end: Date; length: number }[];
}

export const StreakTimeline: React.FC<StreakTimelineProps> = ({
  currentStreak = 15,
  longestStreak = 32,
  streakHistory = [
    { start: new Date('2024-01-01'), end: new Date('2024-01-15'), length: 15 },
    { start: new Date('2024-01-20'), end: new Date('2024-02-20'), length: 32 },
    { start: new Date('2024-03-01'), end: new Date('2024-03-08'), length: 8 },
  ],
}) => {
  const milestones = [7, 14, 21, 30, 60, 100];
  const nextMilestone = milestones.find(m => m > currentStreak) || 100;
  const progress = (currentStreak / nextMilestone) * 100;

  return (
    <View style={styles.streakContainer}>
      <View style={styles.streakHeader}>
        <View style={styles.streakMain}>
          <View style={styles.fireIcon}>
            <Text style={styles.fireEmoji}>🔥</Text>
          </View>
          <View>
            <Text style={styles.streakCount}>{currentStreak}</Text>
            <Text style={styles.streakLabel}>Day Streak</Text>
          </View>
        </View>
        <View style={styles.streakBest}>
          <Text style={styles.bestLabel}>Best</Text>
          <Text style={styles.bestValue}>{longestStreak} days</Text>
        </View>
      </View>

      <View style={styles.milestoneProgress}>
        <Text style={styles.milestoneLabel}>Next milestone: {nextMilestone} days</Text>
        <View style={styles.milestoneBar}>
          <LinearGradient
            colors={['#FF6B35', '#FFD93D']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.milestoneFill, { width: `${progress}%` }]}
          />
        </View>
        <Text style={styles.milestoneDays}>{nextMilestone - currentStreak} days to go</Text>
      </View>

      <View style={styles.milestoneMarkers}>
        {milestones.map((m) => (
          <View
            key={m}
            style={[
              styles.milestoneMarker,
              currentStreak >= m && styles.milestoneMarkerReached,
            ]}
          >
            <Text style={[
              styles.milestoneMarkerText,
              currentStreak >= m && styles.milestoneMarkerTextReached,
            ]}>
              {m}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// ============================================
// WEEKLY COMPARISON
// ============================================

interface WeeklyComparisonProps {
  thisWeek: number[];
  lastWeek: number[];
}

export const WeeklyComparison: React.FC<WeeklyComparisonProps> = ({
  thisWeek = [45, 60, 30, 75, 50, 20, 40],
  lastWeek = [30, 45, 60, 40, 55, 15, 25],
}) => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const maxValue = Math.max(...thisWeek, ...lastWeek);
  const chartHeight = 100;
  const barWidth = (width - 80) / 7 / 2 - 4;

  const thisWeekTotal = thisWeek.reduce((a, b) => a + b, 0);
  const lastWeekTotal = lastWeek.reduce((a, b) => a + b, 0);
  const change = ((thisWeekTotal - lastWeekTotal) / lastWeekTotal) * 100;

  return (
    <View style={styles.comparisonContainer}>
      <View style={styles.comparisonHeader}>
        <Text style={styles.chartTitle}>Weekly Comparison</Text>
        <View style={[
          styles.changeIndicator,
          { backgroundColor: change >= 0 ? '#1b5e20' : '#b71c1c' }
        ]}>
          <Ionicons
            name={change >= 0 ? 'trending-up' : 'trending-down'}
            size={14}
            color="#fff"
          />
          <Text style={styles.changeIndicatorText}>
            {Math.abs(change).toFixed(0)}%
          </Text>
        </View>
      </View>

      <View style={styles.comparisonChart}>
        {days.map((day, i) => (
          <View key={day} style={styles.comparisonDay}>
            <View style={styles.comparisonBars}>
              <View
                style={[
                  styles.comparisonBar,
                  styles.lastWeekBar,
                  { height: (lastWeek[i] / maxValue) * chartHeight },
                ]}
              />
              <View
                style={[
                  styles.comparisonBar,
                  styles.thisWeekBar,
                  { height: (thisWeek[i] / maxValue) * chartHeight },
                ]}
              />
            </View>
            <Text style={styles.comparisonDayLabel}>{day}</Text>
          </View>
        ))}
      </View>

      <View style={styles.comparisonLegend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#6C5CE7' }]} />
          <Text style={styles.legendText}>This Week ({thisWeekTotal}m)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#444' }]} />
          <Text style={styles.legendText}>Last Week ({lastWeekTotal}m)</Text>
        </View>
      </View>
    </View>
  );
};

// ============================================
// MAIN ANALYTICS SCREEN
// ============================================

interface AnalyticsScreenProps {
  dailyStats?: DailyStats[];
  timeDistribution?: TimeDistribution[];
  modeBreakdown?: ModeBreakdown[];
  productivityScore?: ProductivityScore;
  trends?: Trend[];
  patterns?: FocusPattern[];
}

export const AnalyticsScreen: React.FC<AnalyticsScreenProps> = ({
  dailyStats = MOCK_DAILY_STATS,
  timeDistribution = MOCK_TIME_DISTRIBUTION,
  modeBreakdown = MOCK_MODE_BREAKDOWN,
  productivityScore = MOCK_PRODUCTIVITY_SCORE,
  trends = MOCK_TRENDS,
  patterns = MOCK_PATTERNS,
}) => {
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Analytics</Text>
        <View style={styles.periodSelector}>
          {(['week', 'month', 'year'] as const).map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.periodButton, period === p && styles.periodButtonActive]}
              onPress={() => setPeriod(p)}
            >
              <Text style={[styles.periodButtonText, period === p && styles.periodButtonTextActive]}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ProductivityRing score={productivityScore} />
      <TrendCards trends={trends} />
      <WeeklyComparison
        thisWeek={[45, 60, 30, 75, 50, 20, 40]}
        lastWeek={[30, 45, 60, 40, 55, 15, 25]}
      />
      <StreakTimeline currentStreak={15} longestStreak={32} streakHistory={[]} />
      <TimeDistributionChart data={timeDistribution} />
      <ModeBreakdownChart data={modeBreakdown} />
      <ActivityHeatmap data={dailyStats} />
      <PatternCards patterns={patterns} />

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    borderRadius: 10,
    padding: 4,
  },
  periodButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  periodButtonActive: {
    backgroundColor: '#6C5CE7',
  },
  periodButtonText: {
    fontSize: 12,
    color: '#888',
  },
  periodButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  // Ring
  ringContainer: {
    alignItems: 'center',
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
  },
  ringCenter: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringScore: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
  },
  ringLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  ringCategories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 16,
    gap: 16,
  },
  ringCategory: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  categoryLabel: {
    fontSize: 12,
    color: '#888',
  },
  categoryValue: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  // Heatmap
  heatmapContainer: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
  },
  heatmapTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },
  heatmap: {
    flexDirection: 'row',
  },
  heatmapDays: {
    marginRight: 8,
  },
  heatmapDay: {
    fontSize: 10,
    color: '#666',
    textAlign: 'right',
    justifyContent: 'center',
  },
  heatmapGrid: {
    flexDirection: 'row',
  },
  heatmapWeek: {
    marginRight: 3,
  },
  heatmapCell: {
    borderRadius: 3,
  },
  heatmapLegend: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 12,
    gap: 4,
  },
  heatmapLegendText: {
    fontSize: 10,
    color: '#666',
    marginHorizontal: 4,
  },
  heatmapLegendCell: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  // Chart
  chartContainer: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },
  chart: {
    alignItems: 'center',
  },
  chartInsight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  chartInsightText: {
    fontSize: 12,
    color: '#888',
  },
  // Mode
  modeContainer: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
  },
  modeChart: {},
  stackedBar: {
    flexDirection: 'row',
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 16,
  },
  stackedSegment: {
    height: '100%',
  },
  modeLegend: {},
  modeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  modeColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  modeInfo: {
    flex: 1,
  },
  modeName: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  modeStats: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  modePercentage: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6C5CE7',
  },
  // Trends
  trendsContainer: {
    marginBottom: 24,
  },
  trendsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  trendCard: {
    width: (width - 44) / 2,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 14,
  },
  trendMetric: {
    fontSize: 12,
    color: '#888',
    marginBottom: 8,
  },
  trendValues: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  trendCurrent: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  trendChange: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    gap: 2,
  },
  trendChangeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  trendInsight: {
    fontSize: 11,
    color: '#6C5CE7',
    fontStyle: 'italic',
  },
  // Patterns
  patternsContainer: {
    marginBottom: 24,
  },
  patternCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  patternHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  patternIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(108, 92, 231, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  patternInfo: {
    flex: 1,
  },
  patternName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  patternDescription: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  patternStrength: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  strengthBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#2a2a2a',
    borderRadius: 3,
    overflow: 'hidden',
  },
  strengthFill: {
    height: '100%',
    backgroundColor: '#6C5CE7',
    borderRadius: 3,
  },
  strengthText: {
    fontSize: 12,
    color: '#6C5CE7',
    fontWeight: '600',
    width: 36,
    textAlign: 'right',
  },
  patternRecommendation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 217, 61, 0.1)',
    padding: 10,
    borderRadius: 8,
  },
  recommendationText: {
    fontSize: 12,
    color: '#FFD93D',
    flex: 1,
  },
  // Streak
  streakContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  streakHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  streakMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fireIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 107, 53, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fireEmoji: {
    fontSize: 28,
  },
  streakCount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  streakLabel: {
    fontSize: 13,
    color: '#888',
  },
  streakBest: {
    alignItems: 'flex-end',
  },
  bestLabel: {
    fontSize: 12,
    color: '#888',
  },
  bestValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFD93D',
  },
  milestoneProgress: {
    marginBottom: 16,
  },
  milestoneLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 8,
  },
  milestoneBar: {
    height: 8,
    backgroundColor: '#2a2a2a',
    borderRadius: 4,
    overflow: 'hidden',
  },
  milestoneFill: {
    height: '100%',
    borderRadius: 4,
  },
  milestoneDays: {
    fontSize: 11,
    color: '#6C5CE7',
    textAlign: 'right',
    marginTop: 4,
  },
  milestoneMarkers: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  milestoneMarker: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: '#2a2a2a',
  },
  milestoneMarkerReached: {
    backgroundColor: '#6C5CE7',
  },
  milestoneMarkerText: {
    fontSize: 11,
    color: '#888',
  },
  milestoneMarkerTextReached: {
    color: '#fff',
    fontWeight: '600',
  },
  // Comparison
  comparisonContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  comparisonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  changeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  changeIndicatorText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  comparisonChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    marginBottom: 12,
  },
  comparisonDay: {
    alignItems: 'center',
  },
  comparisonBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    marginBottom: 8,
  },
  comparisonBar: {
    width: 16,
    borderRadius: 4,
  },
  lastWeekBar: {
    backgroundColor: '#444',
  },
  thisWeekBar: {
    backgroundColor: '#6C5CE7',
  },
  comparisonDayLabel: {
    fontSize: 10,
    color: '#666',
  },
  comparisonLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    color: '#888',
  },
});

export default AnalyticsScreen;
