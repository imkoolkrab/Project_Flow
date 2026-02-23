/**
 * FocusRoomLobby — Pre-session lobby.
 * Room info, participant list, "Start Together" button, invite link sharing.
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  ScrollView,
  Share,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';
import { FocusRoom, RoomParticipant } from '../services/focusRoomsService';

interface FocusRoomLobbyProps {
  visible: boolean;
  room: FocusRoom;
  isHost: boolean;
  onStart: () => void;
  onLeave: () => void;
  onClose: () => void;
}

export function FocusRoomLobby({
  visible,
  room,
  isHost,
  onStart,
  onLeave,
  onClose,
}: FocusRoomLobbyProps) {
  const [sharing, setSharing] = useState(false);

  const handleShareInvite = async () => {
    if (!room.inviteCode) return;
    setSharing(true);
    try {
      await Share.share({
        message: `Join my focus room "${room.name}" on Flow!\n\nInvite code: ${room.inviteCode}\n\nhttps://flowapp.com/room/${room.id}?code=${room.inviteCode}`,
        title: `Join ${room.name}`,
      });
    } catch {
      // User cancelled
    }
    setSharing(false);
  };

  const activeCount = room.participants.filter((p) => p.isActive).length;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={s.container}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={s.cancelText}>Close</Text>
          </TouchableOpacity>
          <Text style={s.headerTitle}>Focus Room</Text>
          <TouchableOpacity onPress={onLeave}>
            <Text style={s.leaveText}>Leave</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={s.content} showsVerticalScrollIndicator={false}>
          {/* Room Info Card */}
          <View style={s.roomCard}>
            <Text style={s.roomName}>{room.name}</Text>
            <View style={s.metaRow}>
              <View style={s.metaBadge}>
                <Text style={s.metaBadgeText}>{room.focusMode}</Text>
              </View>
              <Text style={s.metaText}>{room.durationMinutes} min</Text>
              <Text style={s.metaDot}>·</Text>
              <Text style={s.metaText}>
                {activeCount}/{room.maxParticipants} joined
              </Text>
            </View>

            {/* Invite Code */}
            {room.type === 'private' && room.inviteCode && (
              <TouchableOpacity style={s.inviteCodeRow} onPress={handleShareInvite}>
                <Text style={s.inviteLabel}>Invite Code</Text>
                <Text style={s.inviteCode}>{room.inviteCode}</Text>
                <Text style={s.shareIcon}>📤</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Participants */}
          <Text style={s.sectionTitle}>Participants</Text>
          <View style={s.participantsList}>
            {room.participants.filter((p) => p.isActive).map((p) => (
              <View key={p.id} style={s.participantRow}>
                <View style={s.participantAvatar}>
                  <Text style={s.participantEmoji}>{p.avatar}</Text>
                </View>
                <View style={s.participantInfo}>
                  <Text style={s.participantName}>
                    {p.displayName}
                    {p.userId === room.hostId && (
                      <Text style={s.hostBadge}> · Host</Text>
                    )}
                  </Text>
                  <Text style={s.participantMeta}>
                    {p.focusMinutes > 0 ? `${p.focusMinutes}m focused` : 'Ready'}
                  </Text>
                </View>
                <View style={[s.statusDot, p.isActive ? s.statusActive : s.statusInactive]} />
              </View>
            ))}
          </View>

          {/* Waiting indicator */}
          {room.status === 'waiting' && activeCount < 2 && (
            <View style={s.waitingCard}>
              <Text style={s.waitingEmoji}>⏳</Text>
              <Text style={s.waitingText}>
                Waiting for others to join...
              </Text>
              {room.type === 'private' && (
                <TouchableOpacity style={s.shareButton} onPress={handleShareInvite}>
                  <Text style={s.shareButtonText}>Share Invite</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          <View style={{ height: 120 }} />
        </ScrollView>

        {/* Start Button (host only) */}
        {isHost && room.status === 'waiting' && (
          <View style={s.footer}>
            <TouchableOpacity
              style={[s.startButton, activeCount < 2 && s.startButtonDisabled]}
              onPress={onStart}
              activeOpacity={0.8}
              disabled={activeCount < 1}
            >
              <Text style={s.startButtonText}>
                {activeCount < 2
                  ? `Waiting for ${2 - activeCount} more...`
                  : 'Start Together'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Non-host waiting state */}
        {!isHost && room.status === 'waiting' && (
          <View style={s.footer}>
            <View style={s.waitingFooter}>
              <Text style={s.waitingFooterText}>Waiting for host to start...</Text>
            </View>
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  cancelText: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
  },
  headerTitle: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  leaveText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.error,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  roomCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: { elevation: 3 },
    }),
  },
  roomName: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  metaBadge: {
    backgroundColor: `${COLORS.tint}15`,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  metaBadgeText: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: COLORS.tint,
  },
  metaText: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
  },
  metaDot: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
  },
  inviteCodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  inviteLabel: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
  },
  inviteCode: {
    flex: 1,
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
    color: COLORS.tint,
    letterSpacing: 2,
  },
  shareIcon: {
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.sm,
  },
  participantsList: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.divider,
  },
  participantAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  participantEmoji: {
    fontSize: 20,
  },
  participantInfo: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  participantName: {
    fontSize: FONT_SIZES.body,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  hostBadge: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: COLORS.tint,
  },
  participantMeta: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
    marginTop: 1,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusActive: {
    backgroundColor: COLORS.success,
  },
  statusInactive: {
    backgroundColor: COLORS.textTertiary,
  },
  waitingCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    marginTop: SPACING.md,
  },
  waitingEmoji: {
    fontSize: 32,
    marginBottom: SPACING.sm,
  },
  waitingText: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  shareButton: {
    backgroundColor: `${COLORS.tint}15`,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.full,
  },
  shareButtonText: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: COLORS.tint,
  },
  footer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
    paddingTop: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.divider,
  },
  startButton: {
    backgroundColor: COLORS.tint,
    paddingVertical: 16,
    borderRadius: RADIUS.button,
    alignItems: 'center',
  },
  startButtonDisabled: {
    opacity: 0.5,
  },
  startButtonText: {
    color: '#FFF',
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
  },
  waitingFooter: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  waitingFooterText: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textTertiary,
    fontWeight: '500',
  },
});
