import React, { useRef } from 'react';
import { TouchableWithoutFeedback, Animated, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { haptics } from '../services/sound';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

interface AnimatedButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  icon?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function AnimatedButton({ title, onPress, variant = 'primary', size = 'md', disabled = false, icon, style, textStyle }: AnimatedButtonProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 3, tension: 100, useNativeDriver: true }).start();
  };

  const handlePress = () => {
    if (disabled) return;
    haptics.light();
    onPress();
  };

  return (
    <TouchableWithoutFeedback onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={handlePress} disabled={disabled}>
      <Animated.View style={[styles.base, styles[variant], styles[`size_${size}`], disabled && styles.disabled, { transform: [{ scale: scaleAnim }] }, style]}>
        {icon && <Text style={styles.icon}>{icon}</Text>}
        <Text style={[styles.text, styles[`text_${variant}`], styles[`text_${size}`], textStyle]}>{title}</Text>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.lg, gap: SPACING.sm },
  primary: { backgroundColor: COLORS.tint, shadowColor: COLORS.tint, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  secondary: { backgroundColor: COLORS.subtle, borderWidth: 1, borderColor: COLORS.divider },
  ghost: { backgroundColor: 'transparent' },
  size_sm: { paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md },
  size_md: { paddingVertical: SPACING.md, paddingHorizontal: SPACING.lg },
  size_lg: { paddingVertical: SPACING.lg, paddingHorizontal: SPACING.xl },
  disabled: { opacity: 0.5 },
  icon: { fontSize: 18 },
  text: { fontWeight: '600' },
  text_primary: { color: '#ffffff' },
  text_secondary: { color: COLORS.textPrimary },
  text_ghost: { color: COLORS.tint },
  text_sm: { fontSize: 14 },
  text_md: { fontSize: 16 },
  text_lg: { fontSize: 18 },
});