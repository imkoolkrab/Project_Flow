// Focus Insights AI Dashboard - Advanced Analytics & Predictions
// Premium analytics powered by AI for $99/year value

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Circle, Line, Rect, Text as SvgText, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

// ============================================================================
// TYPES
// ============================================================================

interface DailyData {
  date: string;
  focusMinutes: number;
  sessions: number;
  productivity: number;
  distractions: number;
  streakMaintained: boolean;
}

interface WeeklyTrend {
  week: string;
  avgFocusMinutes: number;
  totalSessions: number;
  productivityScore: number;
  improvement: number;
}

interface AIInsight {
  id: string;
  type: 'achievement' | 'warning' | 'tip' | 'prediction';
  title: string;
  description: string;
  icon: string;
  color: string;
  actionable?: boolean;
  action?: string;
}

interface FocusMetrics {
  totalMinutes: number;
  totalSessions: number;
  avgSessionLength: number;
  longestStreak: number;
  currentStreak: number;
  productivityScore: number;
  weeklyGoalProgress: number;
  focusRating: string;
}

interface PredictiveData {
  optimalStartTime: string;
  predictedProductivity: number;
  recommendedSessionLength: number;
  burnoutRisk: 'low' | 'medium' | 'high';
  suggestedBreaks: number;
}

// ============================================================================
// MOCK DATA GENERATORS
// ============================================================================

const generateMockDailyData = (): DailyData[] => {
  const data: DailyData[] = [];
  const today = new Date();

  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const baseFocus = isWeekend ? 45 : 120;
    const variance = Math.random() * 60 - 30;

    data.push({
      date: date.toISOString().split('T')[0],
      focusMinutes: Math.max(0, Math.round(baseFocus + variance)),
      sessions: Math.round(2 + Math.random() * 4),
      productivity: Math.round(60 + Math.random() * 35),
      distractions: Math.round(Math.random() * 15),
      streakMaintained: Math.random() > 0.2,
    });
  }

  return data;
};

const generateMockInsights = (): AIInsight[] => [
  {
    id: '1',
    type: 'achievement',
    title: 'Productivity Surge!',
    description: 'Your focus time increased 23% this week compared to last week.',
    icon: 'trending-up',
    color: '#10B981',
  },
  {
    id: '2',
    type: 'prediction',
    title: 'Optimal Focus Window',
    description: 'Based on your patterns, 9:30 AM - 11:30 AM is your peak productivity time.',
    icon: 'sunny',
    color: '#F59E0B',
    actionable: true,
    action: 'Schedule Focus Session',
  },
  {
    id: '3',
    type: 'tip',
    title: 'Break Optimization',
    description: 'Taking 5-min breaks every 25 min could boost your productivity by 15%.',
    icon: 'bulb',
    color: '#E8863A',
    actionable: true,
    action: 'Enable Smart Breaks',
  },
  {
    id: '4',
    type: 'warning',
    title: 'Burnout Risk Detected',
    description: 'You\'ve had 4+ hour sessions 3 days in a row. Consider shorter sessions.',
    icon: 'warning',
    color: '#EF4444',
    actionable: true,
    action: 'View Recommendations',
  },
];

const generateMockMetrics = (): FocusMetrics => ({
  totalMinutes: 2847,
  totalSessions: 89,
  avgSessionLength: 32,
  longestStreak: 14,
  currentStreak: 7,
  productivityScore: 78,
  weeklyGoalProgress: 85,
  focusRating: 'Exceptional',
});

const generateMockPredictions = (): PredictiveData => ({
  optimalStartTime: '9:30 AM',
  predictedProductivity: 85,
  recommendedSessionLength: 45,
  burnoutRisk: 'low',
  suggestedBreaks: 3,
});

// ============================================================================
// CHART COMPONENTS
// ============================================================================

