import React, { useState, useRef, useEffect } from 'react';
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
 * Binaural Beats & Advanced Soundscapes
 *
 * Science-backed audio for enhanced focus:
 * - Alpha waves (8-14 Hz): Relaxed focus, creativity
 * - Beta waves (14-30 Hz): Active thinking, concentration
 * - Theta waves (4-8 Hz): Deep meditation, flow state
 * - Gamma waves (30-100 Hz): Peak performance, insight
 *
 * Note: In a production app, these would play actual audio.
 * This component provides the UI and state management.
 */

export interface Soundscape {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'binaural' | 'nature' | 'ambient' | 'music';
  frequency?: string; // For binaural beats
  color: string;
  duration?: number; // Suggested duration in minutes
  benefits: string[];
  isPremium?: boolean;
}

export const SOUNDSCAPES: Soundscape[] = [
  // Binaural Beats
  {
    id: 'alpha-focus',
    name: 'Alpha Focus',
    description: 'Relaxed alertness for creative work',
    icon: '🧠',
    category: 'binaural',
    frequency: '10 Hz Alpha',
    color: '#8B5CF6',
    duration: 25,
    benefits: ['Enhanced creativity', 'Calm focus', 'Stress reduction'],
  },
  {
    id: 'beta-concentration',
    name: 'Beta Concentration',
    description: 'Active focus for analytical tasks',
    icon: '⚡',
    category: 'binaural',
    frequency: '18 Hz Beta',
    color: '#F59E0B',
    duration: 45,
    benefits: ['Sharp concentration', 'Problem solving', 'Mental clarity'],
  },
  {
    id: 'theta-flow',
    name: 'Theta Flow State',
    description: 'Deep immersion for complex work',
    icon: '🌊',
    category: 'binaural',
    frequency: '6 Hz Theta',
    color: BRAND.blue,
    duration: 60,
    benefits: ['Flow state', 'Deep learning', 'Intuition'],
  },
  {
    id: 'gamma-peak',
    name: 'Gamma Peak Performance',
    description: 'Maximum cognitive performance',
    icon: '🔥',
    category: 'binaural',
    frequency: '40 Hz Gamma',
    color: BRAND.pink,
    duration: 30,
    benefits: ['Peak performance', 'Insight', 'Memory consolidation'],
    isPremium: true,
  },

  // Nature Sounds
  {
    id: 'rain-forest',
    name: 'Rain Forest',
    description: 'Gentle rain with forest ambiance',
    icon: '🌧️',
    category: 'nature',
    color: '#22C55E',
    benefits: ['Relaxation', 'White noise', 'Sleep quality'],
  },
  {
    id: 'ocean-waves',
    name: 'Ocean Waves',
    description: 'Rhythmic ocean sounds',
    icon: '🌊',
    category: 'nature',
    color: '#06B6D4',
    benefits: ['Stress relief', 'Meditation', 'Natural rhythm'],
  },
  {
    id: 'mountain-stream',
    name: 'Mountain Stream',
    description: 'Flowing water over rocks',
    icon: '🏔️',
    category: 'nature',
    color: '#14B8A6',
    benefits: ['Mental clarity', 'Peaceful focus', 'Grounding'],
  },
  {
    id: 'thunderstorm',
    name: 'Distant Thunder',
    description: 'Thunder and rain from afar',
    icon: '⛈️',
    category: 'nature',
    color: '#6366F1',
    benefits: ['Deep focus', 'Cozy atmosphere', 'Blocking distractions'],
  },

  // Ambient
  {
    id: 'coffee-shop',
    name: 'Coffee Shop',
    description: 'Bustling cafe ambiance',
    icon: '☕',
    category: 'ambient',
    color: '#92400E',
    benefits: ['Social energy', 'Productivity boost', 'Creativity'],
  },
  {
    id: 'library-quiet',
    name: 'Library Quiet',
    description: 'Soft library atmosphere',
    icon: '📚',
    category: 'ambient',
    color: '#78716C',
    benefits: ['Deep reading', 'Study mode', 'Concentration'],
  },
  {
    id: 'space-station',
    name: 'Space Station',
    description: 'Futuristic space ambiance',
    icon: '🚀',
    category: 'ambient',
    color: '#1E3A5F',
    benefits: ['Isolation', 'Future thinking', 'Unique atmosphere'],
    isPremium: true,
  },

  // Lo-Fi Music
  {
    id: 'lofi-study',
    name: 'Lo-Fi Study',
    description: 'Chill beats for studying',
    icon: '🎵',
    category: 'music',
    color: '#EC4899',
    benefits: ['Mood boost', 'Steady rhythm', 'Background focus'],
  },
  {
    id: 'piano-ambient',
    name: 'Piano Ambient',
    description: 'Soft piano melodies',
    icon: '🎹',
    category: 'music',
    color: '#A855F7',
    benefits: ['Emotional balance', 'Creative flow', 'Relaxation'],
  },
];

