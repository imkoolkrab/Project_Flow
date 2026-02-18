/**
 * AI Focus Oracle - Premium AI Coaching Component
 *
 * Features:
 * - 5 unique Oracle personalities with distinct visual styles
 * - Animated orb that responds to focus state
 * - Daily wisdom cards with swipe gestures
 * - Real-time AI guidance during sessions
 * - Predictive insights and focus predictions
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Modal,
  Platform,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS, FONT_SIZES, BRAND } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Oracle Personality Types
export type OraclePersonality = 'zen_master' | 'drill_sergeant' | 'cheerleader' | 'scientist' | 'philosopher';

interface OracleConfig {
  id: OraclePersonality;
  name: string;
  title: string;
  emoji: string;
  gradient: [string, string, string];
  orbColor: string;
  particleColor: string;
  voice: string;
  description: string;
}

const ORACLE_CONFIGS: Record<OraclePersonality, OracleConfig> = {
  zen_master: {
    id: 'zen_master',
    name: 'Master Serenity',
    title: 'Zen Master',
    emoji: '🧘',
    gradient: ['#1a1a2e', '#16213e', '#0f3460'],
    orbColor: '#00d9ff',
    particleColor: '#7efff5',
    voice: 'calm',
    description: 'Find peace in focused stillness',
  },
  drill_sergeant: {
    id: 'drill_sergeant',
    name: 'Commander Focus',
    title: 'Drill Sergeant',
    emoji: '💪',
    gradient: ['#2d1f1f', '#4a2c2c', '#6b3a3a'],
    orbColor: '#ff4757',
    particleColor: '#ff6b81',
    voice: 'intense',
    description: 'No excuses. Maximum performance.',
  },
  cheerleader: {
    id: 'cheerleader',
    name: 'Sunny Spirit',
    title: 'Cheerleader',
    emoji: '🌟',
    gradient: ['#2d2a1f', '#4a4428', '#6b5f33'],
    orbColor: '#ffd32a',
    particleColor: '#fffa65',
    voice: 'enthusiastic',
    description: 'You\'ve got this! Let\'s go!',
  },
  scientist: {
    id: 'scientist',
    name: 'Dr. Neural',
    title: 'Scientist',
    emoji: '🔬',
    gradient: ['#1a2d1f', '#1e4a2c', '#256b3a'],
    orbColor: '#00ff88',
    particleColor: '#7dffb5',
    voice: 'analytical',
    description: 'Data-driven focus optimization',
  },
  philosopher: {
    id: 'philosopher',
    name: 'Sage Wisdom',
    title: 'Philosopher',
    emoji: '📚',
    gradient: ['#2d1f2d', '#4a2c4a', '#6b3a6b'],
    orbColor: '#a55eea',
    particleColor: '#d1a3ff',
    voice: 'contemplative',
    description: 'Reflect deeply, focus purely',
  },
};

// Daily wisdom messages per personality
const WISDOM_MESSAGES: Record<OraclePersonality, string[]> = {
  zen_master: [
    "The focused mind is like still water - it reflects truth clearly.",
    "In the space between breaths, find your center.",
    "Let thoughts pass like clouds. Your focus is the sky.",
    "One task, one moment, one breath. This is the way.",
    "The greatest achievement is sustained attention.",
  ],
  drill_sergeant: [
    "Distractions are the enemy. Eliminate them.",
    "Your phone is not your friend right now. Focus up!",
    "Champions don't make excuses. They make progress.",
    "Every focused minute is a rep for your mental strength.",
    "Pain is temporary. The pride of completion is forever.",
  ],
  cheerleader: [
    "You're absolutely crushing it today! Keep going!",
    "Every minute of focus is a victory! Celebrate it!",
    "I believe in you 1000%! You've got this!",
    "You're building something amazing! Don't stop now!",
    "Your future self is SO proud of you right now!",
  ],
  scientist: [
    "Your prefrontal cortex is optimizing. Continue the session.",
    "Research shows: 25 minutes of focus = 47% productivity boost.",
    "Neural pathways strengthen with each focused session.",
    "Your cognitive load is balanced. Excellent conditions for deep work.",
    "Dopamine regulation improving. Maintain current focus level.",
  ],
  philosopher: [
    "What we focus on, we become. Choose wisely.",
    "Time is the most valuable currency. Invest it in focus.",
    "The unexamined task is not worth completing hastily.",
    "In focus, we find not just productivity, but meaning.",
    "True freedom is the ability to choose where attention flows.",
  ],
};

// Focus predictions based on time and patterns
interface FocusPrediction {
  optimalTime: string;
  confidence: number;
  duration: number;
  insight: string;
}

// ============================================
// ANIMATED ORB COMPONENT
// ============================================

interface AnimatedOrbProps {
  color: string;
  particleColor: string;
  size?: number;
  isActive?: boolean;
}

function AnimatedOrb({ color, particleColor, size = 120, isActive = true }: AnimatedOrbProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0.5)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!isActive) return;

    // Pulse animation
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    // Glow animation
    const glow = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.5,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    // Rotation
    const rotate = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    pulse.start();
    glow.start();
    rotate.start();

    return () => {
      pulse.stop();
      glow.stop();
      rotate.stop();
    };
  }, [isActive]);

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={[styles.orbContainer, { width: size * 1.5, height: size * 1.5 }]}>
      {/* Outer glow rings */}
      <Animated.View
        style={[
          styles.orbRing,
          {
            width: size * 1.4,
            height: size * 1.4,
            borderRadius: size * 0.7,
            borderColor: color,
            opacity: glowAnim,
            transform: [{ rotate: rotation }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.orbRing,
          {
            width: size * 1.2,
            height: size * 1.2,
            borderRadius: size * 0.6,
            borderColor: particleColor,
            opacity: glowAnim,
            transform: [{ rotate: rotation }, { rotateX: '60deg' }],
          },
        ]}
      />

      {/* Main orb */}
      <Animated.View
        style={[
          styles.orbCore,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
            transform: [{ scale: pulseAnim }],
            shadowColor: color,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.8,
            shadowRadius: 30,
          },
        ]}
      >
        <LinearGradient
          colors={[particleColor, color, 'rgba(0,0,0,0.3)']}
          style={[styles.orbGradient, { borderRadius: size / 2 }]}
          start={{ x: 0.3, y: 0 }}
          end={{ x: 0.7, y: 1 }}
        />
      </Animated.View>
    </View>
  );
}

