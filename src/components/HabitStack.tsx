import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ScrollView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';

/**
 * Habit Stack Component
 *
 * Creates "Focus Flow Chains" - sequences of activities that build habits.
 * Example: 3-min breathing → 25-min focus → 2-min stretch
 *
 * Research shows habit stacking (linking behaviors) increases:
 * - Completion rates by 30%
 * - Long-term retention by 50%
 */

export interface HabitItem {
  id: string;
  type: 'breathing' | 'focus' | 'meditation' | 'stretch' | 'gratitude' | 'hydration';
  name: string;
  duration: number; // minutes
  icon: string;
  color: string;
}

export interface HabitStack {
  id: string;
  name: string;
  items: HabitItem[];
  totalDuration: number;
  completedCount: number;
  icon: string;
}

// Pre-built habit stacks
export const PRESET_STACKS: HabitStack[] = [
  {
    id: 'morning-focus',
    name: 'Morning Focus',
    icon: '🌅',
    items: [
      { id: 'b1', type: 'breathing', name: 'Wake-up Breathing', duration: 2, icon: '🌬️', color: BRAND.blue },
      { id: 'f1', type: 'focus', name: 'Deep Work', duration: 45, icon: '🎯', color: BRAND.pink },
      { id: 's1', type: 'stretch', name: 'Desk Stretch', duration: 3, icon: '🧘', color: '#8B5CF6' },
    ],
    totalDuration: 50,
    completedCount: 0,
  },
  {
    id: 'quick-reset',
    name: 'Quick Reset',
    icon: '⚡',
    items: [
      { id: 'b2', type: 'breathing', name: 'Box Breathing', duration: 1, icon: '🌬️', color: BRAND.blue },
      { id: 'f2', type: 'focus', name: 'Power Focus', duration: 15, icon: '🎯', color: BRAND.pink },
      { id: 'h1', type: 'hydration', name: 'Hydrate', duration: 1, icon: '💧', color: '#06B6D4' },
    ],
    totalDuration: 17,
    completedCount: 0,
  },
  {
    id: 'mindful-work',
    name: 'Mindful Work',
    icon: '🧘',
    items: [
      { id: 'm1', type: 'meditation', name: 'Mini Meditation', duration: 5, icon: '🧘', color: '#8B5CF6' },
      { id: 'f3', type: 'focus', name: 'Focused Work', duration: 25, icon: '🎯', color: BRAND.pink },
      { id: 'g1', type: 'gratitude', name: 'Gratitude Note', duration: 2, icon: '🙏', color: '#F59E0B' },
    ],
    totalDuration: 32,
    completedCount: 0,
  },
  {
    id: 'evening-wind',
    name: 'Evening Wind Down',
    icon: '🌙',
    items: [
      { id: 's2', type: 'stretch', name: 'Relaxation Stretch', duration: 5, icon: '🧘', color: '#8B5CF6' },
      { id: 'b3', type: 'breathing', name: '4-7-8 Breathing', duration: 3, icon: '🌬️', color: BRAND.blue },
      { id: 'm2', type: 'meditation', name: 'Body Scan', duration: 10, icon: '🧘', color: '#8B5CF6' },
    ],
    totalDuration: 18,
    completedCount: 0,
  },
];

// Individual Habit Item in Stack
function HabitItemCard({
  item,
  index,
  isActive,
  isCompleted,
  isLast,
  onPress,
}: {
  item: HabitItem;
  index: number;
  isActive: boolean;
  isCompleted: boolean;
  isLast: boolean;
  onPress: () => void;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.05, duration: 1000, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isActive]);

  return (
    <View style={styles.itemWrapper}>
      <Animated.View style={{ transform: [{ scale: isActive ? pulseAnim : 1 }] }}>
        <TouchableOpacity
          style={[
            styles.itemCard,
            isActive && styles.itemCardActive,
            isCompleted && styles.itemCardCompleted,
          ]}
          onPress={onPress}
          activeOpacity={0.8}
        >
          {/* Step number */}
          <View style={[
            styles.stepBadge,
            isCompleted && styles.stepBadgeCompleted,
            isActive && styles.stepBadgeActive,
          ]}>
            {isCompleted ? (
              <Text style={styles.stepCheck}>✓</Text>
            ) : (
              <Text style={[
                styles.stepNumber,
                isActive && styles.stepNumberActive,
              ]}>{index + 1}</Text>
            )}
          </View>

          {/* Icon */}
          <View style={[styles.itemIconContainer, { backgroundColor: `${item.color}15` }]}>
            <Text style={styles.itemIcon}>{item.icon}</Text>
          </View>

          {/* Content */}
          <View style={styles.itemContent}>
            <Text style={[
              styles.itemName,
              isCompleted && styles.itemNameCompleted,
            ]}>{item.name}</Text>
            <Text style={styles.itemDuration}>{item.duration} min</Text>
          </View>

          {/* Active indicator */}
          {isActive && (
            <View style={[styles.activeIndicator, { backgroundColor: item.color }]} />
          )}
        </TouchableOpacity>
      </Animated.View>

      {/* Connector line */}
      {!isLast && (
        <View style={[
          styles.connector,
          isCompleted && styles.connectorCompleted,
        ]} />
      )}
    </View>
  );
}

