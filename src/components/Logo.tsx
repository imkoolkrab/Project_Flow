import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ViewStyle, Animated, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Defs, LinearGradient as SvgGradient, Stop, Circle, G, Rect } from 'react-native-svg';
import { BRAND, COLORS, SHADOWS, FONTS } from '../constants/theme';

/**
 * Flow Logo - FAANG-Quality Infinity Flow Design
 *
 * Design Philosophy:
 * - Infinity symbol representing endless flow state
 * - Premium, sophisticated, timeless appeal
 * - Perfect balance and symmetry
 * - Deep Purple gradient for creative premium iOS aesthetic
 * - Perfect for all contexts (app icon, marketing, UI)
 *
 * The logo symbolizes:
 * - Continuous flow state and infinite possibilities
 * - Professional quality and premium positioning
 * - Balance between simplicity and sophistication
 * - Universal recognition and memorability
 *
 * Inspiration: Apollo, Notion, Linear, Premium iOS apps
 */

// Premium Brand Themes - Numerology Elemental Palette
const LOGO_THEMES = {
  // Emerald Teal - Growth, balance, flow (ACTIVE - Wood element)
  emerald: {
    gradient: ['#0D7C66', '#14A38B', '#E8F5F1'] as const,
    shadow: '#0D7C66',
    text: '#0D7C66',
    accent: '#E8863A',
  },
  // Deep Ocean - Calm, focused, professional
  ocean: {
    gradient: ['#0A6E7A', '#0E8E9A', '#E5F3F5'] as const,
    shadow: '#0A6E7A',
    text: '#0A6E7A',
    accent: '#D4A017',
  },
  // Forest Gold - Natural warmth, organic
  forest: {
    gradient: ['#1A7A4C', '#2A9A66', '#E6F4EA'] as const,
    shadow: '#1A7A4C',
    text: '#1A7A4C',
    accent: '#D4A017',
  },
  // Sunset Orange - Fire element, energy, motivation
  sunset: {
    gradient: ['#E8863A', '#F0A868', '#FFF3E8'] as const,
    shadow: '#E8863A',
    text: '#C26A2B',
    accent: '#D4A017',
  },
  // Midnight Teal - Deep, creative, premium
  midnight: {
    gradient: ['#095C4B', '#0D7C66', '#E0F0EC'] as const,
    shadow: '#095C4B',
    text: '#095C4B',
    accent: '#F0943F',
  },
  // Sage - Soft, muted, calming
  sage: {
    gradient: ['#4A8C6F', '#6AA88C', '#EAF4EF'] as const,
    shadow: '#4A8C6F',
    text: '#4A8C6F',
    accent: '#E8863A',
  },
};

// Active theme - Emerald Teal for growth, balance, and flow
const ACTIVE_THEME = LOGO_THEMES.emerald;

const GRADIENT_COLORS = {
  primary: ACTIVE_THEME.gradient,
  vibrant: ACTIVE_THEME.gradient,
  subtle: ACTIVE_THEME.gradient,
};

interface LogoProps {
  size?: number;
  variant?: 'full' | 'icon' | 'text' | 'premium';
  style?: ViewStyle;
  animated?: boolean;
}

// Infinity Flow Logo Icon - Elegant infinity symbol
function FlowIcon({ size = 48, animated = false }: { size: number; animated?: boolean }) {
  const strokeWidth = size * 0.06;

  // Pulse animation for modern feel
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (animated) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [animated]);

  return (
    <Animated.View
      style={[
        styles.iconWrapper,
        {
          width: size,
          height: size,
          transform: animated ? [{ scale: pulseAnim }] : [],
        }
      ]}
    >
      {/* Background with Deep Purple gradient */}
      <LinearGradient
        colors={GRADIENT_COLORS.vibrant}
        style={[styles.iconBackground, { borderRadius: size * 0.25 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* SVG Icon - Infinity Symbol */}
      <View style={styles.svgContainer}>
        <Svg
          width={size * 0.65}
          height={size * 0.65}
          viewBox="0 0 100 60"
        >
          <Defs>
            <SvgGradient id="infinityGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <Stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
              <Stop offset="100%" stopColor="#ffffff" stopOpacity="0.9" />
            </SvgGradient>
          </Defs>

          <G>
            {/* Infinity symbol - smooth flowing loops */}
            <Path
              d="M 15,30 C 15,15 25,15 35,30 C 45,45 55,45 65,30 C 75,15 85,15 85,30 C 85,45 75,45 65,30 C 55,15 45,15 35,30 C 25,45 15,45 15,30 Z"
              stroke="url(#infinityGradient)"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />

            {/* Accent dots at intersections */}
            <Circle cx="35" cy="30" r={strokeWidth * 0.6} fill="white" opacity="0.95" />
            <Circle cx="65" cy="30" r={strokeWidth * 0.6} fill="white" opacity="0.95" />
          </G>
        </Svg>
      </View>

      {/* Glass shine effect */}
      <View style={[styles.shineOverlay, { borderRadius: size * 0.25 }]} />
    </Animated.View>
  );
}

export function Logo({ size = 48, variant = 'full', style, animated = false }: LogoProps) {
  const iconSize = size;
  const fontSize = size * 0.6;

  // Icon only
  if (variant === 'icon') {
    return (
      <View style={style}>
        <FlowIcon size={iconSize} animated={animated} />
      </View>
    );
  }

  // Premium variant - larger with glow effect
  if (variant === 'premium') {
    const premiumSize = iconSize * 1.15;
    return (
      <View style={[styles.premiumWrapper, style]}>
        {/* Outer glow */}
        <View style={[
          styles.outerGlow,
          {
            width: premiumSize + 28,
            height: premiumSize + 28,
            borderRadius: (premiumSize + 28) * 0.28,
          },
        ]}>
          <LinearGradient
            colors={[
              `${ACTIVE_THEME.gradient[0]}40`,
              `${ACTIVE_THEME.gradient[2]}30`,
              'transparent'
            ]}
            style={StyleSheet.absoluteFillObject}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
        </View>
        <FlowIcon size={premiumSize} animated={animated} />
      </View>
    );
  }

  // Text only
  if (variant === 'text') {
    return (
      <View style={style}>
        <Text style={[styles.wordmark, { fontSize }]}>flow</Text>
        <Text style={styles.tagline}>FOCUS • FLOW • ACHIEVE</Text>
      </View>
    );
  }

  // Full logo (icon + text) - Expo Go compatible version
  return (
    <View style={[styles.container, style]}>
      <FlowIcon size={iconSize} animated={animated} />
      <View style={styles.textContainer}>
        <Text style={[styles.wordmark, { fontSize: fontSize * 1.1 }]}>flow</Text>
        <Text style={styles.tagline}>FOCUS • FLOW • ACHIEVE</Text>
      </View>
    </View>
  );
}

// Premium animated logo for splash/loading screens
export function AnimatedLogo({ size = 80 }: { size?: number }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 60,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.animatedContainer}>
      <Animated.View style={{
        opacity: fadeAnim,
        transform: [{ scale: scaleAnim }],
      }}>
        <Logo size={size} variant="premium" animated />
      </Animated.View>

      <Animated.Text style={[
        styles.animatedWordmark,
        {
          fontSize: size * 0.55,
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }
      ]}>
        flow
      </Animated.Text>

      <Animated.Text style={[
        styles.animatedTagline,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }
      ]}>
        focus • flow • achieve
      </Animated.Text>
    </View>
  );
}

