/**
 * Production Monitoring Service
 *
 * Provides comprehensive error tracking, performance monitoring,
 * and user session analytics for production debugging.
 *
 * Features:
 * - Automatic error capture with context
 * - Performance monitoring (screen loads, API calls)
 * - User session breadcrumbs
 * - Custom event tracking
 * - Release tracking
 *
 * Setup:
 * 1. Install: npm install @sentry/react-native
 * 2. Add SENTRY_DSN to environment variables
 * 3. Call initializeMonitoring() in App.tsx
 */

// Types for when Sentry is not installed
type SentryLike = {
  init: (options: any) => void;
  captureException: (error: Error, context?: any) => void;
  captureMessage: (message: string, level?: string) => void;
  setUser: (user: any) => void;
  setContext: (name: string, context: any) => void;
  addBreadcrumb: (breadcrumb: any) => void;
  wrap: <T>(component: T) => T;
};

// Mock Sentry for development (replace with real import in production)
const createMockSentry = (): SentryLike => ({
  init: (options) => console.log('📊 Monitoring initialized (mock)', options),
  captureException: (error, context) => console.error('📊 Error captured:', error, context),
  captureMessage: (message, level) => console.log(`📊 Message [${level}]:`, message),
  setUser: (user) => console.log('📊 User set:', user),
  setContext: (name, context) => console.log(`📊 Context [${name}]:`, context),
  addBreadcrumb: (breadcrumb) => console.log('📊 Breadcrumb:', breadcrumb),
  wrap: (component) => component,
});

// Use mock for now - replace with: import * as Sentry from '@sentry/react-native';
const Sentry = createMockSentry();

interface MonitoringConfig {
  enabled: boolean;
  dsn?: string;
  environment: 'development' | 'staging' | 'production';
  tracesSampleRate: number;
  enableInDev?: boolean;
}

interface UserContext {
  id?: string;
  email?: string;
  username?: string;
  isPremium?: boolean;
  streak?: number;
  totalSessions?: number;
}

interface AppContext {
  version: string;
  buildNumber: string;
  sessionCount: number;
  streak: number;
  isPremium: boolean;
  lastSessionDate?: string;
}

class MonitoringService {
  private isInitialized = false;
  private config: MonitoringConfig;

  constructor() {
    this.config = {
      enabled: !__DEV__,
      environment: __DEV__ ? 'development' : 'production',
      tracesSampleRate: __DEV__ ? 1.0 : 0.1,
      enableInDev: true, // Set to false to disable in dev
    };
  }

  /**
   * Initialize monitoring service
   */
  init(config?: Partial<MonitoringConfig>) {
    if (this.isInitialized) {
      console.warn('Monitoring already initialized');
      return;
    }

    this.config = { ...this.config, ...config };

    if (!this.shouldEnable()) {
      console.log('📊 Monitoring disabled in development');
      return;
    }

    try {
      Sentry.init({
        dsn: this.config.dsn || process.env.SENTRY_DSN,
        environment: this.config.environment,
        tracesSampleRate: this.config.tracesSampleRate,

        // Attach additional context
        beforeSend: (event, hint) => {
          // Filter out noisy errors
          if (this.shouldFilterError(event, hint)) {
            return null;
          }

          // Add custom context
          return this.enrichEvent(event);
        },

        // Filter breadcrumbs
        beforeBreadcrumb: (breadcrumb, hint) => {
          // Filter out console.log spam
          if (breadcrumb.category === 'console' && breadcrumb.level === 'log') {
            return null;
          }

          return breadcrumb;
        },
      });

      this.isInitialized = true;
      console.log('✅ Monitoring service initialized');
    } catch (error) {
      console.error('Failed to initialize monitoring:', error);
    }
  }

  /**
   * Set user context for error tracking
   */
  setUser(user: UserContext) {
    if (!this.isEnabled()) return;

    Sentry.setUser({
      id: user.id,
      email: user.email,
      username: user.username,
      isPremium: user.isPremium,
      streak: user.streak,
      totalSessions: user.totalSessions,
    });

    console.log('📊 User context set:', user.id);
  }

  /**
   * Set app context
   */
  setAppContext(context: Partial<AppContext>) {
    if (!this.isEnabled()) return;

    Sentry.setContext('app', context);
  }

  /**
   * Track a custom event
   */
  trackEvent(eventName: string, properties?: Record<string, any>) {
    if (!this.isEnabled()) return;

    Sentry.addBreadcrumb({
      category: 'user-action',
      message: eventName,
      level: 'info',
      data: properties,
    });

    console.log('📊 Event tracked:', eventName, properties);
  }

  /**
   * Capture an error with context
   */
  captureError(
    error: Error,
    context?: {
      severity?: 'fatal' | 'error' | 'warning' | 'info';
      tags?: Record<string, string>;
      extra?: Record<string, any>;
    }
  ) {
    if (!this.isEnabled()) {
      console.error('Error:', error, context);
      return;
    }

    Sentry.captureException(error, {
      level: context?.severity || 'error',
      tags: context?.tags,
      extra: context?.extra,
    });
  }

