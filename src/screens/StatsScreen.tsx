import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS, SPACING, RADIUS, LAYOUT, ThemeColors } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';
import { useSession } from '../hooks/useSession';
import { Card } from '../components';
import { formatMinutes } from '../utils/formatTime';
import { getAllAchievements, getUnlockedCount, getNextAchievement } from '../utils/achievements';

function makeStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg },
    scrollView: { flex: 1 },
    content: { padding: SPACING.md, paddingBottom: SPACING.xl + LAYOUT.tabBarHeight },
    title: { fontSize: 28, fontWeight: '700', color: colors.textPrimary, marginBottom: SPACING.lg },
    overviewGrid: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: SPACING.sm, marginBottom: SPACING.lg },
    overviewCard: { width: '48%' as any, alignItems: 'center' as const, paddingVertical: SPACING.md },
    overviewIcon: { fontSize: 20, marginBottom: SPACING.xs },
    overviewValue: { fontSize: 24, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
    overviewLabel: { fontSize: 11, color: colors.textSecondary, textTransform: 'uppercase' as const, letterSpacing: 0.5 },
    sectionTitle: { fontSize: 18, fontWeight: '600', color: colors.textPrimary, marginBottom: SPACING.md, marginTop: SPACING.lg },
    summaryCard: { padding: SPACING.lg, marginBottom: SPACING.md },
    summaryHeader: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, marginBottom: SPACING.md },
    summaryTitle: { fontSize: 18, fontWeight: '600', color: colors.textPrimary },
    changeBadge: { paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs, borderRadius: RADIUS.full },
    changeText: { fontSize: 12, fontWeight: '600' },
    summaryStats: { flexDirection: 'row' as const, marginBottom: SPACING.lg },
    summaryStat: { flex: 1, alignItems: 'center' as const },
    summaryValue: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
    summaryLabel: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
    summaryDivider: { width: 1, backgroundColor: colors.divider, marginHorizontal: SPACING.sm },
    goalContainer: { marginBottom: SPACING.md },
    goalHeader: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, marginBottom: SPACING.xs },
    goalLabel: { fontSize: 12, color: colors.textSecondary },
    goalValue: { fontSize: 12, fontWeight: '600', color: colors.tint },
    goalBar: { height: 6, backgroundColor: colors.subtle, borderRadius: 3, overflow: 'hidden' as const },
    goalFill: { height: '100%' as any, backgroundColor: colors.tint, borderRadius: 3 },
    insightContainer: { flexDirection: 'row' as const, alignItems: 'center' as const, backgroundColor: colors.subtle, padding: SPACING.md, borderRadius: RADIUS.md, marginBottom: SPACING.sm },
    insightIcon: { fontSize: 20, marginRight: SPACING.sm },
    insightText: { flex: 1, fontSize: 13, color: colors.textSecondary, lineHeight: 18 },
    bestDayContainer: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: colors.divider },
    bestDayLabel: { fontSize: 12, color: colors.textTertiary },
    bestDayValue: { fontSize: 12, fontWeight: '600', color: colors.textPrimary },
    achievementCard: { padding: SPACING.lg, marginTop: SPACING.md },
    achievementHeader: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, marginBottom: SPACING.lg },
    achievementTitle: { fontSize: 18, fontWeight: '600', color: colors.textPrimary },
    achievementSubtitle: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
    achievementProgress: { alignItems: 'center' as const },
    achievementHeaderRight: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: SPACING.sm },
    chevron: { fontSize: 24, color: colors.textTertiary, fontWeight: '300' },
    progressCircle: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.tintLight, alignItems: 'center' as const, justifyContent: 'center' as const },
    progressPercent: { fontSize: 14, fontWeight: '700', color: colors.tint },
    nextAchievements: { gap: SPACING.md },
    nextItem: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: SPACING.sm },
    nextIcon: { fontSize: 24 },
    nextInfo: { flex: 1 },
    nextName: { fontSize: 13, fontWeight: '500', color: colors.textPrimary, marginBottom: 4 },
    nextBar: { height: 4, backgroundColor: colors.subtle, borderRadius: 2, overflow: 'hidden' as const },
    nextFill: { height: '100%' as any, backgroundColor: colors.tint, borderRadius: 2 },
    nextPercent: { fontSize: 12, fontWeight: '600', color: colors.textSecondary, width: 35, textAlign: 'right' as const },
    ringBackground: { position: 'absolute' as const, borderColor: colors.subtle },
    ringProgress: { position: 'absolute' as const },
    weekCard: { padding: SPACING.lg },
    weekChart: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'flex-end' as const, height: 120 },
    chartBar: { alignItems: 'center' as const, flex: 1 },
    chartMinutes: { fontSize: 9, color: colors.textTertiary, marginBottom: 4, height: 12 },
    barContainer: { height: 80, justifyContent: 'flex-end' as const },
    bar: { width: 24, borderRadius: 6, minHeight: 4 },
    chartLabel: { fontSize: 10, color: colors.textTertiary, marginTop: SPACING.xs },
    chartLabelActive: { color: colors.tint, fontWeight: '600' },
    sessionCard: { marginBottom: SPACING.sm },
    sessionRow: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const },
    sessionInfo: {},
    sessionMode: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
    sessionTime: { fontSize: 12, color: colors.textTertiary, marginTop: 2 },
    sessionRight: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: SPACING.sm },
    sessionDuration: { backgroundColor: colors.subtle, paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs, borderRadius: RADIUS.sm },
    sessionDurationText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
    completedBadge: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.successLight, alignItems: 'center' as const, justifyContent: 'center' as const },
    completedIcon: { fontSize: 12, color: colors.success },
    sessionRating: { marginTop: SPACING.sm, paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: colors.divider },
    ratingText: { fontSize: 12, color: colors.textSecondary },
    emptyCard: { alignItems: 'center' as const, paddingVertical: SPACING.xl },
    emptyIcon: { fontSize: 32, marginBottom: SPACING.sm },
    emptyText: { fontSize: 16, color: colors.textSecondary, marginBottom: SPACING.xs },
    emptySubtext: { fontSize: 14, color: colors.textTertiary },
    tipCard: { flexDirection: 'row' as const, alignItems: 'center' as const, padding: SPACING.md, marginBottom: SPACING.xl },
    tipIcon: { fontSize: 24, marginRight: SPACING.md },
    tipText: { flex: 1, fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
    insightsLink: { backgroundColor: colors.card, borderRadius: RADIUS.md, padding: SPACING.md, marginTop: SPACING.lg, marginBottom: SPACING.sm, borderWidth: 1, borderColor: colors.tintLight },
    insightsLinkContent: { flexDirection: 'row' as const, alignItems: 'center' as const },
    insightsLinkIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.tintLight, alignItems: 'center' as const, justifyContent: 'center' as const, marginRight: SPACING.md },
    insightsIconText: { fontSize: 20 },
    insightsLinkText: { flex: 1 },
    insightsLinkTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
    insightsLinkSubtitle: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  });
}

