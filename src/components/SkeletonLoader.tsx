import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { COLORS, RADIUS } from '../constants/theme';

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function SkeletonLoader({
  width = '100%',
  height = 20,
  borderRadius = RADIUS.sm,
  style,
}: SkeletonLoaderProps) {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();

    return () => animation.stop();
  }, [shimmerAnim]);

  const opacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
}

interface SkeletonCardProps {
  style?: ViewStyle;
}

export function SkeletonCard({ style }: SkeletonCardProps) {
  return (
    <View style={[styles.card, style]}>
      <SkeletonLoader height={24} width="60%" style={styles.title} />
      <SkeletonLoader height={16} width="80%" style={styles.subtitle} />
      <SkeletonLoader height={16} width="40%" />
    </View>
  );
}

export function SkeletonStats() {
  return (
    <View style={styles.statsContainer}>
      <View style={styles.statCard}>
        <SkeletonLoader height={32} width={60} style={styles.statValue} />
        <SkeletonLoader height={14} width={80} />
      </View>
      <View style={styles.statCard}>
        <SkeletonLoader height={32} width={60} style={styles.statValue} />
        <SkeletonLoader height={14} width={80} />
      </View>
      <View style={styles.statCard}>
        <SkeletonLoader height={32} width={60} style={styles.statValue} />
        <SkeletonLoader height={14} width={80} />
      </View>
      <View style={styles.statCard}>
        <SkeletonLoader height={32} width={60} style={styles.statValue} />
        <SkeletonLoader height={14} width={80} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: COLORS.subtle,
  },
  card: {
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: RADIUS.lg,
    marginBottom: 12,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    marginBottom: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statCard: {
    width: '48%',
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
  },
  statValue: {
    marginBottom: 8,
  },
});
