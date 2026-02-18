import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Animated,
  TouchableOpacity,
  ScrollView,
  Platform,
  Modal,
  Alert,
} from 'react-native';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';
import { useSession } from '../hooks/useSession';
import { useStore } from '../hooks/useStore';
import { Button, BreathingExercise, YogaFlow } from '../components';
import { FocusModeConfig } from '../types';
import { checkAchievements, Achievement } from '../utils/achievements';
import { useAI } from '../hooks/useAI';
import { getPostSessionWellness } from '../services/ai/wellnessAI';
import { featureGating } from '../services/featureGating';
import { activationEngine } from '../services/activationEngine';
import { productAnalytics } from '../services/productAnalytics';
import { challengesAndStreaks } from '../services/challengesAndStreaks';
import { contextualNotifications } from '../services/contextualNotifications';

interface CompleteScreenProps {
  mode: FocusModeConfig;
  onDone: () => void;
  onStartAnother: () => void;
}

const MOOD_OPTIONS = [
  { emoji: '😫', label: 'Struggled', value: 1 },
  { emoji: '😐', label: 'Okay', value: 2 },
  { emoji: '🙂', label: 'Good', value: 3 },
  { emoji: '😊', label: 'Great', value: 4 },
  { emoji: '🤩', label: 'Flow State', value: 5 },
];

