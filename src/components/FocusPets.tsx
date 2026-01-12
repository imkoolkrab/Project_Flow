/**
 * Focus Pets - Gamification 3.0
 * Virtual companions that grow with your focus journey
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  Modal,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// ============================================
// TYPES
// ============================================

export type PetSpecies = 'phoenix' | 'dragon' | 'owl' | 'fox' | 'turtle' | 'wolf' | 'panda' | 'cat';
export type PetRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
export type PetMood = 'happy' | 'content' | 'tired' | 'hungry' | 'sleepy' | 'excited';
export type EvolutionStage = 'egg' | 'baby' | 'juvenile' | 'adult' | 'elder' | 'mythic';

export interface FocusPet {
  id: string;
  name: string;
  species: PetSpecies;
  rarity: PetRarity;
  stage: EvolutionStage;
  level: number;
  xp: number;
  xpToNextLevel: number;
  mood: PetMood;
  hunger: number; // 0-100
  energy: number; // 0-100
  happiness: number; // 0-100
  focusMinutesToday: number;
  totalFocusMinutes: number;
  abilities: PetAbility[];
  accessories: PetAccessory[];
  obtainedDate: Date;
  evolutionProgress: number;
  lastFedTime: Date;
  lastPlayedTime: Date;
}

export interface PetAbility {
  id: string;
  name: string;
  description: string;
  icon: string;
  cooldown: number; // minutes
  effect: PetEffect;
  unlockLevel: number;
  isActive: boolean;
}

export interface PetEffect {
  type: 'focus_boost' | 'xp_multiplier' | 'streak_shield' | 'motivation' | 'calm' | 'energy';
  value: number;
  duration: number; // minutes
}

export interface PetAccessory {
  id: string;
  name: string;
  icon: string;
  slot: 'head' | 'body' | 'background';
  rarity: PetRarity;
  bonus?: string;
}

export interface PetFood {
  id: string;
  name: string;
  icon: string;
  energy: number;
  happiness: number;
  cost: number; // focus coins
}

// ============================================
// PET DATA
// ============================================

export const PET_SPECIES: Record<PetSpecies, {
  name: string;
  emoji: string;
  description: string;
  baseAbility: string;
  color: string;
  rarity: PetRarity;
}> = {
  phoenix: {
    name: 'Phoenix',
    emoji: '🔥',
    description: 'Rises from distractions with renewed focus',
    baseAbility: 'Rebirth - Recover broken streaks once per week',
    color: '#FF6B35',
    rarity: 'legendary',
  },
  dragon: {
    name: 'Dragon',
    emoji: '🐉',
    description: 'Fierce protector of deep work time',
    baseAbility: 'Dragon\'s Roar - 2x XP for 30 minutes',
    color: '#9B59B6',
    rarity: 'epic',
  },
  owl: {
    name: 'Owl',
    emoji: '🦉',
    description: 'Wise guardian of late-night focus',
    baseAbility: 'Night Vision - Bonus XP after 8 PM',
    color: '#3498DB',
    rarity: 'rare',
  },
  fox: {
    name: 'Fox',
    emoji: '🦊',
    description: 'Quick and adaptable focus companion',
    baseAbility: 'Swift Focus - 15% shorter session goal',
    color: '#E67E22',
    rarity: 'uncommon',
  },
  turtle: {
    name: 'Turtle',
    emoji: '🐢',
    description: 'Master of patience and consistency',
    baseAbility: 'Steady Pace - Streak protection on weekends',
    color: '#27AE60',
    rarity: 'common',
  },
  wolf: {
    name: 'Wolf',
    emoji: '🐺',
    description: 'Pack leader for focus groups',
    baseAbility: 'Pack Boost - Bonus when focusing with friends',
    color: '#7F8C8D',
    rarity: 'rare',
  },
  panda: {
    name: 'Panda',
    emoji: '🐼',
    description: 'Zen master of calm focus',
    baseAbility: 'Inner Peace - Stress reduction during sessions',
    color: '#2C3E50',
    rarity: 'uncommon',
  },
  cat: {
    name: 'Cat',
    emoji: '🐱',
    description: 'Independent focus spirit',
    baseAbility: 'Cat Nap - Extra break time without penalty',
    color: '#E74C3C',
    rarity: 'common',
  },
};

export const EVOLUTION_STAGES: Record<EvolutionStage, {
  name: string;
  minLevel: number;
  sizeMultiplier: number;
  bonusAbilities: number;
}> = {
  egg: { name: 'Egg', minLevel: 0, sizeMultiplier: 0.5, bonusAbilities: 0 },
  baby: { name: 'Baby', minLevel: 1, sizeMultiplier: 0.7, bonusAbilities: 0 },
  juvenile: { name: 'Juvenile', minLevel: 10, sizeMultiplier: 0.85, bonusAbilities: 1 },
  adult: { name: 'Adult', minLevel: 25, sizeMultiplier: 1.0, bonusAbilities: 2 },
  elder: { name: 'Elder', minLevel: 50, sizeMultiplier: 1.1, bonusAbilities: 3 },
  mythic: { name: 'Mythic', minLevel: 100, sizeMultiplier: 1.2, bonusAbilities: 4 },
};

export const PET_FOODS: PetFood[] = [
  { id: 'berry', name: 'Focus Berry', icon: '🫐', energy: 10, happiness: 5, cost: 10 },
  { id: 'apple', name: 'Clarity Apple', icon: '🍎', energy: 20, happiness: 10, cost: 25 },
  { id: 'cookie', name: 'Flow Cookie', icon: '🍪', energy: 5, happiness: 25, cost: 30 },
  { id: 'cake', name: 'Achievement Cake', icon: '🎂', energy: 30, happiness: 30, cost: 50 },
  { id: 'golden', name: 'Golden Treat', icon: '✨', energy: 50, happiness: 50, cost: 100 },
];

const RARITY_COLORS: Record<PetRarity, string> = {
  common: '#9E9E9E',
  uncommon: '#4CAF50',
  rare: '#2196F3',
  epic: '#9C27B0',
  legendary: '#FF9800',
};

// ============================================
// ANIMATED PET
// ============================================

interface AnimatedPetProps {
  pet: FocusPet;
  size?: number;
  showEffects?: boolean;
}

export const AnimatedPet: React.FC<AnimatedPetProps> = ({
  pet,
  size = 120,
  showEffects = true,
}) => {
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  const species = PET_SPECIES[pet.species];
  const stage = EVOLUTION_STAGES[pet.stage];
  const actualSize = size * stage.sizeMultiplier;

  useEffect(() => {
    // Bounce animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -8,
          duration: 500,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 500,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Glow animation for legendary/epic
    if (pet.rarity === 'legendary' || pet.rarity === 'epic') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }

    // Float animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pet.rarity]);

  const moodEmoji = {
    happy: '✨',
    content: '😊',
    tired: '😴',
    hungry: '🍽️',
    sleepy: '💤',
    excited: '🎉',
  };

  return (
    <View style={[styles.petContainer, { width: actualSize + 40, height: actualSize + 60 }]}>
      {/* Glow effect for rare pets */}
      {(pet.rarity === 'legendary' || pet.rarity === 'epic') && showEffects && (
        <Animated.View
          style={[
            styles.glowEffect,
            {
              width: actualSize + 30,
              height: actualSize + 30,
              borderRadius: (actualSize + 30) / 2,
              backgroundColor: species.color,
              opacity: glowAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.2, 0.4],
              }),
            },
          ]}
        />
      )}

      {/* Pet */}
      <Animated.View
        style={[
          styles.pet,
          {
            transform: [
              { translateY: bounceAnim },
              {
                scale: floatAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 1.02],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={[styles.petEmoji, { fontSize: actualSize * 0.7 }]}>
          {species.emoji}
        </Text>
      </Animated.View>

      {/* Mood indicator */}
      <View style={styles.moodBadge}>
        <Text style={styles.moodEmoji}>{moodEmoji[pet.mood]}</Text>
      </View>

      {/* Level badge */}
      <View style={[styles.levelBadge, { backgroundColor: species.color }]}>
        <Text style={styles.levelText}>Lv.{pet.level}</Text>
      </View>
    </View>
  );
};

// ============================================
// PET STATS
// ============================================

interface PetStatsProps {
  pet: FocusPet;
  onFeed: () => void;
  onPlay: () => void;
}

export const PetStats: React.FC<PetStatsProps> = ({ pet, onFeed, onPlay }) => {
  const species = PET_SPECIES[pet.species];

  const StatBar: React.FC<{ label: string; value: number; color: string; icon: string }> = ({
    label,
    value,
    color,
    icon,
  }) => (
    <View style={styles.statBarContainer}>
      <View style={styles.statBarHeader}>
        <Text style={styles.statBarIcon}>{icon}</Text>
        <Text style={styles.statBarLabel}>{label}</Text>
        <Text style={styles.statBarValue}>{Math.round(value)}%</Text>
      </View>
      <View style={styles.statBar}>
        <View style={[styles.statBarFill, { width: `${value}%`, backgroundColor: color }]} />
      </View>
    </View>
  );

  return (
    <View style={styles.statsContainer}>
      <StatBar label="Hunger" value={pet.hunger} color="#FF6B35" icon="🍖" />
      <StatBar label="Energy" value={pet.energy} color="#4CAF50" icon="⚡" />
      <StatBar label="Happiness" value={pet.happiness} color="#FFD93D" icon="💖" />

      <View style={styles.xpContainer}>
        <View style={styles.xpHeader}>
          <Text style={styles.xpLabel}>XP to Level {pet.level + 1}</Text>
          <Text style={styles.xpValue}>{pet.xp}/{pet.xpToNextLevel}</Text>
        </View>
        <View style={styles.xpBar}>
          <LinearGradient
            colors={[species.color, `${species.color}99`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.xpFill, { width: `${(pet.xp / pet.xpToNextLevel) * 100}%` }]}
          />
        </View>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionButton, pet.hunger > 90 && styles.actionButtonDisabled]}
          onPress={onFeed}
          disabled={pet.hunger > 90}
        >
          <Text style={styles.actionButtonIcon}>🍖</Text>
          <Text style={styles.actionButtonText}>Feed</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, pet.energy < 20 && styles.actionButtonDisabled]}
          onPress={onPlay}
          disabled={pet.energy < 20}
        >
          <Text style={styles.actionButtonIcon}>🎾</Text>
          <Text style={styles.actionButtonText}>Play</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ============================================