function useStyles() {
  const { colors } = useThemeColors();
  return useMemo(() => makeStyles(colors), [colors]);
}

// Progress ring component for achievements
function ProgressRing({
  progress,
  size = 60,
  strokeWidth = 6,
  color = COLORS.tint
}: {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <View style={{ width: size, height: size }}>
      <View style={[styles.ringBackground, {
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: strokeWidth,
      }]} />
      <View style={[styles.ringProgress, {
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: strokeWidth,
        borderColor: color,
        transform: [{ rotate: '-90deg' }],
      }]}>
        <View style={{
          position: 'absolute',
          top: -strokeWidth,
          left: -strokeWidth,
          right: -strokeWidth,
          bottom: -strokeWidth,
          borderRadius: size / 2,
          borderWidth: strokeWidth,
          borderColor: 'transparent',
          borderTopColor: color,
          borderRightColor: progress > 25 ? color : 'transparent',
          borderBottomColor: progress > 50 ? color : 'transparent',
          borderLeftColor: progress > 75 ? color : 'transparent',
        }} />
      </View>
    </View>
  );
}

// Weekly Summary Component
function WeeklySummary({
  sessions,
  weekMinutes,
  lastWeekMinutes,
  weekSessions,
  lastWeekSessions,
}: {
  sessions: any[];
  weekMinutes: number;
  lastWeekMinutes: number;
  weekSessions: number;
  lastWeekSessions: number;
}) {
  const styles = useStyles();
  const percentChange = lastWeekMinutes > 0
    ? Math.round(((weekMinutes - lastWeekMinutes) / lastWeekMinutes) * 100)
    : weekMinutes > 0 ? 100 : 0;

  const avgDailyMinutes = Math.round(weekMinutes / 7);
  const goalMinutes = 30; // 30 min daily goal
  const goalProgress = Math.min((avgDailyMinutes / goalMinutes) * 100, 100);

  // Find best day this week
  const dayStats = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
    const dayDate = new Date();
    const currentDay = dayDate.getDay();
    const diff = i - ((currentDay + 6) % 7);
    dayDate.setDate(dayDate.getDate() + diff);

    const daySessions = sessions.filter(
      (s: any) => new Date(s.date).toDateString() === dayDate.toDateString()
    );
    return {
      day,
      minutes: daySessions.reduce((sum: number, s: any) => sum + s.duration, 0),
      sessions: daySessions.length,
    };
  });

  const bestDay = dayStats.reduce((best, current) =>
    current.minutes > best.minutes ? current : best
  , dayStats[0]);

  const insight = getWeeklyInsight(percentChange, avgDailyMinutes, bestDay);

  return (
    <Card style={styles.summaryCard}>
      <View style={styles.summaryHeader}>
        <Text style={styles.summaryTitle}>Weekly Summary</Text>
        <View style={[
          styles.changeBadge,
          { backgroundColor: percentChange >= 0 ? COLORS.successLight : COLORS.errorLight }
        ]}>
          <Text style={[
            styles.changeText,
            { color: percentChange >= 0 ? COLORS.success : COLORS.error }
          ]}>
            {percentChange >= 0 ? '↑' : '↓'} {Math.abs(percentChange)}%
          </Text>
        </View>
      </View>

      <View style={styles.summaryStats}>
        <View style={styles.summaryStat}>
          <Text style={styles.summaryValue}>{formatMinutes(weekMinutes)}</Text>
          <Text style={styles.summaryLabel}>This Week</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryStat}>
          <Text style={styles.summaryValue}>{weekSessions}</Text>
          <Text style={styles.summaryLabel}>Sessions</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryStat}>
          <Text style={styles.summaryValue}>{avgDailyMinutes}m</Text>
          <Text style={styles.summaryLabel}>Daily Avg</Text>
        </View>
      </View>

      {/* Daily Goal Progress */}
      <View style={styles.goalContainer}>
        <View style={styles.goalHeader}>
          <Text style={styles.goalLabel}>Daily Goal Progress</Text>
          <Text style={styles.goalValue}>{Math.round(goalProgress)}%</Text>
        </View>
        <View style={styles.goalBar}>
          <View style={[styles.goalFill, { width: `${goalProgress}%` }]} />
        </View>
      </View>

      {/* Insight */}
      <View style={styles.insightContainer}>
        <Text style={styles.insightIcon}>{insight.icon}</Text>
        <Text style={styles.insightText}>{insight.text}</Text>
      </View>

      {/* Best Day */}
      {bestDay.minutes > 0 && (
        <View style={styles.bestDayContainer}>
          <Text style={styles.bestDayLabel}>Best Day</Text>
          <Text style={styles.bestDayValue}>
            {bestDay.day} - {bestDay.minutes}m ({bestDay.sessions} sessions)
          </Text>
        </View>
      )}
    </Card>
  );
}

