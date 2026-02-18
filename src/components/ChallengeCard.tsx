/**
 * Challenge Card - Display daily/weekly challenges
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES, SHADOWS } from '../constants/theme';
import type { Challenge } from '../services/gamificationEngine';

interface ChallengeCardProps {
  challenge: Challenge;
  onPress?: () => void;
}

const DIFFICULTY_COLORS = {
  easy: { gradient: ['#34C759', '#28A745'], icon: '#34C759' },
  medium: { gradient: ['#FF9500', '#FF8800'], icon: '#FF9500' },
  hard: { gradient: ['#FF3B30', '#DC2626'], icon: '#FF3B30' },
};

const DIFFICULTY_ICONS = {
  easy: 'flash-outline',
  medium: 'flame-outline',
  hard: 'skull-outline',
};

export function ChallengeCard({ challenge, onPress }: ChallengeCardProps) {
  const progress = Math.min(challenge.progress / challenge.target, 1);
  const isCompleted = challenge.completed;
  const colors = DIFFICULTY_COLORS[challenge.difficulty];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      style={styles.container}
      activeOpacity={0.7}
    >
      <LinearGradient
        colors={isCompleted ? ['#1C1C1E', '#2C2C2E'] : [COLORS.cardBg, COLORS.cardBg]}
        style={styles.card}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: colors.icon + '20' },
              ]}
            >
              <Ionicons
                name={DIFFICULTY_ICONS[challenge.difficulty] as any}
                size={20}
                color={colors.icon}
              />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.title} numberOfLines={1}>
                {challenge.title}
              </Text>
              <Text style={styles.type}>
                {challenge.type === 'daily' ? 'Daily' : 'Weekly'} Challenge
              </Text>
            </View>
          </View>

          {/* XP Reward */}
          <View style={styles.xpBadge}>
            <Ionicons name="star" size={12} color="#FFD700" />
            <Text style={styles.xpText}>+{challenge.xpReward}</Text>
          </View>
        </View>

        {/* Description */}
        <Text style={styles.description}>{challenge.description}</Text>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <LinearGradient
              colors={colors.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressFill, { width: `${progress * 100}%` }]}
            />
          </View>
          <Text style={styles.progressText}>
            {challenge.progress} / {challenge.target}
          </Text>
        </View>

        {/* Completed Badge */}
        {isCompleted && (
          <View style={styles.completedBadge}>
            <Ionicons name="checkmark-circle" size={16} color="#34C759" />
            <Text style={styles.completedText}>Completed!</Text>
          </View>
        )}

        {/* Difficulty Badge */}
        <View
          style={[styles.difficultyBadge, { borderColor: colors.icon }]}
        >
          <Text style={[styles.difficultyText, { color: colors.icon }]}>
            {challenge.difficulty.toUpperCase()}
          </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  card: {
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  type: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFD70020',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: SPACING.sm,
  },
  xpText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: '#FFD700',
    marginLeft: 4,
  },
  description: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    lineHeight: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: SPACING.sm,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    minWidth: 60,
    textAlign: 'right',
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  completedText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: '#34C759',
    marginLeft: SPACING.xs,
  },
  difficultyBadge: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: COLORS.cardBg,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
