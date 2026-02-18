/**
 * Focus Streaks - Viral Sharing & Gamification
 *
 * Features:
 * - Beautiful streak visualization with fire animations
 * - Shareable streak cards for social media
 * - Streak milestones with special rewards
 * - Streak recovery/freeze mechanics
 * - Community streak challenges
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Modal,
  Platform,
  Easing,
  Share,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS, FONT_SIZES, BRAND } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Streak Milestones
interface StreakMilestone {
  days: number;
  title: string;
  badge: string;
  color: string;
  reward: string;
  shareMessage: string;
}

const STREAK_MILESTONES: StreakMilestone[] = [
  {
    days: 3,
    title: 'Fire Starter',
    badge: '🔥',
    color: '#FF6B35',
    reward: 'New theme unlocked',
    shareMessage: "I just started my focus streak! 3 days in 🔥",
  },
  {
    days: 7,
    title: 'Week Warrior',
    badge: '⚔️',
    color: '#FF4757',
    reward: 'Exclusive sound pack',
    shareMessage: "1 week focus streak complete! ⚔️ Who's joining me?",
  },
  {
    days: 14,
    title: 'Fortnight Focus',
    badge: '🏆',
    color: '#FFD700',
    reward: 'Premium scene unlocked',
    shareMessage: "2 weeks of pure focus! 🏆 My brain is leveling up!",
  },
  {
    days: 30,
    title: 'Monthly Master',
    badge: '👑',
    color: '#A55EEA',
    reward: 'Crown badge',
    shareMessage: "30 DAYS! 👑 I am become focus, destroyer of distractions!",
  },
  {
    days: 60,
    title: 'Legendary',
    badge: '🌟',
    color: '#00D9FF',
    reward: 'Legendary status',
    shareMessage: "60 day streak! 🌟 This is what peak productivity looks like!",
  },
  {
    days: 100,
    title: 'Centurion',
    badge: '💎',
    color: '#FF00FF',
    reward: 'Diamond badge + Feature unlock',
    shareMessage: "100 DAYS OF FOCUS! 💎 Nothing can stop me now!",
  },
  {
    days: 365,
    title: 'Transcendent',
    badge: '🌈',
    color: '#00FF88',
    reward: 'Lifetime achievement',
    shareMessage: "ONE YEAR STREAK! 🌈 I have achieved focus enlightenment!",
  },
];

// Streak Recovery Item
interface StreakFreeze {
  id: string;
  name: string;
  description: string;
  icon: string;
  cost: number;
  duration: number; // hours
}

const STREAK_FREEZES: StreakFreeze[] = [
  {
    id: 'ice_cube',
    name: 'Ice Cube',
    description: 'Protect your streak for 24 hours',
    icon: '🧊',
    cost: 100,
    duration: 24,
  },
  {
    id: 'deep_freeze',
    name: 'Deep Freeze',
    description: 'Protect your streak for 3 days',
    icon: '❄️',
    cost: 250,
    duration: 72,
  },
  {
    id: 'cryo_chamber',
    name: 'Cryo Chamber',
    description: 'Protect your streak for a week',
    icon: '🥶',
    cost: 500,
    duration: 168,
  },
];

// ============================================
// ANIMATED FLAME COMPONENT
// ============================================

interface AnimatedFlameProps {
  intensity: number; // 0-1, based on streak length
  size?: number;
}

function AnimatedFlame({ intensity, size = 60 }: AnimatedFlameProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const flickerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Breathing animation
    const breathe = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1 + intensity * 0.2,
          duration: 600 + Math.random() * 400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 600 + Math.random() * 400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    // Flicker animation
    const flicker = Animated.loop(
      Animated.sequence([
        Animated.timing(flickerAnim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(flickerAnim, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ])
    );

    breathe.start();
    if (intensity > 0.5) flicker.start();

    return () => {
      breathe.stop();
      flicker.stop();
    };
  }, [intensity]);

  const getFlameColor = () => {
    if (intensity < 0.3) return ['#FF6B35', '#FF8C42', '#FFD93D'];
    if (intensity < 0.6) return ['#FF4757', '#FF6B6B', '#FFA502'];
    if (intensity < 0.8) return ['#A55EEA', '#FF6B6B', '#FFD700'];
    return ['#00D9FF', '#A55EEA', '#FF00FF'];
  };

  const flickerOpacity = flickerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.8],
  });

  return (
    <Animated.View
      style={[
        styles.flameContainer,
        {
          transform: [{ scale: scaleAnim }],
          opacity: flickerOpacity,
        },
      ]}
    >
      <LinearGradient
        colors={getFlameColor()}
        style={[styles.flame, { width: size, height: size * 1.4 }]}
        start={{ x: 0.5, y: 1 }}
        end={{ x: 0.5, y: 0 }}
      >
        <View style={[styles.flameInner, { backgroundColor: getFlameColor()[2] }]} />
      </LinearGradient>
    </Animated.View>
  );
}

// ============================================
// STREAK DISPLAY COMPONENT
// ============================================

interface StreakDisplayProps {
  currentStreak: number;
  longestStreak: number;
  todayCompleted: boolean;
  onShare?: () => void;
}

export function StreakDisplay({
  currentStreak,
  longestStreak,
  todayCompleted,
  onShare,
}: StreakDisplayProps) {
  const currentMilestone = STREAK_MILESTONES.filter(m => currentStreak >= m.days).pop();
  const nextMilestone = STREAK_MILESTONES.find(m => m.days > currentStreak);
  const progress = nextMilestone
    ? (currentStreak - (currentMilestone?.days || 0)) /
      (nextMilestone.days - (currentMilestone?.days || 0))
    : 1;

  const intensity = Math.min(currentStreak / 30, 1);

  return (
    <View style={styles.streakDisplay}>
      <LinearGradient
        colors={['#1a1a2e', '#16213e', '#0f3460']}
        style={styles.streakGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Flame Animation */}
        <View style={styles.flameSection}>
          <AnimatedFlame intensity={intensity} size={80} />
        </View>

        {/* Streak Count */}
        <View style={styles.streakCount}>
          <Text style={styles.streakNumber}>{currentStreak}</Text>
          <Text style={styles.streakLabel}>Day Streak</Text>
        </View>

        {/* Current Milestone Badge */}
        {currentMilestone && (
          <View style={[styles.milestoneBadge, { backgroundColor: currentMilestone.color }]}>
            <Text style={styles.milestoneBadgeEmoji}>{currentMilestone.badge}</Text>
            <Text style={styles.milestoneBadgeTitle}>{currentMilestone.title}</Text>
          </View>
        )}

        {/* Progress to Next Milestone */}
        {nextMilestone && (
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Next: {nextMilestone.title}</Text>
              <Text style={styles.progressDays}>
                {nextMilestone.days - currentStreak} days
              </Text>
            </View>
            <View style={styles.progressBar}>
              <LinearGradient
                colors={[nextMilestone.color, BRAND.pink]}
                style={[styles.progressFill, { width: `${progress * 100}%` }]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              />
            </View>
          </View>
        )}

        {/* Today Status */}
        <View style={styles.todayStatus}>
          <View
            style={[
              styles.statusIndicator,
              { backgroundColor: todayCompleted ? '#34C759' : COLORS.warning },
            ]}
          />
          <Text style={styles.statusText}>
            {todayCompleted ? "Today's focus completed!" : 'Complete a session to extend streak'}
          </Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{longestStreak}</Text>
            <Text style={styles.statLabel}>Best Streak</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{currentStreak * 25}</Text>
            <Text style={styles.statLabel}>Total Minutes</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{Math.floor(currentStreak / 7)}</Text>
            <Text style={styles.statLabel}>Weeks</Text>
          </View>
        </View>

        {/* Share Button */}
        <TouchableOpacity style={styles.shareButton} onPress={onShare}>
          <LinearGradient
            colors={[BRAND.blue, BRAND.pink]}
            style={styles.shareGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Ionicons name="share-social" size={20} color="#fff" />
            <Text style={styles.shareText}>Share My Streak</Text>
          </LinearGradient>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
}

// ============================================
// SHAREABLE STREAK CARD
// ============================================

interface ShareableStreakCardProps {
  streak: number;
  username?: string;
  milestone?: StreakMilestone;
}

export function ShareableStreakCard({
  streak,
  username = 'Focus Master',
  milestone,
}: ShareableStreakCardProps) {
  const currentMilestone = milestone || STREAK_MILESTONES.filter(m => streak >= m.days).pop();
  const intensity = Math.min(streak / 30, 1);

  return (
    <View style={styles.shareCard}>
      <LinearGradient
        colors={['#1a1a2e', '#16213e', currentMilestone?.color || '#0f3460']}
        style={styles.shareCardGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Header */}
        <View style={styles.shareCardHeader}>
          <Text style={styles.shareCardApp}>FLOW</Text>
          <Text style={styles.shareCardUsername}>@{username}</Text>
        </View>

        {/* Main Content */}
        <View style={styles.shareCardMain}>
          <AnimatedFlame intensity={intensity} size={100} />
          <Text style={styles.shareCardStreak}>{streak}</Text>
          <Text style={styles.shareCardDays}>Day Streak</Text>

          {currentMilestone && (
            <View style={[styles.shareCardBadge, { backgroundColor: currentMilestone.color }]}>
              <Text style={styles.shareCardBadgeEmoji}>{currentMilestone.badge}</Text>
              <Text style={styles.shareCardBadgeTitle}>{currentMilestone.title}</Text>
            </View>
          )}
        </View>

        {/* Footer */}
        <View style={styles.shareCardFooter}>
          <Text style={styles.shareCardQuote}>
            "Focus is the new superpower"
          </Text>
          <Text style={styles.shareCardCTA}>Join me on Flow App</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

// ============================================
// MILESTONE CELEBRATION MODAL
// ============================================

interface MilestoneCelebrationProps {
  visible: boolean;
  milestone: StreakMilestone;
  streak: number;
  onClose: () => void;
  onShare: () => void;
}

export function MilestoneCelebration({
  visible,
  milestone,
  streak,
  onClose,
  onShare,
}: MilestoneCelebrationProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 10000,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ),
      ]).start();
    } else {
      scaleAnim.setValue(0);
    }
  }, [visible]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.celebrationOverlay}>
        <BlurView intensity={90} style={styles.celebrationBlur}>
          <Animated.View
            style={[
              styles.celebrationContent,
              { transform: [{ scale: scaleAnim }] },
            ]}
          >
            {/* Rotating Background */}
            <Animated.View
              style={[
                styles.celebrationBg,
                { transform: [{ rotate: spin }], borderColor: milestone.color },
              ]}
            />

            {/* Badge */}
            <View style={[styles.celebrationBadge, { backgroundColor: milestone.color }]}>
              <Text style={styles.celebrationEmoji}>{milestone.badge}</Text>
            </View>

            {/* Title */}
            <Text style={styles.celebrationTitle}>Achievement Unlocked!</Text>
            <Text style={[styles.celebrationMilestone, { color: milestone.color }]}>
              {milestone.title}
            </Text>

            {/* Streak Info */}
            <Text style={styles.celebrationStreak}>
              {streak} Day Streak!
            </Text>

            {/* Reward */}
            <View style={styles.rewardBox}>
              <Ionicons name="gift" size={20} color={milestone.color} />
              <Text style={styles.rewardText}>{milestone.reward}</Text>
            </View>

            {/* Actions */}
            <View style={styles.celebrationActions}>
              <TouchableOpacity
                style={[styles.celebrationButton, { backgroundColor: milestone.color }]}
                onPress={onShare}
              >
                <Ionicons name="share-social" size={20} color="#fff" />
                <Text style={styles.celebrationButtonText}>Share</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.celebrationButtonSecondary}
                onPress={onClose}
              >
                <Text style={styles.celebrationButtonTextSecondary}>Continue</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </BlurView>
      </View>
    </Modal>
  );
}

