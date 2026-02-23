/**
 * Achievement Showcase - Premium Shareable Achievement Cards
 *
 * Features:
 * - Beautiful animated achievement cards
 * - Shareable social media cards
 * - Achievement unlock celebrations
 * - Progress tracking visualization
 * - Rarity system
 */

import React, { useState, useEffect, useRef } from 'react';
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
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, RADIUS, SHADOWS, FONT_SIZES, BRAND } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Achievement Types
export type AchievementRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
export type AchievementCategory = 'streak' | 'time' | 'social' | 'challenge' | 'milestone' | 'special';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: AchievementRarity;
  category: AchievementCategory;
  requirement: string;
  progress: number; // 0-100
  isUnlocked: boolean;
  unlockedAt?: Date;
  xpReward: number;
  shareMessage: string;
}

const RARITY_CONFIG: Record<AchievementRarity, {
  name: string;
  color: string;
  gradient: [string, string, string];
  glow: string;
}> = {
  common: {
    name: 'Common',
    color: '#8E8E93',
    gradient: ['#636366', '#8E8E93', '#AEAEB2'],
    glow: 'rgba(142, 142, 147, 0.3)',
  },
  rare: {
    name: 'Rare',
    color: '#0D7C66',
    gradient: ['#095C4B', '#0D7C66', '#14A38B'],
    glow: 'rgba(13, 124, 102, 0.4)',
  },
  epic: {
    name: 'Epic',
    color: '#AF52DE',
    gradient: ['#6B2D8B', '#AF52DE', '#D1A3FF'],
    glow: 'rgba(175, 82, 222, 0.4)',
  },
  legendary: {
    name: 'Legendary',
    color: '#FFD700',
    gradient: ['#E8863A', '#FFD700', '#FFEC8B'],
    glow: 'rgba(255, 215, 0, 0.5)',
  },
  mythic: {
    name: 'Mythic',
    color: '#E8863A',
    gradient: ['#E8863A', '#F0A868', '#F5C89A'],
    glow: 'rgba(232, 134, 58, 0.5)',
  },
};

const CATEGORY_CONFIG: Record<AchievementCategory, { name: string; icon: string }> = {
  streak: { name: 'Streaks', icon: '🔥' },
  time: { name: 'Time', icon: '⏱️' },
  social: { name: 'Social', icon: '👥' },
  challenge: { name: 'Challenges', icon: '🏆' },
  milestone: { name: 'Milestones', icon: '🎯' },
  special: { name: 'Special', icon: '⭐' },
};

// Sample achievements
const SAMPLE_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_focus',
    name: 'First Focus',
    description: 'Complete your first focus session',
    icon: '🎉',
    rarity: 'common',
    category: 'milestone',
    requirement: 'Complete 1 session',
    progress: 100,
    isUnlocked: true,
    unlockedAt: new Date(),
    xpReward: 50,
    shareMessage: 'I just completed my first focus session! 🎉',
  },
  {
    id: 'week_warrior',
    name: 'Week Warrior',
    description: 'Maintain a 7-day focus streak',
    icon: '⚔️',
    rarity: 'rare',
    category: 'streak',
    requirement: '7-day streak',
    progress: 100,
    isUnlocked: true,
    unlockedAt: new Date(),
    xpReward: 200,
    shareMessage: 'I conquered a full week of focus! ⚔️',
  },
  {
    id: 'deep_diver',
    name: 'Deep Diver',
    description: 'Complete a 2-hour deep work session',
    icon: '🌊',
    rarity: 'epic',
    category: 'time',
    requirement: '120 min session',
    progress: 75,
    isUnlocked: false,
    xpReward: 500,
    shareMessage: 'I dove into 2 hours of pure focus! 🌊',
  },
  {
    id: 'centurion',
    name: 'Centurion',
    description: 'Achieve a 100-day focus streak',
    icon: '💎',
    rarity: 'legendary',
    category: 'streak',
    requirement: '100-day streak',
    progress: 30,
    isUnlocked: false,
    xpReward: 2000,
    shareMessage: '100 DAYS OF FOCUS! I am unstoppable! 💎',
  },
  {
    id: 'transcendent',
    name: 'Transcendent',
    description: 'Reach Focus Grandmaster rank in battles',
    icon: '🌟',
    rarity: 'mythic',
    category: 'special',
    requirement: 'Grandmaster rank',
    progress: 10,
    isUnlocked: false,
    xpReward: 5000,
    shareMessage: 'I achieved Focus Transcendence! 🌟',
  },
];

