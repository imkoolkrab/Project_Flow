// useTimer Hook Tests
// Tests for core timer functionality

import { renderHook, act } from '@testing-library/react-native';
import { useTimer, usePomodoro, useBreakTimer } from '../../hooks/useTimer';

// Mock react-native
jest.mock('react-native', () => ({
  AppState: {
    currentState: 'active',
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
  Vibration: {
    vibrate: jest.fn(),
  },
}));

// Mock background timer
jest.mock('react-native-background-timer', () => ({
  setInterval: jest.fn((cb, ms) => {
    return setInterval(cb, ms);
  }),
  clearInterval: jest.fn((id) => {
    clearInterval(id);
  }),
  setTimeout: jest.fn((cb, ms) => setTimeout(cb, ms)),
  clearTimeout: jest.fn((id) => clearTimeout(id)),
}));

// Mock haptics
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy',
  },
  NotificationFeedbackType: {
    Success: 'success',
    Warning: 'warning',
    Error: 'error',
  },
}));

describe('useTimer', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should initialize with default values', () => {
    const { result } = renderHook(() => useTimer({ duration: 25 * 60 }));

    expect(result.current.timeRemaining).toBe(25 * 60);
    expect(result.current.isRunning).toBe(false);
    expect(result.current.isPaused).toBe(false);
    expect(result.current.progress).toBe(0);
  });

  it('should start timer', () => {
    const { result } = renderHook(() => useTimer({ duration: 25 * 60 }));

    act(() => {
      result.current.start();
    });

    expect(result.current.isRunning).toBe(true);
    expect(result.current.isPaused).toBe(false);
  });

  it('should count down when running', () => {
    const { result } = renderHook(() => useTimer({ duration: 25 * 60 }));

    act(() => {
      result.current.start();
    });

    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(result.current.timeRemaining).toBe(25 * 60 - 1);
  });

  it('should pause timer', () => {
    const { result } = renderHook(() => useTimer({ duration: 25 * 60 }));

    act(() => {
      result.current.start();
    });

    act(() => {
      jest.advanceTimersByTime(5000);
    });

    act(() => {
      result.current.pause();
    });

    expect(result.current.isRunning).toBe(false);
    expect(result.current.isPaused).toBe(true);
    expect(result.current.timeRemaining).toBe(25 * 60 - 5);
  });

  it('should resume timer after pause', () => {
    const { result } = renderHook(() => useTimer({ duration: 25 * 60 }));

    act(() => {
      result.current.start();
    });

    act(() => {
      jest.advanceTimersByTime(5000);
      result.current.pause();
    });

    const pausedTime = result.current.timeRemaining;

    act(() => {
      result.current.resume();
    });

    act(() => {
      jest.advanceTimersByTime(5000);
    });

    expect(result.current.timeRemaining).toBe(pausedTime - 5);
    expect(result.current.isRunning).toBe(true);
  });

  it('should reset timer', () => {
    const { result } = renderHook(() => useTimer({ duration: 25 * 60 }));

    act(() => {
      result.current.start();
    });

    act(() => {
      jest.advanceTimersByTime(10000);
    });

    act(() => {
      result.current.reset();
    });

    expect(result.current.timeRemaining).toBe(25 * 60);
    expect(result.current.isRunning).toBe(false);
    expect(result.current.progress).toBe(0);
  });

  it('should calculate progress correctly', () => {
    const { result } = renderHook(() => useTimer({ duration: 100 }));

    act(() => {
      result.current.start();
    });

    act(() => {
      jest.advanceTimersByTime(25000);
    });

    expect(result.current.progress).toBe(0.25);

    act(() => {
      jest.advanceTimersByTime(25000);
    });

    expect(result.current.progress).toBe(0.5);
  });

  it('should call onComplete when timer ends', () => {
    const onComplete = jest.fn();
    const { result } = renderHook(() =>
      useTimer({ duration: 5, onComplete })
    );

    act(() => {
      result.current.start();
    });

    act(() => {
      jest.advanceTimersByTime(5000);
    });

    expect(onComplete).toHaveBeenCalled();
    expect(result.current.isRunning).toBe(false);
  });

  it('should call onTick callback', () => {
    const onTick = jest.fn();
    const { result } = renderHook(() =>
      useTimer({ duration: 25 * 60, onTick })
    );

    act(() => {
      result.current.start();
    });

    act(() => {
      jest.advanceTimersByTime(3000);
    });

    expect(onTick).toHaveBeenCalledTimes(3);
  });

  it('should format time correctly', () => {
    const { result } = renderHook(() => useTimer({ duration: 90 }));

    expect(result.current.formattedTime).toBe('01:30');

    act(() => {
      result.current.start();
    });

    act(() => {
      jest.advanceTimersByTime(30000);
    });

    expect(result.current.formattedTime).toBe('01:00');
  });

  it('should add extra time', () => {
    const { result } = renderHook(() => useTimer({ duration: 25 * 60 }));

    act(() => {
      result.current.start();
    });

    act(() => {
      jest.advanceTimersByTime(60000);
    });

    act(() => {
      result.current.addTime(5 * 60);
    });

    expect(result.current.timeRemaining).toBe(25 * 60 - 60 + 5 * 60);
  });
});

