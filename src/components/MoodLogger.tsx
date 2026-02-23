/**
 * Mood Logger - Quick mood journaling interface
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES, SHADOWS } from '../constants/theme';
import { WellnessTracker, type MoodType } from '../services/wellnessTracker';

interface MoodLoggerProps {
  visible: boolean;
  onClose: () => void;
  onSubmit?: () => void;
}

const MOODS: { type: MoodType; emoji: string; label: string; color: string }[] = [
  { type: 'amazing', emoji: '😄', label: 'Amazing', color: '#34C759' },
  { type: 'good', emoji: '🙂', label: 'Good', color: '#0D7C66' },
  { type: 'okay', emoji: '😐', label: 'Okay', color: '#E8863A' },
  { type: 'bad', emoji: '😕', label: 'Bad', color: '#FF3B30' },
  { type: 'terrible', emoji: '😞', label: 'Terrible', color: '#8E8E93' },
];

export function MoodLogger({ visible, onClose, onSubmit }: MoodLoggerProps) {
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(null);
  const [energy, setEnergy] = useState(3);
  const [stress, setStress] = useState(3);
  const [notes, setNotes] = useState('');

  const handleSubmit = async () => {
    if (!selectedMood) return;

    await WellnessTracker.logMood(selectedMood, energy, stress, notes || undefined);

    // Reset form
    setSelectedMood(null);
    setEnergy(3);
    setStress(3);
    setNotes('');

    onSubmit?.();
    onClose();
  };

  const renderStars = (count: number, onChange: (value: number) => void) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((value) => (
          <TouchableOpacity
            key={value}
            onPress={() => onChange(value)}
            style={styles.star}
          >
            <Ionicons
              name={value <= count ? 'star' : 'star-outline'}
              size={32}
              color={value <= count ? '#FFD700' : COLORS.border}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <BlurView intensity={20} tint="dark" style={styles.modalContainer}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Log Your Mood</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={28} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          {/* Mood Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>How are you feeling?</Text>
            <View style={styles.moodsContainer}>
              {MOODS.map((mood) => {
                const isSelected = selectedMood === mood.type;
                return (
                  <TouchableOpacity
                    key={mood.type}
                    style={[
                      styles.moodCard,
                      isSelected && [
                        styles.moodCardSelected,
                        { borderColor: mood.color },
                      ],
                    ]}
                    onPress={() => setSelectedMood(mood.type)}
                  >
                    {isSelected && (
                      <LinearGradient
                        colors={[mood.color + '20', mood.color + '10']}
                        style={StyleSheet.absoluteFill}
                      />
                    )}
                    <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                    <Text style={[styles.moodLabel, isSelected && { color: mood.color }]}>
                      {mood.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Energy Level */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Energy Level</Text>
              <View style={styles.badge}>
                <Ionicons name="battery-charging" size={16} color={COLORS.tint} />
                <Text style={styles.badgeText}>{energy}/5</Text>
              </View>
            </View>
            {renderStars(energy, setEnergy)}
          </View>

          {/* Stress Level */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Stress Level</Text>
              <View style={styles.badge}>
                <Ionicons name="flash" size={16} color={COLORS.tint} />
                <Text style={styles.badgeText}>{stress}/5</Text>
              </View>
            </View>
            {renderStars(stress, setStress)}
          </View>

          {/* Notes */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes (optional)</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="What's on your mind?"
              placeholderTextColor={COLORS.textSecondary}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, !selectedMood && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={!selectedMood}
          >
            <Text style={styles.submitButtonText}>Log Mood</Text>
          </TouchableOpacity>
        </View>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    maxHeight: '90%',
    paddingBottom: 34,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.cardBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    padding: SPACING.lg,
    paddingTop: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.tint + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.tint,
    marginLeft: 4,
  },
  moodsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  moodCard: {
    width: '18%',
    aspectRatio: 1,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardBg,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  moodCardSelected: {
    borderWidth: 3,
  },
  moodEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  moodLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  star: {
    marginHorizontal: 4,
  },
  notesInput: {
    backgroundColor: COLORS.cardBg,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: COLORS.tint,
    marginHorizontal: SPACING.lg,
    paddingVertical: 16,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
