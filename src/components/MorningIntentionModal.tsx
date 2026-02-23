/**
 * MorningIntentionModal — Daily intention setting UI.
 *
 * Sub-components:
 * - IntentionPromptModal: guided prompt "What will you focus on today?"
 * - IntentionWidget: compact HomeScreen card showing today's intention
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';
import { MorningRitualService, MorningIntention } from '../services/morningRitualService';

// ─── IntentionPromptModal ───────────────────────────────────────────────────

interface IntentionPromptModalProps {
  visible: boolean;
  onDismiss: () => void;
  onSet: (intention: MorningIntention) => void;
}

export function IntentionPromptModal({ visible, onDismiss, onSet }: IntentionPromptModalProps) {
  const [text, setText] = useState('');
  const [duration, setDuration] = useState(25);

  const handleSet = async () => {
    if (!text.trim()) return;
    const intention = await MorningRitualService.setIntention(text.trim(), duration);
    onSet(intention);
    setText('');
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={s.overlay}>
        <View style={s.card}>
          <Text style={s.sunEmoji}>☀️</Text>
          <Text style={s.title}>Good Morning!</Text>
          <Text style={s.subtitle}>What will you focus on today?</Text>

          <TextInput
            style={s.input}
            placeholder="e.g., Finish the project report"
            placeholderTextColor={COLORS.textTertiary}
            value={text}
            onChangeText={setText}
            multiline
            maxLength={120}
            autoFocus
          />

          <View style={s.durationRow}>
            {[15, 25, 45, 60].map((d) => (
              <TouchableOpacity
                key={d}
                style={[s.durChip, duration === d && s.durChipActive]}
                onPress={() => setDuration(d)}
              >
                <Text style={[s.durText, duration === d && s.durTextActive]}>
                  {d}m
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={s.setBtn} onPress={handleSet} activeOpacity={0.8}>
            <Text style={s.setBtnText}>Set Intention</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.skipBtn} onPress={onDismiss}>
            <Text style={s.skipText}>Skip Today</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ─── IntentionWidget ────────────────────────────────────────────────────────

interface IntentionWidgetProps {
  intention: MorningIntention;
  onPress?: () => void;
}

export function IntentionWidget({ intention, onPress }: IntentionWidgetProps) {
  const isComplete = !!intention.completedAt;

  return (
    <TouchableOpacity
      style={[s.widget, isComplete && s.widgetComplete]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={s.widgetEmoji}>{isComplete ? '✅' : '🎯'}</Text>
      <View style={s.widgetText}>
        <Text style={s.widgetLabel}>Today's Intention</Text>
        <Text style={[s.widgetIntention, isComplete && s.widgetIntentionDone]} numberOfLines={1}>
          {intention.intention}
        </Text>
      </View>
      {!isComplete && (
        <View style={s.widgetDuration}>
          <Text style={s.widgetDurText}>{intention.targetMinutes}m</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ─── Styles ─────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 20 },
      android: { elevation: 12 },
    }),
  },
  sunEmoji: { fontSize: 48, marginBottom: SPACING.sm },
  title: { fontSize: FONT_SIZES.title3, fontWeight: '700', color: COLORS.textPrimary },
  subtitle: { fontSize: FONT_SIZES.subheadline, color: COLORS.textSecondary, marginBottom: SPACING.lg },
  input: {
    width: '100%',
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.body,
    color: COLORS.textPrimary,
    minHeight: 60,
    textAlignVertical: 'top',
    marginBottom: SPACING.md,
  },
  durationRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  durChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.subtle,
  },
  durChipActive: { backgroundColor: BRAND.blue },
  durText: { fontSize: FONT_SIZES.subheadline, fontWeight: '600', color: COLORS.textSecondary },
  durTextActive: { color: '#FFF' },
  setBtn: {
    backgroundColor: BRAND.blue,
    paddingVertical: 14,
    borderRadius: RADIUS.button,
    width: '100%',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  setBtnText: { color: '#FFF', fontSize: FONT_SIZES.headline, fontWeight: '700' },
  skipBtn: { padding: SPACING.sm },
  skipText: { fontSize: FONT_SIZES.subheadline, color: COLORS.textTertiary },

  // Widget
  widget: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: `${BRAND.blue}20`,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  widgetComplete: { borderColor: '#34C75930', backgroundColor: '#34C75908' },
  widgetEmoji: { fontSize: 22, marginRight: SPACING.sm },
  widgetText: { flex: 1 },
  widgetLabel: { fontSize: 10, fontWeight: '600', color: COLORS.textTertiary, textTransform: 'uppercase', letterSpacing: 0.5 },
  widgetIntention: { fontSize: FONT_SIZES.subheadline, fontWeight: '600', color: COLORS.textPrimary, marginTop: 2 },
  widgetIntentionDone: { textDecorationLine: 'line-through', color: COLORS.textTertiary },
  widgetDuration: { backgroundColor: `${BRAND.blue}15`, paddingHorizontal: 8, paddingVertical: 4, borderRadius: RADIUS.full },
  widgetDurText: { fontSize: 11, fontWeight: '700', color: BRAND.blue },
});