// Category filter buttons
const CATEGORIES = [
  { id: 'all', label: 'All', icon: '✨' },
  { id: 'binaural', label: 'Binaural', icon: '🧠' },
  { id: 'nature', label: 'Nature', icon: '🌿' },
  { id: 'ambient', label: 'Ambient', icon: '🏙️' },
  { id: 'music', label: 'Music', icon: '🎵' },
];

// Soundscape Card Component
function SoundscapeCard({
  soundscape,
  isActive,
  isPlaying,
  onPress,
}: {
  soundscape: Soundscape;
  isActive: boolean;
  isPlaying: boolean;
  onPress: () => void;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isPlaying) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.02, duration: 1500, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isPlaying]);

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      onPressIn={() => {
        Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true }).start();
      }}
      onPressOut={() => {
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
      }}
    >
      <Animated.View style={[
        styles.soundscapeCard,
        isActive && styles.soundscapeCardActive,
        { transform: [{ scale: Animated.multiply(scaleAnim, pulseAnim) }] }
      ]}>
        {/* Background gradient */}
        <LinearGradient
          colors={isActive ? [`${soundscape.color}20`, `${soundscape.color}05`] : ['transparent', 'transparent']}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />

        {/* Premium badge */}
        {soundscape.isPremium && (
          <View style={styles.premiumBadge}>
            <Text style={styles.premiumText}>PRO</Text>
          </View>
        )}

        {/* Icon */}
        <View style={[styles.soundscapeIcon, { backgroundColor: `${soundscape.color}15` }]}>
          <Text style={styles.soundscapeEmoji}>{soundscape.icon}</Text>
          {isPlaying && (
            <View style={styles.playingIndicator}>
              <View style={[styles.playingBar, styles.playingBar1]} />
              <View style={[styles.playingBar, styles.playingBar2]} />
              <View style={[styles.playingBar, styles.playingBar3]} />
            </View>
          )}
        </View>

        {/* Content */}
        <View style={styles.soundscapeContent}>
          <Text style={styles.soundscapeName}>{soundscape.name}</Text>
          <Text style={styles.soundscapeDescription} numberOfLines={1}>
            {soundscape.description}
          </Text>
          {soundscape.frequency && (
            <View style={[styles.frequencyBadge, { backgroundColor: `${soundscape.color}15` }]}>
              <Text style={[styles.frequencyText, { color: soundscape.color }]}>
                {soundscape.frequency}
              </Text>
            </View>
          )}
        </View>

        {/* Active indicator */}
        {isActive && (
          <View style={[styles.activeBar, { backgroundColor: soundscape.color }]} />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

// Benefits list component
function BenefitsList({ benefits, color }: { benefits: string[]; color: string }) {
  return (
    <View style={styles.benefitsList}>
      {benefits.map((benefit, index) => (
        <View key={index} style={[styles.benefitItem, { backgroundColor: `${color}10` }]}>
          <Text style={[styles.benefitText, { color }]}>✓ {benefit}</Text>
        </View>
      ))}
    </View>
  );
}

// Main Soundscape Selector
export function SoundscapeSelector({
  selectedId,
  isPlaying,
  onSelect,
  onTogglePlay,
}: {
  selectedId: string | null;
  isPlaying: boolean;
  onSelect: (soundscape: Soundscape) => void;
  onTogglePlay: () => void;
}) {
  const [category, setCategory] = useState('all');
  const selectedSoundscape = SOUNDSCAPES.find(s => s.id === selectedId);

  const filteredSoundscapes = category === 'all'
    ? SOUNDSCAPES
    : SOUNDSCAPES.filter(s => s.category === category);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Soundscapes</Text>
        <Text style={styles.subtitle}>Science-backed audio for focus</Text>
      </View>

      {/* Category filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesScroll}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.categoryButton,
              category === cat.id && styles.categoryButtonActive,
            ]}
            onPress={() => setCategory(cat.id)}
          >
            <Text style={styles.categoryIcon}>{cat.icon}</Text>
            <Text style={[
              styles.categoryLabel,
              category === cat.id && styles.categoryLabelActive,
            ]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Selected soundscape details */}
      {selectedSoundscape && (
        <View style={[styles.selectedCard, { borderColor: `${selectedSoundscape.color}40` }]}>
          <LinearGradient
            colors={[`${selectedSoundscape.color}10`, 'transparent']}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.selectedHeader}>
            <View style={[styles.selectedIcon, { backgroundColor: `${selectedSoundscape.color}20` }]}>
              <Text style={styles.selectedEmoji}>{selectedSoundscape.icon}</Text>
            </View>
            <View style={styles.selectedInfo}>
              <Text style={styles.selectedName}>{selectedSoundscape.name}</Text>
              <Text style={styles.selectedDescription}>{selectedSoundscape.description}</Text>
            </View>
            <TouchableOpacity
              style={[styles.playButton, { backgroundColor: selectedSoundscape.color }]}
              onPress={onTogglePlay}
            >
              <Text style={styles.playButtonText}>{isPlaying ? '❚❚' : '▶'}</Text>
            </TouchableOpacity>
          </View>
          <BenefitsList benefits={selectedSoundscape.benefits} color={selectedSoundscape.color} />
        </View>
      )}

      {/* Soundscape grid */}
      <ScrollView
        style={styles.soundscapesList}
        showsVerticalScrollIndicator={false}
      >
        {filteredSoundscapes.map((soundscape) => (
          <SoundscapeCard
            key={soundscape.id}
            soundscape={soundscape}
            isActive={selectedId === soundscape.id}
            isPlaying={selectedId === soundscape.id && isPlaying}
            onPress={() => onSelect(soundscape)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

// Compact soundscape widget for focus screen
export function SoundscapeWidget({
  soundscape,
  isPlaying,
  onToggle,
  onExpand,
}: {
  soundscape: Soundscape | null;
  isPlaying: boolean;
  onToggle: () => void;
  onExpand: () => void;
}) {
  if (!soundscape) {
    return (
      <TouchableOpacity style={styles.widgetEmpty} onPress={onExpand}>
        <Text style={styles.widgetEmptyIcon}>🎵</Text>
        <Text style={styles.widgetEmptyText}>Add soundscape</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.widget, { borderColor: `${soundscape.color}40` }]}
      onPress={onExpand}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={[`${soundscape.color}15`, 'transparent']}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      />

      <View style={styles.widgetContent}>
        <Text style={styles.widgetEmoji}>{soundscape.icon}</Text>
        <View style={styles.widgetInfo}>
          <Text style={styles.widgetName}>{soundscape.name}</Text>
          {soundscape.frequency && (
            <Text style={[styles.widgetFrequency, { color: soundscape.color }]}>
              {soundscape.frequency}
            </Text>
          )}
        </View>
      </View>

      <TouchableOpacity
        style={[styles.widgetPlayButton, { backgroundColor: soundscape.color }]}
        onPress={onToggle}
      >
        <Text style={styles.widgetPlayIcon}>{isPlaying ? '❚❚' : '▶'}</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

// AI-recommended soundscape
export function AISoundscapeRecommendation({
  recommendation,
  reason,
  onAccept,
  onDismiss,
}: {
  recommendation: Soundscape;
  reason: string;
  onAccept: () => void;
  onDismiss: () => void;
}) {
  return (
    <View style={[styles.aiRecommendation, { borderColor: `${recommendation.color}30` }]}>
      <LinearGradient
        colors={[`${recommendation.color}10`, 'transparent']}
        style={StyleSheet.absoluteFillObject}
      />

      <View style={styles.aiHeader}>
        <View style={styles.aiPill}>
          <Text style={styles.aiPillText}>AI</Text>
        </View>
        <Text style={styles.aiLabel}>Recommended for you</Text>
      </View>

      <View style={styles.aiContent}>
        <View style={[styles.aiIcon, { backgroundColor: `${recommendation.color}20` }]}>
          <Text style={styles.aiEmoji}>{recommendation.icon}</Text>
        </View>
        <View style={styles.aiInfo}>
          <Text style={styles.aiName}>{recommendation.name}</Text>
          <Text style={styles.aiReason}>{reason}</Text>
        </View>
      </View>

      <View style={styles.aiActions}>
        <TouchableOpacity style={styles.aiDismiss} onPress={onDismiss}>
          <Text style={styles.aiDismissText}>Not now</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.aiAccept, { backgroundColor: recommendation.color }]}
          onPress={onAccept}
        >
          <Text style={styles.aiAcceptText}>Play</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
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
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 4,
  },

  // Categories
  categoriesScroll: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    gap: SPACING.sm,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.subtle,
    gap: 6,
  },
  categoryButtonActive: {
    backgroundColor: BRAND.blue,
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
    color: '#FFFFFF',
  },

  // Selected card
  selectedCard: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    overflow: 'hidden',
  },
  selectedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  selectedIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedEmoji: {
    fontSize: 28,
  },
  selectedInfo: {
    flex: 1,
  },
  selectedName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  selectedDescription: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonText: {
    fontSize: 18,
    color: '#FFFFFF',
  },

  // Benefits
  benefitsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  benefitItem: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  benefitText: {
    fontSize: 11,
    fontWeight: '600',
  },

  // Soundscape list
  soundscapesList: {
    flex: 1,
    paddingHorizontal: SPACING.md,
  },
  soundscapeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.divider,
    overflow: 'hidden',
  },
  soundscapeCardActive: {
    borderColor: 'transparent',
  },
  premiumBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: BRAND.pink,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  premiumText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  soundscapeIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  soundscapeEmoji: {
    fontSize: 24,
  },
  playingIndicator: {
    position: 'absolute',
    bottom: 4,
    flexDirection: 'row',
    gap: 2,
  },
  playingBar: {
    width: 3,
    backgroundColor: COLORS.success,
    borderRadius: 1,
  },
  playingBar1: { height: 8 },
  playingBar2: { height: 12 },
  playingBar3: { height: 6 },
  soundscapeContent: {
    flex: 1,
  },
  soundscapeName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  soundscapeDescription: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  frequencyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    marginTop: 6,
  },
  frequencyText: {
    fontSize: 10,
    fontWeight: '700',
  },
  activeBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderTopLeftRadius: RADIUS.lg,
    borderBottomLeftRadius: RADIUS.lg,
  },

  // Widget
  widget: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.sm,
    borderWidth: 1,
    overflow: 'hidden',
  },
  widgetEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
    borderStyle: 'dashed',
    gap: SPACING.sm,
  },
  widgetEmptyIcon: {
    fontSize: 18,
    opacity: 0.5,
  },
  widgetEmptyText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textTertiary,
  },
  widgetContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  widgetEmoji: {
    fontSize: 20,
  },
  widgetInfo: {
    flex: 1,
  },
  widgetName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  widgetFrequency: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
  widgetPlayButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  widgetPlayIcon: {
    fontSize: 12,
    color: '#FFFFFF',
  },

  // AI Recommendation
  aiRecommendation: {
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.sm,
    padding: SPACING.md,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    overflow: 'hidden',
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  aiPill: {
    backgroundColor: BRAND.blue,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  aiPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  aiLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  aiContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  aiIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiEmoji: {
    fontSize: 26,
  },
  aiInfo: {
    flex: 1,
  },
  aiName: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  aiReason: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  aiActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  aiDismiss: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.subtle,
  },
  aiDismissText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  aiAccept: {
    flex: 2,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: RADIUS.md,
  },
  aiAcceptText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default SoundscapeSelector;
