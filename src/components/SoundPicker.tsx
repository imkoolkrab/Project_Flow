/**
 * Sound Picker - Modal to select ambient sounds
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import { BlurView } from 'expo-blur';
import { COLORS, SPACING, RADIUS, FONT_SIZES, SHADOWS } from '../constants/theme';
import { AMBIENT_SOUNDS, SoundType, soundManager } from '../services/soundManager';

interface SoundPickerProps {
  visible: boolean;
  onClose: () => void;
  currentSound?: SoundType;
  onSoundChange?: (sound: SoundType) => void;
}

export function SoundPicker({
  visible,
  onClose,
  currentSound = 'none',
  onSoundChange,
}: SoundPickerProps) {
  const [selectedSound, setSelectedSound] = useState<SoundType>(currentSound);
  const [volume, setVolume] = useState(soundManager.getVolume());
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setSelectedSound(currentSound);
  }, [currentSound]);

  const handleSoundSelect = async (soundType: SoundType) => {
    setSelectedSound(soundType);

    if (soundType === 'none') {
      await soundManager.stop();
      setIsPlaying(false);
    } else {
      await soundManager.play(soundType);
      setIsPlaying(true);
    }

    onSoundChange?.(soundType);
  };

  const handleVolumeChange = async (value: number) => {
    setVolume(value);
    await soundManager.setVolume(value);
  };

  const togglePlayPause = async () => {
    if (selectedSound === 'none') return;

    if (isPlaying) {
      await soundManager.pause();
      setIsPlaying(false);
    } else {
      await soundManager.play();
      setIsPlaying(true);
    }
  };

  const groupedSounds = AMBIENT_SOUNDS.reduce((acc, sound) => {
    if (!acc[sound.category]) {
      acc[sound.category] = [];
    }
    acc[sound.category].push(sound);
    return acc;
  }, {} as Record<string, typeof AMBIENT_SOUNDS>);

  const categoryTitles = {
    nature: 'Nature Sounds',
    urban: 'Urban Ambience',
    noise: 'Noise Generators',
    music: 'Focus Music',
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
            <View>
              <Text style={styles.headerTitle}>Focus Sounds</Text>
              <Text style={styles.headerSubtitle}>
                Choose ambient sounds for focus
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={28} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          {/* Volume Control */}
          {selectedSound !== 'none' && (
            <View style={styles.volumeContainer}>
              <View style={styles.volumeHeader}>
                <Ionicons
                  name={volume === 0 ? 'volume-mute' : volume < 0.5 ? 'volume-low' : 'volume-high'}
                  size={20}
                  color={COLORS.tint}
                />
                <Text style={styles.volumeText}>{Math.round(volume * 100)}%</Text>
                <TouchableOpacity onPress={togglePlayPause} style={styles.playButton}>
                  <Ionicons
                    name={isPlaying ? 'pause' : 'play'}
                    size={20}
                    color={COLORS.tint}
                  />
                </TouchableOpacity>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={1}
                value={volume}
                onValueChange={handleVolumeChange}
                minimumTrackTintColor={COLORS.tint}
                maximumTrackTintColor={COLORS.border}
                thumbTintColor={COLORS.tint}
              />
            </View>
          )}

          {/* Sound Categories */}
          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            {Object.entries(groupedSounds).map(([category, sounds]) => (
              <View key={category} style={styles.categorySection}>
                <Text style={styles.categoryTitle}>
                  {categoryTitles[category as keyof typeof categoryTitles]}
                </Text>
                <View style={styles.soundGrid}>
                  {sounds.map((sound) => (
                    <TouchableOpacity
                      key={sound.id}
                      style={[
                        styles.soundCard,
                        selectedSound === sound.id && styles.soundCardSelected,
                      ]}
                      onPress={() => handleSoundSelect(sound.id)}
                    >
                      <LinearGradient
                        colors={
                          selectedSound === sound.id
                            ? [sound.color, sound.color + 'DD']
                            : [COLORS.cardBg, COLORS.cardBg]
                        }
                        style={styles.soundCardGradient}
                      >
                        <View style={styles.soundCardContent}>
                          <Ionicons
                            name={sound.icon as any}
                            size={32}
                            color={selectedSound === sound.id ? '#FFFFFF' : sound.color}
                          />
                          <Text
                            style={[
                              styles.soundName,
                              selectedSound === sound.id && styles.soundNameSelected,
                            ]}
                          >
                            {sound.name}
                          </Text>
                          <Text
                            style={[
                              styles.soundDescription,
                              selectedSound === sound.id && styles.soundDescriptionSelected,
                            ]}
                          >
                            {sound.description}
                          </Text>
                          {sound.premium && (
                            <View style={styles.premiumBadge}>
                              <Ionicons name="star" size={10} color="#FFD700" />
                              <Text style={styles.premiumText}>PRO</Text>
                            </View>
                          )}
                        </View>
                      </LinearGradient>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))}

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                💡 Tip: Sounds continue playing even when your screen is off
              </Text>
            </View>
          </ScrollView>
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
    alignItems: 'flex-start',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.cardBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  volumeContainer: {
    padding: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  volumeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  volumeText: {
    flex: 1,
    marginLeft: SPACING.sm,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.cardBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  scrollView: {
    flex: 1,
  },
  categorySection: {
    padding: SPACING.lg,
    paddingTop: SPACING.md,
  },
  categoryTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  soundGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -SPACING.xs,
  },
  soundCard: {
    width: '48%',
    aspectRatio: 1,
    margin: SPACING.xs,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  soundCardSelected: {
    ...SHADOWS.medium,
  },
  soundCardGradient: {
    flex: 1,
    padding: SPACING.md,
  },
  soundCardContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  soundName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  soundNameSelected: {
    color: '#FFFFFF',
  },
  soundDescription: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  soundDescriptionSelected: {
    color: '#FFFFFFCC',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00000033',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: SPACING.xs,
  },
  premiumText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFD700',
    marginLeft: 4,
  },
  footer: {
    padding: SPACING.lg,
    paddingTop: SPACING.md,
  },
  footerText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
