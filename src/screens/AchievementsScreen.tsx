import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { useSession } from '../hooks/useSession';
import { Card } from '../components';
import {
  getAllAchievements,
  getUnlockedCount,
  getNextAchievement,
  formatAchievementTime,
  Achievement,
} from '../utils/achievements';

interface AchievementCardProps {
  achievement: Achievement;
  currentValue: number;
}

function AchievementCard({ achievement, currentValue }: AchievementCardProps) {
  const progress = achievement.unlocked
    ? 100
    : Math.min((currentValue / achievement.requirement) * 100, 100);

  return (
    <View
      style={[
        styles.achievementCard,
        achievement.unlocked && styles.achievementUnlocked,
        achievement.justUnlocked && styles.achievementJustUnlocked,
      ]}
    >
      <View style={styles.achievementIcon}>
        <Text style={[
          styles.iconText,
          !achievement.unlocked && styles.iconLocked
        ]}>
          {achievement.unlocked ? achievement.icon : '🔒'}
        </Text>
      </View>
      <View style={styles.achievementInfo}>
        <Text style={[
          styles.achievementName,
          !achievement.unlocked && styles.nameLocked
        ]}>
          {achievement.name}
        </Text>
        <Text style={styles.achievementDescription}>
          {achievement.description}
        </Text>
        {!achievement.unlocked && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {Math.round(progress)}%
            </Text>
          </View>
        )}
        {achievement.unlocked && achievement.unlockedAt && (
          <Text style={styles.unlockedDate}>
            Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
          </Text>
        )}
      </View>
      {achievement.justUnlocked && (
        <View style={styles.newBadge}>
          <Text style={styles.newBadgeText}>NEW</Text>
        </View>
      )}
    </View>
  );
}

function CategorySection({
  title,
  icon,
  achievements,
  currentValue,
}: {
  title: string;
  icon: string;
  achievements: Achievement[];
  currentValue: number;
}) {
  const unlocked = achievements.filter(a => a.unlocked).length;
  const total = achievements.length;

  return (
    <View style={styles.categorySection}>
      <View style={styles.categoryHeader}>
        <View style={styles.categoryTitle}>
          <Text style={styles.categoryIcon}>{icon}</Text>
          <Text style={styles.categoryName}>{title}</Text>
        </View>
        <View style={styles.categoryProgress}>
          <Text style={styles.categoryCount}>{unlocked}/{total}</Text>
        </View>
      </View>
      <View style={styles.achievementsList}>
        {achievements.map(achievement => (
          <AchievementCard
            key={achievement.id}
            achievement={achievement}
            currentValue={currentValue}
          />
        ))}
      </View>
    </View>
  );
}

export function AchievementsScreen() {
  const { stats } = useSession();

  const { achievements, streakAchievements, sessionAchievements, timeAchievements, specialAchievements } = useMemo(() => {
    const all = getAllAchievements(stats, []);
    return {
      achievements: all,
      streakAchievements: all.filter(a => a.category === 'streak'),
      sessionAchievements: all.filter(a => a.category === 'sessions'),
      timeAchievements: all.filter(a => a.category === 'time'),
      specialAchievements: all.filter(a => a.category === 'special'),
    };
  }, [stats]);

  const unlockedCount = getUnlockedCount(achievements);
  const totalCount = achievements.length;
  const overallProgress = (unlockedCount / totalCount) * 100;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.title}>Achievements</Text>

        {/* Overall Progress */}
        <Card style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <View>
              <Text style={styles.progressTitle}>Overall Progress</Text>
              <Text style={styles.progressSubtitle}>
                {unlockedCount} of {totalCount} unlocked
              </Text>
            </View>
            <View style={styles.progressCircle}>
              <Text style={styles.progressPercent}>{Math.round(overallProgress)}%</Text>
            </View>
          </View>
          <View style={styles.overallBar}>
            <View style={[styles.overallFill, { width: `${overallProgress}%` }]} />
          </View>
          <View style={styles.statRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.streak}</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.totalSessions}</Text>
              <Text style={styles.statLabel}>Sessions</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{formatAchievementTime(stats.totalMinutes)}</Text>
              <Text style={styles.statLabel}>Focus Time</Text>
            </View>
          </View>
        </Card>

        {/* Achievement Categories */}
        <CategorySection
          title="Streak Milestones"
          icon="🔥"
          achievements={streakAchievements}
          currentValue={stats.streak}
        />

        <CategorySection
          title="Session Goals"
          icon="🎯"
          achievements={sessionAchievements}
          currentValue={stats.totalSessions}
        />

        <CategorySection
          title="Time Mastery"
          icon="⏱️"
          achievements={timeAchievements}
          currentValue={stats.totalMinutes}
        />

        <CategorySection
          title="Special Achievements"
          icon="⭐"
          achievements={specialAchievements}
          currentValue={1}
        />

        {/* Motivation Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerIcon}>🏆</Text>
          <Text style={styles.footerText}>
            Keep focusing to unlock more achievements!
          </Text>
        </View>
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

  // Progress Card
  progressCard: {
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  progressSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  progressCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.tintLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressPercent: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.tint,
  },
  overallBar: {
    height: 8,
    backgroundColor: COLORS.subtle,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
  },
  overallFill: {
    height: '100%',
    backgroundColor: COLORS.tint,
    borderRadius: 4,
  },
  statRow: {
    flexDirection: 'row',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.divider,
  },

  // Category Section
  categorySection: {
    marginBottom: SPACING.lg,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  categoryTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  categoryIcon: {
    fontSize: 20,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  categoryProgress: {
    backgroundColor: COLORS.subtle,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  categoryCount: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  achievementsList: {
    gap: SPACING.sm,
  },

  // Achievement Card
  achievementCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    ...SHADOWS.sm,
  },
  achievementUnlocked: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.successLight,
  },
  achievementJustUnlocked: {
    borderColor: COLORS.success,
    borderWidth: 2,
  },
  achievementIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  iconText: {
    fontSize: 24,
  },
  iconLocked: {
    opacity: 0.5,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  nameLocked: {
    color: COLORS.textSecondary,
  },
  achievementDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
    gap: SPACING.sm,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: COLORS.subtle,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.tint,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textTertiary,
    width: 32,
    textAlign: 'right',
  },
  unlockedDate: {
    fontSize: 11,
    color: COLORS.success,
    marginTop: SPACING.xs,
  },
  newBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  newBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textInverse,
  },

  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  footerIcon: {
    fontSize: 32,
    marginBottom: SPACING.sm,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