function getWeeklyInsight(percentChange: number, avgDaily: number, bestDay: { day: string; minutes: number }) {
  if (avgDaily >= 45) {
    return { icon: '🏆', text: 'Outstanding focus this week! You\'re in the top tier of productivity.' };
  }
  if (avgDaily >= 30) {
    return { icon: '🌟', text: 'Great job! You\'re meeting your daily focus goals consistently.' };
  }
  if (percentChange > 20) {
    return { icon: '📈', text: 'Impressive growth! Your focus time increased significantly.' };
  }
  if (percentChange < -20) {
    return { icon: '💪', text: `Slight dip this week. ${bestDay.day} was your strongest - build on that!` };
  }
  if (avgDaily >= 15) {
    return { icon: '🎯', text: 'Solid progress! Try adding one more session daily to reach your goal.' };
  }
  return { icon: '🚀', text: 'Every session counts! Start with short focused bursts to build momentum.' };
}

// Achievement Progress Card
function AchievementProgress({ stats, onPress }: { stats: any; onPress?: () => void }) {
  const styles = useStyles();
  const achievements = getAllAchievements(stats, []);
  const unlockedCount = getUnlockedCount(achievements);
  const totalCount = achievements.length;
  const progress = (unlockedCount / totalCount) * 100;

  const nextStreak = getNextAchievement(achievements, 'streak', stats.streak);
  const nextSessions = getNextAchievement(achievements, 'sessions', stats.totalSessions);
  const nextTime = getNextAchievement(achievements, 'time', stats.totalMinutes);

  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress}>
      <Card style={styles.achievementCard}>
        <View style={styles.achievementHeader}>
          <View>
            <Text style={styles.achievementTitle}>Achievements</Text>
            <Text style={styles.achievementSubtitle}>
              {unlockedCount} of {totalCount} unlocked
            </Text>
          </View>
          <View style={styles.achievementHeaderRight}>
            <View style={styles.progressCircle}>
              <Text style={styles.progressPercent}>{Math.round(progress)}%</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        </View>

      <View style={styles.nextAchievements}>
        {nextStreak && (
          <View style={styles.nextItem}>
            <Text style={styles.nextIcon}>{nextStreak.achievement.icon}</Text>
            <View style={styles.nextInfo}>
              <Text style={styles.nextName}>{nextStreak.achievement.name}</Text>
              <View style={styles.nextBar}>
                <View style={[styles.nextFill, { width: `${nextStreak.progress}%` }]} />
              </View>
            </View>
            <Text style={styles.nextPercent}>{Math.round(nextStreak.progress)}%</Text>
          </View>
        )}
        {nextSessions && (
          <View style={styles.nextItem}>
            <Text style={styles.nextIcon}>{nextSessions.achievement.icon}</Text>
            <View style={styles.nextInfo}>
              <Text style={styles.nextName}>{nextSessions.achievement.name}</Text>
              <View style={styles.nextBar}>
                <View style={[styles.nextFill, { width: `${nextSessions.progress}%` }]} />
              </View>
            </View>
            <Text style={styles.nextPercent}>{Math.round(nextSessions.progress)}%</Text>
          </View>
        )}
        {nextTime && (
          <View style={styles.nextItem}>
            <Text style={styles.nextIcon}>{nextTime.achievement.icon}</Text>
            <View style={styles.nextInfo}>
              <Text style={styles.nextName}>{nextTime.achievement.name}</Text>
              <View style={styles.nextBar}>
                <View style={[styles.nextFill, { width: `${nextTime.progress}%` }]} />
              </View>
            </View>
            <Text style={styles.nextPercent}>{Math.round(nextTime.progress)}%</Text>
          </View>
        )}
      </View>
      </Card>
    </TouchableOpacity>
  );
}

