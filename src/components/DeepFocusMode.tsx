/**
 * Deep Focus Mode - Premium App Blocking Experience
 *
 * Critical premium feature that provides:
 * - Visual app blocking interface
 * - Focus commitment ritual
 * - Emergency bypass with accountability
 * - Session lock with beautiful countdown
 * - Post-session commitment score
 *
 * This justifies premium pricing - users feel the VALUE.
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
  Switch,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, RADIUS, SHADOWS, FONT_SIZES, BRAND } from '../constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// App Categories for blocking
interface AppCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  apps: string[];
  isBlocked: boolean;
}

const DEFAULT_CATEGORIES: AppCategory[] = [
  {
    id: 'social',
    name: 'Social Media',
    icon: '📱',
    color: '#FF3B30',
    apps: ['Instagram', 'TikTok', 'Twitter/X', 'Facebook', 'Snapchat', 'LinkedIn'],
    isBlocked: true,
  },
  {
    id: 'messaging',
    name: 'Messaging',
    icon: '💬',
    color: '#0D7C66',
    apps: ['WhatsApp', 'Messenger', 'Telegram', 'Discord', 'Slack'],
    isBlocked: true,
  },
  {
    id: 'entertainment',
    name: 'Entertainment',
    icon: '🎬',
    color: '#AF52DE',
    apps: ['YouTube', 'Netflix', 'Spotify', 'Twitch', 'TikTok'],
    isBlocked: true,
  },
  {
    id: 'games',
    name: 'Games',
    icon: '🎮',
    color: '#34C759',
    apps: ['All Games'],
    isBlocked: true,
  },
  {
    id: 'shopping',
    name: 'Shopping',
    icon: '🛒',
    color: '#E8863A',
    apps: ['Amazon', 'eBay', 'Etsy', 'Wish'],
    isBlocked: false,
  },
  {
    id: 'news',
    name: 'News & Feeds',
    icon: '📰',
    color: '#14A38B',
    apps: ['News apps', 'Reddit', 'RSS readers'],
    isBlocked: false,
  },
];

// Commitment levels for emergency bypass
interface CommitmentLevel {
  id: string;
  name: string;
  icon: string;
  description: string;
  bypassDifficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  bypassPenalty: number; // XP penalty
}

const COMMITMENT_LEVELS: CommitmentLevel[] = [
  {
    id: 'casual',
    name: 'Casual',
    icon: '🌱',
    description: 'Gentle reminders, easy to bypass',
    bypassDifficulty: 'easy',
    bypassPenalty: 0,
  },
  {
    id: 'focused',
    name: 'Focused',
    icon: '🎯',
    description: 'Moderate friction, short wait to bypass',
    bypassDifficulty: 'medium',
    bypassPenalty: 10,
  },
  {
    id: 'committed',
    name: 'Committed',
    icon: '💪',
    description: 'High friction, requires typing phrase',
    bypassDifficulty: 'hard',
    bypassPenalty: 25,
  },
  {
    id: 'locked_in',
    name: 'Locked In',
    icon: '🔒',
    description: 'Maximum commitment, no bypass available',
    bypassDifficulty: 'extreme',
    bypassPenalty: 50,
  },
];

// ============================================
// APP CATEGORY CARD
// ============================================

interface CategoryCardProps {
  category: AppCategory;
  onToggle: (id: string) => void;
}

function CategoryCard({ category, onToggle }: CategoryCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    onToggle(category.id);
  };

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={[
          styles.categoryCard,
          category.isBlocked && styles.categoryCardBlocked,
          { borderColor: category.isBlocked ? category.color : 'transparent' },
        ]}
        onPress={handleToggle}
        activeOpacity={0.9}
      >
        <View style={[styles.categoryIcon, { backgroundColor: category.color + '20' }]}>
          <Text style={styles.categoryEmoji}>{category.icon}</Text>
        </View>
        <View style={styles.categoryInfo}>
          <Text style={styles.categoryName}>{category.name}</Text>
          <Text style={styles.categoryApps}>
            {category.apps.slice(0, 3).join(', ')}
            {category.apps.length > 3 ? ` +${category.apps.length - 3}` : ''}
          </Text>
        </View>
        <View
          style={[
            styles.blockIndicator,
            { backgroundColor: category.isBlocked ? category.color : COLORS.systemGray5 },
          ]}
        >
          <Ionicons
            name={category.isBlocked ? 'shield-checkmark' : 'shield-outline'}
            size={16}
            color={category.isBlocked ? '#fff' : COLORS.textTertiary}
          />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ============================================
// COMMITMENT SELECTOR
// ============================================

interface CommitmentSelectorProps {
  selected: string;
  onSelect: (id: string) => void;
}

function CommitmentSelector({ selected, onSelect }: CommitmentSelectorProps) {
  return (
    <View style={styles.commitmentContainer}>
      <Text style={styles.sectionTitle}>Commitment Level</Text>
      <View style={styles.commitmentGrid}>
        {COMMITMENT_LEVELS.map((level) => (
          <TouchableOpacity
            key={level.id}
            style={[
              styles.commitmentCard,
              selected === level.id && styles.commitmentCardSelected,
            ]}
            onPress={() => {
              Haptics.selectionAsync();
              onSelect(level.id);
            }}
          >
            <Text style={styles.commitmentIcon}>{level.icon}</Text>
            <Text style={styles.commitmentName}>{level.name}</Text>
            <Text style={styles.commitmentDescription} numberOfLines={2}>
              {level.description}
            </Text>
            {selected === level.id && (
              <View style={styles.commitmentCheck}>
                <Ionicons name="checkmark-circle" size={20} color={BRAND.blue} />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// ============================================
// FOCUS RITUAL SCREEN
// ============================================

interface FocusRitualProps {
  duration: number;
  blockedCategories: string[];
  commitmentLevel: CommitmentLevel;
  onStart: () => void;
  onCancel: () => void;
}

function FocusRitual({
  duration,
  blockedCategories,
  commitmentLevel,
  onStart,
  onCancel,
}: FocusRitualProps) {
  const [step, setStep] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  const ritualSteps = [
    { text: 'Take a deep breath...', emoji: '🌬️', duration: 2000 },
    { text: 'Clear your mind...', emoji: '🧘', duration: 2000 },
    { text: 'Set your intention...', emoji: '🎯', duration: 2000 },
    { text: `${duration} minutes of deep focus`, emoji: '⏱️', duration: 2000 },
    { text: 'You\'ve got this!', emoji: '💪', duration: 1500 },
  ];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    const advanceStep = () => {
      if (step < ritualSteps.length - 1) {
        fadeAnim.setValue(0);
        scaleAnim.setValue(0.8);
        setStep((s) => s + 1);

        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
          }),
        ]).start();
      } else {
        // Start the session
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onStart();
      }
    };

    const timeout = setTimeout(advanceStep, ritualSteps[step].duration);
    return () => clearTimeout(timeout);
  }, [step]);

  const currentStep = ritualSteps[step];

  return (
    <View style={styles.ritualContainer}>
      <LinearGradient
        colors={['#0a0a14', '#1a1a2e', '#0f3460']}
        style={styles.ritualGradient}
      >
        <TouchableOpacity style={styles.ritualCancel} onPress={onCancel}>
          <Ionicons name="close" size={24} color="rgba(255,255,255,0.5)" />
        </TouchableOpacity>

        <Animated.View
          style={[
            styles.ritualContent,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Text style={styles.ritualEmoji}>{currentStep.emoji}</Text>
          <Text style={styles.ritualText}>{currentStep.text}</Text>

          {/* Progress dots */}
          <View style={styles.ritualDots}>
            {ritualSteps.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.ritualDot,
                  i === step && styles.ritualDotActive,
                  i < step && styles.ritualDotComplete,
                ]}
              />
            ))}
          </View>
        </Animated.View>

        {/* Blocked apps preview */}
        <View style={styles.blockedPreview}>
          <Text style={styles.blockedPreviewTitle}>
            {blockedCategories.length} categories blocked
          </Text>
          <View style={styles.blockedPreviewRow}>
            {DEFAULT_CATEGORIES.filter((c) => blockedCategories.includes(c.id))
              .slice(0, 4)
              .map((cat) => (
                <View key={cat.id} style={styles.blockedPreviewItem}>
                  <Text style={styles.blockedPreviewEmoji}>{cat.icon}</Text>
                </View>
              ))}
            {blockedCategories.length > 4 && (
              <View style={styles.blockedPreviewMore}>
                <Text style={styles.blockedPreviewMoreText}>
                  +{blockedCategories.length - 4}
                </Text>
              </View>
            )}
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

