/**
 * Icon Component - iOS SF Symbols Style
 *
 * Provides consistent, properly-sized icons throughout the app
 * Uses Ionicons which closely match SF Symbols aesthetics
 */

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, ICON_SIZE } from '../constants/theme';

// SF Symbols-like icon mapping
export const ICONS = {
  // Navigation
  home: 'home',
  homeFilled: 'home-sharp',
  homeOutline: 'home-outline',
  settings: 'settings-outline',
  settingsFilled: 'settings-sharp',
  stats: 'stats-chart',
  statsFilled: 'stats-chart',
  statsOutline: 'stats-chart-outline',

  // Focus & Timer
  timer: 'timer-outline',
  timerFilled: 'timer',
  play: 'play',
  playFilled: 'play-sharp',
  playCircle: 'play-circle',
  playCircleFilled: 'play-circle-sharp',
  pause: 'pause',
  pauseFilled: 'pause-sharp',
  stop: 'stop',
  stopFilled: 'stop-sharp',
  clock: 'time-outline',
  clockFilled: 'time',
  hourglass: 'hourglass-outline',
  hourglassFilled: 'hourglass',

  // Wellness
  heart: 'heart-outline',
  heartFilled: 'heart',
  leaf: 'leaf-outline',
  leafFilled: 'leaf',
  fitness: 'fitness-outline',
  fitnessFilled: 'fitness',
  body: 'body-outline',
  bodyFilled: 'body',
  meditate: 'flower-outline',
  meditateFilled: 'flower',
  moon: 'moon-outline',
  moonFilled: 'moon',
  sunny: 'sunny-outline',
  sunnyFilled: 'sunny',
  water: 'water-outline',
  waterFilled: 'water',

  // Actions
  add: 'add',
  addCircle: 'add-circle-outline',
  addCircleFilled: 'add-circle',
  close: 'close',
  closeCircle: 'close-circle-outline',
  closeCircleFilled: 'close-circle',
  checkmark: 'checkmark',
  checkmarkCircle: 'checkmark-circle-outline',
  checkmarkCircleFilled: 'checkmark-circle',
  chevronRight: 'chevron-forward',
  chevronLeft: 'chevron-back',
  chevronDown: 'chevron-down',
  chevronUp: 'chevron-up',
  arrowRight: 'arrow-forward',
  arrowLeft: 'arrow-back',

  // Status
  flame: 'flame-outline',
  flameFilled: 'flame',
  trophy: 'trophy-outline',
  trophyFilled: 'trophy',
  star: 'star-outline',
  starFilled: 'star',
  medal: 'medal-outline',
  medalFilled: 'medal',
  ribbon: 'ribbon-outline',
  ribbonFilled: 'ribbon',
  sparkles: 'sparkles-outline',
  sparklesFilled: 'sparkles',

  // Audio
  volumeHigh: 'volume-high-outline',
  volumeHighFilled: 'volume-high',
  volumeLow: 'volume-low-outline',
  volumeLowFilled: 'volume-low',
  volumeMute: 'volume-mute-outline',
  volumeMuteFilled: 'volume-mute',
  musicalNotes: 'musical-notes-outline',
  musicalNotesFilled: 'musical-notes',

  // Alerts
  alert: 'alert-circle-outline',
  alertFilled: 'alert-circle',
  warning: 'warning-outline',
  warningFilled: 'warning',
  info: 'information-circle-outline',
  infoFilled: 'information-circle',

  // Misc
  calendar: 'calendar-outline',
  calendarFilled: 'calendar',
  person: 'person-outline',
  personFilled: 'person',
  people: 'people-outline',
  peopleFilled: 'people',
  notifications: 'notifications-outline',
  notificationsFilled: 'notifications',
  share: 'share-outline',
  shareFilled: 'share',
  sync: 'sync-outline',
  syncFilled: 'sync',
  refresh: 'refresh-outline',
  refreshFilled: 'refresh',
  trash: 'trash-outline',
  trashFilled: 'trash',
  analytics: 'analytics-outline',
  analyticsFilled: 'analytics',
  pulse: 'pulse-outline',
  pulseFilled: 'pulse',
  trending: 'trending-up-outline',
  trendingUp: 'trending-up',
  trendingDown: 'trending-down',

  // Nature/Ambient
  cloudOutline: 'cloud-outline',
  cloud: 'cloud',
  rainy: 'rainy-outline',
  rainyFilled: 'rainy',
  thunderstorm: 'thunderstorm-outline',
  thunderstormFilled: 'thunderstorm',
  snow: 'snow-outline',
  snowFilled: 'snow',

  // Premium
  diamond: 'diamond-outline',
  diamondFilled: 'diamond',
  rocket: 'rocket-outline',
  rocketFilled: 'rocket',
  flash: 'flash-outline',
  flashFilled: 'flash',
  gift: 'gift-outline',
  giftFilled: 'gift',

  // Social
  chatbubble: 'chatbubble-outline',
  chatbubbleFilled: 'chatbubble',
  hand: 'hand-left-outline',
  handFilled: 'hand-left',
  thumbsUp: 'thumbs-up-outline',
  thumbsUpFilled: 'thumbs-up',
} as const;

export type IconName = keyof typeof ICONS;

interface IconProps {
  name: IconName;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'hero' | number;
  color?: string;
  style?: ViewStyle;
  filled?: boolean;
}

export function Icon({
  name,
  size = 'md',
  color = COLORS.textPrimary,
  style,
}: IconProps) {
  const iconSize = typeof size === 'number' ? size : ICON_SIZE[size];
  const iconName = ICONS[name] as keyof typeof Ionicons.glyphMap;

  return (
    <View style={[styles.container, style]}>
      <Ionicons
        name={iconName}
        size={iconSize}
        color={color}
      />
    </View>
  );
}

// Convenience component for circular icon backgrounds
interface IconCircleProps extends IconProps {
  backgroundColor?: string;
  padding?: number;
}

export function IconCircle({
  name,
  size = 'md',
  color = COLORS.tint,
  backgroundColor = COLORS.tintLight,
  padding = 10,
  style,
}: IconCircleProps) {
  const iconSize = typeof size === 'number' ? size : ICON_SIZE[size];
  const containerSize = iconSize + padding * 2;

  return (
    <View
      style={[
        styles.circle,
        {
          width: containerSize,
          height: containerSize,
          borderRadius: containerSize / 2,
          backgroundColor,
        },
        style,
      ]}
    >
      <Icon name={name} size={size} color={color} />
    </View>
  );
}

// Badge with icon
interface IconBadgeProps extends IconProps {
  label?: string;
  badgeColor?: string;
}

export function IconBadge({
  name,
  size = 'lg',
  color = '#FFFFFF',
  badgeColor = COLORS.tint,
  style,
}: IconBadgeProps) {
  const iconSize = typeof size === 'number' ? size : ICON_SIZE[size];
  const containerSize = iconSize + 16;

  return (
    <View
      style={[
        styles.badge,
        {
          width: containerSize,
          height: containerSize,
          borderRadius: containerSize * 0.3,
          backgroundColor: badgeColor,
        },
        style,
      ]}
    >
      <Icon name={name} size={size} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Icon;
