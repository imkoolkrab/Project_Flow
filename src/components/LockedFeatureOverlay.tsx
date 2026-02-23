/**
 * LockedFeatureOverlay — Semi-transparent overlay for locked features.
 * Shows lock icon, required level, and sessions needed to unlock.
 */
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from '../constants/theme';

interface LockedFeatureOverlayProps {
  requiredLevel: number;
  currentLevel: number;
  featureName: string;
  sessionsToUnlock: number;
  onPress?: () => void;
  children: React.ReactNode;
}

export function LockedFeatureOverlay({
  requiredLevel,
  currentLevel,
  featureName,
  sessionsToUnlock,
  onPress,
  children,
}: LockedFeatureOverlayProps) {
  const isUnlocked = currentLevel >= requiredLevel;

  if (isUnlocked) {
    return <>{children}</>;
  }

  return (
    <TouchableOpacity
      style={s.wrapper}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityLabel={`${featureName} locked. Requires level ${requiredLevel}. ${sessionsToUnlock} sessions to unlock.`}
      accessibilityRole="button"
    >
      {/* Render the child content at reduced opacity */}
      <View style={s.contentDimmed} pointerEvents="none">
        {children}
      </View>

      {/* Lock overlay */}
      <View style={s.overlay}>
        <View style={s.lockBadge}>
          <Text style={s.lockIcon}>🔒</Text>
          <Text style={s.lockLevel}>Level {requiredLevel}</Text>
        </View>
        {sessionsToUnlock > 0 && (
          <Text style={s.sessionsText}>
            {sessionsToUnlock} session{sessionsToUnlock !== 1 ? 's' : ''} to unlock
          </Text>
        )}

        {/* Progress bar */}
        <View style={s.progressTrack}>
          <View
            style={[
              s.progressFill,
              { width: `${Math.min(100, (currentLevel / requiredLevel) * 100)}%` },
            ]}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  wrapper: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: RADIUS.card,
  },
  contentDimmed: {
    opacity: 0.3,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.card,
    padding: SPACING.md,
  },
  lockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
      },
      android: { elevation: 3 },
    }),
  },
  lockIcon: {
    fontSize: 16,
  },
  lockLevel: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  sessionsText: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  progressTrack: {
    width: '60%',
    height: 4,
    backgroundColor: COLORS.systemGray5,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.tint,
    borderRadius: 2,
  },
});
