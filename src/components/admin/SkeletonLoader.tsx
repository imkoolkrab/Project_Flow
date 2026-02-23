/**
 * SkeletonLoader — Shimmer loading placeholders for admin dashboard.
 */
import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, DimensionValue } from 'react-native';
import { SPACING, RADIUS } from '../../constants/theme';

const BONE = '#E2E8F0';

function ShimmerBlock({
  width,
  height,
  borderRadius = 8,
  style,
}: {
  width: DimensionValue;
  height: number;
  borderRadius?: number;
  style?: any;
}) {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, [shimmer]);

  const opacity = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[{ width, height, borderRadius, backgroundColor: BONE, opacity }, style]}
    />
  );
}

export function StatCardSkeleton() {
  return (
    <View style={sk.statCard}>
      <ShimmerBlock width={36} height={36} borderRadius={18} />
      <ShimmerBlock width={40} height={24} style={{ marginTop: 8 }} />
      <ShimmerBlock width={60} height={11} style={{ marginTop: 4 }} />
    </View>
  );
}

export function UserRowSkeleton() {
  return (
    <View style={sk.userRow}>
      <ShimmerBlock width={40} height={40} borderRadius={20} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <ShimmerBlock width={120} height={16} />
        <ShimmerBlock width={160} height={12} style={{ marginTop: 4 }} />
        <ShimmerBlock width={200} height={11} style={{ marginTop: 4 }} />
      </View>
    </View>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <View style={sk.container}>
      <View style={sk.statsGrid}>
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </View>

      <ShimmerBlock
        width="100%"
        height={44}
        borderRadius={RADIUS.card}
        style={{ marginBottom: SPACING.md }}
      />

      <View style={{ flexDirection: 'row', gap: 8, marginBottom: SPACING.lg }}>
        <ShimmerBlock width={50} height={30} borderRadius={20} />
        <ShimmerBlock width={60} height={30} borderRadius={20} />
        <ShimmerBlock width={70} height={30} borderRadius={20} />
        <ShimmerBlock width={65} height={30} borderRadius={20} />
      </View>

      <UserRowSkeleton />
      <UserRowSkeleton />
      <UserRowSkeleton />
      <UserRowSkeleton />
      <UserRowSkeleton />
    </View>
  );
}

const sk = StyleSheet.create({
  container: {
    padding: SPACING.lg,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: SPACING.lg,
  },
  statCard: {
    flex: 1,
    minWidth: 140,
    backgroundColor: '#FFF',
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    alignItems: 'center',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    marginBottom: 8,
  },
});
