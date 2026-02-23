/**
 * ResurrectionScreen — Welcome-back experience with bonus reveal.
 */
import React, { useRef, useEffect } from 'react';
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
import { ResurrectionBonus, ResurrectionService } from '../services/resurrectionService';

interface ResurrectionScreenProps {
  visible: boolean;
  bonus: ResurrectionBonus;
  daysAway: number;
  onClaim: () => void;
}

export function ResurrectionScreenModal({ visible, bonus, daysAway, onClaim }: ResurrectionScreenProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, [visible]);

  const handleClaim = async () => {
    await ResurrectionService.claimResurrection();
    onClaim();
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Animated.View style={[s.overlay, { opacity: fadeAnim }]}>
        <Animated.View style={[s.card, { transform: [{ scale: scaleAnim }] }]}>
          <Text style={s.emoji}>{bonus.emoji}</Text>
          <Text style={s.title}>Welcome Back!</Text>
          <Text style={s.subtitle}>
            {daysAway} days away — {bonus.message}
          </Text>

          <View style={s.bonusList}>
            <View style={s.bonusRow}>
              <Text style={s.bonusIcon}>⭐</Text>
              <Text style={s.bonusText}>+{bonus.xpBonus} XP Bonus</Text>
            </View>
            {bonus.freeChest && (
              <View style={s.bonusRow}>
                <Text style={s.bonusIcon}>📦</Text>
                <Text style={s.bonusText}>Free Mystery Chest</Text>
              </View>
            )}
            {bonus.streakRecovery > 0 && (
              <View style={s.bonusRow}>
                <Text style={s.bonusIcon}>🔥</Text>
                <Text style={s.bonusText}>{bonus.streakRecovery}% Streak Recovery</Text>
              </View>
            )}
            {bonus.streakFreeze && (
              <View style={s.bonusRow}>
                <Text style={s.bonusIcon}>🛡️</Text>
                <Text style={s.bonusText}>Free Streak Freeze</Text>
              </View>
            )}
          </View>

          <TouchableOpacity style={s.claimBtn} onPress={handleClaim} activeOpacity={0.8}>
            <Text style={s.claimText}>Reclaim My Focus</Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    width: '90%',
    maxWidth: 360,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 20 },
      android: { elevation: 16 },
    }),
  },
  emoji: { fontSize: 64, marginBottom: SPACING.md },
  title: { fontSize: FONT_SIZES.title2, fontWeight: '800', color: COLORS.textPrimary, marginBottom: SPACING.xs },
  subtitle: { fontSize: FONT_SIZES.body, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: SPACING.lg },
  bonusList: { width: '100%', gap: SPACING.sm, marginBottom: SPACING.lg },
  bonusRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, backgroundColor: COLORS.subtle, padding: SPACING.sm, borderRadius: RADIUS.md },
  bonusIcon: { fontSize: 20 },
  bonusText: { fontSize: FONT_SIZES.body, fontWeight: '600', color: COLORS.textPrimary },
  claimBtn: { backgroundColor: BRAND.blue, paddingVertical: 16, borderRadius: RADIUS.button, width: '100%', alignItems: 'center' },
  claimText: { color: '#FFF', fontSize: FONT_SIZES.headline, fontWeight: '700' },
});
