// Weekly Digest - Beautiful Summary Reports
// Premium weekly insights for $99/year subscription

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  ScrollView,
  Share,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Circle, Rect, Line, Text as SvgText, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

// ============================================================================
// TYPES
// ============================================================================

interface WeeklyStats {
  totalFocusMinutes: number;
  totalSessions: number;
  avgSessionLength: number;
  longestSession: number;
  streakDays: number;
  goalsCompleted: number;
  productivityScore: number;
  improvement: number;
  rank: string;
  percentile: number;
}

interface DailyBreakdown {
  day: string;
  date: string;
  focusMinutes: number;
  sessions: number;
  goalMet: boolean;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  unlockedAt: Date;
}

interface AIHighlight {
  type: 'insight' | 'achievement' | 'tip' | 'milestone';
  title: string;
  description: string;
  icon: string;
  color: string;
}

interface WeeklyDigestData {
  weekOf: Date;
  stats: WeeklyStats;
  dailyBreakdown: DailyBreakdown[];
  achievements: Achievement[];
  highlights: AIHighlight[];
  topFocusDay: string;
  peakHour: string;
  mostProductiveTime: string;
}

// ============================================================================
// MOCK DATA
// ============================================================================

const generateMockDigest = (): WeeklyDigestData => {
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return {
    weekOf: weekStart,
    stats: {
      totalFocusMinutes: 847,
      totalSessions: 28,
      avgSessionLength: 30,
      longestSession: 90,
      streakDays: 7,
      goalsCompleted: 5,
      productivityScore: 85,
      improvement: 12,
      rank: 'Top Performer',
      percentile: 92,
    },
    dailyBreakdown: days.map((day, i) => ({
      day,
      date: new Date(weekStart.getTime() + i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      focusMinutes: Math.round(60 + Math.random() * 120),
      sessions: Math.round(2 + Math.random() * 4),
      goalMet: Math.random() > 0.3,
    })),
    achievements: [
      {
        id: '1',
        title: '7-Day Streak',
        description: 'Focused every day for a week',
        icon: 'flame',
        color: '#EF4444',
        unlockedAt: new Date(),
      },
      {
        id: '2',
        title: 'Early Bird',
        description: '5 sessions before 8 AM',
        icon: 'sunny',
        color: '#F59E0B',
        unlockedAt: new Date(),
      },
    ],
    highlights: [
      {
        type: 'achievement',
        title: 'Productivity Up 12%',
        description: 'Your focus time increased significantly compared to last week',
        icon: 'trending-up',
        color: '#10B981',
      },
      {
        type: 'insight',
        title: 'Peak Performance: 9-11 AM',
        description: '73% of your most productive sessions were in this window',
        icon: 'analytics',
        color: '#8B5CF6',
      },
      {
        type: 'tip',
        title: 'Consistency Champion',
        description: 'You focused every day this week - keep the momentum!',
        icon: 'ribbon',
        color: '#F59E0B',
      },
    ],
    topFocusDay: 'Wednesday',
    peakHour: '9:00 AM',
    mostProductiveTime: 'Morning',
  };
};

// ============================================================================
// CHART COMPONENTS
// ============================================================================

const WeeklyBarChart: React.FC<{ data: DailyBreakdown[] }> = ({ data }) => {
  const chartWidth = width - 64;
  const chartHeight = 160;
  const barWidth = (chartWidth - 48) / 7;
  const maxValue = Math.max(...data.map((d) => d.focusMinutes), 1);

  return (
    <View style={styles.barChartContainer}>
      <Text style={styles.chartTitle}>Daily Focus Time</Text>
      <Svg width={chartWidth} height={chartHeight}>
        <Defs>
          <SvgGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#8B5CF6" />
            <Stop offset="1" stopColor="#6366F1" />
          </SvgGradient>
        </Defs>

        {/* Grid lines */}
        {[0, 0.5, 1].map((ratio, i) => (
          <Line
            key={i}
            x1={0}
            y1={chartHeight - 30 - (chartHeight - 50) * ratio}
            x2={chartWidth}
            y2={chartHeight - 30 - (chartHeight - 50) * ratio}
            stroke="rgba(255,255,255,0.1)"
            strokeDasharray="4,4"
          />
        ))}

        {/* Bars */}
        {data.map((d, i) => {
          const barHeight = (d.focusMinutes / maxValue) * (chartHeight - 50);
          const x = i * barWidth + 24;
          const y = chartHeight - 30 - barHeight;

          return (
            <React.Fragment key={d.day}>
              <Rect
                x={x}
                y={y}
                width={barWidth - 8}
                height={barHeight}
                rx={6}
                fill="url(#barGradient)"
                opacity={d.goalMet ? 1 : 0.5}
              />
              {d.goalMet && (
                <Circle
                  cx={x + (barWidth - 8) / 2}
                  cy={y - 8}
                  r={4}
                  fill="#10B981"
                />
              )}
              <SvgText
                x={x + (barWidth - 8) / 2}
                y={chartHeight - 10}
                fill="rgba(255,255,255,0.6)"
                fontSize={11}
                textAnchor="middle"
              >
                {d.day}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
      <View style={styles.chartLegend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
          <Text style={styles.legendText}>Goal Met</Text>
        </View>
      </View>
    </View>
  );
};

const CircularProgressRing: React.FC<{
  progress: number;
  size: number;
  strokeWidth: number;
  color: string;
  label: string;
  value: string;
}> = ({ progress, size, strokeWidth, color, label, value }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const animatedOffset = useRef(new Animated.Value(circumference)).current;

  useEffect(() => {
    Animated.timing(animatedOffset, {
      toValue: strokeDashoffset,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  return (
    <View style={styles.ringContainer}>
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
      <View style={[styles.ringContent, { width: size, height: size }]}>
        <Text style={[styles.ringValue, { color }]}>{value}</Text>
        <Text style={styles.ringLabel}>{label}</Text>
      </View>
    </View>
  );
};

// ============================================================================
// STAT CARDS
// ============================================================================

const StatCard: React.FC<{
  icon: string;
  iconColor: string;
  label: string;
  value: string;
  subvalue?: string;
}> = ({ icon, iconColor, label, value, subvalue }) => (
  <View style={styles.statCard}>
    <View style={[styles.statIcon, { backgroundColor: `${iconColor}20` }]}>
      <Ionicons name={icon as any} size={20} color={iconColor} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
    {subvalue && <Text style={styles.statSubvalue}>{subvalue}</Text>}
  </View>
);

// ============================================================================
// HIGHLIGHT CARD
// ============================================================================

const HighlightCard: React.FC<{ highlight: AIHighlight; index: number }> = ({ highlight, index }) => {
  const slideAnim = useRef(new Animated.Value(50)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        delay: index * 100,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 400,
        delay: index * 100,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.highlightCard,
        {
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <LinearGradient
        colors={[`${highlight.color}15`, `${highlight.color}05`]}
        style={styles.highlightGradient}
      >
        <View style={[styles.highlightIcon, { backgroundColor: `${highlight.color}20` }]}>
          <Ionicons name={highlight.icon as any} size={24} color={highlight.color} />
        </View>
        <View style={styles.highlightContent}>
          <Text style={styles.highlightTitle}>{highlight.title}</Text>
          <Text style={styles.highlightDescription}>{highlight.description}</Text>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

// ============================================================================
// ACHIEVEMENT BADGE
// ============================================================================

const AchievementBadge: React.FC<{ achievement: Achievement }> = ({ achievement }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      style={[
        styles.achievementBadge,
        { transform: [{ scale: scaleAnim }] },
      ]}
    >
      <LinearGradient
        colors={[`${achievement.color}30`, `${achievement.color}10`]}
        style={styles.achievementGradient}
      >
        <Animated.View style={{ transform: [{ rotate }] }}>
          <View style={[styles.achievementIconBg, { backgroundColor: `${achievement.color}20` }]}>
            <Ionicons name={achievement.icon as any} size={24} color={achievement.color} />
          </View>
        </Animated.View>
        <Text style={styles.achievementTitle}>{achievement.title}</Text>
        <Text style={styles.achievementDesc}>{achievement.description}</Text>
      </LinearGradient>
    </Animated.View>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const WeeklyDigestScreen: React.FC<{
  onBack?: () => void;
  onShare?: () => void;
}> = ({ onBack, onShare }) => {
  const [digest] = useState<WeeklyDigestData>(generateMockDigest);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const formatDate = (date: Date): string => {
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 6);
    return `${date.toLocaleDateString('en-US', options)} - ${endDate.toLocaleDateString('en-US', options)}`;
  };

  const handleShare = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      await Share.share({
        message: `My Flow Weekly Digest!\n\n` +
          `Total Focus: ${Math.floor(digest.stats.totalFocusMinutes / 60)}h ${digest.stats.totalFocusMinutes % 60}m\n` +
          `Sessions: ${digest.stats.totalSessions}\n` +
          `Streak: ${digest.stats.streakDays} days\n` +
          `Productivity Score: ${digest.stats.productivityScore}%\n\n` +
          `#FlowApp #DeepWork #Productivity`,
      });
    } catch (error) {
      console.log('Share error:', error);
    }

    onShare?.();
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0F172A', '#1E1B4B', '#0F172A']}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <View style={styles.header}>
        {onBack && (
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        )}
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Weekly Digest</Text>
          <Text style={styles.headerDate}>{formatDate(digest.weekOf)}</Text>
        </View>
        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
          <Ionicons name="share-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* Hero Stats */}
          <View style={styles.heroSection}>
            <LinearGradient
              colors={['rgba(99, 102, 241, 0.2)', 'rgba(139, 92, 246, 0.1)']}
              style={styles.heroGradient}
            >
              <View style={styles.heroMain}>
                <CircularProgressRing
                  progress={digest.stats.productivityScore}
                  size={120}
                  strokeWidth={10}
                  color="#8B5CF6"
                  label="Productivity"
                  value={`${digest.stats.productivityScore}%`}
                />
                <View style={styles.heroStats}>
                  <View style={styles.heroStat}>
                    <Text style={styles.heroStatValue}>
                      {Math.floor(digest.stats.totalFocusMinutes / 60)}h {digest.stats.totalFocusMinutes % 60}m
                    </Text>
                    <Text style={styles.heroStatLabel}>Total Focus</Text>
                  </View>
                  <View style={styles.heroStat}>
                    <View style={styles.improvementBadge}>
                      <Ionicons name="trending-up" size={16} color="#10B981" />
                      <Text style={styles.improvementText}>+{digest.stats.improvement}%</Text>
                    </View>
                    <Text style={styles.heroStatLabel}>vs Last Week</Text>
                  </View>
                </View>
              </View>

              <View style={styles.rankBadge}>
                <Ionicons name="trophy" size={20} color="#F59E0B" />
                <Text style={styles.rankText}>{digest.stats.rank}</Text>
                <Text style={styles.percentileText}>Top {100 - digest.stats.percentile}%</Text>
              </View>
            </LinearGradient>
          </View>

          {/* Quick Stats Grid */}
          <View style={styles.statsGrid}>
            <StatCard
              icon="layers"
              iconColor="#6366F1"
              label="Sessions"
              value={digest.stats.totalSessions.toString()}
            />
            <StatCard
              icon="timer"
              iconColor="#10B981"
              label="Avg Length"
              value={`${digest.stats.avgSessionLength}m`}
            />
            <StatCard
              icon="flame"
              iconColor="#EF4444"
              label="Streak"
              value={`${digest.stats.streakDays}d`}
            />
            <StatCard
              icon="checkmark-circle"
              iconColor="#F59E0B"
              label="Goals Met"
              value={digest.stats.goalsCompleted.toString()}
            />
          </View>

          {/* Daily Breakdown Chart */}
          <WeeklyBarChart data={digest.dailyBreakdown} />

          {/* AI Highlights */}
          <View style={styles.highlightsSection}>
            <View style={styles.sectionHeader}>
              <Ionicons name="sparkles" size={20} color="#8B5CF6" />
              <Text style={styles.sectionTitle}>AI Highlights</Text>
            </View>
            {digest.highlights.map((highlight, index) => (
              <HighlightCard key={index} highlight={highlight} index={index} />
            ))}
          </View>

          {/* Achievements Unlocked */}
          {digest.achievements.length > 0 && (
            <View style={styles.achievementsSection}>
              <View style={styles.sectionHeader}>
                <Ionicons name="trophy" size={20} color="#F59E0B" />
                <Text style={styles.sectionTitle}>Achievements Unlocked</Text>
              </View>
              <View style={styles.achievementsGrid}>
                {digest.achievements.map((achievement) => (
                  <AchievementBadge key={achievement.id} achievement={achievement} />
                ))}
              </View>
            </View>
          )}

          {/* Insights Summary */}
          <View style={styles.insightsSummary}>
            <LinearGradient
              colors={['rgba(16, 185, 129, 0.15)', 'rgba(16, 185, 129, 0.05)']}
              style={styles.insightsGradient}
            >
              <Text style={styles.insightsTitle}>Weekly Insights</Text>
              <View style={styles.insightsList}>
                <View style={styles.insightItem}>
                  <Ionicons name="calendar" size={18} color="#10B981" />
                  <Text style={styles.insightText}>
                    Best day: <Text style={styles.insightHighlight}>{digest.topFocusDay}</Text>
                  </Text>
                </View>
                <View style={styles.insightItem}>
                  <Ionicons name="time" size={18} color="#10B981" />
                  <Text style={styles.insightText}>
                    Peak hour: <Text style={styles.insightHighlight}>{digest.peakHour}</Text>
                  </Text>
                </View>
                <View style={styles.insightItem}>
                  <Ionicons name="sunny" size={18} color="#10B981" />
                  <Text style={styles.insightText}>
                    Most productive: <Text style={styles.insightHighlight}>{digest.mostProductiveTime}</Text>
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          {/* Share CTA */}
          <TouchableOpacity style={styles.shareCTA} onPress={handleShare}>
            <LinearGradient
              colors={['#6366F1', '#8B5CF6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.shareCTAGradient}
            >
              <Ionicons name="share-social" size={20} color="#fff" />
              <Text style={styles.shareCTAText}>Share Your Progress</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
};

// ============================================================================
// COMPACT WIDGET
// ============================================================================

export const WeeklyDigestWidget: React.FC<{
  stats: WeeklyStats;
  onPress?: () => void;
}> = ({ stats, onPress }) => {
  return (
    <TouchableOpacity onPress={onPress}>
      <LinearGradient
        colors={['rgba(99, 102, 241, 0.15)', 'rgba(139, 92, 246, 0.08)']}
        style={styles.widgetContainer}
      >
        <View style={styles.widgetHeader}>
          <View style={styles.widgetIcon}>
            <Ionicons name="document-text" size={20} color="#8B5CF6" />
          </View>
          <Text style={styles.widgetTitle}>Weekly Digest</Text>
          <View style={styles.widgetBadge}>
            <Text style={styles.widgetBadgeText}>New</Text>
          </View>
        </View>

        <View style={styles.widgetStats}>
          <View style={styles.widgetStat}>
            <Text style={styles.widgetStatValue}>
              {Math.floor(stats.totalFocusMinutes / 60)}h
            </Text>
            <Text style={styles.widgetStatLabel}>Focus</Text>
          </View>
          <View style={styles.widgetDivider} />
          <View style={styles.widgetStat}>
            <Text style={styles.widgetStatValue}>{stats.productivityScore}%</Text>
            <Text style={styles.widgetStatLabel}>Score</Text>
          </View>
          <View style={styles.widgetDivider} />
          <View style={styles.widgetStat}>
            <View style={styles.widgetImprovement}>
              <Ionicons name="trending-up" size={14} color="#10B981" />
              <Text style={[styles.widgetStatValue, { color: '#10B981' }]}>
                +{stats.improvement}%
              </Text>
            </View>
            <Text style={styles.widgetStatLabel}>vs Last</Text>
          </View>
        </View>

        <View style={styles.widgetCTA}>
          <Text style={styles.widgetCTAText}>View Full Report</Text>
          <Ionicons name="chevron-forward" size={16} color="#8B5CF6" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

// ============================================================================
// EXPORTS
// ============================================================================

export { generateMockDigest };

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
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  headerDate: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },

  // Hero section
  heroSection: {
    marginBottom: 24,
  },
  heroGradient: {
    borderRadius: 20,
    padding: 20,
  },
  heroMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    marginBottom: 16,
  },
  heroStats: {
    flex: 1,
    gap: 16,
  },
  heroStat: {},
  heroStatValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  heroStatLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  improvementBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  improvementText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#10B981',
  },
  rankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  rankText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F59E0B',
    flex: 1,
  },
  percentileText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
  },

  // Ring
  ringContainer: {
    position: 'relative',
  },
  ringContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  ringLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
  },

  // Stats grid
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: (width - 44) / 2,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  statSubvalue: {
    fontSize: 11,
    color: '#10B981',
    marginTop: 2,
  },

  // Bar chart
  barChartContainer: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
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
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
  },

  // Section header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },

  // Highlights
  highlightsSection: {
    marginBottom: 24,
  },
  highlightCard: {
    marginBottom: 12,
  },
  highlightGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 16,
  },
  highlightIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightContent: {
    flex: 1,
  },
  highlightTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  highlightDescription: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },

  // Achievements
  achievementsSection: {
    marginBottom: 24,
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  achievementBadge: {
    width: (width - 44) / 2,
  },
  achievementGradient: {
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
  },
  achievementIconBg: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  achievementDesc: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    marginTop: 4,
  },

  // Insights summary
  insightsSummary: {
    marginBottom: 24,
  },
  insightsGradient: {
    borderRadius: 16,
    padding: 20,
  },
  insightsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },
  insightsList: {
    gap: 12,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  insightText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  insightHighlight: {
    fontWeight: '600',
    color: '#10B981',
  },

  // Share CTA
  shareCTA: {
    marginBottom: 24,
  },
  shareCTAGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
  },
  shareCTAText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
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
  widgetBadge: {
    backgroundColor: '#EF4444',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  widgetBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
  },
  widgetStats: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  widgetStat: {
    flex: 1,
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
    marginHorizontal: 8,
  },
  widgetImprovement: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  widgetCTA: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  widgetCTAText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8B5CF6',
  },
});

export default WeeklyDigestScreen;