// Main Habit Stack Component
export function HabitStackCard({
  stack,
  onStart,
  onItemPress,
  currentItemIndex = -1,
  completedItems = [],
}: {
  stack: HabitStack;
  onStart: () => void;
  onItemPress: (item: HabitItem, index: number) => void;
  currentItemIndex?: number;
  completedItems?: string[];
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  const completionProgress = completedItems.length / stack.items.length;
  const isInProgress = currentItemIndex >= 0;
  const isCompleted = completedItems.length === stack.items.length;

  return (
    <Animated.View style={[styles.stackCard, { opacity: fadeAnim }]}>
      {/* Header */}
      <View style={styles.stackHeader}>
        <View style={styles.stackTitleRow}>
          <Text style={styles.stackIcon}>{stack.icon}</Text>
          <View>
            <Text style={styles.stackName}>{stack.name}</Text>
            <Text style={styles.stackDuration}>{stack.totalDuration} min total</Text>
          </View>
        </View>

        {/* Completion badge */}
        {isCompleted ? (
          <View style={styles.completedBadge}>
            <Text style={styles.completedText}>✓ Done</Text>
          </View>
        ) : isInProgress ? (
          <View style={styles.progressBadge}>
            <Text style={styles.progressText}>{Math.round(completionProgress * 100)}%</Text>
          </View>
        ) : null}
      </View>

      {/* Progress bar */}
      <View style={styles.progressBarContainer}>
        <LinearGradient
          colors={[BRAND.blue, BRAND.pink]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.progressBarFill, { width: `${completionProgress * 100}%` }]}
        />
      </View>

      {/* Items list */}
      <View style={styles.itemsList}>
        {stack.items.map((item, index) => (
          <HabitItemCard
            key={item.id}
            item={item}
            index={index}
            isActive={currentItemIndex === index}
            isCompleted={completedItems.includes(item.id)}
            isLast={index === stack.items.length - 1}
            onPress={() => onItemPress(item, index)}
          />
        ))}
      </View>

      {/* Start button */}
      {!isInProgress && !isCompleted && (
        <TouchableOpacity
          style={styles.startButton}
          onPress={onStart}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={[BRAND.blue, BRAND.pink]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.startButtonGradient}
          >
            <Text style={styles.startButtonText}>Start Stack</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* Continue button */}
      {isInProgress && !isCompleted && (
        <TouchableOpacity
          style={styles.continueButton}
          onPress={() => onItemPress(stack.items[currentItemIndex], currentItemIndex)}
          activeOpacity={0.9}
        >
          <Text style={styles.continueButtonText}>
            Continue: {stack.items[currentItemIndex]?.name}
          </Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
}

// Horizontal Stack Selector
export function HabitStackSelector({
  stacks,
  selectedId,
  onSelect,
}: {
  stacks: HabitStack[];
  selectedId: string | null;
  onSelect: (stack: HabitStack) => void;
}) {
  return (
    <View style={styles.selectorContainer}>
      <Text style={styles.selectorTitle}>HABIT STACKS</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.selectorScroll}
      >
        {stacks.map((stack) => (
          <TouchableOpacity
            key={stack.id}
            style={[
              styles.selectorCard,
              selectedId === stack.id && styles.selectorCardSelected,
            ]}
            onPress={() => onSelect(stack)}
            activeOpacity={0.8}
          >
            <Text style={styles.selectorIcon}>{stack.icon}</Text>
            <Text style={[
              styles.selectorName,
              selectedId === stack.id && styles.selectorNameSelected,
            ]}>{stack.name}</Text>
            <Text style={styles.selectorDuration}>{stack.totalDuration}m</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

// Post-session habit suggestion
export function PostSessionHabitSuggestion({
  suggestion,
  onAccept,
  onSkip,
}: {
  suggestion: HabitItem;
  onAccept: () => void;
  onSkip: () => void;
}) {
  const slideAnim = useRef(new Animated.Value(50)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideAnim, { toValue: 0, friction: 8, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[
      styles.suggestionCard,
      {
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }
    ]}>
      <LinearGradient
        colors={[`${suggestion.color}15`, 'transparent']}
        style={styles.suggestionGradient}
      />

      <View style={styles.suggestionContent}>
        <Text style={styles.suggestionLabel}>Complete Your Stack</Text>
        <View style={styles.suggestionRow}>
          <View style={[styles.suggestionIconContainer, { backgroundColor: `${suggestion.color}20` }]}>
            <Text style={styles.suggestionIcon}>{suggestion.icon}</Text>
          </View>
          <View style={styles.suggestionText}>
            <Text style={styles.suggestionName}>{suggestion.name}</Text>
            <Text style={styles.suggestionDuration}>{suggestion.duration} min • {suggestion.type}</Text>
          </View>
        </View>
      </View>

      <View style={styles.suggestionActions}>
        <TouchableOpacity style={styles.skipButton} onPress={onSkip}>
          <Text style={styles.skipButtonText}>Skip</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.acceptButton} onPress={onAccept}>
          <LinearGradient
            colors={[suggestion.color, BRAND.pink]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.acceptButtonGradient}
          >
            <Text style={styles.acceptButtonText}>Let's Go</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Stack Card
  stackCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.divider,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: { elevation: 4 },
    }),
  },
  stackHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  stackTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  stackIcon: {
    fontSize: 28,
  },
  stackName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  stackDuration: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  completedBadge: {
    backgroundColor: `${COLORS.success}15`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  completedText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.success,
  },
  progressBadge: {
    backgroundColor: `${BRAND.blue}15`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '700',
    color: BRAND.blue,
  },

  // Progress bar
  progressBarContainer: {
    height: 4,
    backgroundColor: COLORS.subtle,
    borderRadius: 2,
    marginBottom: SPACING.lg,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },

  // Items list
  itemsList: {
    marginBottom: SPACING.md,
  },
  itemWrapper: {
    position: 'relative',
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  itemCardActive: {
    backgroundColor: `${BRAND.blue}10`,
    borderColor: BRAND.blue,
  },
  itemCardCompleted: {
    backgroundColor: `${COLORS.success}08`,
    opacity: 0.8,
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.divider,
  },
  stepBadgeCompleted: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  stepBadgeActive: {
    borderColor: BRAND.blue,
  },
  stepNumber: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textTertiary,
  },
  stepNumberActive: {
    color: BRAND.blue,
  },
  stepCheck: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  itemIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemIcon: {
    fontSize: 20,
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  itemNameCompleted: {
    textDecorationLine: 'line-through',
    color: COLORS.textTertiary,
  },
  itemDuration: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  activeIndicator: {
    width: 4,
    height: '80%',
    borderRadius: 2,
    position: 'absolute',
    left: 0,
  },
  connector: {
    width: 2,
    height: 16,
    backgroundColor: COLORS.divider,
    marginLeft: 35,
    marginVertical: -4,
  },
  connectorCompleted: {
    backgroundColor: COLORS.success,
  },

  // Start button
  startButton: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginTop: SPACING.sm,
  },
  startButtonGradient: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  startButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  continueButton: {
    backgroundColor: BRAND.blue,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Selector
  selectorContainer: {
    marginVertical: SPACING.md,
  },
  selectorTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textTertiary,
    letterSpacing: 1.5,
    marginLeft: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  selectorScroll: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  selectorCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.divider,
    minWidth: 100,
  },
  selectorCardSelected: {
    borderColor: BRAND.blue,
    backgroundColor: `${BRAND.blue}08`,
  },
  selectorIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  selectorName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  selectorNameSelected: {
    color: BRAND.blue,
  },
  selectorDuration: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 2,
  },

  // Suggestion Card
  suggestionCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    marginHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: { elevation: 6 },
    }),
  },
  suggestionGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  suggestionContent: {
    padding: SPACING.lg,
  },
  suggestionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textTertiary,
    letterSpacing: 1,
    marginBottom: SPACING.sm,
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  suggestionIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestionIcon: {
    fontSize: 28,
  },
  suggestionText: {
    flex: 1,
  },
  suggestionName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  suggestionDuration: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  suggestionActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  skipButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: COLORS.divider,
  },
  skipButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  acceptButton: {
    flex: 2,
    overflow: 'hidden',
  },
  acceptButtonGradient: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  acceptButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default HabitStackCard;
