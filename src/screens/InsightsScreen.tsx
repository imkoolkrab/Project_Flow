import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Platform,
  RefreshControl,
} from 'react-native';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { useSession } from '../hooks/useSession';
import { useStore } from '../hooks/useStore';
import { Card, AIInsightCard } from '../components';
import { formatMinutes } from '../utils/formatTime';
import { useAI } from '../hooks/useAI';
import { AchievementPrediction, ChallengeRecommendation } from '../services/ai/types';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CELL_SIZE = Math.floor((SCREEN_WIDTH - SPACING.md * 2 - SPACING.lg * 2 - 20) / 7);

// Heatmap Calendar Component
function HeatmapCalendar({ sessions }: { sessions: any[] }) {
  const weeks = useMemo(() => {
    const today = new Date();
    const weeksData: { date: Date; minutes: number }[][] = [];

    // Generate 12 weeks (3 months) of data
    for (let w = 11; w >= 0; w--) {
      const week: { date: Date; minutes: number }[] = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(today);
        date.setDate(date.getDate() - (w * 7 + (6 - d)));

        const dayMinutes = sessions
          .filter(s => new Date(s.date).toDateString() === date.toDateString())
          .reduce((sum, s) => sum + s.duration, 0);

        week.push({ date, minutes: dayMinutes });
      }
      weeksData.push(week);
    }

    return weeksData;
  }, [sessions]);

  const getHeatColor = (minutes: number) => {
    if (minutes === 0) return COLORS.subtle;
    if (minutes < 15) return `${COLORS.tint}40`;
    if (minutes < 30) return `${COLORS.tint}70`;
    if (minutes < 60) return `${COLORS.tint}A0`;
    return COLORS.tint;
  };

  const months = useMemo(() => {
    const monthLabels: { month: string; col: number }[] = [];
    let lastMonth = -1;

    weeks.forEach((week, weekIndex) => {
      const firstDayMonth = week[0].date.getMonth();
      if (firstDayMonth !== lastMonth) {
        monthLabels.push({
          month: week[0].date.toLocaleDateString('en', { month: 'short' }),
          col: weekIndex,
        });
        lastMonth = firstDayMonth;
      }
    });

    return monthLabels;
  }, [weeks]);

  return (
    <View style={styles.heatmapContainer}>
      {/* Month labels */}
      <View style={styles.monthLabels}>
        {months.map((m, i) => (
          <Text
            key={i}
            style={[
              styles.monthLabel,
              { left: m.col * (CELL_SIZE + 2) }
            ]}
          >
            {m.month}
          </Text>
        ))}
      </View>

      {/* Day labels */}
      <View style={styles.dayLabels}>
        <Text style={styles.dayLabel}>Mon</Text>
        <Text style={styles.dayLabel}>Wed</Text>
        <Text style={styles.dayLabel}>Fri</Text>
      </View>

      {/* Heatmap grid */}
      <View style={styles.heatmapGrid}>
        {weeks.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.heatmapWeek}>
            {week.map((day, dayIndex) => (
              <View
                key={dayIndex}
                style={[
                  styles.heatmapCell,
                  { backgroundColor: getHeatColor(day.minutes) },
                  day.date.toDateString() === new Date().toDateString() && styles.todayCell,
                ]}
              />
            ))}
          </View>
        ))}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <Text style={styles.legendLabel}>Less</Text>
        <View style={[styles.legendCell, { backgroundColor: COLORS.subtle }]} />
        <View style={[styles.legendCell, { backgroundColor: `${COLORS.tint}40` }]} />
        <View style={[styles.legendCell, { backgroundColor: `${COLORS.tint}70` }]} />
        <View style={[styles.legendCell, { backgroundColor: `${COLORS.tint}A0` }]} />
        <View style={[styles.legendCell, { backgroundColor: COLORS.tint }]} />
        <Text style={styles.legendLabel}>More</Text>
      </View>
    </View>
  );
}

