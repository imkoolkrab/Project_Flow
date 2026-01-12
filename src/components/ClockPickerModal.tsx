import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Pressable,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';
import { ClockStyle } from './AnalogClock';
import { LiveClock } from './LiveClock';
import { isHourglass, isDigitalClock } from '../constants/clockStyles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
// Larger previews for iOS-level quality - 2 columns
const PREVIEW_SIZE = (SCREEN_WIDTH - SPACING.xl * 2 - SPACING.lg) / 2;
const CLOCK_SIZE = PREVIEW_SIZE * 0.65;

interface ClockPickerModalProps {
  visible: boolean;
  onClose: () => void;
  clocks: ClockStyle[];
  selectedId: string;
  onSelect: (clock: ClockStyle) => void;
}

export function ClockPickerModal({
  visible,
  onClose,
  clocks,
  selectedId,
  onSelect,
}: ClockPickerModalProps) {
  const insets = useSafeAreaInsets();

  const handleSelect = (clock: ClockStyle) => {
    onSelect(clock);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable
          style={[styles.sheet, { paddingBottom: insets.bottom + SPACING.lg }]}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Handle */}
          <View style={styles.handleContainer}>
            <View style={styles.handle} />
          </View>

          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Choose Your Timer</Text>
              <Text style={styles.subtitle}>{clocks.length} premium styles</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>Done</Text>
            </TouchableOpacity>
          </View>

          {/* Clock Grid - 2 columns for larger previews */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.gridContainer}
          >
            <View style={styles.grid}>
              {clocks.map((clock) => {
                const isSelected = clock.id === selectedId;
                const isHourglassType = isHourglass(clock.id);
                const isDigital = isDigitalClock(clock.id);
                const needsDarkBg = isHourglassType || clock.id === 'digital-dark' || clock.id === 'digital-neon';

                return (
                  <TouchableOpacity
                    key={clock.id}
                    style={[
                      styles.clockCard,
                      isSelected && styles.clockCardSelected,
                    ]}
                    onPress={() => handleSelect(clock)}
                    activeOpacity={0.7}
                  >
                    {/* Clock Preview Container */}
                    <View
                      style={[
                        styles.clockPreviewContainer,
                        needsDarkBg && styles.darkBackground,
                        isDigital && styles.digitalBackground,
                      ]}
                    >
                      <LiveClock
                        size={CLOCK_SIZE}
                        clockStyle={clock}
                        showShadow={!isHourglassType && !needsDarkBg}
                      />
                    </View>

                    {/* Clock Info */}
                    <View style={styles.clockInfo}>
                      <Text
                        style={[
                          styles.clockName,
                          isSelected && styles.clockNameSelected,
                        ]}
                        numberOfLines={1}
                      >
                        {clock.name}
                      </Text>
                      <Text style={styles.clockDescription} numberOfLines={1}>
                        {clock.description}
                      </Text>
                    </View>

                    {/* Selected indicator */}
                    {isSelected && (
                      <View style={styles.selectedBadge}>
                        <Text style={styles.selectedCheck}>✓</Text>
                      </View>
                    )}

                    {/* Special badge for hourglass and digital clocks */}
                    {(isHourglassType || isDigital) && !isSelected && (
                      <View style={[styles.specialBadge, isDigital && styles.digitalBadge]}>
                        <Text style={styles.specialBadgeText}>{isDigital ? 'DIGITAL' : 'NEW'}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    maxHeight: '85%',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: {
        elevation: 16,
      },
    }),
  },
  handleContainer: {
    alignItems: 'center',
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  handle: {
    width: 40,
    height: 5,
    backgroundColor: COLORS.divider,
    borderRadius: 2.5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  closeButton: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.tintLight,
    borderRadius: RADIUS.full,
  },
  closeText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.tint,
  },
  gridContainer: {
    padding: SPACING.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.lg,
  },
  clockCard: {
    width: PREVIEW_SIZE,
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: 'transparent',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  clockCardSelected: {
    borderColor: COLORS.tint,
    backgroundColor: COLORS.tintLight,
  },
  clockPreviewContainer: {
    width: CLOCK_SIZE + SPACING.md * 2,
    height: CLOCK_SIZE + SPACING.md * 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: (CLOCK_SIZE + SPACING.md * 2) / 2,
    marginBottom: SPACING.sm,
  },
  darkBackground: {
    backgroundColor: '#1A1A2E',
    borderRadius: RADIUS.lg,
  },
  digitalBackground: {
    borderRadius: RADIUS.lg,
  },
  clockInfo: {
    alignItems: 'center',
    gap: 2,
  },
  clockName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  clockNameSelected: {
    color: COLORS.tint,
  },
  clockDescription: {
    fontSize: 12,
    fontWeight: '400',
    color: COLORS.textTertiary,
    textAlign: 'center',
  },
  selectedBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.tint,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.tint,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  selectedCheck: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  specialBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
    backgroundColor: BRAND.pink,
  },
  digitalBadge: {
    backgroundColor: BRAND.blue,
  },
  specialBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
