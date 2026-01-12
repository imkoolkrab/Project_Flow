import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Modal,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

interface DurationPickerProps {
  value: number;
  onChange: (minutes: number) => void;
  disabled?: boolean;
}

const PRESET_DURATIONS = [1, 5, 10, 15, 25, 45, 60];

export function DurationPicker({ value, onChange, disabled }: DurationPickerProps) {
  const [showCustom, setShowCustom] = useState(false);
  const [customValue, setCustomValue] = useState('');

  const handleSelect = (minutes: number) => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onChange(minutes);
  };

  const handleCustomPress = () => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCustomValue(value.toString());
    setShowCustom(true);
  };

  const handleCustomConfirm = () => {
    const num = parseInt(customValue, 10);
    if (num > 0 && num <= 180) {
      onChange(num);
    }
    setShowCustom(false);
  };

  const isCustomValue = !PRESET_DURATIONS.includes(value);

  return (
    <View style={styles.container}>
      {/* Preset durations */}
      <View style={styles.presetsRow}>
        {PRESET_DURATIONS.map(duration => {
          const isSelected = duration === value;
          return (
            <TouchableOpacity
              key={duration}
              style={[
                styles.presetButton,
                isSelected && styles.presetButtonSelected,
                disabled && styles.disabled,
              ]}
              onPress={() => handleSelect(duration)}
              disabled={disabled}
            >
              <Text
                style={[
                  styles.presetText,
                  isSelected && styles.presetTextSelected,
                ]}
              >
                {duration}
              </Text>
              <Text style={styles.presetUnit}>min</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Custom button */}
      <TouchableOpacity
        style={[
          styles.customButton,
          isCustomValue && styles.customButtonSelected,
          disabled && styles.disabled,
        ]}
        onPress={handleCustomPress}
        disabled={disabled}
      >
        <Text style={styles.customIcon}>⚙️</Text>
        <Text
          style={[
            styles.customText,
            isCustomValue && styles.customTextSelected,
          ]}
        >
          {isCustomValue ? `${value} min` : 'Custom'}
        </Text>
      </TouchableOpacity>

      {/* Custom input modal */}
      <Modal visible={showCustom} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Custom Duration</Text>
            <Text style={styles.modalSubtitle}>Enter minutes (1-180)</Text>
            
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={customValue}
                onChangeText={setCustomValue}
                keyboardType="number-pad"
                maxLength={3}
                autoFocus
                selectTextOnFocus
              />
              <Text style={styles.inputUnit}>minutes</Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => setShowCustom(false)}
              >
                <Text style={styles.modalButtonCancel}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={handleCustomConfirm}
              >
                <Text style={styles.modalButtonConfirm}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  presetButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.divider,
    alignItems: 'center',
    minWidth: 56,
  },
  presetButtonSelected: {
    backgroundColor: `${COLORS.tint}20`,
    borderColor: COLORS.tint,
  },
  presetText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  presetTextSelected: {
    color: COLORS.tint,
  },
  presetUnit: {
    fontSize: 10,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  customButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.divider,
    borderStyle: 'dashed',
  },
  customButtonSelected: {
    backgroundColor: `${COLORS.tint}20`,
    borderColor: COLORS.tint,
    borderStyle: 'solid',
  },
  customIcon: {
    fontSize: 16,
  },
  customText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  customTextSelected: {
    color: COLORS.tint,
  },
  disabled: {
    opacity: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalContent: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  modalSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  input: {
    fontSize: 48,
    fontWeight: '200',
    color: COLORS.textPrimary,
    textAlign: 'center',
    minWidth: 100,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.tint,
    paddingVertical: SPACING.sm,
  },
  inputUnit: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  modalButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  modalButtonPrimary: {
    backgroundColor: COLORS.tint,
  },
  modalButtonCancel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  modalButtonConfirm: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});