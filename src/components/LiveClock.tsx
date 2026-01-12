import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { ClockStyle } from './AnalogClock';
import { Hourglass } from './Hourglass';
import { isHourglass, isDigitalClock } from '../constants/clockStyles';

interface LiveClockProps {
  size?: number;
  clockStyle: ClockStyle;
  showShadow?: boolean;
}

// Elegant Digital Clock Component
function DigitalClock({
  size,
  clockStyle,
  showShadow,
}: {
  size: number;
  clockStyle: ClockStyle;
  showShadow: boolean;
}) {
  const [time, setTime] = useState(new Date());
  const colonOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Blinking colon animation
  useEffect(() => {
    const blink = Animated.sequence([
      Animated.timing(colonOpacity, {
        toValue: 0.3,
        duration: 500,
        easing: Easing.ease,
        useNativeDriver: true,
      }),
      Animated.timing(colonOpacity, {
        toValue: 1,
        duration: 500,
        easing: Easing.ease,
        useNativeDriver: true,
      }),
    ]);

    const loop = Animated.loop(blink);
    loop.start();

    return () => loop.stop();
  }, []);

  const hours = time.getHours();
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();

  const formatNumber = (n: number) => n.toString().padStart(2, '0');
  const displayHours = hours % 12 || 12;
  const isPM = hours >= 12;

  // Calculate font size based on clock size
  const fontSize = size * 0.28;
  const secondsFontSize = size * 0.14;
  const ampmFontSize = size * 0.08;

  // Check if this is a glowing style
  const hasGlow = clockStyle.id === 'digital-neon' || clockStyle.id === 'digital-dark';

  return (
    <View
      style={[
        styles.digitalContainer,
        showShadow && styles.faceShadow,
        {
          width: size,
          height: size,
          borderRadius: size * 0.15,
          backgroundColor: clockStyle.face,
        },
      ]}
    >
      <View style={styles.digitalTimeRow}>
        <Text
          style={[
            styles.digitalTime,
            {
              fontSize,
              color: clockStyle.hourHand,
              textShadowColor: hasGlow ? clockStyle.hourHand : 'transparent',
              textShadowOffset: { width: 0, height: 0 },
              textShadowRadius: hasGlow ? 10 : 0,
            },
          ]}
        >
          {formatNumber(displayHours)}
        </Text>
        <Animated.Text
          style={[
            styles.digitalColon,
            {
              fontSize,
              color: clockStyle.hourHand,
              opacity: colonOpacity,
              textShadowColor: hasGlow ? clockStyle.hourHand : 'transparent',
              textShadowOffset: { width: 0, height: 0 },
              textShadowRadius: hasGlow ? 10 : 0,
            },
          ]}
        >
          :
        </Animated.Text>
        <Text
          style={[
            styles.digitalTime,
            {
              fontSize,
              color: clockStyle.hourHand,
              textShadowColor: hasGlow ? clockStyle.hourHand : 'transparent',
              textShadowOffset: { width: 0, height: 0 },
              textShadowRadius: hasGlow ? 10 : 0,
            },
          ]}
        >
          {formatNumber(minutes)}
        </Text>
      </View>
      <View style={styles.digitalSecondaryRow}>
        <Text
          style={[
            styles.digitalSeconds,
            {
              fontSize: secondsFontSize,
              color: clockStyle.secondHand,
              textShadowColor: hasGlow ? clockStyle.secondHand : 'transparent',
              textShadowOffset: { width: 0, height: 0 },
              textShadowRadius: hasGlow ? 8 : 0,
            },
          ]}
        >
          {formatNumber(seconds)}
        </Text>
        <Text
          style={[
            styles.digitalAmPm,
            {
              fontSize: ampmFontSize,
              color: clockStyle.markers === '#E0E0E0' ? clockStyle.center : clockStyle.markers,
            },
          ]}
        >
          {isPM ? 'PM' : 'AM'}
        </Text>
      </View>
    </View>
  );
}

