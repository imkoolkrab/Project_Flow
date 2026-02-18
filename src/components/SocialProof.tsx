/**
 * Social Proof Components
 * Show community activity and encourage engagement
 *
 * Increases trust and motivation through:
 * - Real-time activity
 * - Comparative stats
 * - Achievement rarity
 * - Community milestones
 */

import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';

// ============================================
// LIVE ACTIVITY INDICATOR
// ============================================

interface LiveActivityProps {
  count: number;
  activity: 'focusing' | 'completed' | 'joined';
}

export function LiveActivity({ count, activity }: LiveActivityProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const [displayCount, setDisplayCount] = useState(count);

  useEffect(() => {
    // Pulse animation
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    // Update count with variation
    const interval = setInterval(() => {
      const variance = Math.floor(Math.random() * 10) - 5;
      setDisplayCount((prev) => Math.max(0, prev + variance));
    }, 10000); // Update every 10 seconds

    return () => {
      pulse.stop();
      clearInterval(interval);
    };
  }, []);

  const getActivityText = () => {
    switch (activity) {
      case 'focusing':
        return `${displayCount.toLocaleString()} people focusing right now`;
      case 'completed':
        return `${displayCount.toLocaleString()} sessions completed today`;
      case 'joined':
        return `${displayCount.toLocaleString()} new users this week`;
    }
  };

  return (
    <View style={styles.liveActivityContainer}>
      <Animated.View style={[styles.liveIndicator, { transform: [{ scale: pulseAnim }] }]} />
      <Text style={styles.liveActivityText}>{getActivityText()}</Text>
    </View>
  );
}

// ============================================
// PERCENTILE BADGE
// ============================================

interface PercentileBadgeProps {
  percentile: number; // 0-100
  metric: string;
  comparison?: 'above' | 'top';
}

export function PercentileBadge({ percentile, metric, comparison = 'above' }: PercentileBadgeProps) {
  const getColor = () => {
    if (percentile >= 90) return BRAND.pink;
    if (percentile >= 75) return BRAND.blue;
    if (percentile >= 50) return COLORS.success;
    return COLORS.textTertiary;
  };

  const getEmoji = () => {
    if (percentile >= 90) return '🔥';
    if (percentile >= 75) return '⭐';
    if (percentile >= 50) return '💪';
    return '👍';
  };

  const getText = () => {
    if (comparison === 'top') {
      return `Top ${100 - percentile}% ${metric}`;
    }
    return `Better than ${percentile}% of users ${metric}`;
  };

  return (
    <View style={[styles.percentileBadge, { backgroundColor: `${getColor()}15` }]}>
      <Text style={styles.percentileEmoji}>{getEmoji()}</Text>
      <Text style={[styles.percentileText, { color: getColor() }]}>{getText()}</Text>
    </View>
  );
}

// ============================================
// RARITY INDICATOR
// ============================================

interface RarityIndicatorProps {
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  percentage: number; // % of users who have this
  label: string;
}

export function RarityIndicator({ rarity, percentage, label }: RarityIndicatorProps) {
  const getRarityColor = () => {
    switch (rarity) {
      case 'legendary':
        return ['#FFD700', '#FFA500'];
      case 'epic':
        return ['#9333EA', '#C026D3'];
      case 'rare':
        return ['#0EA5E9', '#06B6D4'];
      case 'common':
        return [COLORS.systemGray, COLORS.systemGray2];
    }
  };

  const getRarityLabel = () => {
    switch (rarity) {
      case 'legendary':
        return '✨ Legendary';
      case 'epic':
        return '💎 Epic';
      case 'rare':
        return '⭐ Rare';
      case 'common':
        return 'Common';
    }
  };

  return (
    <View style={styles.rarityContainer}>
      <LinearGradient colors={getRarityColor()} style={styles.rarityBadge} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <Text style={styles.rarityLabel}>{getRarityLabel()}</Text>
      </LinearGradient>
      <Text style={styles.rarityDescription}>
        Only {percentage}% of users {label}
      </Text>
    </View>
  );
}

// ============================================
// MILESTONE CELEBRATION
// ============================================

interface MilestoneCelebrationProps {
  title: string;
  description: string;
  count: number;
  icon?: keyof typeof Ionicons.glyphMap;
}

export function MilestoneCelebration({
  title,
  description,
  count,
  icon = 'trophy',
}: MilestoneCelebrationProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={[styles.milestoneCard, { transform: [{ scale: scaleAnim }] }]}>
      <LinearGradient
        colors={[BRAND.blue, BRAND.gradientEnd]}
        style={styles.milestoneGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.milestoneIcon}>
          <Ionicons name={icon} size={32} color="#FFFFFF" />
        </View>
        <Text style={styles.milestoneTitle}>{title}</Text>
        <Text style={styles.milestoneDescription}>{description}</Text>
        <Text style={styles.milestoneCount}>{count.toLocaleString()} users reached this</Text>
      </LinearGradient>
    </Animated.View>
  );
}

// ============================================
// COMMUNITY STATS BAR
// ============================================

interface CommunityStatsProps {
  totalUsers: number;
  totalSessions: number;
  totalMinutes: number;
}