export function CompleteScreen({ mode, onDone, onStartAnother }: CompleteScreenProps) {
  const { stats, addSession, sessions } = useSession();
  const [dailyGoal] = useStore<number>('dailyGoal', 60);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showWellnessModal, setShowWellnessModal] = useState<'breathing' | 'yoga' | null>(null);

  // AI-powered post-session recommendation
  const {
    context,
    profile,
    mentalState,
    getPostSessionRecommendation,
  } = useAI({ sessions, streak: stats.streak, dailyGoal });

  // Get wellness recommendation based on session and mood
  const wellnessRecommendation = useMemo(() => {
    if (!selectedMood) return null;
    return getPostSessionRecommendation(mode.duration, selectedMood);
  }, [selectedMood, mode.duration, getPostSessionRecommendation]);

  // Animations
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const confettiAnims = useRef([...Array(12)].map(() => ({
    y: new Animated.Value(0),
    x: new Animated.Value(0),
    rotate: new Animated.Value(0),
    opacity: new Animated.Value(1),
  }))).current;

  useEffect(() => {
    // Check for new achievements
    const achievements = checkAchievements(stats);
    const unlocked = achievements.filter(a => a.justUnlocked);
    if (unlocked.length > 0) {
      setNewAchievements(unlocked);
      setTimeout(() => setShowAchievements(true), 1500);
    }

    // Icon pop animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();

    // Content fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      delay: 200,
      useNativeDriver: true,
    }).start();

    // Content slide up
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 400,
      delay: 200,
      useNativeDriver: true,
    }).start();

    // Enhanced confetti animation
    confettiAnims.forEach((anim, i) => {
      const delay = i * 80;
      const direction = i % 2 === 0 ? 1 : -1;

      Animated.parallel([
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim.y, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim.x, {
            toValue: direction * (30 + Math.random() * 50),
            duration: 1500,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim.rotate, {
            toValue: direction * 360,
            duration: 1500,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.delay(delay + 1000),
          Animated.timing(anim.opacity, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    });
  }, []);

  const handleMoodSelect = (value: number) => {
    setSelectedMood(value);
  };

  const handleDone = async () => {
    // 1. Update the session with rating
    if (selectedMood) {
      addSession(mode.id, mode.duration, true, { rating: selectedMood });
    }

    // 2. Record session in activation journey
    const { milestone } = await activationEngine.recordSession();
    if (milestone) {
      // Show milestone celebration
      Alert.alert(
        milestone.celebrationMessage || '🎉 Milestone Reached!',
        `You earned ${milestone.xpReward} XP!${milestone.unlock ? `\n\n✨ ${milestone.unlock}` : ''}`,
        [{ text: 'Awesome!', style: 'default' }]
      );
    }

    // 3. Update streak
    const { streakChanged, milestone: streakMilestone } = await challengesAndStreaks.updateStreak();
    if (streakMilestone) {
      contextualNotifications.notifyStreakMilestone(streakMilestone.days);
    }

    // 4. Update challenges
    await challengesAndStreaks.updateChallengeProgress({
      mode: mode.id,
      duration: mode.duration,
      completed: true,
      startTime: Date.now() - mode.duration * 60 * 1000,
    });

    // 5. Increment session count for free tier tracking
    await featureGating.incrementSessionCount();

    // 6. Track analytics
    await productAnalytics.trackSessionComplete(mode.id, mode.duration, mode.duration);

    // 7. Done!
    onDone();
  };

  const encouragement = getEncouragement(stats.todaySessions, stats.streak, selectedMood);
  const confettiEmojis = ['🎉', '✨', '⭐', '🎊', '💫', '🌟', '🎯', '💪', '🏆', '🔥', '💜', '🎈'];

  return (
    <SafeAreaView style={styles.container}>
      {/* Enhanced Confetti */}
      <View style={styles.confettiContainer} pointerEvents="none">
        {confettiAnims.map((anim, i) => (
          <Animated.Text
            key={i}
            style={[
              styles.confetti,
              {
                left: `${8 + (i * 8)}%`,
                opacity: anim.opacity,
                transform: [
                  {
                    translateY: anim.y.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-20, 300],
                    }),
                  },
                  { translateX: anim.x },
                  {
                    rotate: anim.rotate.interpolate({
                      inputRange: [0, 360],
                      outputRange: ['0deg', '360deg'],
                    }),
                  },
                ],
              },
            ]}
          >
            {confettiEmojis[i]}
          </Animated.Text>
        ))}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Celebration Icon */}
        <Animated.View
          style={[
            styles.celebrationContainer,
            { transform: [{ scale: scaleAnim }] },
          ]}
        >
          <View style={styles.iconContainer}>
            <Text style={styles.celebrationIcon}>🎉</Text>
          </View>
          <View style={styles.checkBadge}>
            <Text style={styles.checkMark}>✓</Text>
          </View>
        </Animated.View>

        <Animated.View
          style={[
            styles.textContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={styles.title}>Session Complete!</Text>
          <Text style={styles.subtitle}>
            {mode.duration} minutes of focused work
          </Text>

          {/* Mood Rating */}
          <View style={styles.moodSection}>
            <Text style={styles.moodTitle}>How was your focus?</Text>
            <View style={styles.moodOptions}>
              {MOOD_OPTIONS.map((mood) => (
                <TouchableOpacity
                  key={mood.value}
                  style={[
                    styles.moodButton,
                    selectedMood === mood.value && styles.moodButtonSelected,
                  ]}
                  onPress={() => handleMoodSelect(mood.value)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                  <Text style={[
                    styles.moodLabel,
                    selectedMood === mood.value && styles.moodLabelSelected,
                  ]}>
                    {mood.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Encouragement */}
          {selectedMood && (
            <Animated.View style={styles.encouragementCard}>
              <Text style={styles.encouragementText}>{encouragement}</Text>
            </Animated.View>
          )}

          {/* AI Wellness Recommendation */}
          {wellnessRecommendation && (
            <TouchableOpacity
              style={styles.wellnessCard}
              onPress={() => {
                if (wellnessRecommendation.type === 'breathing') {
                  setShowWellnessModal('breathing');
                } else if (wellnessRecommendation.type === 'yoga' || wellnessRecommendation.type === 'break') {
                  setShowWellnessModal('yoga');
                }
              }}
              activeOpacity={0.85}
            >
              <View style={styles.wellnessHeader}>
                <View style={styles.wellnessIconContainer}>
                  <Text style={styles.wellnessIcon}>
                    {wellnessRecommendation.type === 'breathing' ? '🌬️' :
                     wellnessRecommendation.type === 'yoga' ? '🧘' :
                     wellnessRecommendation.type === 'meditation' ? '🧘‍♀️' : '☕'}
                  </Text>
                </View>
                <View style={styles.wellnessInfo}>
                  <View style={styles.wellnessTitleRow}>
                    <Text style={styles.wellnessTitle}>{wellnessRecommendation.activity}</Text>
                    <View style={styles.aiPill}>
                      <Text style={styles.aiPillText}>AI</Text>
                    </View>
                  </View>
                  <Text style={styles.wellnessDuration}>
                    {wellnessRecommendation.duration} min • {wellnessRecommendation.urgency}
                  </Text>
                </View>
              </View>
              <Text style={styles.wellnessReason}>{wellnessRecommendation.reason}</Text>
              <View style={styles.wellnessAction}>
                <Text style={styles.wellnessActionText}>Start Recovery Activity</Text>
                <Text style={styles.wellnessActionArrow}>→</Text>
              </View>
            </TouchableOpacity>
          )}

          {/* Quick Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.todaySessions}</Text>
              <Text style={styles.statLabel}>Today</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.todayMinutes}</Text>
              <Text style={styles.statLabel}>Minutes</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: COLORS.warning }]}>
                {stats.streak} 🔥
              </Text>
              <Text style={styles.statLabel}>Streak</Text>
            </View>
          </View>

          {/* New Achievements */}
          {showAchievements && newAchievements.length > 0 && (
            <View style={styles.achievementSection}>
              <Text style={styles.achievementTitle}>🏆 Achievement Unlocked!</Text>
              {newAchievements.map((achievement) => (
                <View key={achievement.id} style={styles.achievementCard}>
                  <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                  <View style={styles.achievementInfo}>
                    <Text style={styles.achievementName}>{achievement.name}</Text>
                    <Text style={styles.achievementDesc}>{achievement.description}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Actions */}
          <View style={styles.actions}>
            <Button
              title="Start Another Session"
              onPress={onStartAnother}
              variant="primary"
              size="lg"
              style={styles.primaryButton}
            />
            <Button
              title="Done for Now"
              onPress={handleDone}
              variant="ghost"
              size="lg"
            />
          </View>
        </Animated.View>
      </ScrollView>

      {/* Wellness Modals */}
      <Modal
        visible={showWellnessModal === 'breathing'}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setShowWellnessModal(null)}
              style={styles.modalClose}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>
          </View>
          <BreathingExercise
            onComplete={() => setShowWellnessModal(null)}
            onCancel={() => setShowWellnessModal(null)}
          />
        </SafeAreaView>
      </Modal>

      <Modal
        visible={showWellnessModal === 'yoga'}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setShowWellnessModal(null)}
              style={styles.modalClose}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>
          </View>
          <YogaFlow
            onComplete={() => setShowWellnessModal(null)}
            onCancel={() => setShowWellnessModal(null)}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

function getEncouragement(todaySessions: number, streak: number, mood: number | null): string {
  if (mood === 5) {
    return "Amazing! You achieved flow state - that's where the magic happens. 🌟";
  }
  if (mood === 4) {
    return "Great session! You're building strong focus habits. 💪";
  }
  if (mood === 3) {
    return "Good work! Consistency is key - every session counts. 📈";
  }
  if (mood === 2) {
    return "Some sessions are harder than others. You showed up - that matters! 🙌";
  }
  if (mood === 1) {
    return "Tough session, but you pushed through. Rest well and try again tomorrow. 💜";
  }

  if (streak >= 7) {
    return `${streak} day streak! You've built a powerful habit. 🔥`;
  }
  if (todaySessions >= 3) {
    return "Three+ sessions today! You're crushing it. 🚀";
  }
  return "Well done! Select how you felt to get personalized insights. 🧠";
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 400,
    zIndex: 10,
    overflow: 'hidden',
  },
  confetti: {
    position: 'absolute',
    fontSize: 24,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  celebrationContainer: {
    alignItems: 'center',
    marginTop: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: `${COLORS.success}15`,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: `${COLORS.success}30`,
  },
  celebrationIcon: {
    fontSize: 48,
  },
  checkBadge: {
    position: 'absolute',
    bottom: 0,
    right: '35%',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.bg,
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  moodSection: {
    marginBottom: SPACING.lg,
  },
  moodTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  moodOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  moodButton: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.sm,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  moodButtonSelected: {
    borderColor: COLORS.tint,
    backgroundColor: `${COLORS.tint}10`,
  },
  moodEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  moodLabel: {
    fontSize: 10,
    color: COLORS.textTertiary,
    fontWeight: '500',
  },
  moodLabelSelected: {
    color: COLORS.tint,
  },
  encouragementCard: {
    backgroundColor: `${COLORS.tint}10`,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.tint,
  },
  encouragementText: {
    fontSize: 14,
    color: COLORS.textPrimary,
    lineHeight: 22,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.tint,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.divider,
    marginVertical: SPACING.xs,
  },
  achievementSection: {
    marginBottom: SPACING.lg,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${COLORS.warning}15`,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: `${COLORS.warning}30`,
  },
  achievementIcon: {
    fontSize: 36,
    marginRight: SPACING.md,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  achievementDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  actions: {
    marginTop: SPACING.lg,
    gap: SPACING.sm,
  },
  primaryButton: {
    marginBottom: SPACING.xs,
  },

  // AI Wellness Recommendation Card
  wellnessCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: `${BRAND.blue}30`,
    ...Platform.select({
      ios: {
        shadowColor: BRAND.blue,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: { elevation: 3 },
    }),
  },
  wellnessHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  wellnessIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: `${BRAND.blue}15`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wellnessIcon: {
    fontSize: 22,
  },
  wellnessInfo: {
    flex: 1,
  },
  wellnessTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  wellnessTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  aiPill: {
    backgroundColor: BRAND.blue,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  aiPillText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  wellnessDuration: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  wellnessReason: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  wellnessAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: `${BRAND.blue}10`,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
  },
  wellnessActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: BRAND.blue,
  },
  wellnessActionArrow: {
    fontSize: 16,
    color: BRAND.blue,
  },

  // Modal
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: SPACING.md,
  },
  modalClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseText: {
    fontSize: 18,
    color: COLORS.textSecondary,
  },
});
