import React, { useRef } from 'react';
import { TouchableWithoutFeedback, Animated, StyleSheet, ViewStyle } from 'react-native';
import { haptics } from '../services/sound';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

interface PressableCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  disabled?: boolean;
}

export function PressableCard({ children, onPress, style, disabled = false }: PressableCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (!onPress) return;
    Animated.spring(scaleAnim, { toValue: 0.98, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 3, tension: 100, useNativeDriver: true }).start();
  };

  const handlePress = () => {
    if (disabled || !onPress) return;
    haptics.selection();
    onPress();
  };

  if (!onPress) {
    return <Animated.View style={[styles.card, style]}>{children}</Animated.View>;
  }

  return (
    <TouchableWithoutFeedback onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={handlePress} disabled={disabled}>
      <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }, disabled && styles.disabled, style]}>
        {children}
      </Animated.View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.card, borderRadius: RADIUS.xl, padding: SPACING.md },
  disabled: { opacity: 0.5 },
});