// Time of Day Analysis
function TimeOfDayChart({ sessions }: { sessions: any[] }) {
  const hourData = useMemo(() => {
    const hours = new Array(24).fill(0);

    sessions.forEach(session => {
      const hour = new Date(session.date).getHours();
      hours[hour] += session.duration;
    });

    const maxMinutes = Math.max(...hours, 1);

    return hours.map((minutes, hour) => ({
      hour,
      minutes,
      percentage: (minutes / maxMinutes) * 100,
    }));
  }, [sessions]);

  const bestTime = useMemo(() => {
    const max = Math.max(...hourData.map(h => h.minutes));
    const bestHour = hourData.find(h => h.minutes === max);
    if (!bestHour || bestHour.minutes === 0) return null;

    const hour = bestHour.hour;
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:00 ${period}`;
  }, [hourData]);

  // Group into time periods
  const periods = useMemo(() => [
    { name: 'Morning', range: '6AM-12PM', hours: hourData.slice(6, 12), icon: '🌅' },
    { name: 'Afternoon', range: '12PM-6PM', hours: hourData.slice(12, 18), icon: '☀️' },
    { name: 'Evening', range: '6PM-10PM', hours: hourData.slice(18, 22), icon: '🌆' },
    { name: 'Night', range: '10PM-6AM', hours: [...hourData.slice(22), ...hourData.slice(0, 6)], icon: '🌙' },
  ].map(p => ({
    ...p,
    totalMinutes: p.hours.reduce((sum, h) => sum + h.minutes, 0),
  })), [hourData]);

  const maxPeriodMinutes = Math.max(...periods.map(p => p.totalMinutes), 1);

  return (
    <View>
      <View style={styles.periodGrid}>
        {periods.map((period) => (
          <View key={period.name} style={styles.periodItem}>
            <Text style={styles.periodIcon}>{period.icon}</Text>
            <Text style={styles.periodName}>{period.name}</Text>
            <View style={styles.periodBarContainer}>
              <View
                style={[
                  styles.periodBar,
                  { width: `${(period.totalMinutes / maxPeriodMinutes) * 100}%` }
                ]}
              />
            </View>
            <Text style={styles.periodMinutes}>
              {period.totalMinutes > 0 ? formatMinutes(period.totalMinutes) : '-'}
            </Text>
          </View>
        ))}
      </View>
      {bestTime && (
        <View style={styles.bestTimeContainer}>
          <Text style={styles.bestTimeLabel}>Peak Focus Time</Text>
          <Text style={styles.bestTimeValue}>{bestTime}</Text>
        </View>
      )}
    </View>
  );
}

// Productivity Score
function ProductivityScore({ stats, sessions }: { stats: any; sessions: any[] }) {
  const score = useMemo(() => {
    let total = 0;
    let factors = 0;

    // Streak factor (max 30 points)
    const streakScore = Math.min(stats.streak * 3, 30);
    total += streakScore;
    factors++;

    // Consistency factor - days active this month (max 25 points)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentSessions = sessions.filter(s => new Date(s.date) >= thirtyDaysAgo);
    const uniqueDays = new Set(recentSessions.map(s => new Date(s.date).toDateString())).size;
    const consistencyScore = Math.min((uniqueDays / 30) * 25, 25);
    total += consistencyScore;
    factors++;

    // Completion rate (max 25 points)
    const completed = sessions.filter(s => s.completed).length;
    const completionRate = sessions.length > 0 ? completed / sessions.length : 0;
    const completionScore = completionRate * 25;
    total += completionScore;
    factors++;

    // Average session length factor (max 20 points)
    const avgLength = sessions.length > 0
      ? sessions.reduce((sum, s) => sum + s.duration, 0) / sessions.length
      : 0;
    const lengthScore = Math.min((avgLength / 45) * 20, 20); // 45 min is optimal
    total += lengthScore;
    factors++;

    return Math.round(total);
  }, [stats, sessions]);

  const getScoreLabel = (score: number) => {
    if (score >= 80) return { label: 'Excellent', color: COLORS.success };
    if (score >= 60) return { label: 'Great', color: COLORS.tint };
    if (score >= 40) return { label: 'Good', color: COLORS.warning };
    return { label: 'Building', color: COLORS.textSecondary };
  };

  const { label, color } = getScoreLabel(score);

  return (
    <View style={styles.scoreContainer}>
      <View style={[styles.scoreCircle, { borderColor: color }]}>
        <Text style={[styles.scoreValue, { color }]}>{score}</Text>
        <Text style={styles.scoreMax}>/100</Text>
      </View>
      <View style={styles.scoreInfo}>
        <Text style={[styles.scoreLabel, { color }]}>{label}</Text>
        <Text style={styles.scoreDescription}>
          Based on streak, consistency, completion rate, and session length
        </Text>
      </View>
    </View>
  );
}

// Monthly Trends
function MonthlyTrends({ sessions }: { sessions: any[] }) {
  const monthlyData = useMemo(() => {
    const months: { month: string; minutes: number; sessions: number }[] = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

      const monthSessions = sessions.filter(s => {
        const sDate = new Date(s.date);
        return sDate >= monthDate && sDate <= monthEnd;
      });

      months.push({
        month: monthDate.toLocaleDateString('en', { month: 'short' }),
        minutes: monthSessions.reduce((sum, s) => sum + s.duration, 0),
        sessions: monthSessions.length,
      });
    }

    return months;
  }, [sessions]);

  const maxMinutes = Math.max(...monthlyData.map(m => m.minutes), 1);

  return (
    <View style={styles.trendsContainer}>
      {monthlyData.map((month, index) => (
        <View key={index} style={styles.trendBar}>
          <Text style={styles.trendMinutes}>
            {month.minutes > 0 ? formatMinutes(month.minutes) : '-'}
          </Text>
          <View style={styles.trendBarContainer}>
            <View
              style={[
                styles.trendBarFill,
                { height: `${(month.minutes / maxMinutes) * 100}%` },
                index === monthlyData.length - 1 && styles.currentMonthBar,
              ]}
            />
          </View>
          <Text style={[
            styles.trendMonth,
            index === monthlyData.length - 1 && styles.currentMonth
          ]}>
            {month.month}
          </Text>
        </View>
      ))}
    </View>
  );
}

// AI Focus Level Badge
function FocusLevelBadge({ profile }: { profile: any }) {
  const levelConfig: Record<string, { color: string; emoji: string; label: string }> = {
    beginner: { color: '#10B981', emoji: '🌱', label: 'Beginner' },
    developing: { color: '#3B82F6', emoji: '🌿', label: 'Developing' },
    intermediate: { color: '#E8863A', emoji: '🌳', label: 'Intermediate' },
    advanced: { color: '#F59E0B', emoji: '⚡', label: 'Advanced' },
    expert: { color: '#EF4444', emoji: '👑', label: 'Expert' },
  };

  const config = levelConfig[profile.focusMaturityLevel] || levelConfig.beginner;

  return (
    <View style={[styles.levelBadge, { backgroundColor: `${config.color}15` }]}>
      <Text style={styles.levelEmoji}>{config.emoji}</Text>
      <View style={styles.levelInfo}>
        <Text style={[styles.levelLabel, { color: config.color }]}>{config.label}</Text>
        <Text style={styles.levelStats}>
          {Math.round(profile.completionRate * 100)}% completion • {profile.peakFocusHours?.[0] || 9}:00 peak
        </Text>
      </View>
    </View>
  );
}

// Achievement Prediction Card
function AchievementCard({ prediction }: { prediction: AchievementPrediction }) {
  const progress = (prediction.currentProgress / prediction.targetValue) * 100;

  return (
    <View style={styles.achievementCard}>
      <View style={styles.achievementHeader}>
        <Text style={styles.achievementName}>{prediction.name}</Text>
        <Text style={[
          styles.achievementStatus,
          prediction.onTrack ? styles.onTrack : styles.needsEffort
        ]}>
          {prediction.onTrack ? '✓ On Track' : '⚠ Needs Effort'}
        </Text>
      </View>
      <View style={styles.achievementProgress}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${Math.min(progress, 100)}%` }]} />
        </View>
        <Text style={styles.progressText}>{Math.round(progress)}%</Text>
      </View>
      <Text style={styles.achievementTip}>
        {prediction.daysRemaining} days • {prediction.tip}
      </Text>
    </View>
  );
}