// ============================================
// STREAK FREEZE SHOP
// ============================================

interface StreakFreezeShopProps {
  visible: boolean;
  onClose: () => void;
  coins: number;
  activeFreezes: number;
  onPurchase: (freeze: StreakFreeze) => void;
}

export function StreakFreezeShop({
  visible,
  onClose,
  coins,
  activeFreezes,
  onPurchase,
}: StreakFreezeShopProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.shopOverlay}>
        <BlurView intensity={90} style={styles.shopBlur}>
          <View style={styles.shopContent}>
            <View style={styles.shopHeader}>
              <Text style={styles.shopTitle}>Streak Protection</Text>
              <TouchableOpacity onPress={onClose} style={styles.shopClose}>
                <Ionicons name="close" size={24} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Coins Balance */}
            <View style={styles.coinsBalance}>
              <Text style={styles.coinsIcon}>💰</Text>
              <Text style={styles.coinsAmount}>{coins}</Text>
              <Text style={styles.coinsLabel}>Focus Coins</Text>
            </View>

            {/* Active Freezes */}
            {activeFreezes > 0 && (
              <View style={styles.activeFreezes}>
                <Text style={styles.activeFreezesText}>
                  ❄️ {activeFreezes} freeze{activeFreezes > 1 ? 's' : ''} active
                </Text>
              </View>
            )}

            {/* Freeze Items */}
            <ScrollView showsVerticalScrollIndicator={false}>
              {STREAK_FREEZES.map((freeze) => (
                <TouchableOpacity
                  key={freeze.id}
                  style={[
                    styles.freezeItem,
                    coins < freeze.cost && styles.freezeItemDisabled,
                  ]}
                  onPress={() => onPurchase(freeze)}
                  disabled={coins < freeze.cost}
                >
                  <View style={styles.freezeIcon}>
                    <Text style={styles.freezeEmoji}>{freeze.icon}</Text>
                  </View>
                  <View style={styles.freezeInfo}>
                    <Text style={styles.freezeName}>{freeze.name}</Text>
                    <Text style={styles.freezeDescription}>{freeze.description}</Text>
                  </View>
                  <View style={styles.freezeCost}>
                    <Text style={styles.freezeCostAmount}>{freeze.cost}</Text>
                    <Text style={styles.freezeCostLabel}>coins</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Info */}
            <View style={styles.shopInfo}>
              <Ionicons name="information-circle" size={16} color={COLORS.textTertiary} />
              <Text style={styles.shopInfoText}>
                Earn Focus Coins by completing sessions
              </Text>
            </View>
          </View>
        </BlurView>
      </View>
    </Modal>
  );
}

