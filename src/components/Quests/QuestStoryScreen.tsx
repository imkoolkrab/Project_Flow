/**
 * Quest Story Screen - Narrative-driven quest UI
 *
 * Features:
 * - Comic/manga-style story panels
 * - Character dialogues with animations
 * - Chapter progression
 * - Reward previews
 * - Quest completion celebrations
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Animated,
  ImageBackground,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, RADIUS, FONT_SIZES, SHADOWS } from '../../constants/theme';
import {
  FocusQuestsService,
  type Quest,
  type QuestChapter,
  type QuestProgress,
  QUEST_CHARACTERS,
  STORY_QUESTS,
} from '../../services/focusQuestsService';

const { width, height } = Dimensions.get('window');

interface QuestStoryScreenProps {
  questId?: string;
  onClose: () => void;
  onStartChapter: (quest: Quest, chapter: QuestChapter) => void;
}

export function QuestStoryScreen({ questId, onClose, onStartChapter }: QuestStoryScreenProps) {
  const [selectedQuest, setSelectedQuest] = useState<Quest | null>(null);
  const [progress, setProgress] = useState<QuestProgress | null>(null);
  const [showChapterDetail, setShowChapterDetail] = useState<QuestChapter | null>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    loadQuest();
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [questId]);

  const loadQuest = async () => {
    const quest = questId
      ? STORY_QUESTS.find(q => q.id === questId)
      : STORY_QUESTS[0];

    if (quest) {
      setSelectedQuest(quest);
      const questProgress = await FocusQuestsService.getQuestProgress(quest.id);
      setProgress(questProgress);
    }
  };

  if (!selectedQuest) return null;

  const character = QUEST_CHARACTERS[selectedQuest.characterId];
  const currentChapterIndex = progress?.currentChapter || 0;

  return (
    <View style={styles.container}>
      {/* Background */}
      <LinearGradient
        colors={['#0f0c29', '#302b63', '#24243e']}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Ionicons name="close" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.questTitle}>{selectedQuest.title}</Text>
          <Text style={styles.questSubtitle}>
            Chapter {currentChapterIndex + 1} of {selectedQuest.chapters.length}
          </Text>
        </View>
        <View style={styles.headerRight} />
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Story Banner */}
        <Animated.View
          style={[
            styles.storyBanner,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <LinearGradient
            colors={[character.color, character.color + '80']}
            style={styles.bannerGradient}
          >
            {/* Character */}
            <View style={styles.characterContainer}>
              <Text style={styles.characterEmoji}>{character.avatar}</Text>
              <View style={styles.characterInfo}>
                <Text style={styles.characterName}>{character.name}</Text>
                <Text style={styles.characterTitle}>{character.title}</Text>
              </View>
            </View>

            {/* Story Intro */}
            <View style={styles.storyIntro}>
              <Text style={styles.storyNarration}>
                "{selectedQuest.description}"
              </Text>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${((currentChapterIndex) / selectedQuest.chapters.length) * 100}%`,
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>
                {Math.round((currentChapterIndex / selectedQuest.chapters.length) * 100)}% Complete
              </Text>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Chapters */}
        <View style={styles.chaptersSection}>
          <Text style={styles.sectionTitle}>Story Chapters</Text>

          {selectedQuest.chapters.map((chapter, index) => {
            const isCompleted = index < currentChapterIndex;
            const isCurrent = index === currentChapterIndex;
            const isLocked = index > currentChapterIndex;

            return (
              <ChapterCard
                key={chapter.id}
                chapter={chapter}
                index={index}
                isCompleted={isCompleted}
                isCurrent={isCurrent}
                isLocked={isLocked}
                characterColor={character.color}
                onPress={() => {
                  if (!isLocked) {
                    setShowChapterDetail(chapter);
                  }
                }}
              />
            );
          })}
        </View>

        {/* Rewards Preview */}
        <View style={styles.rewardsSection}>
          <Text style={styles.sectionTitle}>Quest Rewards</Text>
          <View style={styles.rewardsGrid}>
            {selectedQuest.rewards.map((reward, index) => (
              <View key={index} style={styles.rewardItem}>
                <View style={[styles.rewardIcon, { backgroundColor: character.color + '30' }]}>
                  <Text style={styles.rewardEmoji}>
                    {reward.type === 'xp' ? '⭐' :
                      reward.type === 'badge' ? '🏆' :
                      reward.type === 'coins' ? '🪙' :
                      reward.type === 'theme' ? '🎨' : '🎁'}
                  </Text>
                </View>
                <Text style={styles.rewardLabel}>
                  {reward.type === 'xp' ? `${reward.amount} XP` :
                    reward.type === 'coins' ? `${reward.amount} Coins` :
                    reward.value || reward.type}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Chapter Detail Modal */}
      {showChapterDetail && (
        <ChapterDetailModal
          chapter={showChapterDetail}
          character={character}
          quest={selectedQuest}
          onClose={() => setShowChapterDetail(null)}
          onStart={() => {
            setShowChapterDetail(null);
            onStartChapter(selectedQuest, showChapterDetail);
          }}
        />
      )}
    </View>
  );
}

interface ChapterCardProps {
  chapter: QuestChapter;
  index: number;
  isCompleted: boolean;
  isCurrent: boolean;
  isLocked: boolean;
  characterColor: string;
  onPress: () => void;
}

function ChapterCard({
  chapter,
  index,
  isCompleted,
  isCurrent,
  isLocked,
  characterColor,
  onPress,
}: ChapterCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          styles.chapterCard,
          isCompleted && styles.chapterCardCompleted,
          isCurrent && [styles.chapterCardCurrent, { borderColor: characterColor }],
          isLocked && styles.chapterCardLocked,
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isLocked}
        activeOpacity={0.8}
      >
        {/* Chapter Number */}
        <View
          style={[
            styles.chapterNumber,
            isCompleted && { backgroundColor: '#34C759' },
            isCurrent && { backgroundColor: characterColor },
            isLocked && { backgroundColor: '#3A3A3C' },
          ]}
        >
          {isCompleted ? (
            <Ionicons name="checkmark" size={20} color="#FFFFFF" />
          ) : isLocked ? (
            <Ionicons name="lock-closed" size={16} color="#8E8E93" />
          ) : (
            <Text style={styles.chapterNumberText}>{index + 1}</Text>
          )}
        </View>

        {/* Chapter Content */}
        <View style={styles.chapterContent}>
          <Text
            style={[
              styles.chapterTitle,
              isLocked && styles.chapterTitleLocked,
            ]}
          >
            {chapter.title}
          </Text>
          <Text
            style={[
              styles.chapterDescription,
              isLocked && styles.chapterDescriptionLocked,
            ]}
            numberOfLines={2}
          >
            {isLocked ? 'Complete previous chapters to unlock' : chapter.storyText}
          </Text>

          {/* Requirements */}
          {!isLocked && (
            <View style={styles.chapterRequirements}>
              <View style={styles.requirementBadge}>
                <Ionicons name="time" size={12} color={COLORS.tint} />
                <Text style={styles.requirementText}>
                  {chapter.requirements.focusMinutes} min
                </Text>
              </View>
              {chapter.requirements.sessionsCount && (
                <View style={styles.requirementBadge}>
                  <Ionicons name="flame" size={12} color="#E8863A" />
                  <Text style={styles.requirementText}>
                    {chapter.requirements.sessionsCount} sessions
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>

        {/* Arrow */}
        {!isLocked && (
          <View style={styles.chapterArrow}>
            <Ionicons
              name="chevron-forward"
              size={24}
              color={isCurrent ? characterColor : COLORS.textSecondary}
            />
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

interface ChapterDetailModalProps {
  chapter: QuestChapter;
  character: typeof QUEST_CHARACTERS[keyof typeof QUEST_CHARACTERS];
  quest: Quest;
  onClose: () => void;
  onStart: () => void;
}

function ChapterDetailModal({
  chapter,
  character,
  quest,
  onClose,
  onStart,
}: ChapterDetailModalProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  };

  return (
    <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
      <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
      <TouchableOpacity
        style={StyleSheet.absoluteFill}
        onPress={handleClose}
        activeOpacity={1}
      />

      <Animated.View
        style={[
          styles.modalContent,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        {/* Character Speech Bubble */}
        <View style={styles.speechBubble}>
          <View style={[styles.characterBubble, { backgroundColor: character.color }]}>
            <Text style={styles.bubbleEmoji}>{character.avatar}</Text>
          </View>
          <View style={styles.bubbleContent}>
            <Text style={styles.bubbleTitle}>{chapter.title}</Text>
            <Text style={styles.bubbleText}>"{chapter.storyText}"</Text>
          </View>
        </View>

        {/* Chapter Objectives */}
        <View style={styles.objectivesContainer}>
          <Text style={styles.objectivesTitle}>Chapter Objectives</Text>

          <View style={styles.objectiveItem}>
            <View style={[styles.objectiveIcon, { backgroundColor: character.color }]}>
              <Ionicons name="time" size={16} color="#FFFFFF" />
            </View>
            <View style={styles.objectiveText}>
              <Text style={styles.objectiveLabel}>Focus Time</Text>
              <Text style={styles.objectiveValue}>
                {chapter.requirements.focusMinutes} minutes
              </Text>
            </View>
          </View>

          {chapter.requirements.sessionsCount && (
            <View style={styles.objectiveItem}>
              <View style={[styles.objectiveIcon, { backgroundColor: '#E8863A' }]}>
                <Ionicons name="flame" size={16} color="#FFFFFF" />
              </View>
              <View style={styles.objectiveText}>
                <Text style={styles.objectiveLabel}>Sessions Required</Text>
                <Text style={styles.objectiveValue}>
                  {chapter.requirements.sessionsCount} sessions
                </Text>
              </View>
            </View>
          )}

          {chapter.requirements.streakDays && (
            <View style={styles.objectiveItem}>
              <View style={[styles.objectiveIcon, { backgroundColor: '#14A38B' }]}>
                <Ionicons name="calendar" size={16} color="#FFFFFF" />
              </View>
              <View style={styles.objectiveText}>
                <Text style={styles.objectiveLabel}>Streak Required</Text>
                <Text style={styles.objectiveValue}>
                  {chapter.requirements.streakDays} days
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Chapter Rewards */}
        <View style={styles.chapterRewardsContainer}>
          <Text style={styles.chapterRewardsTitle}>Chapter Rewards</Text>
          <View style={styles.chapterRewardsRow}>
            {chapter.rewards.map((reward, index) => (
              <View key={index} style={styles.chapterRewardBadge}>
                <Text style={styles.chapterRewardEmoji}>
                  {reward.type === 'xp' ? '⭐' : '🪙'}
                </Text>
                <Text style={styles.chapterRewardText}>
                  +{reward.amount}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.modalActions}>
          <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
            <Text style={styles.cancelButtonText}>Later</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.startButton, { backgroundColor: character.color }]}
            onPress={onStart}
          >
            <Ionicons name="play" size={20} color="#FFFFFF" />
            <Text style={styles.startButtonText}>Begin Chapter</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: 60,
    paddingBottom: SPACING.md,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  questTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  questSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  headerRight: {
    width: 44,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  storyBanner: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.large,
  },
  bannerGradient: {
    padding: SPACING.lg,
  },
  characterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  characterEmoji: {
    fontSize: 48,
    marginRight: SPACING.md,
  },
  characterInfo: {
    flex: 1,
  },
  characterName: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  characterTitle: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  storyIntro: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  storyNarration: {
    fontSize: FONT_SIZES.md,
    fontStyle: 'italic',
    color: '#FFFFFF',
    lineHeight: 24,
  },
  progressContainer: {
    marginTop: SPACING.sm,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
  },
  progressText: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  chaptersSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: SPACING.md,
  },
  chapterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  chapterCardCompleted: {
    backgroundColor: 'rgba(52, 199, 89, 0.15)',
  },
  chapterCardCurrent: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  chapterCardLocked: {
    opacity: 0.5,
  },
  chapterNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  chapterNumberText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  chapterContent: {
    flex: 1,
  },
  chapterTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  chapterTitleLocked: {
    color: '#8E8E93',
  },
  chapterDescription: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.7)',
    lineHeight: 18,
  },
  chapterDescriptionLocked: {
    color: '#636366',
  },
  chapterRequirements: {
    flexDirection: 'row',
    marginTop: SPACING.sm,
    gap: SPACING.sm,
  },
  requirementBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  requirementText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  chapterArrow: {
    marginLeft: SPACING.sm,
  },
  rewardsSection: {
    paddingHorizontal: SPACING.lg,
  },
  rewardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  rewardItem: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    minWidth: (width - SPACING.lg * 2 - SPACING.sm * 2) / 3,
  },
  rewardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  rewardEmoji: {
    fontSize: 24,
  },
  rewardLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  // Modal styles
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalContent: {
    backgroundColor: '#1C1C1E',
    borderRadius: RADIUS.xl,
    width: '100%',
    maxWidth: 400,
    overflow: 'hidden',
  },
  speechBubble: {
    flexDirection: 'row',
    padding: SPACING.lg,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  characterBubble: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleEmoji: {
    fontSize: 32,
  },
  bubbleContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  bubbleTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  bubbleText: {
    fontSize: FONT_SIZES.sm,
    fontStyle: 'italic',
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 20,
  },
  objectivesContainer: {
    padding: SPACING.lg,
  },
  objectivesTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: SPACING.md,
  },
  objectiveItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  objectiveIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  objectiveText: {
    flex: 1,
  },
  objectiveLabel: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.6)',
  },
  objectiveValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  chapterRewardsContainer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  chapterRewardsTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
    marginBottom: SPACING.sm,
  },
  chapterRewardsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  chapterRewardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 4,
  },
  chapterRewardEmoji: {
    fontSize: 16,
  },
  chapterRewardText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalActions: {
    flexDirection: 'row',
    padding: SPACING.lg,
    gap: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  startButton: {
    flex: 2,
    flexDirection: 'row',
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  startButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default QuestStoryScreen;
