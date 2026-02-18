/**
 * Focus DNA - Your Unique Productivity Fingerprint
 *
 * Premium feature that creates a beautiful, shareable visualization
 * of your unique focus patterns - like Spotify Wrapped for productivity.
 *
 * This is a KEY differentiator worth the $99 premium.
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Share,
  Platform,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Circle, G, Defs, RadialGradient, Stop } from 'react-native-svg';
import { COLORS, SPACING, RADIUS, SHADOWS, FONT_SIZES, BRAND } from '../constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// DNA Trait Categories
interface DNATrait {
  id: string;
  name: string;
  value: number; // 0-100
  icon: string;
  color: string;
  description: string;
}

interface FocusDNAProfile {
  id: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;

  // Core traits (0-100 scale)
  consistency: number;      // How regular are focus sessions?
  endurance: number;        // Average session length vs target
  resilience: number;       // Recovery after missed days
  momentum: number;         // Streak building ability
  adaptability: number;     // Flexibility in focus times
  depth: number;            // Deep work vs shallow work ratio

  // Derived insights
  focusType: FocusPersonality;
  peakHours: number[];      // Best hours for focus (0-23)
  optimalDuration: number;  // Ideal session length in minutes
  weeklyPattern: number[];  // 7-day pattern (Mon-Sun)
  monthlyTrend: 'improving' | 'stable' | 'declining';

  // Unique identifiers
  dnaCode: string;          // Unique 6-char code like "AEFC42"
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary' | 'mythic';
  archetype: string;        // "The Night Owl", "The Morning Champion", etc.
}

type FocusPersonality =
  | 'marathon_runner'    // Long, steady sessions
  | 'sprinter'           // Short, intense bursts
  | 'night_owl'          // Peak at night
  | 'early_bird'         // Peak in morning
  | 'steady_eddie'       // Consistent every day
  | 'weekend_warrior'    // Peaks on weekends
  | 'deep_diver'         // Long deep work sessions
  | 'multitasker'        // Many short sessions
  | 'zen_master'         // Perfect balance
  | 'rising_star';       // Rapidly improving

const PERSONALITY_CONFIG: Record<FocusPersonality, {
  name: string;
  emoji: string;
  description: string;
  gradient: [string, string, string];
  traits: string[];
}> = {
  marathon_runner: {
    name: 'Marathon Runner',
    emoji: '🏃',
    description: 'You excel at sustained focus over long periods',
    gradient: ['#FF6B6B', '#FF8E53', '#FFD93D'],
    traits: ['High endurance', 'Steady pace', 'Goal-oriented'],
  },
  sprinter: {
    name: 'Sprinter',
    emoji: '⚡',
    description: 'Your power is in short, explosive focus bursts',
    gradient: ['#00D9FF', '#0088CC', '#005599'],
    traits: ['Quick starter', 'High intensity', 'Efficient'],
  },
  night_owl: {
    name: 'Night Owl',
    emoji: '🦉',
    description: 'Your focus peaks when the world sleeps',
    gradient: ['#2D1B69', '#5B2D90', '#8B4DCE'],
    traits: ['Creative', 'Uninterrupted', 'Deep thinker'],
  },
  early_bird: {
    name: 'Early Bird',
    emoji: '🌅',
    description: 'You capture the magic of morning focus',
    gradient: ['#FF9500', '#FFCC00', '#FFE066'],
    traits: ['Disciplined', 'Proactive', 'Energized'],
  },
  steady_eddie: {
    name: 'Steady Eddie',
    emoji: '🎯',
    description: 'Consistency is your superpower',
    gradient: ['#34C759', '#30D158', '#7ED957'],
    traits: ['Reliable', 'Balanced', 'Habitual'],
  },
  weekend_warrior: {
    name: 'Weekend Warrior',
    emoji: '🔥',
    description: 'You maximize focus when you have freedom',
    gradient: ['#FF2D55', '#FF6B81', '#FF9AA2'],
    traits: ['Flexible', 'Passionate', 'Project-focused'],
  },
  deep_diver: {
    name: 'Deep Diver',
    emoji: '🌊',
    description: 'You plunge into hours of uninterrupted flow',
    gradient: ['#0A84FF', '#5856D6', '#AF52DE'],
    traits: ['Immersive', 'Complex thinker', 'Flow state master'],
  },
  multitasker: {
    name: 'Multitasker',
    emoji: '🎪',
    description: 'You thrive with variety and quick switches',
    gradient: ['#FF9500', '#FF2D55', '#AF52DE'],
    traits: ['Adaptable', 'Quick thinker', 'Versatile'],
  },
  zen_master: {
    name: 'Zen Master',
    emoji: '🧘',
    description: 'You\'ve achieved perfect focus balance',
    gradient: ['#64D2FF', '#5E5CE6', '#BF5AF2'],
    traits: ['Balanced', 'Mindful', 'Optimized'],
  },
  rising_star: {
    name: 'Rising Star',
    emoji: '⭐',
    description: 'Your focus abilities are rapidly improving',
    gradient: ['#FFD700', '#FFA500', '#FF6B6B'],
    traits: ['Growth mindset', 'Dedicated', 'Ambitious'],
  },
};

const RARITY_CONFIG = {
  common: { color: '#8E8E93', label: 'Common', chance: '60%' },
  uncommon: { color: '#34C759', label: 'Uncommon', chance: '25%' },
  rare: { color: '#0A84FF', label: 'Rare', chance: '10%' },
  legendary: { color: '#AF52DE', label: 'Legendary', chance: '4%' },
  mythic: { color: '#FFD700', label: 'Mythic', chance: '1%' },
};

// ============================================
// DNA HELIX VISUALIZATION
// ============================================

interface DNAHelixProps {
  traits: DNATrait[];
  animated?: boolean;
}

function DNAHelix({ traits, animated = true }: DNAHelixProps) {
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animated) return;

    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, [animated]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // Generate helix path
  const generateHelixPath = (strand: 1 | 2) => {
    const points: string[] = [];
    const centerX = 100;
    const amplitude = 40;
    const height = 200;
    const offset = strand === 1 ? 0 : Math.PI;

    for (let i = 0; i <= 20; i++) {
      const y = (i / 20) * height;
      const x = centerX + Math.sin((i / 20) * Math.PI * 4 + offset) * amplitude;
      points.push(`${i === 0 ? 'M' : 'L'} ${x} ${y}`);
    }

    return points.join(' ');
  };

  return (
    <View style={styles.helixContainer}>
      <Animated.View style={{ transform: [{ rotateY: spin }] }}>
        <Svg width={200} height={200} viewBox="0 0 200 200">
          <Defs>
            <RadialGradient id="helixGrad" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#00D9FF" stopOpacity="1" />
              <Stop offset="100%" stopColor="#A55EEA" stopOpacity="0.5" />
            </RadialGradient>
          </Defs>

          {/* Helix strands */}
          <Path
            d={generateHelixPath(1)}
            stroke="url(#helixGrad)"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <Path
            d={generateHelixPath(2)}
            stroke="#FF6B6B"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            opacity={0.7}
          />

          {/* Connecting bars (base pairs) */}
          {traits.slice(0, 6).map((trait, i) => {
            const y = 20 + i * 30;
            const x1 = 100 + Math.sin((y / 200) * Math.PI * 4) * 40;
            const x2 = 100 + Math.sin((y / 200) * Math.PI * 4 + Math.PI) * 40;

            return (
              <G key={trait.id}>
                <Circle cx={x1} cy={y} r={6} fill={trait.color} />
                <Circle cx={x2} cy={y} r={6} fill={trait.color} opacity={0.5} />
                <Path
                  d={`M ${x1} ${y} L ${x2} ${y}`}
                  stroke={trait.color}
                  strokeWidth="2"
                  opacity={0.3}
                />
              </G>
            );
          })}
        </Svg>
      </Animated.View>
    </View>
  );
}