describe('usePomodoro', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should initialize with work session', () => {
    const { result } = renderHook(() => usePomodoro());

    expect(result.current.sessionType).toBe('work');
    expect(result.current.sessionsCompleted).toBe(0);
    expect(result.current.currentCycle).toBe(1);
  });

  it('should switch to short break after work session', () => {
    const { result } = renderHook(() =>
      usePomodoro({
        workDuration: 5,
        shortBreakDuration: 2,
        longBreakDuration: 5,
        sessionsBeforeLongBreak: 4,
      })
    );

    act(() => {
      result.current.start();
    });

    act(() => {
      jest.advanceTimersByTime(5000);
    });

    expect(result.current.sessionType).toBe('shortBreak');
    expect(result.current.sessionsCompleted).toBe(1);
  });

  it('should switch to long break after 4 work sessions', () => {
    const { result } = renderHook(() =>
      usePomodoro({
        workDuration: 2,
        shortBreakDuration: 1,
        longBreakDuration: 3,
        sessionsBeforeLongBreak: 4,
      })
    );

    // Complete 4 work sessions with breaks
    for (let i = 0; i < 4; i++) {
      act(() => {
        result.current.start();
      });

      // Work session
      act(() => {
        jest.advanceTimersByTime(2000);
      });

      if (i < 3) {
        // Short break
        act(() => {
          result.current.start();
        });
        act(() => {
          jest.advanceTimersByTime(1000);
        });
      }
    }

    expect(result.current.sessionType).toBe('longBreak');
    expect(result.current.sessionsCompleted).toBe(4);
  });

  it('should track total focus time', () => {
    const { result } = renderHook(() =>
      usePomodoro({ workDuration: 10 })
    );

    act(() => {
      result.current.start();
    });

    act(() => {
      jest.advanceTimersByTime(10000);
    });

    expect(result.current.totalFocusTime).toBe(10);
  });

  it('should skip current session', () => {
    const { result } = renderHook(() =>
      usePomodoro({ workDuration: 25 * 60 })
    );

    act(() => {
      result.current.start();
    });

    act(() => {
      result.current.skip();
    });

    expect(result.current.sessionType).toBe('shortBreak');
  });

  it('should reset entire cycle', () => {
    const { result } = renderHook(() =>
      usePomodoro({ workDuration: 5 })
    );

    act(() => {
      result.current.start();
    });

    act(() => {
      jest.advanceTimersByTime(5000);
    });

    act(() => {
      result.current.resetCycle();
    });

    expect(result.current.sessionType).toBe('work');
    expect(result.current.sessionsCompleted).toBe(0);
    expect(result.current.currentCycle).toBe(1);
  });
});

describe('useBreakTimer', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should initialize with break duration', () => {
    const { result } = renderHook(() => useBreakTimer({ duration: 5 * 60 }));

    expect(result.current.timeRemaining).toBe(5 * 60);
    expect(result.current.breakType).toBe('short');
  });

  it('should suggest activity during break', () => {
    const { result } = renderHook(() => useBreakTimer({ duration: 5 * 60 }));

    expect(result.current.suggestedActivity).toBeDefined();
    expect(typeof result.current.suggestedActivity).toBe('string');
  });

  it('should track break streak', () => {
    const { result } = renderHook(() =>
      useBreakTimer({ duration: 2, trackStreak: true })
    );

    act(() => {
      result.current.start();
    });

    act(() => {
      jest.advanceTimersByTime(2000);
    });

    expect(result.current.breakStreak).toBe(1);
  });

  it('should provide stretch reminders', () => {
    const { result } = renderHook(() =>
      useBreakTimer({ duration: 5 * 60, enableStretchReminders: true })
    );

    act(() => {
      result.current.start();
    });

    act(() => {
      jest.advanceTimersByTime(60000);
    });

    expect(result.current.stretchReminder).toBeDefined();
  });

  it('should calculate calories burned estimate', () => {
    const { result } = renderHook(() =>
      useBreakTimer({ duration: 5 * 60, activityType: 'walk' })
    );

    act(() => {
      result.current.start();
    });

    act(() => {
      jest.advanceTimersByTime(5 * 60 * 1000);
    });

    expect(result.current.caloriesBurned).toBeGreaterThan(0);
  });
});
