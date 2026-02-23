/**
 * ValidatedInput — Reusable text input with inline validation states
 * Shows real-time valid/invalid indicators with animated feedback
 */

import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Animated,
  StyleSheet,
  TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SPACING, RADIUS, FONT_SIZES } from '../../constants/theme';

export type ValidationState = 'idle' | 'valid' | 'invalid';

interface ValidatedInputProps extends Pick<TextInputProps, 'autoCapitalize' | 'keyboardType' | 'returnKeyType' | 'onSubmitEditing' | 'autoComplete'> {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  icon: string;
  validationState: ValidationState;
  errorMessage?: string;
  successMessage?: string;
  secureTextEntry?: boolean;
  showSecureToggle?: boolean;
  onToggleSecure?: () => void;
  inputRef?: React.RefObject<TextInput>;
}

const C = {
  inputBg: '#F0F2F5',
  inputBorder: '#DDE1E8',
  valid: '#34C759',
  invalid: '#E04545',
  rose: '#0D7C66',
  textPrimary: '#1A1D26',
  textSecondary: '#5A6170',
  textTertiary: '#8E95A2',
};

export function ValidatedInput({
  label,
  value,
  onChangeText,
  placeholder,
  icon,
  validationState,
  errorMessage,
  successMessage,
  secureTextEntry,
  showSecureToggle,
  onToggleSecure,
  inputRef,
  ...textInputProps
}: ValidatedInputProps) {
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const statusScale = useRef(new Animated.Value(0)).current;
  const messageOpacity = useRef(new Animated.Value(0)).current;
  const messageTranslateY = useRef(new Animated.Value(-8)).current;
  const prevValidationState = useRef<ValidationState>('idle');

  useEffect(() => {
    // Animate status icon
    if (validationState === 'valid' || validationState === 'invalid') {
      Animated.spring(statusScale, {
        toValue: 1,
        tension: 300,
        friction: 20,
        useNativeDriver: true,
      }).start();
    } else {
      statusScale.setValue(0);
    }

    // Shake on transition to invalid
    if (validationState === 'invalid' && prevValidationState.current !== 'invalid') {
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    }

    // Animate message
    const hasMessage = (validationState === 'invalid' && errorMessage) ||
                       (validationState === 'valid' && successMessage);
    if (hasMessage) {
      Animated.parallel([
        Animated.timing(messageOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(messageTranslateY, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
    } else {
      messageOpacity.setValue(0);
      messageTranslateY.setValue(-8);
    }

    prevValidationState.current = validationState;
  }, [validationState, errorMessage, successMessage]);

  const borderColor = validationState === 'valid' ? C.valid
    : validationState === 'invalid' ? C.invalid
    : C.inputBorder;

  const statusIcon = validationState === 'valid' ? 'checkmark-circle' : 'alert-circle';
  const statusColor = validationState === 'valid' ? C.valid : C.invalid;
  const showStatus = validationState === 'valid' || validationState === 'invalid';

  const message = validationState === 'invalid' ? errorMessage
    : validationState === 'valid' ? successMessage
    : undefined;
  const messageColor = validationState === 'valid' ? C.valid : C.invalid;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <Animated.View style={[styles.inputRow, { borderColor, transform: [{ translateX: shakeAnim }] }]}>
        <Ionicons name={icon as any} size={20} color={C.textTertiary} style={styles.leftIcon} />
        <TextInput
          ref={inputRef as any}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={C.textTertiary}
          secureTextEntry={secureTextEntry}
          {...textInputProps}
        />
        {showSecureToggle && (
          <TouchableOpacity onPress={onToggleSecure} style={styles.toggleBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name={secureTextEntry ? 'eye-off-outline' : 'eye-outline'} size={20} color={C.textTertiary} />
          </TouchableOpacity>
        )}
        {showStatus && (
          <Animated.View style={{ transform: [{ scale: statusScale }] }}>
            <Ionicons name={statusIcon as any} size={20} color={statusColor} style={styles.statusIcon} />
          </Animated.View>
        )}
      </Animated.View>
      {message ? (
        <Animated.Text
          style={[
            styles.message,
            { color: messageColor, opacity: messageOpacity, transform: [{ translateY: messageTranslateY }] },
          ]}
        >
          {message}
        </Animated.Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: C.textSecondary,
    marginBottom: 6,
    marginLeft: 2,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.inputBg,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    paddingHorizontal: SPACING.md,
    minHeight: 48,
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZES.body,
    color: C.textPrimary,
    paddingVertical: 12,
  },
  toggleBtn: {
    padding: 4,
    marginLeft: 4,
  },
  statusIcon: {
    marginLeft: 4,
  },
  message: {
    fontSize: FONT_SIZES.caption1,
    marginTop: 4,
    marginLeft: 2,
  },
});
