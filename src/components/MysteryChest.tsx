/**
 * MysteryChest — Variable ratio reward UI.
 *
 * Sub-components:
 * - ChestEarnedOverlay: fullscreen celebration when chest is earned
 * - ChestOpenAnimation: tap-to-open reveal
 * - ChestInventoryRow: compact row for HomeScreen showing unopened count
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Modal,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';
import {
  MysteryChest as MysteryChestType,
  ChestReward,
  CHEST_CONFIG,
  CHEST_XP,
  MysteryChestService,
} from '../services/mysteryChestService';

// ─── ChestEarnedOverlay ─────────────────────────────────────────────────────

interface ChestEarnedOverlayProps {
  chest: MysteryChestType;
  visible: boolean;
  onOpen: (chestId: string) => void;
  onDismiss: () => void;
}

export function ChestEarnedOverlay({ chest, visible, onOpen, onDismiss }: ChestEarnedOverlayProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const config = CHEST_CONFIG[chest.tier];

  useEffect(() => {
    if (!visible) return;

    // Bounce in
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 60,
      friction: 6,
      useNativeDriver: true,
    }).start();

    // Fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // Pulsing glow
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Animated.View style={[s.overlay, { opacity: fadeAnim }]}>
        <Animated.View style={[s.earnedCard, { transform: [{ scale: scaleAnim }] }]}>
          {/* Glow ring */}
          <Animated.View
            style={[
              s.glowRing,
              {
                borderColor: config.color,
                opacity: glowAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.3, 0.8],
                }),
                transform: [{
                  scale: glowAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.15],
                  }),
                }],
              },
            ]}
          />

          <Text style={s.earnedEmoji}>{config.emoji}</Text>
          <Text style={s.earnedTitle}>{config.label} Earned!</Text>
          <Text style={s.earnedSubtitle}>
            Complete a session to earn rewards
          </Text>

          <TouchableOpacity
            style={[s.openButton, { backgroundColor: config.color }]}
            onPress={() => onOpen(chest.id)}
            activeOpacity={0.8}
          >
            <Text style={s.openButtonText}>Open Chest</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onDismiss} style={s.laterButton}>
            <Text style={s.laterButtonText}>Open Later</Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

// ─── ChestOpenAnimation ─────────────────────────────────────────────────────

interface ChestOpenAnimationProps {
  chest: MysteryChestType;
  visible: boolean;
  onComplete: (rewards: ChestReward[]) => void;
}

