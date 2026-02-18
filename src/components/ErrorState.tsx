/**
 * Error State Components
 * Human-friendly error messages with clear recovery actions
 *
 * Principles:
 * - Use friendly emoji (not scary icons)
 * - Explain in human terms (not technical jargon)
 * - Provide clear recovery action
 * - Show empathy and reassurance
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../constants/theme';
import { shakeAnimation } from '../animations/microInteractions';
import { haptics } from '../services/hapticOrchestrator';

interface ErrorStateProps {
  emoji?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  actionLabel?: string;
  secondaryActionLabel?: string;
  onAction?: () => void;
  onSecondaryAction?: () => void;
  dismissable?: boolean;
  onDismiss?: () => void;
}

export function ErrorState({
  emoji,
  icon,
  title,
  message,
  actionLabel,
  secondaryActionLabel,
  onAction,
  onSecondaryAction,
  dismissable = false,
  onDismiss,
}: ErrorStateProps) {
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Shake animation on mount + error haptic
    haptics.error();
    shakeAnimation(shakeAnim).start();

    // Fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateX: shakeAnim }],
        },
      ]}
    >
      {dismissable && onDismiss && (
        <TouchableOpacity style={styles.dismissButton} onPress={onDismiss} hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}>
          <Ionicons name="close" size={24} color={COLORS.textTertiary} />
        </TouchableOpacity>
      )}

      {/* Icon or Emoji */}
      {emoji ? (
        <Text style={styles.emoji}>{emoji}</Text>
      ) : icon ? (
        <View style={styles.iconContainer}>
          <Ionicons name={icon} size={48} color={COLORS.error} />
        </View>
      ) : null}

      {/* Title */}
      <Text style={styles.title}>{title}</Text>

      {/* Message */}
      <Text style={styles.message}>{message}</Text>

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
// PRESET ERROR STATES
// ============================================

export function NetworkError({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorState
      emoji="📡"
      title="Lost Connection"
      message="Couldn't reach the server. Your session data is safe and will sync automatically when you're back online."
      actionLabel="Try Again"
      onAction={onRetry}
    />
  );
}

export function SyncError({ onRetry, onViewLocal }: { onRetry?: () => void; onViewLocal?: () => void }) {
  return (
    <ErrorState
      emoji="☁️"
      title="Sync Paused"
      message="We couldn't sync your data right now, but everything is saved locally. Your progress is safe!"
      actionLabel="Retry Sync"
      secondaryActionLabel="View Local Data"
      onAction={onRetry}
      onSecondaryAction={onViewLocal}
    />
  );
}

export function PermissionError({ permission, onOpenSettings }: { permission: string; onOpenSettings?: () => void }) {
  const permissionMessages: Record<string, string> = {
    notifications: "We need notification access to remind you about your focus sessions. Don't worry—we'll only send helpful reminders!",
    calendar: "We need calendar access to help you schedule focus sessions around your meetings.",
    camera: "We need camera access for your profile photo.",
    photos: "We need photo library access to let you choose a profile picture.",
  };

  return (
    <ErrorState
      emoji="🔐"
      title="Permission Needed"
      message={permissionMessages[permission] || `We need ${permission} access to provide the best experience.`}
      actionLabel="Open Settings"
      secondaryActionLabel="Maybe Later"
      onAction={onOpenSettings}
    />
  );
}

export function LoadError({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorState
      emoji="😅"
      title="Oops, Something Went Wrong"
      message="We hit a snag loading this page. Your data is safe. Let's try that again?"
      actionLabel="Reload"
      onAction={onRetry}
    />
  );
}

export function ValidationError({ field, onDismiss }: { field: string; onDismiss?: () => void }) {
  const fieldMessages: Record<string, string> = {
    email: "Hmm, that email doesn't look quite right. Mind double-checking it?",
    password: "Your password needs at least 8 characters with a number and a symbol.",
    name: "Please enter your name so we can personalize your experience.",
    duration: "Session duration must be between 1 and 180 minutes.",
    goal: "Daily goal should be at least 5 minutes.",
  };

  return (
    <ErrorState
      emoji="✏️"
      title="Quick Fix Needed"
      message={fieldMessages[field] || `The ${field} field needs your attention.`}
      actionLabel="Got It"
      onAction={onDismiss}
      dismissable
      onDismiss={onDismiss}
    />
  );
}

export function PaymentError({ onRetry, onContactSupport }: { onRetry?: () => void; onContactSupport?: () => void }) {
  return (
    <ErrorState
      emoji="💳"
      title="Payment Couldn't Go Through"
      message="We couldn't process your payment. Your card might have expired or there might be a temporary issue. No worries—you won't be charged."
      actionLabel="Try Again"
      secondaryActionLabel="Contact Support"
      onAction={onRetry}
      onSecondaryAction={onContactSupport}
    />
  );
}

export function MaintenanceError() {
  return (
    <ErrorState
      emoji="🔧"
      title="Quick Maintenance Break"
      message="We're making Flow even better! This should only take a few minutes. Your local data is safe and ready when we're back."
    />
  );
}