export function CommunityStats({ totalUsers, totalSessions, totalMinutes }: CommunityStatsProps) {
  return (
    <View style={styles.communityStats}>
      <Text style={styles.communityStatsTitle}>🌍 Flow Community</Text>
      <View style={styles.communityStatsGrid}>
        <View style={styles.communityStat}>
          <Text style={styles.communityStatValue}>{formatLargeNumber(totalUsers)}</Text>
          <Text style={styles.communityStatLabel}>Users</Text>
        </View>
        <View style={styles.communityStatDivider} />
        <View style={styles.communityStat}>
          <Text style={styles.communityStatValue}>{formatLargeNumber(totalSessions)}</Text>
          <Text style={styles.communityStatLabel}>Sessions</Text>
        </View>
        <View style={styles.communityStatDivider} />
        <View style={styles.communityStat}>
          <Text style={styles.communityStatValue}>{formatLargeNumber(totalMinutes)}</Text>
          <Text style={styles.communityStatLabel}>Minutes</Text>
        </View>
      </View>
    </View>
  );
}

// ============================================
// TRUST BADGE
// ============================================

interface TrustBadgeProps {
  rating: number; // 0-5
  reviews: number;
}

export function TrustBadge({ rating, reviews }: TrustBadgeProps) {
  return (
    <View style={styles.trustBadge}>
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Ionicons
            key={star}
            name={star <= Math.floor(rating) ? 'star' : star - rating < 1 ? 'star-half' : 'star-outline'}
            size={16}
            color="#FFD700"
          />
        ))}
      </View>
      <Text style={styles.trustBadgeText}>
        {rating.toFixed(1)} · {formatLargeNumber(reviews)} reviews
      </Text>
    </View>
  );
}

// ============================================
// USER ACHIEVEMENT SHOWCASE
// ============================================

interface UserShowcaseProps {
  name: string;
  achievement: string;
  timeAgo: string;
  avatarColor?: string;
}

export function UserShowcase({ name, achievement, timeAgo, avatarColor = BRAND.blue }: UserShowcaseProps) {
  return (
    <View style={styles.userShowcase}>
      <View style={[styles.userAvatar, { backgroundColor: avatarColor }]}>
        <Text style={styles.userInitial}>{name.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.userShowcaseContent}>
        <Text style={styles.userShowcaseName}>{name}</Text>
        <Text style={styles.userShowcaseAchievement}>{achievement}</Text>
      </View>
      <Text style={styles.userShowcaseTime}>{timeAgo}</Text>
    </View>
  );
}

// ============================================
// INLINE SOCIAL PROOF (small)
// ============================================

interface InlineSocialProofProps {
  icon: keyof typeof Ionicons.glyphMap;
  text: string;
  color?: string;
}

export function InlineSocialProof({ icon, text, color = BRAND.blue }: InlineSocialProofProps) {
  return (
    <View style={styles.inlineProof}>
      <Ionicons name={icon} size={16} color={color} />
      <Text style={[styles.inlineProofText, { color }]}>{text}</Text>
    </View>
  );
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatLargeNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toLocaleString();
}

// ============================================
// MOCK DATA GENERATOR (for V1)
// ============================================

export function generateMockSocialData() {
  const baseUsers = 2847000;
  const baseSessions = 15234000;
  const baseMinutes = 342567000;

  // Add daily variance
  const dayVariance = Math.floor(Math.random() * 10000);
  const sessionVariance = Math.floor(Math.random() * 50000);
  const minuteVariance = Math.floor(Math.random() * 100000);

  return {
    totalUsers: baseUsers + dayVariance,
    totalSessions: baseSessions + sessionVariance,
    totalMinutes: baseMinutes + minuteVariance,
    activeFocusers: 1200 + Math.floor(Math.random() * 500),
    completedToday: 23400 + Math.floor(Math.random() * 1000),
    newUsersThisWeek: 12300 + Math.floor(Math.random() * 500),
  };
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  // Live Activity
  liveActivityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.tintLight,
    borderRadius: RADIUS.full,
  },

  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: BRAND.pink,
    marginRight: SPACING.sm,
  },

  liveActivityText: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: BRAND.blue,
  },

  // Percentile Badge
  percentileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
  },

  percentileEmoji: {
    fontSize: 14,
  },

  percentileText: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
  },

  // Rarity
  rarityContainer: {
    alignItems: 'center',
    gap: SPACING.xs,
  },

  rarityBadge: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
  },

  rarityLabel: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '700',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  rarityDescription: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
  },

  // Milestone
  milestoneCard: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },

  milestoneGradient: {
    padding: SPACING.lg,
    alignItems: 'center',
  },

  milestoneIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },

  milestoneTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: SPACING.xs,
  },

  milestoneDescription: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },

  milestoneCount: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255, 255, 255, 0.7)',
  },

  // Community Stats
  communityStats: {
    backgroundColor: COLORS.card,
    padding: SPACING.lg,
    borderRadius: RADIUS.card,
  },

  communityStatsTitle: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },

  communityStatsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },

  communityStat: {
    alignItems: 'center',
  },

  communityStatValue: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: BRAND.blue,
  },

  communityStatLabel: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
    marginTop: SPACING.xxs,
  },

  communityStatDivider: {
    width: 1,
    height: 32,
    backgroundColor: COLORS.divider,
  },

  // Trust Badge
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  starsContainer: {
    flexDirection: 'row',
    gap: 2,
  },

  trustBadgeText: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },

  // User Showcase
  userShowcase: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    gap: SPACING.md,
  },

  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },

  userInitial: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  userShowcaseContent: {
    flex: 1,
  },

  userShowcaseName: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },

  userShowcaseAchievement: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
    marginTop: 2,
  },

  userShowcaseTime: {
    fontSize: FONT_SIZES.caption2,
    color: COLORS.textQuaternary,
  },

  // Inline Proof
  inlineProof: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xxs,
  },

  inlineProofText: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '500',
  },
});
