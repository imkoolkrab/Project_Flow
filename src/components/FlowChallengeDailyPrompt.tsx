/**
 * FlowChallengeDailyPrompt — Daily mission card for HomeScreen.
 * Shows today's mission, progress, XP reward, and CTA.
 */
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';
import { FlowChallengeMission, ChallengePhase } from '../services/flowChallengeService';

interface FlowChallengeDailyPromptProps {
  mission: FlowChallengeMission;
  currentDay: number;
  completedCount: number;
  isCompleted: boolean;
  onStartMission: () => void;
  onViewChallenge: () => void;
}

const PHASE_COLORS: Record<ChallengePhase, string> = {
  discovery: '#3B82F6',
  building: '#F59E0B',
  mastery: '#0D7C66',
};

const PHASE_LABELS: Record<ChallengePhase, string> = {
  discovery: 'Discovery',
  building: 'Building',
  mastery: 'Mastery',
};

export function FlowChallengeDailyPrompt({
  mission,
  currentDay,
  completedCount,
  isCompleted,
  onStartMission,
  onViewChallenge,
}: FlowChallengeDailyPromptProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const phaseColor = PHASE_COLORS[mission.phase];

  useEffect(() => {
    if (!isCompleted) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.03,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    }
  }, [isCompleted, pulseAnim]);

  return (
    <Animated.View style={{ transform: [{ scale: isCompleted ? 1 : pulseAnim }] }}>
      <TouchableOpacity
        style={[s.card, { borderColor: `${phaseColor}30` }]}
        onPress={isCompleted ? onViewChallenge : onStartMission}
        activeOpacity={0.85}
      >
        {/* Header */}
        <View style={s.header}>
          <View style={s.headerLeft}>
            <View style={[s.phaseBadge, { backgroundColor: `${phaseColor}15` }]}>
              <Text style={[s.phaseText, { color: phaseColor }]}>
                {PHASE_LABELS[mission.phase]}
              </Text>
            </View>
            <Text style={s.dayLabel}>Day {currentDay}/21</Text>
          </View>
          <View style={[s.xpBadge, { backgroundColor: `${phaseColor}15` }]}>
            <Text style={[s.xpText, { color: phaseColor }]}>+{mission.xpReward} XP</Text>
          </View>
        </View>

        {/* Mission Content */}
        <View style={s.content}>
          <Text style={s.icon}>{isCompleted ? '✅' : mission.icon}</Text>
          <View style={s.textContent}>
            <Text style={[s.title, isCompleted && s.titleCompleted]}>
              {mission.title}
            </Text>
            <Text style={s.description}>{mission.description}</Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={s.progressContainer}>
          <View style={s.progressTrack}>
            <View
              style={[
                s.progressFill,
                {
                  width: `${(completedCount / 21) * 100}%`,
                  backgroundColor: phaseColor,
                },
              ]}
            />
          </View>
          <Text style={s.progressLabel}>{completedCount}/21 missions</Text>
        </View>

        {/* CTA */}
        {!isCompleted ? (
          <View style={[s.ctaButton, { backgroundColor: phaseColor }]}>
            <Text style={s.ctaText}>Start Mission</Text>
          </View>
        ) : (
          <View style={s.completedBar}>
            <Text style={s.completedText}>Mission Complete!</Text>
            <Text style={s.viewAllText}>View Challenge →</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: { elevation: 3 },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  phaseBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  phaseText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dayLabel: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
    fontWeight: '600',
  },
  xpBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  xpText: {
    fontSize: 11,
    fontWeight: '700',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  icon: {
    fontSize: 32,
  },
  textContent: {
    flex: 1,
  },
  title: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  description: {
    fontSize: FONT_SIZES.footnote,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  progressContainer: {
    marginBottom: SPACING.sm,
  },
  progressTrack: {
    height: 4,
    backgroundColor: COLORS.subtle,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressLabel: {
    fontSize: 10,
    color: COLORS.textTertiary,
    fontWeight: '500',
  },
  ctaButton: {
    paddingVertical: 10,
    borderRadius: RADIUS.button,
    alignItems: 'center',
  },
  ctaText: {
    color: '#FFF',
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '700',
  },
  completedBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  completedText: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: COLORS.success,
  },
  viewAllText: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: COLORS.tint,
  },
});
