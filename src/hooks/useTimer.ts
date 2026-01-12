import { useState, useEffect, useRef, useCallback } from 'react';

interface UseTimerOptions {
  initialTime: number;
  onComplete?: () => void;
  onTick?: (timeLeft: number) => void;
}

interface UseTimerReturn {
  time: number;
  isRunning: boolean;
  isPaused: boolean;
  progress: number;
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  stop: () => void;
}

export function useTimer({
  initialTime,
  onComplete,
  onTick,
}: UseTimerOptions): UseTimerReturn {
  const [time, setTime] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const initialTimeRef = useRef(initialTime);
  const onCompleteRef = useRef(onComplete);
  const onTickRef = useRef(onTick);
  const hasCompletedRef = useRef(false);

  // Date-based timing to prevent drift
  const endTimeRef = useRef<number>(0);
  const pausedTimeRemainingRef = useRef<number>(0);
  const lastTickTimeRef = useRef<number>(0);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  useEffect(() => {
    if (!isRunning) {
      setTime(initialTime);
      initialTimeRef.current = initialTime;
      hasCompletedRef.current = false;
    }
  }, [initialTime, isRunning]);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isRunning || isPaused) {
      clearTimer();
      return;
    }

    // Use Date-based timing for accuracy
    const tick = () => {
      const now = Date.now();
      const remaining = Math.max(0, Math.ceil((endTimeRef.current - now) / 1000));

      // Only update if time changed (prevents unnecessary re-renders)
      if (remaining !== lastTickTimeRef.current) {
        lastTickTimeRef.current = remaining;
        setTime(remaining);

        // Call onTick
        if (onTickRef.current) {
          onTickRef.current(remaining);
        }

        if (remaining <= 0) {
          clearTimer();
          setIsRunning(false);
          setIsPaused(false);

          if (!hasCompletedRef.current && onCompleteRef.current) {
            hasCompletedRef.current = true;
            setTimeout(() => {
              onCompleteRef.current?.();
            }, 50);
          }
        }
      }
    };

    // Run immediately, then every 100ms for smooth updates without drift
    tick();
    intervalRef.current = setInterval(tick, 100);

    return () => clearTimer();
  }, [isRunning, isPaused, clearTimer]);

  const start = useCallback(() => {
    hasCompletedRef.current = false;
    const now = Date.now();
    endTimeRef.current = now + initialTimeRef.current * 1000;
    lastTickTimeRef.current = initialTimeRef.current;
    setTime(initialTimeRef.current);
    setIsRunning(true);
    setIsPaused(false);
  }, []);

  const pause = useCallback(() => {
    if (isRunning && !isPaused) {
      // Store remaining time when pausing
      pausedTimeRemainingRef.current = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setIsPaused(true);
    }
  }, [isRunning, isPaused]);

  const resume = useCallback(() => {
    if (isRunning && isPaused) {
      // Recalculate end time based on remaining time
      endTimeRef.current = Date.now() + pausedTimeRemainingRef.current * 1000;
      setIsPaused(false);
    }
  }, [isRunning, isPaused]);

  const reset = useCallback(() => {
    clearTimer();
    hasCompletedRef.current = false;
    endTimeRef.current = 0;
    pausedTimeRemainingRef.current = 0;
    lastTickTimeRef.current = 0;
    setIsRunning(false);
    setIsPaused(false);
    setTime(initialTimeRef.current);
  }, [clearTimer]);

  const stop = useCallback(() => {
    clearTimer();
    hasCompletedRef.current = false;
    endTimeRef.current = 0;
    pausedTimeRemainingRef.current = 0;
    lastTickTimeRef.current = 0;
    setIsRunning(false);
    setIsPaused(false);
    setTime(initialTimeRef.current);
  }, [clearTimer]);

  const progress = initialTimeRef.current > 0
    ? (initialTimeRef.current - time) / initialTimeRef.current
    : 0;

  return {
    time,
    isRunning,
    isPaused,
    progress,
    start,
    pause,
    resume,
    reset,
    stop,
  };
}