export function ChestOpenAnimation({ chest, visible, onComplete }: ChestOpenAnimationProps) {
  const [phase, setPhase] = useState<'closed' | 'opening' | 'revealed'>('closed');
  const [rewards, setRewards] = useState<ChestReward[]>([]);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const lidAnim = useRef(new Animated.Value(0)).current;
  const rewardAnims = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;

  const config = CHEST_CONFIG[chest.tier];
  const xp = CHEST_XP[chest.tier];

  const handleTapOpen = async () => {
    if (phase !== 'closed') return;
    setPhase('opening');

    // Shake animation
    Animated.sequence([
      ...Array(5).fill(null).map((_, i) =>
        Animated.timing(shakeAnim, {
          toValue: i % 2 === 0 ? 8 : -8,
          duration: 60,
          useNativeDriver: true,
        })
      ),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start(async () => {
      // Open the chest
      const result = await MysteryChestService.openChest(chest.id);
      if (result) {
        setRewards(result);
      }

      // Lid opening
      Animated.spring(lidAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }).start(() => {
        setPhase('revealed');

        // Stagger reward reveals
        rewardAnims.forEach((anim, i) => {
          Animated.spring(anim, {
            toValue: 1,
            tension: 60,
            friction: 8,
            delay: i * 200,
            useNativeDriver: true,
          }).start();
        });
      });
    });
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={s.overlay}>
        <View style={s.openContainer}>
          {phase !== 'revealed' ? (
            <TouchableOpacity onPress={handleTapOpen} activeOpacity={0.9}>
              <Animated.View
                style={[
                  s.chestBox,
                  { transform: [{ translateX: shakeAnim }] },
                ]}
              >
                <Text style={s.chestBigEmoji}>{config.emoji}</Text>
                <Text style={s.tapHint}>
                  {phase === 'closed' ? 'Tap to Open!' : 'Opening...'}
                </Text>
              </Animated.View>
            </TouchableOpacity>
          ) : (
            <View style={s.revealContainer}>
              <Text style={s.revealTitle}>
                {chest.tier === 'diamond' ? '🌟 Jackpot! 🌟' : `${config.emoji} Rewards`}
              </Text>

              {rewards.map((reward, i) => (
                <Animated.View
                  key={`${reward.type}_${i}`}
                  style={[
                    s.rewardRow,
                    {
                      opacity: rewardAnims[i] || new Animated.Value(1),
                      transform: [{
                        scale: rewardAnims[i]
                          ? rewardAnims[i].interpolate({
                              inputRange: [0, 1],
                              outputRange: [0.5, 1],
                            })
                          : 1,
                      }],
                    },
                  ]}
                >
                  <Text style={s.rewardIcon}>{reward.icon}</Text>
                  <View style={s.rewardInfo}>
                    <Text style={s.rewardName}>{reward.name}</Text>
                    <Text style={[s.rewardRarity, { color: RARITY_COLORS[reward.rarity] }]}>
                      {reward.rarity.toUpperCase()}
                    </Text>
                  </View>
                </Animated.View>
              ))}

              <View style={s.xpBonusRow}>
                <Text style={s.xpBonusText}>+{xp} XP Bonus</Text>
              </View>

              <TouchableOpacity
                style={[s.openButton, { backgroundColor: config.color, marginTop: SPACING.lg }]}
                onPress={() => onComplete(rewards)}
                activeOpacity={0.8}
              >
                <Text style={s.openButtonText}>Claim Rewards</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

// ─── ChestInventoryRow ──────────────────────────────────────────────────────

interface ChestInventoryRowProps {
  onOpenChest: (chest: MysteryChestType) => void;
}

export function ChestInventoryRow({ onOpenChest }: ChestInventoryRowProps) {
  const [chests, setChests] = useState<MysteryChestType[]>([]);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadChests();
  }, []);

  useEffect(() => {
    if (chests.length > 0) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    }
  }, [chests.length]);

  const loadChests = async () => {
    const unopened = await MysteryChestService.getUnopenedChests();
    setChests(unopened);
  };

  if (chests.length === 0) return null;

  return (
    <View style={s.inventoryContainer}>
      <View style={s.inventoryHeader}>
        <Text style={s.inventoryTitle}>Unopened Chests</Text>
        <Animated.View style={[s.countBadge, { transform: [{ scale: pulseAnim }] }]}>
          <Text style={s.countBadgeText}>{chests.length}</Text>
        </Animated.View>
      </View>

      <View style={s.inventoryRow}>
        {chests.slice(0, 5).map((chest) => {
          const config = CHEST_CONFIG[chest.tier];
          return (
            <TouchableOpacity
              key={chest.id}
              style={[s.inventoryChest, { borderColor: config.color }]}
              onPress={() => onOpenChest(chest)}
              activeOpacity={0.7}
            >
              <Text style={s.inventoryEmoji}>{config.emoji}</Text>
              <Text style={[s.inventoryLabel, { color: config.color }]}>
                {chest.tier}
              </Text>
            </TouchableOpacity>
          );
        })}
        {chests.length > 5 && (
          <View style={s.inventoryMore}>
            <Text style={s.inventoryMoreText}>+{chests.length - 5}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

// ─── Rarity Colors ──────────────────────────────────────────────────────────

const RARITY_COLORS: Record<string, string> = {
  common: COLORS.textTertiary,
  uncommon: '#34C759',
  rare: '#007AFF',
  epic: '#AF52DE',
  legendary: '#D4A017',
};

// ─── Styles ─────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  // Overlay
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Earned overlay
  earnedCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    width: '80%',
    maxWidth: 320,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 20 },
      android: { elevation: 12 },
    }),
  },
  glowRing: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: RADIUS.xl + 10,
    borderWidth: 3,
  },
  earnedEmoji: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  earnedTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  earnedSubtitle: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  openButton: {
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.button,
    alignItems: 'center',
    width: '100%',
  },
  openButtonText: {
    color: '#FFF',
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
  },
  laterButton: {
    marginTop: SPACING.md,
    padding: SPACING.sm,
  },
  laterButtonText: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textTertiary,
  },

  // Open animation
  openContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  chestBox: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  chestBigEmoji: {
    fontSize: 100,
    marginBottom: SPACING.md,
  },
  tapHint: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '600',
    color: '#FFF',
  },
  revealContainer: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    width: 300,
    alignItems: 'center',
  },
  revealTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
  },
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
    width: '100%',
  },
  rewardIcon: {
    fontSize: 28,
    marginRight: SPACING.sm,
  },
  rewardInfo: {
    flex: 1,
  },
  rewardName: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  rewardRarity: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '700',
    letterSpacing: 1,
  },
  xpBonusRow: {
    marginTop: SPACING.sm,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    backgroundColor: `${BRAND.gold}20`,
    borderRadius: RADIUS.full,
  },
  xpBonusText: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '700',
    color: BRAND.gold,
  },

  // Inventory row
  inventoryContainer: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.sm,
  },
  inventoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  inventoryTitle: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  countBadge: {
    backgroundColor: BRAND.pink,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  inventoryRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  inventoryChest: {
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.sm,
    borderWidth: 2,
    width: 60,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  inventoryEmoji: {
    fontSize: 28,
  },
  inventoryLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  inventoryMore: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.lg,
  },
  inventoryMoreText: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: COLORS.textTertiary,
  },
});
