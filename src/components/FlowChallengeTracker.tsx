/**
 * FlowChallengeTracker — 21-day calendar grid.
 * 3 rows × 7 columns, color-coded by phase.
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from '../constants/theme';
import {
  flowChallengeService,
  FlowChallengeMission,
  ChallengePhase,
} from '../services/flowChallengeService';

interface FlowChallengeTrackerProps {
  currentDay: number;
  completedMissions: string[];
  missedDays: number[];
  onDayPress?: (mission: FlowChallengeMission) => void;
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

export function FlowChallengeTracker({
  currentDay,
  completedMissions,
  missedDays,
  onDayPress,
}: FlowChallengeTrackerProps) {
  const [selectedMission, setSelectedMission] = useState<FlowChallengeMission | null>(null);
  const missions = flowChallengeService.getAllMissions();

  const handleDayPress = (mission: FlowChallengeMission) => {
    setSelectedMission(mission);
    onDayPress?.(mission);
  };

  const renderDay = (day: number) => {
    const mission = missions.find((m) => m.day === day);
    if (!mission) return <View key={day} style={s.dayCell} />;

    const isCompleted = completedMissions.includes(mission.id);
    const isMissed = missedDays.includes(day);
    const isToday = day === currentDay;
    const isFuture = day > currentDay;
    const phaseColor = PHASE_COLORS[mission.phase];

    return (
      <TouchableOpacity
        key={day}
        style={[
          s.dayCell,
          isCompleted && { backgroundColor: phaseColor },
          isMissed && s.dayCellMissed,
          isToday && !isCompleted && { borderColor: phaseColor, borderWidth: 2 },
          isFuture && s.dayCellFuture,
        ]}
        onPress={() => handleDayPress(mission)}
        activeOpacity={0.7}
        accessibilityLabel={`Day ${day}: ${mission.title}${isCompleted ? ', completed' : isMissed ? ', missed' : ''}`}
      >
        {isCompleted ? (
          <Text style={s.dayCheckmark}>✓</Text>
        ) : (
          <Text
            style={[
              s.dayNumber,
              isToday && { color: phaseColor, fontWeight: '800' },
              isMissed && s.dayNumberMissed,
              isFuture && s.dayNumberFuture,
            ]}
          >
            {day}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  const renderPhaseRow = (phase: ChallengePhase, startDay: number) => (
    <View key={phase}>
      <View style={s.phaseHeader}>
        <View style={[s.phaseDot, { backgroundColor: PHASE_COLORS[phase] }]} />
        <Text style={s.phaseLabel}>{PHASE_LABELS[phase]}</Text>
      </View>
      <View style={s.weekRow}>
        {Array.from({ length: 7 }, (_, i) => renderDay(startDay + i))}
      </View>
    </View>
  );

  return (
    <View style={s.container}>
      {renderPhaseRow('discovery', 1)}
      {renderPhaseRow('building', 8)}
      {renderPhaseRow('mastery', 15)}

      {/* Day Detail Modal */}
      <Modal transparent visible={!!selectedMission} animationType="fade">
        <TouchableOpacity
          style={s.modalOverlay}
          activeOpacity={1}
          onPress={() => setSelectedMission(null)}
        >
          <View style={s.modalCard}>
            {selectedMission && (
              <>
                <Text style={s.modalIcon}>{selectedMission.icon}</Text>
                <Text style={s.modalTitle}>
                  Day {selectedMission.day}: {selectedMission.title}
                </Text>
                <Text style={s.modalDescription}>
                  {selectedMission.description}
                </Text>
                <View style={s.modalMeta}>
                  <Text style={s.modalXP}>+{selectedMission.xpReward} XP</Text>
                  {completedMissions.includes(selectedMission.id) && (
                    <View style={s.modalCompletedBadge}>
                      <Text style={s.modalCompletedText}>Completed</Text>
                    </View>
                  )}
                </View>
                {selectedMission.featureUnlock && (
                  <Text style={s.modalUnlock}>
                    Unlocks: {selectedMission.featureUnlock}
                  </Text>
                )}
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  phaseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  phaseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  phaseLabel: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  weekRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: SPACING.xs,
  },
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 44,
  },
  dayCellMissed: {
    backgroundColor: `${COLORS.warning}15`,
  },
  dayCellFuture: {
    backgroundColor: COLORS.subtle,
    opacity: 0.5,
  },
  dayNumber: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  dayNumberMissed: {
    color: COLORS.warning,
    textDecorationLine: 'line-through',
  },
  dayNumberFuture: {
    color: COLORS.textTertiary,
  },
  dayCheckmark: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFF',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    maxWidth: 320,
    width: '100%',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 24,
      },
      android: { elevation: 12 },
    }),
  },
  modalIcon: {
    fontSize: 40,
    marginBottom: SPACING.sm,
  },
  modalTitle: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  modalDescription: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.md,
  },
  modalMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  modalXP: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '700',
    color: COLORS.tint,
  },
  modalCompletedBadge: {
    backgroundColor: `${COLORS.success}15`,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  modalCompletedText: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: COLORS.success,
  },
  modalUnlock: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.tint,
    fontStyle: 'italic',
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
});
