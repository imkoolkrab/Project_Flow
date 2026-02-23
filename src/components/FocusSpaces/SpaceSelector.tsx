/**
 * Focus Space Selector - Beautiful 3D space selection UI
 *
 * Features:
 * - Parallax card effects
 * - Category filtering
 * - Lock/unlock states
 * - Preview animations
 * - Favorite toggling
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Animated,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { COLORS, SPACING, RADIUS, FONT_SIZES, SHADOWS } from '../../constants/theme';
import {
  FocusSpacesService,
  type FocusSpace,
  type SpaceCategory,
} from '../../services/focusSpacesService';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.75;
const CARD_HEIGHT = 420;

interface SpaceSelectorProps {
  onSelectSpace: (space: FocusSpace) => void;
  selectedSpaceId?: string;
}

const CATEGORY_CONFIG: Record<SpaceCategory, { name: string; icon: string; color: string }> = {
  indoor: { name: 'Indoor', icon: 'home', color: '#E8863A' },
  outdoor: { name: 'Outdoor', icon: 'leaf', color: '#34C759' },
  fantasy: { name: 'Fantasy', icon: 'planet', color: '#AF52DE' },
  minimal: { name: 'Minimal', icon: 'square', color: '#8E8E93' },
  seasonal: { name: 'Seasonal', icon: 'snow', color: '#14A38B' },
};

export function SpaceSelector({ onSelectSpace, selectedSpaceId }: SpaceSelectorProps) {
  const [spaces, setSpaces] = useState<FocusSpace[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<SpaceCategory | 'all'>('all');
  const [favorites, setFavorites] = useState<string[]>([]);
  const scrollX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadSpaces();
    loadFavorites();
  }, []);

  const loadSpaces = async () => {
    const allSpaces = await FocusSpacesService.getAllSpaces();
    setSpaces(allSpaces);
  };

  const loadFavorites = async () => {
    const prefs = await FocusSpacesService.getPreferences();
    setFavorites(prefs.favoriteSpaces);
  };

  const toggleFavorite = async (spaceId: string) => {
    const isFavorited = await FocusSpacesService.toggleFavorite(spaceId);
    if (isFavorited) {
      setFavorites([...favorites, spaceId]);
    } else {
      setFavorites(favorites.filter(id => id !== spaceId));
    }
  };

  const filteredSpaces = selectedCategory === 'all'
    ? spaces
    : spaces.filter(s => s.category === selectedCategory);

  const categories: (SpaceCategory | 'all')[] = ['all', 'indoor', 'outdoor', 'fantasy', 'minimal', 'seasonal'];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Focus Spaces</Text>
        <Text style={styles.subtitle}>Choose your environment</Text>
      </View>

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContent}
      >
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          const config = cat === 'all' ? null : CATEGORY_CONFIG[cat];

          return (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryChip,
                isSelected && styles.categoryChipSelected,
                isSelected && config && { backgroundColor: config.color },
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              {config && (
                <Ionicons
                  name={config.icon as any}
                  size={16}
                  color={isSelected ? '#FFFFFF' : COLORS.textSecondary}
                />
              )}
              <Text
                style={[
                  styles.categoryText,
                  isSelected && styles.categoryTextSelected,
                ]}
              >
                {cat === 'all' ? 'All Spaces' : config?.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Space Cards */}
      <Animated.ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + SPACING.md}
        decelerationRate="fast"
        contentContainerStyle={styles.cardsContainer}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        {filteredSpaces.map((space, index) => (
          <SpaceCard
            key={space.id}
            space={space}
            index={index}
            scrollX={scrollX}
            isSelected={selectedSpaceId === space.id}
            isFavorite={favorites.includes(space.id)}
            onSelect={() => space.unlocked && onSelectSpace(space)}
            onToggleFavorite={() => toggleFavorite(space.id)}
          />
        ))}
      </Animated.ScrollView>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{spaces.filter(s => s.unlocked).length}</Text>
          <Text style={styles.statLabel}>Unlocked</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{favorites.length}</Text>
          <Text style={styles.statLabel}>Favorites</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{spaces.length - spaces.filter(s => s.unlocked).length}</Text>
          <Text style={styles.statLabel}>Locked</Text>
        </View>
      </View>
    </View>
  );
}

interface SpaceCardProps {
  space: FocusSpace;
  index: number;
  scrollX: Animated.Value;
  isSelected: boolean;
  isFavorite: boolean;
  onSelect: () => void;
  onToggleFavorite: () => void;
}

