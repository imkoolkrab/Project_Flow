/**
 * LiveFocusFeed — Social proof components.
 *
 * Sub-components:
 * - LiveFeedBanner: "247 people focusing right now" with pulsing dot
 * - RecentCompletions: scrolling ticker of session completions
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';

// ─── LiveFeedBanner ─────────────────────────────────────────────────────────

export function LiveFeedBanner() {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const [count, setCount] = useState(0);

  useEffect(() => {
    // Simulate live count (in production, from backend)
    setCount(Math.floor(Math.random() * 200) + 100);
    const interval = setInterval(() => {
      setCount(prev => prev + Math.floor(Math.random() * 5) - 2);
    }, 10000);

    // Pulsing green dot
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.5, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    );
    pulse.start();

    return () => {
      clearInterval(interval);
      pulse.stop();
    };
  }, []);

  return (
    <View style={s.banner}>
      <Animated.View style={[s.liveDot, { transform: [{ scale: pulseAnim }] }]} />
      <Text style={s.bannerText}>
        <Text style={s.bannerCount}>{count}</Text> people focusing right now
      </Text>
    </View>
  );
}

// ─── RecentCompletions ──────────────────────────────────────────────────────

const MOCK_COMPLETIONS = [
  { name: 'Alex', duration: 25, mode: 'Deep Work', timeAgo: '2m ago' },
  { name: 'Sarah', duration: 45, mode: 'Pomodoro', timeAgo: '5m ago' },
  { name: 'Mike', duration: 15, mode: 'Quick Focus', timeAgo: '8m ago' },
  { name: 'Emma', duration: 60, mode: 'Deep Work', timeAgo: '12m ago' },
  { name: 'James', duration: 30, mode: 'Zen Mode', timeAgo: '15m ago' },
];

export function RecentCompletions() {
  const slideAnim = useRef(new Animated.Value(20)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const cycle = () => {
      // Fade in
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();

      // After 3s, fade out and cycle
      setTimeout(() => {
        Animated.parallel([
          Animated.timing(slideAnim, { toValue: -20, duration: 300, useNativeDriver: true }),
          Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start(() => {
          slideAnim.setValue(20);
          setCurrent(prev => (prev + 1) % MOCK_COMPLETIONS.length);
          cycle();
        });
      }, 3000);
    };

    cycle();
  }, []);

  const completion = MOCK_COMPLETIONS[current];

  return (
    <Animated.View style={[s.completion, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <Text style={s.completionText}>
        <Text style={s.completionName}>{completion.name}</Text>
        {' '}completed {completion.duration}min {completion.mode}
        <Text style={s.completionTime}> · {completion.timeAgo}</Text>
      </Text>
    </Animated.View>
  );
}

// ─── Styles ─────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
    gap: 8,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#34C759',
  },
  bannerText: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
  },
  bannerCount: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  completion: {
    alignItems: 'center',
    paddingVertical: 4,
    marginBottom: SPACING.xs,
  },
  completionText: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
  },
  completionName: {
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  completionTime: {
    color: COLORS.textTertiary,
  },
});