// PET ABILITIES
// ============================================

interface PetAbilitiesProps {
  pet: FocusPet;
  onActivate: (ability: PetAbility) => void;
}

export const PetAbilities: React.FC<PetAbilitiesProps> = ({ pet, onActivate }) => {
  const species = PET_SPECIES[pet.species];

  return (
    <View style={styles.abilitiesContainer}>
      <Text style={styles.sectionTitle}>Abilities</Text>

      {/* Base ability */}
      <View style={styles.baseAbility}>
        <View style={[styles.abilityIcon, { backgroundColor: `${species.color}30` }]}>
          <Text style={styles.abilityEmoji}>{species.emoji}</Text>
        </View>
        <View style={styles.abilityInfo}>
          <Text style={styles.abilityName}>{species.name} Power</Text>
          <Text style={styles.abilityDescription}>{species.baseAbility}</Text>
        </View>
        <View style={styles.passiveBadge}>
          <Text style={styles.passiveText}>Passive</Text>
        </View>
      </View>

      {/* Unlocked abilities */}
      {pet.abilities.map((ability) => (
        <TouchableOpacity
          key={ability.id}
          style={[styles.abilityCard, !ability.isActive && styles.abilityCardReady]}
          onPress={() => onActivate(ability)}
          disabled={ability.isActive}
        >
          <View style={[styles.abilityIcon, { backgroundColor: 'rgba(108, 92, 231, 0.2)' }]}>
            <Text style={styles.abilityEmoji}>{ability.icon}</Text>
          </View>
          <View style={styles.abilityInfo}>
            <Text style={styles.abilityName}>{ability.name}</Text>
            <Text style={styles.abilityDescription}>{ability.description}</Text>
          </View>
          {ability.isActive ? (
            <View style={styles.activeBadge}>
              <Text style={styles.activeText}>Active</Text>
            </View>
          ) : (
            <View style={styles.useBadge}>
              <Text style={styles.useText}>Use</Text>
            </View>
          )}
        </TouchableOpacity>
      ))}

      {/* Locked abilities */}
      {pet.level < 10 && (
        <View style={styles.lockedAbility}>
          <Ionicons name="lock-closed" size={20} color="#666" />
          <Text style={styles.lockedText}>Unlock at Level 10</Text>
        </View>
      )}
    </View>
  );
};

