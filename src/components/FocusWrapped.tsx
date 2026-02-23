/**
 * FocusWrapped — Multi-slide story experience for year-in-review.
 *
 * Instagram stories pattern with animated stats, number count-up, confetti.
 */
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Modal,
  Platform,
  Dimensions,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';
import { FocusWrappedData } from '../services/focusWrappedService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface FocusWrappedProps {
  visible: boolean;
  data: FocusWrappedData;
  onClose: () => void;
}

const SLIDES = [
  { key: 'welcome', bg: BRAND.blue },
  { key: 'minutes', bg: '#AF52DE' },
  { key: 'sessions', bg: '#FF9500' },
  { key: 'streak', bg: '#FF3B30' },
  { key: 'personality', bg: '#007AFF' },
  { key: 'finale', bg: BRAND.blue },
];

export function FocusWrapped({ visible, data, onClose }: FocusWrappedProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const countAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    setCurrentSlide(0);
    animateSlide();
  }, [visible]);

  useEffect(() => {
    animateSlide();
  }, [currentSlide]);

  const animateSlide = () => {
    fadeAnim.setValue(0);
    countAnim.setValue(0);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(countAnim, { toValue: 1, duration: 1500, useNativeDriver: false }),
    ]).start();
  };

  const nextSlide = () => {
    if (currentSlide < SLIDES.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      onClose();
    }
  };

  if (!visible) return null;

  const slide = SLIDES[currentSlide];

  const renderSlideContent = () => {
    switch (slide.key) {
      case 'welcome':
        return (
          <>
            <Text style={s.heroEmoji}>🎉</Text>
            <Text style={s.heroTitle}>Your {data.year} Focus Wrapped</Text>
            <Text style={s.heroSubtitle}>Let's see what you accomplished</Text>
          </>
        );
      case 'minutes':
        return (
          <>
            <Text style={s.statLabel}>You focused for</Text>
            <Text style={s.statBig}>{data.totalMinutes.toLocaleString()}</Text>
            <Text style={s.statUnit}>minutes</Text>
            <Text style={s.statContext}>
              That's {Math.round(data.totalMinutes / 60)} hours of pure focus
            </Text>
          </>
        );
      case 'sessions':
        return (
          <>
            <Text style={s.statLabel}>Across</Text>
            <Text style={s.statBig}>{data.totalSessions}</Text>
            <Text style={s.statUnit}>sessions</Text>
            <Text style={s.statContext}>
              Avg {data.averageSessionMinutes} min per session
            </Text>
          </>
        );
      case 'streak':
        return (
          <>
            <Text style={s.statLabel}>Longest streak</Text>
            <Text style={s.statBig}>{data.longestStreak}</Text>
            <Text style={s.statUnit}>days</Text>
            <Text style={s.statContext}>
              Better than {data.percentileRank}% of users
            </Text>
          </>
        );
      case 'personality':
        return (
          <>
            <Text style={s.heroEmoji}>🧬</Text>
            <Text style={s.statLabel}>Your Focus Personality</Text>
            <Text style={s.personalityTitle}>{data.focusPersonality}</Text>
            <Text style={s.statContext}>
              {data.treesPlanted} trees planted · {data.achievementsUnlocked} achievements
            </Text>
          </>
        );
      case 'finale':
        return (
          <>
            <Text style={s.heroEmoji}>🏆</Text>
            <Text style={s.heroTitle}>That's a Wrap!</Text>
            <Text style={s.statContext}>
              {data.totalXP.toLocaleString()} XP earned in {data.year}
            </Text>
            <Text style={s.heroSubtitle}>Here's to an even better {data.year + 1}</Text>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Modal visible={visible} animationType="fade">
      <TouchableOpacity
        style={[s.container, { backgroundColor: slide.bg }]}
        onPress={nextSlide}
        activeOpacity={0.95}
      >
        {/* Progress dots */}
        <View style={s.progressDots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[s.dot, i <= currentSlide ? s.dotActive : s.dotInactive]}
            />
          ))}
        </View>

        <Animated.View style={[s.content, { opacity: fadeAnim }]}>
          {renderSlideContent()}
        </Animated.View>

        <Text style={s.tapHint}>
          {currentSlide < SLIDES.length - 1 ? 'Tap to continue' : 'Tap to close'}
        </Text>
      </TouchableOpacity>
    </Modal>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  progressDots: {
    position: 'absolute',
    top: 60,
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: (SCREEN_WIDTH - 80) / SLIDES.length,
    height: 3,
    borderRadius: 2,
  },
  dotActive: { backgroundColor: 'rgba(255,255,255,0.9)' },
  dotInactive: { backgroundColor: 'rgba(255,255,255,0.3)' },
  content: {
    alignItems: 'center',
  },
  heroEmoji: { fontSize: 80, marginBottom: SPACING.lg },
  heroTitle: { fontSize: 28, fontWeight: '800', color: '#FFF', textAlign: 'center', marginBottom: SPACING.sm },
  heroSubtitle: { fontSize: FONT_SIZES.body, color: 'rgba(255,255,255,0.8)', textAlign: 'center' },
  statLabel: { fontSize: FONT_SIZES.title3, fontWeight: '600', color: 'rgba(255,255,255,0.8)', marginBottom: SPACING.sm },
  statBig: { fontSize: 72, fontWeight: '900', color: '#FFF', letterSpacing: -2 },
  statUnit: { fontSize: FONT_SIZES.title2, fontWeight: '700', color: 'rgba(255,255,255,0.9)', marginBottom: SPACING.md },
  statContext: { fontSize: FONT_SIZES.body, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: SPACING.sm },
  personalityTitle: { fontSize: 32, fontWeight: '800', color: '#FFF', textAlign: 'center', marginVertical: SPACING.md },
  tapHint: {
    position: 'absolute',
    bottom: 50,
    fontSize: FONT_SIZES.subheadline,
    color: 'rgba(255,255,255,0.5)',
  },
});