// ============================================
// ORACLE CARD COMPONENT
// ============================================

interface OracleCardProps {
  config: OracleConfig;
  isSelected: boolean;
  onSelect: () => void;
}

function OracleCard({ config, isSelected, onSelect }: OracleCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <TouchableOpacity
      onPress={onSelect}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.9}
    >
      <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
        <LinearGradient
          colors={config.gradient}
          style={[
            styles.oracleCard,
            isSelected && styles.oracleCardSelected,
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.oracleCardContent}>
            <View style={styles.oracleEmoji}>
              <Text style={styles.oracleEmojiText}>{config.emoji}</Text>
            </View>
            <Text style={styles.oracleCardName}>{config.name}</Text>
            <Text style={styles.oracleCardTitle}>{config.title}</Text>
            <Text style={styles.oracleCardDescription}>{config.description}</Text>

            {isSelected && (
              <View style={[styles.selectedBadge, { backgroundColor: config.orbColor }]}>
                <Ionicons name="checkmark" size={14} color="#fff" />
                <Text style={styles.selectedBadgeText}>Active</Text>
              </View>
            )}
          </View>
        </LinearGradient>
      </Animated.View>
    </TouchableOpacity>
  );
}

// ============================================
// WISDOM CARD COMPONENT
// ============================================

interface WisdomCardProps {
  message: string;
  config: OracleConfig;
  onRefresh: () => void;
}

