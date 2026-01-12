import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ViewStyle, Animated, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BRAND, COLORS, SHADOWS } from '../constants/theme';

/**
 * Flow Logo - Premium Zen Circle Design
 *
 * Design Philosophy:
 * - Inspired by Enso (zen circle) - enlightenment, strength, void
 * - Apple-level refinement with precise gradients and shadows
 * - Incomplete circle represents continuous flow and growth
 * - Blue-to-pink gradient: calm focus to energized productivity
 *
 * The logo symbolizes:
 * - Flow state (continuous, unbroken movement)
 * - Zen philosophy (balance, mindfulness)
 * - Progress (gap represents potential and growth)
 */

interface LogoProps {
  size?: number;
  variant?: 'full' | 'icon' | 'text' | 'premium';
  style?: ViewStyle;
  animated?: boolean;
}

// Premium gradient colors for Apple-like finish
const PREMIUM_GRADIENT = {
  primary: [BRAND.blue, '#3B82F6', BRAND.blueLight],
  accent: [BRAND.pink, '#EC4899', BRAND.pinkLight],
  subtle: ['rgba(10, 122, 255, 0.15)', 'rgba(255, 0, 121, 0.1)'],
};

export function Logo({ size = 48, variant = 'full', style, animated = false }: LogoProps) {
  const iconSize = size;
  const strokeWidth = size * 0.09;
  const fontSize = size * 0.45;

  // Animation for premium variant
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (animated) {
      // Subtle breathing glow effect
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0.8,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [animated]);

  // Premium icon variant with gradient and shadows
  if (variant === 'premium' || variant === 'icon') {
    const isPremium = variant === 'premium';
    const actualSize = isPremium ? iconSize * 1.2 : iconSize;

    return (
      <View style={[
        styles.premiumContainer,
        {
          width: actualSize,
          height: actualSize,
        },
        style,
      ]}>
        {/* Outer glow effect */}
        {isPremium && (
          <Animated.View style={[
            styles.outerGlow,
            {
              width: actualSize + 20,
              height: actualSize + 20,
              borderRadius: (actualSize + 20) / 2,
              opacity: animated ? glowAnim : 0.6,
            },
          ]}>
            <LinearGradient
              colors={['rgba(10, 122, 255, 0.2)', 'rgba(255, 0, 121, 0.15)', 'transparent']}
              style={StyleSheet.absoluteFillObject}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
          </Animated.View>
        )}

        {/* Main zen circle with gradient border effect */}
        <View style={[
          styles.zenCircleWrapper,
          {
            width: actualSize * 0.85,
            height: actualSize * 0.85,
            borderRadius: actualSize * 0.425,
          },
        ]}>
          {/* Gradient background for the stroke */}
          <LinearGradient
            colors={[BRAND.blue, BRAND.pink]}
            style={[
              styles.gradientRing,
              {
                width: actualSize * 0.85,
                height: actualSize * 0.85,
                borderRadius: actualSize * 0.425,
              },
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />

          {/* Inner white/transparent circle to create ring effect */}
          <View style={[
            styles.innerCircle,
            {
              width: actualSize * 0.85 - strokeWidth * 2,
              height: actualSize * 0.85 - strokeWidth * 2,
              borderRadius: (actualSize * 0.85 - strokeWidth * 2) / 2,
              backgroundColor: isPremium ? COLORS.bg : 'transparent',
            },
          ]} />

          {/* Gap in the zen circle - positioned at top-right */}
          <View style={[
            styles.zenGap,
            {
              width: strokeWidth * 2.5,
              height: strokeWidth * 2.5,
              backgroundColor: isPremium ? COLORS.bg : COLORS.card,
              borderRadius: strokeWidth * 1.25,
              top: actualSize * 0.05,
              right: actualSize * 0.15,
            },
          ]} />
        </View>

        {/* Inner decorative dot */}
        {isPremium && (
          <View style={[
            styles.centerDot,
            {
              width: strokeWidth * 1.5,
              height: strokeWidth * 1.5,
              borderRadius: strokeWidth * 0.75,
            },
          ]}>
            <LinearGradient
              colors={[BRAND.pink, BRAND.blue]}
              style={StyleSheet.absoluteFillObject}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
          </View>
        )}
      </View>
    );
  }

  // Text only
  if (variant === 'text') {
    return (
      <Text style={[styles.logoText, { fontSize }, style]}>
        Flow
      </Text>
    );
  }

  // Full logo (icon + text)
  return (
    <View style={[styles.container, style]}>
      <Logo size={iconSize} variant="icon" />
      <View style={styles.textContainer}>
        <Text style={[styles.logoText, { fontSize }]}>
          Flow
        </Text>
      </View>
    </View>
  );
}

// Premium animated logo for splash/loading screens
export function AnimatedLogo({ size = 80 }: { size?: number }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const taglineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(taglineAnim, {
        toValue: 1,
        duration: 400,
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
        styles.animatedText,
        { fontSize: size * 0.4, opacity: fadeAnim }
      ]}>
        Flow
      </Animated.Text>

      <Animated.Text style={[
        styles.tagline,
        {
          opacity: taglineAnim,
          transform: [{
            translateY: taglineAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [10, 0],
            }),
          }],
        }
      ]}>
        Find your focus
      </Animated.Text>
    </View>
  );
}

