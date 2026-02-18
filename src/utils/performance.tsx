/**
 * Performance Monitoring Utilities
 * FAANG-Level Performance Tracking
 *
 * Usage:
 * 1. Wrap screens with ProfiledScreen to track render times
 * 2. Use measureAsync to track async operations
 * 3. Check console for slow operations (> 16ms = below 60 FPS)
 */

import React, { Profiler, ProfilerOnRenderCallback } from 'react';

interface PerformanceMetrics {
  renderTimes: Map<string, number[]>;
  averages: Map<string, number>;
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics = {
    renderTimes: new Map(),
    averages: new Map(),
  };

  /**
   * Track component render time
   */
  trackRender(id: string, phase: string, actualDuration: number) {
    // Store render time
    if (!this.metrics.renderTimes.has(id)) {
      this.metrics.renderTimes.set(id, []);
    }
    this.metrics.renderTimes.get(id)!.push(actualDuration);

    // Keep only last 100 renders
    const times = this.metrics.renderTimes.get(id)!;
    if (times.length > 100) {
      times.shift();
    }

    // Calculate average
    const avg = times.reduce((sum, t) => sum + t, 0) / times.length;
    this.metrics.averages.set(id, avg);

    // Warn about slow renders
    if (actualDuration > 16) {
      console.warn(
        `⚠️ Slow render: ${id} (${phase}) took ${actualDuration.toFixed(2)}ms ` +
        `(avg: ${avg.toFixed(2)}ms over ${times.length} renders)`
      );
    }
  }

  /**
   * Measure async operation time
   */
  async measureAsync<T>(
    name: string,
    operation: () => Promise<T>,
    warnThreshold = 100
  ): Promise<T> {
    const start = performance.now();

    try {
      const result = await operation();
      const duration = performance.now() - start;

      if (duration > warnThreshold) {
        console.warn(
          `⚠️ Slow async operation: ${name} took ${duration.toFixed(2)}ms`
        );
      } else if (__DEV__) {
        console.log(`✅ ${name}: ${duration.toFixed(2)}ms`);
      }

      return result;
    } catch (error) {
      const duration = performance.now() - start;
      console.error(
        `❌ Failed async operation: ${name} after ${duration.toFixed(2)}ms`,
        error
      );
      throw error;
    }
  }

  /**
   * Get performance report
   */
  getReport() {
    const report: Record<string, any> = {};

    this.metrics.averages.forEach((avg, id) => {
      const times = this.metrics.renderTimes.get(id)!;
      const max = Math.max(...times);
      const min = Math.min(...times);

      report[id] = {
        avgRenderTime: avg.toFixed(2) + 'ms',
        maxRenderTime: max.toFixed(2) + 'ms',
        minRenderTime: min.toFixed(2) + 'ms',
        sampleSize: times.length,
        health: avg < 16 ? '✅ Excellent' : avg < 32 ? '⚠️ Acceptable' : '❌ Needs optimization',
      };
    });

    return report;
  }

  /**
   * Log performance report
   */
  logReport() {
    console.table(this.getReport());
  }
}

export const perfMonitor = new PerformanceMonitor();

/**
 * React Profiler callback
 * Tracks render times and warns about slow renders
 */
export const logRenderTime: ProfilerOnRenderCallback = (
  id,
  phase,
  actualDuration,
  baseDuration,
  startTime,
  commitTime
) => {
  perfMonitor.trackRender(id, phase, actualDuration);
};

/**
 * Profiled Screen Component
 * Wraps screens with React Profiler for performance tracking
 *
 * @example
 * export default function HomeScreen() {
 *   return (
 *     <ProfiledScreen id="HomeScreen">
 *       {* Your content *}
 *     </ProfiledScreen>
 *   );
 * }
 */
export function ProfiledScreen({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  return (
    <Profiler id={id} onRender={logRenderTime}>
      {children}
    </Profiler>
  );
}

/**
 * Hook to track navigation performance
 * Measures time between screen mount and ready
 *
 * @example
 * function MyScreen() {
 *   const markReady = useNavigationPerformance('MyScreen');
 *
 *   useEffect(() => {
 *     // After data loaded
 *     markReady();
 *   }, [data]);
 * }
 */
export function useNavigationPerformance(screenName: string) {
  const startTime = React.useRef(performance.now());

  return React.useCallback(() => {
    const duration = performance.now() - startTime.current;

    if (duration > 500) {
      console.warn(
        `⚠️ Slow navigation: ${screenName} took ${duration.toFixed(2)}ms to become interactive`
      );
    } else if (__DEV__) {
      console.log(
        `✅ Navigation to ${screenName}: ${duration.toFixed(2)}ms`
      );
    }
  }, [screenName]);
}

/**
 * Measure component mount time
 * Useful for debugging slow initial renders
 *
 * @example
 * function HeavyComponent() {
 *   useMountTime('HeavyComponent');
 *   // ...
 * }
 */
export function useMountTime(componentName: string) {
  React.useEffect(() => {
    const mountTime = performance.now();

    return () => {
      const unmountTime = performance.now();
      const lifespan = unmountTime - mountTime;

      if (__DEV__) {
        console.log(
          `🔄 ${componentName} lifespan: ${lifespan.toFixed(2)}ms`
        );
      }
    };
  }, [componentName]);
}

/**
 * Batch performance logger
 * Call this in development to see performance report
 *
 * @example
 * // In App.tsx or any screen
 * if (__DEV__) {
 *   setTimeout(() => {
 *     logPerformanceReport();
 *   }, 10000); // After 10 seconds
 * }
 */
export function logPerformanceReport() {
  console.log('\n📊 Performance Report\n');
  perfMonitor.logReport();
}

// Export for direct use
export { perfMonitor };
