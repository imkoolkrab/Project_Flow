/**
 * ReferralImpactCelebration — Full-screen celebration when a referral converts.
 * Tree-growing animation + "You and [friend] planted a tree together!".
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
  Share,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from '../constants/theme';

interface ReferralImpactCelebrationProps {
  visible: boolean;
  friendName: string;
  coinsEarned: number;
  onContinue: () => void;
  onShare: () => void;
}

export function ReferralImpactCelebration({
  visible,
  friendName,
  coinsEarned,
  onContinue,
  onShare,
}: ReferralImpactCelebrationProps) {
  const treeScaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const heartAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Tree grows from seed to full
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(treeScaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 40,
          friction: 6,
        }),
        Animated.spring(heartAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 80,
          friction: 8,
        }),
      ]).start();
    } else {
      treeScaleAnim.setValue(0);
      fadeAnim.setValue(0);
      heartAnim.setValue(0);
    }
  }, [visible, treeScaleAnim, fadeAnim, heartAnim]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none" statusBarTranslucent>
      <Animated.View style={[s.overlay, { opacity: fadeAnim }]}>
        <View style={s.card}>
          {/* Tree Animation */}
          <View style={s.treeContainer}>
            {/* Seed → Sapling → Tree stages */}
            <Animated.Text
              style={[
                s.treeEmoji,
                {
                  transform: [{ scale: treeScaleAnim }],
                  fontSize: treeScaleAnim.interpolate({
                    inputRange: [0, 0.3, 0.7, 1],
                    outputRange: [20, 36, 52, 72],
                  }),
                },
              ]}
            >
              🌳
            </Animated.Text>
            {/* Heart appears after tree */}
            <Animated.Text
              style={[
                s.heartEmoji,
                {
                  opacity: heartAnim,
                  transform: [{ scale: heartAnim }],
                },
              ]}
            >
              💚
            </Animated.Text>
          </View>

          <Text style={s.title}>Friendship Tree Planted!</Text>
          <Text style={s.subtitle}>
            You and {friendName || 'your friend'} planted a tree together
          </Text>

          {/* Reward Info */}
          <View style={s.rewardRow}>
            <View style={s.rewardItem}>
              <Text style={s.rewardIcon}>🪙</Text>
              <Text style={s.rewardValue}>+{coinsEarned}</Text>
              <Text style={s.rewardLabel}>Coins</Text>
            </View>
            <View style={s.rewardDivider} />
            <View style={s.rewardItem}>
              <Text style={s.rewardIcon}>🌳</Text>
              <Text style={s.rewardValue}>+1</Text>
              <Text style={s.rewardLabel}>Tree</Text>
            </View>
            <View style={s.rewardDivider} />
            <View style={s.rewardItem}>
              <Text style={s.rewardIcon}>🌍</Text>
              <Text style={s.rewardValue}>~21kg</Text>
              <Text style={s.rewardLabel}>CO₂/yr</Text>
            </View>
          </View>

          {/* CTAs */}
          <TouchableOpacity style={s.shareButton} onPress={onShare} activeOpacity={0.8}>
            <Text style={s.shareButtonText}>Share Your Impact</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.continueButton} onPress={onContinue} activeOpacity={0.7}>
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
  treeContainer: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  treeEmoji: {
    fontSize: 72,
  },
  heartEmoji: {
    position: 'absolute',
    top: -5,
    right: -5,
    fontSize: 24,
  },
  title: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  rewardRow: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    backgroundColor: '#E8F5E9',
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  rewardItem: {
    flex: 1,
    alignItems: 'center',
  },
  rewardIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  rewardValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.tint,
  },
  rewardLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  rewardDivider: {
    width: 1,
    backgroundColor: '#C8E6C9',
    marginVertical: SPACING.xs,
  },
  shareButton: {
    backgroundColor: COLORS.tint,
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.button,
    width: '100%',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  shareButtonText: {
    color: '#FFF',
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
  },
  continueButton: {
    paddingVertical: SPACING.sm,
  },
  continueText: {
    color: COLORS.textTertiary,
    fontSize: FONT_SIZES.footnote,
  },
});