// ============================================
// LOCKED SCREEN (Shown when trying to access blocked app)
// ============================================

interface LockedScreenProps {
  appName: string;
  remainingTime: number;
  commitmentLevel: CommitmentLevel;
  onBypass: () => void;
  onReturn: () => void;
}

export function LockedScreen({
  appName,
  remainingTime,
  commitmentLevel,
  onBypass,
  onReturn,
}: LockedScreenProps) {
  const [bypassStep, setBypassStep] = useState(0);
  const [waitTime, setWaitTime] = useState(0);
  const [typedPhrase, setTypedPhrase] = useState('');
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const BYPASS_PHRASE = 'I choose distraction over my goals';

  const formatTime = (minutes: number) => {
    const mins = Math.floor(minutes);
    const secs = Math.round((minutes % 1) * 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleBypassAttempt = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);

    if (commitmentLevel.bypassDifficulty === 'extreme') {
      // Cannot bypass
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
      return;
    }

    setBypassStep(1);

    if (commitmentLevel.bypassDifficulty === 'medium') {
      // Start wait timer
      setWaitTime(15);
      const interval = setInterval(() => {
        setWaitTime((t) => {
          if (t <= 1) {
            clearInterval(interval);
            setBypassStep(2);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    } else if (commitmentLevel.bypassDifficulty === 'hard') {
      setBypassStep(2);
    } else {
      // Easy - direct bypass
      onBypass();
    }
  };

  const handlePhraseSubmit = () => {
    if (typedPhrase.toLowerCase() === BYPASS_PHRASE.toLowerCase()) {
      onBypass();
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    }
  };

  return (
    <View style={styles.lockedContainer}>
      <LinearGradient
        colors={['#1a0a0a', '#2a1a1a', '#0a0a14']}
        style={styles.lockedGradient}
      >
        <Animated.View
          style={[
            styles.lockedContent,
            { transform: [{ translateX: shakeAnim }] },
          ]}
        >
          {/* Shield icon */}
          <View style={styles.lockedShield}>
            <Ionicons name="shield" size={64} color="#FF3B30" />
            <View style={styles.lockedShieldBadge}>
              <Ionicons name="hand-left" size={24} color="#fff" />
            </View>
          </View>

          <Text style={styles.lockedTitle}>Focus Mode Active</Text>
          <Text style={styles.lockedApp}>{appName} is blocked</Text>

          {/* Remaining time */}
          <View style={styles.lockedTimer}>
            <Text style={styles.lockedTimerLabel}>Time remaining</Text>
            <Text style={styles.lockedTimerValue}>{formatTime(remainingTime)}</Text>
          </View>

          {/* Motivational message */}
          <View style={styles.lockedMessage}>
            <Text style={styles.lockedMessageEmoji}>💪</Text>
            <Text style={styles.lockedMessageText}>
              Stay strong! Your future self will thank you.
            </Text>
          </View>

          {/* Bypass UI based on step */}
          {bypassStep === 0 && (
            <View style={styles.lockedActions}>
              <TouchableOpacity
                style={styles.returnButton}
                onPress={onReturn}
              >
                <LinearGradient
                  colors={[BRAND.blue, BRAND.pink]}
                  style={styles.returnGradient}
                >
                  <Ionicons name="arrow-back" size={20} color="#fff" />
                  <Text style={styles.returnText}>Return to Flow</Text>
                </LinearGradient>
              </TouchableOpacity>

              {commitmentLevel.bypassDifficulty !== 'extreme' && (
                <TouchableOpacity
                  style={styles.bypassButton}
                  onPress={handleBypassAttempt}
                >
                  <Text style={styles.bypassText}>
                    I need to use this app
                  </Text>
                </TouchableOpacity>
              )}

              {commitmentLevel.bypassDifficulty === 'extreme' && (
                <Text style={styles.noBypassText}>
                  🔒 Locked In mode - No bypass available
                </Text>
              )}
            </View>
          )}

          {bypassStep === 1 && waitTime > 0 && (
            <View style={styles.waitContainer}>
              <Text style={styles.waitTitle}>Wait to bypass</Text>
              <Text style={styles.waitTimer}>{waitTime}s</Text>
              <Text style={styles.waitMessage}>
                Use this time to reconsider...
              </Text>
              <TouchableOpacity
                style={styles.cancelBypassButton}
                onPress={() => setBypassStep(0)}
              >
                <Text style={styles.cancelBypassText}>
                  Cancel - Return to Focus
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {bypassStep === 2 && commitmentLevel.bypassDifficulty === 'hard' && (
            <View style={styles.phraseContainer}>
              <Text style={styles.phraseTitle}>
                Type this phrase to bypass:
              </Text>
              <Text style={styles.phraseTarget}>"{BYPASS_PHRASE}"</Text>
              <View style={styles.phraseInputContainer}>
                <Text style={styles.phraseInput}>
                  {typedPhrase || 'Start typing...'}
                </Text>
              </View>
              {/* Simulated keyboard for demo */}
              <View style={styles.phraseKeyboard}>
                {BYPASS_PHRASE.toLowerCase().split('').map((char, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.phraseKey}
                    onPress={() => setTypedPhrase((p) => p + char)}
                  >
                    <Text style={styles.phraseKeyText}>{char}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity
                style={styles.phraseSubmit}
                onPress={handlePhraseSubmit}
              >
                <Text style={styles.phraseSubmitText}>Submit</Text>
              </TouchableOpacity>
            </View>
          )}

          {bypassStep === 2 && commitmentLevel.bypassDifficulty === 'medium' && (
            <View style={styles.confirmBypass}>
              <Text style={styles.confirmTitle}>
                Are you sure you want to break your focus?
              </Text>
              <Text style={styles.confirmPenalty}>
                You will lose {commitmentLevel.bypassPenalty} XP
              </Text>
              <View style={styles.confirmButtons}>
                <TouchableOpacity
                  style={styles.confirmYes}
                  onPress={onBypass}
                >
                  <Text style={styles.confirmYesText}>Yes, break focus</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.confirmNo}
                  onPress={() => setBypassStep(0)}
                >
                  <Text style={styles.confirmNoText}>No, stay focused</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Animated.View>
      </LinearGradient>
    </View>
  );
}

// ============================================
// FOCUS SCORE AFTER SESSION
// ============================================

interface FocusScoreResultProps {
  score: number;
  bypassCount: number;
  focusMinutes: number;
  blockedAttempts: number;
  onClose: () => void;
}

export function FocusScoreResult({
  score,
  bypassCount,
  focusMinutes,
  blockedAttempts,
  onClose,
}: FocusScoreResultProps) {
  const scoreAnim = useRef(new Animated.Value(0)).current;
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    Animated.timing(scoreAnim, {
      toValue: score,
      duration: 2000,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start();

    scoreAnim.addListener(({ value }) => {
      setDisplayScore(Math.round(value));
    });

    return () => scoreAnim.removeAllListeners();
  }, [score]);

  const getScoreGrade = () => {
    if (score >= 95) return { grade: 'S', color: '#FFD700', message: 'PERFECT!' };
    if (score >= 85) return { grade: 'A', color: '#34C759', message: 'Excellent!' };
    if (score >= 70) return { grade: 'B', color: '#0D7C66', message: 'Great job!' };
    if (score >= 50) return { grade: 'C', color: '#E8863A', message: 'Good effort' };
    return { grade: 'D', color: '#FF3B30', message: 'Keep trying!' };
  };

  const gradeInfo = getScoreGrade();

  return (
    <View style={styles.scoreContainer}>
      <LinearGradient
        colors={['#0a0a14', '#1a1a2e', gradeInfo.color + '40']}
        style={styles.scoreGradient}
      >
        <Text style={styles.scoreTitle}>Focus Complete!</Text>

        {/* Animated score circle */}
        <View style={styles.scoreCircle}>
          <LinearGradient
            colors={[gradeInfo.color, gradeInfo.color + '80']}
            style={styles.scoreCircleGradient}
          >
            <Text style={styles.scoreValue}>{displayScore}</Text>
            <Text style={styles.scoreLabel}>Focus Score</Text>
          </LinearGradient>
        </View>

        <Text style={[styles.scoreGrade, { color: gradeInfo.color }]}>
          {gradeInfo.grade}
        </Text>
        <Text style={styles.scoreMessage}>{gradeInfo.message}</Text>

        {/* Stats */}
        <View style={styles.scoreStats}>
          <View style={styles.scoreStat}>
            <Ionicons name="time" size={24} color={BRAND.blue} />
            <Text style={styles.scoreStatValue}>{focusMinutes}m</Text>
            <Text style={styles.scoreStatLabel}>Focus time</Text>
          </View>
          <View style={styles.scoreStat}>
            <Ionicons name="shield-checkmark" size={24} color="#34C759" />
            <Text style={styles.scoreStatValue}>{blockedAttempts}</Text>
            <Text style={styles.scoreStatLabel}>Apps blocked</Text>
          </View>
          <View style={styles.scoreStat}>
            <Ionicons
              name={bypassCount === 0 ? 'trophy' : 'warning'}
              size={24}
              color={bypassCount === 0 ? '#FFD700' : '#E8863A'}
            />
            <Text style={styles.scoreStatValue}>{bypassCount}</Text>
            <Text style={styles.scoreStatLabel}>Bypasses</Text>
          </View>
        </View>

        {bypassCount === 0 && (
          <View style={styles.perfectBadge}>
            <Text style={styles.perfectBadgeEmoji}>🏆</Text>
            <Text style={styles.perfectBadgeText}>Perfect Focus!</Text>
          </View>
        )}

        <TouchableOpacity style={styles.scoreCloseButton} onPress={onClose}>
          <LinearGradient
            colors={[BRAND.blue, BRAND.pink]}
            style={styles.scoreCloseGradient}
          >
            <Text style={styles.scoreCloseText}>Continue</Text>
          </LinearGradient>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
}

// ============================================
// MAIN DEEP FOCUS MODE SETUP
// ============================================

interface DeepFocusModeProps {
  visible: boolean;
  onClose: () => void;
  onStart: (config: DeepFocusConfig) => void;
}

export interface DeepFocusConfig {
  duration: number;
  blockedCategories: string[];
  commitmentLevel: CommitmentLevel;
  allowedApps: string[];
}

export function DeepFocusModeSetup({ visible, onClose, onStart }: DeepFocusModeProps) {
  const [categories, setCategories] = useState<AppCategory[]>(DEFAULT_CATEGORIES);
  const [commitmentId, setCommitmentId] = useState('focused');
  const [duration, setDuration] = useState(25);
  const [showRitual, setShowRitual] = useState(false);

  const blockedCategories = categories.filter((c) => c.isBlocked).map((c) => c.id);
  const commitmentLevel = COMMITMENT_LEVELS.find((l) => l.id === commitmentId)!;

  const handleToggleCategory = (id: string) => {
    setCategories((cats) =>
      cats.map((c) => (c.id === id ? { ...c, isBlocked: !c.isBlocked } : c))
    );
  };

  const handleStartRitual = () => {
    if (blockedCategories.length === 0) {
      Alert.alert('Select Categories', 'Please select at least one app category to block.');
      return;
    }
    setShowRitual(true);
  };

  const handleRitualComplete = () => {
    onStart({
      duration,
      blockedCategories,
      commitmentLevel,
      allowedApps: [],
    });
  };

  if (showRitual) {
    return (
      <Modal visible={visible} animationType="fade">
        <FocusRitual
          duration={duration}
          blockedCategories={blockedCategories}
          commitmentLevel={commitmentLevel}
          onStart={handleRitualComplete}
          onCancel={() => setShowRitual(false)}
        />
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <BlurView intensity={90} style={styles.modalBlur}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Deep Focus Mode</Text>
              <TouchableOpacity onPress={onClose} style={styles.modalClose}>
                <Ionicons name="close" size={24} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Duration selector */}
              <View style={styles.durationSection}>
                <Text style={styles.sectionTitle}>Duration</Text>
                <View style={styles.durationOptions}>
                  {[15, 25, 45, 60, 90].map((mins) => (
                    <TouchableOpacity
                      key={mins}
                      style={[
                        styles.durationOption,
                        duration === mins && styles.durationOptionSelected,
                      ]}
                      onPress={() => setDuration(mins)}
                    >
                      <Text
                        style={[
                          styles.durationText,
                          duration === mins && styles.durationTextSelected,
                        ]}
                      >
                        {mins}m
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* App categories */}
              <Text style={styles.sectionTitle}>Block These Apps</Text>
              <View style={styles.categoriesGrid}>
                {categories.map((cat) => (
                  <CategoryCard
                    key={cat.id}
                    category={cat}
                    onToggle={handleToggleCategory}
                  />
                ))}
              </View>

              {/* Commitment level */}
              <CommitmentSelector
                selected={commitmentId}
                onSelect={setCommitmentId}
              />

              {/* Summary */}
              <View style={styles.summaryCard}>
                <Text style={styles.summaryTitle}>Session Summary</Text>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Duration</Text>
                  <Text style={styles.summaryValue}>{duration} minutes</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Blocked</Text>
                  <Text style={styles.summaryValue}>
                    {blockedCategories.length} categories
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Commitment</Text>
                  <Text style={styles.summaryValue}>
                    {commitmentLevel.icon} {commitmentLevel.name}
                  </Text>
                </View>
              </View>
            </ScrollView>

            {/* Start button */}
            <TouchableOpacity
              style={styles.startButton}
              onPress={handleStartRitual}
            >
              <LinearGradient
                colors={[BRAND.blue, BRAND.pink]}
                style={styles.startGradient}
              >
                <Ionicons name="flash" size={24} color="#fff" />
                <Text style={styles.startText}>Enter Deep Focus</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>
    </Modal>
  );
}

// ============================================
// COMPACT WIDGET
// ============================================

interface DeepFocusWidgetProps {
  isActive: boolean;
  remainingTime?: number;
  onPress: () => void;
}

export function DeepFocusWidget({ isActive, remainingTime, onPress }: DeepFocusWidgetProps) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <LinearGradient
        colors={isActive ? ['#FF3B30', '#FF6B6B'] : ['#1a1a2e', '#2a2a3a']}
        style={styles.widget}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.widgetContent}>
          <View style={styles.widgetIcon}>
            <Ionicons
              name={isActive ? 'shield' : 'shield-outline'}
              size={28}
              color="#fff"
            />
          </View>
          <View style={styles.widgetInfo}>
            <Text style={styles.widgetTitle}>
              {isActive ? 'Deep Focus Active' : 'Deep Focus Mode'}
            </Text>
            <Text style={styles.widgetSubtitle}>
              {isActive
                ? `${Math.floor(remainingTime || 0)} min remaining`
                : 'Block distracting apps'}
            </Text>
          </View>
          <Ionicons
            name={isActive ? 'pause' : 'chevron-forward'}
            size={20}
            color="rgba(255,255,255,0.6)"
          />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ============================================
// EXPORTS
// ============================================

export { DEFAULT_CATEGORIES, COMMITMENT_LEVELS, FocusRitual };
export type { AppCategory, CommitmentLevel };

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBlur: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingTop: SPACING.lg,
    paddingBottom: Platform.select({ ios: 40, default: 20 }),
    paddingHorizontal: SPACING.lg,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  modalClose: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.md,
    marginTop: SPACING.lg,
  },

  // Duration
  durationSection: {},
  durationOptions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  durationOption: {
    flex: 1,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.md,
  },
  durationOptionSelected: {
    backgroundColor: BRAND.blue,
  },
  durationText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  durationTextSelected: {
    color: '#fff',
  },

  // Category Card
  categoriesGrid: {
    gap: SPACING.sm,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
  },
  categoryCardBlocked: {
    backgroundColor: 'rgba(255,59,48,0.05)',
  },
  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  categoryEmoji: {
    fontSize: 24,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  categoryApps: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
    marginTop: SPACING.xxs,
  },
  blockIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Commitment
  commitmentContainer: {},
  commitmentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  commitmentCard: {
    width: (SCREEN_WIDTH - SPACING.lg * 2 - SPACING.sm) / 2,
    padding: SPACING.md,
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.lg,
    position: 'relative',
  },
  commitmentCardSelected: {
    backgroundColor: COLORS.tintLight,
    borderWidth: 2,
    borderColor: BRAND.blue,
  },
  commitmentIcon: {
    fontSize: 28,
    marginBottom: SPACING.sm,
  },
  commitmentName: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  commitmentDescription: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
    marginTop: SPACING.xxs,
  },
  commitmentCheck: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
  },

  // Summary
  summaryCard: {
    backgroundColor: COLORS.subtle,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    marginTop: SPACING.lg,
  },
  summaryTitle: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  summaryLabel: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textTertiary,
  },
  summaryValue: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },

  // Start Button
  startButton: {
    marginTop: SPACING.lg,
  },
  startGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  startText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
    color: '#fff',
    marginLeft: SPACING.sm,
  },

  // Ritual
  ritualContainer: {
    flex: 1,
  },
  ritualGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ritualCancel: {
    position: 'absolute',
    top: Platform.select({ ios: 60, default: 40 }),
    right: SPACING.lg,
  },
  ritualContent: {
    alignItems: 'center',
  },
  ritualEmoji: {
    fontSize: 80,
    marginBottom: SPACING.lg,
  },
  ritualText: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  ritualDots: {
    flexDirection: 'row',
    marginTop: SPACING.xl,
    gap: SPACING.sm,
  },
  ritualDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  ritualDotActive: {
    backgroundColor: BRAND.blue,
    width: 20,
  },
  ritualDotComplete: {
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  blockedPreview: {
    position: 'absolute',
    bottom: Platform.select({ ios: 60, default: 40 }),
    alignItems: 'center',
  },
  blockedPreviewTitle: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.5)',
    marginBottom: SPACING.sm,
  },
  blockedPreviewRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  blockedPreviewItem: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockedPreviewEmoji: {
    fontSize: 18,
  },
  blockedPreviewMore: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockedPreviewMoreText: {
    fontSize: FONT_SIZES.caption1,
    color: '#fff',
  },

  // Locked Screen
  lockedContainer: {
    flex: 1,
  },
  lockedGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  lockedContent: {
    alignItems: 'center',
    width: '100%',
  },
  lockedShield: {
    position: 'relative',
    marginBottom: SPACING.lg,
  },
  lockedShieldBadge: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FF3B30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedTitle: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: '#fff',
    marginBottom: SPACING.sm,
  },
  lockedApp: {
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: SPACING.xl,
  },
  lockedTimer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  lockedTimerLabel: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.5)',
  },
  lockedTimerValue: {
    fontSize: FONT_SIZES.display,
    fontWeight: '300',
    color: '#fff',
  },
  lockedMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.xl,
  },
  lockedMessageEmoji: {
    fontSize: 24,
    marginRight: SPACING.sm,
  },
  lockedMessageText: {
    flex: 1,
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.8)',
  },
  lockedActions: {
    width: '100%',
    gap: SPACING.md,
  },
  returnButton: {
    width: '100%',
  },
  returnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  returnText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
    marginLeft: SPACING.sm,
  },
  bypassButton: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  bypassText: {
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.4)',
  },
  noBypassText: {
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.3)',
    textAlign: 'center',
  },

  // Wait/Bypass UI
  waitContainer: {
    alignItems: 'center',
    width: '100%',
  },
  waitTitle: {
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.7)',
  },
  waitTimer: {
    fontSize: FONT_SIZES.display,
    fontWeight: '300',
    color: '#E8863A',
    marginVertical: SPACING.md,
  },
  waitMessage: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.5)',
    marginBottom: SPACING.lg,
  },
  cancelBypassButton: {
    paddingVertical: SPACING.md,
  },
  cancelBypassText: {
    fontSize: FONT_SIZES.body,
    color: BRAND.blue,
  },
  phraseContainer: {
    width: '100%',
    alignItems: 'center',
  },
  phraseTitle: {
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: SPACING.sm,
  },
  phraseTarget: {
    fontSize: FONT_SIZES.footnote,
    color: '#E8863A',
    fontStyle: 'italic',
    marginBottom: SPACING.lg,
  },
  phraseInputContainer: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
  },
  phraseInput: {
    fontSize: FONT_SIZES.body,
    color: '#fff',
    minHeight: 40,
  },
  phraseKeyboard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: SPACING.lg,
  },
  phraseKey: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 4,
  },
  phraseKeyText: {
    fontSize: 14,
    color: '#fff',
  },
  phraseSubmit: {
    backgroundColor: '#FF3B30',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.lg,
  },
  phraseSubmitText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
  },
  confirmBypass: {
    width: '100%',
    alignItems: 'center',
  },
  confirmTitle: {
    fontSize: FONT_SIZES.body,
    color: '#fff',
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  confirmPenalty: {
    fontSize: FONT_SIZES.subheadline,
    color: '#FF3B30',
    marginBottom: SPACING.lg,
  },
  confirmButtons: {
    width: '100%',
    gap: SPACING.md,
  },
  confirmYes: {
    backgroundColor: '#FF3B30',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
  },
  confirmYesText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
  },
  confirmNo: {
    backgroundColor: BRAND.blue,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
  },
  confirmNoText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
  },

  // Score Result
  scoreContainer: {
    flex: 1,
  },
  scoreGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  scoreTitle: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: '#fff',
    marginBottom: SPACING.xl,
  },
  scoreCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
  },
  scoreCircleGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreValue: {
    fontSize: 64,
    fontWeight: '800',
    color: '#fff',
  },
  scoreLabel: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.8)',
  },
  scoreGrade: {
    fontSize: 48,
    fontWeight: '900',
  },
  scoreMessage: {
    fontSize: FONT_SIZES.title3,
    color: '#fff',
    marginBottom: SPACING.xl,
  },
  scoreStats: {
    flexDirection: 'row',
    gap: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  scoreStat: {
    alignItems: 'center',
  },
  scoreStatValue: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: '#fff',
    marginTop: SPACING.sm,
  },
  scoreStatLabel: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.6)',
  },
  perfectBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,215,0,0.2)',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.xl,
  },
  perfectBadgeEmoji: {
    fontSize: 20,
    marginRight: SPACING.sm,
  },
  perfectBadgeText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#FFD700',
  },
  scoreCloseButton: {
    width: '100%',
  },
  scoreCloseGradient: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  scoreCloseText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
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
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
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
