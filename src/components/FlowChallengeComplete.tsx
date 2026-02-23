/**
 * FlowChallengeComplete — Celebration modal shown on day 21 completion.
 * Crown animation, stats summary, and premium trial unlock.
 */
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Modal,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from '../constants/theme';

interface FlowChallengeCompleteProps {
  visible: boolean;
  completedCount: number;
  totalXP: number;
  longestStreak: number;
  onContinue: () => void;
}

export function FlowChallengeComplete({
  visible,
  completedCount,
  totalXP,
  longestStreak,
  onContinue,
}: FlowChallengeCompleteProps) {
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const starsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.parallel([
          Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            tension: 60,
            friction: 6,
          }),
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(starsAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.3);
      fadeAnim.setValue(0);
      starsAnim.setValue(0);
    }
  }, [visible, scaleAnim, fadeAnim, starsAnim]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none" statusBarTranslucent>
      <Animated.View style={[s.overlay, { opacity: fadeAnim }]}>
        <View style={s.card}>
          {/* Celebration Stars */}
          <Animated.View style={[s.starsRow, { opacity: starsAnim }]}>
            {['✨', '🌟', '⭐', '💫', '✨', '🌟'].map((star, i) => (
              <Text key={i} style={[s.star, { left: `${10 + i * 15}%` }]}>
                {star}
              </Text>
            ))}
          </Animated.View>

          {/* Crown Badge */}
          <Animated.View style={[s.crownBadge, { transform: [{ scale: scaleAnim }] }]}>
            <Text style={s.crownEmoji}>👑</Text>
          </Animated.View>

          <Text style={s.title}>Flow Master!</Text>
          <Text style={s.subtitle}>
            You completed the 21-Day Flow Challenge!
          </Text>

          {/* Stats */}
          <View style={s.statsRow}>
            <View style={s.stat}>
              <Text style={s.statValue}>{completedCount}/21</Text>
              <Text style={s.statLabel}>Missions</Text>
            </View>
            <View style={s.statDivider} />
            <View style={s.stat}>
              <Text style={s.statValue}>{totalXP.toLocaleString()}</Text>
              <Text style={s.statLabel}>XP Earned</Text>
            </View>
            <View style={s.statDivider} />
            <View style={s.stat}>
              <Text style={s.statValue}>{longestStreak}</Text>
              <Text style={s.statLabel}>Best Streak</Text>
            </View>
          </View>

          {/* Reward */}
          <View style={s.rewardCard}>
            <Text style={s.rewardIcon}>🎁</Text>
            <View style={s.rewardInfo}>
              <Text style={s.rewardTitle}>Rewards Unlocked</Text>
              <Text style={s.rewardDesc}>
                Flow Master badge + 7-day Premium trial
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={s.continueButton}
            onPress={onContinue}
            activeOpacity={0.8}
          >
            <Text style={s.continueText}>Claim Rewards</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    maxWidth: 380,
    width: '100%',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 24,
      },
      android: { elevation: 16 },
    }),
  },
  starsRow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 50,
  },
  star: {
    position: 'absolute',
    fontSize: 20,
    top: 10,
  },
  crownBadge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    ...Platform.select({
      ios: {
        shadowColor: '#F59E0B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
      },
      android: { elevation: 8 },
    }),
  },
  crownEmoji: {
    fontSize: 48,
  },
  title: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  statsRow: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.tint,
  },
  statLabel: {
    fontSize: FONT_SIZES.caption2,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.divider,
    marginVertical: SPACING.xs,
  },
  rewardCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    alignSelf: 'stretch',
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  rewardIcon: {
    fontSize: 28,
  },
  rewardInfo: {
    flex: 1,
  },
  rewardTitle: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '700',
    color: '#92400E',
  },
  rewardDesc: {
    fontSize: FONT_SIZES.caption1,
    color: '#A16207',
    marginTop: 2,
  },
  continueButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.button,
    width: '100%',
    alignItems: 'center',
  },
  continueText: {
    color: '#FFF',
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
  },
});