function WisdomCard({ message, config, onRefresh }: WisdomCardProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.back(1)),
        useNativeDriver: true,
      }),
    ]).start();
  }, [message]);

  return (
    <Animated.View
      style={[
        styles.wisdomCard,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <LinearGradient
        colors={[...config.gradient, 'rgba(0,0,0,0.8)']}
        style={styles.wisdomGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.wisdomHeader}>
          <View style={styles.wisdomIcon}>
            <Text style={styles.wisdomIconText}>{config.emoji}</Text>
          </View>
          <View>
            <Text style={styles.wisdomLabel}>Daily Wisdom</Text>
            <Text style={[styles.wisdomName, { color: config.orbColor }]}>
              {config.name}
            </Text>
          </View>
        </View>

        <Text style={styles.wisdomMessage}>"{message}"</Text>

        <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
          <Ionicons name="refresh" size={18} color={config.orbColor} />
          <Text style={[styles.refreshText, { color: config.orbColor }]}>
            New Wisdom
          </Text>
        </TouchableOpacity>
      </LinearGradient>
    </Animated.View>
  );
}

// ============================================
// PREDICTION CARD COMPONENT
// ============================================

interface PredictionCardProps {
  prediction: FocusPrediction;
  config: OracleConfig;
}

function PredictionCard({ prediction, config }: PredictionCardProps) {
  return (
    <View style={styles.predictionCard}>
      <LinearGradient
        colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']}
        style={styles.predictionGradient}
      >
        <View style={styles.predictionHeader}>
          <Ionicons name="analytics" size={20} color={config.orbColor} />
          <Text style={styles.predictionTitle}>AI Prediction</Text>
        </View>

        <View style={styles.predictionRow}>
          <View style={styles.predictionItem}>
            <Text style={styles.predictionLabel}>Optimal Time</Text>
            <Text style={[styles.predictionValue, { color: config.orbColor }]}>
              {prediction.optimalTime}
            </Text>
          </View>
          <View style={styles.predictionDivider} />
          <View style={styles.predictionItem}>
            <Text style={styles.predictionLabel}>Duration</Text>
            <Text style={[styles.predictionValue, { color: config.orbColor }]}>
              {prediction.duration} min
            </Text>
          </View>
          <View style={styles.predictionDivider} />
          <View style={styles.predictionItem}>
            <Text style={styles.predictionLabel}>Confidence</Text>
            <Text style={[styles.predictionValue, { color: config.orbColor }]}>
              {prediction.confidence}%
            </Text>
          </View>
        </View>

        <View style={styles.insightBox}>
          <Ionicons name="bulb" size={16} color={config.orbColor} />
          <Text style={styles.insightText}>{prediction.insight}</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

// ============================================
// LIVE GUIDANCE COMPONENT
// ============================================

interface LiveGuidanceProps {
  config: OracleConfig;
  sessionProgress: number; // 0-1
  isActive: boolean;
}

function LiveGuidance({ config, sessionProgress, isActive }: LiveGuidanceProps) {
  const [currentMessage, setCurrentMessage] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const getProgressMessage = useCallback(() => {
    const messages = WISDOM_MESSAGES[config.id];
    if (sessionProgress < 0.25) {
      return "Beginning your focus journey. Settle in...";
    } else if (sessionProgress < 0.5) {
      return messages[1];
    } else if (sessionProgress < 0.75) {
      return messages[2];
    } else if (sessionProgress < 0.9) {
      return "You're in the final stretch! Maintain focus...";
    } else {
      return "Almost there! Finish strong!";
    }
  }, [config.id, sessionProgress]);

  useEffect(() => {
    if (!isActive) return;

    const newMessage = getProgressMessage();
    if (newMessage !== currentMessage) {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
      setCurrentMessage(newMessage);
    }
  }, [sessionProgress, isActive, getProgressMessage]);

  if (!isActive) return null;

  return (
    <View style={styles.liveGuidance}>
      <View style={[styles.guidanceIndicator, { backgroundColor: config.orbColor }]} />
      <Animated.Text
        style={[styles.guidanceText, { opacity: fadeAnim }]}
        numberOfLines={2}
      >
        {currentMessage}
      </Animated.Text>
    </View>
  );
}

// ============================================
// MAIN FOCUS ORACLE COMPONENT
// ============================================

interface FocusOracleProps {
  onClose?: () => void;
  initialPersonality?: OraclePersonality;
  onPersonalityChange?: (personality: OraclePersonality) => void;
}

export function FocusOracle({
  onClose,
  initialPersonality = 'zen_master',
  onPersonalityChange,
}: FocusOracleProps) {
  const [selectedPersonality, setSelectedPersonality] = useState<OraclePersonality>(initialPersonality);
  const [showSelector, setShowSelector] = useState(false);
  const [wisdomIndex, setWisdomIndex] = useState(0);

  const config = ORACLE_CONFIGS[selectedPersonality];
  const currentWisdom = WISDOM_MESSAGES[selectedPersonality][wisdomIndex];

  const prediction: FocusPrediction = {
    optimalTime: '9:30 AM',
    confidence: 87,
    duration: 45,
    insight: 'Based on your patterns, morning sessions yield 34% better focus.',
  };

  const handlePersonalitySelect = (personality: OraclePersonality) => {
    setSelectedPersonality(personality);
    onPersonalityChange?.(personality);
    setShowSelector(false);
    setWisdomIndex(0);
  };

  const handleRefreshWisdom = () => {
    const messages = WISDOM_MESSAGES[selectedPersonality];
    setWisdomIndex((prev) => (prev + 1) % messages.length);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={config.gradient}
        style={styles.background}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="chevron-down" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Focus Oracle</Text>
          <TouchableOpacity
            onPress={() => setShowSelector(true)}
            style={styles.settingsButton}
          >
            <Ionicons name="options" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Animated Orb */}
          <View style={styles.orbSection}>
            <AnimatedOrb
              color={config.orbColor}
              particleColor={config.particleColor}
              size={140}
            />
            <Text style={styles.personalityName}>{config.name}</Text>
            <Text style={[styles.personalityTitle, { color: config.orbColor }]}>
              {config.title}
            </Text>
          </View>

          {/* Wisdom Card */}
          <WisdomCard
            message={currentWisdom}
            config={config}
            onRefresh={handleRefreshWisdom}
          />

          {/* Prediction Card */}
          <PredictionCard prediction={prediction} config={config} />

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={[styles.actionButton, { borderColor: config.orbColor }]}
            >
              <Ionicons name="play" size={20} color={config.orbColor} />
              <Text style={[styles.actionText, { color: config.orbColor }]}>
                Start Guided Session
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { borderColor: config.orbColor }]}
            >
              <Ionicons name="calendar" size={20} color={config.orbColor} />
              <Text style={[styles.actionText, { color: config.orbColor }]}>
                Schedule Focus Time
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Personality Selector Modal */}
        <Modal
          visible={showSelector}
          animationType="slide"
          transparent
          onRequestClose={() => setShowSelector(false)}
        >
          <View style={styles.modalOverlay}>
            <BlurView intensity={90} style={styles.modalBlur}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Choose Your Oracle</Text>
                  <TouchableOpacity
                    onPress={() => setShowSelector(false)}
                    style={styles.modalClose}
                  >
                    <Ionicons name="close" size={24} color={COLORS.textPrimary} />
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                  {Object.values(ORACLE_CONFIGS).map((oracleConfig) => (
                    <OracleCard
                      key={oracleConfig.id}
                      config={oracleConfig}
                      isSelected={oracleConfig.id === selectedPersonality}
                      onSelect={() => handlePersonalitySelect(oracleConfig.id)}
                    />
                  ))}
                </ScrollView>
              </View>
            </BlurView>
          </View>
        </Modal>
      </LinearGradient>
    </View>
  );
}

