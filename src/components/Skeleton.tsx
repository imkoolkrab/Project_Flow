/**
 * Skeleton Loading Components
 * Beautiful shimmer loading states
 *
 * Never show blank screens or generic spinners - show structured skeletons
 */

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, LAYOUT } from '../constants/theme';

// ============================================
// BASE SKELETON COMPONENT
// ============================================

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width = '100%', height = 20, borderRadius = 8, style }: SkeletonProps) {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const translateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-LAYOUT.screenWidth, LAYOUT.screenWidth],
  });

  return (
    <View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          styles.shimmer,
          {
            transform: [{ translateX }],
          },
        ]}
      >
        <LinearGradient
          colors={[
            'rgba(255, 255, 255, 0)',
            'rgba(255, 255, 255, 0.3)',
            'rgba(255, 255, 255, 0)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.shimmerGradient}
        />
      </Animated.View>
    </View>
  );
}

// ============================================
// SKELETON SHAPES
// ============================================

export function SkeletonCircle({ size = 40 }: { size?: number }) {
  return <Skeleton width={size} height={size} borderRadius={size / 2} />;
}

export function SkeletonRect({ width, height, radius }: { width?: number | string; height: number; radius?: number }) {
  return <Skeleton width={width} height={height} borderRadius={radius} />;
}

export function SkeletonText({ width = '100%', lines = 1 }: { width?: number | string; lines?: number }) {
  return (
    <View style={styles.textContainer}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          width={i === lines - 1 ? '60%' : width}
          height={16}
          borderRadius={8}
          style={i < lines - 1 ? { marginBottom: SPACING.sm } : undefined}
        />
      ))}
    </View>
  );
}

// ============================================
// PRESET SKELETON SCREENS
// ============================================

export function SkeletonCard() {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <SkeletonCircle size={48} />
        <View style={styles.cardHeaderText}>
          <Skeleton width="70%" height={16} borderRadius={8} />
          <Skeleton width="40%" height={12} borderRadius={6} style={{ marginTop: SPACING.xs }} />
        </View>
      </View>
      <SkeletonText lines={2} />
    </View>
  );
}

