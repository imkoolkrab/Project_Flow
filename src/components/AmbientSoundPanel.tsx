import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Animated,
} from 'react-native';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import {
  AMBIENT_SOUNDS,
  SOUND_CATEGORIES,
  ambientSoundService,
  AmbientSound,
} from '../services/ambientSounds';

interface AmbientSoundPanelProps {
  visible: boolean;
  onClose: () => void;
  onSoundChange?: (soundId: string | null) => void;
}

interface SoundItemProps {
  sound: AmbientSound;
  isActive: boolean;
  onPress: () => void;
}

function SoundItem({ sound, isActive, onPress }: SoundItemProps) {
  return (
    <TouchableOpacity
      style={[styles.soundItem, isActive && styles.soundItemActive]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.soundIcon, isActive && styles.soundIconActive]}>
        <Text style={styles.soundIconText}>{sound.icon}</Text>
        {isActive && (
          <View style={styles.playingIndicator}>
            <View style={styles.playingDot} />
          </View>
        )}
      </View>
      <Text style={[styles.soundName, isActive && styles.soundNameActive]} numberOfLines={1}>
        {sound.name}
      </Text>
      {sound.premium && (
        <View style={styles.premiumBadge}>
          <Text style={styles.premiumText}>PRO</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

export function AmbientSoundPanel({ visible, onClose, onSoundChange }: AmbientSoundPanelProps) {
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.5);
  const [selectedCategory, setSelectedCategory] = useState<string>('nature');

  const handleSoundPress = useCallback(async (sound: AmbientSound) => {
    if (sound.premium) {
      // In production, show premium upgrade modal
      console.log('Premium sound - show upgrade modal');
      return;
    }

    if (activeSound === sound.id) {
      // Toggle off
      await ambientSoundService.stop();
      setActiveSound(null);
      onSoundChange?.(null);
    } else {
      // Play new sound
      await ambientSoundService.play(sound.id);
      setActiveSound(sound.id);
      onSoundChange?.(sound.id);
    }
  }, [activeSound, onSoundChange]);

  const handleVolumeChange = useCallback((newVolume: number) => {
    setVolume(newVolume);
    ambientSoundService.setVolume(newVolume);
  }, []);

  const handleStopAll = useCallback(async () => {
    await ambientSoundService.stop();
    setActiveSound(null);
    onSoundChange?.(null);
  }, [onSoundChange]);

  const filteredSounds = AMBIENT_SOUNDS.filter(s => s.category === selectedCategory);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />
        <View style={styles.panel}>
          {/* Handle */}
          <View style={styles.handleContainer}>
            <View style={styles.handle} />
          </View>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Ambient Sounds</Text>
            {activeSound && (
              <TouchableOpacity onPress={handleStopAll} style={styles.stopButton}>
                <Text style={styles.stopButtonText}>Stop</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Now Playing */}
          {activeSound && (
            <View style={styles.nowPlaying}>
              <View style={styles.nowPlayingInfo}>
                <Text style={styles.nowPlayingLabel}>Now Playing</Text>
                <Text style={styles.nowPlayingName}>
                  {AMBIENT_SOUNDS.find(s => s.id === activeSound)?.name}
                </Text>
              </View>
              <View style={styles.volumeControl}>
                <Text style={styles.volumeIcon}>🔊</Text>
                <View style={styles.volumeBar}>
                  {[0.25, 0.5, 0.75, 1].map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={[
                        styles.volumeDot,
                        volume >= level && styles.volumeDotActive
                      ]}
                      onPress={() => handleVolumeChange(level)}
                    />
                  ))}
                </View>
              </View>
            </View>
          )}

          {/* Category Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
            contentContainerStyle={styles.categoryContainer}
          >
            {SOUND_CATEGORIES.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryTab,
                  selectedCategory === category.id && styles.categoryTabActive
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Text style={styles.categoryIcon}>{category.icon}</Text>
                <Text style={[
                  styles.categoryName,
                  selectedCategory === category.id && styles.categoryNameActive
                ]}>
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Sound Grid */}
          <ScrollView
            style={styles.soundsScroll}
            contentContainerStyle={styles.soundsGrid}
            showsVerticalScrollIndicator={false}
          >
            {filteredSounds.map((sound) => (
              <SoundItem
                key={sound.id}
                sound={sound}
                isActive={activeSound === sound.id}
                onPress={() => handleSoundPress(sound)}
              />
            ))}
          </ScrollView>

          {/* Close button */}
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// Compact button for FocusScreen header
interface SoundButtonProps {
  activeSound: string | null;
  onPress: () => void;
}

export function SoundButton({ activeSound, onPress }: SoundButtonProps) {
  const sound = activeSound ? AMBIENT_SOUNDS.find(s => s.id === activeSound) : null;

  return (
    <TouchableOpacity
      style={[styles.soundButton, activeSound && styles.soundButtonActive]}
      onPress={onPress}
      accessibilityLabel={activeSound ? `Playing ${sound?.name}. Tap to change.` : 'Open ambient sounds'}
    >
      <Text style={styles.soundButtonIcon}>
        {sound?.icon || '🎵'}
      </Text>
      {activeSound && (
        <View style={styles.soundButtonDot} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
  },
  panel: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingBottom: SPACING.xl,
    maxHeight: '75%',
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.divider,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  stopButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.errorLight,
    borderRadius: RADIUS.full,
  },
  stopButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.error,
  },
  nowPlaying: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.tintLight,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
  },
  nowPlayingInfo: {},
  nowPlayingLabel: {
    fontSize: 11,
    color: COLORS.tint,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  nowPlayingName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.tintDark,
    marginTop: 2,
  },
  volumeControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  volumeIcon: {
    fontSize: 16,
  },
  volumeBar: {
    flexDirection: 'row',
    gap: 4,
  },
  volumeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.divider,
  },
  volumeDotActive: {
    backgroundColor: COLORS.tint,
  },
  categoryScroll: {
    flexGrow: 0,
  },
  categoryContainer: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  categoryTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.full,
  },
  categoryTabActive: {
    backgroundColor: COLORS.tint,
  },
  categoryIcon: {
    fontSize: 14,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  categoryNameActive: {
    color: COLORS.textInverse,
  },
  soundsScroll: {
    flex: 1,
    marginTop: SPACING.md,
  },
  soundsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  soundItem: {
    width: '30%',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.xs,
  },
  soundItemActive: {
    backgroundColor: COLORS.tintLight,
    borderWidth: 2,
    borderColor: COLORS.tint,
  },
  soundIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    ...SHADOWS.sm,
  },
  soundIconActive: {
    backgroundColor: COLORS.tint,
  },
  soundIconText: {
    fontSize: 24,
  },
  playingIndicator: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.card,
  },
  playingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.textInverse,
  },
  soundName: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  soundNameActive: {
    color: COLORS.tintDark,
    fontWeight: '600',
  },
  premiumBadge: {
    position: 'absolute',
    top: SPACING.xs,
    right: SPACING.xs,
    backgroundColor: COLORS.warning,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  premiumText: {
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.textInverse,
  },
  closeButton: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },

  // Sound Button (for header)
  soundButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  soundButtonActive: {
    backgroundColor: COLORS.tintLight,
  },
  soundButtonIcon: {
    fontSize: 20,
  },
  soundButtonDot: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
    borderWidth: 1,
    borderColor: COLORS.card,
  },
});