// Challenge Card
function ChallengeCard({ challenge }: { challenge: ChallengeRecommendation }) {
  const difficultyColors: Record<string, string> = {
    easy: '#10B981',
    medium: '#F59E0B',
    hard: '#EF4444',
    epic: '#E8863A',
  };

  return (
    <View style={styles.challengeCard}>
      <View style={styles.challengeHeader}>
        <Text style={styles.challengeName}>{challenge.name}</Text>
        <View style={[styles.difficultyBadge, { backgroundColor: `${difficultyColors[challenge.difficulty]}20` }]}>
          <Text style={[styles.difficultyText, { color: difficultyColors[challenge.difficulty] }]}>
            {challenge.difficulty.toUpperCase()}
          </Text>
        </View>
      </View>
      <Text style={styles.challengeDesc}>{challenge.description}</Text>
      <Text style={styles.challengeReason}>{challenge.personalizedReason}</Text>
      <TouchableOpacity style={styles.challengeBtn} activeOpacity={0.8}>
        <Text style={styles.challengeBtnText}>Start Challenge</Text>
      </TouchableOpacity>
    </View>
  );
}

export function InsightsScreen() {
  const { sessions, stats } = useSession();
  const [dailyGoal] = useStore<number>('dailyGoal', 60);
  const [activeTab, setActiveTab] = useState<'analytics' | 'ai'>('analytics');
  const [refreshing, setRefreshing] = useState(false);

  const {
    insights,
    achievementPredictions,
    challenges,
    profile,
    mentalState,
    refresh,
  } = useAI({ sessions, streak: stats.streak, dailyGoal });

  const onRefresh = () => {
    setRefreshing(true);
    refresh();
    setTimeout(() => setRefreshing(false), 500);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Tab Selector */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'analytics' && styles.tabActive]}
          onPress={() => setActiveTab('analytics')}
        >
          <Text style={[styles.tabText, activeTab === 'analytics' && styles.tabTextActive]}>
            📊 Analytics
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'ai' && styles.tabActive]}
          onPress={() => setActiveTab('ai')}
        >
          <Text style={[styles.tabText, activeTab === 'ai' && styles.tabTextActive]}>
            🤖 AI Insights
          </Text>
          {insights.length > 0 && (
            <View style={styles.tabBadge}>
              <Text style={styles.tabBadgeText}>{insights.length}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {activeTab === 'analytics' ? (
          <>
            <Text style={styles.title}>Focus Analytics</Text>

            {/* Productivity Score */}
            <Card style={styles.card}>
              <Text style={styles.cardTitle}>Productivity Score</Text>
              <ProductivityScore stats={stats} sessions={sessions} />
            </Card>

            {/* Heatmap Calendar */}
            <Card style={styles.card}>
              <Text style={styles.cardTitle}>Activity Calendar</Text>
              <Text style={styles.cardSubtitle}>Last 12 weeks</Text>
              <HeatmapCalendar sessions={sessions} />
            </Card>

            {/* Time of Day */}
            <Card style={styles.card}>
              <Text style={styles.cardTitle}>Focus by Time of Day</Text>
              <TimeOfDayChart sessions={sessions} />
            </Card>

            {/* Monthly Trends */}
            <Card style={styles.card}>
              <Text style={styles.cardTitle}>Monthly Trends</Text>
              <Text style={styles.cardSubtitle}>Total focus time per month</Text>
              <MonthlyTrends sessions={sessions} />
            </Card>

            {/* Quick Stats */}
            <Card style={styles.card}>
              <Text style={styles.cardTitle}>Quick Stats</Text>
              <View style={styles.quickStats}>
                <View style={styles.quickStat}>
                  <Text style={styles.quickStatValue}>{stats.totalSessions}</Text>
                  <Text style={styles.quickStatLabel}>Total Sessions</Text>
                </View>
                <View style={styles.quickStatDivider} />
                <View style={styles.quickStat}>
                  <Text style={styles.quickStatValue}>{formatMinutes(stats.totalMinutes)}</Text>
                  <Text style={styles.quickStatLabel}>Total Focus</Text>
                </View>
                <View style={styles.quickStatDivider} />
                <View style={styles.quickStat}>
                  <Text style={styles.quickStatValue}>
                    {sessions.length > 0
                      ? Math.round(sessions.reduce((sum, s) => sum + s.duration, 0) / sessions.length)
                      : 0}m
                  </Text>
                  <Text style={styles.quickStatLabel}>Avg Session</Text>
                </View>
              </View>
            </Card>
          </>
        ) : (
          <>
            <Text style={styles.title}>AI Insights</Text>
            <Text style={styles.subtitle}>Powered by on-device intelligence</Text>

            {/* Focus Level */}
            {profile && (
              <FocusLevelBadge profile={profile} />
            )}

            {/* Mental State */}
            {mentalState && (
              <Card style={styles.card}>
                <Text style={styles.cardTitle}>Current Mental State</Text>
                <View style={styles.mentalStateGrid}>
                  <View style={styles.mentalStateItem}>
                    <Text style={styles.mentalEmoji}>⚡</Text>
                    <View style={styles.mentalBar}>
                      <View style={[styles.mentalFill, { width: `${mentalState.energy}%`, backgroundColor: '#F59E0B' }]} />
                    </View>
                    <Text style={styles.mentalLabel}>Energy</Text>
                  </View>
                  <View style={styles.mentalStateItem}>
                    <Text style={styles.mentalEmoji}>🎯</Text>
                    <View style={styles.mentalBar}>
                      <View style={[styles.mentalFill, { width: `${mentalState.focus}%`, backgroundColor: '#3B82F6' }]} />
                    </View>
                    <Text style={styles.mentalLabel}>Focus</Text>
                  </View>
                  <View style={styles.mentalStateItem}>
                    <Text style={styles.mentalEmoji}>😌</Text>
                    <View style={styles.mentalBar}>
                      <View style={[styles.mentalFill, { width: `${100 - mentalState.stress}%`, backgroundColor: '#10B981' }]} />
                    </View>
                    <Text style={styles.mentalLabel}>Calm</Text>
                  </View>
                </View>
              </Card>
            )}

            {/* AI Insights */}
            {insights.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>💡 Personalized Insights</Text>
                {insights.slice(0, 5).map((insight) => (
                  <AIInsightCard key={insight.id} insight={insight} />
                ))}
              </View>
            )}

            {/* Achievement Predictions */}
            {achievementPredictions.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>🏆 Upcoming Achievements</Text>
                {achievementPredictions.slice(0, 3).map((pred) => (
                  <AchievementCard key={pred.achievementId} prediction={pred} />
                ))}
              </View>
            )}

            {/* Challenges */}
            {challenges.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>⚔️ Recommended Challenges</Text>
                {challenges.slice(0, 2).map((challenge) => (
                  <ChallengeCard key={challenge.id} challenge={challenge} />
                ))}
              </View>
            )}

            {/* Empty State */}
            {insights.length === 0 && achievementPredictions.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🧠</Text>
                <Text style={styles.emptyTitle}>Building Your Profile</Text>
                <Text style={styles.emptyDesc}>
                  Complete more focus sessions to unlock personalized AI insights
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl * 2,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
  },
  card: {
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  cardSubtitle: {
    fontSize: 12,
    color: COLORS.textTertiary,
    marginBottom: SPACING.md,
  },

  // Heatmap
  heatmapContainer: {
    marginTop: SPACING.sm,
  },
  monthLabels: {
    height: 16,
    position: 'relative',
    marginBottom: 4,
    marginLeft: 28,
  },
  monthLabel: {
    position: 'absolute',
    fontSize: 10,
    color: COLORS.textTertiary,
  },
  dayLabels: {
    position: 'absolute',
    left: 0,
    top: 20,
    height: 7 * (CELL_SIZE + 2),
    justifyContent: 'space-around',
  },
  dayLabel: {
    fontSize: 9,
    color: COLORS.textTertiary,
    width: 24,
  },
  heatmapGrid: {
    flexDirection: 'row',
    marginLeft: 28,
    gap: 2,
  },
  heatmapWeek: {
    gap: 2,
  },
  heatmapCell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: 3,
  },
  todayCell: {
    borderWidth: 2,
    borderColor: COLORS.tint,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: SPACING.md,
    gap: 4,
  },
  legendLabel: {
    fontSize: 10,
    color: COLORS.textTertiary,
    marginHorizontal: 4,
  },
  legendCell: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },

  // Time of Day
  periodGrid: {
    gap: SPACING.sm,
  },
  periodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  periodIcon: {
    fontSize: 18,
    width: 28,
  },
  periodName: {
    fontSize: 13,
    color: COLORS.textSecondary,
    width: 70,
  },
  periodBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.subtle,
    borderRadius: 4,
    overflow: 'hidden',
  },
  periodBar: {
    height: '100%',
    backgroundColor: COLORS.tint,
    borderRadius: 4,
  },
  periodMinutes: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    width: 40,
    textAlign: 'right',
  },
  bestTimeContainer: {
    marginTop: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.tintLight,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bestTimeLabel: {
    fontSize: 13,
    color: COLORS.tint,
  },
  bestTimeValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.tintDark,
  },

  // Productivity Score
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
    marginTop: SPACING.sm,
  },
  scoreCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreValue: {
    fontSize: 28,
    fontWeight: '700',
  },
  scoreMax: {
    fontSize: 12,
    color: COLORS.textTertiary,
  },
  scoreInfo: {
    flex: 1,
  },
  scoreLabel: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  scoreDescription: {
    fontSize: 12,
    color: COLORS.textTertiary,
    lineHeight: 16,
  },

  // Monthly Trends
  trendsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
    marginTop: SPACING.sm,
  },
  trendBar: {
    flex: 1,
    alignItems: 'center',
  },
  trendMinutes: {
    fontSize: 9,
    color: COLORS.textTertiary,
    marginBottom: 4,
    height: 12,
  },
  trendBarContainer: {
    flex: 1,
    width: 28,
    backgroundColor: COLORS.subtle,
    borderRadius: 4,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  trendBarFill: {
    width: '100%',
    backgroundColor: COLORS.tintLight,
    borderRadius: 4,
    minHeight: 4,
  },
  currentMonthBar: {
    backgroundColor: COLORS.tint,
  },
  trendMonth: {
    fontSize: 11,
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  currentMonth: {
    color: COLORS.tint,
    fontWeight: '600',
  },

  // Quick Stats
  quickStats: {
    flexDirection: 'row',
    marginTop: SPACING.sm,
  },
  quickStat: {
    flex: 1,
    alignItems: 'center',
  },
  quickStatValue: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  quickStatLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  quickStatDivider: {
    width: 1,
    backgroundColor: COLORS.divider,
  },

  // Tab styles
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    gap: SPACING.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.card,
    gap: 6,
  },
  tabActive: {
    backgroundColor: COLORS.tint,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: '#FFF',
  },
  tabBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  tabBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFF',
  },

  // AI Subtitle
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },

  // Focus Level Badge
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  levelEmoji: {
    fontSize: 28,
  },
  levelInfo: {
    flex: 1,
  },
  levelLabel: {
    fontSize: 18,
    fontWeight: '700',
  },
  levelStats: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // Mental State
  mentalStateGrid: {
    marginTop: SPACING.sm,
    gap: SPACING.sm,
  },
  mentalStateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  mentalEmoji: {
    fontSize: 18,
    width: 28,
  },
  mentalBar: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.subtle,
    borderRadius: 4,
    overflow: 'hidden',
  },
  mentalFill: {
    height: '100%',
    borderRadius: 4,
  },
  mentalLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    width: 50,
  },

  // Section
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },

  // Achievement Card
  achievementCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: { elevation: 2 },
    }),
  },
  achievementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  achievementName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    flex: 1,
  },
  achievementStatus: {
    fontSize: 11,
    fontWeight: '600',
  },
  onTrack: {
    color: '#10B981',
  },
  needsEffort: {
    color: '#F59E0B',
  },
  achievementProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.subtle,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.tint,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    minWidth: 35,
    textAlign: 'right',
  },
  achievementTip: {
    fontSize: 12,
    color: COLORS.textTertiary,
  },

  // Challenge Card
  challengeCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: { elevation: 2 },
    }),
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  challengeName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    flex: 1,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '700',
  },
  challengeDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    lineHeight: 18,
  },
  challengeReason: {
    fontSize: 12,
    color: COLORS.tint,
    fontStyle: 'italic',
    marginBottom: SPACING.sm,
  },
  challengeBtn: {
    backgroundColor: COLORS.tint,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  challengeBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xl * 2,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  emptyDesc: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SPACING.xl,
  },
});