export function SkeletonStats() {
  return (
    <View style={styles.statsContainer}>
      {/* Today's Stats Header */}
      <View style={styles.statsHeader}>
        <Skeleton width="40%" height={24} borderRadius={8} />
        <Skeleton width={80} height={32} borderRadius={16} />
      </View>

      {/* Main Stat Cards */}
      <View style={styles.statsGrid}>
        {[1, 2, 3, 4].map((i) => (
          <View key={i} style={styles.statCard}>
            <Skeleton width={32} height={32} borderRadius={16} />
            <Skeleton width="80%" height={28} borderRadius={8} style={{ marginTop: SPACING.sm }} />
            <Skeleton width="60%" height={14} borderRadius={6} style={{ marginTop: SPACING.xs }} />
          </View>
        ))}
      </View>

      {/* Chart */}
      <View style={styles.chartContainer}>
        <Skeleton width="30%" height={20} borderRadius={8} style={{ marginBottom: SPACING.md }} />
        <View style={styles.chart}>
          {[60, 80, 40, 90, 70, 85, 50].map((height, i) => (
            <Skeleton
              key={i}
              width={32}
              height={height}
              borderRadius={4}
              style={{ alignSelf: 'flex-end' }}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

export function SkeletonList({ items = 5 }: { items?: number }) {
  return (
    <View style={styles.list}>
      {Array.from({ length: items }).map((_, i) => (
        <View key={i} style={styles.listItem}>
          <SkeletonCircle size={56} />
          <View style={styles.listItemContent}>
            <Skeleton width="80%" height={18} borderRadius={8} />
            <Skeleton width="60%" height={14} borderRadius={6} style={{ marginTop: SPACING.xs }} />
          </View>
          <Skeleton width={60} height={28} borderRadius={14} />
        </View>
      ))}
    </View>
  );
}

export function SkeletonAchievements() {
  return (
    <View style={styles.achievementsContainer}>
      {/* Header */}
      <Skeleton width="50%" height={28} borderRadius={8} style={{ marginBottom: SPACING.lg }} />

      {/* Achievement Grid */}
      <View style={styles.achievementGrid}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <View key={i} style={styles.achievementCard}>
            <Skeleton width={64} height={64} borderRadius={32} />
            <Skeleton width="90%" height={14} borderRadius={6} style={{ marginTop: SPACING.sm }} />
            <Skeleton width="70%" height={12} borderRadius={6} style={{ marginTop: SPACING.xs }} />
          </View>
        ))}
      </View>
    </View>
  );
}

export function SkeletonProfile() {
  return (
    <View style={styles.profileContainer}>
      {/* Header */}
      <View style={styles.profileHeader}>
        <SkeletonCircle size={96} />
        <Skeleton width="60%" height={24} borderRadius={8} style={{ marginTop: SPACING.md }} />
        <Skeleton width="40%" height={16} borderRadius={6} style={{ marginTop: SPACING.xs }} />
      </View>

      {/* Stats Row */}
      <View style={styles.profileStats}>
        {[1, 2, 3].map((i) => (
          <View key={i} style={styles.profileStat}>
            <Skeleton width={60} height={32} borderRadius={8} />
            <Skeleton width={80} height={14} borderRadius={6} style={{ marginTop: SPACING.xs }} />
          </View>
        ))}
      </View>

      {/* Bio */}
      <View style={styles.profileBio}>
        <SkeletonText lines={3} />
      </View>

      {/* Settings List */}
      <SkeletonList items={6} />
    </View>
  );
}

export function SkeletonChart() {
  return (
    <View style={styles.chartFullContainer}>
      <Skeleton width="40%" height={24} borderRadius={8} style={{ marginBottom: SPACING.md }} />

      {/* Line chart placeholder */}
      <View style={styles.lineChart}>
        <Skeleton width="100%" height={200} borderRadius={RADIUS.lg} />
      </View>

      {/* Legend */}
      <View style={styles.chartLegend}>
        {[1, 2, 3].map((i) => (
          <View key={i} style={styles.legendItem}>
            <Skeleton width={16} height={16} borderRadius={8} />
            <Skeleton width={60} height={14} borderRadius={6} style={{ marginLeft: SPACING.xs }} />
          </View>
        ))}
      </View>
    </View>
  );
}

export function SkeletonSocial() {
  return (
    <View style={styles.socialContainer}>
      {/* Friends header */}
      <View style={styles.socialHeader}>
        <Skeleton width="40%" height={24} borderRadius={8} />
        <Skeleton width={80} height={32} borderRadius={16} />
      </View>

      {/* Friend cards */}
      {[1, 2, 3, 4].map((i) => (
        <View key={i} style={styles.friendCard}>
          <View style={styles.friendInfo}>
            <SkeletonCircle size={48} />
            <View style={styles.friendDetails}>
              <Skeleton width="60%" height={16} borderRadius={8} />
              <Skeleton width="40%" height={14} borderRadius={6} style={{ marginTop: SPACING.xs }} />
            </View>
          </View>
          <Skeleton width={80} height={36} borderRadius={18} />
        </View>
      ))}
    </View>
  );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: COLORS.systemGray6,
    overflow: 'hidden',
  },

  shimmer: {
    width: '100%',
    height: '100%',
  },

  shimmerGradient: {
    width: LAYOUT.screenWidth,
    height: '100%',
  },

  textContainer: {
    width: '100%',
  },

  // Card
  card: {
    backgroundColor: COLORS.card,
    padding: SPACING.lg,
    borderRadius: RADIUS.card,
    marginBottom: SPACING.md,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },

  cardHeaderText: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  // Stats
  statsContainer: {
    padding: SPACING.lg,
  },

  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },

  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.card,
    padding: SPACING.lg,
    borderRadius: RADIUS.card,
    alignItems: 'center',
  },

  chartContainer: {
    backgroundColor: COLORS.card,
    padding: SPACING.lg,
    borderRadius: RADIUS.card,
  },

  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
  },

  // List
  list: {
    gap: SPACING.md,
  },

  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: SPACING.lg,
    borderRadius: RADIUS.card,
    gap: SPACING.md,
  },

  listItemContent: {
    flex: 1,
  },

  // Achievements
  achievementsContainer: {
    padding: SPACING.lg,
  },

  achievementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },

  achievementCard: {
    width: '30%',
    alignItems: 'center',
    padding: SPACING.md,
  },

  // Profile
  profileContainer: {
    flex: 1,
  },

  profileHeader: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },

  profileStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: SPACING.lg,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.divider,
    marginBottom: SPACING.lg,
  },

  profileStat: {
    alignItems: 'center',
  },

  profileBio: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },

  // Chart
  chartFullContainer: {
    padding: SPACING.lg,
  },

  lineChart: {
    marginBottom: SPACING.lg,
  },

  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },

  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  // Social
  socialContainer: {
    padding: SPACING.lg,
  },

  socialHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },

  friendCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: SPACING.lg,
    borderRadius: RADIUS.card,
    marginBottom: SPACING.md,
  },

  friendInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  friendDetails: {
    marginLeft: SPACING.md,
    flex: 1,
  },
});
