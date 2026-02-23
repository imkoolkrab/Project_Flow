/**
 * ExpiringChallengeCard — Enhanced challenge card with live countdown.
 *
 * Features:
 * - Live countdown timer (HH:MM remaining)
 * - Color gradient green → yellow → red as time runs out
 * - Pulsing animation in last 2 hours
 * - "EXPIRING SOON" badge, XP shown with what will be lost
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';

export interface ExpiringChallenge {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  progress: number;
  target: number;
  expiresAt: number;
  completed: boolean;
}

interface ExpiringChallengeCardProps {
  challenge: ExpiringChallenge;
  onStart: () => void;
}

export function ExpiringChallengeCard({ challenge, onStart }: ExpiringChallengeCardProps) {
  const [timeLeft, setTimeLeft] = useState('');
  const [hoursLeft, setHoursLeft] = useState(24);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const updateCountdown = () => {
      const remaining = challenge.expiresAt - Date.now();
      if (remaining <= 0) {
        setTimeLeft('EXPIRED');
        setHoursLeft(0);
        return;
      }

      const hours = Math.floor(remaining / (1000 * 60 * 60));
      const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
      setTimeLeft(`${hours}h ${minutes}m`);
      setHoursLeft(hours + minutes / 60);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 60000); // update every minute
    return () => clearInterval(interval);
  }, [challenge.expiresAt]);

  // Pulse in last 2 hours
  useEffect(() => {
    if (hoursLeft > 2) return;

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [hoursLeft <= 2]);

  if (challenge.completed) return null;

  // Color based on urgency
  const urgencyColor = hoursLeft > 8 ? '#34C759' :
                       hoursLeft > 4 ? '#FF9500' :
                       hoursLeft > 2 ? '#FF6B00' : '#FF3B30';

  const progressPct = Math.min((challenge.progress / challenge.target) * 100, 100);

  return (
    <Animated.View style={[
      s.card,
      { borderColor: `${urgencyColor}40`, transform: [{ scale: pulseAnim }] },
    ]}>
      {/* Urgency badge */}
      {hoursLeft <= 4 && (
        <View style={[s.urgencyBadge, { backgroundColor: urgencyColor }]}>
          <Text style={s.urgencyText}>
            {hoursLeft <= 1 ? 'EXPIRES NOW!' : 'EXPIRING SOON'}
          </Text>
        </View>
      )}

      <View style={s.header}>
        <Text style={s.icon}>{challenge.icon}</Text>
        <View style={s.headerText}>
          <Text style={s.title}>{challenge.title}</Text>
          <Text style={s.desc} numberOfLines={1}>{challenge.description}</Text>
        </View>
        <View style={s.timerWrap}>
          <Text style={[s.timer, { color: urgencyColor }]}>{timeLeft}</Text>
          <Text style={s.timerLabel}>left</Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={s.progressContainer}>
        <View style={s.progressBar}>
          <View style={[s.progressFill, { width: `${progressPct}%` as any, backgroundColor: urgencyColor }]} />
        </View>
        <Text style={s.progressText}>
          {challenge.progress}/{challenge.target}
        </Text>
      </View>

      {/* Bottom row */}
      <View style={s.bottomRow}>
        <View style={s.xpContainer}>
          <Text style={s.xpValue}>+{challenge.xpReward} XP</Text>
          {hoursLeft <= 4 && (
            <Text style={s.xpLoss}>lost if expired</Text>
          )}
        </View>

        <TouchableOpacity
          style={[s.actionBtn, { backgroundColor: urgencyColor }]}
          onPress={onStart}
          activeOpacity={0.8}
        >
          <Text style={s.actionText}>Go</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

// ─── Styles ─────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  urgencyBadge: {
    position: 'absolute',
    top: -8,
    right: SPACING.md,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    zIndex: 1,
  },
  urgencyText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  icon: {
    fontSize: 28,
    marginRight: SPACING.sm,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  desc: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  timerWrap: {
    alignItems: 'center',
  },
  timer: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '800',
  },
  timerLabel: {
    fontSize: 9,
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.subtle,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: COLORS.textSecondary,
    minWidth: 40,
    textAlign: 'right',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  xpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  xpValue: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '700',
    color: BRAND.gold,
  },
  xpLoss: {
    fontSize: 10,
    color: '#FF3B30',
    fontStyle: 'italic',
  },
  actionBtn: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: 8,
    borderRadius: RADIUS.button,
  },
  actionText: {
    color: '#FFF',
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '700',
  },
});
