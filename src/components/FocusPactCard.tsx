/**
 * FocusPactCard — Commitment device UI components.
 *
 * Sub-components:
 * - CreatePactModal: goal, duration, stake form
 * - ActivePactWidget: compact HomeScreen card
 * - PactResultCelebration: win/loss animation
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
  TextInput,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';
import {
  FocusPactService,
  FocusPact,
  PactType,
  PACT_CONFIG,
} from '../services/focusPactService';

// ─── ActivePactWidget ───────────────────────────────────────────────────────

interface ActivePactWidgetProps {
  onCreatePact: () => void;
}

export function ActivePactWidget({ onCreatePact }: ActivePactWidgetProps) {
  const [pacts, setPacts] = useState<FocusPact[]>([]);

  useEffect(() => {
    FocusPactService.getActivePacts().then(setPacts).catch(() => {});
  }, []);

  if (pacts.length === 0) return null;

  return (
    <View style={s.widgetContainer}>
      <View style={s.widgetHeader}>
        <Text style={s.widgetTitle}>Active Pacts</Text>
        <TouchableOpacity onPress={onCreatePact}>
          <Text style={s.widgetAdd}>+ New</Text>
        </TouchableOpacity>
      </View>

      {pacts.map((pact) => {
        const progress = Math.min((pact.progressMinutes / pact.targetMinutes) * 100, 100);
        const config = PACT_CONFIG[pact.type];
        const hoursLeft = Math.max(0, Math.floor((pact.expiresAt - Date.now()) / (1000 * 60 * 60)));

        return (
          <View key={pact.id} style={s.pactRow}>
            <Text style={s.pactEmoji}>{config.emoji}</Text>
            <View style={s.pactInfo}>
              <Text style={s.pactGoal} numberOfLines={1}>{pact.goal}</Text>
              <View style={s.pactProgressBar}>
                <View style={[s.pactProgressFill, { width: `${progress}%` as any }]} />
              </View>
              <View style={s.pactMeta}>
                <Text style={s.pactProgress}>
                  {pact.progressMinutes}/{pact.targetMinutes} min
                </Text>
                <Text style={s.pactTime}>{hoursLeft}h left</Text>
              </View>
            </View>
            <View style={s.pactStake}>
              <Text style={s.pactStakeAmount}>{pact.stakeAmount}</Text>
              <Text style={s.pactStakeLabel}>at stake</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ─── CreatePactModal ────────────────────────────────────────────────────────

interface CreatePactModalProps {
  visible: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function CreatePactModal({ visible, onClose, onCreated }: CreatePactModalProps) {
  const [selectedType, setSelectedType] = useState<PactType>('daily');
  const [targetMinutes, setTargetMinutes] = useState('30');
  const [stakeAmount, setStakeAmount] = useState('');
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  const config = PACT_CONFIG[selectedType];

  const handleCreate = async () => {
    setError('');
    setCreating(true);

    const mins = parseInt(targetMinutes) || 30;
    const stake = parseInt(stakeAmount) || config.minStake;

    const result = await FocusPactService.createPact(selectedType, mins, stake);
    setCreating(false);

    if (result.success) {
      onCreated();
      onClose();
    } else {
      setError(result.error || 'Failed to create pact');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={s.modalOverlay}>
        <View style={s.modalCard}>
          <Text style={s.modalTitle}>Create Focus Pact</Text>
          <Text style={s.modalSubtitle}>Stake coins on your commitment</Text>

          {/* Pact type selector */}
          <View style={s.typeRow}>
            {(Object.keys(PACT_CONFIG) as PactType[]).map((type) => {
              const cfg = PACT_CONFIG[type];
              const isSelected = type === selectedType;
              return (
                <TouchableOpacity
                  key={type}
                  style={[s.typeBtn, isSelected && s.typeBtnSelected]}
                  onPress={() => {
                    setSelectedType(type);
                    setStakeAmount(String(cfg.minStake));
                  }}
                >
                  <Text style={s.typeEmoji}>{cfg.emoji}</Text>
                  <Text style={[s.typeLabel, isSelected && s.typeLabelSelected]}>{cfg.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Target minutes */}
          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Target Minutes</Text>
            <TextInput
              style={s.input}
              value={targetMinutes}
              onChangeText={setTargetMinutes}
              keyboardType="number-pad"
              placeholder="30"
              placeholderTextColor={COLORS.textTertiary}
            />
          </View>

          {/* Stake amount */}
          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Stake (min {config.minStake} coins)</Text>
            <TextInput
              style={s.input}
              value={stakeAmount}
              onChangeText={setStakeAmount}
              keyboardType="number-pad"
              placeholder={String(config.minStake)}
              placeholderTextColor={COLORS.textTertiary}
            />
          </View>

          <Text style={s.returnText}>
            Win: get {(parseInt(stakeAmount) || config.minStake) * 2} coins back
          </Text>

          {error ? <Text style={s.errorText}>{error}</Text> : null}

          <TouchableOpacity
            style={s.createBtn}
            onPress={handleCreate}
            disabled={creating}
            activeOpacity={0.8}
          >
            <Text style={s.createBtnText}>
              {creating ? 'Creating...' : 'Commit & Stake'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.cancelBtn} onPress={onClose}>
            <Text style={s.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ─── Styles ─────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  // Widget
  widgetContainer: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  widgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  widgetTitle: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  widgetAdd: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: BRAND.blue,
  },
  pactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    gap: SPACING.sm,
  },
  pactEmoji: {
    fontSize: 24,
  },
  pactInfo: {
    flex: 1,
  },
  pactGoal: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  pactProgressBar: {
    height: 4,
    backgroundColor: COLORS.subtle,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  pactProgressFill: {
    height: '100%',
    backgroundColor: BRAND.blue,
    borderRadius: 2,
  },
  pactMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pactProgress: {
    fontSize: 10,
    color: COLORS.textTertiary,
  },
  pactTime: {
    fontSize: 10,
    color: COLORS.textTertiary,
  },
  pactStake: {
    alignItems: 'center',
    backgroundColor: `${BRAND.gold}15`,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  pactStakeAmount: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '700',
    color: BRAND.gold,
  },
  pactStakeLabel: {
    fontSize: 8,
    color: COLORS.textTertiary,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    width: '100%',
    maxWidth: 380,
  },
  modalTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  typeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  typeBtn: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.subtle,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  typeBtnSelected: {
    borderColor: BRAND.blue,
    backgroundColor: `${BRAND.blue}10`,
  },
  typeEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  typeLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  typeLabelSelected: {
    color: BRAND.blue,
  },
  inputGroup: {
    marginBottom: SPACING.md,
  },
  inputLabel: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    fontSize: FONT_SIZES.body,
    color: COLORS.textPrimary,
  },
  returnText: {
    fontSize: FONT_SIZES.subheadline,
    color: '#34C759',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  errorText: {
    fontSize: FONT_SIZES.caption1,
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  createBtn: {
    backgroundColor: BRAND.blue,
    paddingVertical: 14,
    borderRadius: RADIUS.button,
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  createBtnText: {
    color: '#FFF',
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
  },
  cancelBtn: {
    paddingVertical: SPACING.sm,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textTertiary,
  },
});
