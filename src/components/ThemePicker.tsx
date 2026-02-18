import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, SafeAreaView } from 'react-native';
import { APP_THEMES, AppTheme, BRAND, SPACING, RADIUS, FONT_SIZES } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface ThemePickerProps {
  visible: boolean;
  selectedThemeId: string;
  onSelect: (themeId: string) => void;
  onClose: () => void;
}

function ThemeCard({
  theme,
  isSelected,
  onSelect,
}: {
  theme: AppTheme;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <TouchableOpacity
      style={[
        styles.themeCard,
        isSelected && { borderColor: theme.brand.blue, borderWidth: 2.5 },
      ]}
      onPress={onSelect}
      activeOpacity={0.7}
    >
      {/* Color Preview */}
      <View style={styles.previewRow}>
        <View
          style={[
            styles.previewSwatch,
            { backgroundColor: theme.preview[0], borderTopLeftRadius: 12 },
          ]}
        />
        <View
          style={[
            styles.previewSwatch,
            { backgroundColor: theme.preview[1], borderTopRightRadius: 12 },
          ]}
        />
      </View>

      {/* Gradient bar */}
      <View style={styles.gradientBar}>
        <View
          style={[
            styles.gradientHalf,
            { backgroundColor: theme.brand.gradientStart },
          ]}
        />
        <View
          style={[
            styles.gradientHalf,
            { backgroundColor: theme.brand.gradientEnd },
          ]}
        />
      </View>

      {/* Info */}
      <View style={styles.themeInfo}>
        <View style={styles.themeHeader}>
          <Text style={styles.themeName}>{theme.name}</Text>
          {isSelected && (
            <Ionicons name="checkmark-circle" size={20} color={theme.brand.blue} />
          )}
        </View>
        <Text style={styles.themeDescription}>{theme.description}</Text>
      </View>
    </TouchableOpacity>
  );
}

export function ThemePicker({ visible, selectedThemeId, onSelect, onClose }: ThemePickerProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>App Theme</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <View style={styles.closeCircle}>
              <Ionicons name="close" size={18} color="#8E8E93" />
            </View>
          </TouchableOpacity>
        </View>

        <Text style={styles.subtitle}>Choose a color theme for your Flow experience</Text>

        {/* Theme Grid */}
        <View style={styles.grid}>
          {APP_THEMES.map((theme) => (
            <ThemeCard
              key={theme.id}
              theme={theme}
              isSelected={selectedThemeId === theme.id}
              onSelect={() => {
                onSelect(theme.id);
                onClose();
              }}
            />
          ))}
        </View>

        {/* Hint */}
        <Text style={styles.hint}>
          Theme colors apply to buttons, accents, and gradients throughout the app.
          Light/dark mode works independently with any theme.
        </Text>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  title: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '700',
    color: '#000',
  },
  closeButton: {
    padding: 4,
  },
  closeCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(118, 118, 128, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    fontSize: FONT_SIZES.subheadline,
    color: '#3C3C43',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.lg,
    gap: 12,
  },
  themeCard: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(60, 60, 67, 0.12)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  previewRow: {
    flexDirection: 'row',
    height: 60,
  },
  previewSwatch: {
    flex: 1,
  },
  gradientBar: {
    flexDirection: 'row',
    height: 4,
  },
  gradientHalf: {
    flex: 1,
  },
  themeInfo: {
    padding: 12,
  },
  themeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  themeName: {
    fontSize: FONT_SIZES.callout,
    fontWeight: '600',
    color: '#000',
  },
  themeDescription: {
    fontSize: FONT_SIZES.caption1,
    color: '#8E8E93',
    marginTop: 2,
  },
  hint: {
    fontSize: FONT_SIZES.caption1,
    color: '#8E8E93',
    textAlign: 'center',
    paddingHorizontal: SPACING.xl,
    marginTop: SPACING.xl,
    lineHeight: 18,
  },
});
