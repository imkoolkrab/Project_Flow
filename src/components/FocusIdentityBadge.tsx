/**
 * FocusIdentityBadge — Identity UI components.
 *
 * Sub-components:
 * - IdentityHeaderBadge: under greeting in HomeScreen
 * - TitleUnlockCelebration: modal celebration on new tier
 * - IdentityProfileCard: full identity view for settings
 */
import React, { useEffect, useRef, useState } from 'react';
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
import {
  FocusIdentityService,
  FocusIdentity,
  TIER_CONFIG,
  IdentityTier,
} from '../services/focusIdentityService';

// ─── IdentityHeaderBadge ────────────────────────────────────────────────────

export function IdentityHeaderBadge() {
  const [identity, setIdentity] = useState<FocusIdentity | null>(null);

  useEffect(() => {
    FocusIdentityService.getIdentity().then(setIdentity).catch(() => {});
  }, []);

  if (!identity) return null;

  const config = TIER_CONFIG[identity.tier];

  return (
    <View style={[s.headerBadge, { backgroundColor: `${config.color}15` }]}>
      <Text style={s.headerEmoji}>{config.emoji}</Text>
      <Text style={[s.headerTitle, { color: config.color }]}>{identity.title}</Text>
    </View>
  );
}

// ─── TitleUnlockCelebration ─────────────────────────────────────────────────

interface TitleUnlockCelebrationProps {
  visible: boolean;
  tier: IdentityTier;
  title: string;
  onDismiss: () => void;
}

export function TitleUnlockCelebration({ visible, tier, title, onDismiss }: TitleUnlockCelebrationProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const config = TIER_CONFIG[tier];

  useEffect(() => {
    if (!visible) return;
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 6,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={s.celebOverlay}>
        <Animated.View style={[s.celebCard, { transform: [{ scale: scaleAnim }] }]}>
          <Text style={s.celebEmoji}>{config.emoji}</Text>
          <Text style={s.celebTitle}>New Title Unlocked!</Text>
          <Text style={[s.celebTier, { color: config.color }]}>{title}</Text>
          <Text style={s.celebDesc}>
            Your focus journey has evolved. Keep going!
          </Text>
          <TouchableOpacity
            style={[s.celebBtn, { backgroundColor: config.color }]}
            onPress={onDismiss}
            activeOpacity={0.8}
          >
            <Text style={s.celebBtnText}>Continue</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

// ─── IdentityProfileCard ────────────────────────────────────────────────────

export function IdentityProfileCard() {
  const [identity, setIdentity] = useState<FocusIdentity | null>(null);

  useEffect(() => {
    FocusIdentityService.getIdentity().then(setIdentity).catch(() => {});
  }, []);

  if (!identity) return null;

  const config = TIER_CONFIG[identity.tier];

  return (
    <View style={s.profileCard}>
      <View style={s.profileHeader}>
        <Text style={s.profileEmoji}>{config.emoji}</Text>
        <View>
          <Text style={[s.profileTitle, { color: config.color }]}>{identity.title}</Text>
          <Text style={s.profileSessions}>{identity.totalSessions} sessions completed</Text>
        </View>
      </View>

      <View style={s.profileDetails}>
        <View style={s.detailRow}>
          <Text style={s.detailLabel}>Mode Specialty</Text>
          <Text style={s.detailValue}>{identity.modeTitle}</Text>
        </View>
        <View style={s.detailRow}>
          <Text style={s.detailLabel}>Time Preference</Text>
          <Text style={s.detailValue}>{identity.timeTitle}</Text>
        </View>
      </View>
    </View>
  );
}

// ─── Styles ─────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  // Header badge
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
    marginTop: 4,
    gap: 4,
  },
  headerEmoji: {
    fontSize: 12,
  },
  headerTitle: {
    fontSize: 11,
    fontWeight: '700',
  },

  // Celebration
  celebOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  celebCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    width: '85%',
    maxWidth: 340,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 20 },
      android: { elevation: 12 },
    }),
  },
  celebEmoji: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  celebTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  celebTier: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '800',
    marginBottom: SPACING.sm,
  },
  celebDesc: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  celebBtn: {
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.button,
    width: '100%',
    alignItems: 'center',
  },
  celebBtnText: {
    color: '#FFF',
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
  },

  // Profile card
  profileCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  profileEmoji: {
    fontSize: 36,
  },
  profileTitle: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
  },
  profileSessions: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
  },
  profileDetails: {
    gap: SPACING.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
  },
  detailValue: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
});
