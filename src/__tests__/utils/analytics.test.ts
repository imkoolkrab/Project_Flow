// Analytics Utils Tests
// Tests for focus analytics and statistics calculations

import {
  calculateFocusScore,
  calculateStreak,
  getProductivityTrend,
  analyzeFocusPatterns,
  generateWeeklyReport,
  calculateOptimalSessionLength,
  detectFocusPeakHours,
  computeSessionStats,
} from '../../utils/analytics';

describe('calculateFocusScore', () => {
  it('should return 100 for perfect session', () => {
    const session = {
      plannedDuration: 25,
      actualDuration: 25,
      distractions: 0,
      completed: true,
    };

    expect(calculateFocusScore(session)).toBe(100);
  });

  it('should reduce score for distractions', () => {
    const session = {
      plannedDuration: 25,
      actualDuration: 25,
      distractions: 3,
      completed: true,
    };

    const score = calculateFocusScore(session);
    expect(score).toBeLessThan(100);
    expect(score).toBeGreaterThan(70);
  });

  it('should reduce score for incomplete sessions', () => {
    const session = {
      plannedDuration: 25,
      actualDuration: 15,
      distractions: 0,
      completed: false,
    };

    const score = calculateFocusScore(session);
    expect(score).toBeLessThan(100);
  });

  it('should handle overtime sessions', () => {
    const session = {
      plannedDuration: 25,
      actualDuration: 30,
      distractions: 0,
      completed: true,
    };

    const score = calculateFocusScore(session);
    expect(score).toBeGreaterThanOrEqual(100);
  });

  it('should return 0 for zero duration', () => {
    const session = {
      plannedDuration: 25,
      actualDuration: 0,
      distractions: 0,
      completed: false,
    };

    expect(calculateFocusScore(session)).toBe(0);
  });

  it('should weight completion heavily', () => {
    const completedSession = {
      plannedDuration: 25,
      actualDuration: 20,
      distractions: 2,
      completed: true,
    };

    const incompleteSession = {
      plannedDuration: 25,
      actualDuration: 20,
      distractions: 0,
      completed: false,
    };

    expect(calculateFocusScore(completedSession)).toBeGreaterThan(
      calculateFocusScore(incompleteSession)
    );
  });
});

describe('calculateStreak', () => {
  it('should return 0 for no sessions', () => {
    expect(calculateStreak([])).toBe(0);
  });

  it('should return 1 for single session today', () => {
    const today = new Date().toISOString().split('T')[0];
    const sessions = [{ date: today, completed: true }];

    expect(calculateStreak(sessions)).toBe(1);
  });

  it('should count consecutive days', () => {
    const today = new Date();
    const sessions = [
      { date: today.toISOString().split('T')[0], completed: true },
      {
        date: new Date(today.getTime() - 86400000).toISOString().split('T')[0],
        completed: true,
      },
      {
        date: new Date(today.getTime() - 172800000).toISOString().split('T')[0],
        completed: true,
      },
    ];

    expect(calculateStreak(sessions)).toBe(3);
  });

  it('should break streak on missed day', () => {
    const today = new Date();
    const sessions = [
      { date: today.toISOString().split('T')[0], completed: true },
      // Missing yesterday
      {
        date: new Date(today.getTime() - 172800000).toISOString().split('T')[0],
        completed: true,
      },
    ];

    expect(calculateStreak(sessions)).toBe(1);
  });

  it('should not count incomplete sessions', () => {
    const today = new Date();
    const sessions = [
      { date: today.toISOString().split('T')[0], completed: false },
      {
        date: new Date(today.getTime() - 86400000).toISOString().split('T')[0],
        completed: true,
      },
    ];

    expect(calculateStreak(sessions)).toBe(0);
  });

  it('should handle multiple sessions per day', () => {
    const today = new Date();
    const sessions = [
      { date: today.toISOString().split('T')[0], completed: true },
      { date: today.toISOString().split('T')[0], completed: true },
      { date: today.toISOString().split('T')[0], completed: true },
    ];

    expect(calculateStreak(sessions)).toBe(1);
  });
});