// Premium app icon component - for app icon generation
export function AppIcon({ size = 1024 }: { size?: number }) {
  const iconSize = size;
  const strokeWidth = size * 0.06;
  const padding = size * 0.15;

  return (
    <View style={[
      styles.appIconContainer,
      {
        width: iconSize,
        height: iconSize,
        padding,
      },
    ]}>
      {/* Background gradient */}
      <LinearGradient
        colors={['#FFFFFF', '#F8FAFC']}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Gradient ring */}
      <View style={[
        styles.appIconRingWrapper,
        {
          width: iconSize - padding * 2,
          height: iconSize - padding * 2,
          borderRadius: (iconSize - padding * 2) / 2,
        },
      ]}>
        <LinearGradient
          colors={[BRAND.blue, BRAND.pink]}
          style={[
            StyleSheet.absoluteFillObject,
            { borderRadius: (iconSize - padding * 2) / 2 },
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />

        {/* Inner cutout */}
        <View style={[
          styles.appIconInner,
          {
            width: iconSize - padding * 2 - strokeWidth * 2,
            height: iconSize - padding * 2 - strokeWidth * 2,
            borderRadius: (iconSize - padding * 2 - strokeWidth * 2) / 2,
          },
        ]} />

        {/* Gap */}
        <View style={[
          styles.appIconGap,
          {
            width: strokeWidth * 2.5,
            height: strokeWidth * 2.5,
            borderRadius: strokeWidth * 1.25,
            top: padding * 0.3,
            right: iconSize * 0.2,
          },
        ]} />
      </View>
    </View>
  );
}

// Compact header logo for navigation bars
export function HeaderLogo({ size = 28 }: { size?: number }) {
  return (
    <View style={styles.headerLogoContainer}>
      <Logo size={size} variant="icon" />
      <Text style={[styles.headerLogoText, { fontSize: size * 0.7 }]}>
        Flow
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Main containers
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  textContainer: {
    justifyContent: 'center',
  },
  premiumContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Outer glow
  outerGlow: {
    position: 'absolute',
    overflow: 'hidden',
  },

  // Zen circle components
  zenCircleWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: BRAND.blue,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: { elevation: 4 },
    }),
  },
  gradientRing: {
    position: 'absolute',
  },
  innerCircle: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
  },
  zenGap: {
    position: 'absolute',
  },
  centerDot: {
    position: 'absolute',
    overflow: 'hidden',
  },

  // Text styles
  logoText: {
    fontWeight: '700',
    color: BRAND.blue,
    letterSpacing: -1,
    ...Platform.select({
      ios: {
        fontFamily: 'System',
      },
      android: {
        fontFamily: 'sans-serif-medium',
      },
    }),
  },

  // Animated logo
  animatedContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  animatedText: {
    fontWeight: '700',
    color: BRAND.blue,
    letterSpacing: -1,
    marginTop: 12,
    ...Platform.select({
      ios: {
        fontFamily: 'System',
      },
    }),
  },
  tagline: {
    fontSize: 14,
    fontWeight: '500',
    color: BRAND.pink,
    letterSpacing: 0.5,
    marginTop: -4,
  },

  // App icon
  appIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  appIconRingWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  appIconInner: {
    backgroundColor: '#FFFFFF',
    position: 'absolute',
  },
  appIconGap: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
  },

  // Header logo
  headerLogoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerLogoText: {
    fontWeight: '700',
    color: BRAND.blue,
    letterSpacing: -0.5,
  },
});

export default Logo;
