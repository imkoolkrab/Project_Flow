import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { COLORS } from '../constants/theme';

export interface ClockStyle {
  id: string;
  name: string;
  category: string;
  face: string;
  hourHand: string;
  minuteHand: string;
  secondHand: string;
  center: string;
  markers: string;
  accent: string;
  description?: string;
}

interface AnalogClockProps {
  time: number; // seconds remaining
  totalTime: number; // total seconds
  size?: number;
  clockStyle: ClockStyle;
  isRunning?: boolean;
}

export function AnalogClock({
  time,
  totalTime,
  size = 280,
  clockStyle,
  isRunning = false,
}: AnalogClockProps) {
  const secondAnim = useRef(new Animated.Value(0)).current;
  const prevTimeRef = useRef(time);

  // For COUNTDOWN: hands show REMAINING time and move COUNTER-CLOCKWISE
  const remainingSeconds = time % 60;
  const remainingMinutes = Math.floor(time / 60) % 60;
  const remainingHours = Math.floor(time / 3600) % 12;

  // Counter-clockwise: negate the rotation
  // Start from 12 o'clock (0 degrees) and move backwards
  const hourRotation = -(remainingHours * 30 + remainingMinutes * 0.5);
  const minuteRotation = -(remainingMinutes * 6 + remainingSeconds * 0.1);
  const secondDegrees = -remainingSeconds * 6;

  // Smooth counter-clockwise animation for seconds
  useEffect(() => {
    if (isRunning && time !== prevTimeRef.current) {
      // Animate from current position to next (counter-clockwise)
      const fromDegrees = -(prevTimeRef.current % 60) * 6;
      const toDegrees = -((prevTimeRef.current % 60) - 1) * 6;
      
      secondAnim.setValue(fromDegrees);
      Animated.timing(secondAnim, {
        toValue: toDegrees,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start();
      
      prevTimeRef.current = time;
    } else if (!isRunning) {
      secondAnim.setValue(secondDegrees);
      prevTimeRef.current = time;
    }
  }, [time, isRunning]);

  // Reset animation when timer resets
  useEffect(() => {
    if (time === totalTime) {
      secondAnim.setValue(0);
      prevTimeRef.current = time;
    }
  }, [time, totalTime]);

  const center = size / 2;
  const hourHandLength = size * 0.25;
  const minuteHandLength = size * 0.35;
  const secondHandLength = size * 0.4;

  const secondRotationStyle = isRunning 
    ? secondAnim.interpolate({
        inputRange: [-360, 360],
        outputRange: ['-360deg', '360deg'],
      })
    : `${secondDegrees}deg`;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Clock Face */}
      <View
        style={[
          styles.face,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: clockStyle.face,
          },
        ]}
      >
        {/* Hour Markers */}
        {[...Array(12)].map((_, i) => {
          const angle = (i * 30 - 90) * (Math.PI / 180);
          const isMainMarker = i % 3 === 0;
          const markerLength = isMainMarker ? size * 0.08 : size * 0.04;
          const markerWidth = isMainMarker ? 3 : 1.5;
          const radius = size * 0.42;

          return (
            <View
              key={i}
              style={[
                styles.marker,
                {
                  width: markerWidth,
                  height: markerLength,
                  backgroundColor: clockStyle.markers,
                  left: center + Math.cos(angle) * radius - markerWidth / 2,
                  top: center + Math.sin(angle) * radius - markerLength / 2,
                  transform: [{ rotate: `${i * 30}deg` }],
                  borderRadius: markerWidth / 2,
                },
              ]}
            />
          );
        })}

        {/* Countdown indicator - shows remaining time position */}
        <View style={[styles.countdownLabel, { top: size * 0.65 }]}>
          <Text style={[styles.countdownText, { color: clockStyle.markers }]}>
            ◀ COUNTDOWN
          </Text>
        </View>

        {/* Hour Hand */}
        <View
          style={[
            styles.handContainer,
            {
              width: size,
              height: size,
              transform: [{ rotate: `${hourRotation}deg` }],
            },
          ]}
        >
          <View
            style={[
              styles.hand,
              styles.hourHand,
              {
                width: 7,
                height: hourHandLength,
                backgroundColor: clockStyle.hourHand,
                bottom: center,
                left: center - 3.5,
                borderRadius: 3.5,
              },
            ]}
          />
        </View>

        {/* Minute Hand */}
        <View
          style={[
            styles.handContainer,
            {
              width: size,
              height: size,
              transform: [{ rotate: `${minuteRotation}deg` }],
            },
          ]}
        >
          <View
            style={[
              styles.hand,
              styles.minuteHand,
              {
                width: 5,
                height: minuteHandLength,
                backgroundColor: clockStyle.minuteHand,
                bottom: center,
                left: center - 2.5,
                borderRadius: 2.5,
              },
            ]}
          />
        </View>

        {/* Second Hand - Animated Counter-Clockwise */}
        <Animated.View
          style={[
            styles.handContainer,
            {
              width: size,
              height: size,
              transform: [{ rotate: typeof secondRotationStyle === 'string' ? secondRotationStyle : secondRotationStyle }],
            },
          ]}
        >
          {/* Tail */}
          <View
            style={[
              styles.hand,
              {
                width: 2,
                height: size * 0.08,
                backgroundColor: clockStyle.secondHand,
                top: center,
                left: center - 1,
                borderRadius: 1,
              },
            ]}
          />
          {/* Main hand */}
          <View
            style={[
              styles.hand,
              styles.secondHand,
              {
                width: 2,
                height: secondHandLength,
                backgroundColor: clockStyle.secondHand,
                bottom: center,
                left: center - 1,
                borderRadius: 1,
              },
            ]}
          />
        </Animated.View>

        {/* Center Cap */}
        <View
          style={[
            styles.centerCap,
            {
              width: 16,
              height: 16,
              borderRadius: 8,
              backgroundColor: clockStyle.center,
              left: center - 8,
              top: center - 8,
            },
          ]}
        />
        <View
          style={[
            styles.centerDot,
            {
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: clockStyle.secondHand,
              left: center - 3,
              top: center - 3,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  face: {
    position: 'relative',
    // Premium iOS-style shadow - no border for clean look
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 12,
  },
  marker: {
    position: 'absolute',
  },
  countdownLabel: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  countdownText: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1,
    opacity: 0.4,
  },
  handContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  hand: {
    position: 'absolute',
  },
  hourHand: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  minuteHand: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 4,
  },
  secondHand: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 3,
  },
  centerCap: {
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 6,
  },
  centerDot: {
    position: 'absolute',
  },
});