export function LiveClock({
  size = 200,
  clockStyle,
  showShadow = true,
}: LiveClockProps) {
  // If hourglass is selected, show a preview (60s animation preview)
  if (isHourglass(clockStyle.id)) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <Hourglass
          time={45} // Show at 75% for preview
          totalTime={60}
          size={size * 0.9}
          isRunning={true}
        />
      </View>
    );
  }

  // If digital clock is selected, show digital display
  if (isDigitalClock(clockStyle.id)) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <DigitalClock size={size} clockStyle={clockStyle} showShadow={showShadow} />
      </View>
    );
  }

  const [time, setTime] = useState(new Date());
  const secondAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());
    }, 100);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const seconds = time.getSeconds() + time.getMilliseconds() / 1000;
    const targetRotation = seconds * 6;

    Animated.timing(secondAnim, {
      toValue: targetRotation,
      duration: 100,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();
  }, [time]);

  const hours = time.getHours() % 12;
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();

  const hourRotation = hours * 30 + minutes * 0.5;
  const minuteRotation = minutes * 6 + seconds * 0.1;

  const center = size / 2;
  const hourHandLength = size * 0.22;
  const minuteHandLength = size * 0.32;
  const secondHandLength = size * 0.38;

  const secondRotationInterpolate = secondAnim.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View
        style={[
          styles.face,
          showShadow && styles.faceShadow,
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
          const markerLength = isMainMarker ? size * 0.06 : size * 0.03;
          const markerWidth = isMainMarker ? 2.5 : 1.5;
          const radius = size * 0.43;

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
              {
                width: 5,
                height: hourHandLength,
                backgroundColor: clockStyle.hourHand,
                bottom: center,
                left: center - 2.5,
                borderRadius: 2.5,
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
              {
                width: 3.5,
                height: minuteHandLength,
                backgroundColor: clockStyle.minuteHand,
                bottom: center,
                left: center - 1.75,
                borderRadius: 1.75,
              },
            ]}
          />
        </View>

        {/* Second Hand */}
        <Animated.View
          style={[
            styles.handContainer,
            {
              width: size,
              height: size,
              transform: [{ rotate: secondRotationInterpolate }],
            },
          ]}
        >
          {/* Tail */}
          <View
            style={[
              styles.hand,
              {
                width: 1.5,
                height: size * 0.06,
                backgroundColor: clockStyle.secondHand,
                top: center,
                left: center - 0.75,
                borderRadius: 0.75,
              },
            ]}
          />
          {/* Main */}
          <View
            style={[
              styles.hand,
              {
                width: 1.5,
                height: secondHandLength,
                backgroundColor: clockStyle.secondHand,
                bottom: center,
                left: center - 0.75,
                borderRadius: 0.75,
              },
            ]}
          />
        </Animated.View>

        {/* Center Cap */}
        <View
          style={[
            styles.centerOuter,
            {
              width: 10,
              height: 10,
              borderRadius: 5,
              backgroundColor: clockStyle.center,
              left: center - 5,
              top: center - 5,
            },
          ]}
        />
        <View
          style={[
            styles.centerInner,
            {
              width: 4,
              height: 4,
              borderRadius: 2,
              backgroundColor: clockStyle.secondHand,
              left: center - 2,
              top: center - 2,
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
  },
  faceShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 12,
  },
  marker: {
    position: 'absolute',
  },
  handContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  hand: {
    position: 'absolute',
  },
  centerOuter: {
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  centerInner: {
    position: 'absolute',
  },

  // Digital Clock Styles
  digitalContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  digitalTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitalTime: {
    fontWeight: '200',
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
  },
  digitalColon: {
    fontWeight: '200',
    marginHorizontal: 2,
  },
  digitalSecondaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    gap: 12,
  },
  digitalSeconds: {
    fontWeight: '300',
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  digitalAmPm: {
    fontWeight: '500',
    letterSpacing: 1,
  },
});
