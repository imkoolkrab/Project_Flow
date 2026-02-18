import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

// ============================================
// Loading State Components
// ============================================

interface LoadingStateProps {
  message?: string;
  size?: 'small' | 'large';
  fullScreen?: boolean;
  transparent?: boolean;
}

/**
 * LoadingState - Standard loading indicator with optional message
 *
 * @example
 * ```tsx
 * <LoadingState message="Loading sessions..." />
 * ```
 */
export function LoadingState({
  message = 'Loading...',
  size = 'large',
  fullScreen = false,
  transparent = false,
}: LoadingStateProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const containerStyle = fullScreen
    ? styles.fullScreenContainer
    : styles.container;

  return (
    <Animated.View
      style={[
        containerStyle,
        { opacity: fadeAnim },
        transparent && styles.transparent,
      ]}
    >
      <ActivityIndicator
        size={size}
        color={COLORS.tint}
        style={styles.spinner}
      />
      {message && <Text style={styles.message}>{message}</Text>}
    </Animated.View>
  );
}

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

/**
 * Skeleton - Animated skeleton loader for content placeholders
 *
 * @example
 * ```tsx
 * <Skeleton width={200} height={20} />
 * ```
 */
export function Skeleton({
  width = '100%',
  height = 20,
  borderRadius = RADIUS.sm,
  style,
}: SkeletonProps) {
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  const opacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
}

/**
 * ScreenLoader - Full-screen loader with app branding
 *
 * Use this for initial app loading or major screen transitions
 *
 * @example
 * ```tsx
 * if (isLoading) {
 *   return <ScreenLoader message="Setting up your workspace..." />;
 * }
 * ```
 */
export function ScreenLoader({ message }: { message?: string }) {
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnim, fadeAnim]);

  return (
    <View style={styles.screenLoader}>
      <Animated.View
        style={[
          styles.screenLoaderContent,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Logo placeholder - replace with your actual logo */}
        <View style={styles.logoPlaceholder}>
          <Text style={styles.logoText}>⏱️</Text>
        </View>

        <ActivityIndicator
          size="large"
          color={COLORS.tint}
          style={styles.screenSpinner}
        />

        {message && <Text style={styles.screenMessage}>{message}</Text>}
      </Animated.View>
    </View>
  );
}

/**
 * SkeletonScreen - Pre-built skeleton for common screen layouts
 *
 * @example
 * ```tsx
 * if (loading) return <SkeletonScreen />;
 * return <ActualContent />;
 * ```
 */
export function SkeletonScreen() {
  return (
    <View style={styles.skeletonScreen}>
      {/* Header */}
      <View style={styles.skeletonHeader}>
        <Skeleton width={150} height={32} />
        <Skeleton width={80} height={14} style={{ marginTop: SPACING.xs }} />
      </View>

      {/* Cards */}
      <View style={styles.skeletonCards}>
        <View style={styles.skeletonCard}>
          <Skeleton width="100%" height={120} borderRadius={RADIUS.md} />
        </View>
        <View style={styles.skeletonCard}>
          <Skeleton width="100%" height={120} borderRadius={RADIUS.md} />
        </View>
      </View>

      {/* List Items */}
      <View style={styles.skeletonList}>
        {[1, 2, 3, 4].map((item) => (
          <View key={item} style={styles.skeletonListItem}>
            <Skeleton width={60} height={60} borderRadius={RADIUS.md} />
            <View style={styles.skeletonListItemContent}>
              <Skeleton width="70%" height={16} />
              <Skeleton
                width="50%"
                height={12}
                style={{ marginTop: SPACING.xs }}
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

/**
 * SkeletonCard - Skeleton loader for card components
 */
export function SkeletonCard({ count = 1 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.skeletonCardContainer}>
          <Skeleton width="100%" height={100} borderRadius={RADIUS.md} />
          <View style={styles.skeletonCardContent}>
            <Skeleton width="60%" height={16} />
            <Skeleton
              width="40%"
              height={12}
              style={{ marginTop: SPACING.xs }}
            />
          </View>
        </View>
      ))}
    </>
  );
}

/**
 * InlineLoader - Small inline loader for buttons or inline actions
 *
 * @example
 * ```tsx
 * <Button>
 *   {isLoading ? <InlineLoader /> : 'Submit'}
 * </Button>
 * ```
 */
export function InlineLoader({ color = COLORS.white }: { color?: string }) {
  return (
    <ActivityIndicator
      size="small"
      color={color}
      style={styles.inlineLoader}
    />
  );
}

/**
 * LoadingOverlay - Overlay loader that sits on top of content
 *
 * Use when you want to show loading state without unmounting content
 *
 * @example
 * ```tsx
 * <View>
 *   <YourContent />
 *   {isLoading && <LoadingOverlay message="Saving..." />}
 * </View>
 * ```
 */
export function LoadingOverlay({
  message,
  transparent = true,
}: {
  message?: string;
  transparent?: boolean;
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  return (
    <Animated.View
      style={[
        styles.loadingOverlay,
        transparent && styles.loadingOverlayTransparent,
        { opacity: fadeAnim },
      ]}
    >
      <View style={styles.loadingOverlayContent}>
        <ActivityIndicator size="large" color={COLORS.tint} />
        {message && <Text style={styles.overlayMessage}>{message}</Text>}
      </View>
    </Animated.View>
  );
}

/**
 * ProgressLoader - Determinate progress indicator
 *
 * @example
 * ```tsx
 * <ProgressLoader progress={0.7} message="Syncing data... 70%" />
 * ```
 */
export function ProgressLoader({
  progress,
  message,
}: {
  progress: number;
  message?: string;
}) {
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [progress, progressAnim]);

  const width = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.progressContainer}>
      {message && <Text style={styles.progressMessage}>{message}</Text>}
      <View style={styles.progressBar}>
        <Animated.View style={[styles.progressFill, { width }]} />
      </View>
    </View>
  );
}