function SpaceCard({
  space,
  index,
  scrollX,
  isSelected,
  isFavorite,
  onSelect,
  onToggleFavorite,
}: SpaceCardProps) {
  const inputRange = [
    (index - 1) * (CARD_WIDTH + SPACING.md),
    index * (CARD_WIDTH + SPACING.md),
    (index + 1) * (CARD_WIDTH + SPACING.md),
  ];

  const scale = scrollX.interpolate({
    inputRange,
    outputRange: [0.9, 1, 0.9],
    extrapolate: 'clamp',
  });

  const opacity = scrollX.interpolate({
    inputRange,
    outputRange: [0.6, 1, 0.6],
    extrapolate: 'clamp',
  });

  const rotateY = scrollX.interpolate({
    inputRange,
    outputRange: ['15deg', '0deg', '-15deg'],
    extrapolate: 'clamp',
  });

  const config = CATEGORY_CONFIG[space.category];

  return (
    <Animated.View
      style={[
        styles.cardContainer,
        {
          transform: [{ scale }, { perspective: 1000 }, { rotateY }],
          opacity,
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.95}
        onPress={onSelect}
        disabled={!space.unlocked}
      >
        <View style={[styles.card, isSelected && styles.cardSelected]}>
          {/* Preview Image */}
          <View style={styles.cardImageContainer}>
            <LinearGradient
              colors={['#1a1a2e', '#16213e', '#0f3460']}
              style={styles.cardImage}
            >
              <Text style={styles.cardEmoji}>{space.icon}</Text>
            </LinearGradient>

            {/* Overlay gradient */}
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.8)']}
              style={styles.cardOverlay}
            />

            {/* Lock overlay */}
            {!space.unlocked && (
              <BlurView intensity={30} style={styles.lockOverlay}>
                <View style={styles.lockIcon}>
                  <Ionicons name="lock-closed" size={32} color="#FFFFFF" />
                </View>
                <Text style={styles.lockText}>
                  {space.unlockRequirement?.description || 'Locked'}
                </Text>
              </BlurView>
            )}

            {/* Favorite button */}
            <TouchableOpacity
              style={styles.favoriteButton}
              onPress={onToggleFavorite}
            >
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={24}
                color={isFavorite ? '#E8863A' : '#FFFFFF'}
              />
            </TouchableOpacity>

            {/* Category badge */}
            <View style={[styles.categoryBadge, { backgroundColor: config.color }]}>
              <Ionicons name={config.icon as any} size={12} color="#FFFFFF" />
              <Text style={styles.categoryBadgeText}>{config.name}</Text>
            </View>
          </View>

          {/* Card Content */}
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>{space.name}</Text>
            <Text style={styles.cardDescription} numberOfLines={2}>
              {space.description}
            </Text>

            {/* Features */}
            <View style={styles.cardFeatures}>
              {space.supportsDayNightCycle && (
                <View style={styles.featureBadge}>
                  <Ionicons name="sunny" size={14} color={COLORS.tint} />
                  <Text style={styles.featureBadgeText}>Day/Night</Text>
                </View>
              )}
              {space.supportsWeather && (
                <View style={styles.featureBadge}>
                  <Ionicons name="rainy" size={14} color={COLORS.tint} />
                  <Text style={styles.featureBadgeText}>Weather</Text>
                </View>
              )}
              {space.supportsSeasons && (
                <View style={styles.featureBadge}>
                  <Ionicons name="leaf" size={14} color={COLORS.tint} />
                  <Text style={styles.featureBadgeText}>Seasons</Text>
                </View>
              )}
            </View>

            {/* Stats row */}
            <View style={styles.cardStats}>
              <View style={styles.cardStat}>
                <Ionicons name="flame" size={16} color="#E8863A" />
                <Text style={styles.cardStatText}>+{space.focusBoost}% focus</Text>
              </View>
              <View style={styles.cardStat}>
                <Ionicons name="people" size={16} color="#14A38B" />
                <Text style={styles.cardStatText}>{space.popularity}% popular</Text>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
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
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  categoryScroll: {
    maxHeight: 50,
    marginBottom: SPACING.md,
  },
  categoryContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: COLORS.cardBg,
    marginRight: SPACING.sm,
    gap: 6,
  },
  categoryChipSelected: {
    backgroundColor: COLORS.tint,
  },
  categoryText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  categoryTextSelected: {
    color: '#FFFFFF',
  },
  cardsContainer: {
    paddingHorizontal: (width - CARD_WIDTH) / 2 - SPACING.md / 2,
    paddingVertical: SPACING.md,
  },
  cardContainer: {
    width: CARD_WIDTH,
    marginHorizontal: SPACING.md / 2,
  },
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.large,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  cardSelected: {
    borderColor: COLORS.tint,
  },
  cardImageContainer: {
    height: 220,
    position: 'relative',
  },
  cardImage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardEmoji: {
    fontSize: 80,
  },
  cardOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  lockOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  lockIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  lockText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    paddingHorizontal: SPACING.lg,
  },
  favoriteButton: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryBadge: {
    position: 'absolute',
    top: SPACING.md,
    left: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cardContent: {
    padding: SPACING.lg,
  },
  cardTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  cardFeatures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  featureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.tint + '15',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  featureBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.tint,
  },
  cardStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardStatText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.cardBg,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.lg,
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: COLORS.border,
  },
});

export default SpaceSelector;