// App Icon component for store assets (1024x1024 for App Store/Play Store)
export function AppIcon({ size = 1024 }: { size?: number }) {
  const iconSize = size;
  const strokeWidth = size * 0.006;
  const padding = size * 0.20;

  return (
    <View style={[styles.appIconContainer, { width: iconSize, height: iconSize }]}>
      <LinearGradient
        colors={GRADIENT_COLORS.vibrant}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <Svg
        width={iconSize - padding * 2}
        height={(iconSize - padding * 2) * 0.6}
        viewBox="0 0 100 60"
        style={{ marginTop: (iconSize - padding * 2) * 0.2 }}
      >
        <Defs>
          <SvgGradient id="appIconGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <Stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
            <Stop offset="100%" stopColor="#ffffff" stopOpacity="0.9" />
          </SvgGradient>
        </Defs>

        {/* Infinity Flow optimized for app icon */}
        <G>
          {/* Infinity symbol - smooth flowing loops */}
          <Path
            d="M 15,30 C 15,15 25,15 35,30 C 45,45 55,45 65,30 C 75,15 85,15 85,30 C 85,45 75,45 65,30 C 55,15 45,15 35,30 C 25,45 15,45 15,30 Z"
            stroke="url(#appIconGrad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          {/* Accent dots at intersections */}
          <Circle cx="35" cy="30" r={strokeWidth * 0.6} fill="white" opacity="0.95" />
          <Circle cx="65" cy="30" r={strokeWidth * 0.6} fill="white" opacity="0.95" />
        </G>
      </Svg>
    </View>
  );
}

// Compact header logo for navigation bars
export function HeaderLogo({ size = 28 }: { size?: number }) {
  return (
    <View style={styles.headerContainer}>
      <FlowIcon size={size} />
      <Text style={[styles.headerText, { fontSize: size * 0.8 }]}>flow</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Main containers
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  textContainer: {
    justifyContent: 'center',
  },
  premiumWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Icon styles with enhanced glow
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: ACTIVE_THEME.shadow,
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.6,
        shadowRadius: 24,
      },
      android: { elevation: 16 },
    }),
  },
  iconBackground: {
    ...StyleSheet.absoluteFillObject,
  },
  svgContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  shineOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderBottomLeftRadius: 100,
    borderBottomRightRadius: 100,
  },

  // Glow effects
  outerGlow: {
    position: 'absolute',
    overflow: 'hidden',
  },

  // Typography - elegant, modern feel
  wordmark: {
    fontWeight: '700',
    fontFamily: FONTS.display,
    color: ACTIVE_THEME.text,
    letterSpacing: 0.5,
    textTransform: 'lowercase',
  },
  tagline: {
    fontSize: 9,
    fontWeight: '600',
    fontFamily: FONTS.semibold,
    color: ACTIVE_THEME.accent,
    letterSpacing: 3,
    marginTop: 2,
    textTransform: 'uppercase',
    opacity: 0.9,
  },

  // Animated logo
  animatedContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  animatedWordmark: {
    fontWeight: '700',
    fontFamily: FONTS.display,
    color: ACTIVE_THEME.text,
    letterSpacing: 1,
    marginTop: 20,
    textTransform: 'lowercase',
  },
  animatedTagline: {
    fontSize: 14,
    fontWeight: '500',
    color: ACTIVE_THEME.accent,
    letterSpacing: 4,
    marginTop: 4,
    textTransform: 'lowercase',
    opacity: 0.85,
  },

  // App icon
  appIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  // Header logo
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerText: {
    fontWeight: '700',
    fontFamily: FONTS.display,
    color: ACTIVE_THEME.text,
    letterSpacing: 0.5,
    textTransform: 'lowercase',
  },
});

export default Logo;