// ============================================
// EVOLUTION PREVIEW
// ============================================

interface EvolutionPreviewProps {
  pet: FocusPet;
  onEvolve?: () => void;
}

export const EvolutionPreviewCard: React.FC<EvolutionPreviewProps> = ({ pet, onEvolve }) => {
  const species = PET_SPECIES[pet.species];
  const currentStage = EVOLUTION_STAGES[pet.stage];
  const stages: EvolutionStage[] = ['egg', 'baby', 'juvenile', 'adult', 'elder', 'mythic'];
  const currentIndex = stages.indexOf(pet.stage);
  const nextStage = stages[currentIndex + 1];
  const nextStageInfo = nextStage ? EVOLUTION_STAGES[nextStage] : null;

  const canEvolve = nextStageInfo && pet.level >= nextStageInfo.minLevel;

  return (
    <View style={styles.evolutionContainer}>
      <Text style={styles.sectionTitle}>Evolution Path</Text>

      <View style={styles.evolutionPath}>
        {stages.map((stage, i) => {
          const stageInfo = EVOLUTION_STAGES[stage];
          const isReached = pet.level >= stageInfo.minLevel;
          const isCurrent = stage === pet.stage;

          return (
            <View key={stage} style={styles.evolutionStage}>
              <View
                style={[
                  styles.evolutionNode,
                  isReached && styles.evolutionNodeReached,
                  isCurrent && styles.evolutionNodeCurrent,
                ]}
              >
                <Text style={[
                  styles.evolutionEmoji,
                  { fontSize: 16 + stageInfo.sizeMultiplier * 8 }
                ]}>
                  {stage === 'egg' ? '🥚' : species.emoji}
                </Text>
              </View>
              <Text style={[
                styles.evolutionLabel,
                isReached && styles.evolutionLabelReached,
              ]}>
                {stageInfo.name}
              </Text>
              <Text style={styles.evolutionLevel}>Lv.{stageInfo.minLevel}</Text>
              {i < stages.length - 1 && (
                <View style={[
                  styles.evolutionLine,
                  isReached && i < currentIndex && styles.evolutionLineReached,
                ]} />
              )}
            </View>
          );
        })}
      </View>

      {canEvolve && nextStageInfo && (
        <TouchableOpacity style={styles.evolveButton} onPress={onEvolve}>
          <LinearGradient
            colors={[species.color, `${species.color}CC`]}
            style={styles.evolveGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.evolveButtonText}>Evolve to {nextStageInfo.name}!</Text>
            <Text style={styles.evolveEmoji}>✨</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}
    </View>
  );
};

// ============================================
// PET COLLECTION
// ============================================

interface PetCollectionProps {
  pets: FocusPet[];
  activePet: FocusPet;
  onSelectPet: (pet: FocusPet) => void;
  onViewPet: (pet: FocusPet) => void;
}

export const PetCollection: React.FC<PetCollectionProps> = ({
  pets,
  activePet,
  onSelectPet,
  onViewPet,
}) => {
  return (
    <View style={styles.collectionContainer}>
      <View style={styles.collectionHeader}>
        <Text style={styles.sectionTitle}>Your Companions</Text>
        <Text style={styles.collectionCount}>{pets.length}/12</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {pets.map((pet) => {
          const species = PET_SPECIES[pet.species];
          const isActive = pet.id === activePet.id;

          return (
            <TouchableOpacity
              key={pet.id}
              style={[styles.collectionPet, isActive && styles.collectionPetActive]}
              onPress={() => onViewPet(pet)}
              onLongPress={() => onSelectPet(pet)}
            >
              <View style={[
                styles.collectionPetBorder,
                { borderColor: RARITY_COLORS[pet.rarity] }
              ]}>
                <Text style={styles.collectionPetEmoji}>{species.emoji}</Text>
              </View>
              <Text style={styles.collectionPetName} numberOfLines={1}>{pet.name}</Text>
              <Text style={styles.collectionPetLevel}>Lv.{pet.level}</Text>
              {isActive && (
                <View style={styles.activePetBadge}>
                  <Ionicons name="checkmark" size={10} color="#fff" />
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        {/* Empty slots */}
        {[...Array(Math.max(0, 4 - pets.length))].map((_, i) => (
          <View key={`empty-${i}`} style={styles.emptySlot}>
            <Ionicons name="add" size={24} color="#444" />
            <Text style={styles.emptySlotText}>New Pet</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

// ============================================
// EGG HATCHERY
// ============================================

interface EggHatcheryProps {
  eggs: { id: string; species: PetSpecies; progress: number; hatchAt: number }[];
  focusCoins: number;
  onBuyEgg: () => void;
  onHatch: (eggId: string) => void;
}

export const EggHatchery: React.FC<EggHatcheryProps> = ({
  eggs,
  focusCoins,
  onBuyEgg,
  onHatch,
}) => {
  const EGG_PRICES = {
    common: 100,
    uncommon: 250,
    rare: 500,
    epic: 1000,
    legendary: 2500,
  };

  return (
    <View style={styles.hatcheryContainer}>
      <View style={styles.hatcheryHeader}>
        <Text style={styles.sectionTitle}>Egg Hatchery</Text>
        <View style={styles.coinBalance}>
          <Text style={styles.coinIcon}>🪙</Text>
          <Text style={styles.coinAmount}>{focusCoins}</Text>
        </View>
      </View>

      <Text style={styles.hatcherySubtitle}>
        Focus sessions hatch eggs faster!
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {eggs.map((egg) => {
          const species = PET_SPECIES[egg.species];
          const canHatch = egg.progress >= 100;

          return (
            <TouchableOpacity
              key={egg.id}
              style={[styles.eggCard, canHatch && styles.eggCardReady]}
              onPress={() => canHatch && onHatch(egg.id)}
            >
              <Animated.View style={styles.eggContainer}>
                <Text style={styles.eggEmoji}>🥚</Text>
                {canHatch && (
                  <View style={styles.eggGlow}>
                    <Text style={styles.hatchEmoji}>✨</Text>
                  </View>
                )}
              </Animated.View>

              <View style={styles.eggProgress}>
                <View
                  style={[
                    styles.eggProgressFill,
                    { width: `${egg.progress}%`, backgroundColor: species.color },
                  ]}
                />
              </View>

              <Text style={styles.eggProgressText}>
                {canHatch ? 'Ready to hatch!' : `${Math.round(egg.progress)}%`}
              </Text>

              <View style={[styles.rarityIndicator, { backgroundColor: RARITY_COLORS[species.rarity] }]}>
                <Text style={styles.rarityText}>{species.rarity}</Text>
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Buy egg button */}
        <TouchableOpacity style={styles.buyEggCard} onPress={onBuyEgg}>
          <Text style={styles.buyEggIcon}>🎁</Text>
          <Text style={styles.buyEggText}>Mystery Egg</Text>
          <View style={styles.buyEggPrice}>
            <Text style={styles.coinIconSmall}>🪙</Text>
            <Text style={styles.buyEggPriceText}>100+</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

// ============================================
// MAIN PET SCREEN
// ============================================

interface FocusPetScreenProps {
  pet?: FocusPet;
  allPets?: FocusPet[];
  focusCoins?: number;
  eggs?: { id: string; species: PetSpecies; progress: number; hatchAt: number }[];
}

export const FocusPetScreen: React.FC<FocusPetScreenProps> = ({
  pet: initialPet,
  allPets: initialAllPets,
  focusCoins = 1250,
  eggs: initialEggs,
}) => {
  const defaultPet: FocusPet = {
    id: '1',
    name: 'Blaze',
    species: 'phoenix',
    rarity: 'legendary',
    stage: 'adult',
    level: 28,
    xp: 850,
    xpToNextLevel: 1000,
    mood: 'happy',
    hunger: 75,
    energy: 85,
    happiness: 90,
    focusMinutesToday: 120,
    totalFocusMinutes: 15600,
    abilities: [
      {
        id: 'focus_boost',
        name: 'Focus Flame',
        description: '+25% XP for next session',
        icon: '🔥',
        cooldown: 60,
        effect: { type: 'xp_multiplier', value: 1.25, duration: 30 },
        unlockLevel: 10,
        isActive: false,
      },
      {
        id: 'motivation',
        name: 'Rising Spirit',
        description: 'Bonus motivation message',
        icon: '🌅',
        cooldown: 120,
        effect: { type: 'motivation', value: 1, duration: 60 },
        unlockLevel: 20,
        isActive: true,
      },
    ],
    accessories: [],
    obtainedDate: new Date('2024-01-15'),
    evolutionProgress: 0.7,
    lastFedTime: new Date(),
    lastPlayedTime: new Date(),
  };

  const defaultAllPets: FocusPet[] = [
    defaultPet,
    { ...defaultPet, id: '2', name: 'Shadow', species: 'wolf', rarity: 'rare', level: 15, stage: 'juvenile' },
    { ...defaultPet, id: '3', name: 'Mystic', species: 'owl', rarity: 'rare', level: 22, stage: 'adult' },
  ];

  const defaultEggs = [
    { id: 'e1', species: 'dragon' as PetSpecies, progress: 85, hatchAt: 100 },
    { id: 'e2', species: 'fox' as PetSpecies, progress: 45, hatchAt: 100 },
  ];

  const [pet, setPet] = useState(initialPet || defaultPet);
  const [allPets, setAllPets] = useState(initialAllPets || defaultAllPets);
  const [eggs, setEggs] = useState(initialEggs || defaultEggs);

  const species = PET_SPECIES[pet.species];

  const handleFeed = () => {
    setPet(p => ({ ...p, hunger: Math.min(100, p.hunger + 20) }));
  };

  const handlePlay = () => {
    setPet(p => ({
      ...p,
      happiness: Math.min(100, p.happiness + 15),
      energy: Math.max(0, p.energy - 10),
    }));
  };

  const handleActivateAbility = (ability: PetAbility) => {
    setPet(p => ({
      ...p,
      abilities: p.abilities.map(a =>
        a.id === ability.id ? { ...a, isActive: true } : a
      ),
    }));
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={[`${species.color}30`, '#0a0a0a']}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.screenTitle}>{pet.name}</Text>
            <View style={styles.speciesRow}>
              <View style={[styles.rarityBadge, { backgroundColor: RARITY_COLORS[pet.rarity] }]}>
                <Text style={styles.rarityBadgeText}>{pet.rarity}</Text>
              </View>
              <Text style={styles.speciesName}>{species.name}</Text>
            </View>
          </View>
          <View style={styles.headerStats}>
            <View style={styles.headerStat}>
              <Text style={styles.headerStatValue}>{pet.focusMinutesToday}</Text>
              <Text style={styles.headerStatLabel}>Today</Text>
            </View>
            <View style={styles.headerStat}>
              <Text style={styles.headerStatValue}>{Math.floor(pet.totalFocusMinutes / 60)}h</Text>
              <Text style={styles.headerStatLabel}>Total</Text>
            </View>
          </View>
        </View>

        <View style={styles.petDisplay}>
          <AnimatedPet pet={pet} size={140} />
        </View>
      </LinearGradient>

      <PetStats pet={pet} onFeed={handleFeed} onPlay={handlePlay} />
      <PetAbilities pet={pet} onActivate={handleActivateAbility} />
      <EvolutionPreviewCard pet={pet} />
      <PetCollection
        pets={allPets}
        activePet={pet}
        onSelectPet={(p) => setPet(p)}
        onViewPet={(p) => setPet(p)}
      />
      <EggHatchery
        eggs={eggs}
        focusCoins={focusCoins}
        onBuyEgg={() => {}}
        onHatch={() => {}}
      />

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  headerGradient: {
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  speciesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rarityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  rarityBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
    textTransform: 'uppercase',
  },
  speciesName: {
    fontSize: 14,
    color: '#888',
  },
  headerStats: {
    flexDirection: 'row',
    gap: 16,
  },
  headerStat: {
    alignItems: 'center',
  },
  headerStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerStatLabel: {
    fontSize: 11,
    color: '#888',
  },
  petDisplay: {
    alignItems: 'center',
    marginTop: 20,
  },
  // Pet
  petContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  glowEffect: {
    position: 'absolute',
  },
  pet: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  petEmoji: {
    textAlign: 'center',
  },
  moodBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 4,
  },
  moodEmoji: {
    fontSize: 16,
  },
  levelBadge: {
    position: 'absolute',
    bottom: 0,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  levelText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
  },
  // Stats
  statsContainer: {
    padding: 16,
    backgroundColor: '#1a1a1a',
    marginHorizontal: 16,
    borderRadius: 16,
    marginTop: -20,
  },
  statBarContainer: {
    marginBottom: 12,
  },
  statBarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  statBarIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  statBarLabel: {
    fontSize: 12,
    color: '#888',
    flex: 1,
  },
  statBarValue: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  statBar: {
    height: 6,
    backgroundColor: '#333',
    borderRadius: 3,
    overflow: 'hidden',
  },
  statBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  xpContainer: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  xpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  xpLabel: {
    fontSize: 13,
    color: '#888',
  },
  xpValue: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '600',
  },
  xpBar: {
    height: 8,
    backgroundColor: '#333',
    borderRadius: 4,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2a2a2a',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  actionButtonIcon: {
    fontSize: 18,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  // Abilities
  abilitiesContainer: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },
  baseAbility: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  abilityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    opacity: 0.7,
  },
  abilityCardReady: {
    opacity: 1,
    borderWidth: 1,
    borderColor: '#6C5CE7',
  },
  abilityIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  abilityEmoji: {
    fontSize: 22,
  },
  abilityInfo: {
    flex: 1,
  },
  abilityName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  abilityDescription: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  passiveBadge: {
    backgroundColor: '#333',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  passiveText: {
    fontSize: 10,
    color: '#888',
    fontWeight: '600',
  },
  activeBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  activeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  useBadge: {
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  useText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
  },
  lockedAbility: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: '#333',
    borderStyle: 'dashed',
  },
  lockedText: {
    fontSize: 13,
    color: '#666',
  },
  // Evolution
  evolutionContainer: {
    padding: 16,
    backgroundColor: '#1a1a1a',
    marginHorizontal: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  evolutionPath: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  evolutionStage: {
    alignItems: 'center',
    flex: 1,
    position: 'relative',
  },
  evolutionNode: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 2,
    borderColor: '#333',
  },
  evolutionNodeReached: {
    backgroundColor: '#2a2a2a',
    borderColor: '#6C5CE7',
  },
  evolutionNodeCurrent: {
    borderColor: '#FFD93D',
    borderWidth: 3,
  },
  evolutionEmoji: {},
  evolutionLabel: {
    fontSize: 10,
    color: '#666',
    marginBottom: 2,
  },
  evolutionLabelReached: {
    color: '#fff',
    fontWeight: '500',
  },
  evolutionLevel: {
    fontSize: 9,
    color: '#555',
  },
  evolutionLine: {
    position: 'absolute',
    top: 20,
    right: -30,
    width: 24,
    height: 2,
    backgroundColor: '#333',
  },
  evolutionLineReached: {
    backgroundColor: '#6C5CE7',
  },
  evolveButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  evolveGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  evolveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  evolveEmoji: {
    fontSize: 18,
  },
  // Collection
  collectionContainer: {
    padding: 16,
  },
  collectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  collectionCount: {
    fontSize: 14,
    color: '#888',
  },
  collectionPet: {
    alignItems: 'center',
    marginRight: 16,
    position: 'relative',
  },
  collectionPetActive: {
    opacity: 1,
  },
  collectionPetBorder: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    marginBottom: 6,
  },
  collectionPetEmoji: {
    fontSize: 28,
  },
  collectionPetName: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '500',
    width: 56,
    textAlign: 'center',
  },
  collectionPetLevel: {
    fontSize: 10,
    color: '#888',
  },
  activePetBadge: {
    position: 'absolute',
    top: -4,
    right: 8,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptySlot: {
    width: 56,
    height: 80,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#333',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  emptySlotText: {
    fontSize: 9,
    color: '#444',
    marginTop: 4,
  },
  // Hatchery
  hatcheryContainer: {
    padding: 16,
  },
  hatcheryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  coinBalance: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  coinIcon: {
    fontSize: 14,
  },
  coinAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFD93D',
  },
  hatcherySubtitle: {
    fontSize: 13,
    color: '#888',
    marginBottom: 16,
  },
  eggCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginRight: 12,
    width: 120,
  },
  eggCardReady: {
    borderWidth: 1,
    borderColor: '#FFD93D',
  },
  eggContainer: {
    marginBottom: 12,
    position: 'relative',
  },
  eggEmoji: {
    fontSize: 48,
  },
  eggGlow: {
    position: 'absolute',
    top: -8,
    right: -8,
  },
  hatchEmoji: {
    fontSize: 20,
  },
  eggProgress: {
    width: '100%',
    height: 6,
    backgroundColor: '#333',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  eggProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  eggProgressText: {
    fontSize: 11,
    color: '#888',
    marginBottom: 8,
  },
  rarityIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  rarityText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#fff',
    textTransform: 'uppercase',
  },
  buyEggCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    width: 120,
    borderWidth: 2,
    borderColor: '#333',
    borderStyle: 'dashed',
  },
  buyEggIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  buyEggText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
    marginBottom: 8,
  },
  buyEggPrice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  coinIconSmall: {
    fontSize: 12,
  },
  buyEggPriceText: {
    fontSize: 12,
    color: '#FFD93D',
    fontWeight: '600',
  },
});

export default FocusPetScreen;
