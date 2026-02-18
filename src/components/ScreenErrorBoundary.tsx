import React, { Component, ReactNode } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

interface Props {
  children: ReactNode;
  fallback?: (error: Error, resetError: () => void) => ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
  screenName?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

/**
 * ScreenErrorBoundary - Production-ready error boundary for individual screens
 *
 * Wraps screens to catch rendering errors and prevent app crashes
 * Shows a friendly error UI with recovery options
 *
 * @example
 * ```tsx
 * export function MyScreen() {
 *   return (
 *     <ScreenErrorBoundary screenName="MyScreen">
 *       <YourScreenContent />
 *     </ScreenErrorBoundary>
 *   );
 * }
 * ```
 */
export class ScreenErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // Update state so the next render shows the fallback UI
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log error details
    console.error('ScreenErrorBoundary caught an error:', error);
    console.error('Error Info:', errorInfo);

    // Update state with error info
    this.setState({
      error,
      errorInfo,
    });

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // In production, you would send this to an error reporting service
    // Example: Sentry.captureException(error, { extra: errorInfo });
  }

  resetError = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback(this.state.error!, this.resetError);
      }

      // Default error UI
      return (
        <DefaultErrorUI
          error={this.state.error}
          errorInfo={this.state.errorInfo}
          resetError={this.resetError}
          screenName={this.props.screenName}
        />
      );
    }

    return this.props.children;
  }
}

// Default Error UI Component
function DefaultErrorUI({
  error,
  errorInfo,
  resetError,
  screenName,
}: {
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
  resetError: () => void;
  screenName?: string;
}) {
  const [showDetails, setShowDetails] = React.useState(false);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Error Icon */}
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>⚠️</Text>
        </View>

        {/* Error Title */}
        <Text style={styles.title}>Oops! Something went wrong</Text>

        {/* Error Message */}
        <Text style={styles.message}>
          {screenName
            ? `We encountered an error in ${screenName}. Don't worry, your data is safe.`
            : "We encountered an unexpected error. Don't worry, your data is safe."}
        </Text>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={resetError}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>Try Again</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => setShowDetails(!showDetails)}
            activeOpacity={0.8}
          >
            <Text style={styles.secondaryButtonText}>
              {showDetails ? 'Hide Details' : 'Show Details'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Error Details (for debugging) */}
        {showDetails && (
          <View style={styles.detailsContainer}>
            <Text style={styles.detailsTitle}>Error Details:</Text>
            {error && (
              <View style={styles.detailsCard}>
                <Text style={styles.detailsLabel}>Error Type:</Text>
                <Text style={styles.detailsText}>{error.name}</Text>

                <Text style={[styles.detailsLabel, styles.detailsLabelSpaced]}>
                  Message:
                </Text>
                <Text style={styles.detailsText}>{error.message}</Text>

                {error.stack && (
                  <>
                    <Text style={[styles.detailsLabel, styles.detailsLabelSpaced]}>
                      Stack Trace:
                    </Text>
                    <ScrollView
                      style={styles.stackScroll}
                      nestedScrollEnabled
                      horizontal
                    >
                      <Text style={styles.stackText}>{error.stack}</Text>
                    </ScrollView>
                  </>
                )}
              </View>
            )}

            {errorInfo?.componentStack && (
              <View style={styles.detailsCard}>
                <Text style={styles.detailsLabel}>Component Stack:</Text>
                <ScrollView
                  style={styles.stackScroll}
                  nestedScrollEnabled
                  horizontal
                >
                  <Text style={styles.stackText}>
                    {errorInfo.componentStack}
                  </Text>
                </ScrollView>
              </View>
            )}

            <Text style={styles.debugNote}>
              💡 This information is shown in development mode to help with debugging.
            </Text>
          </View>
        )}

        {/* Help Text */}
        <View style={styles.helpContainer}>
          <Text style={styles.helpText}>
            If this problem persists, try restarting the app or contact support.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    paddingTop: SPACING.xl * 2,
  },

  // Error Display
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  icon: {
    fontSize: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  message: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.xl,
    maxWidth: 320,
  },

  // Actions
  actions: {
    width: '100%',
    maxWidth: 320,
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  primaryButton: {
    backgroundColor: COLORS.tint,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  secondaryButton: {
    backgroundColor: COLORS.subtle,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },

  // Details
  detailsContainer: {
    width: '100%',
    marginTop: SPACING.lg,
  },
  detailsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  detailsCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  detailsLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  detailsLabelSpaced: {
    marginTop: SPACING.md,
  },
  detailsText: {
    fontSize: 13,
    color: COLORS.textPrimary,
    fontFamily: 'monospace',
  },
  stackScroll: {
    maxHeight: 200,
  },
  stackText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontFamily: 'monospace',
    lineHeight: 16,
  },
  debugNote: {
    fontSize: 12,
    color: COLORS.textTertiary,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: SPACING.md,
  },

  // Help
  helpContainer: {
    marginTop: SPACING.xl,
    paddingTop: SPACING.xl,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  helpText: {
    fontSize: 13,
    color: COLORS.textTertiary,
    textAlign: 'center',
    lineHeight: 18,
  },
});

// Export a HOC for easy wrapping
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  screenName?: string
) {
  return function WithErrorBoundary(props: P) {
    return (
      <ScreenErrorBoundary screenName={screenName}>
        <Component {...props} />
      </ScreenErrorBoundary>
    );
  };
}
