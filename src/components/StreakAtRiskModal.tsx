/**
 * StreakAtRiskModal — Full-screen modal shown when the user's streak is at risk.
 *
 * FREE tier: Shows premium upsell with "Save with Premium" CTA.
 * PREMIUM/PREMIUM_PLUS: Auto-freezes and shows confirmation.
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
  Alert,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from '../constants/theme';
import { SubscriptionTier } from '../services/featureGating';
import { StreakProtectionService } from '../services/streakProtectionService';
import { StreakInsuranceService, INSURANCE_TIERS } from '../services/streakInsuranceService';
import { RealWorldImpactService } from '../services/realWorldImpactService';

interface StreakAtRiskModalProps {
  visible: boolean;
  currentStreak: number;
  freezesAvailable: number;
  userTier: SubscriptionTier;
  onDismiss: () => void;
  onUpgrade: () => void;
}

export function StreakAtRiskModal({
  visible,
  currentStreak,
  freezesAvailable,
  userTier,
  onDismiss,
  onUpgrade,
}: StreakAtRiskModalProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [freezeUsed, setFreezeUsed] = useState(false);
  const [freezeRemaining, setFreezeRemaining] = useState(freezesAvailable);
  const [userCoins, setUserCoins] = useState(0);

  useEffect(() => {
    RealWorldImpactService.getCoins().then(setUserCoins).catch(() => {});
  }, []);

  const isPremium = userTier !== SubscriptionTier.FREE;

  useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();

      // Pulsing fire animation
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      );
      pulse.start();

      return () => pulse.stop();
    } else {
      fadeAnim.setValue(0);
      setFreezeUsed(false);
    }
  }, [visible, fadeAnim, pulseAnim]);

  const handleAutoFreeze = async () => {
    const result = await StreakProtectionService.attemptAutoFreeze();
    if (result.success) {
      setFreezeUsed(true);
      setFreezeRemaining(result.freezesRemaining);
    } else {
      Alert.alert('No Freezes Available', 'You have no streak freezes remaining this month.');
    }
  };

  const handleLetItBreak = () => {
    Alert.alert(
      'Let Streak Break?',
      `Your ${currentStreak}-day streak will be lost. This cannot be undone.`,
      [
        { text: 'Keep Streak', style: 'cancel' },
        { text: 'Let It Break', style: 'destructive', onPress: onDismiss },
      ]
    );
  };

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none" statusBarTranslucent>
      <Animated.View style={[s.overlay, { opacity: fadeAnim }]}>
        <View style={s.card}>
          {/* Fire Icon */}
          <Animated.View style={[s.fireContainer, { transform: [{ scale: pulseAnim }] }]}>
            <Text style={s.fireEmoji}>🔥</Text>
          </Animated.View>

          {freezeUsed ? (
            // Freeze Success State
            <>
              <Text style={s.successTitle}>Streak Saved!</Text>
              <Text style={s.streakCount}>{currentStreak} days</Text>
              <Text style={s.successMessage}>
                Your streak freeze was used. You have {freezeRemaining} freeze{freezeRemaining !== 1 ? 's' : ''} remaining this month.
              </Text>
              <TouchableOpacity style={s.primaryButton} onPress={onDismiss} activeOpacity={0.8}>
                <Text style={s.primaryButtonText}>Continue</Text>
              </TouchableOpacity>
            </>
          ) : isPremium ? (
            // Premium Path — Auto-freeze option
            <>
              <Text style={s.title}>Your streak is at risk!</Text>
              <Text style={s.streakCount}>{currentStreak} days</Text>
              <Text style={s.message}>
                Use 1 of your {freezesAvailable} streak freeze{freezesAvailable !== 1 ? 's' : ''} to save your progress?
              </Text>
              <TouchableOpacity style={s.primaryButton} onPress={handleAutoFreeze} activeOpacity={0.8}>
                <Text style={s.primaryButtonText}>Use Streak Freeze</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.secondaryButton} onPress={handleLetItBreak} activeOpacity={0.7}>
                <Text style={s.secondaryButtonText}>Let it break</Text>
              </TouchableOpacity>
            </>
          ) : (
            // Free Tier Path — Upsell
            <>
              <Text style={s.title}>Your streak is at risk!</Text>
              <Text style={s.streakCount}>{currentStreak} days</Text>
              <Text style={s.message}>
                Premium members get streak freezes to protect their hard-earned progress.
              </Text>

              <View style={s.benefitsList}>
                {[
                  'Up to 3 streak freezes per month',
                  'Never lose your progress',
                  'Advanced analytics & insights',
                  'All premium sounds & themes',
                ].map((benefit) => (
                  <View key={benefit} style={s.benefitRow}>
                    <Text style={s.benefitCheck}>✓</Text>
                    <Text style={s.benefitText}>{benefit}</Text>
                  </View>
                ))}
              </View>

              {userCoins >= INSURANCE_TIERS.basic.cost && (
                <TouchableOpacity
                  style={s.insuranceButton}
                  onPress={async () => {
                    const result = await StreakInsuranceService.purchaseInsurance('basic');
                    if (result.success) {
                      setFreezeUsed(true);
                    }
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={s.insuranceButtonText}>
                    🛡️ Insure for {INSURANCE_TIERS.basic.cost} coins
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity style={s.upgradeButton} onPress={onUpgrade} activeOpacity={0.8}>
                <Text style={s.upgradeButtonText}>Save My Streak</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.secondaryButton} onPress={handleLetItBreak} activeOpacity={0.7}>
                <Text style={s.secondaryButtonText}>Let it break</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </Animated.View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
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
  fireContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF3E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  fireEmoji: {
    fontSize: 40,
  },
  title: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: COLORS.warning,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  successTitle: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: COLORS.success,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  streakCount: {
    fontSize: FONT_SIZES.largeTitle,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  message: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.lg,
  },
  successMessage: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.lg,
  },
  benefitsList: {
    alignSelf: 'stretch',
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  benefitCheck: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.success,
  },
  benefitText: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textPrimary,
  },
  primaryButton: {
    backgroundColor: COLORS.tint,
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.button,
    width: '100%',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  primaryButtonText: {
    color: '#FFF',
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
  },
  upgradeButton: {
    backgroundColor: COLORS.warning,
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.button,
    width: '100%',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  upgradeButtonText: {
    color: '#FFF',
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
  },
  secondaryButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  secondaryButtonText: {
    color: COLORS.textTertiary,
    fontSize: FONT_SIZES.footnote,
  },
  insuranceButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.button,
    width: '100%' as const,
    alignItems: 'center' as const,
    marginBottom: SPACING.sm,
  },
  insuranceButtonText: {
    color: '#FFF',
    fontSize: FONT_SIZES.headline,
    fontWeight: '700' as const,
  },
});
