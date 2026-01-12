import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { BRAND } from '../constants/theme';

/**
 * Animated Hourglass Timer
 *
 * A beautiful, iOS-quality hourglass with flowing sand animation
 * The sand level corresponds to remaining time
 */

interface HourglassProps {
  time: number; // seconds remaining
  totalTime: number; // total seconds
  size?: number;
  isRunning?: boolean;
}

export function Hourglass({
  time,
  totalTime,
  size = 200,
  isRunning = false,
}: HourglassProps) {
  // Animation values
  const sandFlowAnim = useRef(new Animated.Value(0)).current;
  const particleAnims = useRef(
    Array.from({ length: 8 }, () => new Animated.Value(0))
  ).current;

  // Calculate progress (0 = full, 1 = empty)
  const progress = useMemo(() => {
    if (totalTime === 0) return 0;
    return 1 - time / totalTime;
  }, [time, totalTime]);

  // Top sand level (decreases as time passes)
  const topSandHeight = (1 - progress) * 100;
  // Bottom sand level (increases as time passes)
  const bottomSandHeight = progress * 100;

  // Continuous sand flow animation
  useEffect(() => {
    if (isRunning && time > 0) {
      // Reset all particle animations
      particleAnims.forEach((anim, i) => {
        anim.setValue(0);
        Animated.loop(
          Animated.timing(anim, {
            toValue: 1,
            duration: 800 + i * 100,
            delay: i * 100,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ).start();
      });

      // Sand flow wobble
      Animated.loop(
        Animated.sequence([
          Animated.timing(sandFlowAnim, {
            toValue: 1,
            duration: 500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(sandFlowAnim, {
            toValue: 0,
            duration: 500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      // Stop animations
      sandFlowAnim.stopAnimation();
      particleAnims.forEach(anim => anim.stopAnimation());
    }

    return () => {
      sandFlowAnim.stopAnimation();
      particleAnims.forEach(anim => anim.stopAnimation());
    };
  }, [isRunning, time > 0]);

  // Dimensions
  const glassWidth = size * 0.5;
  const glassHeight = size * 0.85;
  const neckWidth = size * 0.06;
  const frameWidth = size * 0.6;
  const sandColor = BRAND.pink;
  const sandColorLight = '#FFB3D9';
  const glassColor = 'rgba(255, 255, 255, 0.15)';
  const frameColor = '#E5C687'; // Champagne gold

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Outer Frame - Top */}
      <View
        style={[
          styles.frameTop,
          {
            width: frameWidth,
            height: size * 0.04,
            backgroundColor: frameColor,
            top: size * 0.05,
            borderRadius: size * 0.02,
          },
        ]}
      />

      {/* Outer Frame - Bottom */}
      <View
        style={[
          styles.frameBottom,
          {
            width: frameWidth,
            height: size * 0.04,
            backgroundColor: frameColor,
            bottom: size * 0.05,
            borderRadius: size * 0.02,
          },
        ]}
      />

      {/* Frame Pillars */}
      <View
        style={[
          styles.pillar,
          {
            width: size * 0.025,
            height: glassHeight,
            backgroundColor: frameColor,
            left: size * 0.18,
            borderRadius: size * 0.012,
          },
        ]}
      />
      <View
        style={[
          styles.pillar,
          {
            width: size * 0.025,
            height: glassHeight,
            backgroundColor: frameColor,
            right: size * 0.18,
            borderRadius: size * 0.012,
          },
        ]}
      />

      {/* Glass Container */}
      <View style={[styles.glassContainer, { width: glassWidth, height: glassHeight }]}>
        {/* Top Bulb */}
        <View
          style={[
            styles.topBulb,
            {
              width: glassWidth,
              height: glassHeight * 0.42,
              borderTopLeftRadius: glassWidth * 0.4,
              borderTopRightRadius: glassWidth * 0.4,
              backgroundColor: glassColor,
              borderWidth: 2,
              borderColor: 'rgba(255, 255, 255, 0.3)',
            },
          ]}
        >
          {/* Top Sand */}
          <View
            style={[
              styles.sandContainer,
              {
                bottom: 0,
                height: `${topSandHeight}%`,
                backgroundColor: sandColor,
                borderBottomLeftRadius: glassWidth * 0.15,
                borderBottomRightRadius: glassWidth * 0.15,
              },
            ]}
          >
            {/* Sand surface wave effect */}
            <Animated.View
              style={[
                styles.sandWave,
                {
                  backgroundColor: sandColorLight,
                  height: 4,
                  transform: [
                    {
                      scaleX: sandFlowAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.9, 1.1],
                      }),
                    },
                  ],
                },
              ]}
            />
          </View>
        </View>

        {/* Neck */}
        <View
          style={[
            styles.neck,
            {
              width: neckWidth,
              height: glassHeight * 0.16,
              backgroundColor: glassColor,
              borderLeftWidth: 1,
              borderRightWidth: 1,
              borderColor: 'rgba(255, 255, 255, 0.3)',
            },
          ]}
        >
          {/* Falling Sand Stream */}
          {isRunning && time > 0 && (
            <View style={styles.sandStreamContainer}>
              {particleAnims.map((anim, i) => (
                <Animated.View
                  key={i}
                  style={[
                    styles.sandParticle,
                    {
                      backgroundColor: sandColor,
                      width: 2 + (i % 3),
                      height: 4 + (i % 4) * 2,
                      left: neckWidth * 0.3 + (i % 3) * 2,
                      opacity: anim.interpolate({
                        inputRange: [0, 0.5, 1],
                        outputRange: [0.8, 1, 0.3],
                      }),
                      transform: [
                        {
                          translateY: anim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, glassHeight * 0.16],
                          }),
                        },
                      ],
                    },
                  ]}
                />
              ))}
            </View>
          )}
        </View>

        {/* Bottom Bulb */}
        <View
          style={[
            styles.bottomBulb,
            {
              width: glassWidth,
              height: glassHeight * 0.42,
              borderBottomLeftRadius: glassWidth * 0.4,
              borderBottomRightRadius: glassWidth * 0.4,
              backgroundColor: glassColor,
              borderWidth: 2,
              borderColor: 'rgba(255, 255, 255, 0.3)',
            },
          ]}
        >
          {/* Bottom Sand */}
          <View
            style={[
              styles.sandContainer,
              styles.bottomSand,
              {
                height: `${bottomSandHeight}%`,
                backgroundColor: sandColor,
                borderTopLeftRadius:
                  bottomSandHeight > 80 ? glassWidth * 0.1 : glassWidth * 0.3,
                borderTopRightRadius:
                  bottomSandHeight > 80 ? glassWidth * 0.1 : glassWidth * 0.3,
                borderBottomLeftRadius: glassWidth * 0.35,
                borderBottomRightRadius: glassWidth * 0.35,
              },
            ]}
          >
            {/* Sand pile peak */}
            {bottomSandHeight < 80 && bottomSandHeight > 5 && (
              <View
                style={[
                  styles.sandPeak,
                  {
                    borderLeftWidth: glassWidth * 0.15,
                    borderRightWidth: glassWidth * 0.15,
                    borderBottomWidth: glassWidth * 0.12,
                    borderBottomColor: sandColor,
                  },
                ]}
              />
            )}
          </View>
        </View>
      </View>

      {/* Glass Shine Effect */}
      <View
        style={[
          styles.glassShine,
          {
            width: size * 0.03,
            height: glassHeight * 0.3,
            left: size * 0.3,
            top: size * 0.15,
            backgroundColor: 'rgba(255, 255, 255, 0.4)',
            borderRadius: size * 0.015,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  frameTop: {
    position: 'absolute',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  frameBottom: {
    position: 'absolute',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  pillar: {
    position: 'absolute',
    zIndex: 5,
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  glassContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  topBulb: {
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  bottomBulb: {
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  neck: {
    overflow: 'hidden',
    position: 'relative',
  },
  sandContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  bottomSand: {
    bottom: 0,
  },
  sandWave: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    borderRadius: 2,
  },
  sandPeak: {
    position: 'absolute',
    top: -1,
    alignSelf: 'center',
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopWidth: 0,
  },
  sandStreamContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  sandParticle: {
    position: 'absolute',
    top: 0,
    borderRadius: 1,
  },
  glassShine: {
    position: 'absolute',
    zIndex: 20,
  },
});

export default Hourglass;
