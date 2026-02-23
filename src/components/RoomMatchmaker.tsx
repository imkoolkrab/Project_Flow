/**
 * RoomMatchmaker — Auto-match flow.
 * Select focus mode → find/create room → join.
 */
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  Animated,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';
import { FocusRoomsService, FocusRoom } from '../services/focusRoomsService';

interface RoomMatchmakerProps {
  visible: boolean;
  userId: string;
  displayName: string;
  onMatched: (room: FocusRoom) => void;
  onClose: () => void;
}

type MatchState = 'select' | 'matching' | 'matched' | 'error';

const FOCUS_MODES = [
  { id: 'deep_work', label: 'Deep Work', icon: '🎯', description: 'Extended concentration' },
  { id: 'pomodoro', label: 'Pomodoro', icon: '🍅', description: '25-min focus sprints' },
  { id: 'study', label: 'Study', icon: '📚', description: 'Academic study sessions' },
  { id: 'creative', label: 'Creative', icon: '🎨', description: 'Creative flow state' },
  { id: 'general', label: 'General', icon: '⏱️', description: 'Any focus activity' },
];

export function RoomMatchmaker({
  visible,
  userId,
  displayName,
  onMatched,
  onClose,
}: RoomMatchmakerProps) {
  const [state, setState] = useState<MatchState>('select');
  const [selectedMode, setSelectedMode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const spinAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (state === 'matching') {
      Animated.loop(
        Animated.timing(spinAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ).start();
    } else {
      spinAnim.setValue(0);
    }
  }, [state, spinAnim]);

  // Reset on open
  useEffect(() => {
    if (visible) {
      setState('select');
      setSelectedMode(null);
      setError(null);
      fadeAnim.setValue(1);
    }
  }, [visible, fadeAnim]);

  const handleModeSelect = async (modeId: string) => {
    setSelectedMode(modeId);
    setState('matching');
    setError(null);

    try {
      const room = await FocusRoomsService.findMatchedRoom(
        modeId,
        userId,
        displayName,
      );

      // Brief delay for UX polish
      await new Promise((resolve) => setTimeout(resolve, 1200));

      setState('matched');
      setTimeout(() => onMatched(room), 600);
    } catch {
      setState('error');
      setError('Could not find a room. Please try again.');
    }
  };

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={s.container}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={s.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={s.headerTitle}>Find Co-focusers</Text>
          <View style={{ width: 60 }} />
        </View>

        <View style={s.content}>
          {state === 'select' && (
            <>
              <Text style={s.prompt}>What would you like to focus on?</Text>
              <Text style={s.subtitle}>
                We'll match you with others in the same mode
              </Text>
              <View style={s.modeList}>
                {FOCUS_MODES.map((mode) => (
                  <TouchableOpacity
                    key={mode.id}
                    style={s.modeCard}
                    onPress={() => handleModeSelect(mode.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={s.modeIcon}>{mode.icon}</Text>
                    <View style={s.modeInfo}>
                      <Text style={s.modeLabel}>{mode.label}</Text>
                      <Text style={s.modeDesc}>{mode.description}</Text>
                    </View>
                    <Text style={s.arrow}>→</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {state === 'matching' && (
            <View style={s.matchingContainer}>
              <Animated.Text style={[s.matchingEmoji, { transform: [{ rotate: spin }] }]}>
                🔍
              </Animated.Text>
              <Text style={s.matchingTitle}>Finding focus buddies...</Text>
              <Text style={s.matchingSubtitle}>
                Looking for {FOCUS_MODES.find((m) => m.id === selectedMode)?.label} rooms
              </Text>
            </View>
          )}

          {state === 'matched' && (
            <View style={s.matchedContainer}>
              <Text style={s.matchedEmoji}>🎉</Text>
              <Text style={s.matchedTitle}>Room Found!</Text>
              <Text style={s.matchedSubtitle}>Joining your focus session...</Text>
            </View>
          )}

          {state === 'error' && (
            <View style={s.errorContainer}>
              <Text style={s.errorEmoji}>😕</Text>
              <Text style={s.errorTitle}>No Match Found</Text>
              <Text style={s.errorSubtitle}>{error}</Text>
              <TouchableOpacity
                style={s.retryButton}
                onPress={() => setState('select')}
              >
                <Text style={s.retryText}>Try Again</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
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
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  prompt: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  modeList: {
    gap: SPACING.sm,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: { elevation: 1 },
    }),
  },
  modeIcon: {
    fontSize: 28,
    marginRight: SPACING.md,
  },
  modeInfo: {
    flex: 1,
  },
  modeLabel: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  modeDesc: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  arrow: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textTertiary,
  },

  // Matching state
  matchingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  matchingEmoji: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  matchingTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  matchingSubtitle: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
  },

  // Matched state
  matchedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  matchedEmoji: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  matchedTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.success,
    marginBottom: SPACING.xs,
  },
  matchedSubtitle: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
  },

  // Error state
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorEmoji: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  errorTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  errorSubtitle: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  retryButton: {
    backgroundColor: COLORS.tint,
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.button,
  },
  retryText: {
    color: '#FFF',
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
  },
});