describe('getProductivityTrend', () => {
  it('should return "improving" for increasing scores', () => {
    const scores = [60, 65, 70, 75, 80];
    expect(getProductivityTrend(scores)).toBe('improving');
  });

  it('should return "declining" for decreasing scores', () => {
    const scores = [80, 75, 70, 65, 60];
    expect(getProductivityTrend(scores)).toBe('declining');
  });

  it('should return "stable" for flat scores', () => {
    const scores = [75, 76, 74, 75, 76];
    expect(getProductivityTrend(scores)).toBe('stable');
  });

  it('should return "stable" for insufficient data', () => {
    const scores = [75];
    expect(getProductivityTrend(scores)).toBe('stable');
  });

  it('should handle empty array', () => {
    expect(getProductivityTrend([])).toBe('stable');
  });

  it('should calculate correct trend percentage', () => {
    const scores = [50, 60, 70, 80];
    const result = getProductivityTrend(scores, { includePercentage: true });

    expect(result.trend).toBe('improving');
    expect(result.percentage).toBeCloseTo(60, 0); // 60% improvement
  });
});

describe('analyzeFocusPatterns', () => {
  const mockSessions = [
    { hour: 9, score: 85, duration: 25, type: 'deep_work' },
    { hour: 9, score: 90, duration: 25, type: 'deep_work' },
    { hour: 10, score: 88, duration: 50, type: 'deep_work' },
    { hour: 14, score: 70, duration: 25, type: 'creative' },
    { hour: 15, score: 65, duration: 25, type: 'admin' },
    { hour: 21, score: 60, duration: 25, type: 'learning' },
  ];

  it('should identify peak hour', () => {
    const patterns = analyzeFocusPatterns(mockSessions);
    expect(patterns.peakHour).toBe(9);
  });

  it('should identify worst hour', () => {
    const patterns = analyzeFocusPatterns(mockSessions);
    expect(patterns.worstHour).toBe(21);
  });

  it('should calculate average score by hour', () => {
    const patterns = analyzeFocusPatterns(mockSessions);
    expect(patterns.hourlyAverages[9]).toBeCloseTo(87.5, 1);
  });

  it('should identify preferred focus type', () => {
    const patterns = analyzeFocusPatterns(mockSessions);
    expect(patterns.preferredFocusType).toBe('deep_work');
  });

  it('should calculate optimal session duration', () => {
    const patterns = analyzeFocusPatterns(mockSessions);
    expect(patterns.optimalDuration).toBeGreaterThan(0);
  });

  it('should identify morning/afternoon/evening preference', () => {
    const patterns = analyzeFocusPatterns(mockSessions);
    expect(patterns.timePreference).toBe('morning');
  });

  it('should handle empty sessions', () => {
    const patterns = analyzeFocusPatterns([]);
    expect(patterns.peakHour).toBeNull();
    expect(patterns.worstHour).toBeNull();
  });
});

describe('generateWeeklyReport', () => {
  const mockWeekData = {
    sessions: [
      { date: '2024-01-15', duration: 120, score: 85 },
      { date: '2024-01-16', duration: 90, score: 80 },
      { date: '2024-01-17', duration: 150, score: 90 },
      { date: '2024-01-18', duration: 60, score: 75 },
      { date: '2024-01-19', duration: 180, score: 88 },
    ],
    previousWeek: {
      totalMinutes: 500,
      averageScore: 78,
    },
  };

  it('should calculate total focus time', () => {
    const report = generateWeeklyReport(mockWeekData);
    expect(report.totalMinutes).toBe(600);
  });

  it('should calculate average score', () => {
    const report = generateWeeklyReport(mockWeekData);
    expect(report.averageScore).toBeCloseTo(83.6, 1);
  });

  it('should compare to previous week', () => {
    const report = generateWeeklyReport(mockWeekData);
    expect(report.comparison.minutesChange).toBe(100);
    expect(report.comparison.scoreChange).toBeCloseTo(5.6, 1);
  });

  it('should identify best day', () => {
    const report = generateWeeklyReport(mockWeekData);
    expect(report.bestDay.date).toBe('2024-01-19');
    expect(report.bestDay.minutes).toBe(180);
  });

  it('should count active days', () => {
    const report = generateWeeklyReport(mockWeekData);
    expect(report.activeDays).toBe(5);
  });

  it('should generate insights', () => {
    const report = generateWeeklyReport(mockWeekData);
    expect(report.insights).toBeInstanceOf(Array);
    expect(report.insights.length).toBeGreaterThan(0);
  });

  it('should calculate daily average', () => {
    const report = generateWeeklyReport(mockWeekData);
    expect(report.dailyAverage).toBe(120);
  });
});

