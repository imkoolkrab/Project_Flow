/**
 * XP Progress Bar - Display current level and XP progress
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from '../constants/theme';
import type { UserLevel } from '../services/gamificationEngine';

interface XPProgressBarProps {
  level: UserLevel;
  compact?: boolean;
}

export function XPProgressBar({ level, compact = false }: XPProgressBarProps) {
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(progressAnim, {
      toValue: level.progressToNext,
      useNativeDriver: false,
      tension: 20,
      friction: 7,
    }).start();
  }, [level.progressToNext]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <View style={styles.levelBadgeCompact}>
            <Text style={styles.levelTextCompact}>{level.level}</Text>
          </View>
          <View style={styles.compactInfo}>
            <Text style={styles.compactLabel}>Level {level.level}</Text>
            <Text style={styles.compactXP}>
              {level.currentXP.toLocaleString()} XP
            </Text>
          </View>
        </View>
        <View style={styles.progressBarCompact}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]}>
            <LinearGradient
              colors={['#0D7C66', '#095C4B']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.levelBadge}>
          <LinearGradient
            colors={['#0D7C66', '#095C4B']}
            style={styles.levelBadgeGradient}
          >
            <Ionicons name="trophy" size={24} color="#FFFFFF" />
            <Text style={styles.levelNumber}>{level.level}</Text>
          </LinearGradient>
        </View>

        <View style={styles.info}>
          <View style={styles.titleRow}>
            <Text style={styles.levelTitle}>{level.title}</Text>
            {level.nextLevelAt && (
              <View style={styles.nextBadge}>
                <Ionicons name="arrow-up" size={12} color={COLORS.tint} />
                <Text style={styles.nextText}>
                  {level.nextLevelAt - level.currentXP} XP
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.xpText}>
            {level.currentXP.toLocaleString()} / {level.nextLevelAt?.toLocaleString() || '∞'} XP
          </Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBar}>
        <Animated.View style={[styles.progressFill, { width: progressWidth }]}>
          <LinearGradient
            colors={['#0D7C66', '#095C4B']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        {/* Progress Percentage */}
        <View style={styles.percentageContainer}>
          <Text style={styles.percentageText}>
            {Math.round(level.progressToNext * 100)}%
          </Text>
        </View>
      </View>

      {/* Level Milestones */}
      {level.nextMilestone && (
        <View style={styles.milestoneContainer}>
          <Ionicons name="flag" size={14} color={COLORS.tint} />
          <Text style={styles.milestoneText}>
            Next milestone: Level {level.nextMilestone.level} - {level.nextMilestone.reward}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.cardBg,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  levelBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginRight: SPACING.md,
    overflow: 'hidden',
  },
  levelBadgeGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelNumber: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
  },
  info: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  levelTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  nextBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.tint + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  nextText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.tint,
    marginLeft: 4,
  },
  xpText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  progressBar: {
    height: 12,
    backgroundColor: COLORS.border,
    borderRadius: 6,
    overflow: 'hidden',
    position: 'relative',
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  percentageContainer: {
    position: 'absolute',
    right: 8,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  percentageText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  milestoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  milestoneText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  // Compact styles
  compactContainer: {
    backgroundColor: COLORS.cardBg,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  levelBadgeCompact: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  levelTextCompact: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  compactInfo: {
    flex: 1,
  },
  compactLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  compactXP: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  progressBarCompact: {
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
});