const ProductivityChart: React.FC<{ data: DailyData[] }> = ({ data }) => {
  const chartWidth = width - 48;
  const chartHeight = 160;
  const padding = { top: 20, right: 10, bottom: 30, left: 40 };
  const graphWidth = chartWidth - padding.left - padding.right;
  const graphHeight = chartHeight - padding.top - padding.bottom;

  const last7Days = data.slice(-7);
  const maxValue = Math.max(...last7Days.map((d) => d.focusMinutes), 1);

  const getX = (index: number) => padding.left + (index / (last7Days.length - 1)) * graphWidth;
  const getY = (value: number) => padding.top + graphHeight - (value / maxValue) * graphHeight;

  // Create path
  const pathData = last7Days.map((d, i) => {
    const x = getX(i);
    const y = getY(d.focusMinutes);
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  // Create area path
  const areaPath = pathData +
    ` L ${getX(last7Days.length - 1)} ${chartHeight - padding.bottom}` +
    ` L ${padding.left} ${chartHeight - padding.bottom} Z`;

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>Focus Time (Last 7 Days)</Text>
      <Svg width={chartWidth} height={chartHeight}>
        <Defs>
          <SvgGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#E8863A" stopOpacity="0.4" />
            <Stop offset="1" stopColor="#E8863A" stopOpacity="0" />
          </SvgGradient>
          <SvgGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#6366F1" />
            <Stop offset="1" stopColor="#F0A868" />
          </SvgGradient>
        </Defs>

        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
          <Line
            key={i}
            x1={padding.left}
            y1={padding.top + graphHeight * (1 - ratio)}
            x2={chartWidth - padding.right}
            y2={padding.top + graphHeight * (1 - ratio)}
            stroke="rgba(255,255,255,0.1)"
            strokeDasharray="4,4"
          />
        ))}

        {/* Area fill */}
        <Path d={areaPath} fill="url(#areaGradient)" />

        {/* Line */}
        <Path d={pathData} stroke="url(#lineGradient)" strokeWidth={3} fill="none" />

        {/* Data points */}
        {last7Days.map((d, i) => (
          <Circle
            key={i}
            cx={getX(i)}
            cy={getY(d.focusMinutes)}
            r={5}
            fill="#E8863A"
            stroke="#fff"
            strokeWidth={2}
          />
        ))}

        {/* X-axis labels */}
        {last7Days.map((d, i) => {
          const date = new Date(d.date);
          return (
            <SvgText
              key={i}
              x={getX(i)}
              y={chartHeight - 8}
              fill="rgba(255,255,255,0.5)"
              fontSize={11}
              textAnchor="middle"
            >
              {days[date.getDay()]}
            </SvgText>
          );
        })}

        {/* Y-axis labels */}
        {[0, maxValue / 2, maxValue].map((value, i) => (
          <SvgText
            key={i}
            x={padding.left - 8}
            y={getY(value) + 4}
            fill="rgba(255,255,255,0.5)"
            fontSize={10}
            textAnchor="end"
          >
            {Math.round(value)}m
          </SvgText>
        ))}
      </Svg>
    </View>
  );
};

const ProductivityHeatmap: React.FC<{ data: DailyData[] }> = ({ data }) => {
  const cellSize = 14;
  const cellGap = 3;
  const weeks = 4;
  const daysPerWeek = 7;
  const chartWidth = (cellSize + cellGap) * weeks + cellGap;
  const chartHeight = (cellSize + cellGap) * daysPerWeek + cellGap;

  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const getColor = (minutes: number): string => {
    if (minutes === 0) return 'rgba(255,255,255,0.05)';
    if (minutes < 30) return 'rgba(99, 102, 241, 0.3)';
    if (minutes < 60) return 'rgba(99, 102, 241, 0.5)';
    if (minutes < 120) return 'rgba(99, 102, 241, 0.7)';
    return '#6366F1';
  };

  const last28Days = data.slice(-28);

  return (
    <View style={styles.heatmapContainer}>
      <Text style={styles.chartTitle}>Activity Heatmap (4 Weeks)</Text>
      <View style={styles.heatmapContent}>
        <View style={styles.heatmapDays}>
          {days.map((day, i) => (
            <Text key={i} style={styles.heatmapDayLabel}>{day}</Text>
          ))}
        </View>
        <Svg width={chartWidth} height={chartHeight}>
          {last28Days.map((d, i) => {
            const week = Math.floor(i / 7);
            const day = i % 7;
            return (
              <Rect
                key={i}
                x={week * (cellSize + cellGap) + cellGap}
                y={day * (cellSize + cellGap) + cellGap}
                width={cellSize}
                height={cellSize}
                rx={3}
                fill={getColor(d.focusMinutes)}
              />
            );
          })}
        </Svg>
      </View>
      <View style={styles.heatmapLegend}>
        <Text style={styles.legendLabel}>Less</Text>
        {['rgba(255,255,255,0.05)', 'rgba(99, 102, 241, 0.3)', 'rgba(99, 102, 241, 0.5)', 'rgba(99, 102, 241, 0.7)', '#6366F1'].map((color, i) => (
          <View key={i} style={[styles.legendCell, { backgroundColor: color }]} />
        ))}
        <Text style={styles.legendLabel}>More</Text>
      </View>
    </View>
  );
};