export function StatsScreen() {
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const { sessions, stats } = useSession();

  const {
    todaySessions,
    weekSessions,
    weekMinutes,
    lastWeekSessions,
    lastWeekMinutes,
    avgSessionLength,
    completionRate,
  } = useMemo(() => {
    const today = new Date();
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

    const todayS = sessions.filter(
      s => new Date(s.date).toDateString() === today.toDateString()
    );

    const weekS = sessions.filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate >= weekAgo;
    });

    const lastWeekS = sessions.filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate >= twoWeeksAgo && sessionDate < weekAgo;
    });

    const weekM = weekS.reduce((sum, s) => sum + s.duration, 0);
    const lastWeekM = lastWeekS.reduce((sum, s) => sum + s.duration, 0);

    const avgLen = sessions.length > 0
      ? Math.round(sessions.reduce((sum, s) => sum + s.duration, 0) / sessions.length)
      : 0;

    const completed = sessions.filter(s => s.completed).length;
    const rate = sessions.length > 0 ? Math.round((completed / sessions.length) * 100) : 0;

    return {
      todaySessions: todayS,
      weekSessions: weekS,
      weekMinutes: weekM,
      lastWeekSessions: lastWeekS,
      lastWeekMinutes: lastWeekM,
      avgSessionLength: avgLen,
      completionRate: rate,
    };
  }, [sessions]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.title}>Statistics</Text>

        {/* Overview Cards */}
        <View style={styles.overviewGrid}>
          <Card style={styles.overviewCard}>
            <Text style={styles.overviewIcon}>🔥</Text>
            <Text style={styles.overviewValue}>{stats.streak}</Text>
            <Text style={styles.overviewLabel}>Day Streak</Text>
          </Card>
          <Card style={styles.overviewCard}>
            <Text style={styles.overviewIcon}>🎯</Text>
            <Text style={styles.overviewValue}>{stats.totalSessions}</Text>
            <Text style={styles.overviewLabel}>Total Sessions</Text>
          </Card>
          <Card style={styles.overviewCard}>
            <Text style={styles.overviewIcon}>⏱️</Text>
            <Text style={styles.overviewValue}>{formatMinutes(stats.totalMinutes)}</Text>
            <Text style={styles.overviewLabel}>Total Focus</Text>
          </Card>
          <Card style={styles.overviewCard}>
            <Text style={styles.overviewIcon}>✅</Text>
            <Text style={styles.overviewValue}>{completionRate}%</Text>
            <Text style={styles.overviewLabel}>Completion</Text>
          </Card>
        </View>

        {/* Weekly Summary */}
        <WeeklySummary
          sessions={sessions}
          weekMinutes={weekMinutes}
          lastWeekMinutes={lastWeekMinutes}
          weekSessions={weekSessions.length}
          lastWeekSessions={lastWeekSessions.length}
        />

        {/* Achievement Progress */}
        <AchievementProgress
          stats={stats}
          onPress={() => navigation.navigate('Achievements')}
        />

        {/* Week Chart */}
        <Text style={styles.sectionTitle}>This Week</Text>
        <Card style={styles.weekCard}>
          <View style={styles.weekChart}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
              const dayDate = new Date();
              const currentDay = dayDate.getDay();
              const diff = i - ((currentDay + 6) % 7);
              dayDate.setDate(dayDate.getDate() + diff);

              const daySessions = sessions.filter(
                s => new Date(s.date).toDateString() === dayDate.toDateString()
              );
              const dayMinutes = daySessions.reduce((sum, s) => sum + s.duration, 0);
              const maxMinutes = 120;
              const height = Math.min((dayMinutes / maxMinutes) * 80, 80);
              const isToday = diff === 0;
              const hasSessions = dayMinutes > 0;

              return (
                <View key={day} style={styles.chartBar}>
                  <Text style={styles.chartMinutes}>
                    {hasSessions ? `${dayMinutes}m` : ''}
                  </Text>
                  <View style={styles.barContainer}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: Math.max(height, 4),
                          backgroundColor: isToday
                            ? COLORS.tint
                            : hasSessions
                              ? COLORS.tintLight
                              : COLORS.subtle,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[
                    styles.chartLabel,
                    isToday && styles.chartLabelActive
                  ]}>
                    {day}
                  </Text>
                </View>
              );
            })}
          </View>
        </Card>

        {/* Today's Sessions */}
        <Text style={styles.sectionTitle}>Today's Sessions</Text>
        {todaySessions.length > 0 ? (
          todaySessions.map(session => (
            <Card key={session.id} style={styles.sessionCard}>
              <View style={styles.sessionRow}>
                <View style={styles.sessionInfo}>
                  <Text style={styles.sessionMode}>
                    {session.mode.charAt(0).toUpperCase() + session.mode.slice(1)} Focus
                  </Text>
                  <Text style={styles.sessionTime}>
                    {new Date(session.date).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
                <View style={styles.sessionRight}>
                  <View style={styles.sessionDuration}>
                    <Text style={styles.sessionDurationText}>{session.duration}m</Text>
                  </View>
                  {session.completed && (
                    <View style={styles.completedBadge}>
                      <Text style={styles.completedIcon}>✓</Text>
                    </View>
                  )}
                </View>
              </View>
              {session.rating && (
                <View style={styles.sessionRating}>
                  <Text style={styles.ratingText}>
                    {['😫', '😐', '🙂', '😊', '🤩'][session.rating - 1]} Flow Rating
                  </Text>
                </View>
              )}
            </Card>
          ))
        ) : (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🎯</Text>
            <Text style={styles.emptyText}>No sessions today yet</Text>
            <Text style={styles.emptySubtext}>Start your first focus session!</Text>
          </Card>
        )}

        {/* Session History Link */}
        <TouchableOpacity
          style={styles.insightsLink}
          onPress={() => navigation.navigate('SessionHistory')}
          activeOpacity={0.8}
        >
          <View style={styles.insightsLinkContent}>
            <View style={styles.insightsLinkIcon}>
              <Text style={styles.insightsIconText}>📋</Text>
            </View>
            <View style={styles.insightsLinkText}>
              <Text style={styles.insightsLinkTitle}>Session History</Text>
              <Text style={styles.insightsLinkSubtitle}>
                Browse and filter all your past sessions
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        </TouchableOpacity>

        {/* Focus Insights Link */}
        <TouchableOpacity
          style={styles.insightsLink}
          onPress={() => navigation.navigate('Insights')}
          activeOpacity={0.8}
        >
          <View style={styles.insightsLinkContent}>
            <View style={styles.insightsLinkIcon}>
              <Text style={styles.insightsIconText}>📈</Text>
            </View>
            <View style={styles.insightsLinkText}>
              <Text style={styles.insightsLinkTitle}>Focus Insights</Text>
              <Text style={styles.insightsLinkSubtitle}>
                View heatmap, trends, and productivity score
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        </TouchableOpacity>

        {/* Focus Tips */}
        <Text style={styles.sectionTitle}>Focus Tips</Text>
        <Card style={styles.tipCard}>
          <Text style={styles.tipIcon}>💡</Text>
          <Text style={styles.tipText}>
            {getTipForUser(stats, completionRate)}
          </Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

function getTipForUser(stats: any, completionRate: number): string {
  const tips = [
    { condition: stats.streak === 0, tip: "Start a session today to begin building your streak!" },
    { condition: stats.streak >= 7, tip: "Amazing streak! Consistency is the key to deep focus mastery." },
    { condition: completionRate < 50, tip: "Try shorter sessions to improve your completion rate." },
    { condition: stats.totalMinutes > 600 && stats.avgRating < 3, tip: "Consider taking more breaks between sessions for better flow." },
    { condition: stats.totalSessions > 20, tip: "You're building great habits! Try the Deep Focus mode for extended sessions." },
  ];

  const applicableTip = tips.find(t => t.condition);
  return applicableTip?.tip || "Focus sessions work best in 25-45 minute blocks. Find your optimal duration!";
}
