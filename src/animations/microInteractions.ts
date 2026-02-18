/**
 * Micro-Interactions Animation System
 * FAANG-level polish with spring physics and delightful animations
 *
 * Usage:
 * const buttonAnim = useMicroInteraction('buttonPress');
 * <Animated.View style={[styles.button, buttonAnim.style]}>
 */

import { Animated, Easing } from 'react-native';
import * as Haptics from 'expo-haptics';

// ============================================
// SPRING CONFIGURATIONS (iOS-style physics)
// ============================================

export const SPRING_CONFIGS = {
  // Gentle bounce for buttons and cards
  gentle: {
    tension: 300,
    friction: 20,
    useNativeDriver: true,
  },

  // Snappy response for quick interactions
  snappy: {
    tension: 400,
    friction: 25,
    useNativeDriver: true,
  },

  // Bouncy for celebratory moments
  bouncy: {
    tension: 200,
    friction: 12,
    useNativeDriver: true,
  },

  // Smooth for transitions
  smooth: {
    tension: 280,
    friction: 30,
    useNativeDriver: true,
  },

  // Wobbly for attention-grabbing
  wobbly: {
    tension: 180,
    friction: 10,
    useNativeDriver: true,
  },
};

// ============================================
// TIMING CONFIGURATIONS
// ============================================

export const TIMING_CONFIGS = {
  fast: { duration: 150, useNativeDriver: true, easing: Easing.out(Easing.cubic) },
  normal: { duration: 250, useNativeDriver: true, easing: Easing.out(Easing.cubic) },
  slow: { duration: 400, useNativeDriver: true, easing: Easing.out(Easing.cubic) },
  smooth: { duration: 300, useNativeDriver: true, easing: Easing.bezier(0.25, 0.1, 0.25, 1) },
};

// ============================================
// ANIMATION PRESETS
// ============================================

export interface MicroInteractionConfig {
  scale?: { from: number; to: number };
  opacity?: { from: number; to: number };
  translateY?: { from: number; to: number };
  rotate?: { from: string; to: string };
  springConfig?: typeof SPRING_CONFIGS[keyof typeof SPRING_CONFIGS];
  timingConfig?: typeof TIMING_CONFIGS[keyof typeof TIMING_CONFIGS];
  haptic?: keyof typeof Haptics.ImpactFeedbackStyle | 'selection' | 'notification';
}

export const MICRO_INTERACTIONS = {
  // Button press (scale down with slight bounce back)
  buttonPress: {
    scale: { from: 1, to: 0.96 },
    springConfig: SPRING_CONFIGS.gentle,
    haptic: 'Light',
  },

  // Button press heavy (for primary actions)
  buttonPressHeavy: {
    scale: { from: 1, to: 0.94 },
    springConfig: SPRING_CONFIGS.snappy,
    haptic: 'Medium',
  },

  // Card tap (lift effect)
  cardTap: {
    scale: { from: 1, to: 0.98 },
    opacity: { from: 1, to: 0.95 },
    springConfig: SPRING_CONFIGS.gentle,
    haptic: 'Light',
  },

  // Card lift (elevation increase)
  cardLift: {
    scale: { from: 1, to: 1.02 },
    translateY: { from: 0, to: -4 },
    springConfig: SPRING_CONFIGS.smooth,
  },

  // Fade in with slide up
  fadeInUp: {
    opacity: { from: 0, to: 1 },
    translateY: { from: 30, to: 0 },
    springConfig: SPRING_CONFIGS.smooth,
  },

  // Fade in with scale
  fadeInScale: {
    opacity: { from: 0, to: 1 },
    scale: { from: 0.9, to: 1 },
    springConfig: SPRING_CONFIGS.gentle,
  },

  // Pop in (bouncy entrance)
  popIn: {
    opacity: { from: 0, to: 1 },
    scale: { from: 0.8, to: 1 },
    springConfig: SPRING_CONFIGS.bouncy,
  },

  // Pulse (attention grabber)
  pulse: {
    scale: { from: 1, to: 1.1 },
    springConfig: SPRING_CONFIGS.wobbly,
  },

  // Shake (error state)
  shake: {
    translateY: { from: 0, to: 0 }, // Will be handled differently
    timingConfig: TIMING_CONFIGS.fast,
    haptic: 'notification',
  },

  // Success bounce
  successBounce: {
    scale: { from: 1, to: 1.15 },
    springConfig: SPRING_CONFIGS.bouncy,
    haptic: 'notification',
  },

  // Tab switch
  tabSwitch: {
    opacity: { from: 0.7, to: 1 },
    scale: { from: 0.95, to: 1 },
    springConfig: SPRING_CONFIGS.snappy,
    haptic: 'selection',
  },

  // Modal slide up
  modalSlideUp: {
    opacity: { from: 0, to: 1 },
    translateY: { from: 100, to: 0 },
    springConfig: SPRING_CONFIGS.smooth,
  },

  // Slide down exit
  slideDownExit: {
    opacity: { from: 1, to: 0 },
    translateY: { from: 0, to: 50 },
    timingConfig: TIMING_CONFIGS.normal,
  },
} as const;

// ============================================
// ANIMATION HOOKS
// ============================================

