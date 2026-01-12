import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Platform,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';

/**
 * Focus Rituals Component
 *
 * Build custom focus routines with:
 * - Morning routine builder
 * - Pre-focus ritual sequences
 * - Post-focus wind-down routines
 * - Custom routine templates
 */

export type RitualItemType = 'breathing' | 'stretch' | 'affirmation' | 'music' | 'prepare' | 'review' | 'intention' | 'gratitude' | 'hydrate' | 'custom';

export interface RitualItem {
  id: string;
  type: RitualItemType;
  name: string;
  duration: number; // seconds
  icon: string;
  description?: string;
  prompt?: string; // For affirmations/intentions
  isOptional?: boolean;
}

export interface Ritual {
  id: string;
  name: string;
  type: 'pre-focus' | 'post-focus' | 'morning' | 'evening' | 'custom';
  icon: string;
  color: string;
  items: RitualItem[];
  totalDuration: number;
  isActive: boolean;
  usageCount: number;
}

// Pre-defined ritual items
export const RITUAL_ITEMS: Record<RitualItemType, RitualItem[]> = {
  breathing: [
    { id: 'breath-calm', type: 'breathing', name: 'Calming Breath', duration: 60, icon: '🌬️', description: '4-7-8 breathing pattern' },
    { id: 'breath-energize', type: 'breathing', name: 'Energizing Breath', duration: 30, icon: '⚡', description: 'Quick power breaths' },
    { id: 'breath-box', type: 'breathing', name: 'Box Breathing', duration: 60, icon: '◻️', description: '4-4-4-4 pattern' },
  ],
  stretch: [
    { id: 'stretch-neck', type: 'stretch', name: 'Neck Release', duration: 45, icon: '🦢', description: 'Gentle neck rolls' },
    { id: 'stretch-shoulders', type: 'stretch', name: 'Shoulder Opener', duration: 30, icon: '💪', description: 'Shoulder rolls and shrugs' },
    { id: 'stretch-full', type: 'stretch', name: 'Full Body Stretch', duration: 120, icon: '🧘', description: '2-minute full stretch' },
  ],
  affirmation: [
    { id: 'affirm-focus', type: 'affirmation', name: 'Focus Affirmation', duration: 15, icon: '✨', prompt: 'I am focused and capable' },
    { id: 'affirm-calm', type: 'affirmation', name: 'Calm Mind', duration: 15, icon: '🧘', prompt: 'My mind is clear and peaceful' },
    { id: 'affirm-success', type: 'affirmation', name: 'Success Mindset', duration: 15, icon: '🏆', prompt: 'I achieve what I set my mind to' },
  ],
  music: [
    { id: 'music-select', type: 'music', name: 'Select Focus Music', duration: 30, icon: '🎵', description: 'Choose your soundscape' },
    { id: 'music-silence', type: 'music', name: 'Embrace Silence', duration: 15, icon: '🤫', description: 'Prepare for quiet focus' },
  ],
  prepare: [
    { id: 'prepare-water', type: 'prepare', name: 'Prepare Water', duration: 20, icon: '💧', description: 'Fill your water bottle' },
    { id: 'prepare-desk', type: 'prepare', name: 'Clear Desk', duration: 30, icon: '🧹', description: 'Organize your workspace' },
    { id: 'prepare-phone', type: 'prepare', name: 'Phone Away', duration: 10, icon: '📱', description: 'Put phone on silent' },
    { id: 'prepare-apps', type: 'prepare', name: 'Close Distractions', duration: 15, icon: '🚫', description: 'Close unnecessary apps' },
  ],
  review: [
    { id: 'review-goals', type: 'review', name: 'Review Goals', duration: 30, icon: '🎯', description: 'Check today\'s priorities' },
    { id: 'review-progress', type: 'review', name: 'Review Progress', duration: 30, icon: '📊', description: 'See what you accomplished' },
  ],
  intention: [
    { id: 'intention-set', type: 'intention', name: 'Set Intention', duration: 20, icon: '🌟', prompt: 'What do I want to accomplish?' },
    { id: 'intention-single', type: 'intention', name: 'Single Task Focus', duration: 15, icon: '1️⃣', prompt: 'What is my ONE focus?' },
  ],
  gratitude: [
    { id: 'gratitude-quick', type: 'gratitude', name: 'Quick Gratitude', duration: 30, icon: '🙏', prompt: 'Name 3 things you\'re grateful for' },
    { id: 'gratitude-deep', type: 'gratitude', name: 'Gratitude Reflection', duration: 60, icon: '💝', prompt: 'Deeply appreciate one thing' },
  ],
  hydrate: [
    { id: 'hydrate-water', type: 'hydrate', name: 'Drink Water', duration: 20, icon: '💧', description: 'Hydrate before focus' },
    { id: 'hydrate-tea', type: 'hydrate', name: 'Prepare Tea', duration: 60, icon: '🍵', description: 'Mindful tea preparation' },
  ],
  custom: [],
};

