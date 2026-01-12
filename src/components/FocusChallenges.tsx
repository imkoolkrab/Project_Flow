import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Platform,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/**
 * Focus Challenges & Achievements 2.0
 *
 * Gamification system with:
 * - Daily/Weekly/Monthly challenges
 * - Progressive difficulty
 * - Rewards and badges
 * - Social sharing
 * - Leaderboards
 */

export type ChallengeType = 'daily' | 'weekly' | 'monthly' | 'special';
export type ChallengeDifficulty = 'easy' | 'medium' | 'hard' | 'extreme';

export interface Challenge {
  id: string;
  type: ChallengeType;
  difficulty: ChallengeDifficulty;
  title: string;
  description: string;
  icon: string;
  target: number;
  current: number;
  unit: string;
  reward: {
    xp: number;
    badge?: string;
    title?: string;
  };
  expiresAt?: Date;
  isCompleted: boolean;
  isNew?: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  unlockedAt?: Date;
  progress: number;
  target: number;
  isSecret?: boolean;
}

// Pre-defined challenges
export const DAILY_CHALLENGES: Omit<Challenge, 'current' | 'isCompleted'>[] = [
  {
    id: 'early-bird',
    type: 'daily',
    difficulty: 'medium',
    title: 'Early Bird',
    description: 'Complete a focus session before 9 AM',
    icon: '🌅',
    target: 1,
    unit: 'session',
    reward: { xp: 50 },
  },
  {
    id: 'focus-streak',
    type: 'daily',
    difficulty: 'easy',
    title: 'Stay Focused',
    description: 'Complete 60 minutes of focus today',
    icon: '🎯',
    target: 60,
    unit: 'minutes',
    reward: { xp: 30 },
  },
  {
    id: 'no-skip',
    type: 'daily',
    difficulty: 'hard',
    title: 'No Surrender',
    description: 'Complete 3 sessions without skipping',
    icon: '💪',
    target: 3,
    unit: 'sessions',
    reward: { xp: 75 },
  },
  {
    id: 'wellness-warrior',
    type: 'daily',
    difficulty: 'easy',
    title: 'Wellness Warrior',
    description: 'Do a breathing exercise today',
    icon: '🧘',
    target: 1,
    unit: 'exercise',
    reward: { xp: 25 },
  },
];

export const WEEKLY_CHALLENGES: Omit<Challenge, 'current' | 'isCompleted'>[] = [
  {
    id: 'week-warrior',
    type: 'weekly',
    difficulty: 'medium',
    title: 'Week Warrior',
    description: 'Focus for 5 hours this week',
    icon: '⚔️',
    target: 300,
    unit: 'minutes',
    reward: { xp: 200, badge: 'week-warrior' },
  },
  {
    id: 'perfect-week',
    type: 'weekly',
    difficulty: 'extreme',
    title: 'Perfect Week',
    description: 'Complete at least one session every day',
    icon: '👑',
    target: 7,
    unit: 'days',
    reward: { xp: 500, badge: 'perfect-week', title: 'Perfectionist' },
  },
  {
    id: 'deep-diver',
    type: 'weekly',
    difficulty: 'hard',
    title: 'Deep Diver',
    description: 'Complete 3 sessions of 45+ minutes',
    icon: '🌊',
    target: 3,
    unit: 'sessions',
    reward: { xp: 150 },
  },
];

