/**
 * FocusMusicMixer Component
 *
 * Premium soundscape mixer for layered ambient sounds
 * Allows users to create their perfect focus environment
 *
 * Features:
 * - Layer multiple ambient sounds
 * - Individual volume controls
 * - Preset combinations
 * - Smooth crossfading
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Dimensions,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { COLORS, SPACING, RADIUS, BRAND } from '../constants/theme';
import { haptics } from '../services/sound';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface SoundLayer {
  id: string;
  name: string;
  icon: string;
  category: 'nature' | 'urban' | 'music' | 'noise';
  volume: number;
  isPlaying: boolean;
}

export interface SoundPreset {
  id: string;
  name: string;
  icon: string;
  description: string;
  layers: { id: string; volume: number }[];
}

const AVAILABLE_SOUNDS: Omit<SoundLayer, 'volume' | 'isPlaying'>[] = [
  // Nature
  { id: 'rain', name: 'Rain', icon: '🌧️', category: 'nature' },
  { id: 'thunder', name: 'Thunder', icon: '⛈️', category: 'nature' },
  { id: 'forest', name: 'Forest', icon: '🌲', category: 'nature' },
  { id: 'ocean', name: 'Ocean Waves', icon: '🌊', category: 'nature' },
  { id: 'fire', name: 'Fireplace', icon: '🔥', category: 'nature' },
  { id: 'birds', name: 'Birds', icon: '🐦', category: 'nature' },
  { id: 'wind', name: 'Wind', icon: '💨', category: 'nature' },
  { id: 'stream', name: 'Stream', icon: '💧', category: 'nature' },

  // Urban
  { id: 'cafe', name: 'Coffee Shop', icon: '☕', category: 'urban' },
  { id: 'library', name: 'Library', icon: '📚', category: 'urban' },
  { id: 'train', name: 'Train', icon: '🚂', category: 'urban' },
  { id: 'keyboard', name: 'Keyboard', icon: '⌨️', category: 'urban' },

  // Music
  { id: 'lofi', name: 'Lo-Fi Beats', icon: '🎵', category: 'music' },
  { id: 'piano', name: 'Soft Piano', icon: '🎹', category: 'music' },
  { id: 'ambient', name: 'Ambient', icon: '🎧', category: 'music' },

  // Noise
  { id: 'white', name: 'White Noise', icon: '📻', category: 'noise' },
  { id: 'pink', name: 'Pink Noise', icon: '🩷', category: 'noise' },
  { id: 'brown', name: 'Brown Noise', icon: '🟤', category: 'noise' },
];

const PRESETS: SoundPreset[] = [
  {
    id: 'cozy-cabin',
    name: 'Cozy Cabin',
    icon: '🏔️',
    description: 'Rain on the roof, crackling fire',
    layers: [
      { id: 'rain', volume: 0.6 },
      { id: 'fire', volume: 0.4 },
      { id: 'thunder', volume: 0.2 },
    ],
  },
  {
    id: 'coffee-focus',
    name: 'Coffee Focus',
    icon: '☕',
    description: 'Busy cafe with lo-fi beats',
    layers: [
      { id: 'cafe', volume: 0.5 },
      { id: 'lofi', volume: 0.4 },
    ],
  },
  {
    id: 'nature-escape',
    name: 'Nature Escape',
    icon: '🌿',
    description: 'Forest ambiance with birds',
    layers: [
      { id: 'forest', volume: 0.7 },
      { id: 'birds', volume: 0.3 },
      { id: 'stream', volume: 0.4 },
    ],
  },
  {
    id: 'deep-focus',
    name: 'Deep Focus',
    icon: '🧠',
    description: 'Brown noise for concentration',
    layers: [
      { id: 'brown', volume: 0.6 },
      { id: 'ambient', volume: 0.2 },
    ],
  },
  {
    id: 'ocean-breeze',
    name: 'Ocean Breeze',
    icon: '🏖️',
    description: 'Waves and gentle wind',
    layers: [
      { id: 'ocean', volume: 0.7 },
      { id: 'wind', volume: 0.3 },
    ],
  },
  {
    id: 'night-train',
    name: 'Night Train',
    icon: '🌙',
    description: 'Rhythmic train journey',
    layers: [
      { id: 'train', volume: 0.6 },
      { id: 'rain', volume: 0.3 },
    ],
  },
];

interface FocusMusicMixerProps {
  onMixChange?: (layers: SoundLayer[]) => void;
  compact?: boolean;
}

export function FocusMusicMixer({ onMixChange, compact = false }: FocusMusicMixerProps) {
  const [activeLayers, setActiveLayers] = useState<SoundLayer[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<SoundLayer['category'] | 'all'>('all');
  const [masterVolume, setMasterVolume] = useState(0.7);

  const toggleSound = useCallback((soundId: string) => {
    haptics.light();
    setActiveLayers(prev => {
      const existing = prev.find(l => l.id === soundId);
      let newLayers: SoundLayer[];

      if (existing) {
        newLayers = prev.filter(l => l.id !== soundId);
      } else {
        const soundDef = AVAILABLE_SOUNDS.find(s => s.id === soundId);
        if (!soundDef) return prev;

        newLayers = [
          ...prev,
          { ...soundDef, volume: 0.5, isPlaying: true },
        ];
      }

      onMixChange?.(newLayers);
      return newLayers;
    });
  }, [onMixChange]);

  const updateVolume = useCallback((soundId: string, volume: number) => {
    setActiveLayers(prev => {
      const newLayers = prev.map(l =>
        l.id === soundId ? { ...l, volume } : l
      );
      onMixChange?.(newLayers);
      return newLayers;
    });
  }, [onMixChange]);

  const applyPreset = useCallback((preset: SoundPreset) => {
    haptics.medium();
    const newLayers: SoundLayer[] = preset.layers
      .map(({ id, volume }) => {
        const soundDef = AVAILABLE_SOUNDS.find(s => s.id === id);
        if (!soundDef) return null;
        return { ...soundDef, volume, isPlaying: true };
      })
      .filter((l): l is SoundLayer => l !== null);

    setActiveLayers(newLayers);
    onMixChange?.(newLayers);
  }, [onMixChange]);

  const clearAll = useCallback(() => {
    haptics.light();
    setActiveLayers([]);
    onMixChange?.([]);
  }, [onMixChange]);

  const filteredSounds = selectedCategory === 'all'
    ? AVAILABLE_SOUNDS
    : AVAILABLE_SOUNDS.filter(s => s.category === selectedCategory);

  const categories: { id: SoundLayer['category'] | 'all'; label: string; icon: string }[] = [
    { id: 'all', label: 'All', icon: '✨' },
    { id: 'nature', label: 'Nature', icon: '🌿' },
    { id: 'urban', label: 'Urban', icon: '🏙️' },
    { id: 'music', label: 'Music', icon: '🎵' },
    { id: 'noise', label: 'Noise', icon: '📻' },
  ];

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.compactRow}>
            {activeLayers.map(layer => (
              <TouchableOpacity
                key={layer.id}
                style={styles.compactChip}
                onPress={() => toggleSound(layer.id)}
              >
                <Text style={styles.compactIcon}>{layer.icon}</Text>
                <Text style={styles.compactName}>{layer.name}</Text>
              </TouchableOpacity>
            ))}
            {activeLayers.length > 0 && (
              <TouchableOpacity style={styles.compactClear} onPress={clearAll}>
                <Text style={styles.compactClearText}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Focus Soundscape</Text>
        <Text style={styles.subtitle}>Mix your perfect environment</Text>
      </View>

      {/* Presets */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Presets</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.presetsRow}
        >
          {PRESETS.map(preset => (
            <TouchableOpacity
              key={preset.id}
              style={styles.presetCard}
              onPress={() => applyPreset(preset)}
              activeOpacity={0.8}
            >
              <Text style={styles.presetIcon}>{preset.icon}</Text>
              <Text style={styles.presetName}>{preset.name}</Text>
              <Text style={styles.presetDesc}>{preset.description}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Active Layers */}
      {activeLayers.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Sounds</Text>
            <TouchableOpacity onPress={clearAll}>
              <Text style={styles.clearText}>Clear All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.activeLayers}>
            {activeLayers.map(layer => (
              <View key={layer.id} style={styles.activeLayer}>
                <TouchableOpacity
                  style={styles.layerIcon}
                  onPress={() => toggleSound(layer.id)}
                >
                  <Text style={styles.layerIconText}>{layer.icon}</Text>
                </TouchableOpacity>
                <View style={styles.layerInfo}>
                  <Text style={styles.layerName}>{layer.name}</Text>
                  <Slider
                    style={styles.slider}
                    minimumValue={0}
                    maximumValue={1}
                    value={layer.volume}
                    onValueChange={(v) => updateVolume(layer.id, v)}
                    minimumTrackTintColor={BRAND.blue}
                    maximumTrackTintColor={COLORS.subtle}
                    thumbTintColor={BRAND.blue}
                  />
                </View>
                <Text style={styles.volumeText}>
                  {Math.round(layer.volume * 100)}%
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryRow}
      >
        {categories.map(cat => (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.categoryChip,
              selectedCategory === cat.id && styles.categoryChipActive,
            ]}
            onPress={() => setSelectedCategory(cat.id)}
          >
            <Text style={styles.categoryIcon}>{cat.icon}</Text>
            <Text style={[
              styles.categoryLabel,
              selectedCategory === cat.id && styles.categoryLabelActive,
            ]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Sound Grid */}
      <ScrollView
        style={styles.soundGrid}
        contentContainerStyle={styles.soundGridContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.gridRow}>
          {filteredSounds.map(sound => {
            const isActive = activeLayers.some(l => l.id === sound.id);
            return (
              <TouchableOpacity
                key={sound.id}
                style={[
                  styles.soundCard,
                  isActive && styles.soundCardActive,
                ]}
                onPress={() => toggleSound(sound.id)}
                activeOpacity={0.8}
              >
                <Text style={styles.soundIcon}>{sound.icon}</Text>
                <Text style={[
                  styles.soundName,
                  isActive && styles.soundNameActive,
                ]}>
                  {sound.name}
                </Text>
                {isActive && (
                  <View style={styles.activeIndicator} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Master Volume */}
      <View style={styles.masterVolume}>
        <Text style={styles.masterLabel}>Master Volume</Text>
        <View style={styles.masterSliderRow}>
          <Text style={styles.masterIcon}>🔈</Text>
          <Slider
            style={styles.masterSlider}
            minimumValue={0}
            maximumValue={1}
            value={masterVolume}
            onValueChange={setMasterVolume}
            minimumTrackTintColor={BRAND.blue}
            maximumTrackTintColor={COLORS.subtle}
            thumbTintColor={BRAND.blue}
          />
          <Text style={styles.masterIcon}>🔊</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  // Header
  header: {
    padding: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  // Sections
  section: {
    marginBottom: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  clearText: {
    fontSize: 14,
    color: BRAND.blue,
    fontWeight: '500',
  },

  // Presets
  presetsRow: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  presetCard: {
    width: 140,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: { elevation: 2 },
    }),
  },
  presetIcon: {
    fontSize: 28,
    marginBottom: SPACING.xs,
  },
  presetName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  presetDesc: {
    fontSize: 11,
    color: COLORS.textTertiary,
    lineHeight: 14,
  },

  // Active Layers
  activeLayers: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  activeLayer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
  },
  layerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  layerIconText: {
    fontSize: 22,
  },
  layerInfo: {
    flex: 1,
  },
  layerName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  slider: {
    height: 20,
  },
  volumeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textTertiary,
    width: 40,
    textAlign: 'right',
  },

  // Category Filter
  categoryScroll: {
    maxHeight: 44,
    marginBottom: SPACING.md,
  },
  categoryRow: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    flexDirection: 'row',
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.subtle,
    gap: 6,
  },
  categoryChipActive: {
    backgroundColor: BRAND.blueSubtle,
    borderWidth: 1,
    borderColor: BRAND.blue,
  },
  categoryIcon: {
    fontSize: 14,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  categoryLabelActive: {
    color: BRAND.blue,
  },

  // Sound Grid
  soundGrid: {
    flex: 1,
  },
  soundGridContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  gridRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  soundCard: {
    width: (SCREEN_WIDTH - SPACING.lg * 2 - SPACING.sm * 3) / 4,
    aspectRatio: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.03,
        shadowRadius: 2,
      },
      android: { elevation: 1 },
    }),
  },
  soundCardActive: {
    backgroundColor: BRAND.blueSubtle,
    borderWidth: 2,
    borderColor: BRAND.blue,
  },
  soundIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  soundName: {
    fontSize: 10,
    fontWeight: '500',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  soundNameActive: {
    color: BRAND.blue,
    fontWeight: '600',
  },
  activeIndicator: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: BRAND.blue,
  },

  // Master Volume
  masterVolume: {
    padding: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  masterLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  masterSliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  masterSlider: {
    flex: 1,
    height: 30,
  },
  masterIcon: {
    fontSize: 18,
  },

  // Compact Mode
  compactContainer: {
    paddingVertical: SPACING.sm,
  },
  compactRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  compactChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BRAND.blueSubtle,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  compactIcon: {
    fontSize: 14,
  },
  compactName: {
    fontSize: 12,
    fontWeight: '500',
    color: BRAND.blue,
  },
  compactClear: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
  },
  compactClearText: {
    fontSize: 12,
    color: COLORS.textTertiary,
  },
});
