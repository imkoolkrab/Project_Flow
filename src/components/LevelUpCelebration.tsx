/**
 * LevelUpCelebration — Full-screen celebration when the user levels up.
 * Shows the new level, unlocked features, and confetti animation.
 */
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Modal,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from '../constants/theme';
import { FeatureUnlock } from '../services/progressiveDisclosureService';

interface LevelUpCelebrationProps {
  visible: boolean;
  newLevel: number;
  unlockedFeatures: FeatureUnlock[];
  onContinue: () => void;
}

export function LevelUpCelebration({
  visible,
  newLevel,
  unlockedFeatures,
  onContinue,
}: LevelUpCelebrationProps) {
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const featuresAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Level number bounces in
      Animated.sequence([
        Animated.parallel([
          Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            tension: 80,
            friction: 6,
          }),
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
        // Unlocked features slide in
        Animated.spring(featuresAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 50,
          friction: 10,
          delay: 200,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.3);
      fadeAnim.setValue(0);
      featuresAnim.setValue(0);
    }
  }, [visible, scaleAnim, fadeAnim, featuresAnim]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none" statusBarTranslucent>
      <Animated.View style={[s.overlay, { opacity: fadeAnim }]}>
        <View style={s.card}>
          {/* Confetti dots (simplified) */}
          <View style={s.confettiContainer}>
            {['#F59E0B', '#0D7C66', '#3B82F6', '#EF4444', '#8B5CF6', '#EC4899'].map((color, i) => (
              <View
                key={i}
                style={[
                  s.confettiDot,
                  {
                    backgroundColor: color,
                    left: `${15 + i * 13}%`,
                    top: `${5 + (i % 3) * 10}%`,
                    width: 8 + (i % 3) * 4,
                    height: 8 + (i % 3) * 4,
                  },
                ]}
              />
            ))}
          </View>

          {/* Level Badge */}
          <Animated.View style={[s.levelBadge, { transform: [{ scale: scaleAnim }] }]}>
            <Text style={s.levelLabel}>LEVEL</Text>
            <Text style={s.levelNumber}>{newLevel}</Text>
          </Animated.View>

          <Text style={s.title}>Level Up!</Text>
          <Text style={s.subtitle}>You're becoming a focus master</Text>

          {/* Unlocked Features */}
          {unlockedFeatures.length > 0 && (
            <Animated.View
              style={[
                s.unlockedSection,
                {
                  opacity: featuresAnim,
                  transform: [
                    {
                      translateY: featuresAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={s.unlockedTitle}>New Features Unlocked</Text>
              {unlockedFeatures.map((feature) => (
                <View key={feature.feature} style={s.featureRow}>
                  <Text style={s.featureIcon}>{feature.icon}</Text>
                  <View style={s.featureInfo}>
                    <Text style={s.featureName}>{feature.label}</Text>
                    <Text style={s.featureDesc}>{feature.description}</Text>
                  </View>
                </View>
              ))}
            </Animated.View>
          )}

          <TouchableOpacity style={s.continueButton} onPress={onContinue} activeOpacity={0.8}>
            <Text style={s.continueText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    maxWidth: 380,
    width: '100%',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 24,
      },
      android: { elevation: 16 },
    }),
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  confettiDot: {
    position: 'absolute',
    borderRadius: 20,
    opacity: 0.6,
  },
  levelBadge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.tint,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
      },
      android: { elevation: 8 },
    }),
  },
  levelLabel: {
    fontSize: FONT_SIZES.caption2,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 1,
  },
  levelNumber: {
    fontSize: 40,
    fontWeight: '800',
    color: '#FFF',
    marginTop: -2,
  },
  title: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  unlockedSection: {
    alignSelf: 'stretch',
    marginBottom: SPACING.lg,
  },
  unlockedTitle: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: COLORS.tint,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.sm,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.tintLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  featureIcon: {
    fontSize: 24,
  },
  featureInfo: {
    flex: 1,
  },
  featureName: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  featureDesc: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  continueButton: {
    backgroundColor: COLORS.tint,
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.button,
    width: '100%',
    alignItems: 'center',
  },
  continueText: {
    color: '#FFF',
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
  },
});