// ============================================
// COMPACT STREAK WIDGET
// ============================================

interface StreakWidgetProps {
  streak: number;
  todayCompleted: boolean;
  onPress?: () => void;
}

export function StreakWidget({ streak, todayCompleted, onPress }: StreakWidgetProps) {
  const intensity = Math.min(streak / 30, 1);
  const milestone = STREAK_MILESTONES.filter(m => streak >= m.days).pop();

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <LinearGradient
        colors={['#1a1a2e', '#16213e', milestone?.color || '#0f3460']}
        style={styles.widget}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.widgetContent}>
          <AnimatedFlame intensity={intensity} size={40} />
          <View style={styles.widgetInfo}>
            <Text style={styles.widgetStreak}>{streak} Day Streak</Text>
            <View style={styles.widgetStatus}>
              <View
                style={[
                  styles.widgetIndicator,
                  { backgroundColor: todayCompleted ? '#34C759' : COLORS.warning },
                ]}
              />
              <Text style={styles.widgetStatusText}>
                {todayCompleted ? 'Secured!' : 'Keep it going!'}
              </Text>
            </View>
          </View>
          {milestone && (
            <View style={[styles.widgetBadge, { backgroundColor: milestone.color }]}>
              <Text style={styles.widgetBadgeEmoji}>{milestone.badge}</Text>
            </View>
          )}
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ============================================
// SHARE FUNCTIONALITY
// ============================================