// Pre-built rituals
export const PRESET_RITUALS: Ritual[] = [
  {
    id: 'morning-power',
    name: 'Morning Power Start',
    type: 'morning',
    icon: '🌅',
    color: '#F59E0B',
    items: [
      RITUAL_ITEMS.breathing[1], // Energizing breath
      RITUAL_ITEMS.stretch[2], // Full body stretch
      RITUAL_ITEMS.intention[0], // Set intention
      RITUAL_ITEMS.hydrate[0], // Drink water
      RITUAL_ITEMS.review[0], // Review goals
    ],
    totalDuration: 255,
    isActive: true,
    usageCount: 0,
  },
  {
    id: 'focus-prep',
    name: 'Pre-Focus Ritual',
    type: 'pre-focus',
    icon: '🎯',
    color: BRAND.blue,
    items: [
      RITUAL_ITEMS.prepare[2], // Phone away
      RITUAL_ITEMS.prepare[3], // Close distractions
      RITUAL_ITEMS.breathing[0], // Calming breath
      RITUAL_ITEMS.affirmation[0], // Focus affirmation
      RITUAL_ITEMS.intention[1], // Single task focus
    ],
    totalDuration: 115,
    isActive: true,
    usageCount: 0,
  },
  {
    id: 'wind-down',
    name: 'Wind Down',
    type: 'post-focus',
    icon: '🌙',
    color: '#8B5CF6',
    items: [
      RITUAL_ITEMS.review[1], // Review progress
      RITUAL_ITEMS.stretch[0], // Neck release
      RITUAL_ITEMS.gratitude[0], // Quick gratitude
      RITUAL_ITEMS.breathing[0], // Calming breath
    ],
    totalDuration: 165,
    isActive: true,
    usageCount: 0,
  },
  {
    id: 'quick-start',
    name: 'Quick Start',
    type: 'pre-focus',
    icon: '⚡',
    color: '#22C55E',
    items: [
      RITUAL_ITEMS.breathing[1], // Energizing breath
      RITUAL_ITEMS.intention[1], // Single task focus
      RITUAL_ITEMS.prepare[2], // Phone away
    ],
    totalDuration: 55,
    isActive: true,
    usageCount: 0,
  },
];

