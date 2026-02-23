/**
 * GardenView — Living garden UI components.
 *
 * Sub-components:
 * - GardenOverview: grid with plant emoji at growth stages
 * - DyingPlantAlert: urgent banner for withering plants
 * - GardenCompact: mini widget for HomeScreen
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';
import { GardenService, GardenPlant, PlantStage } from '../services/gardenService';

// ─── Stage visual config ────────────────────────────────────────────────────

const STAGE_CONFIG: Record<PlantStage, { opacity: number; scale: number; label: string }> = {
  seed: { opacity: 0.5, scale: 0.6, label: 'Seed' },
  sprout: { opacity: 0.7, scale: 0.75, label: 'Sprout' },
  growing: { opacity: 0.85, scale: 0.9, label: 'Growing' },
  blooming: { opacity: 1, scale: 1, label: 'Blooming' },
  withering: { opacity: 0.6, scale: 0.85, label: 'Dying!' },
  dead: { opacity: 0.3, scale: 0.7, label: 'Dead' },
};

// ─── DyingPlantAlert ────────────────────────────────────────────────────────

interface DyingPlantAlertProps {
  plants: GardenPlant[];
  onPress: () => void;
}

export function DyingPlantAlert({ plants, onPress }: DyingPlantAlertProps) {
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Shake animation
    const shake = Animated.loop(
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 3, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -3, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
        Animated.delay(2000),
      ])
    );
    shake.start();
    return () => shake.stop();
  }, []);

  if (plants.length === 0) return null;

  const plant = plants[0];

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <Animated.View style={[s.alertCard, { transform: [{ translateX: shakeAnim }] }]}>
        <Text style={s.alertEmoji}>{plant.emoji}</Text>
        <View style={s.alertTextWrap}>
          <Text style={s.alertTitle}>
            Your {plant.name} is dying!
          </Text>
          <Text style={s.alertSub}>
            Focus now to save it — health at {plant.health}%
          </Text>
        </View>
        <Text style={s.alertUrgent}>SOS</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

// ─── GardenCompact ──────────────────────────────────────────────────────────

interface GardenCompactProps {
  onPress?: () => void;
}

export function GardenCompact({ onPress }: GardenCompactProps) {
  const [plants, setPlants] = useState<GardenPlant[]>([]);
  const [gardenLevel, setGardenLevel] = useState(1);

  useEffect(() => {
    loadGarden();
  }, []);

  const loadGarden = async () => {
    const living = await GardenService.getLivingPlants();
    setPlants(living.slice(0, 3));
    const stats = await GardenService.getGardenStats();
    setGardenLevel(stats.gardenLevel);
  };

  if (plants.length === 0) return null;

  return (
    <TouchableOpacity
      style={s.compactContainer}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={s.compactHeader}>
        <Text style={s.compactTitle}>My Garden</Text>
        <View style={s.levelBadge}>
          <Text style={s.levelText}>Lv.{gardenLevel}</Text>
        </View>
      </View>

      <View style={s.compactPlants}>
        {plants.map((plant) => {
          const config = STAGE_CONFIG[plant.stage];
          const isWithering = plant.stage === 'withering';
          return (
            <View key={plant.id} style={s.compactPlant}>
              <Text style={[
                s.compactEmoji,
                { opacity: config.opacity, transform: [{ scale: config.scale }] },
                isWithering && s.witheringTint,
              ]}>
                {plant.emoji}
              </Text>
              <View style={s.healthBar}>
                <View
                  style={[
                    s.healthFill,
                    {
                      width: `${plant.health}%` as any,
                      backgroundColor: plant.health > 50 ? '#34C759' :
                                       plant.health > 20 ? '#FF9500' : '#FF3B30',
                    },
                  ]}
                />
              </View>
              <Text style={[
                s.compactStage,
                isWithering && { color: '#FF3B30' },
              ]}>
                {config.label}
              </Text>
            </View>
          );
        })}
      </View>
    </TouchableOpacity>
  );
}

// ─── GardenOverview ─────────────────────────────────────────────────────────

interface GardenOverviewProps {
  onPlantPress?: (plant: GardenPlant) => void;
}

export function GardenOverview({ onPlantPress }: GardenOverviewProps) {
  const [plants, setPlants] = useState<GardenPlant[]>([]);
  const [stats, setStats] = useState({ bloomed: 0, lost: 0, gardenLevel: 1 });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    const state = await GardenService.loadState();
    setPlants(state.plants);
    const s = await GardenService.getGardenStats();
    setStats(s);
  };

  return (
    <View style={s.overviewContainer}>
      <View style={s.overviewHeader}>
        <Text style={s.overviewTitle}>Garden</Text>
        <Text style={s.overviewStats}>
          {stats.bloomed} bloomed · {stats.lost} lost · Lv.{stats.gardenLevel}
        </Text>
      </View>

      <View style={s.overviewGrid}>
        {plants.map((plant) => {
          const config = STAGE_CONFIG[plant.stage];
          const isWithering = plant.stage === 'withering';
          const isDead = plant.stage === 'dead';

          return (
            <TouchableOpacity
              key={plant.id}
              style={[
                s.gridPlant,
                isWithering && s.gridPlantWithering,
                isDead && s.gridPlantDead,
              ]}
              onPress={() => onPlantPress?.(plant)}
              activeOpacity={0.7}
            >
              <Text style={[s.gridEmoji, { opacity: config.opacity }]}>
                {plant.emoji}
              </Text>
              <Text style={[s.gridName, isDead && { color: COLORS.textTertiary }]}>
                {plant.name}
              </Text>
              <View style={s.healthBar}>
                <View
                  style={[
                    s.healthFill,
                    {
                      width: `${plant.health}%` as any,
                      backgroundColor: plant.health > 50 ? '#34C759' :
                                       plant.health > 20 ? '#FF9500' : '#FF3B30',
                    },
                  ]}
                />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

// ─── Styles ─────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  // Dying alert
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF3B3010',
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: '#FF3B3030',
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  alertEmoji: {
    fontSize: 28,
    marginRight: SPACING.sm,
  },
  alertTextWrap: {
    flex: 1,
  },
  alertTitle: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
    color: '#FF3B30',
  },
  alertSub: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  alertUrgent: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '800',
    color: '#FF3B30',
    backgroundColor: '#FF3B3015',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },

  // Compact
  compactContainer: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  compactTitle: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  levelBadge: {
    backgroundColor: `${BRAND.blue}15`,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  levelText: {
    fontSize: 11,
    fontWeight: '700',
    color: BRAND.blue,
  },
  compactPlants: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  compactPlant: {
    alignItems: 'center',
    width: 70,
  },
  compactEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  witheringTint: {
    opacity: 0.5,
  },
  compactStage: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  healthBar: {
    width: '100%',
    height: 4,
    backgroundColor: COLORS.subtle,
    borderRadius: 2,
    overflow: 'hidden',
  },
  healthFill: {
    height: '100%',
    borderRadius: 2,
  },

  // Overview
  overviewContainer: {
    padding: SPACING.md,
  },
  overviewHeader: {
    marginBottom: SPACING.md,
  },
  overviewTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  overviewStats: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  gridPlant: {
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.sm,
    width: '30%',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
      android: { elevation: 1 },
    }),
  },
  gridPlantWithering: {
    borderWidth: 1,
    borderColor: '#FF3B3040',
    backgroundColor: '#FF3B3008',
  },
  gridPlantDead: {
    opacity: 0.4,
  },
  gridEmoji: {
    fontSize: 36,
    marginBottom: 4,
  },
  gridName: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
});
