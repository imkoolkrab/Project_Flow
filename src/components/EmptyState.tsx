/**
 * Empty State Components
 * Beautiful, encouraging empty states for all app scenarios
 *
 * Following best practices:
 * - Clear illustration/icon
 * - Encouraging headline
 * - Brief explanation
 * - Clear call-to-action
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES, SHADOWS, BRAND } from '../constants/theme';

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  iconGradient?: boolean;
  title: string;
  description: string;
  actionLabel?: string;
  secondaryActionLabel?: string;
  onAction?: () => void;
  onSecondaryAction?: () => void;
  illustration?: React.ReactNode;
}

export function EmptyState({
  icon = 'sparkles-outline',
  iconGradient = false,
  title,
  description,
  actionLabel,
  secondaryActionLabel,
  onAction,
  onSecondaryAction,
  illustration,
}: EmptyStateProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {/* Icon or Illustration */}
      {illustration || (
        <View style={styles.iconContainer}>
          {iconGradient ? (
            <LinearGradient
              colors={[BRAND.blue, BRAND.gradientEnd]}
              style={styles.iconGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name={icon} size={48} color={COLORS.card} />
            </LinearGradient>
          ) : (
            <View style={styles.iconCircle}>
              <Ionicons name={icon} size={48} color={BRAND.blue} />
            </View>
          )}
        </View>
      )}

      {/* Title */}
      <Text style={styles.title}>{title}</Text>

      {/* Description */}
      <Text style={styles.description}>{description}</Text>

      {/* Actions */}
      {(actionLabel || secondaryActionLabel) && (
        <View style={styles.actions}>
          {actionLabel && onAction && (
            <TouchableOpacity style={styles.primaryButton} onPress={onAction} activeOpacity={0.8}>
              <Text style={styles.primaryButtonText}>{actionLabel}</Text>
            </TouchableOpacity>
          )}

          {secondaryActionLabel && onSecondaryAction && (
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={onSecondaryAction}
              activeOpacity={0.7}
            >
              <Text style={styles.secondaryButtonText}>{secondaryActionLabel}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </Animated.View>
  );
}

// ============================================
// PRESET EMPTY STATES
// ============================================

export function NoSessionsEmptyState({ onStartSession }: { onStartSession: () => void }) {
  return (
    <EmptyState
      icon="rocket-outline"
      iconGradient
      title="Start Your First Session"
      description="Begin your focus journey with a single tap. Every great streak starts with session one."
      actionLabel="Start Focusing"
      onAction={onStartSession}
    />
  );
}

export function NoStatsEmptyState({ onStartSession }: { onStartSession: () => void }) {
  return (
    <EmptyState
      icon="stats-chart-outline"
      title="Your Insights Await"
      description="Complete a few sessions and watch your productivity patterns come to life with beautiful analytics."
      actionLabel="Start Your First Session"
      onAction={onStartSession}
    />
  );
}

export function NoStreakEmptyState({ onStartSession }: { onStartSession: () => void }) {
  return (
    <EmptyState
      icon="flame-outline"
      iconGradient
      title="Build Your Streak"
      description="Focus today and start your consistency journey. Even the longest streaks begin with day one."
      actionLabel="Focus Today"
      onAction={onStartSession}
    />
  );
}

export function NoAchievementsEmptyState() {
  return (
    <EmptyState
      icon="trophy-outline"
      title="Achievements Loading..."
      description="Complete sessions, build streaks, and hit milestones to unlock badges and level up."
      actionLabel="View All Achievements"
    />
  );
}

export function NoFriendsEmptyState({ onAddFriends }: { onAddFriends?: () => void }) {
  return (
    <EmptyState
      icon="people-outline"
      title="Connect with Friends"
      description="Invite friends to Flow and stay motivated together. Accountability makes everything easier."
      actionLabel="Invite Friends"
      secondaryActionLabel="Find Flow Users"
      onAction={onAddFriends}
    />
  );
}

export function NoChallengesEmptyState() {
  return (
    <EmptyState
      icon="flash-outline"
      iconGradient
      title="Challenges Coming Soon"
      description="Daily and weekly challenges will appear here. Come back tomorrow for your first challenge!"
    />
  );
}

export function NoImpactDataEmptyState({ onStartSession }: { onStartSession: () => void }) {
  return (
    <EmptyState
      icon="earth-outline"
      title="Make an Impact"
      description="Track the positive impact of your focused work. Every session counts toward your goals."
      actionLabel="Start Focusing"
      onAction={onStartSession}
    />
  );
}

export function NoJournalEntriesEmptyState({ onAddEntry }: { onAddEntry?: () => void }) {
  return (
    <EmptyState
      icon="journal-outline"
      title="Start Your Focus Journal"
      description="Reflect on your sessions and track what helps you get into flow. Your insights start here."
      actionLabel="Add First Entry"
      onAction={onAddEntry}
    />
  );
}

export function NoProjectsEmptyState({ onCreateProject }: { onCreateProject?: () => void }) {
  return (
    <EmptyState
      icon="folder-outline"
      title="Create Your First Project"
      description="Organize your focus sessions by project to see exactly where your time goes."
      actionLabel="Create Project"
      onAction={onCreateProject}
    />
  );
}

export function NoNotificationsEmptyState() {
  return (
    <EmptyState
      icon="notifications-outline"
      title="All Caught Up"
      description="You're all set! New notifications will appear here when you have updates."
    />
  );
}

export function NetworkErrorEmptyState({ onRetry }: { onRetry?: () => void }) {
  return (
    <EmptyState
      icon="cloud-offline-outline"
      title="Connection Lost"
      description="Can't reach the server right now. Your data is safe and will sync when you're back online."
      actionLabel="Try Again"
      onAction={onRetry}
    />
  );
}

export function SearchEmptyState({ searchQuery }: { searchQuery: string }) {
  return (
    <EmptyState
      icon="search-outline"
      title="No Results Found"
      description={`We couldn't find anything matching "${searchQuery}". Try a different search term.`}
    />
  );
}

export function MaintenanceEmptyState() {
  return (
    <EmptyState
      icon="construct-outline"
      title="Maintenance in Progress"
      description="We're making Flow even better. Check back in a few minutes!"
    />
  );
}

// ============================================
// SPECIALIZED EMPTY STATE: ILLUSTRATION
// ============================================

interface IllustrationEmptyStateProps {
  emoji: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function IllustrationEmptyState({
  emoji,
  title,
  description,
  actionLabel,
  onAction,
}: IllustrationEmptyStateProps) {
  return (
    <EmptyState
      title={title}
      description={description}
      actionLabel={actionLabel}
      onAction={onAction}
      illustration={<Text style={styles.emoji}>{emoji}</Text>}
    />
  );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxl,
  },

  iconContainer: {
    marginBottom: SPACING.lg,
  },

  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.tintLight,
    justifyContent: 'center',
    alignItems: 'center',
  },

  iconGradient: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.md,
  },

  emoji: {
    fontSize: 72,
    marginBottom: SPACING.md,
  },

  title: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },

  description: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: FONT_SIZES.body * 1.5,
    marginBottom: SPACING.xl,
    maxWidth: 320,
  },

  actions: {
    width: '100%',
    maxWidth: 320,
    gap: SPACING.md,
  },

  primaryButton: {
    height: 50,
    backgroundColor: BRAND.blue,
    borderRadius: RADIUS.button,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.md,
  },

  primaryButtonText: {
    fontSize: FONT_SIZES.callout,
    fontWeight: '600',
    color: COLORS.textInverse,
  },

  secondaryButton: {
    height: 50,
    backgroundColor: 'transparent',
    borderRadius: RADIUS.button,
    justifyContent: 'center',
    alignItems: 'center',
  },

  secondaryButtonText: {
    fontSize: FONT_SIZES.callout,
    fontWeight: '600',
    color: BRAND.blue,
  },
});
