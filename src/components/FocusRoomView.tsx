/**
 * FocusRoomView — In-session ambient presence strip.
 * Shows small avatars at top of FocusScreen during a room session.
 * Subtle pulse animation when someone starts/completes a session.
 * Minimal — doesn't distract from focus.
 */
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES } from '../constants/theme';
import { RoomParticipant } from '../services/focusRoomsService';

interface FocusRoomViewProps {
  participants: RoomParticipant[];
  roomName: string;
  currentUserId: string;
}

export function FocusRoomView({
  participants,
  roomName,
  currentUserId,
}: FocusRoomViewProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Gentle ambient pulse
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [pulseAnim]);

  const activeParticipants = participants.filter((p) => p.isActive);
  const otherActive = activeParticipants.filter((p) => p.userId !== currentUserId);

  if (otherActive.length === 0) return null;

  return (
    <Animated.View style={[s.container, { transform: [{ scale: pulseAnim }] }]}>
      <View style={s.avatarRow}>
        {otherActive.slice(0, 5).map((p, idx) => (
          <View
            key={p.id}
            style={[s.avatar, { marginLeft: idx > 0 ? -8 : 0 }]}
          >
            <Text style={s.avatarEmoji}>{p.avatar}</Text>
          </View>
        ))}
        {otherActive.length > 5 && (
          <View style={[s.avatar, s.moreAvatar, { marginLeft: -8 }]}>
            <Text style={s.moreText}>+{otherActive.length - 5}</Text>
          </View>
        )}
      </View>
      <View style={s.info}>
        <Text style={s.roomName} numberOfLines={1}>{roomName}</Text>
        <Text style={s.label}>
          {otherActive.length} {otherActive.length === 1 ? 'person' : 'people'} focusing with you
        </Text>
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${COLORS.tint}08`,
    borderRadius: RADIUS.full,
    paddingVertical: 6,
    paddingHorizontal: SPACING.sm,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.xs,
    gap: SPACING.sm,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: `${COLORS.tint}15`,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.bg,
  },
  avatarEmoji: {
    fontSize: 14,
  },
  moreAvatar: {
    backgroundColor: `${COLORS.tint}20`,
  },
  moreText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.tint,
  },
  info: {
    flex: 1,
  },
  roomName: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.tint,
  },
  label: {
    fontSize: 10,
    color: COLORS.textTertiary,
  },
});