export const ACHIEVEMENTS: Achievement[] = [
  // Streak achievements
  { id: 'streak-3', title: 'Getting Started', description: '3-day streak', icon: '🔥', tier: 'bronze', progress: 0, target: 3 },
  { id: 'streak-7', title: 'Week Strong', description: '7-day streak', icon: '🔥', tier: 'silver', progress: 0, target: 7 },
  { id: 'streak-30', title: 'Monthly Master', description: '30-day streak', icon: '🔥', tier: 'gold', progress: 0, target: 30 },
  { id: 'streak-100', title: 'Century Club', description: '100-day streak', icon: '🔥', tier: 'platinum', progress: 0, target: 100 },
  { id: 'streak-365', title: 'Legendary Focus', description: '365-day streak', icon: '🔥', tier: 'diamond', progress: 0, target: 365 },

  // Time achievements
  { id: 'time-10h', title: 'Time Investor', description: '10 hours focused', icon: '⏱️', tier: 'bronze', progress: 0, target: 600 },
  { id: 'time-50h', title: 'Time Master', description: '50 hours focused', icon: '⏱️', tier: 'silver', progress: 0, target: 3000 },
  { id: 'time-100h', title: 'Centurion', description: '100 hours focused', icon: '⏱️', tier: 'gold', progress: 0, target: 6000 },
  { id: 'time-500h', title: 'Focus Legend', description: '500 hours focused', icon: '⏱️', tier: 'platinum', progress: 0, target: 30000 },

  // Session achievements
  { id: 'sessions-10', title: 'Beginner', description: '10 sessions completed', icon: '🎯', tier: 'bronze', progress: 0, target: 10 },
  { id: 'sessions-50', title: 'Regular', description: '50 sessions completed', icon: '🎯', tier: 'silver', progress: 0, target: 50 },
  { id: 'sessions-100', title: 'Dedicated', description: '100 sessions completed', icon: '🎯', tier: 'gold', progress: 0, target: 100 },
  { id: 'sessions-500', title: 'Elite', description: '500 sessions completed', icon: '🎯', tier: 'platinum', progress: 0, target: 500 },

  // Special achievements
  { id: 'night-owl', title: 'Night Owl', description: 'Focus after midnight', icon: '🦉', tier: 'silver', progress: 0, target: 1, isSecret: true },
  { id: 'marathon', title: 'Marathon', description: '2-hour session', icon: '🏃', tier: 'gold', progress: 0, target: 1, isSecret: true },
  { id: 'perfect-rating', title: 'Flow State', description: '5-star session rating', icon: '⭐', tier: 'silver', progress: 0, target: 1 },
];

// Difficulty colors
const DIFFICULTY_CONFIG = {
  easy: { color: '#22C55E', label: 'Easy', multiplier: 1 },
  medium: { color: '#F59E0B', label: 'Medium', multiplier: 1.5 },
  hard: { color: '#EF4444', label: 'Hard', multiplier: 2 },
  extreme: { color: '#8B5CF6', label: 'Extreme', multiplier: 3 },
};

// Tier colors
const TIER_CONFIG: Record<string, { color: string; gradient: [string, string] }> = {
  bronze: { color: '#CD7F32', gradient: ['#CD7F32', '#8B4513'] },
  silver: { color: '#C0C0C0', gradient: ['#C0C0C0', '#808080'] },
  gold: { color: '#FFD700', gradient: ['#FFD700', '#FFA500'] },
  platinum: { color: '#E5E4E2', gradient: ['#E5E4E2', '#A0A0A0'] },
  diamond: { color: '#B9F2FF', gradient: ['#B9F2FF', '#00CED1'] },
};