// ============================================
// ANIMATED BADGE COMPONENT
// ============================================

interface AnimatedBadgeProps {
  achievement: Achievement;
  size?: 'small' | 'medium' | 'large';
  showGlow?: boolean;
}

function AnimatedBadge({ achievement, size = 'medium', showGlow = true }: AnimatedBadgeProps) {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0.5)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const rarityConfig = RARITY_CONFIG[achievement.rarity];
  const sizes = {
    small: { badge: 50, icon: 24, glow: 60 },
    medium: { badge: 80, icon: 36, glow: 100 },
    large: { badge: 120, icon: 56, glow: 150 },
  };
  const s = sizes[size];

  useEffect(() => {
    if (!achievement.isUnlocked) return;

    // Glow animation for unlocked achievements
    if (showGlow && (achievement.rarity === 'legendary' || achievement.rarity === 'mythic')) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0.5,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }

    // Subtle rotation for epic+
    if (achievement.rarity === 'epic' || achievement.rarity === 'legendary' || achievement.rarity === 'mythic') {
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 20000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    }
  }, [achievement.isUnlocked, achievement.rarity]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={[styles.badgeContainer, { width: s.glow, height: s.glow }]}>
      {/* Glow effect */}
      {showGlow && achievement.isUnlocked && (
        <Animated.View
          style={[
            styles.badgeGlow,
            {
              width: s.glow,
              height: s.glow,
              borderRadius: s.glow / 2,
              backgroundColor: rarityConfig.glow,
              opacity: glowAnim,
            },
          ]}
        />
      )}

      {/* Rotating ring for rare+ */}
      {achievement.isUnlocked && achievement.rarity !== 'common' && (
        <Animated.View
          style={[
            styles.badgeRing,
            {
              width: s.badge + 10,
              height: s.badge + 10,
              borderRadius: (s.badge + 10) / 2,
              borderColor: rarityConfig.color,
              transform: [{ rotate: spin }],
            },
          ]}
        />
      )}

      {/* Main badge */}
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <LinearGradient
          colors={achievement.isUnlocked ? rarityConfig.gradient : ['#3A3A3C', '#2C2C2E', '#1C1C1E']}
          style={[
            styles.badge,
            {
              width: s.badge,
              height: s.badge,
              borderRadius: s.badge / 2,
            },
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={{ fontSize: s.icon, opacity: achievement.isUnlocked ? 1 : 0.3 }}>
            {achievement.icon}
          </Text>
        </LinearGradient>
      </Animated.View>

      {/* Lock overlay */}
      {!achievement.isUnlocked && (
        <View style={[styles.lockOverlay, { width: s.badge, height: s.badge, borderRadius: s.badge / 2 }]}>
          <Ionicons name="lock-closed" size={s.icon / 2} color="rgba(255,255,255,0.5)" />
        </View>
      )}
    </View>
  );
}

// ============================================
// ACHIEVEMENT CARD
// ============================================

interface AchievementCardProps {
  achievement: Achievement;
  onPress: () => void;
  compact?: boolean;
}