// Ritual Item Card
function RitualItemCard({
  item,
  index,
  isActive,
  isCompleted,
  onPress,
  onRemove,
  showRemove,
}: {
  item: RitualItem;
  index: number;
  isActive?: boolean;
  isCompleted?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  showRemove?: boolean;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, { toValue: 1.02, duration: 1000, useNativeDriver: true }),
          Animated.timing(scaleAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
        ])
      ).start();
    } else {
      scaleAnim.setValue(1);
    }
  }, [isActive]);

  return (
    <Animated.View style={{ transform: [{ scale: isActive ? scaleAnim : 1 }] }}>
      <TouchableOpacity
        style={[
          styles.ritualItemCard,
          isActive && styles.ritualItemCardActive,
          isCompleted && styles.ritualItemCardCompleted,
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
            <Text style={[styles.stepNumber, isActive && styles.stepNumberActive]}>
              {index + 1}
            </Text>
          )}
        </View>

        {/* Icon */}
        <Text style={styles.ritualItemIcon}>{item.icon}</Text>

        {/* Content */}
        <View style={styles.ritualItemContent}>
          <Text style={[
            styles.ritualItemName,
            isCompleted && styles.ritualItemNameCompleted,
          ]}>
            {item.name}
          </Text>
          {item.description && (
            <Text style={styles.ritualItemDescription}>{item.description}</Text>
          )}
          {item.prompt && (
            <Text style={styles.ritualItemPrompt}>"{item.prompt}"</Text>
          )}
        </View>

        {/* Duration */}
        <Text style={styles.ritualItemDuration}>
          {item.duration < 60 ? `${item.duration}s` : `${Math.round(item.duration / 60)}m`}
        </Text>

        {/* Remove button */}
        {showRemove && onRemove && (
          <TouchableOpacity style={styles.removeButton} onPress={onRemove}>
            <Text style={styles.removeButtonText}>×</Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

// Active Ritual Execution
export function ActiveRitual({
  ritual,
  onComplete,
  onSkip,
}: {
  ritual: Ritual;
  onComplete: () => void;
  onSkip: () => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemTimeLeft, setItemTimeLeft] = useState(ritual.items[0]?.duration || 0);
  const [completedItems, setCompletedItems] = useState<string[]>([]);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const currentItem = ritual.items[currentIndex];
  const progress = currentIndex / ritual.items.length;

  // Timer for current item
  useEffect(() => {
    if (!currentItem) return;

    const timer = setInterval(() => {
      setItemTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentIndex]);

  // Auto-advance when item timer ends
  useEffect(() => {
    if (itemTimeLeft === 0 && currentItem) {
      completeCurrentItem();
    }
  }, [itemTimeLeft]);

  const completeCurrentItem = () => {
    setCompletedItems([...completedItems, currentItem.id]);

    if (currentIndex < ritual.items.length - 1) {
      // Fade transition
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();

      setCurrentIndex(currentIndex + 1);
      setItemTimeLeft(ritual.items[currentIndex + 1].duration);
    } else {
      onComplete();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}:${secs.toString().padStart(2, '0')}` : `${secs}s`;
  };

  if (!currentItem) return null;

  return (
    <View style={styles.activeRitualContainer}>
      <LinearGradient
        colors={[`${ritual.color}15`, COLORS.bg]}
        style={styles.activeRitualGradient}
      />

      {/* Header */}
      <View style={styles.activeRitualHeader}>
        <View>
          <Text style={styles.activeRitualTitle}>{ritual.name}</Text>
          <Text style={styles.activeRitualProgress}>
            Step {currentIndex + 1} of {ritual.items.length}
          </Text>
        </View>
        <TouchableOpacity onPress={onSkip}>
          <Text style={styles.skipText}>Skip Ritual</Text>
        </TouchableOpacity>
      </View>

      {/* Progress bar */}
      <View style={styles.progressBarBg}>
        <LinearGradient
          colors={[ritual.color, BRAND.pink]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.progressBarFill, { width: `${progress * 100}%` }]}
        />
      </View>

      {/* Current item */}
      <Animated.View style={[styles.currentItemContainer, { opacity: fadeAnim }]}>
        <View style={[styles.currentItemIcon, { backgroundColor: `${ritual.color}20` }]}>
          <Text style={styles.currentItemEmoji}>{currentItem.icon}</Text>
        </View>

        <Text style={styles.currentItemName}>{currentItem.name}</Text>

        {currentItem.description && (
          <Text style={styles.currentItemDescription}>{currentItem.description}</Text>
        )}

        {currentItem.prompt && (
          <View style={styles.promptContainer}>
            <Text style={styles.promptText}>"{currentItem.prompt}"</Text>
          </View>
        )}

        <Text style={[styles.currentItemTimer, { color: ritual.color }]}>
          {formatTime(itemTimeLeft)}
        </Text>
      </Animated.View>

      {/* Item list */}
      <ScrollView style={styles.itemsList} showsVerticalScrollIndicator={false}>
        {ritual.items.map((item, index) => (
          <RitualItemCard
            key={item.id}
            item={item}
            index={index}
            isActive={index === currentIndex}
            isCompleted={completedItems.includes(item.id)}
          />
        ))}
      </ScrollView>

      {/* Skip current item */}
      <TouchableOpacity
        style={styles.skipItemButton}
        onPress={completeCurrentItem}
      >
        <Text style={styles.skipItemText}>Skip this step →</Text>
      </TouchableOpacity>
    </View>
  );
}

// Ritual Card (for selection)
export function RitualCard({
  ritual,
  onStart,
  onEdit,
  isSelected,
}: {
  ritual: Ritual;
  onStart: () => void;
  onEdit?: () => void;
  isSelected?: boolean;
}) {
  const formatDuration = (seconds: number) => {
    const mins = Math.round(seconds / 60);
    return `${mins} min`;
  };

  return (
    <View style={[styles.ritualCard, isSelected && { borderColor: ritual.color }]}>
      <LinearGradient
        colors={[`${ritual.color}10`, 'transparent']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Header */}
      <View style={styles.ritualCardHeader}>
        <View style={[styles.ritualCardIcon, { backgroundColor: `${ritual.color}20` }]}>
          <Text style={styles.ritualCardEmoji}>{ritual.icon}</Text>
        </View>
        <View style={styles.ritualCardInfo}>
          <Text style={styles.ritualCardName}>{ritual.name}</Text>
          <Text style={styles.ritualCardMeta}>
            {ritual.items.length} steps • {formatDuration(ritual.totalDuration)}
          </Text>
        </View>
        {onEdit && (
          <TouchableOpacity style={styles.editButton} onPress={onEdit}>
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Items preview */}
      <View style={styles.ritualCardItems}>
        {ritual.items.slice(0, 4).map((item, index) => (
          <View key={item.id} style={styles.ritualCardItemBadge}>
            <Text style={styles.ritualCardItemIcon}>{item.icon}</Text>
          </View>
        ))}
        {ritual.items.length > 4 && (
          <Text style={styles.ritualCardMoreItems}>+{ritual.items.length - 4}</Text>
        )}
      </View>

      {/* Start button */}
      <TouchableOpacity
        style={[styles.startRitualButton, { backgroundColor: ritual.color }]}
        onPress={onStart}
      >
        <Text style={styles.startRitualText}>Start Ritual</Text>
      </TouchableOpacity>
    </View>
  );
}

// Ritual Builder
export function RitualBuilder({
  initialRitual,
  onSave,
  onCancel,
}: {
  initialRitual?: Ritual;
  onSave: (ritual: Ritual) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initialRitual?.name || '');
  const [type, setType] = useState<Ritual['type']>(initialRitual?.type || 'custom');
  const [icon, setIcon] = useState(initialRitual?.icon || '✨');
  const [color, setColor] = useState(initialRitual?.color || BRAND.blue);
  const [items, setItems] = useState<RitualItem[]>(initialRitual?.items || []);
  const [showItemPicker, setShowItemPicker] = useState(false);

  const totalDuration = items.reduce((sum, item) => sum + item.duration, 0);

  const typeOptions: Array<{ id: Ritual['type']; label: string; icon: string }> = [
    { id: 'pre-focus', label: 'Pre-Focus', icon: '🎯' },
    { id: 'post-focus', label: 'Post-Focus', icon: '🌙' },
    { id: 'morning', label: 'Morning', icon: '🌅' },
    { id: 'evening', label: 'Evening', icon: '🌆' },
    { id: 'custom', label: 'Custom', icon: '✨' },
  ];

  const iconOptions = ['🎯', '🌅', '🌙', '⚡', '🧘', '🌟', '🔥', '💪', '🌸', '🍃'];
  const colorOptions = ['#3B82F6', '#8B5CF6', '#EC4899', '#22C55E', '#F59E0B', '#EF4444'];

  const addItem = (item: RitualItem) => {
    setItems([...items, { ...item, id: `${item.id}-${Date.now()}` }]);
    setShowItemPicker(false);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    const ritual: Ritual = {
      id: initialRitual?.id || `ritual-${Date.now()}`,
      name,
      type,
      icon,
      color,
      items,
      totalDuration,
      isActive: true,
      usageCount: initialRitual?.usageCount || 0,
    };
    onSave(ritual);
  };

  return (
    <ScrollView style={styles.builderContainer}>
      {/* Name */}
      <View style={styles.builderSection}>
        <Text style={styles.builderLabel}>Ritual Name</Text>
        <TextInput
          style={styles.builderInput}
          value={name}
          onChangeText={setName}
          placeholder="My Focus Ritual"
          placeholderTextColor={COLORS.textTertiary}
        />
      </View>

      {/* Type */}
      <View style={styles.builderSection}>
        <Text style={styles.builderLabel}>Type</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.typeOptions}>
            {typeOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.typeOption,
                  type === option.id && styles.typeOptionSelected,
                ]}
                onPress={() => setType(option.id)}
              >
                <Text style={styles.typeOptionIcon}>{option.icon}</Text>
                <Text style={[
                  styles.typeOptionLabel,
                  type === option.id && styles.typeOptionLabelSelected,
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Icon & Color */}
      <View style={styles.builderRow}>
        <View style={[styles.builderSection, { flex: 1 }]}>
          <Text style={styles.builderLabel}>Icon</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.iconOptions}>
              {iconOptions.map((i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.iconOption, icon === i && styles.iconOptionSelected]}
                  onPress={() => setIcon(i)}
                >
                  <Text style={styles.iconOptionText}>{i}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        <View style={[styles.builderSection, { flex: 1 }]}>
          <Text style={styles.builderLabel}>Color</Text>
          <View style={styles.colorOptions}>
            {colorOptions.map((c) => (
              <TouchableOpacity
                key={c}
                style={[
                  styles.colorOption,
                  { backgroundColor: c },
                  color === c && styles.colorOptionSelected,
                ]}
                onPress={() => setColor(c)}
              />
            ))}
          </View>
        </View>
      </View>

      {/* Items */}
      <View style={styles.builderSection}>
        <View style={styles.builderSectionHeader}>
          <Text style={styles.builderLabel}>Steps ({items.length})</Text>
          <Text style={styles.builderDuration}>
            {Math.round(totalDuration / 60)} min total
          </Text>
        </View>

        {items.map((item, index) => (
          <RitualItemCard
            key={item.id}
            item={item}
            index={index}
            showRemove
            onRemove={() => removeItem(index)}
          />
        ))}

        <TouchableOpacity
          style={styles.addItemButton}
          onPress={() => setShowItemPicker(true)}
        >
          <Text style={styles.addItemIcon}>+</Text>
          <Text style={styles.addItemText}>Add Step</Text>
        </TouchableOpacity>
      </View>

      {/* Item Picker Modal */}
      {showItemPicker && (
        <View style={styles.itemPickerOverlay}>
          <View style={styles.itemPickerContainer}>
            <View style={styles.itemPickerHeader}>
              <Text style={styles.itemPickerTitle}>Add Step</Text>
              <TouchableOpacity onPress={() => setShowItemPicker(false)}>
                <Text style={styles.itemPickerClose}>×</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.itemPickerContent}>
              {Object.entries(RITUAL_ITEMS).map(([category, categoryItems]) => (
                categoryItems.length > 0 && (
                  <View key={category} style={styles.itemPickerCategory}>
                    <Text style={styles.itemPickerCategoryTitle}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </Text>
                    {categoryItems.map((item) => (
                      <TouchableOpacity
                        key={item.id}
                        style={styles.itemPickerItem}
                        onPress={() => addItem(item)}
                      >
                        <Text style={styles.itemPickerItemIcon}>{item.icon}</Text>
                        <View style={styles.itemPickerItemInfo}>
                          <Text style={styles.itemPickerItemName}>{item.name}</Text>
                          <Text style={styles.itemPickerItemDuration}>
                            {item.duration < 60 ? `${item.duration}s` : `${Math.round(item.duration / 60)}m`}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                )
              ))}
            </ScrollView>
          </View>
        </View>
      )}

      {/* Actions */}
      <View style={styles.builderActions}>
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: color }]}
          onPress={handleSave}
          disabled={!name || items.length === 0}
        >
          <Text style={styles.saveButtonText}>Save Ritual</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// Ritual Selector (horizontal scroll)
export function RitualSelector({
  rituals,
  onSelectRitual,
  onCreateNew,
}: {
  rituals: Ritual[];
  onSelectRitual: (ritual: Ritual) => void;
  onCreateNew: () => void;
}) {
  return (
    <View style={styles.selectorContainer}>
      <View style={styles.selectorHeader}>
        <Text style={styles.selectorTitle}>RITUALS</Text>
        <TouchableOpacity onPress={onCreateNew}>
          <Text style={styles.selectorAdd}>+ Create</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.selectorScroll}
      >
        {rituals.filter(r => r.isActive).map((ritual) => (
          <TouchableOpacity
            key={ritual.id}
            style={[styles.selectorCard, { borderColor: `${ritual.color}40` }]}
            onPress={() => onSelectRitual(ritual)}
          >
            <LinearGradient
              colors={[`${ritual.color}15`, 'transparent']}
              style={StyleSheet.absoluteFillObject}
            />
            <Text style={styles.selectorCardIcon}>{ritual.icon}</Text>
            <Text style={styles.selectorCardName}>{ritual.name}</Text>
            <Text style={styles.selectorCardDuration}>
              {Math.round(ritual.totalDuration / 60)}m
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // Ritual item card
  ritualItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.divider,
    gap: SPACING.sm,
  },
  ritualItemCardActive: {
    backgroundColor: `${BRAND.blue}10`,
    borderColor: BRAND.blue,
  },
  ritualItemCardCompleted: {
    opacity: 0.6,
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.subtle,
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
  ritualItemIcon: {
    fontSize: 20,
  },
  ritualItemContent: {
    flex: 1,
  },
  ritualItemName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  ritualItemNameCompleted: {
    textDecorationLine: 'line-through',
    color: COLORS.textTertiary,
  },
  ritualItemDescription: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  ritualItemPrompt: {
    fontSize: 12,
    fontWeight: '500',
    fontStyle: 'italic',
    color: BRAND.blue,
    marginTop: 4,
  },
  ritualItemDuration: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textTertiary,
  },
  removeButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Active ritual
  activeRitualContainer: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  activeRitualGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  activeRitualHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: SPACING.lg,
  },
  activeRitualTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  activeRitualProgress: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: COLORS.subtle,
    marginHorizontal: SPACING.lg,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  currentItemContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  currentItemIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  currentItemEmoji: {
    fontSize: 48,
  },
  currentItemName: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  currentItemDescription: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  promptContainer: {
    backgroundColor: COLORS.subtle,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    marginTop: SPACING.md,
  },
  promptText: {
    fontSize: 18,
    fontWeight: '500',
    fontStyle: 'italic',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  currentItemTimer: {
    fontSize: 56,
    fontWeight: '800',
    marginTop: SPACING.lg,
    letterSpacing: -2,
  },
  itemsList: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  skipItemButton: {
    padding: SPACING.lg,
    alignItems: 'center',
  },
  skipItemText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  // Ritual card
  ritualCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.divider,
    overflow: 'hidden',
  },
  ritualCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  ritualCardIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ritualCardEmoji: {
    fontSize: 24,
  },
  ritualCardInfo: {
    flex: 1,
  },
  ritualCardName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  ritualCardMeta: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  editButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  editButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: BRAND.blue,
  },
  ritualCardItems: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  ritualCardItemBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ritualCardItemIcon: {
    fontSize: 18,
  },
  ritualCardMoreItems: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textTertiary,
    alignSelf: 'center',
    marginLeft: SPACING.xs,
  },
  startRitualButton: {
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
  },
  startRitualText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Builder
  builderContainer: {
    flex: 1,
    backgroundColor: COLORS.bg,
    padding: SPACING.lg,
  },
  builderSection: {
    marginBottom: SPACING.lg,
  },
  builderRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  builderLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  builderInput: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    fontSize: 16,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  builderSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  builderDuration: {
    fontSize: 13,
    fontWeight: '600',
    color: BRAND.blue,
  },
  typeOptions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.subtle,
    gap: 6,
  },
  typeOptionSelected: {
    backgroundColor: BRAND.blue,
  },
  typeOptionIcon: {
    fontSize: 14,
  },
  typeOptionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  typeOptionLabelSelected: {
    color: '#FFFFFF',
  },
  iconOptions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  iconOption: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOptionSelected: {
    backgroundColor: BRAND.blue,
  },
  iconOptionText: {
    fontSize: 20,
  },
  colorOptions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  colorOption: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  colorOptionSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: { elevation: 4 },
    }),
  },
  addItemButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: COLORS.divider,
    borderStyle: 'dashed',
    gap: SPACING.sm,
  },
  addItemIcon: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.textTertiary,
  },
  addItemText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textTertiary,
  },
  builderActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xl,
    marginBottom: SPACING.xxl,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.subtle,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  saveButton: {
    flex: 2,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderRadius: RADIUS.lg,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Item picker
  itemPickerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  itemPickerContainer: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    maxHeight: '70%',
  },
  itemPickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  itemPickerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  itemPickerClose: {
    fontSize: 28,
    fontWeight: '300',
    color: COLORS.textSecondary,
  },
  itemPickerContent: {
    padding: SPACING.lg,
  },
  itemPickerCategory: {
    marginBottom: SPACING.lg,
  },
  itemPickerCategoryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textTertiary,
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  itemPickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  itemPickerItemIcon: {
    fontSize: 24,
  },
  itemPickerItemInfo: {
    flex: 1,
  },
  itemPickerItemName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  itemPickerItemDuration: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 2,
  },

  // Selector
  selectorContainer: {
    marginVertical: SPACING.md,
  },
  selectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  selectorTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textTertiary,
    letterSpacing: 1.5,
  },
  selectorAdd: {
    fontSize: 13,
    fontWeight: '600',
    color: BRAND.blue,
  },
  selectorScroll: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  selectorCard: {
    width: 110,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    overflow: 'hidden',
  },
  selectorCardIcon: {
    fontSize: 28,
    marginBottom: 4,
  },
  selectorCardName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  selectorCardDuration: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 4,
  },
});

export default RitualSelector;