// ============================================
// HOC for Loading State Management
// ============================================

/**
 * withLoadingState - HOC that adds loading state management to screens
 *
 * @example
 * ```tsx
 * export const MyScreen = withLoadingState(
 *   function MyScreenComponent({ data }) {
 *     return <View>...</View>;
 *   },
 *   { message: 'Loading screen...' }
 * );
 * ```
 */
export function withLoadingState<P extends object>(
  Component: React.ComponentType<P>,
  options?: { message?: string; useSkeletons?: boolean }
) {
  return function WithLoadingState(props: P & { isLoading?: boolean }) {
    const { isLoading, ...rest } = props;

    if (isLoading) {
      if (options?.useSkeletons) {
        return <SkeletonScreen />;
      }
      return <ScreenLoader message={options?.message} />;
    }

    return <Component {...(rest as P)} />;
  };
}

// ============================================
// Styles
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    padding: SPACING.xl,
  },
  fullScreenContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    zIndex: 999,
  },
  transparent: {
    backgroundColor: 'transparent',
  },
  spinner: {
    marginBottom: SPACING.md,
  },
  message: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },

  // Skeleton
  skeleton: {
    backgroundColor: COLORS.subtle,
  },

  // Screen Loader
  screenLoader: {
    flex: 1,
    backgroundColor: COLORS.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  screenLoaderContent: {
    alignItems: 'center',
  },
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.tintLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  logoText: {
    fontSize: 40,
  },
  screenSpinner: {
    marginBottom: SPACING.md,
  },
  screenMessage: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.md,
  },

  // Skeleton Screen
  skeletonScreen: {
    flex: 1,
    backgroundColor: COLORS.bg,
    padding: SPACING.md,
  },
  skeletonHeader: {
    marginBottom: SPACING.xl,
  },
  skeletonCards: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  skeletonCard: {
    flex: 1,
  },
  skeletonList: {
    gap: SPACING.md,
  },
  skeletonListItem: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'center',
  },
  skeletonListItemContent: {
    flex: 1,
  },
  skeletonCardContainer: {
    marginBottom: SPACING.md,
  },
  skeletonCardContent: {
    padding: SPACING.md,
  },

  // Inline Loader
  inlineLoader: {
    marginHorizontal: SPACING.sm,
  },

  // Loading Overlay
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingOverlayTransparent: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  loadingOverlayContent: {
    backgroundColor: COLORS.card,
    padding: SPACING.xl,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    minWidth: 200,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
      },
    }),
  },
  overlayMessage: {
    fontSize: 14,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginTop: SPACING.md,
  },

  // Progress Loader
  progressContainer: {
    width: '100%',
    padding: SPACING.md,
  },
  progressMessage: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  progressBar: {
    height: 6,
    backgroundColor: COLORS.subtle,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.tint,
    borderRadius: 3,
  },
});
