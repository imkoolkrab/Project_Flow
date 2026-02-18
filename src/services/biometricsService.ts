/**
 * Biometrics Service - Deep Focus with physiological monitoring
 *
 * Features:
 * - HealthKit/Google Fit integration
 * - Heart Rate Variability (HRV) tracking
 * - Stress detection during sessions
 * - Optimal break timing based on fatigue
 * - Sleep quality → focus prediction
 * - Breathing exercise guidance
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Biometric data types
export interface HeartRateData {
  bpm: number;
  timestamp: Date;
  source: 'watch' | 'phone' | 'external';
}

export interface HRVData {
  sdnn: number; // Standard deviation of NN intervals (ms)
  rmssd: number; // Root mean square of successive differences
  timestamp: Date;
  quality: 'good' | 'fair' | 'poor';
}

export interface StressLevel {
  level: number; // 0-100
  category: 'relaxed' | 'normal' | 'elevated' | 'high' | 'very_high';
  confidence: number;
  factors: string[];
}

export interface FatigueIndicator {
  level: number; // 0-100
  needsBreak: boolean;
  suggestedBreakDuration: number; // minutes
  focusCapacityRemaining: number; // estimated minutes
}

export interface SleepData {
  duration: number; // hours
  quality: number; // 0-100
  deepSleepPercent: number;
  remSleepPercent: number;
  awakenings: number;
  date: string;
}

export interface BiometricSession {
  sessionId: string;
  startTime: Date;
  endTime?: Date;
  heartRateSamples: HeartRateData[];
  hrvSamples: HRVData[];
  stressLevels: StressLevel[];
  averageHeartRate: number;
  heartRateVariability: number;
  peakStressTime?: Date;
  flowStateDetected: boolean;
  flowStateDuration: number; // minutes
}

export interface FocusPrediction {
  optimalFocusDuration: number; // minutes
  expectedFlowProbability: number; // 0-1
  recommendedStartTime?: Date;
  factors: {
    sleepQuality: number;
    restingHR: number;
    hrvBaseline: number;
    timeOfDay: number;
  };
  confidence: number;
}

export interface BreathingExercise {
  id: string;
  name: string;
  description: string;
  pattern: {
    inhale: number; // seconds
    hold: number;
    exhale: number;
    holdEmpty: number;
  };
  duration: number; // total minutes
  purpose: 'pre_focus' | 'stress_relief' | 'energy_boost' | 'wind_down';
  icon: string;
}

// Breathing exercise library
export const BREATHING_EXERCISES: BreathingExercise[] = [
  {
    id: 'box_breathing',
    name: 'Box Breathing',
    description: 'Navy SEAL technique for calm focus',
    pattern: { inhale: 4, hold: 4, exhale: 4, holdEmpty: 4 },
    duration: 4,
    purpose: 'pre_focus',
    icon: '⬜',
  },
  {
    id: '478_breathing',
    name: '4-7-8 Relaxing Breath',
    description: 'Dr. Weil\'s calming technique',
    pattern: { inhale: 4, hold: 7, exhale: 8, holdEmpty: 0 },
    duration: 5,
    purpose: 'stress_relief',
    icon: '🌊',
  },
  {
    id: 'energizing_breath',
    name: 'Energizing Breath',
    description: 'Quick breaths to boost alertness',
    pattern: { inhale: 2, hold: 0, exhale: 2, holdEmpty: 0 },
    duration: 2,
    purpose: 'energy_boost',
    icon: '⚡',
  },
  {
    id: 'coherent_breathing',
    name: 'Coherent Breathing',
    description: 'Balanced breathing for HRV optimization',
    pattern: { inhale: 5, hold: 0, exhale: 5, holdEmpty: 0 },
    duration: 5,
    purpose: 'pre_focus',
    icon: '💚',
  },
  {
    id: 'resonant_breathing',
    name: 'Resonant Breathing',
    description: 'Optimize heart-brain coherence',
    pattern: { inhale: 6, hold: 0, exhale: 6, holdEmpty: 0 },
    duration: 6,
    purpose: 'pre_focus',
    icon: '💜',
  },
  {
    id: 'calming_breath',
    name: 'Extended Exhale',
    description: 'Activate parasympathetic system',
    pattern: { inhale: 4, hold: 2, exhale: 8, holdEmpty: 0 },
    duration: 5,
    purpose: 'wind_down',
    icon: '🍃',
  },
];

// Stress thresholds based on HRV research
const STRESS_THRESHOLDS = {
  relaxed: { hrvMin: 50, hrMax: 70 },
  normal: { hrvMin: 35, hrMax: 85 },
  elevated: { hrvMin: 25, hrMax: 95 },
  high: { hrvMin: 15, hrMax: 105 },
  veryHigh: { hrvMin: 0, hrMax: 120 },
};

// Flow state detection parameters
const FLOW_STATE_INDICATORS = {
  heartRateRange: { min: 60, max: 90 }, // Calm but engaged
  hrvMinimum: 40, // Good HRV indicates relaxed alertness
  durationMinimum: 15, // Minutes of sustained state
  stressMaximum: 40, // Low stress level
};

export class BiometricsService {
  private static SESSIONS_KEY = 'biometricSessions';
  private static SLEEP_KEY = 'sleepData';
  private static BASELINE_KEY = 'biometricBaseline';
  private static currentSession: BiometricSession | null = null;

  /**
   * Initialize biometrics monitoring for a session
   */
  static async startSession(sessionId: string): Promise<BiometricSession> {
    this.currentSession = {
      sessionId,
      startTime: new Date(),
      heartRateSamples: [],
      hrvSamples: [],
      stressLevels: [],
      averageHeartRate: 0,
      heartRateVariability: 0,
      flowStateDetected: false,
      flowStateDuration: 0,
    };

    return this.currentSession;
  }

  /**
   * Add heart rate sample
   */
  static async addHeartRateSample(bpm: number, source: HeartRateData['source'] = 'watch'): Promise<void> {
    if (!this.currentSession) return;

    const sample: HeartRateData = {
      bpm,
      timestamp: new Date(),
      source,
    };

    this.currentSession.heartRateSamples.push(sample);
    this.updateSessionMetrics();
  }

  /**
   * Add HRV sample
   */
  static async addHRVSample(sdnn: number, rmssd: number): Promise<void> {
    if (!this.currentSession) return;

    const quality = this.assessHRVQuality(sdnn, rmssd);
    const sample: HRVData = {
      sdnn,
      rmssd,
      timestamp: new Date(),
      quality,
    };

    this.currentSession.hrvSamples.push(sample);
    this.updateSessionMetrics();
  }

  /**
   * Calculate current stress level
   */
  static calculateStressLevel(): StressLevel {
    if (!this.currentSession || this.currentSession.heartRateSamples.length < 5) {
      return {
        level: 30,
        category: 'normal',
        confidence: 0.3,
        factors: ['Insufficient data'],
      };
    }

    const recentHR = this.getRecentHeartRates(10);
    const avgHR = recentHR.reduce((a, b) => a + b, 0) / recentHR.length;
    const hrVariance = this.calculateVariance(recentHR);

    const recentHRV = this.currentSession.hrvSamples.slice(-5);
    const avgHRV = recentHRV.length > 0
      ? recentHRV.reduce((a, b) => a + b.sdnn, 0) / recentHRV.length
      : 40; // Default baseline

    // Calculate stress score (0-100)
    let stressScore = 0;
    const factors: string[] = [];

    // Heart rate contribution (40% weight)
    if (avgHR > 100) {
      stressScore += 40;
      factors.push('Elevated heart rate');
    } else if (avgHR > 85) {
      stressScore += 25;
      factors.push('Slightly elevated heart rate');
    } else if (avgHR < 60) {
      stressScore += 5;
      factors.push('Very calm heart rate');
    } else {
      stressScore += 15;
    }

    // HRV contribution (35% weight) - lower HRV = higher stress
    if (avgHRV < 20) {
      stressScore += 35;
      factors.push('Very low HRV');
    } else if (avgHRV < 35) {
      stressScore += 25;
      factors.push('Below average HRV');
    } else if (avgHRV > 60) {
      stressScore += 5;
      factors.push('Excellent HRV');
    } else {
      stressScore += 15;
    }

    // Heart rate variability (variance) contribution (25% weight)
    if (hrVariance > 100) {
      stressScore += 20;
      factors.push('Unstable heart rate');
    } else if (hrVariance > 50) {
      stressScore += 15;
    } else {
      stressScore += 10;
    }

    // Determine category
    let category: StressLevel['category'];
    if (stressScore < 25) category = 'relaxed';
    else if (stressScore < 45) category = 'normal';
    else if (stressScore < 65) category = 'elevated';
    else if (stressScore < 85) category = 'high';
    else category = 'very_high';

    const stressLevel: StressLevel = {
      level: stressScore,
      category,
      confidence: Math.min(0.9, recentHR.length / 20 + recentHRV.length / 10),
      factors,
    };

    if (this.currentSession) {
      this.currentSession.stressLevels.push(stressLevel);

      // Track peak stress
      if (!this.currentSession.peakStressTime || stressScore > 70) {
        this.currentSession.peakStressTime = new Date();
      }
    }

    return stressLevel;
  }

  /**
   * Calculate fatigue indicator
   */
  static calculateFatigue(): FatigueIndicator {
    if (!this.currentSession) {
      return {
        level: 20,
        needsBreak: false,
        suggestedBreakDuration: 5,
        focusCapacityRemaining: 45,
      };
    }

    const sessionDuration = (Date.now() - this.currentSession.startTime.getTime()) / 1000 / 60; // minutes
    const stressLevels = this.currentSession.stressLevels;
    const avgStress = stressLevels.length > 0
      ? stressLevels.reduce((a, b) => a + b.level, 0) / stressLevels.length
      : 30;

    // Calculate fatigue based on duration and stress
    let fatigueLevel = 0;

    // Time-based fatigue (max 40 points)
    if (sessionDuration > 90) fatigueLevel += 40;
    else if (sessionDuration > 60) fatigueLevel += 30;
    else if (sessionDuration > 45) fatigueLevel += 20;
    else if (sessionDuration > 25) fatigueLevel += 10;

    // Stress-based fatigue (max 40 points)
    fatigueLevel += (avgStress / 100) * 40;

    // Trend-based adjustment (max 20 points)
    if (stressLevels.length >= 5) {
      const recentStress = stressLevels.slice(-5);
      const firstHalf = recentStress.slice(0, 2).reduce((a, b) => a + b.level, 0) / 2;
      const secondHalf = recentStress.slice(-2).reduce((a, b) => a + b.level, 0) / 2;
      if (secondHalf > firstHalf + 10) {
        fatigueLevel += 20; // Rising stress trend
      }
    }

    fatigueLevel = Math.min(100, fatigueLevel);

    // Determine break need
    const needsBreak = fatigueLevel > 60 || sessionDuration > 50;

    // Calculate suggested break
    let suggestedBreak = 5;
    if (fatigueLevel > 80) suggestedBreak = 20;
    else if (fatigueLevel > 60) suggestedBreak = 15;
    else if (fatigueLevel > 40) suggestedBreak = 10;

    // Estimate remaining focus capacity
    const baseCapacity = 90; // Typical max focus duration
    const usedCapacity = sessionDuration;
    const stressPenalty = (avgStress / 100) * 20;
    const focusCapacityRemaining = Math.max(0, baseCapacity - usedCapacity - stressPenalty);

    return {
      level: fatigueLevel,
      needsBreak,
      suggestedBreakDuration: suggestedBreak,
      focusCapacityRemaining,
    };
  }

  /**
   * Detect flow state
   */
  static detectFlowState(): { inFlow: boolean; duration: number; quality: number } {
    if (!this.currentSession || this.currentSession.heartRateSamples.length < 30) {
      return { inFlow: false, duration: 0, quality: 0 };
    }

    const recentHR = this.getRecentHeartRates(30);
    const avgHR = recentHR.reduce((a, b) => a + b, 0) / recentHR.length;
    const hrVariance = this.calculateVariance(recentHR);

    const recentHRV = this.currentSession.hrvSamples.slice(-10);
    const avgHRV = recentHRV.length > 0
      ? recentHRV.reduce((a, b) => a + b.sdnn, 0) / recentHRV.length
      : 0;

    const currentStress = this.currentSession.stressLevels.slice(-1)[0]?.level || 50;

    // Flow state criteria
    const hrInRange = avgHR >= FLOW_STATE_INDICATORS.heartRateRange.min &&
      avgHR <= FLOW_STATE_INDICATORS.heartRateRange.max;
    const hrvGood = avgHRV >= FLOW_STATE_INDICATORS.hrvMinimum;
    const stressLow = currentStress <= FLOW_STATE_INDICATORS.stressMaximum;
    const hrStable = hrVariance < 50;

    const inFlow = hrInRange && hrvGood && stressLow && hrStable;

    // Calculate quality (0-100)
    let quality = 0;
    if (hrInRange) quality += 25;
    if (hrvGood) quality += 25;
    if (stressLow) quality += 25;
    if (hrStable) quality += 25;

    // Track flow duration
    let flowDuration = 0;
    if (inFlow && this.currentSession) {
      // Count consecutive samples in flow state
      const samples = this.currentSession.heartRateSamples;
      for (let i = samples.length - 1; i >= 0; i--) {
        const hr = samples[i].bpm;
        if (hr >= FLOW_STATE_INDICATORS.heartRateRange.min &&
            hr <= FLOW_STATE_INDICATORS.heartRateRange.max) {
          flowDuration++;
        } else {
          break;
        }
      }
      flowDuration = Math.floor(flowDuration / 2); // Approximate minutes

      this.currentSession.flowStateDetected = true;
      this.currentSession.flowStateDuration = Math.max(
        this.currentSession.flowStateDuration,
        flowDuration
      );
    }

    return { inFlow, duration: flowDuration, quality };
  }

  /**
   * End biometric session
   */
  static async endSession(): Promise<BiometricSession | null> {
    if (!this.currentSession) return null;

    this.currentSession.endTime = new Date();
    this.updateSessionMetrics();

    // Save session
    const sessions = await this.getAllSessions();
    sessions.push(this.currentSession);

    // Keep last 100 sessions
    const trimmed = sessions.slice(-100);
    await AsyncStorage.setItem(this.SESSIONS_KEY, JSON.stringify(trimmed));

    const completedSession = this.currentSession;
    this.currentSession = null;

    return completedSession;
  }

  /**
   * Get focus prediction based on biometrics
   */
  static async getFocusPrediction(): Promise<FocusPrediction> {
    const sleepData = await this.getRecentSleep();
    const baseline = await this.getBaseline();
    const hour = new Date().getHours();

    // Sleep quality factor
    const sleepFactor = sleepData ? sleepData.quality / 100 : 0.7;

    // Time of day factor (optimal: 9-11am, 2-4pm)
    let timeOfDayFactor = 0.7;
    if ((hour >= 9 && hour <= 11) || (hour >= 14 && hour <= 16)) {
      timeOfDayFactor = 1.0;
    } else if ((hour >= 7 && hour < 9) || (hour >= 16 && hour <= 18)) {
      timeOfDayFactor = 0.85;
    } else if (hour >= 22 || hour < 6) {
      timeOfDayFactor = 0.5;
    }

    // HRV factor
    const hrvFactor = baseline.avgHRV > 50 ? 1.0 :
      baseline.avgHRV > 35 ? 0.85 :
      baseline.avgHRV > 20 ? 0.7 : 0.5;

    // Calculate optimal focus duration
    const baseDuration = 45; // minutes
    const optimalDuration = Math.round(
      baseDuration * sleepFactor * timeOfDayFactor * hrvFactor
    );

    // Calculate flow probability
    const flowProbability = Math.min(0.9,
      (sleepFactor * 0.3 + timeOfDayFactor * 0.3 + hrvFactor * 0.4)
    );

    // Recommend start time
    let recommendedStartTime: Date | undefined;
    if (hour < 9) {
      recommendedStartTime = new Date();
      recommendedStartTime.setHours(9, 0, 0, 0);
    } else if (hour >= 12 && hour < 14) {
      recommendedStartTime = new Date();
      recommendedStartTime.setHours(14, 0, 0, 0);
    }

    return {
      optimalFocusDuration: Math.max(25, Math.min(90, optimalDuration)),
      expectedFlowProbability: flowProbability,
      recommendedStartTime,
      factors: {
        sleepQuality: sleepFactor * 100,
        restingHR: baseline.restingHR,
        hrvBaseline: baseline.avgHRV,
        timeOfDay: timeOfDayFactor * 100,
      },
      confidence: sleepData ? 0.8 : 0.5,
    };
  }

  /**
   * Get recommended breathing exercise
   */
  static getRecommendedBreathing(
    purpose: BreathingExercise['purpose'] = 'pre_focus',
    currentStress?: number
  ): BreathingExercise {
    // If high stress, recommend stress relief
    if (currentStress && currentStress > 60) {
      purpose = 'stress_relief';
    }

    const exercises = BREATHING_EXERCISES.filter(e => e.purpose === purpose);
    return exercises[Math.floor(Math.random() * exercises.length)] || BREATHING_EXERCISES[0];
  }

  /**
   * Calculate breathing exercise completion
   */
  static calculateBreathingCycle(
    exercise: BreathingExercise,
    elapsedSeconds: number
  ): {
    phase: 'inhale' | 'hold' | 'exhale' | 'holdEmpty';
    progress: number; // 0-1 within phase
    cycleNumber: number;
    totalProgress: number; // 0-1 overall
  } {
    const { inhale, hold, exhale, holdEmpty } = exercise.pattern;
    const cycleLength = inhale + hold + exhale + holdEmpty;
    const totalSeconds = exercise.duration * 60;

    const currentCycleTime = elapsedSeconds % cycleLength;
    const cycleNumber = Math.floor(elapsedSeconds / cycleLength) + 1;
    const totalProgress = Math.min(1, elapsedSeconds / totalSeconds);

    let phase: 'inhale' | 'hold' | 'exhale' | 'holdEmpty';
    let progress: number;

    if (currentCycleTime < inhale) {
      phase = 'inhale';
      progress = currentCycleTime / inhale;
    } else if (currentCycleTime < inhale + hold) {
      phase = 'hold';
      progress = (currentCycleTime - inhale) / hold;
    } else if (currentCycleTime < inhale + hold + exhale) {
      phase = 'exhale';
      progress = (currentCycleTime - inhale - hold) / exhale;
    } else {
      phase = 'holdEmpty';
      progress = (currentCycleTime - inhale - hold - exhale) / holdEmpty;
    }

    return { phase, progress, cycleNumber, totalProgress };
  }

  /**
   * Add sleep data
   */
  static async addSleepData(data: Omit<SleepData, 'date'>): Promise<void> {
    const sleepData: SleepData = {
      ...data,
      date: new Date().toISOString().split('T')[0],
    };

    const existing = await this.getAllSleepData();
    existing.push(sleepData);

    // Keep last 30 days
    const trimmed = existing.slice(-30);
    await AsyncStorage.setItem(this.SLEEP_KEY, JSON.stringify(trimmed));
  }

  /**
   * Get recent sleep data
   */
  static async getRecentSleep(): Promise<SleepData | null> {
    const all = await this.getAllSleepData();
    return all[all.length - 1] || null;
  }

  /**
   * Get sleep quality trend
   */
  static async getSleepTrend(): Promise<{
    average: number;
    trend: 'improving' | 'stable' | 'declining';
    recommendation?: string;
  }> {
    const sleepData = await this.getAllSleepData();
    if (sleepData.length < 3) {
      return { average: 70, trend: 'stable' };
    }

    const recent = sleepData.slice(-7);
    const average = recent.reduce((a, b) => a + b.quality, 0) / recent.length;

    const firstHalf = recent.slice(0, Math.floor(recent.length / 2));
    const secondHalf = recent.slice(Math.floor(recent.length / 2));

    const firstAvg = firstHalf.reduce((a, b) => a + b.quality, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b.quality, 0) / secondHalf.length;

    let trend: 'improving' | 'stable' | 'declining';
    let recommendation: string | undefined;

    if (secondAvg > firstAvg + 5) {
      trend = 'improving';
    } else if (secondAvg < firstAvg - 5) {
      trend = 'declining';
      recommendation = 'Your sleep quality is declining. Consider adjusting your bedtime routine.';
    } else {
      trend = 'stable';
    }

    if (average < 50) {
      recommendation = 'Your sleep quality is low. This may affect your focus ability.';
    }

    return { average, trend, recommendation };
  }

  /**
   * Get biometric insights
   */
  static async getInsights(): Promise<{
    insight: string;
    recommendation: string;
    icon: string;
    priority: 'low' | 'medium' | 'high';
  }[]> {
    const insights: {
      insight: string;
      recommendation: string;
      icon: string;
      priority: 'low' | 'medium' | 'high';
    }[] = [];

    const sessions = await this.getAllSessions();
    const sleepTrend = await this.getSleepTrend();
    const prediction = await this.getFocusPrediction();

    // Sleep insights
    if (sleepTrend.average < 60) {
      insights.push({
        insight: 'Sleep quality affecting focus',
        recommendation: 'Poor sleep reduces focus capacity by up to 40%. Prioritize sleep hygiene.',
        icon: '😴',
        priority: 'high',
      });
    }

    // Flow state insights
    const recentSessions = sessions.slice(-10);
    const flowSessions = recentSessions.filter(s => s.flowStateDetected).length;
    if (flowSessions < 3 && recentSessions.length >= 5) {
      insights.push({
        insight: 'Flow states are rare',
        recommendation: 'Try starting with breathing exercises and eliminate distractions.',
        icon: '🌊',
        priority: 'medium',
      });
    }

    // Stress insights
    const avgStress = recentSessions.length > 0
      ? recentSessions.reduce((a, s) =>
          a + (s.stressLevels[s.stressLevels.length - 1]?.level || 30), 0) / recentSessions.length
      : 30;

    if (avgStress > 60) {
      insights.push({
        insight: 'High stress during sessions',
        recommendation: 'Your sessions show elevated stress. Try shorter sessions or more breaks.',
        icon: '⚠️',
        priority: 'high',
      });
    }

    // Optimal time insight
    if (prediction.recommendedStartTime) {
      const hour = prediction.recommendedStartTime.getHours();
      insights.push({
        insight: `Optimal focus time: ${hour}:00`,
        recommendation: 'Your biometrics suggest this is your best time for deep work.',
        icon: '⏰',
        priority: 'low',
      });
    }

    return insights;
  }

  // Private helper methods

  private static updateSessionMetrics(): void {
    if (!this.currentSession) return;

    const hrSamples = this.currentSession.heartRateSamples;
    if (hrSamples.length > 0) {
      this.currentSession.averageHeartRate = Math.round(
        hrSamples.reduce((a, b) => a + b.bpm, 0) / hrSamples.length
      );
    }

    const hrvSamples = this.currentSession.hrvSamples;
    if (hrvSamples.length > 0) {
      this.currentSession.heartRateVariability = Math.round(
        hrvSamples.reduce((a, b) => a + b.sdnn, 0) / hrvSamples.length
      );
    }
  }

  private static getRecentHeartRates(count: number): number[] {
    if (!this.currentSession) return [];
    return this.currentSession.heartRateSamples
      .slice(-count)
      .map(s => s.bpm);
  }

  private static calculateVariance(values: number[]): number {
    if (values.length === 0) return 0;
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    return values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
  }

  private static assessHRVQuality(sdnn: number, rmssd: number): HRVData['quality'] {
    if (sdnn > 50 && rmssd > 40) return 'good';
    if (sdnn > 25 && rmssd > 20) return 'fair';
    return 'poor';
  }

  private static async getAllSessions(): Promise<BiometricSession[]> {
    try {
      const data = await AsyncStorage.getItem(this.SESSIONS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private static async getAllSleepData(): Promise<SleepData[]> {
    try {
      const data = await AsyncStorage.getItem(this.SLEEP_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private static async getBaseline(): Promise<{
    restingHR: number;
    avgHRV: number;
  }> {
    try {
      const data = await AsyncStorage.getItem(this.BASELINE_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    // Default baseline values
    return {
      restingHR: 70,
      avgHRV: 45,
    };
  }

  /**
   * Update baseline metrics (call periodically)
   */
  static async updateBaseline(): Promise<void> {
    const sessions = await this.getAllSessions();
    const recent = sessions.slice(-20);

    if (recent.length < 5) return;

    // Calculate resting HR (lowest average HR from sessions)
    const avgHRs = recent.map(s => s.averageHeartRate).filter(hr => hr > 0);
    const restingHR = Math.min(...avgHRs);

    // Calculate average HRV
    const avgHRVs = recent.map(s => s.heartRateVariability).filter(hrv => hrv > 0);
    const avgHRV = avgHRVs.length > 0
      ? avgHRVs.reduce((a, b) => a + b, 0) / avgHRVs.length
      : 45;

    await AsyncStorage.setItem(this.BASELINE_KEY, JSON.stringify({
      restingHR,
      avgHRV,
    }));
  }

  /**
   * Get all breathing exercises
   */
  static getAllBreathingExercises(): BreathingExercise[] {
    return BREATHING_EXERCISES;
  }

  /**
   * Check if HealthKit/Google Fit is available
   */
  static async isHealthDataAvailable(): Promise<boolean> {
    // Native implementation required
    // iOS: HealthKit authorization check
    // Android: Google Fit API availability
    return true; // Placeholder
  }

  /**
   * Request health data permissions
   */
  static async requestPermissions(): Promise<{
    heartRate: boolean;
    hrv: boolean;
    sleep: boolean;
  }> {
    // Native implementation required
    return {
      heartRate: true,
      hrv: true,
      sleep: true,
    };
  }
}