export async function shareStreak(streak: number, milestone?: StreakMilestone) {
  const currentMilestone = milestone || STREAK_MILESTONES.filter(m => streak >= m.days).pop();
  const message = currentMilestone?.shareMessage ||
    `I'm on a ${streak} day focus streak! 🔥 Join me on Flow App!`;

  try {
    await Share.share({
      message: message,
      title: 'My Focus Streak',
    });
  } catch (error) {
    console.error('Error sharing:', error);
  }
}

// ============================================
// EXPORTS
// ============================================

export { STREAK_MILESTONES, STREAK_FREEZES };
export type { StreakMilestone, StreakFreeze };

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  // Streak Display
  streakDisplay: {
    borderRadius: RADIUS.xxl,
    overflow: 'hidden',
    ...SHADOWS.lg,
  },
  streakGradient: {
    padding: SPACING.lg,
    alignItems: 'center',
  },
  flameSection: {
    marginBottom: SPACING.md,
  },
  flameContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  flame: {
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 10,
  },
  flameInner: {
    width: '50%',
    height: '40%',
    borderRadius: 50,
    opacity: 0.7,
  },
  streakCount: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  streakNumber: {
    fontSize: 64,
    fontWeight: '800',
    color: '#fff',
  },
  streakLabel: {
    fontSize: FONT_SIZES.subheadline,
    color: 'rgba(255,255,255,0.7)',
    marginTop: SPACING.xxs,
  },
  milestoneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.lg,
  },
  milestoneBadgeEmoji: {
    fontSize: 20,
    marginRight: SPACING.sm,
  },
  milestoneBadgeTitle: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
  },
  progressSection: {
    width: '100%',
    marginBottom: SPACING.lg,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  progressLabel: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.7)',
  },
  progressDays: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.5)',
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  todayStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: SPACING.sm,
  },
  statusText: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.8)',
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    marginBottom: SPACING.lg,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: '#fff',
  },
  statLabel: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.5)',
    marginTop: SPACING.xxs,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  shareButton: {
    width: '100%',
  },
  shareGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  shareText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
    marginLeft: SPACING.sm,
  },

  // Share Card
  shareCard: {
    width: SCREEN_WIDTH - SPACING.lg * 2,
    aspectRatio: 1,
    borderRadius: RADIUS.xxl,
    overflow: 'hidden',
    ...SHADOWS.xl,
  },
  shareCardGradient: {
    flex: 1,
    padding: SPACING.lg,
    justifyContent: 'space-between',
  },
  shareCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  shareCardApp: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 2,
  },
  shareCardUsername: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.6)',
  },
  shareCardMain: {
    alignItems: 'center',
  },
  shareCardStreak: {
    fontSize: 80,
    fontWeight: '800',
    color: '#fff',
    marginTop: SPACING.md,
  },
  shareCardDays: {
    fontSize: FONT_SIZES.title2,
    color: 'rgba(255,255,255,0.8)',
  },
  shareCardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.full,
    marginTop: SPACING.lg,
  },
  shareCardBadgeEmoji: {
    fontSize: 24,
    marginRight: SPACING.sm,
  },
  shareCardBadgeTitle: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
    color: '#fff',
  },
  shareCardFooter: {
    alignItems: 'center',
  },
  shareCardQuote: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.6)',
    fontStyle: 'italic',
    marginBottom: SPACING.sm,
  },
  shareCardCTA: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
  },

  // Celebration Modal
  celebrationOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  celebrationBlur: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  celebrationContent: {
    width: SCREEN_WIDTH - SPACING.lg * 2,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.xl,
    alignItems: 'center',
    ...SHADOWS.xl,
  },
  celebrationBg: {
    position: 'absolute',
    top: -50,
    width: 400,
    height: 400,
    borderRadius: 200,
    borderWidth: 2,
    opacity: 0.2,
  },
  celebrationBadge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  celebrationEmoji: {
    fontSize: 48,
  },
  celebrationTitle: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: SPACING.xs,
  },
  celebrationMilestone: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '800',
    marginBottom: SPACING.sm,
  },
  celebrationStreak: {
    fontSize: FONT_SIZES.title3,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  rewardBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.subtle,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.xl,
  },
  rewardText: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
  celebrationActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  celebrationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
  },
  celebrationButtonText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
    marginLeft: SPACING.sm,
  },
  celebrationButtonSecondary: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.subtle,
  },
  celebrationButtonTextSecondary: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },

  // Shop Modal
  shopOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  shopBlur: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  shopContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingTop: SPACING.lg,
    paddingBottom: Platform.select({ ios: 40, default: 20 }),
    paddingHorizontal: SPACING.lg,
    maxHeight: '70%',
  },
  shopHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  shopTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  shopClose: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinsBalance: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.subtle,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
  },
  coinsIcon: {
    fontSize: 24,
    marginRight: SPACING.sm,
  },
  coinsAmount: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  coinsLabel: {
    fontSize: FONT_SIZES.footnote,
    color: COLORS.textTertiary,
    marginLeft: SPACING.sm,
  },
  activeFreezes: {
    backgroundColor: '#E8F4FF',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
  },
  activeFreezesText: {
    fontSize: FONT_SIZES.subheadline,
    color: BRAND.blue,
    textAlign: 'center',
  },
  freezeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.subtle,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
  },
  freezeItemDisabled: {
    opacity: 0.5,
  },
  freezeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  freezeEmoji: {
    fontSize: 28,
  },
  freezeInfo: {
    flex: 1,
  },
  freezeName: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  freezeDescription: {
    fontSize: FONT_SIZES.footnote,
    color: COLORS.textTertiary,
    marginTop: SPACING.xxs,
  },
  freezeCost: {
    alignItems: 'center',
  },
  freezeCostAmount: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: BRAND.blue,
  },
  freezeCostLabel: {
    fontSize: FONT_SIZES.caption2,
    color: COLORS.textTertiary,
  },
  shopInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: SPACING.md,
  },
  shopInfoText: {
    fontSize: FONT_SIZES.footnote,
    color: COLORS.textTertiary,
    marginLeft: SPACING.xs,
  },

  // Widget
  widget: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.lg,
  },
  widgetContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  widgetInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  widgetStreak: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
    color: '#fff',
  },
  widgetStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xxs,
  },
  widgetIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.xs,
  },
  widgetStatusText: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.7)',
  },
  widgetBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  widgetBadgeEmoji: {
    fontSize: 18,
  },
});
