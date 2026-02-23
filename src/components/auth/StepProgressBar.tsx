/**
 * StepProgressBar — Horizontal step indicator with animated fill
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing, StyleSheet } from 'react-native';
import { FONT_SIZES } from '../../constants/theme';

interface StepProgressBarProps {
  currentStep: number;
  totalSteps: number;
  stepLabels: string[];
}

const C = {
  rose: '#0D7C66',
  gray: '#CBD5E1',
  grayLight: '#DDE1E8',
  textSecondary: '#5A6170',
  textTertiary: '#8E95A2',
  white: '#FFFFFF',
};

export function StepProgressBar({ currentStep, totalSteps, stepLabels }: StepProgressBarProps) {
  const lineAnims = useRef(
    Array.from({ length: totalSteps - 1 }, () => new Animated.Value(0))
  ).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Animate connecting lines
    lineAnims.forEach((anim, i) => {
      Animated.timing(anim, {
        toValue: i < currentStep ? 1 : 0,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    });

    // Pulse current step
    pulseAnim.setValue(1);
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, [currentStep]);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {stepLabels.map((label, i) => {
          const isCompleted = i < currentStep;
          const isCurrent = i === currentStep;
          const isFuture = i > currentStep;

          return (
            <React.Fragment key={i}>
              {/* Node */}
              <View style={styles.nodeCol}>
                <Animated.View
                  style={[
                    styles.node,
                    isCompleted && styles.nodeCompleted,
                    isCurrent && styles.nodeCurrent,
                    isFuture && styles.nodeFuture,
                    isCurrent && { transform: [{ scale: pulseAnim }] },
                  ]}
                >
                  {isCompleted ? (
                    <Text style={styles.nodeCheckmark}>✓</Text>
                  ) : (
                    <Text style={[styles.nodeNumber, (isCurrent || isCompleted) && styles.nodeNumberActive]}>
                      {i + 1}
                    </Text>
                  )}
                </Animated.View>
                <Text style={[styles.label, (isCurrent || isCompleted) && styles.labelActive]}>
                  {label}
                </Text>
              </View>

              {/* Connecting line */}
              {i < totalSteps - 1 && (
                <View style={styles.lineContainer}>
                  <View style={styles.lineBg}>
                    <Animated.View
                      style={[
                        styles.lineFill,
                        {
                          width: lineAnims[i].interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0%', '100%'],
                          }),
                        },
                      ]}
                    />
                  </View>
                </View>
              )}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  nodeCol: {
    alignItems: 'center',
    width: 52,
  },
  node: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCompleted: {
    backgroundColor: C.rose,
  },
  nodeCurrent: {
    backgroundColor: 'transparent',
    borderWidth: 2.5,
    borderColor: C.rose,
  },
  nodeFuture: {
    backgroundColor: C.grayLight,
  },
  nodeCheckmark: {
    color: C.white,
    fontSize: 14,
    fontWeight: '700',
  },
  nodeNumber: {
    fontSize: 13,
    fontWeight: '700',
    color: C.textTertiary,
  },
  nodeNumberActive: {
    color: C.rose,
  },
  label: {
    fontSize: FONT_SIZES.caption2,
    color: C.textTertiary,
    marginTop: 4,
    textAlign: 'center',
  },
  labelActive: {
    color: C.textSecondary,
    fontWeight: '600',
  },
  lineContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: 4,
    height: 32,
  },
  lineBg: {
    height: 3,
    backgroundColor: C.grayLight,
    borderRadius: 1.5,
    overflow: 'hidden',
  },
  lineFill: {
    height: '100%',
    backgroundColor: C.rose,
    borderRadius: 1.5,
  },
});
