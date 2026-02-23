/**
 * StreakInsuranceCard — Loss-aversion driven streak protection UI.
 *
 * Sub-components:
 * - StreakInsuranceUpsell: card shown when streak > 3 and NOT insured
 * - StreakInsuranceBadge: shield overlay on streak pill when insured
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
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';
import {
  StreakInsuranceService,
  InsuranceTier,
  INSURANCE_TIERS,
  getLossFrameMessage,
} from '../services/streakInsuranceService';
import { RealWorldImpactService } from '../services/realWorldImpactService';

// ─── StreakInsuranceUpsell ───────────────────────────────────────────────────

interface StreakInsuranceUpsellProps {
  currentStreak: number;
  onPurchased: () => void;
}

export function StreakInsuranceUpsell({ currentStreak, onPurchased }: StreakInsuranceUpsellProps) {
  const [visible, setVisible] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [coins, setCoins] = useState(0);
  const [purchasing, setPurchasing] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    checkVisibility();
  }, [currentStreak]);

  useEffect(() => {
    if (!visible) return;

    // Pulse the shield icon
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    );
    pulse.start();

    // Subtle shake every 5 seconds
    const interval = setInterval(() => {
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 4, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -4, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 3, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    }, 5000);

    return () => {
      pulse.stop();
      clearInterval(interval);
    };
  }, [visible]);

  const checkVisibility = async () => {
    const should = await StreakInsuranceService.shouldShowPrompt(currentStreak);
    setVisible(should);
    if (should) {
      const c = await RealWorldImpactService.getCoins();
      setCoins(c);
    }
  };

  const handleDismiss = async () => {
    await StreakInsuranceService.dismissPrompt();
    setVisible(false);
  };

  const handlePurchase = async (tier: InsuranceTier) => {
    setPurchasing(true);
    const result = await StreakInsuranceService.purchaseInsurance(tier);
    setPurchasing(false);

    if (result.success) {
      setShowModal(false);
      setVisible(false);
      onPurchased();
    }
  };

  if (!visible) return null;

  const lossMessage = getLossFrameMessage(currentStreak);

  return (
    <>
      <Animated.View style={[s.upsellCard, { transform: [{ translateX: shakeAnim }] }]}>
        <View style={s.upsellHeader}>
          <Animated.View style={[s.shieldContainer, { transform: [{ scale: pulseAnim }] }]}>
            <Text style={s.shieldEmoji}>🛡️</Text>
          </Animated.View>
          <View style={s.upsellTextWrap}>
            <Text style={s.upsellTitle}>Streak Unprotected!</Text>
            <Text style={s.upsellStreak}>{currentStreak}-day streak at risk</Text>
          </View>
          <TouchableOpacity onPress={handleDismiss} style={s.dismissBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Text style={s.dismissText}>✕</Text>
          </TouchableOpacity>
        </View>

        <Text style={s.lossMessage}>{lossMessage}</Text>

        <TouchableOpacity
          style={s.insureButton}
          onPress={() => setShowModal(true)}
          activeOpacity={0.8}
        >
          <Text style={s.insureButtonText}>Protect My Streak</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Insurance Purchase Modal */}
      <Modal visible={showModal} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Choose Protection</Text>
            <Text style={s.modalSubtitle}>
              {coins} coins available
            </Text>

            {(Object.keys(INSURANCE_TIERS) as InsuranceTier[]).map((tier) => {
              const config = INSURANCE_TIERS[tier];
              const canAfford = coins >= config.cost;

              return (
                <TouchableOpacity
                  key={tier}
                  style={[
                    s.tierOption,
                    { borderColor: canAfford ? config.color : COLORS.border },
                    !canAfford && s.tierDisabled,
                  ]}
                  onPress={() => canAfford && handlePurchase(tier)}
                  disabled={!canAfford || purchasing}
                  activeOpacity={0.8}
                >
                  <Text style={s.tierEmoji}>{config.emoji}</Text>
                  <View style={s.tierInfo}>
                    <Text style={[s.tierLabel, { color: canAfford ? config.color : COLORS.textTertiary }]}>
                      {config.label}
                    </Text>
                    <Text style={s.tierDesc}>{config.description}</Text>
                  </View>
                  <View style={[s.tierCost, { backgroundColor: canAfford ? `${config.color}15` : COLORS.subtle }]}>
                    <Text style={[s.tierCostText, { color: canAfford ? config.color : COLORS.textTertiary }]}>
                      {config.cost}
                    </Text>
                    <Text style={s.tierCostLabel}>coins</Text>
                  </View>
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={s.modalCancel}
              onPress={() => setShowModal(false)}
            >
              <Text style={s.modalCancelText}>Not Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

// ─── StreakInsuranceBadge ────────────────────────────────────────────────────

interface StreakInsuranceBadgeProps {
  size?: number;
}

export function StreakInsuranceBadge({ size = 14 }: StreakInsuranceBadgeProps) {
  const [insured, setInsured] = useState(false);

  useEffect(() => {
    StreakInsuranceService.isInsured().then(setInsured).catch(() => {});
  }, []);

  if (!insured) return null;

  return (
    <View style={[s.badge, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[s.badgeText, { fontSize: size * 0.65 }]}>🛡</Text>
    </View>
  );
}

// ─── Styles ─────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  // Upsell card
  upsellCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: '#FF3B30',
    marginBottom: SPACING.md,
    ...Platform.select({
      ios: { shadowColor: '#FF3B30', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 8 },
      android: { elevation: 4 },
    }),
  },
  upsellHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  shieldContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF3E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  shieldEmoji: {
    fontSize: 22,
  },
  upsellTextWrap: {
    flex: 1,
  },
  upsellTitle: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
    color: '#FF3B30',
  },
  upsellStreak: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  dismissBtn: {
    padding: 4,
  },
  dismissText: {
    fontSize: 16,
    color: COLORS.textTertiary,
  },
  lossMessage: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  insureButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 12,
    borderRadius: RADIUS.button,
    alignItems: 'center',
  },
  insureButtonText: {
    color: '#FFF',
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    width: '100%',
    maxWidth: 360,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 20 },
      android: { elevation: 12 },
    }),
  },
  modalTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  modalSubtitle: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  tierOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    marginBottom: SPACING.sm,
  },
  tierDisabled: {
    opacity: 0.5,
  },
  tierEmoji: {
    fontSize: 28,
    marginRight: SPACING.sm,
  },
  tierInfo: {
    flex: 1,
  },
  tierLabel: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
  },
  tierDesc: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  tierCost: {
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  tierCostText: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
  },
  tierCostLabel: {
    fontSize: 9,
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
  },
  modalCancel: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textTertiary,
  },

  // Badge
  badge: {
    backgroundColor: '#34C75920',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: -4,
    right: -4,
  },
  badgeText: {
    textAlign: 'center',
  },
});
