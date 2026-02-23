/**
 * AvatarColorPicker — Profile color selector with initial letter preview
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SPACING, FONT_SIZES } from '../../constants/theme';

interface AvatarColorPickerProps {
  selectedColor: string;
  onSelectColor: (color: string) => void;
  initial: string;
}

const AVATAR_COLORS = [
  '#0D7C66', '#14A38B', '#E8863A', '#D4A017',
  '#34C759', '#4A8C6F', '#0A6E7A', '#095C4B',
];

export function AvatarColorPicker({ selectedColor, onSelectColor, initial }: AvatarColorPickerProps) {
  const displayInitial = (initial || '?').charAt(0).toUpperCase();

  return (
    <View style={styles.container}>
      {/* Large preview circle */}
      <View style={[styles.preview, { backgroundColor: selectedColor }]}>
        <Text style={styles.previewLetter}>{displayInitial}</Text>
      </View>

      <Text style={styles.hint}>Choose your profile color</Text>

      {/* Color swatches */}
      <View style={styles.swatchRow}>
        {AVATAR_COLORS.map((color) => {
          const isSelected = color === selectedColor;
          return (
            <TouchableOpacity
              key={color}
              onPress={() => onSelectColor(color)}
              style={[
                styles.swatch,
                { backgroundColor: color },
                isSelected && styles.swatchSelected,
              ]}
              activeOpacity={0.7}
            >
              {isSelected && <Text style={styles.swatchCheck}>✓</Text>}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  preview: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  previewLetter: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  hint: {
    fontSize: FONT_SIZES.footnote,
    color: '#64748B',
    marginBottom: SPACING.md,
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  swatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    transform: [{ scale: 1.15 }],
  },
  swatchCheck: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