describe('calculateOptimalSessionLength', () => {
  it('should return 25 for beginners', () => {
    const history = [
      { duration: 25, score: 70, completed: true },
      { duration: 25, score: 75, completed: true },
    ];

    const optimal = calculateOptimalSessionLength(history);
    expect(optimal).toBe(25);
  });

  it('should suggest longer sessions for high performers', () => {
    const history = Array(20).fill({
      duration: 25,
      score: 95,
      completed: true,
    });

    const optimal = calculateOptimalSessionLength(history);
    expect(optimal).toBeGreaterThan(25);
  });

  it('should suggest shorter sessions for struggling users', () => {
    const history = [
      { duration: 50, score: 50, completed: false },
      { duration: 50, score: 55, completed: false },
      { duration: 50, score: 45, completed: false },
    ];

    const optimal = calculateOptimalSessionLength(history);
    expect(optimal).toBeLessThan(50);
  });

  it('should cap at 90 minutes', () => {
    const history = Array(50).fill({
      duration: 90,
      score: 100,
      completed: true,
    });

    const optimal = calculateOptimalSessionLength(history);
    expect(optimal).toBeLessThanOrEqual(90);
  });

  it('should floor at 15 minutes', () => {
    const history = Array(10).fill({
      duration: 15,
      score: 30,
      completed: false,
    });

    const optimal = calculateOptimalSessionLength(history);
    expect(optimal).toBeGreaterThanOrEqual(15);
  });
});

describe('detectFocusPeakHours', () => {
  it('should return top 3 peak hours', () => {
    const sessions = [
      { hour: 9, score: 95 },
      { hour: 10, score: 90 },
      { hour: 11, score: 88 },
      { hour: 14, score: 70 },
      { hour: 15, score: 65 },
    ];

    const peaks = detectFocusPeakHours(sessions);
    expect(peaks).toEqual([9, 10, 11]);
  });

  it('should handle ties by recency', () => {
    const sessions = [
      { hour: 9, score: 90, date: '2024-01-14' },
      { hour: 14, score: 90, date: '2024-01-15' },
    ];

    const peaks = detectFocusPeakHours(sessions);
    expect(peaks[0]).toBe(14);
  });

  it('should require minimum sessions for confidence', () => {
    const sessions = [{ hour: 9, score: 100 }];

    const peaks = detectFocusPeakHours(sessions, { minSessions: 3 });
    expect(peaks).toEqual([]);
  });
});

describe('computeSessionStats', () => {
  const sessions = [
    { duration: 25, score: 80, completed: true, type: 'deep_work' },
    { duration: 50, score: 90, completed: true, type: 'deep_work' },
    { duration: 25, score: 70, completed: false, type: 'creative' },
    { duration: 25, score: 85, completed: true, type: 'learning' },
  ];

  it('should calculate total minutes', () => {
    const stats = computeSessionStats(sessions);
    expect(stats.totalMinutes).toBe(125);
  });

  it('should calculate completion rate', () => {
    const stats = computeSessionStats(sessions);
    expect(stats.completionRate).toBe(75);
  });

  it('should calculate average score', () => {
    const stats = computeSessionStats(sessions);
    expect(stats.averageScore).toBe(81.25);
  });

  it('should count by type', () => {
    const stats = computeSessionStats(sessions);
    expect(stats.byType.deep_work).toBe(2);
    expect(stats.byType.creative).toBe(1);
    expect(stats.byType.learning).toBe(1);
  });

  it('should find longest session', () => {
    const stats = computeSessionStats(sessions);
    expect(stats.longestSession).toBe(50);
  });

  it('should calculate completed minutes only', () => {
    const stats = computeSessionStats(sessions);
    expect(stats.completedMinutes).toBe(100);
  });
});