// Challenge Card Component
function ChallengeCard({
  challenge,
  onClaim,
}: {
  challenge: Challenge;
  onClaim?: () => void;
}) {
  const progress = Math.min(challenge.current / challenge.target, 1);
  const difficultyConfig = DIFFICULTY_CONFIG[challenge.difficulty];
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    if (challenge.isCompleted && onClaim) {
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 0.95, duration: 100, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
      ]).start();
      onClaim();
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          styles.challengeCard,
          challenge.isCompleted && styles.challengeCardCompleted,
        ]}
        onPress={handlePress}
        activeOpacity={challenge.isCompleted ? 0.8 : 1}
        disabled={!challenge.isCompleted}
      >
        {/* New badge */}
        {challenge.isNew && (
          <View style={styles.newBadge}>
            <Text style={styles.newBadgeText}>NEW</Text>
          </View>
        )}

        {/* Header */}
        <View style={styles.challengeHeader}>
          <View style={styles.challengeIconContainer}>
            <Text style={styles.challengeIcon}>{challenge.icon}</Text>
          </View>
          <View style={styles.challengeInfo}>
            <View style={styles.challengeTitleRow}>
              <Text style={styles.challengeTitle}>{challenge.title}</Text>
              <View style={[styles.difficultyBadge, { backgroundColor: `${difficultyConfig.color}20` }]}>
                <Text style={[styles.difficultyText, { color: difficultyConfig.color }]}>
                  {difficultyConfig.label}
                </Text>
              </View>
            </View>
            <Text style={styles.challengeDescription}>{challenge.description}</Text>
          </View>
        </View>

        {/* Progress */}
        <View style={styles.progressSection}>
          <View style={styles.progressBarBg}>
            <LinearGradient
              colors={challenge.isCompleted ? [COLORS.success, '#22C55E'] : [BRAND.blue, BRAND.pink]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressBarFill, { width: `${progress * 100}%` }]}
            />
          </View>
          <View style={styles.progressInfo}>
            <Text style={styles.progressText}>
              {challenge.current}/{challenge.target} {challenge.unit}
            </Text>
            <Text style={styles.rewardText}>+{challenge.reward.xp} XP</Text>
          </View>
        </View>

        {/* Completed overlay */}
        {challenge.isCompleted && (
          <View style={styles.completedOverlay}>
            <Text style={styles.completedIcon}>✓</Text>
            <Text style={styles.completedText}>Tap to claim!</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

// Achievement Card Component
function AchievementCard({ achievement }: { achievement: Achievement }) {
  const tierConfig = TIER_CONFIG[achievement.tier];
  const isUnlocked = achievement.unlockedAt != null;
  const progress = Math.min(achievement.progress / achievement.target, 1);

  return (
    <View style={[
      styles.achievementCard,
      !isUnlocked && styles.achievementCardLocked,
    ]}>
      {/* Badge */}
      <View style={styles.achievementBadge}>
        {isUnlocked ? (
          <LinearGradient
            colors={tierConfig.gradient}
            style={styles.achievementGradient}
          >
            <Text style={styles.achievementIcon}>{achievement.icon}</Text>
          </LinearGradient>
        ) : (
          <View style={styles.achievementLocked}>
            <Text style={styles.achievementLockedIcon}>🔒</Text>
          </View>
        )}
      </View>

      {/* Info */}
      <Text style={[
        styles.achievementTitle,
        !isUnlocked && styles.achievementTitleLocked,
      ]}>
        {achievement.isSecret && !isUnlocked ? '???' : achievement.title}
      </Text>
      <Text style={styles.achievementDescription}>
        {achievement.isSecret && !isUnlocked ? 'Secret achievement' : achievement.description}
      </Text>

      {/* Progress (if not unlocked) */}
      {!isUnlocked && !achievement.isSecret && (
        <View style={styles.achievementProgress}>
          <View style={styles.achievementProgressBg}>
            <View style={[
              styles.achievementProgressFill,
              { width: `${progress * 100}%`, backgroundColor: tierConfig.color }
            ]} />
          </View>
          <Text style={styles.achievementProgressText}>
            {achievement.progress}/{achievement.target}
          </Text>
        </View>
      )}

      {/* Tier badge */}
      <View style={[styles.tierBadge, { backgroundColor: `${tierConfig.color}20` }]}>
        <Text style={[styles.tierText, { color: tierConfig.color }]}>
          {achievement.tier.toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

// XP Level Display
export function XPDisplay({
  xp,
  level,
  xpToNextLevel,
}: {
  xp: number;
  level: number;
  xpToNextLevel: number;
}) {
  const progress = (xp % xpToNextLevel) / xpToNextLevel;

  return (
    <View style={styles.xpContainer}>
      <View style={styles.xpHeader}>
        <View style={styles.levelBadge}>
          <LinearGradient
            colors={[BRAND.blue, BRAND.pink]}
            style={styles.levelGradient}
          >
            <Text style={styles.levelNumber}>{level}</Text>
          </LinearGradient>
        </View>
        <View style={styles.xpInfo}>
          <Text style={styles.xpLabel}>Level {level}</Text>
          <Text style={styles.xpValue}>{xp.toLocaleString()} XP</Text>
        </View>
      </View>
      <View style={styles.xpProgressBg}>
        <LinearGradient
          colors={[BRAND.blue, BRAND.pink]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.xpProgressFill, { width: `${progress * 100}%` }]}
        />
      </View>
      <Text style={styles.xpNextLevel}>
        {xpToNextLevel - (xp % xpToNextLevel)} XP to Level {level + 1}
      </Text>
    </View>
  );
}

// Leaderboard Entry
function LeaderboardEntry({
  rank,
  name,
  xp,
  isCurrentUser,
}: {
  rank: number;
  name: string;
  xp: number;
  isCurrentUser?: boolean;
}) {
  const getRankIcon = () => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  return (
    <View style={[
      styles.leaderboardEntry,
      isCurrentUser && styles.leaderboardEntryCurrentUser,
    ]}>
      <View style={styles.leaderboardRank}>
        <Text style={[
          styles.leaderboardRankText,
          rank <= 3 && styles.leaderboardRankTop,
        ]}>
          {getRankIcon()}
        </Text>
      </View>
      <View style={styles.leaderboardInfo}>
        <Text style={[
          styles.leaderboardName,
          isCurrentUser && styles.leaderboardNameCurrentUser,
        ]}>
          {name} {isCurrentUser && '(You)'}
        </Text>
      </View>
      <Text style={styles.leaderboardXP}>{xp.toLocaleString()} XP</Text>
    </View>
  );
}

// Main Challenges Screen Component
export function ChallengesScreen({
  challenges,
  achievements,
  xp,
  level,
  xpToNextLevel,
  leaderboard,
  onClaimChallenge,
}: {
  challenges: Challenge[];
  achievements: Achievement[];
  xp: number;
  level: number;
  xpToNextLevel: number;
  leaderboard: Array<{ rank: number; name: string; xp: number; isCurrentUser?: boolean }>;
  onClaimChallenge: (challengeId: string) => void;
}) {
  const [activeTab, setActiveTab] = useState<'challenges' | 'achievements' | 'leaderboard'>('challenges');

  const dailyChallenges = challenges.filter(c => c.type === 'daily');
  const weeklyChallenges = challenges.filter(c => c.type === 'weekly');
  const unlockedAchievements = achievements.filter(a => a.unlockedAt);
  const lockedAchievements = achievements.filter(a => !a.unlockedAt);

  return (
    <View style={styles.container}>
      {/* XP Header */}
      <XPDisplay xp={xp} level={level} xpToNextLevel={xpToNextLevel} />

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        {(['challenges', 'achievements', 'leaderboard'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'challenges' && (
          <>
            {/* Daily Challenges */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Daily Challenges</Text>
                <Text style={styles.sectionBadge}>Resets at midnight</Text>
              </View>
              {dailyChallenges.map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  onClaim={() => onClaimChallenge(challenge.id)}
                />
              ))}
            </View>

            {/* Weekly Challenges */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Weekly Challenges</Text>
                <Text style={styles.sectionBadge}>Resets Monday</Text>
              </View>
              {weeklyChallenges.map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  onClaim={() => onClaimChallenge(challenge.id)}
                />
              ))}
            </View>
          </>
        )}

        {activeTab === 'achievements' && (
          <>
            {/* Unlocked */}
            {unlockedAchievements.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Unlocked ({unlockedAchievements.length})</Text>
                <View style={styles.achievementsGrid}>
                  {unlockedAchievements.map((achievement) => (
                    <AchievementCard key={achievement.id} achievement={achievement} />
                  ))}
                </View>
              </View>
            )}

            {/* Locked */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>In Progress ({lockedAchievements.length})</Text>
              <View style={styles.achievementsGrid}>
                {lockedAchievements.map((achievement) => (
                  <AchievementCard key={achievement.id} achievement={achievement} />
                ))}
              </View>
            </View>
          </>
        )}

        {activeTab === 'leaderboard' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Weekly Leaderboard</Text>
            <View style={styles.leaderboardContainer}>
              {leaderboard.map((entry) => (
                <LeaderboardEntry key={entry.rank} {...entry} />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// Compact challenge widget for home screen
export function ChallengeWidget({
  challenge,
  onPress,
}: {
  challenge: Challenge;
  onPress: () => void;
}) {
  const progress = Math.min(challenge.current / challenge.target, 1);

  return (
    <TouchableOpacity style={styles.widgetContainer} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.widgetHeader}>
        <Text style={styles.widgetIcon}>{challenge.icon}</Text>
        <View style={styles.widgetInfo}>
          <Text style={styles.widgetTitle}>{challenge.title}</Text>
          <Text style={styles.widgetProgress}>
            {challenge.current}/{challenge.target} {challenge.unit}
          </Text>
        </View>
        <Text style={styles.widgetXP}>+{challenge.reward.xp}</Text>
      </View>
      <View style={styles.widgetProgressBg}>
        <LinearGradient
          colors={[BRAND.blue, BRAND.pink]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.widgetProgressFill, { width: `${progress * 100}%` }]}
        />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    flex: 1,
  },

  // XP Display
  xpContainer: {
    backgroundColor: COLORS.card,
    margin: SPACING.md,
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  xpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  levelBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
  },
  levelGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  xpInfo: {
    flex: 1,
  },
  xpLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  xpValue: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  xpProgressBg: {
    height: 8,
    backgroundColor: COLORS.subtle,
    borderRadius: 4,
    overflow: 'hidden',
  },
  xpProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  xpNextLevel: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: SPACING.xs,
    textAlign: 'right',
  },

  // Tab Bar
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.subtle,
  },
  tabActive: {
    backgroundColor: BRAND.blue,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },

  // Sections
  section: {
    marginBottom: SPACING.xl,
    paddingHorizontal: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  sectionBadge: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textTertiary,
    backgroundColor: COLORS.subtle,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },

  // Challenge Card
  challengeCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  challengeCardCompleted: {
    borderColor: COLORS.success,
    backgroundColor: `${COLORS.success}08`,
  },
  newBadge: {
    position: 'absolute',
    top: -8,
    right: 12,
    backgroundColor: BRAND.pink,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  newBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  challengeHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  challengeIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  challengeIcon: {
    fontSize: 22,
  },
  challengeInfo: {
    flex: 1,
  },
  challengeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: 4,
  },
  challengeTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '700',
  },
  challengeDescription: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  progressSection: {
    gap: SPACING.xs,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: COLORS.subtle,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  rewardText: {
    fontSize: 12,
    fontWeight: '700',
    color: BRAND.pink,
  },
  completedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: `${COLORS.success}95`,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedIcon: {
    fontSize: 32,
    color: '#FFFFFF',
  },
  completedText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 4,
  },

  // Achievement Card
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  achievementCard: {
    width: (SCREEN_WIDTH - SPACING.md * 2 - SPACING.sm * 2) / 3,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  achievementCardLocked: {
    opacity: 0.7,
  },
  achievementBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginBottom: SPACING.xs,
    overflow: 'hidden',
  },
  achievementGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementIcon: {
    fontSize: 24,
  },
  achievementLocked: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementLockedIcon: {
    fontSize: 20,
  },
  achievementTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  achievementTitleLocked: {
    color: COLORS.textTertiary,
  },
  achievementDescription: {
    fontSize: 9,
    fontWeight: '500',
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginTop: 2,
  },
  achievementProgress: {
    width: '100%',
    marginTop: SPACING.xs,
  },
  achievementProgressBg: {
    height: 3,
    backgroundColor: COLORS.subtle,
    borderRadius: 1.5,
    overflow: 'hidden',
  },
  achievementProgressFill: {
    height: '100%',
    borderRadius: 1.5,
  },
  achievementProgressText: {
    fontSize: 8,
    fontWeight: '600',
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginTop: 2,
  },
  tierBadge: {
    marginTop: SPACING.xs,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  tierText: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  // Leaderboard
  leaderboardContainer: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  leaderboardEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  leaderboardEntryCurrentUser: {
    backgroundColor: `${BRAND.blue}10`,
  },
  leaderboardRank: {
    width: 40,
  },
  leaderboardRankText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  leaderboardRankTop: {
    fontSize: 18,
  },
  leaderboardInfo: {
    flex: 1,
  },
  leaderboardName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  leaderboardNameCurrentUser: {
    color: BRAND.blue,
  },
  leaderboardXP: {
    fontSize: 14,
    fontWeight: '700',
    color: BRAND.pink,
  },

  // Widget
  widgetContainer: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  widgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  widgetIcon: {
    fontSize: 20,
  },
  widgetInfo: {
    flex: 1,
  },
  widgetTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  widgetProgress: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textTertiary,
  },
  widgetXP: {
    fontSize: 12,
    fontWeight: '700',
    color: BRAND.pink,
  },
  widgetProgressBg: {
    height: 4,
    backgroundColor: COLORS.subtle,
    borderRadius: 2,
    overflow: 'hidden',
  },
  widgetProgressFill: {
    height: '100%',
    borderRadius: 2,
  },
});

export default ChallengesScreen;
