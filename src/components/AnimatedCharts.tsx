/**
 * Animated Charts & Data Visualizations
 * Beautiful, animated charts that draw on screen
 *
 * Features:
 * - Animated rendering (draw on load)
 * - Interactive tap for details
 * - Gradient fills
 * - Smooth transitions
 * - Progress rings
 * - Bar charts
 * - Line charts
 * - Heatmaps
 */

import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path, Rect, Line, G } from 'react-native-svg';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - SPACING.xl * 2;

// ============================================
// ANIMATED PROGRESS RING
// ============================================

interface ProgressRingProps {
  progress: number; // 0-1
  size?: number;
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
  showPercentage?: boolean;
  duration?: number;
}

export function AnimatedProgressRing({
  progress,
  size = 120,
  strokeWidth = 12,
  color = BRAND.blue,
  backgroundColor = COLORS.systemGray6,
  showPercentage = true,
  duration = 1000,
}: ProgressRingProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [displayProgress, setDisplayProgress] = useState(0);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: progress,
      duration,
      useNativeDriver: false,
    }).start();

    // Animate percentage display
    const timer = setInterval(() => {
      animatedValue.addListener(({ value }) => {
        setDisplayProgress(Math.round(value * 100));
      });
    }, 16);

    return () => {
      clearInterval(timer);
      animatedValue.removeAllListeners();
    };
  }, [progress]);

  const strokeDashoffset = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  return (
    <View style={[styles.ringContainer, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        {/* Background circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={backgroundColor}
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* Animated progress circle */}
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>

      {showPercentage && (
        <View style={styles.ringCenter}>
          <Text style={[styles.ringPercentage, { color }]}>{displayProgress}%</Text>
        </View>
      )}
    </View>
  );
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// ============================================
// ANIMATED BAR CHART
// ============================================

interface BarChartData {
  label: string;
  value: number;
  color?: string;
}

interface BarChartProps {
  data: BarChartData[];
  height?: number;
  showValues?: boolean;
  animated?: boolean;
}

export function AnimatedBarChart({
  data,
  height = 200,
  showValues = true,
  animated = true,
}: BarChartProps) {
  const [animatedValues] = useState(
    data.map(() => new Animated.Value(0))
  );

  const maxValue = Math.max(...data.map((d) => d.value), 1);
  const barWidth = (CHART_WIDTH - SPACING.md * (data.length - 1)) / data.length;

  useEffect(() => {
    if (animated) {
      Animated.stagger(
        100,
        animatedValues.map((anim) =>
          Animated.spring(anim, {
            toValue: 1,
            tension: 50,
            friction: 8,
            useNativeDriver: false,
          })
        )
      ).start();
    } else {
      animatedValues.forEach((anim) => anim.setValue(1));
    }
  }, [data]);

  return (
    <View style={styles.chartContainer}>
      <View style={[styles.barChart, { height }]}>
        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * height;
          const animatedHeight = animatedValues[index].interpolate({
            inputRange: [0, 1],
            outputRange: [0, barHeight],
          });

          return (
            <View key={index} style={styles.barColumn}>
              <View style={styles.barWrapper}>
                {showValues && (
                  <Animated.Text
                    style={[
                      styles.barValue,
                      {
                        opacity: animatedValues[index],
                      },
                    ]}
                  >
                    {item.value}
                  </Animated.Text>
                )}
                <Animated.View
                  style={[
                    styles.bar,
                    {
                      width: barWidth - 8,
                      height: animatedHeight,
                      backgroundColor: item.color || BRAND.blue,
                    },
                  ]}
                />
              </View>
              <Text style={styles.barLabel} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

// ============================================
// ANIMATED LINE CHART
// ============================================

interface LineChartData {
  value: number;
  label?: string;
}

interface LineChartProps {
  data: LineChartData[];
  height?: number;
  color?: string;
  gradientColors?: string[];
  showDots?: boolean;
  animated?: boolean;
}

export function AnimatedLineChart({
  data,
  height = 150,
  color = BRAND.blue,
  gradientColors,
  showDots = true,
  animated = true,
}: LineChartProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;

  const maxValue = Math.max(...data.map((d) => d.value), 1);
  const pointSpacing = CHART_WIDTH / (data.length - 1 || 1);

  useEffect(() => {
    if (animated) {
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: false,
      }).start();
    } else {
      animatedValue.setValue(1);
    }
  }, [data]);

  // Generate path
  const pathData = data
    .map((point, index) => {
      const x = index * pointSpacing;
      const y = height - (point.value / maxValue) * height;
      return index === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
    })
    .join('');

  const strokeDasharray = CHART_WIDTH * data.length;
  const strokeDashoffset = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [strokeDasharray, 0],
  });

  return (
    <View style={styles.chartContainer}>
      <Svg width={CHART_WIDTH} height={height}>
        {/* Gradient fill under line */}
        {gradientColors && (
          <LinearGradient
            id="lineGradient"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
            colors={gradientColors}
          />
        )}

        {/* Animated line */}
        <AnimatedPath
          d={pathData}
          stroke={color}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
        />

        {/* Dots */}
        {showDots &&
          data.map((point, index) => {
            const x = index * pointSpacing;
            const y = height - (point.value / maxValue) * height;
            const scale = animatedValue.interpolate({
              inputRange: [0, index / data.length, (index + 1) / data.length, 1],
              outputRange: [0, 0, 1, 1],
              extrapolate: 'clamp',
            });

            return (
              <AnimatedCircle
                key={index}
                cx={x}
                cy={y}
                r={4}
                fill={color}
                scale={scale}
              />
            );
          })}
      </Svg>

      {/* Labels */}
      {data.some((d) => d.label) && (
        <View style={styles.lineChartLabels}>
          {data.map((point, index) => (
            <Text key={index} style={styles.lineChartLabel}>
              {point.label}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

const AnimatedPath = Animated.createAnimatedComponent(Path);

// ============================================
// HEATMAP CHART
// ============================================

interface HeatmapData {
  day: string;
  hours: number[]; // 24 values (0-23)
}

interface HeatmapProps {
  data: HeatmapData[];
  maxValue?: number;
}

export function HeatmapChart({ data, maxValue }: HeatmapProps) {
  const max = maxValue || Math.max(...data.flatMap((d) => d.hours), 1);
  const cellSize = (CHART_WIDTH - SPACING.md * 7) / 24;

  const getColor = (value: number) => {
    const intensity = value / max;
    if (intensity === 0) return COLORS.systemGray6;
    if (intensity < 0.25) return `${BRAND.blue}40`;
    if (intensity < 0.5) return `${BRAND.blue}70`;
    if (intensity < 0.75) return `${BRAND.blue}A0`;
    return BRAND.blue;
  };

  return (
    <View style={styles.chartContainer}>
      <View style={styles.heatmap}>
        {data.map((day, dayIndex) => (
          <View key={dayIndex} style={styles.heatmapRow}>
            <Text style={styles.heatmapLabel}>{day.day}</Text>
            <View style={styles.heatmapCells}>
              {day.hours.map((value, hourIndex) => (
                <View
                  key={hourIndex}
                  style={[
                    styles.heatmapCell,
                    {
                      width: cellSize,
                      height: cellSize,
                      backgroundColor: getColor(value),
                    },
                  ]}
                />
              ))}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

// ============================================
// STAT CARD WITH TREND
// ============================================

interface StatCardProps {
  title: string;
  value: string | number;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon?: React.ReactNode;
  color?: string;
}

export function AnimatedStatCard({
  title,
  value,
  trend,
  trendValue,
  icon,
  color = BRAND.blue,
}: StatCardProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const getTrendColor = () => {
    if (trend === 'up') return COLORS.success;
    if (trend === 'down') return COLORS.error;
    return COLORS.textSecondary;
  };

  const getTrendIcon = () => {
    if (trend === 'up') return '↑';
    if (trend === 'down') return '↓';
    return '→';
  };

  return (
    <Animated.View
      style={[
        styles.statCard,
        {
          transform: [{ scale: scaleAnim }],
          opacity: fadeAnim,
        },
      ]}
    >
      {icon && <View style={styles.statIcon}>{icon}</View>}

      <Text style={styles.statTitle}>{title}</Text>

      <Text style={[styles.statValue, { color }]}>{value}</Text>

      {trend && trendValue && (
        <View style={styles.statTrend}>
          <Text style={[styles.statTrendText, { color: getTrendColor() }]}>
            {getTrendIcon()} {trendValue}
          </Text>
        </View>
      )}
    </Animated.View>
  );
}

// ============================================
// SPARKLINE (Mini Line Chart)
// ============================================

interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  showDots?: boolean;
}

export function Sparkline({
  data,
  width = 80,
  height = 30,
  color = BRAND.blue,
  showDots = false,
}: SparklineProps) {
  const maxValue = Math.max(...data, 1);
  const pointSpacing = width / (data.length - 1 || 1);

  const pathData = data
    .map((value, index) => {
      const x = index * pointSpacing;
      const y = height - (value / maxValue) * height;
      return index === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
    })
    .join('');

  return (
    <Svg width={width} height={height}>
      <Path
        d={pathData}
        stroke={color}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {showDots &&
        data.map((value, index) => {
          const x = index * pointSpacing;
          const y = height - (value / maxValue) * height;
          return <Circle key={index} cx={x} cy={y} r={2} fill={color} />;
        })}
    </Svg>
  );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  chartContainer: {
    paddingVertical: SPACING.md,
  },

  // Progress Ring
  ringContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  ringCenter: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },

  ringPercentage: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '700',
  },

  // Bar Chart
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },

  barColumn: {
    flex: 1,
    alignItems: 'center',
  },

  barWrapper: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },

  bar: {
    borderTopLeftRadius: RADIUS.sm,
    borderTopRightRadius: RADIUS.sm,
  },

  barValue: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xxs,
  },

  barLabel: {
    fontSize: FONT_SIZES.caption2,
    color: COLORS.textTertiary,
    textAlign: 'center',
  },

  // Line Chart
  lineChartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
  },

  lineChartLabel: {
    fontSize: FONT_SIZES.caption2,
    color: COLORS.textTertiary,
  },

  // Heatmap
  heatmap: {
    gap: SPACING.xxs,
  },

  heatmapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  heatmapLabel: {
    width: 30,
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },

  heatmapCells: {
    flexDirection: 'row',
    gap: 2,
  },

  heatmapCell: {
    borderRadius: 2,
  },

  // Stat Card
  statCard: {
    backgroundColor: COLORS.card,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    minWidth: 120,
  },

  statIcon: {
    marginBottom: SPACING.sm,
  },

  statTitle: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },

  statValue: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },

  statTrend: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  statTrendText: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
  },
});
