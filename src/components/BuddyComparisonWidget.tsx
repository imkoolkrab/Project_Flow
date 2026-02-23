/**
 * BuddyComparisonWidget — Side-by-side progress comparison.
 */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';
import { BuddyShameService, BuddyComparison } from '../services/buddyShameService';

interface BuddyComparisonWidgetProps {
  userMinutes: number;
  userStreak: number;
  onNudge?: () => void;
}

export function BuddyComparisonWidget({ userMinutes, userStreak, onNudge }: BuddyComparisonWidgetProps) {
  const [comparison, setComparison] = useState<BuddyComparison | null>(null);

  useEffect(() => {
    BuddyShameService.getComparison(userMinutes, userStreak).then(setComparison).catch(() => {});
  }, [userMinutes]);

  if (!comparison) return null;

  const userAhead = userMinutes >= comparison.buddyMinutesToday;
  const maxMinutes = Math.max(comparison.buddyMinutesToday, userMinutes, 1);

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text style={s.title}>Accountability</Text>
        {!userAhead && onNudge && (
          <TouchableOpacity style={s.nudgeBtn} onPress={onNudge}>
            <Text style={s.nudgeText}>Catch Up</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={s.bars}>
        {/* User bar */}
        <View style={s.barRow}>
          <Text style={s.barLabel}>You</Text>
          <View style={s.barTrack}>
            <View style={[s.barFill, { width: `${(userMinutes / maxMinutes) * 100}%` as any, backgroundColor: BRAND.blue }]} />
          </View>
          <Text style={[s.barValue, userAhead && { color: '#34C759' }]}>{userMinutes}m</Text>
        </View>

        {/* Buddy bar */}
        <View style={s.barRow}>
          <Text style={s.barLabel}>{comparison.buddyName}</Text>
          <View style={s.barTrack}>
            <View style={[s.barFill, { width: `${(comparison.buddyMinutesToday / maxMinutes) * 100}%` as any, backgroundColor: BRAND.pink }]} />
          </View>
          <Text style={[s.barValue, !userAhead && { color: '#FF3B30' }]}>{comparison.buddyMinutesToday}m</Text>
        </View>
      </View>

      <Text style={s.message}>
        {BuddyShameService.getNudgeMessage(comparison)}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  title: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  nudgeBtn: {
    backgroundColor: `${BRAND.pink}15`,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  nudgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: BRAND.pink,
  },
  bars: {
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  barLabel: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: COLORS.textSecondary,
    width: 50,
  },
  barTrack: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.subtle,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  barValue: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '700',
    color: COLORS.textPrimary,
    width: 30,
    textAlign: 'right',
  },
  message: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
