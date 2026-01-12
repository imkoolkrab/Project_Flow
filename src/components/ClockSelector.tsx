import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { ClockStyle } from './AnalogClock';

interface ClockSelectorProps {
  clocks: ClockStyle[];
  selectedId: string;
  onSelect: (clock: ClockStyle) => void;
}

export function ClockSelector({ clocks, selectedId, onSelect }: ClockSelectorProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>CLOCK STYLE</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {clocks.map((clock) => {
          const isSelected = clock.id === selectedId;
          return (
            <TouchableOpacity
              key={clock.id}
              style={[
                styles.clockItem,
                isSelected && styles.clockItemSelected,
              ]}
              onPress={() => onSelect(clock)}
              activeOpacity={0.7}
            >
              {/* Mini Clock Preview */}
              <View
                style={[
                  styles.miniClock,
                  {
                    backgroundColor: clock.face,
                    borderColor: isSelected ? COLORS.tint : clock.accent,
                  },
                ]}
              >
                {/* Hour hand */}
                <View
                  style={[
                    styles.miniHourHand,
                    { backgroundColor: clock.hourHand },
                  ]}
                />
                
                {/* Minute hand */}
                <View
                  style={[
                    styles.miniMinuteHand,
                    { backgroundColor: clock.minuteHand },
                  ]}
                />
                
                {/* Center dot */}
                <View
                  style={[
                    styles.miniCenter,
                    { backgroundColor: clock.center },
                  ]}
                />
              </View>
              
              {/* Clock name */}
              <Text
                style={[
                  styles.clockName,
                  isSelected && styles.clockNameSelected,
                ]}
                numberOfLines={1}
              >
                {clock.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textTertiary,
    letterSpacing: 1.5,
    marginBottom: SPACING.md,
  },
  scrollContent: {
    gap: SPACING.sm,
    paddingRight: SPACING.md,
  },
  clockItem: {
    alignItems: 'center',
    padding: SPACING.sm,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: 'transparent',
    width: 76,
  },
  clockItemSelected: {
    borderColor: COLORS.tint,
    backgroundColor: `${COLORS.tint}08`,
  },
  miniClock: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    position: 'relative',
    marginBottom: SPACING.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniHourHand: {
    position: 'absolute',
    width: 3,
    height: 10,
    borderRadius: 1.5,
    top: 12,
    transform: [{ rotate: '45deg' }, { translateY: -5 }],
  },
  miniMinuteHand: {
    position: 'absolute',
    width: 2,
    height: 14,
    borderRadius: 1,
    top: 8,
    transform: [{ rotate: '-30deg' }, { translateY: -7 }],
  },
  miniCenter: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  clockName: {
    fontSize: 9,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  clockNameSelected: {
    color: COLORS.tint,
  },
});