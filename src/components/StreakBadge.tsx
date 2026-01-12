import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, RADIUS } from '../constants/theme';

interface StreakBadgeProps {
  streak: number;
}

export function StreakBadge({ streak }: StreakBadgeProps) {
  const isHot = streak >= 7;
  const isOnFire = streak >= 30;

  return (
    <View style={[styles.container, isHot && styles.hot, isOnFire && styles.onFire]}>
      <Text style={styles.icon}>🔥</Text>
      <Text style={[styles.value, isOnFire && styles.valueOnFire]}>{streak}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.subtle, paddingVertical: 6, paddingHorizontal: 12, borderRadius: RADIUS.full, gap: 6 },
  hot: { backgroundColor: `${COLORS.warning}20` },
  onFire: { backgroundColor: `${COLORS.error}20` },
  icon: { fontSize: 16 },
  value: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  valueOnFire: { color: COLORS.error },
});