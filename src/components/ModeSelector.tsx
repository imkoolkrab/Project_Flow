import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { FocusModeConfig } from '../types';

interface ModeSelectorProps {
  modes: FocusModeConfig[];
  selectedMode: FocusModeConfig;
  onSelect: (mode: FocusModeConfig) => void;
  disabled?: boolean;
}

export function ModeSelector({
  modes,
  selectedMode,
  onSelect,
  disabled = false,
}: ModeSelectorProps) {
  const handleSelect = (mode: FocusModeConfig) => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect(mode);
  };

  return (
    <View style={styles.container}>
      {modes.map(mode => {
        const isSelected = mode.id === selectedMode.id;
        return (
          <TouchableOpacity
            key={mode.id}
            style={[
              styles.modeButton,
              isSelected && styles.modeButtonSelected,
              disabled && styles.disabled,
            ]}
            onPress={() => handleSelect(mode)}
            activeOpacity={0.7}
            disabled={disabled}
          >
            <Text style={styles.modeIcon}>{mode.icon}</Text>
            <Text style={[styles.modeName, isSelected && styles.modeNameSelected]}>
              {mode.name}
            </Text>
            <Text style={styles.modeDuration}>{mode.duration}m</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  modeButton: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  modeButtonSelected: {
    backgroundColor: `${COLORS.tint}20`,
    borderColor: COLORS.tint,
  },
  disabled: {
    opacity: 0.5,
  },
  modeIcon: {
    fontSize: 24,
    marginBottom: SPACING.xs,
  },
  modeName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  modeNameSelected: {
    color: COLORS.tint,
  },
  modeDuration: {
    fontSize: 11,
    color: COLORS.textTertiary,
  },
});