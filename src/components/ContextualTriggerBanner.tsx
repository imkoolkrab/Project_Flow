/**
 * ContextualTriggerBanner — Slides from top with contextual nudge.
 *
 * Auto-dismisses after 8 seconds. Action button starts session flow.
 * Reuses CoachingToast sliding pattern.
 */
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';
import {
  ContextualTrigger,
  ContextualTriggerService,
} from '../services/contextualTriggerService';

interface ContextualTriggerBannerProps {
  trigger: ContextualTrigger;
  onAction: () => void;
  onDismiss: () => void;
}

export function ContextualTriggerBanner({ trigger, onAction, onDismiss }: ContextualTriggerBannerProps) {
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Slide in
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 60,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto-dismiss after 8s
    const timer = setTimeout(() => {
      handleDismiss();
    }, 8000);

    return () => clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      ContextualTriggerService.recordResponse(trigger.id, trigger.type, 'dismissed').catch(() => {});
      onDismiss();
    });
  };

  const handleAction = () => {
    ContextualTriggerService.recordResponse(trigger.id, trigger.type, 'accepted').catch(() => {});
    onAction();
  };

  const bgColor = trigger.type === 'streak_anxiety' ? '#FF3B3015' :
                   trigger.type === 'energy_peak' ? `${BRAND.blue}15` :
                   trigger.type === 'social_proof' ? '#AF52DE15' :
                   `${BRAND.blue}10`;

  const accentColor = trigger.type === 'streak_anxiety' ? '#FF3B30' :
                      trigger.type === 'energy_peak' ? BRAND.blue :
                      trigger.type === 'social_proof' ? '#AF52DE' :
                      BRAND.blue;

  return (
    <Animated.View
      style={[
        s.container,
        {
          backgroundColor: bgColor,
          borderColor: `${accentColor}30`,
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <View style={s.content}>
        <Text style={s.emoji}>{trigger.emoji}</Text>
        <View style={s.textWrap}>
          <Text style={s.title}>{trigger.title}</Text>
          <Text style={s.message} numberOfLines={2}>{trigger.message}</Text>
        </View>
        <TouchableOpacity onPress={handleDismiss} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={s.close}>✕</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[s.actionBtn, { backgroundColor: accentColor }]}
        onPress={handleAction}
        activeOpacity={0.8}
      >
        <Text style={s.actionText}>{trigger.actionLabel}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  container: {
    borderRadius: RADIUS.card,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
      android: { elevation: 3 },
    }),
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  emoji: {
    fontSize: 24,
    marginRight: SPACING.sm,
    marginTop: 2,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  message: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  close: {
    fontSize: 16,
    color: COLORS.textTertiary,
    padding: 4,
  },
  actionBtn: {
    paddingVertical: 10,
    borderRadius: RADIUS.button,
    alignItems: 'center',
  },
  actionText: {
    color: '#FFF',
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '700',
  },
});
