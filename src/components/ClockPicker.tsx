import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { CLOCK_STYLES, CLOCK_CATEGORIES } from '../constants/clockStyles';
import { ClockStyle, AnalogClock } from './AnalogClock';

interface ClockPickerProps {
  selectedClock: ClockStyle;
  onSelect: (clock: ClockStyle) => void;
}

export function ClockPicker({ selectedClock, onSelect }: ClockPickerProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [activeCategory, setActiveCategory] = useState(selectedClock.category);

  const handleSelect = (clock: ClockStyle) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect(clock);
    setShowPicker(false);
  };

  const filteredClocks = CLOCK_STYLES.filter(c => c.category === activeCategory);

  return (
    <>
      {/* Trigger Button */}
      <TouchableOpacity
        style={styles.trigger}
        onPress={() => setShowPicker(true)}
      >
        <View style={styles.triggerPreview}>
          <View
            style={[
              styles.miniClock,
              { backgroundColor: selectedClock.face, borderColor: selectedClock.accent },
            ]}
          >
            <View style={[styles.miniHand, { backgroundColor: selectedClock.hourHand }]} />
          </View>
        </View>
        <View style={styles.triggerInfo}>
          <Text style={styles.triggerLabel}>Clock Style</Text>
          <Text style={styles.triggerValue}>{selectedClock.name}</Text>
        </View>
        <Text style={styles.triggerArrow}>›</Text>
      </TouchableOpacity>

      {/* Picker Modal */}
      <Modal visible={showPicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Clock</Text>
              <TouchableOpacity onPress={() => setShowPicker(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Category Tabs */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoryTabs}
              contentContainerStyle={styles.categoryTabsContent}
            >
              {CLOCK_CATEGORIES.map(category => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryTab,
                    activeCategory === category && styles.categoryTabActive,
                  ]}
                  onPress={() => setActiveCategory(category)}
                >
                  <Text
                    style={[
                      styles.categoryTabText,
                      activeCategory === category && styles.categoryTabTextActive,
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Clock Grid */}
            <ScrollView
              style={styles.clockGrid}
              contentContainerStyle={styles.clockGridContent}
            >
              <View style={styles.gridRow}>
                {filteredClocks.map(clock => (
                  <TouchableOpacity
                    key={clock.id}
                    style={[
                      styles.clockItem,
                      selectedClock.id === clock.id && styles.clockItemSelected,
                    ]}
                    onPress={() => handleSelect(clock)}
                  >
                    <View style={styles.clockPreviewContainer}>
                      <AnalogClock
                        time={2700} // 45:00 for preview
                        totalTime={2700}
                        size={80}
                        clockStyle={clock}
                        isRunning={false}
                      />
                    </View>
                    <Text
                      style={[
                        styles.clockName,
                        selectedClock.id === clock.id && styles.clockNameSelected,
                      ]}
                    >
                      {clock.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  // Trigger
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  triggerPreview: {
    marginRight: SPACING.md,
  },
  miniClock: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniHand: {
    width: 2,
    height: 12,
    borderRadius: 1,
  },
  triggerInfo: {
    flex: 1,
  },
  triggerLabel: {
    fontSize: 12,
    color: COLORS.textTertiary,
    marginBottom: 2,
  },
  triggerValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  triggerArrow: {
    fontSize: 24,
    color: COLORS.textTertiary,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  closeButton: {
    fontSize: 24,
    color: COLORS.textSecondary,
    padding: SPACING.sm,
  },

  // Category Tabs
  categoryTabs: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  categoryTabsContent: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  categoryTab: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  categoryTabActive: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.tint,
  },
  categoryTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  categoryTabTextActive: {
    color: COLORS.tint,
  },

  // Clock Grid
  clockGrid: {
    flex: 1,
  },
  clockGridContent: {
    padding: SPACING.md,
  },
  gridRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  clockItem: {
    width: '30%',
    alignItems: 'center',
    padding: SPACING.sm,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  clockItemSelected: {
    borderColor: COLORS.tint,
    backgroundColor: `${COLORS.tint}10`,
  },
  clockPreviewContainer: {
    marginBottom: SPACING.sm,
  },
  clockName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  clockNameSelected: {
    color: COLORS.tint,
  },
});