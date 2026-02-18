/**
 * Achievement Badge - Display unlocked achievements
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES, SHADOWS } from '../constants/theme';
import type { Achievement } from '../services/gamificationEngine';

interface AchievementBadgeProps {
  achievement: Achievement;
  onPress?: () => void;
  size?: 'small' | 'medium' | 'large';
}

const RARITY_COLORS = {
  common: ['#6B7280', '#4B5563'],
  rare: ['#3B82F6', '#2563EB'],
  epic: ['#8B5CF6', '#7C3AED'],
  legendary: ['#F59E0B', '#D97706'],
  mythic: ['#EC4899', '#DB2777'],
};

const RARITY_GLOW = {
  common: '#6B7280',
  rare: '#3B82F6',
  epic: '#8B5CF6',
  legendary: '#F59E0B',
  mythic: '#EC4899',
};

export function AchievementBadge({
  achievement,
  onPress,
  size = 'medium',
}: AchievementBadgeProps) {
  const isLocked = !achievement.unlocked;
  const colors = RARITY_COLORS[achievement.rarity];

  const sizeStyles = {
    small: { width: 70, height: 70, iconSize: 28 },
    medium: { width: 100, height: 100, iconSize: 40 },
    large: { width: 140, height: 140, iconSize: 56 },
  };

  const { width, height, iconSize } = sizeStyles[size];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      style={[styles.container, { width, height }]}
      activeOpacity={0.7}
    >
      <LinearGradient
        colors={isLocked ? ['#2C2C2E', '#1C1C1E'] : colors}
        style={[
          styles.badge,
          !isLocked && styles.badgeUnlocked,
          !isLocked && {
            shadowColor: RARITY_GLOW[achievement.rarity],
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.6,
            shadowRadius: 12,
            elevation: 8,
          },
        ]}
      >
        {/* Locked Overlay */}
        {isLocked && (
          <View style={styles.lockedOverlay}>
            <Ionicons name="lock-closed" size={iconSize * 0.5} color="#666" />
          </View>
        )}

        {/* Icon */}
        <Text style={[styles.icon, { fontSize: iconSize }]}>
          {achievement.icon}
        </Text>

        {/* Progress Ring (for locked achievements) */}
        {isLocked && achievement.progress > 0 && (
          <View style={styles.progressRing}>
            <Text style={styles.progressText}>
              {Math.round((achievement.progress / achievement.requirement) * 100)}%
            </Text>
          </View>
        )}

        {/* Rarity Badge */}
        {!isLocked && size !== 'small' && (
          <View style={[styles.rarityBadge, { backgroundColor: colors[0] }]}>
            <Text style={styles.rarityText}>
              {achievement.rarity.toUpperCase()}
            </Text>
          </View>
        )}
      </LinearGradient>

      {/* Name */}
      {size !== 'small' && (
        <Text
          style={[styles.name, isLocked && styles.nameLocked]}
          numberOfLines={2}
        >
          {achievement.name}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  badge: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  badgeUnlocked: {
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  lockedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    textAlign: 'center',
  },
  progressRing: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: COLORS.tint,
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  progressText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  rarityBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  rarityText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  name: {
    marginTop: SPACING.xs,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  nameLocked: {
    color: COLORS.textSecondary,
  },
});