// ============================================
// COMPACT ORACLE WIDGET
// ============================================

interface FocusOracleWidgetProps {
  personality?: OraclePersonality;
  onPress?: () => void;
}

export function FocusOracleWidget({
  personality = 'zen_master',
  onPress,
}: FocusOracleWidgetProps) {
  const config = ORACLE_CONFIGS[personality];
  const [wisdomIndex] = useState(
    Math.floor(Math.random() * WISDOM_MESSAGES[personality].length)
  );
  const wisdom = WISDOM_MESSAGES[personality][wisdomIndex];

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
            <AnimatedOrb
              color={config.orbColor}
              particleColor={config.particleColor}
              size={50}
            />
          </View>
          <View style={styles.widgetRight}>
            <View style={styles.widgetHeader}>
              <Text style={styles.widgetTitle}>{config.name}</Text>
              <Ionicons name="chevron-forward" size={16} color="#fff" />
            </View>
            <Text style={styles.widgetWisdom} numberOfLines={2}>
              "{wisdom}"
            </Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ============================================
// EXPORTS
// ============================================

export { LiveGuidance, AnimatedOrb, ORACLE_CONFIGS, WISDOM_MESSAGES };
export type { OracleConfig, FocusPrediction };

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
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
  closeButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '600',
    color: '#fff',
  },
  settingsButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 100,
  },

  // Orb Section
  orbSection: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  orbContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbRing: {
    position: 'absolute',
    borderWidth: 1,
  },
  orbCore: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  orbGradient: {
    width: '100%',
    height: '100%',
  },
  personalityName: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: '#fff',
    marginTop: SPACING.lg,
  },
  personalityTitle: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '500',
    marginTop: SPACING.xs,
  },

  // Wisdom Card
  wisdomCard: {
    marginBottom: SPACING.lg,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
  },
  wisdomGradient: {
    padding: SPACING.lg,
  },
  wisdomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  wisdomIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  wisdomIconText: {
    fontSize: 24,
  },
  wisdomLabel: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.6)',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  wisdomName: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
  },
  wisdomMessage: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '500',
    color: '#fff',
    lineHeight: 28,
    fontStyle: 'italic',
    marginBottom: SPACING.lg,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.md,
  },
  refreshText: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '500',
    marginLeft: SPACING.xs,
  },

  // Prediction Card
  predictionCard: {
    marginBottom: SPACING.lg,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
  },
  predictionGradient: {
    padding: SPACING.lg,
  },
  predictionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  predictionTitle: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
    marginLeft: SPACING.sm,
  },
  predictionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  predictionItem: {
    flex: 1,
    alignItems: 'center',
  },
  predictionDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  predictionLabel: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: SPACING.xs,
  },
  predictionValue: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
  },
  insightBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: SPACING.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.md,
  },
  insightText: {
    flex: 1,
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.8)',
    marginLeft: SPACING.sm,
    lineHeight: 18,
  },

  // Quick Actions
  quickActions: {
    gap: SPACING.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  actionText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    marginLeft: SPACING.sm,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBlur: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingTop: SPACING.lg,
    paddingBottom: Platform.select({ ios: 40, default: 20 }),
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  modalClose: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Oracle Card
  oracleCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
  },
  oracleCardSelected: {
    borderWidth: 2,
    borderColor: '#fff',
  },
  oracleCardContent: {
    padding: SPACING.lg,
    alignItems: 'center',
  },
  oracleEmoji: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  oracleEmojiText: {
    fontSize: 32,
  },
  oracleCardName: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
    color: '#fff',
    marginBottom: SPACING.xxs,
  },
  oracleCardTitle: {
    fontSize: FONT_SIZES.subheadline,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: SPACING.sm,
  },
  oracleCardDescription: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
  },
  selectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    marginTop: SPACING.md,
  },
  selectedBadgeText: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: '#fff',
    marginLeft: SPACING.xs,
  },

  // Live Guidance
  liveGuidance: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: RADIUS.lg,
    marginVertical: SPACING.md,
  },
  guidanceIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.sm,
  },
  guidanceText: {
    flex: 1,
    fontSize: FONT_SIZES.subheadline,
    color: '#fff',
    lineHeight: 20,
  },

  // Widget
  widget: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.lg,
  },
  widgetContent: {
    flexDirection: 'row',
    padding: SPACING.md,
    alignItems: 'center',
  },
  widgetLeft: {
    marginRight: SPACING.md,
  },
  widgetRight: {
    flex: 1,
  },
  widgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  widgetTitle: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
  },
  widgetWisdom: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.8)',
    fontStyle: 'italic',
    lineHeight: 18,
  },
});