export function createMicroInteraction(
  config: MicroInteractionConfig
): {
  value: Animated.Value;
  style: any;
  trigger: () => void;
  reset: () => void;
} {
  const value = new Animated.Value(0);

  const getStyle = () => {
    const style: any = {};

    if (config.scale) {
      style.transform = style.transform || [];
      style.transform.push({
        scale: value.interpolate({
          inputRange: [0, 1],
          outputRange: [config.scale.from, config.scale.to],
        }),
      });
    }

    if (config.opacity) {
      style.opacity = value.interpolate({
        inputRange: [0, 1],
        outputRange: [config.opacity.from, config.opacity.to],
      });
    }

    if (config.translateY) {
      style.transform = style.transform || [];
      style.transform.push({
        translateY: value.interpolate({
          inputRange: [0, 1],
          outputRange: [config.translateY.from, config.translateY.to],
        }),
      });
    }

    if (config.rotate) {
      style.transform = style.transform || [];
      style.transform.push({
        rotate: value.interpolate({
          inputRange: [0, 1],
          outputRange: [config.rotate.from, config.rotate.to],
        }),
      });
    }

    return style;
  };

  const trigger = () => {
    // Trigger haptic feedback
    if (config.haptic) {
      switch (config.haptic) {
        case 'Light':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'Medium':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case 'Heavy':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          break;
        case 'selection':
          Haptics.selectionAsync();
          break;
        case 'notification':
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
      }
    }

    // Animate to end state
    if (config.springConfig) {
      Animated.spring(value, {
        toValue: 1,
        ...config.springConfig,
      }).start();
    } else if (config.timingConfig) {
      Animated.timing(value, {
        toValue: 1,
        ...config.timingConfig,
      }).start();
    }
  };

  const reset = () => {
    Animated.timing(value, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start();
  };

  return {
    value,
    style: getStyle(),
    trigger,
    reset,
  };
}

// ============================================
// SPECIAL ANIMATIONS
// ============================================

// Shake animation for errors
export function shakeAnimation(value: Animated.Value): Animated.CompositeAnimation {
  return Animated.sequence([
    Animated.timing(value, { toValue: 10, duration: 50, useNativeDriver: true }),
    Animated.timing(value, { toValue: -10, duration: 50, useNativeDriver: true }),
    Animated.timing(value, { toValue: 10, duration: 50, useNativeDriver: true }),
    Animated.timing(value, { toValue: -10, duration: 50, useNativeDriver: true }),
    Animated.timing(value, { toValue: 0, duration: 50, useNativeDriver: true }),
  ]);
}

// Confetti/particle burst (for celebrations)
export function celebrationAnimation(
  opacity: Animated.Value,
  scale: Animated.Value
): Animated.CompositeAnimation {
  return Animated.parallel([
    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 100, useNativeDriver: true }),
      Animated.delay(800),
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]),
    Animated.sequence([
      Animated.spring(scale, {
        toValue: 1.2,
        tension: 200,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        tension: 280,
        friction: 20,
        useNativeDriver: true,
      }),
    ]),
  ]);
}

// Glow/pulse animation for streaks
export function pulseAnimation(
  scale: Animated.Value,
  loop: boolean = true
): Animated.CompositeAnimation {
  const animation = Animated.sequence([
    Animated.timing(scale, {
      toValue: 1.08,
      duration: 1000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }),
    Animated.timing(scale, {
      toValue: 1,
      duration: 1000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }),
  ]);

  return loop ? Animated.loop(animation) : animation;
}

// Stagger animation for lists
export function staggerAnimation(
  items: Animated.Value[],
  staggerDelay: number = 50
): Animated.CompositeAnimation {
  return Animated.stagger(
    staggerDelay,
    items.map((item) =>
      Animated.spring(item, {
        toValue: 1,
        tension: 280,
        friction: 20,
        useNativeDriver: true,
      })
    )
  );
}

// ============================================
// GESTURE ANIMATIONS
// ============================================

// Pressable animation wrapper
export function createPressAnimation() {
  const scale = new Animated.Value(1);

  const onPressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.spring(scale, {
      toValue: 0.96,
      ...SPRING_CONFIGS.gentle,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      ...SPRING_CONFIGS.gentle,
    }).start();
  };

  return {
    scale,
    style: { transform: [{ scale }] },
    onPressIn,
    onPressOut,
  };
}

// Card press animation with lift effect
export function createCardPressAnimation() {
  const scale = new Animated.Value(1);
  const translateY = new Animated.Value(0);

  const onPressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 0.98,
        ...SPRING_CONFIGS.gentle,
      }),
      Animated.spring(translateY, {
        toValue: -2,
        ...SPRING_CONFIGS.gentle,
      }),
    ]).start();
  };

  const onPressOut = () => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        ...SPRING_CONFIGS.gentle,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        ...SPRING_CONFIGS.gentle,
      }),
    ]).start();
  };

  return {
    scale,
    translateY,
    style: {
      transform: [{ scale }, { translateY }],
    },
    onPressIn,
    onPressOut,
  };
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function interpolateColor(
  value: Animated.Value,
  colors: string[]
): Animated.AnimatedInterpolation<string | number> {
  return value.interpolate({
    inputRange: colors.map((_, i) => i / (colors.length - 1)),
    outputRange: colors,
  });
}