// ============================================
// TRAIT RADAR CHART
// ============================================

interface TraitRadarProps {
  traits: DNATrait[];
  size?: number;
}

function TraitRadar({ traits, size = 200 }: TraitRadarProps) {
  const center = size / 2;
  const radius = size * 0.4;
  const angleStep = (2 * Math.PI) / traits.length;

  // Generate polygon points for trait values
  const getPolygonPoints = () => {
    return traits.map((trait, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const value = (trait.value / 100) * radius;
      const x = center + Math.cos(angle) * value;
      const y = center + Math.sin(angle) * value;
      return `${x},${y}`;
    }).join(' ');
  };

  // Generate background grid
  const getGridPath = (level: number) => {
    const r = (level / 5) * radius;
    return traits.map((_, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const x = center + Math.cos(angle) * r;
      const y = center + Math.sin(angle) * r;
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ') + ' Z';
  };

  return (
    <View style={styles.radarContainer}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Defs>
          <RadialGradient id="radarFill" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={BRAND.blue} stopOpacity="0.8" />
            <Stop offset="100%" stopColor={BRAND.pink} stopOpacity="0.4" />
          </RadialGradient>
        </Defs>

        {/* Grid lines */}
        {[1, 2, 3, 4, 5].map((level) => (
          <Path
            key={level}
            d={getGridPath(level)}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="1"
            fill="none"
          />
        ))}

        {/* Axis lines */}
        {traits.map((_, i) => {
          const angle = i * angleStep - Math.PI / 2;
          const x = center + Math.cos(angle) * radius;
          const y = center + Math.sin(angle) * radius;
          return (
            <Path
              key={i}
              d={`M ${center} ${center} L ${x} ${y}`}
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1"
            />
          );
        })}

        {/* Data polygon */}
        <Path
          d={`M ${getPolygonPoints().split(',').slice(0, 2).join(',')} L ${getPolygonPoints()} Z`}
          fill="url(#radarFill)"
          stroke={BRAND.blue}
          strokeWidth="2"
        />

        {/* Data points */}
        {traits.map((trait, i) => {
          const angle = i * angleStep - Math.PI / 2;
          const value = (trait.value / 100) * radius;
          const x = center + Math.cos(angle) * value;
          const y = center + Math.sin(angle) * value;
          return (
            <Circle
              key={trait.id}
              cx={x}
              cy={y}
              r={6}
              fill={trait.color}
              stroke="#fff"
              strokeWidth="2"
            />
          );
        })}
      </Svg>

      {/* Labels */}
      {traits.map((trait, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const labelRadius = radius + 30;
        const x = center + Math.cos(angle) * labelRadius;
        const y = center + Math.sin(angle) * labelRadius;
        return (
          <View
            key={trait.id}
            style={[
              styles.radarLabel,
              {
                left: x - 40,
                top: y - 12,
              },
            ]}
          >
            <Text style={styles.radarLabelText}>{trait.name}</Text>
          </View>
        );
      })}
    </View>
  );
}

// ============================================
// DNA CODE DISPLAY
// ============================================

interface DNACodeProps {
  code: string;
  rarity: FocusDNAProfile['rarity'];
}

function DNACode({ code, rarity }: DNACodeProps) {
  const rarityConfig = RARITY_CONFIG[rarity];
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (rarity === 'legendary' || rarity === 'mythic') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [rarity]);

  return (
    <Animated.View style={[styles.dnaCodeContainer, { transform: [{ scale: pulseAnim }] }]}>
      <View style={[styles.rarityBadge, { backgroundColor: rarityConfig.color }]}>
        <Text style={styles.rarityText}>{rarityConfig.label}</Text>
      </View>

      <View style={styles.codeDisplay}>
        {code.split('').map((char, i) => (
          <View
            key={i}
            style={[styles.codeChar, { borderColor: rarityConfig.color }]}
          >
            <Text style={[styles.codeCharText, { color: rarityConfig.color }]}>
              {char}
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.codeLabel}>Your Unique Focus DNA</Text>
    </Animated.View>
  );
}

// ============================================
// PERSONALITY CARD
// ============================================

interface PersonalityCardProps {
  personality: FocusPersonality;
  archetype: string;
}

function PersonalityCard({ personality, archetype }: PersonalityCardProps) {
  const config = PERSONALITY_CONFIG[personality];

  return (
    <View style={styles.personalityCard}>
      <LinearGradient
        colors={config.gradient}
        style={styles.personalityGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.personalityEmoji}>{config.emoji}</Text>
        <Text style={styles.personalityName}>{config.name}</Text>
        <Text style={styles.personalityArchetype}>"{archetype}"</Text>
        <Text style={styles.personalityDescription}>{config.description}</Text>

        <View style={styles.traitTags}>
          {config.traits.map((trait, i) => (
            <View key={i} style={styles.traitTag}>
              <Text style={styles.traitTagText}>{trait}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>
    </View>
  );
}

// ============================================
// PEAK HOURS VISUALIZATION
// ============================================

interface PeakHoursProps {
  peakHours: number[];
}

function PeakHours({ peakHours }: PeakHoursProps) {
  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <View style={styles.peakHoursContainer}>
      <Text style={styles.sectionTitle}>Your Peak Focus Hours</Text>
      <View style={styles.hoursGrid}>
        {hours.map((hour) => {
          const isPeak = peakHours.includes(hour);
          const intensity = isPeak ? 1 : 0.2;

          return (
            <View
              key={hour}
              style={[
                styles.hourBlock,
                {
                  backgroundColor: isPeak ? BRAND.blue : 'rgba(255,255,255,0.05)',
                  opacity: intensity,
                },
              ]}
            >
              {isPeak && <Text style={styles.hourText}>{hour}</Text>}
            </View>
          );
        })}
      </View>
      <View style={styles.hoursLabels}>
        <Text style={styles.hourLabel}>12am</Text>
        <Text style={styles.hourLabel}>6am</Text>
        <Text style={styles.hourLabel}>12pm</Text>
        <Text style={styles.hourLabel}>6pm</Text>
        <Text style={styles.hourLabel}>12am</Text>
      </View>
    </View>
  );
}

// ============================================
// WEEKLY PATTERN
// ============================================

interface WeeklyPatternProps {
  pattern: number[];
}

function WeeklyPattern({ pattern }: WeeklyPatternProps) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const max = Math.max(...pattern);

  return (
    <View style={styles.weeklyContainer}>
      <Text style={styles.sectionTitle}>Weekly Focus Pattern</Text>
      <View style={styles.weeklyBars}>
        {pattern.map((value, i) => {
          const height = max > 0 ? (value / max) * 100 : 0;
          const isHighest = value === max && max > 0;

          return (
            <View key={i} style={styles.dayColumn}>
              <View style={styles.barContainer}>
                <LinearGradient
                  colors={isHighest ? [BRAND.blue, BRAND.pink] : ['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
                  style={[styles.bar, { height: `${height}%` }]}
                />
              </View>
              <Text style={[styles.dayLabel, isHighest && styles.dayLabelHighlight]}>
                {days[i]}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

// ============================================
// SHAREABLE DNA CARD
// ============================================

interface ShareableDNACardProps {
  profile: FocusDNAProfile;
  username?: string;
}

export function ShareableDNACard({ profile, username = 'Focus Master' }: ShareableDNACardProps) {
  const config = PERSONALITY_CONFIG[profile.focusType];
  const rarityConfig = RARITY_CONFIG[profile.rarity];

  return (
    <View style={styles.shareCard}>
      <LinearGradient
        colors={[...config.gradient, '#000']}
        style={styles.shareCardGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Header */}
        <View style={styles.shareCardHeader}>
          <Text style={styles.shareCardLogo}>FLOW DNA</Text>
          <View style={[styles.shareRarityBadge, { backgroundColor: rarityConfig.color }]}>
            <Text style={styles.shareRarityText}>{rarityConfig.label}</Text>
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.shareCardMain}>
          <Text style={styles.shareEmoji}>{config.emoji}</Text>
          <Text style={styles.sharePersonality}>{config.name}</Text>
          <Text style={styles.shareArchetype}>"{profile.archetype}"</Text>

          {/* DNA Code */}
          <View style={styles.shareCodeContainer}>
            {profile.dnaCode.split('').map((char, i) => (
              <Text key={i} style={styles.shareCodeChar}>{char}</Text>
            ))}
          </View>
        </View>

        {/* Stats */}
        <View style={styles.shareStats}>
          <View style={styles.shareStat}>
            <Text style={styles.shareStatValue}>{profile.consistency}%</Text>
            <Text style={styles.shareStatLabel}>Consistency</Text>
          </View>
          <View style={styles.shareStat}>
            <Text style={styles.shareStatValue}>{profile.optimalDuration}m</Text>
            <Text style={styles.shareStatLabel}>Optimal</Text>
          </View>
          <View style={styles.shareStat}>
            <Text style={styles.shareStatValue}>{profile.depth}%</Text>
            <Text style={styles.shareStatLabel}>Depth</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.shareCardFooter}>
          <Text style={styles.shareUsername}>@{username}</Text>
          <Text style={styles.shareCTA}>Discover yours at flow.app</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

// ============================================
// MAIN FOCUS DNA SCREEN
// ============================================

interface FocusDNAScreenProps {
  profile: FocusDNAProfile;
  onClose?: () => void;
  onShare?: () => void;
}

export function FocusDNAScreen({ profile, onClose, onShare }: FocusDNAScreenProps) {
  const traits: DNATrait[] = [
    { id: 'consistency', name: 'Consistency', value: profile.consistency, icon: '🎯', color: '#34C759', description: 'How regularly you focus' },
    { id: 'endurance', name: 'Endurance', value: profile.endurance, icon: '💪', color: '#FF6B6B', description: 'Session length strength' },
    { id: 'resilience', name: 'Resilience', value: profile.resilience, icon: '🛡️', color: '#0A84FF', description: 'Recovery after breaks' },
    { id: 'momentum', name: 'Momentum', value: profile.momentum, icon: '🚀', color: '#FF9500', description: 'Streak building power' },
    { id: 'adaptability', name: 'Adaptability', value: profile.adaptability, icon: '🌊', color: '#5856D6', description: 'Flexibility in timing' },
    { id: 'depth', name: 'Depth', value: profile.depth, icon: '🌊', color: '#AF52DE', description: 'Deep work ratio' },
  ];

  const handleShare = async () => {
    const config = PERSONALITY_CONFIG[profile.focusType];
    const message = `My Focus DNA is ${config.name} ${config.emoji}!\n\nUnique Code: ${profile.dnaCode}\n\n${config.description}\n\nDiscover your Focus DNA at flow.app`;

    try {
      await Share.share({ message, title: 'My Focus DNA' });
      onShare?.();
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0a0a14', '#1a1a2e', '#2a1a3a']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.headerButton}>
            <Ionicons name="chevron-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Your Focus DNA</Text>
          <TouchableOpacity onPress={handleShare} style={styles.headerButton}>
            <Ionicons name="share-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* DNA Code */}
          <DNACode code={profile.dnaCode} rarity={profile.rarity} />

          {/* Personality Card */}
          <PersonalityCard
            personality={profile.focusType}
            archetype={profile.archetype}
          />

          {/* Trait Radar */}
          <View style={styles.radarSection}>
            <Text style={styles.sectionTitle}>Your Focus Traits</Text>
            <TraitRadar traits={traits} size={280} />
          </View>

          {/* Trait Details */}
          <View style={styles.traitDetails}>
            {traits.map((trait) => (
              <View key={trait.id} style={styles.traitRow}>
                <View style={styles.traitInfo}>
                  <Text style={styles.traitIcon}>{trait.icon}</Text>
                  <View>
                    <Text style={styles.traitName}>{trait.name}</Text>
                    <Text style={styles.traitDescription}>{trait.description}</Text>
                  </View>
                </View>
                <View style={styles.traitValue}>
                  <View style={styles.traitBar}>
                    <View
                      style={[
                        styles.traitBarFill,
                        { width: `${trait.value}%`, backgroundColor: trait.color },
                      ]}
                    />
                  </View>
                  <Text style={[styles.traitPercent, { color: trait.color }]}>
                    {trait.value}%
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Peak Hours */}
          <PeakHours peakHours={profile.peakHours} />

          {/* Weekly Pattern */}
          <WeeklyPattern pattern={profile.weeklyPattern} />

          {/* Insights */}
          <View style={styles.insightsSection}>
            <Text style={styles.sectionTitle}>AI Insights</Text>
            <View style={styles.insightCard}>
              <Ionicons name="bulb" size={24} color={BRAND.blue} />
              <Text style={styles.insightText}>
                Your optimal focus duration is {profile.optimalDuration} minutes.
                Try scheduling your most important work during your peak hours
                ({profile.peakHours.slice(0, 2).join('-')}:00).
              </Text>
            </View>
          </View>

          {/* Share Card Preview */}
          <View style={styles.sharePreview}>
            <Text style={styles.sectionTitle}>Share Your DNA</Text>
            <ShareableDNACard profile={profile} />
            <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
              <LinearGradient
                colors={[BRAND.blue, BRAND.pink]}
                style={styles.shareButtonGradient}
              >
                <Ionicons name="share-social" size={20} color="#fff" />
                <Text style={styles.shareButtonText}>Share My Focus DNA</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

// ============================================
// COMPACT DNA WIDGET
// ============================================

interface FocusDNAWidgetProps {
  profile: FocusDNAProfile;
  onPress?: () => void;
}

export function FocusDNAWidget({ profile, onPress }: FocusDNAWidgetProps) {
  const config = PERSONALITY_CONFIG[profile.focusType];
  const rarityConfig = RARITY_CONFIG[profile.rarity];

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <LinearGradient
        colors={config.gradient}
        style={styles.widget}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.widgetContent}>
          <View style={styles.widgetLeft}>
            <Text style={styles.widgetEmoji}>{config.emoji}</Text>
          </View>
          <View style={styles.widgetCenter}>
            <View style={styles.widgetTitleRow}>
              <Text style={styles.widgetTitle}>{config.name}</Text>
              <View style={[styles.widgetRarity, { backgroundColor: rarityConfig.color }]}>
                <Text style={styles.widgetRarityText}>{rarityConfig.label}</Text>
              </View>
            </View>
            <Text style={styles.widgetCode}>DNA: {profile.dnaCode}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.6)" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ============================================
// GENERATE DNA PROFILE (Mock for testing)
// ============================================

export function generateMockDNAProfile(): FocusDNAProfile {
  const personalities: FocusPersonality[] = Object.keys(PERSONALITY_CONFIG) as FocusPersonality[];
  const rarities: FocusDNAProfile['rarity'][] = ['common', 'uncommon', 'rare', 'legendary', 'mythic'];
  const archetypes = [
    'The Dawn Champion',
    'The Midnight Scholar',
    'The Steady Flame',
    'The Sprint Master',
    'The Deep Thinker',
    'The Weekend Warrior',
    'The Balance Keeper',
    'The Rising Phoenix',
  ];

  const focusType = personalities[Math.floor(Math.random() * personalities.length)];

  return {
    id: `dna_${Date.now()}`,
    userId: 'user_1',
    createdAt: new Date(),
    updatedAt: new Date(),
    consistency: Math.floor(Math.random() * 40) + 60,
    endurance: Math.floor(Math.random() * 40) + 60,
    resilience: Math.floor(Math.random() * 40) + 60,
    momentum: Math.floor(Math.random() * 40) + 60,
    adaptability: Math.floor(Math.random() * 40) + 60,
    depth: Math.floor(Math.random() * 40) + 60,
    focusType,
    peakHours: [9, 10, 11, 14, 15],
    optimalDuration: 25 + Math.floor(Math.random() * 20),
    weeklyPattern: Array.from({ length: 7 }, () => Math.floor(Math.random() * 100)),
    monthlyTrend: 'improving',
    dnaCode: Array.from({ length: 6 }, () =>
      '0123456789ABCDEF'[Math.floor(Math.random() * 16)]
    ).join(''),
    rarity: rarities[Math.floor(Math.random() * rarities.length)],
    archetype: archetypes[Math.floor(Math.random() * archetypes.length)],
  };
}

// ============================================
// EXPORTS
// ============================================

export { PERSONALITY_CONFIG, RARITY_CONFIG, DNAHelix, TraitRadar, PeakHours, WeeklyPattern };
export type { FocusDNAProfile, FocusPersonality, DNATrait };

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: Platform.select({ ios: 60, default: 40 }),
    paddingBottom: SPACING.md,
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.md,
    marginTop: SPACING.xl,
  },

  // DNA Code
  dnaCodeContainer: {
    alignItems: 'center',
    marginVertical: SPACING.xl,
  },
  rarityBadge: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.md,
  },
  rarityText: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '700',
    color: '#fff',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  codeDisplay: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  codeChar: {
    width: 44,
    height: 54,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  codeCharText: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '800',
  },
  codeLabel: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.5)',
    marginTop: SPACING.md,
  },

  // Helix
  helixContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 220,
  },

  // Radar
  radarContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 320,
    position: 'relative',
  },
  radarSection: {
    marginTop: SPACING.lg,
  },
  radarLabel: {
    position: 'absolute',
    width: 80,
    alignItems: 'center',
  },
  radarLabelText: {
    fontSize: FONT_SIZES.caption2,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },

  // Personality Card
  personalityCard: {
    borderRadius: RADIUS.xxl,
    overflow: 'hidden',
    ...SHADOWS.lg,
  },
  personalityGradient: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  personalityEmoji: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  personalityName: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '800',
    color: '#fff',
  },
  personalityArchetype: {
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.8)',
    fontStyle: 'italic',
    marginTop: SPACING.xs,
  },
  personalityDescription: {
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginTop: SPACING.md,
    lineHeight: 22,
  },
  traitTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  traitTag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
  },
  traitTagText: {
    fontSize: FONT_SIZES.caption1,
    color: '#fff',
    fontWeight: '500',
  },

  // Trait Details
  traitDetails: {
    gap: SPACING.md,
  },
  traitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  traitInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  traitIcon: {
    fontSize: 24,
    marginRight: SPACING.md,
  },
  traitName: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
  },
  traitDescription: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.5)',
    marginTop: SPACING.xxs,
  },
  traitValue: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: SPACING.md,
  },
  traitBar: {
    width: 60,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    marginRight: SPACING.sm,
  },
  traitBarFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  traitPercent: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '700',
    width: 40,
    textAlign: 'right',
  },

  // Peak Hours
  peakHoursContainer: {
    marginTop: SPACING.lg,
  },
  hoursGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
  },
  hourBlock: {
    width: (SCREEN_WIDTH - SPACING.lg * 2 - 23 * 2) / 24,
    height: 30,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hourText: {
    fontSize: 8,
    color: '#fff',
    fontWeight: '600',
  },
  hoursLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
  },
  hourLabel: {
    fontSize: FONT_SIZES.caption2,
    color: 'rgba(255,255,255,0.4)',
  },

  // Weekly Pattern
  weeklyContainer: {
    marginTop: SPACING.lg,
  },
  weeklyBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: 120,
    alignItems: 'flex-end',
  },
  dayColumn: {
    flex: 1,
    alignItems: 'center',
  },
  barContainer: {
    flex: 1,
    width: '80%',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: RADIUS.sm,
    minHeight: 4,
  },
  dayLabel: {
    fontSize: FONT_SIZES.caption2,
    color: 'rgba(255,255,255,0.5)',
    marginTop: SPACING.xs,
  },
  dayLabelHighlight: {
    color: BRAND.blue,
    fontWeight: '600',
  },

  // Insights
  insightsSection: {},
  insightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  insightText: {
    flex: 1,
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.8)',
    marginLeft: SPACING.md,
    lineHeight: 22,
  },

  // Share Preview
  sharePreview: {
    marginTop: SPACING.xl,
    alignItems: 'center',
  },
  shareCard: {
    width: SCREEN_WIDTH - SPACING.lg * 4,
    aspectRatio: 0.8,
    borderRadius: RADIUS.xxl,
    overflow: 'hidden',
    ...SHADOWS.xl,
  },
  shareCardGradient: {
    flex: 1,
    padding: SPACING.lg,
    justifyContent: 'space-between',
  },
  shareCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  shareCardLogo: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 2,
  },
  shareRarityBadge: {
    paddingVertical: SPACING.xxs,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  shareRarityText: {
    fontSize: FONT_SIZES.caption2,
    fontWeight: '700',
    color: '#fff',
  },
  shareCardMain: {
    alignItems: 'center',
  },
  shareEmoji: {
    fontSize: 48,
    marginBottom: SPACING.sm,
  },
  sharePersonality: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '800',
    color: '#fff',
  },
  shareArchetype: {
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.8)',
    fontStyle: 'italic',
    marginTop: SPACING.xxs,
  },
  shareCodeContainer: {
    flexDirection: 'row',
    marginTop: SPACING.md,
    gap: SPACING.xs,
  },
  shareCodeChar: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '800',
    color: '#fff',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  shareStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  shareStat: {
    alignItems: 'center',
  },
  shareStatValue: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '800',
    color: '#fff',
  },
  shareStatLabel: {
    fontSize: FONT_SIZES.caption2,
    color: 'rgba(255,255,255,0.6)',
  },
  shareCardFooter: {
    alignItems: 'center',
  },
  shareUsername: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.6)',
  },
  shareCTA: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.4)',
    marginTop: SPACING.xxs,
  },
  shareButton: {
    marginTop: SPACING.lg,
    width: '100%',
  },
  shareButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  shareButtonText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
    marginLeft: SPACING.sm,
  },

  // Widget
  widget: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.lg,
  },
  widgetContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  widgetLeft: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  widgetEmoji: {
    fontSize: 28,
  },
  widgetCenter: {
    flex: 1,
  },
  widgetTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  widgetTitle: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
  },
  widgetRarity: {
    marginLeft: SPACING.sm,
    paddingVertical: 2,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  widgetRarityText: {
    fontSize: FONT_SIZES.caption2,
    fontWeight: '600',
    color: '#fff',
  },
  widgetCode: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.5)',
    marginTop: SPACING.xxs,
  },
});