  /**
   * Capture a message (non-error)
   */
  captureMessage(
    message: string,
    level: 'fatal' | 'error' | 'warning' | 'info' | 'debug' = 'info'
  ) {
    if (!this.isEnabled()) {
      console.log(`[${level}] ${message}`);
      return;
    }

    Sentry.captureMessage(message, level);
  }

  /**
   * Add navigation breadcrumb
   */
  trackNavigation(screenName: string, params?: any) {
    if (!this.isEnabled()) return;

    Sentry.addBreadcrumb({
      category: 'navigation',
      message: `Navigated to ${screenName}`,
      level: 'info',
      data: params,
    });
  }

  /**
   * Track performance metric
   */
  trackPerformance(
    metricName: string,
    duration: number,
    metadata?: Record<string, any>
  ) {
    if (!this.isEnabled()) return;

    Sentry.addBreadcrumb({
      category: 'performance',
      message: metricName,
      level: duration > 1000 ? 'warning' : 'info',
      data: {
        duration,
        ...metadata,
      },
    });

    // Alert on slow operations
    if (duration > 2000) {
      this.captureMessage(
        `Slow operation: ${metricName} took ${duration}ms`,
        'warning'
      );
    }
  }

  /**
   * Track API call
   */
  trackAPICall(
    endpoint: string,
    method: string,
    statusCode: number,
    duration: number
  ) {
    if (!this.isEnabled()) return;

    const isError = statusCode >= 400;
    const level = isError ? 'error' : 'info';

    Sentry.addBreadcrumb({
      category: 'api',
      message: `${method} ${endpoint}`,
      level,
      data: {
        statusCode,
        duration,
      },
    });

    // Capture API errors
    if (isError) {
      this.captureMessage(
        `API Error: ${method} ${endpoint} returned ${statusCode}`,
        'error'
      );
    }
  }

  /**
   * Wrap component with error boundary
   */
  wrapComponent<P extends object>(
    Component: React.ComponentType<P>,
    componentName?: string
  ): React.ComponentType<P> {
    if (!this.isEnabled()) return Component;

    return Sentry.wrap(Component) as React.ComponentType<P>;
  }

  /**
   * Private: Check if monitoring should be enabled
   */
  private shouldEnable(): boolean {
    if (this.config.enabled) return true;
    if (__DEV__ && this.config.enableInDev) return true;
    return false;
  }

  /**
   * Private: Check if monitoring is enabled
   */
  private isEnabled(): boolean {
    return this.isInitialized && this.shouldEnable();
  }

  /**
   * Private: Filter out noisy errors
   */
  private shouldFilterError(event: any, hint: any): boolean {
    const error = hint?.originalException;

    if (!error) return false;

    // Filter out network errors in dev
    if (__DEV__ && error.message?.includes('Network request failed')) {
      return true;
    }

    // Filter out expected errors
    const ignoredErrors = [
      'Aborted',
      'cancelled',
      'Network request failed',
      'Failed to fetch',
    ];

    return ignoredErrors.some(ignored =>
      error.message?.toLowerCase().includes(ignored.toLowerCase())
    );
  }

  /**
   * Private: Enrich event with additional context
   */
  private enrichEvent(event: any): any {
    // Add timestamp
    event.timestamp = Date.now();

    // Add app version
    event.release = `flow-app@${process.env.APP_VERSION || '1.0.0'}`;

    return event;
  }
}

// Singleton instance
export const monitoring = new MonitoringService();

// Export types
export type { MonitoringConfig, UserContext, AppContext };

// HOC for wrapping components
export function withMonitoring<P extends object>(
  Component: React.ComponentType<P>,
  componentName?: string
) {
  return monitoring.wrapComponent(Component, componentName);
}

/**
 * React hook for tracking component lifecycle
 */
import { useEffect } from 'react';

export function useMonitoring(componentName: string) {
  useEffect(() => {
    const startTime = performance.now();

    monitoring.addBreadcrumb({
      category: 'component',
      message: `${componentName} mounted`,
      level: 'info',
    });

    return () => {
      const duration = performance.now() - startTime;
      monitoring.trackPerformance(`${componentName} mount`, duration);
    };
  }, [componentName]);

  return {
    trackEvent: monitoring.trackEvent.bind(monitoring),
    captureError: monitoring.captureError.bind(monitoring),
  };
}

/**
 * Global error handler setup
 */
export function setupGlobalErrorHandlers() {
  // Handle React errors
  const originalConsoleError = console.error;
  console.error = (...args) => {
    const error = args[0];
    if (error instanceof Error) {
      monitoring.captureError(error, { severity: 'error' });
    }
    originalConsoleError(...args);
  };

  // Handle unhandled promise rejections
  if (typeof window !== 'undefined') {
    window.addEventListener('unhandledrejection', (event) => {
      monitoring.captureError(
        new Error(`Unhandled Promise: ${event.reason}`),
        { severity: 'error' }
      );
    });
  }

  console.log('✅ Global error handlers set up');
}