const CircularProgress: React.FC<{
  progress: number;
  size: number;
  strokeWidth: number;
  label: string;
  value: string;
  color: string;
}> = ({ progress, size, strokeWidth, label, value, color }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <View style={styles.circularContainer}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={[styles.circularContent, { width: size, height: size }]}>
        <Text style={[styles.circularValue, { color }]}>{value}</Text>
        <Text style={styles.circularLabel}>{label}</Text>
      </View>
    </View>
  );
};

// ============================================================================
// INSIGHT CARD
// ============================================================================

const InsightCard: React.FC<{ insight: AIInsight; onAction?: () => void }> = ({ insight, onAction }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onAction?.();
    });
  };

  const getGradient = (): string[] => {
    switch (insight.type) {
      case 'achievement':
        return ['rgba(16, 185, 129, 0.15)', 'rgba(16, 185, 129, 0.05)'];
      case 'warning':
        return ['rgba(239, 68, 68, 0.15)', 'rgba(239, 68, 68, 0.05)'];
      case 'prediction':
        return ['rgba(245, 158, 11, 0.15)', 'rgba(245, 158, 11, 0.05)'];
      default:
        return ['rgba(139, 92, 246, 0.15)', 'rgba(139, 92, 246, 0.05)'];
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={insight.actionable ? handlePress : undefined}
        activeOpacity={insight.actionable ? 0.7 : 1}
      >
        <LinearGradient colors={getGradient()} style={styles.insightCard}>
          <View style={[styles.insightIcon, { backgroundColor: `${insight.color}20` }]}>
            <Ionicons name={insight.icon as any} size={24} color={insight.color} />
          </View>
          <View style={styles.insightContent}>
            <Text style={styles.insightTitle}>{insight.title}</Text>
            <Text style={styles.insightDescription}>{insight.description}</Text>
            {insight.actionable && insight.action && (
              <View style={styles.insightAction}>
                <Text style={[styles.insightActionText, { color: insight.color }]}>
                  {insight.action}
                </Text>
                <Ionicons name="chevron-forward" size={16} color={insight.color} />
              </View>
            )}
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ============================================================================
// METRICS GRID
// ============================================================================

const MetricsGrid: React.FC<{ metrics: FocusMetrics }> = ({ metrics }) => {
  const metricItems = [
    {
      label: 'Total Focus',
      value: `${Math.floor(metrics.totalMinutes / 60)}h ${metrics.totalMinutes % 60}m`,
      icon: 'time',
      color: '#E8863A',
    },
    {
      label: 'Sessions',
      value: metrics.totalSessions.toString(),
      icon: 'layers',
      color: '#10B981',
    },
    {
      label: 'Avg Session',
      value: `${metrics.avgSessionLength}m`,
      icon: 'timer',
      color: '#F59E0B',
    },
    {
      label: 'Current Streak',
      value: `${metrics.currentStreak}d`,
      icon: 'flame',
      color: '#EF4444',
    },
  ];

  return (
    <View style={styles.metricsGrid}>
      {metricItems.map((item, index) => (
        <View key={item.label} style={styles.metricItem}>
          <View style={[styles.metricIcon, { backgroundColor: `${item.color}20` }]}>
            <Ionicons name={item.icon as any} size={20} color={item.color} />
          </View>
          <Text style={styles.metricValue}>{item.value}</Text>
          <Text style={styles.metricLabel}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
};

// ============================================================================
// PREDICTIVE PANEL
// ============================================================================

const PredictivePanel: React.FC<{ predictions: PredictiveData }> = ({ predictions }) => {
  const getBurnoutColor = (): string => {
    switch (predictions.burnoutRisk) {
      case 'low':
        return '#10B981';
      case 'medium':
        return '#F59E0B';
      case 'high':
        return '#EF4444';
    }
  };

  return (
    <View style={styles.predictiveContainer}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionIcon}>
          <Ionicons name="sparkles" size={20} color="#E8863A" />
        </View>
        <Text style={styles.sectionTitle}>AI Predictions</Text>
      </View>

      <View style={styles.predictiveGrid}>
        <LinearGradient
          colors={['rgba(99, 102, 241, 0.15)', 'rgba(99, 102, 241, 0.05)']}
          style={styles.predictiveItem}
        >
          <Ionicons name="sunny" size={24} color="#F59E0B" />
          <Text style={styles.predictiveValue}>{predictions.optimalStartTime}</Text>
          <Text style={styles.predictiveLabel}>Best Start Time</Text>
        </LinearGradient>

        <LinearGradient
          colors={['rgba(16, 185, 129, 0.15)', 'rgba(16, 185, 129, 0.05)']}
          style={styles.predictiveItem}
        >
          <Ionicons name="trending-up" size={24} color="#10B981" />
          <Text style={styles.predictiveValue}>{predictions.predictedProductivity}%</Text>
          <Text style={styles.predictiveLabel}>Expected Output</Text>
        </LinearGradient>

        <LinearGradient
          colors={['rgba(139, 92, 246, 0.15)', 'rgba(139, 92, 246, 0.05)']}
          style={styles.predictiveItem}
        >
          <Ionicons name="timer" size={24} color="#E8863A" />
          <Text style={styles.predictiveValue}>{predictions.recommendedSessionLength}m</Text>
          <Text style={styles.predictiveLabel}>Ideal Session</Text>
        </LinearGradient>

        <LinearGradient
          colors={[`${getBurnoutColor()}20`, `${getBurnoutColor()}05`]}
          style={styles.predictiveItem}
        >
          <Ionicons name="heart" size={24} color={getBurnoutColor()} />
          <Text style={[styles.predictiveValue, { color: getBurnoutColor() }]}>
            {predictions.burnoutRisk.toUpperCase()}
          </Text>
          <Text style={styles.predictiveLabel}>Burnout Risk</Text>
        </LinearGradient>
      </View>
    </View>
  );
};

// ============================================================================
// WEEKLY SUMMARY
// ============================================================================

const WeeklySummary: React.FC<{ data: DailyData[] }> = ({ data }) => {
  const thisWeek = data.slice(-7);
  const lastWeek = data.slice(-14, -7);

  const thisWeekTotal = thisWeek.reduce((sum, d) => sum + d.focusMinutes, 0);
  const lastWeekTotal = lastWeek.reduce((sum, d) => sum + d.focusMinutes, 0);
  const change = lastWeekTotal > 0 ? ((thisWeekTotal - lastWeekTotal) / lastWeekTotal) * 100 : 0;
  const isPositive = change >= 0;

  const thisWeekSessions = thisWeek.reduce((sum, d) => sum + d.sessions, 0);
  const avgProductivity = Math.round(thisWeek.reduce((sum, d) => sum + d.productivity, 0) / 7);

  return (
    <View style={styles.weeklySummary}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionIcon}>
          <Ionicons name="calendar" size={20} color="#E8863A" />
        </View>
        <Text style={styles.sectionTitle}>This Week</Text>
      </View>

      <View style={styles.weeklyStats}>
        <View style={styles.weeklyMainStat}>
          <Text style={styles.weeklyMainValue}>
            {Math.floor(thisWeekTotal / 60)}h {thisWeekTotal % 60}m
          </Text>
          <View style={styles.weeklyChange}>
            <Ionicons
              name={isPositive ? 'trending-up' : 'trending-down'}
              size={16}
              color={isPositive ? '#10B981' : '#EF4444'}
            />
            <Text style={[styles.weeklyChangeText, { color: isPositive ? '#10B981' : '#EF4444' }]}>
              {isPositive ? '+' : ''}{Math.round(change)}%
            </Text>
          </View>
        </View>
        <Text style={styles.weeklyMainLabel}>Total Focus Time</Text>

        <View style={styles.weeklySecondaryStats}>
          <View style={styles.weeklySecondaryStat}>
            <Text style={styles.weeklySecondaryValue}>{thisWeekSessions}</Text>
            <Text style={styles.weeklySecondaryLabel}>Sessions</Text>
          </View>
          <View style={styles.weeklyDivider} />
          <View style={styles.weeklySecondaryStat}>
            <Text style={styles.weeklySecondaryValue}>{avgProductivity}%</Text>
            <Text style={styles.weeklySecondaryLabel}>Avg Productivity</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

// ============================================================================
// MAIN DASHBOARD
// ============================================================================

export const FocusInsightsDashboard: React.FC<{
  onScheduleSession?: () => void;
  onViewRecommendations?: () => void;
}> = ({ onScheduleSession, onViewRecommendations }) => {
  const [refreshing, setRefreshing] = useState(false);
  const [dailyData, setDailyData] = useState<DailyData[]>(generateMockDailyData);
  const [insights, setInsights] = useState<AIInsight[]>(generateMockInsights);
  const [metrics, setMetrics] = useState<FocusMetrics>(generateMockMetrics);
  const [predictions, setPredictions] = useState<PredictiveData>(generateMockPredictions);
  const [activeTab, setActiveTab] = useState<'overview' | 'insights' | 'trends'>('overview');

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Simulate data refresh
    await new Promise((r) => setTimeout(r, 1500));
    setDailyData(generateMockDailyData());
    setInsights(generateMockInsights());
    setMetrics(generateMockMetrics());
    setPredictions(generateMockPredictions());

    setRefreshing(false);
  };

  const handleInsightAction = (insight: AIInsight) => {
    if (insight.action === 'Schedule Focus Session') {
      onScheduleSession?.();
    } else if (insight.action === 'View Recommendations') {
      onViewRecommendations?.();
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'grid' },
    { id: 'insights', label: 'AI Insights', icon: 'sparkles' },
    { id: 'trends', label: 'Trends', icon: 'stats-chart' },
  ];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0F172A', '#1E1B4B', '#0F172A']}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Focus Insights</Text>
          <Text style={styles.headerSubtitle}>AI-powered analytics</Text>
        </View>
        <CircularProgress
          progress={metrics.weeklyGoalProgress}
          size={56}
          strokeWidth={4}
          label="Goal"
          value={`${metrics.weeklyGoalProgress}%`}
          color="#E8863A"
        />
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.tabActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveTab(tab.id as any);
            }}
          >
            <Ionicons
              name={tab.icon as any}
              size={18}
              color={activeTab === tab.id ? '#E8863A' : 'rgba(255,255,255,0.5)'}
            />
            <Text style={[styles.tabLabel, activeTab === tab.id && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#E8863A"
          />
        }
      >
        <Animated.View style={{ opacity: fadeAnim }}>
          {activeTab === 'overview' && (
            <>
              {/* Metrics Grid */}
              <MetricsGrid metrics={metrics} />

              {/* Weekly Summary */}
              <WeeklySummary data={dailyData} />

              {/* Productivity Chart */}
              <ProductivityChart data={dailyData} />

              {/* Predictive Panel */}
              <PredictivePanel predictions={predictions} />
            </>
          )}

          {activeTab === 'insights' && (
            <>
              {/* AI Insights */}
              <View style={styles.insightsSection}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionIcon}>
                    <Ionicons name="sparkles" size={20} color="#E8863A" />
                  </View>
                  <Text style={styles.sectionTitle}>AI Insights</Text>
                </View>

                {insights.map((insight) => (
                  <InsightCard
                    key={insight.id}
                    insight={insight}
                    onAction={() => handleInsightAction(insight)}
                  />
                ))}
              </View>

              {/* Focus Rating */}
              <View style={styles.focusRating}>
                <LinearGradient
                  colors={['rgba(139, 92, 246, 0.2)', 'rgba(99, 102, 241, 0.1)']}
                  style={styles.focusRatingGradient}
                >
                  <View style={styles.focusRatingContent}>
                    <Text style={styles.focusRatingLabel}>Your Focus Rating</Text>
                    <Text style={styles.focusRatingValue}>{metrics.focusRating}</Text>
                    <Text style={styles.focusRatingDescription}>
                      Top 15% of Flow users this month
                    </Text>
                  </View>
                  <View style={styles.focusRatingBadge}>
                    <Ionicons name="trophy" size={40} color="#F59E0B" />
                  </View>
                </LinearGradient>
              </View>
            </>
          )}

          {activeTab === 'trends' && (
            <>
              {/* Heatmap */}
              <ProductivityHeatmap data={dailyData} />

              {/* Productivity Chart */}
              <ProductivityChart data={dailyData} />

              {/* Streak History */}
              <View style={styles.streakHistory}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionIcon}>
                    <Ionicons name="flame" size={20} color="#EF4444" />
                  </View>
                  <Text style={styles.sectionTitle}>Streak History</Text>
                </View>

                <View style={styles.streakStats}>
                  <View style={styles.streakStat}>
                    <Text style={styles.streakStatValue}>{metrics.currentStreak}</Text>
                    <Text style={styles.streakStatLabel}>Current Streak</Text>
                  </View>
                  <View style={styles.streakDivider} />
                  <View style={styles.streakStat}>
                    <Text style={styles.streakStatValue}>{metrics.longestStreak}</Text>
                    <Text style={styles.streakStatLabel}>Longest Streak</Text>
                  </View>
                </View>
              </View>

              {/* Session Distribution */}
              <View style={styles.distribution}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionIcon}>
                    <Ionicons name="pie-chart" size={20} color="#10B981" />
                  </View>
                  <Text style={styles.sectionTitle}>Session Distribution</Text>
                </View>

                <View style={styles.distributionBars}>
                  {['Morning', 'Afternoon', 'Evening', 'Night'].map((time, i) => {
                    const values = [35, 45, 15, 5];
                    const colors = ['#F59E0B', '#10B981', '#E8863A', '#6366F1'];
                    return (
                      <View key={time} style={styles.distributionItem}>
                        <Text style={styles.distributionLabel}>{time}</Text>
                        <View style={styles.distributionBarBg}>
                          <View
                            style={[
                              styles.distributionBarFill,
                              { width: `${values[i]}%`, backgroundColor: colors[i] },
                            ]}
                          />
                        </View>
                        <Text style={styles.distributionValue}>{values[i]}%</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            </>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
};

// ============================================================================
// COMPACT WIDGET
// ============================================================================

export const FocusInsightsWidget: React.FC<{
  metrics: FocusMetrics;
  onPress?: () => void;
}> = ({ metrics, onPress }) => {
  return (
    <TouchableOpacity onPress={onPress}>
      <LinearGradient
        colors={['rgba(99, 102, 241, 0.15)', 'rgba(139, 92, 246, 0.1)']}
        style={styles.widgetContainer}
      >
        <View style={styles.widgetHeader}>
          <View style={styles.widgetIcon}>
            <Ionicons name="analytics" size={20} color="#E8863A" />
          </View>
          <Text style={styles.widgetTitle}>Focus Insights</Text>
          <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.5)" />
        </View>

        <View style={styles.widgetStats}>
          <View style={styles.widgetStat}>
            <Text style={styles.widgetStatValue}>{metrics.productivityScore}%</Text>
            <Text style={styles.widgetStatLabel}>Productivity</Text>
          </View>
          <View style={styles.widgetDivider} />
          <View style={styles.widgetStat}>
            <Text style={styles.widgetStatValue}>{metrics.currentStreak}d</Text>
            <Text style={styles.widgetStatLabel}>Streak</Text>
          </View>
          <View style={styles.widgetDivider} />
          <View style={styles.widgetStat}>
            <Text style={styles.widgetStatValue}>{metrics.weeklyGoalProgress}%</Text>
            <Text style={styles.widgetStatLabel}>Goal</Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

// ============================================================================
// EXPORTS
// ============================================================================

export {
  generateMockDailyData,
  generateMockInsights,
  generateMockMetrics,
  generateMockPredictions,
};

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  tabActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.5)',
  },
  tabLabelActive: {
    color: '#E8863A',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },

  // Section header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  sectionIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },

  // Metrics grid
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  metricItem: {
    width: (width - 44) / 2,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  metricIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  metricValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  metricLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },

  // Chart
  chartContainer: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },

  // Heatmap
  heatmapContainer: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  heatmapContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  heatmapDays: {
    gap: 7,
    paddingTop: 3,
  },
  heatmapDayLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.4)',
    height: 14,
  },
  heatmapLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 12,
  },
  legendLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.4)',
  },
  legendCell: {
    width: 12,
    height: 12,
    borderRadius: 3,
  },

  // Circular progress
  circularContainer: {
    position: 'relative',
  },
  circularContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circularValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  circularLabel: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.5)',
  },

  // Insight card
  insightCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    gap: 12,
  },
  insightIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  insightDescription: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    lineHeight: 20,
  },
  insightAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  insightActionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  insightsSection: {
    marginBottom: 24,
  },

  // Predictive panel
  predictiveContainer: {
    marginBottom: 24,
  },
  predictiveGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  predictiveItem: {
    width: (width - 44) / 2,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    gap: 8,
  },
  predictiveValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  predictiveLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
  },

  // Weekly summary
  weeklySummary: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  weeklyStats: {},
  weeklyMainStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  weeklyMainValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
  },
  weeklyChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  weeklyChangeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  weeklyMainLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
    marginBottom: 16,
  },
  weeklySecondaryStats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingTop: 16,
  },
  weeklySecondaryStat: {
    flex: 1,
    alignItems: 'center',
  },
  weeklySecondaryValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  weeklySecondaryLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
  },
  weeklyDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },

  // Focus rating
  focusRating: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
  },
  focusRatingGradient: {
    flexDirection: 'row',
    padding: 20,
  },
  focusRatingContent: {
    flex: 1,
  },
  focusRatingLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
  },
  focusRatingValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginVertical: 4,
  },
  focusRatingDescription: {
    fontSize: 13,
    color: '#E8863A',
  },
  focusRatingBadge: {
    justifyContent: 'center',
  },

  // Streak history
  streakHistory: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  streakStats: {
    flexDirection: 'row',
  },
  streakStat: {
    flex: 1,
    alignItems: 'center',
  },
  streakStatValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#EF4444',
  },
  streakStatLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  streakDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },

  // Distribution
  distribution: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  distributionBars: {
    gap: 16,
  },
  distributionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  distributionLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    width: 70,
  },
  distributionBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  distributionBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  distributionValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
    width: 36,
    textAlign: 'right',
  },

  // Widget
  widgetContainer: {
    borderRadius: 16,
    padding: 16,
  },
  widgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  widgetIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  widgetTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  widgetStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  widgetStat: {
    alignItems: 'center',
  },
  widgetStatValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  widgetStatLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 2,
  },
  widgetDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
});

export default FocusInsightsDashboard;