export function QuotaExceededError({ onUpgrade }: { onUpgrade?: () => void }) {
  return (
    <ErrorState
      emoji="📊"
      title="You're on Fire!"
      message="You've reached your session limit for the free plan. Upgrade to Flow Pro for unlimited sessions and premium features!"
      actionLabel="Upgrade to Pro"
      secondaryActionLabel="View Plans"
      onAction={onUpgrade}
    />
  );
}

export function VersionError({ onUpdate }: { onUpdate?: () => void }) {
  return (
    <ErrorState
      emoji="✨"
      title="Update Available"
      message="This version of Flow is outdated. Update now to get the latest features, improvements, and bug fixes!"
      actionLabel="Update Now"
      onAction={onUpdate}
    />
  );
}

export function TimeoutError({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorState
      emoji="⏱️"
      title="Taking Longer Than Expected"
      message="This is taking longer than usual. Your internet might be slow, or our servers might be busy. Want to try again?"
      actionLabel="Retry"
      onAction={onRetry}
    />
  );
}

export function NotFoundError({ onGoBack }: { onGoBack?: () => void }) {
  return (
    <ErrorState
      emoji="🔍"
      title="Couldn't Find That"
      message="The page or item you're looking for doesn't exist or has been moved. Let's get you back on track!"
      actionLabel="Go Back"
      onAction={onGoBack}
    />
  );
}

export function OfflineError({ onDismiss }: { onDismiss?: () => void }) {
  return (
    <ErrorState
      emoji="✈️"
      title="You're Offline"
      message="No internet connection detected. Don't worry—you can still use Flow! Your data will sync automatically when you're back online."
      actionLabel="Continue Offline"
      onAction={onDismiss}
      dismissable
      onDismiss={onDismiss}
    />
  );
}

export function StorageFullError({ onManageStorage }: { onManageStorage?: () => void }) {
  return (
    <ErrorState
      emoji="💾"
      title="Storage Almost Full"
      message="Your device is running low on storage. To keep Flow running smoothly, consider clearing some space."
      actionLabel="Manage Storage"
      secondaryActionLabel="Not Now"
      onAction={onManageStorage}
    />
  );
}

export function ConflictError({ onKeepLocal, onUseServer }: { onKeepLocal?: () => void; onUseServer?: () => void }) {
  return (
    <ErrorState
      emoji="⚠️"
      title="Data Conflict Detected"
      message="We found different versions of your data. This happens when using Flow on multiple devices. Which version would you like to keep?"
      actionLabel="Keep Local"
      secondaryActionLabel="Use Cloud"
      onAction={onKeepLocal}
      onSecondaryAction={onUseServer}
    />
  );
}

export function RateLimitError({ onDismiss }: { onDismiss?: () => void }) {
  return (
    <ErrorState
      emoji="🐌"
      title="Slow Down a Bit"
      message="You're doing too much too fast! Take a short break (1-2 minutes) and try again."
      actionLabel="Okay"
      onAction={onDismiss}
      dismissable
      onDismiss={onDismiss}
    />
  );
}

// ============================================
// INLINE ERROR BANNER (for forms)
// ============================================

interface ErrorBannerProps {
  message: string;
  onDismiss?: () => void;
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  const slideAnim = useRef(new Animated.Value(-100)).current;

  useEffect(() => {
    haptics.error();
    Animated.spring(slideAnim, {
      toValue: 0,
      tension: 200,
      friction: 20,
      useNativeDriver: true,
    }).start();
  }, [message]);

  return (
    <Animated.View
      style={[
        styles.banner,
        {
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View style={styles.bannerContent}>
        <Ionicons name="alert-circle" size={20} color={COLORS.error} />
        <Text style={styles.bannerText}>{message}</Text>
      </View>
      {onDismiss && (
        <TouchableOpacity onPress={onDismiss} hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}>
          <Ionicons name="close" size={20} color={COLORS.error} />
        </TouchableOpacity>
      )}
    </Animated.View>
  );
}

// ============================================
// TOAST ERROR (brief notification)
// ============================================

interface ErrorToastProps {
  message: string;
  duration?: number;
  onDismiss?: () => void;
}

export function ErrorToast({ message, duration = 3000, onDismiss }: ErrorToastProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    haptics.error();

    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(duration),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (onDismiss) onDismiss();
    });
  }, [message]);

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          opacity: fadeAnim,
        },
      ]}
    >
      <Ionicons name="close-circle" size={20} color="#FFFFFF" />
      <Text style={styles.toastText}>{message}</Text>
    </Animated.View>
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

  dismissButton: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    zIndex: 1,
  },

  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.errorLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },

  emoji: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },

  title: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },

  message: {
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

  // Banner
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.errorLight,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
  },

  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: SPACING.sm,
  },

  bannerText: {
    flex: 1,
    fontSize: FONT_SIZES.footnote,
    color: COLORS.error,
    fontWeight: '500',
  },

  // Toast
  toast: {
    position: 'absolute',
    bottom: 100,
    left: SPACING.lg,
    right: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.error,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    gap: SPACING.sm,
  },

  toastText: {
    flex: 1,
    fontSize: FONT_SIZES.footnote,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