function AchievementCard({ achievement, onPress, compact = false }: AchievementCardProps) {
  const rarityConfig = RARITY_CONFIG[achievement.rarity];
  const categoryConfig = CATEGORY_CONFIG[achievement.category];

  if (compact) {
    return (
      <TouchableOpacity
        style={styles.compactCard}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <AnimatedBadge achievement={achievement} size="small" showGlow={false} />
        <View style={styles.compactInfo}>
          <Text style={styles.compactName} numberOfLines={1}>{achievement.name}</Text>
          <View style={[styles.compactRarity, { backgroundColor: rarityConfig.color }]}>
            <Text style={styles.compactRarityText}>{rarityConfig.name}</Text>
          </View>
        </View>
        {!achievement.isUnlocked && (
          <View style={styles.compactProgress}>
            <View style={[styles.compactProgressBar, { width: `${achievement.progress}%`, backgroundColor: rarityConfig.color }]} />
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[
        styles.card,
        achievement.isUnlocked && { borderColor: rarityConfig.color, borderWidth: 1 },
      ]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <LinearGradient
        colors={
          achievement.isUnlocked
            ? [rarityConfig.gradient[0] + '40', 'rgba(0,0,0,0.8)']
            : ['rgba(255,255,255,0.05)', 'rgba(0,0,0,0.5)']
        }
        style={styles.cardGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.cardHeader}>
          <AnimatedBadge achievement={achievement} size="medium" />
          <View style={styles.cardHeaderInfo}>
            <View style={[styles.rarityBadge, { backgroundColor: rarityConfig.color }]}>
              <Text style={styles.rarityText}>{rarityConfig.name}</Text>
            </View>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryIcon}>{categoryConfig.icon}</Text>
              <Text style={styles.categoryText}>{categoryConfig.name}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.cardName}>{achievement.name}</Text>
        <Text style={styles.cardDescription}>{achievement.description}</Text>

        {/* Progress or completion */}
        {achievement.isUnlocked ? (
          <View style={styles.unlockedInfo}>
            <Ionicons name="checkmark-circle" size={16} color="#34C759" />
            <Text style={styles.unlockedText}>
              Unlocked {achievement.unlockedAt?.toLocaleDateString()}
            </Text>
            <View style={styles.xpBadge}>
              <Text style={styles.xpText}>+{achievement.xpReward} XP</Text>
            </View>
          </View>
        ) : (
          <View style={styles.progressContainer}>
            <View style={styles.progressInfo}>
              <Text style={styles.progressText}>{achievement.requirement}</Text>
              <Text style={styles.progressPercent}>{achievement.progress}%</Text>
            </View>
            <View style={styles.progressBar}>
              <LinearGradient
                colors={rarityConfig.gradient}
                style={[styles.progressFill, { width: `${achievement.progress}%` }]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              />
            </View>
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ============================================
// SHAREABLE CARD
// ============================================

interface ShareableAchievementCardProps {
  achievement: Achievement;
  username?: string;
  totalAchievements?: number;
}

export function ShareableAchievementCard({
  achievement,
  username = 'Focus Master',
  totalAchievements = 50,
}: ShareableAchievementCardProps) {
  const rarityConfig = RARITY_CONFIG[achievement.rarity];

  return (
    <View style={styles.shareCard}>
      <LinearGradient
        colors={[...rarityConfig.gradient, '#000']}
        style={styles.shareCardGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Header */}
        <View style={styles.shareCardHeader}>
          <Text style={styles.shareCardLogo}>FLOW</Text>
          <View style={[styles.shareRarityBadge, { backgroundColor: 'rgba(0,0,0,0.3)' }]}>
            <Text style={styles.shareRarityText}>{rarityConfig.name}</Text>
          </View>
        </View>

        {/* Main */}
        <View style={styles.shareCardMain}>
          <Text style={styles.shareIcon}>{achievement.icon}</Text>
          <Text style={styles.shareName}>{achievement.name}</Text>
          <Text style={styles.shareDescription}>{achievement.description}</Text>
        </View>

        {/* Stats */}
        <View style={styles.shareStats}>
          <View style={styles.shareStat}>
            <Text style={styles.shareStatValue}>+{achievement.xpReward}</Text>
            <Text style={styles.shareStatLabel}>XP Earned</Text>
          </View>
          <View style={styles.shareStatDivider} />
          <View style={styles.shareStat}>
            <Text style={styles.shareStatValue}>{totalAchievements}</Text>
            <Text style={styles.shareStatLabel}>Total</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.shareCardFooter}>
          <Text style={styles.shareUsername}>@{username}</Text>
          <Text style={styles.shareCTA}>Unlock yours at flow.app</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

// ============================================
// UNLOCK CELEBRATION
// ============================================

interface UnlockCelebrationProps {
  visible: boolean;
  achievement: Achievement;
  onClose: () => void;
  onShare: () => void;
}

export function UnlockCelebration({
  visible,
  achievement,
  onClose,
  onShare,
}: UnlockCelebrationProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const particlesAnim = useRef(new Animated.Value(0)).current;

  const rarityConfig = RARITY_CONFIG[achievement.rarity];

  useEffect(() => {
    if (visible) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(particlesAnim, {
          toValue: 1,
          duration: 1500,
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
      particlesAnim.setValue(0);
    }
  }, [visible]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleShare = async () => {
    try {
      await Share.share({
        message: achievement.shareMessage + '\n\nJoin me on Flow App!',
        title: `Achievement Unlocked: ${achievement.name}`,
      });
      onShare();
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.celebrationOverlay}>
        <LinearGradient
          colors={['rgba(0,0,0,0.9)', rarityConfig.gradient[0] + '60', 'rgba(0,0,0,0.9)']}
          style={styles.celebrationGradient}
        >
          {/* Particles */}
          <Animated.View
            style={[
              styles.particlesContainer,
              { transform: [{ rotate: spin }], opacity: particlesAnim },
            ]}
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.particle,
                  {
                    transform: [
                      { rotate: `${i * 30}deg` },
                      { translateY: -120 },
                    ],
                  },
                ]}
              >
                <Text style={styles.particleText}>✨</Text>
              </View>
            ))}
          </Animated.View>

          {/* Content */}
          <Animated.View
            style={[
              styles.celebrationContent,
              { transform: [{ scale: scaleAnim }] },
            ]}
          >
            <Text style={styles.celebrationLabel}>ACHIEVEMENT UNLOCKED</Text>

            <AnimatedBadge achievement={achievement} size="large" />

            <Text style={[styles.celebrationName, { color: rarityConfig.color }]}>
              {achievement.name}
            </Text>
            <Text style={styles.celebrationDescription}>{achievement.description}</Text>

            <View style={[styles.celebrationRarity, { backgroundColor: rarityConfig.color }]}>
              <Text style={styles.celebrationRarityText}>{rarityConfig.name}</Text>
            </View>

            <View style={styles.celebrationXP}>
              <Ionicons name="star" size={20} color="#FFD700" />
              <Text style={styles.celebrationXPText}>+{achievement.xpReward} XP</Text>
            </View>

            {/* Actions */}
            <View style={styles.celebrationActions}>
              <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
                <LinearGradient
                  colors={rarityConfig.gradient}
                  style={styles.shareGradient}
                >
                  <Ionicons name="share-social" size={20} color="#fff" />
                  <Text style={styles.shareText}>Share</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity style={styles.continueButton} onPress={onClose}>
                <Text style={styles.continueText}>Continue</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </LinearGradient>
      </View>
    </Modal>
  );
}

// ============================================
// MAIN ACHIEVEMENT SHOWCASE SCREEN
// ============================================

interface AchievementShowcaseScreenProps {
  achievements?: Achievement[];
  onClose?: () => void;
}

export function AchievementShowcaseScreen({
  achievements = SAMPLE_ACHIEVEMENTS,
  onClose,
}: AchievementShowcaseScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState<AchievementCategory | 'all'>('all');
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);

  const filteredAchievements = selectedCategory === 'all'
    ? achievements
    : achievements.filter((a) => a.category === selectedCategory);

  const unlockedCount = achievements.filter((a) => a.isUnlocked).length;
  const totalXP = achievements.filter((a) => a.isUnlocked).reduce((sum, a) => sum + a.xpReward, 0);

  const categories: (AchievementCategory | 'all')[] = ['all', 'streak', 'time', 'social', 'challenge', 'milestone', 'special'];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0a0a14', '#1a1a2e', '#0f3460']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.headerButton}>
            <Ionicons name="chevron-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Achievements</Text>
          <View style={styles.headerButton} />
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{unlockedCount}/{achievements.length}</Text>
            <Text style={styles.statLabel}>Unlocked</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{totalXP}</Text>
            <Text style={styles.statLabel}>Total XP</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {Math.round((unlockedCount / achievements.length) * 100)}%
            </Text>
            <Text style={styles.statLabel}>Complete</Text>
          </View>
        </View>

        {/* Category Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryFilter}
          contentContainerStyle={styles.categoryFilterContent}
        >
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryButton,
                selectedCategory === cat && styles.categoryButtonSelected,
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={styles.categoryButtonIcon}>
                {cat === 'all' ? '🏅' : CATEGORY_CONFIG[cat].icon}
              </Text>
              <Text
                style={[
                  styles.categoryButtonText,
                  selectedCategory === cat && styles.categoryButtonTextSelected,
                ]}
              >
                {cat === 'all' ? 'All' : CATEGORY_CONFIG[cat].name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Achievements Grid */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {filteredAchievements.map((achievement) => (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
              onPress={() => setSelectedAchievement(achievement)}
            />
          ))}
        </ScrollView>
      </LinearGradient>

      {/* Achievement Detail Modal */}
      {selectedAchievement && (
        <Modal
          visible={!!selectedAchievement}
          animationType="slide"
          transparent
          onRequestClose={() => setSelectedAchievement(null)}
        >
          <View style={styles.detailOverlay}>
            <BlurView intensity={90} style={styles.detailBlur}>
              <View style={styles.detailContent}>
                <TouchableOpacity
                  style={styles.detailClose}
                  onPress={() => setSelectedAchievement(null)}
                >
                  <Ionicons name="close" size={24} color={COLORS.textPrimary} />
                </TouchableOpacity>

                <AnimatedBadge achievement={selectedAchievement} size="large" />

                <Text style={styles.detailName}>{selectedAchievement.name}</Text>
                <Text style={styles.detailDescription}>
                  {selectedAchievement.description}
                </Text>

                <View
                  style={[
                    styles.detailRarity,
                    { backgroundColor: RARITY_CONFIG[selectedAchievement.rarity].color },
                  ]}
                >
                  <Text style={styles.detailRarityText}>
                    {RARITY_CONFIG[selectedAchievement.rarity].name}
                  </Text>
                </View>

                <View style={styles.detailXP}>
                  <Ionicons name="star" size={24} color="#FFD700" />
                  <Text style={styles.detailXPText}>
                    {selectedAchievement.xpReward} XP Reward
                  </Text>
                </View>

                {selectedAchievement.isUnlocked ? (
                  <TouchableOpacity
                    style={styles.detailShareButton}
                    onPress={async () => {
                      await Share.share({
                        message: selectedAchievement.shareMessage,
                      });
                    }}
                  >
                    <LinearGradient
                      colors={RARITY_CONFIG[selectedAchievement.rarity].gradient}
                      style={styles.detailShareGradient}
                    >
                      <Ionicons name="share-social" size={20} color="#fff" />
                      <Text style={styles.detailShareText}>Share Achievement</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.detailProgress}>
                    <Text style={styles.detailProgressLabel}>
                      {selectedAchievement.requirement}
                    </Text>
                    <View style={styles.detailProgressBar}>
                      <LinearGradient
                        colors={RARITY_CONFIG[selectedAchievement.rarity].gradient}
                        style={[
                          styles.detailProgressFill,
                          { width: `${selectedAchievement.progress}%` },
                        ]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      />
                    </View>
                    <Text style={styles.detailProgressText}>
                      {selectedAchievement.progress}% Complete
                    </Text>
                  </View>
                )}
              </View>
            </BlurView>
          </View>
        </Modal>
      )}

      {/* Unlock Celebration */}
      {showCelebration && selectedAchievement && (
        <UnlockCelebration
          visible={showCelebration}
          achievement={selectedAchievement}
          onClose={() => setShowCelebration(false)}
          onShare={() => {}}
        />
      )}
    </View>
  );
}

// ============================================
// COMPACT WIDGET
// ============================================

interface AchievementWidgetProps {
  recentAchievement?: Achievement;
  totalUnlocked: number;
  totalAchievements: number;
  onPress: () => void;
}

export function AchievementWidget({
  recentAchievement,
  totalUnlocked,
  totalAchievements,
  onPress,
}: AchievementWidgetProps) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <LinearGradient
        colors={
          recentAchievement
            ? RARITY_CONFIG[recentAchievement.rarity].gradient
            : ['#1a1a2e', '#2a2a3a']
        }
        style={styles.widget}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.widgetContent}>
          <View style={styles.widgetIcon}>
            <Text style={styles.widgetEmoji}>
              {recentAchievement?.icon || '🏆'}
            </Text>
          </View>
          <View style={styles.widgetInfo}>
            <Text style={styles.widgetTitle}>
              {recentAchievement?.name || 'Achievements'}
            </Text>
            <Text style={styles.widgetSubtitle}>
              {totalUnlocked}/{totalAchievements} unlocked
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.6)" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ============================================
// EXPORTS
// ============================================

export { SAMPLE_ACHIEVEMENTS, RARITY_CONFIG, CATEGORY_CONFIG, AnimatedBadge, AchievementCard };
export type { Achievement, AchievementRarity, AchievementCategory };

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: Platform.select({ ios: 60, default: 40 }),
    paddingBottom: SPACING.md,
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 100,
  },

  // Stats
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginHorizontal: SPACING.lg,
    borderRadius: RADIUS.xl,
    paddingVertical: SPACING.lg,
    marginBottom: SPACING.md,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONT_SIZES.title2,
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
    backgroundColor: 'rgba(255,255,255,0.1)',
  },

  // Category Filter
  categoryFilter: {
    maxHeight: 50,
    marginBottom: SPACING.md,
  },
  categoryFilterContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
  },
  categoryButtonSelected: {
    backgroundColor: BRAND.blue,
  },
  categoryButtonIcon: {
    fontSize: 16,
  },
  categoryButtonText: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.6)',
  },
  categoryButtonTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },

  // Badge
  badgeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeGlow: {
    position: 'absolute',
  },
  badgeRing: {
    position: 'absolute',
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.lg,
  },
  lockOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },

  // Card
  card: {
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  cardGradient: {
    padding: SPACING.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardHeaderInfo: {
    flex: 1,
    alignItems: 'flex-end',
    gap: SPACING.xs,
  },
  rarityBadge: {
    paddingVertical: 2,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  rarityText: {
    fontSize: FONT_SIZES.caption2,
    fontWeight: '700',
    color: '#fff',
    textTransform: 'uppercase',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xxs,
  },
  categoryIcon: {
    fontSize: 12,
  },
  categoryText: {
    fontSize: FONT_SIZES.caption2,
    color: 'rgba(255,255,255,0.5)',
  },
  cardName: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: '#fff',
    marginTop: SPACING.md,
  },
  cardDescription: {
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.7)',
    marginTop: SPACING.xs,
  },
  unlockedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  unlockedText: {
    flex: 1,
    fontSize: FONT_SIZES.caption1,
    color: '#34C759',
  },
  xpBadge: {
    backgroundColor: 'rgba(255,215,0,0.2)',
    paddingVertical: 2,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  xpText: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: '#FFD700',
  },
  progressContainer: {
    marginTop: SPACING.md,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  progressText: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.5)',
  },
  progressPercent: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: '#fff',
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },

  // Compact Card
  compactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.lg,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  compactInfo: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  compactName: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
  },
  compactRarity: {
    alignSelf: 'flex-start',
    paddingVertical: 1,
    paddingHorizontal: SPACING.xs,
    borderRadius: RADIUS.sm,
    marginTop: SPACING.xxs,
  },
  compactRarityText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  compactProgress: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  compactProgressBar: {
    height: '100%',
    borderRadius: 2,
  },

  // Share Card
  shareCard: {
    width: SCREEN_WIDTH - SPACING.lg * 4,
    aspectRatio: 0.9,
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
  shareCardLogo: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 2,
  },
  shareRarityBadge: {
    paddingVertical: SPACING.xxs,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  shareRarityText: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '700',
    color: '#fff',
  },
  shareCardMain: {
    alignItems: 'center',
  },
  shareIcon: {
    fontSize: 64,
    marginBottom: SPACING.sm,
  },
  shareName: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '800',
    color: '#fff',
  },
  shareDescription: {
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  shareStats: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareStat: {
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  shareStatValue: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: '#fff',
  },
  shareStatLabel: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.6)',
  },
  shareStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  shareCardFooter: {
    alignItems: 'center',
  },
  shareUsername: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.6)',
  },
  shareCTA: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.4)',
    marginTop: SPACING.xxs,
  },

  // Celebration
  celebrationOverlay: {
    flex: 1,
  },
  celebrationGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  particlesContainer: {
    position: 'absolute',
    width: 240,
    height: 240,
  },
  particle: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -10,
    marginTop: -10,
  },
  particleText: {
    fontSize: 20,
  },
  celebrationContent: {
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  celebrationLabel: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 2,
    marginBottom: SPACING.lg,
  },
  celebrationName: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '800',
    marginTop: SPACING.lg,
  },
  celebrationDescription: {
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  celebrationRarity: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.full,
    marginTop: SPACING.lg,
  },
  celebrationRarityText: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '700',
    color: '#fff',
  },
  celebrationXP: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.lg,
    gap: SPACING.sm,
  },
  celebrationXPText: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: '#FFD700',
  },
  celebrationActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  shareButton: {
    flex: 1,
  },
  shareGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    gap: SPACING.sm,
  },
  shareText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
  },
  continueButton: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
  },
  continueText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
  },

  // Detail Modal
  detailOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  detailBlur: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  detailContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    padding: SPACING.xl,
    alignItems: 'center',
  },
  detailClose: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailName: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  detailDescription: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  detailRarity: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.full,
    marginTop: SPACING.lg,
  },
  detailRarityText: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '700',
    color: '#fff',
  },
  detailXP: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.lg,
    gap: SPACING.sm,
  },
  detailXPText: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  detailShareButton: {
    width: '100%',
    marginTop: SPACING.xl,
  },
  detailShareGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    gap: SPACING.sm,
  },
  detailShareText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
  },
  detailProgress: {
    width: '100%',
    marginTop: SPACING.xl,
    alignItems: 'center',
  },
  detailProgressLabel: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  detailProgressBar: {
    width: '100%',
    height: 8,
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  detailProgressFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  detailProgressText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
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
  widgetIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  widgetEmoji: {
    fontSize: 24,
  },
  widgetInfo: {
    flex: 1,
  },
  widgetTitle: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
  },
  widgetSubtitle: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.6)',
    marginTop: SPACING.xxs,
  },
});
