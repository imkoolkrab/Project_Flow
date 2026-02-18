/**
 * Energy Mapping Service
 *
 * Features:
 * - Correlate focus quality with time, sleep, weather, mood
 * - Predict optimal focus windows
 * - Track energy patterns throughout the day
 * - Personalized energy profiles
 * - Environmental factor analysis
 * - Energy forecasting
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface EnergyReading {
  id: string;
  timestamp: number;
  level: number; // 0-100
  source: EnergySource;
  factors: EnergyFactor[];
  sessionId?: string;
  focusScore?: number;
  notes?: string;
}

export type EnergySource =
  | 'self_reported' // User manually reported
  | 'session_derived' // Derived from focus session
  | 'biometric' // From health data
  | 'inferred'; // ML prediction

export interface EnergyFactor {
  type: FactorType;
  value: string | number;
  impact: number; // -1 to 1 (negative to positive impact)
  confidence: number; // 0-1
}

export type FactorType =
  | 'sleep_quality'
  | 'sleep_duration'
  | 'time_of_day'
  | 'day_of_week'
  | 'weather'
  | 'temperature'
  | 'mood'
  | 'caffeine'
  | 'exercise'
  | 'meals'
  | 'screen_time'
  | 'hydration'
  | 'stress'
  | 'calendar_load'
  | 'location';

export interface EnergyPattern {
  id: string;
  name: string;
  type: PatternType;
  description: string;
  peakTimes: string[];
  lowTimes: string[];
  confidence: number;
  recommendations: string[];
}

export type PatternType =
  | 'daily_rhythm' // Morning/afternoon/evening pattern
  | 'weekly_cycle' // Day-of-week pattern
  | 'environmental' // Weather/location based
  | 'lifestyle'; // Sleep/exercise/meals

export interface EnergyProfile {
  userId: string;
  chronotype: Chronotype;
  averageEnergy: number;
  peakHours: number[]; // 0-23
  lowHours: number[];
  topPositiveFactors: { factor: FactorType; impact: number }[];
  topNegativeFactors: { factor: FactorType; impact: number }[];
  patterns: EnergyPattern[];
  lastUpdated: number;
}

export type Chronotype =
  | 'early_bird' // Peak 6-10 AM
  | 'morning_lark' // Peak 8-12 PM
  | 'third_bird' // Peak 10-2 PM
  | 'afternoon_eagle' // Peak 2-6 PM
  | 'night_owl'; // Peak 6 PM+

export interface EnergyForecast {
  date: string;
  hourlyPredictions: HourlyEnergyPrediction[];
  recommendedFocusWindows: FocusWindow[];
  dayScore: number; // 0-100 expected productivity
  factors: ForecastFactor[];
}

export interface HourlyEnergyPrediction {
  hour: number;
  predictedEnergy: number;
  confidence: number;
  recommendation: 'deep_work' | 'light_tasks' | 'break' | 'avoid_focus';
}

export interface FocusWindow {
  startHour: number;
  endHour: number;
  quality: 'optimal' | 'good' | 'moderate';
  suggestedDuration: number;
  reason: string;
}

export interface ForecastFactor {
  type: FactorType;
  value: string | number;
  predictedImpact: number;
  source: 'historical' | 'weather_api' | 'calendar' | 'sleep_data';
}

export interface EnergyCorrelation {
  factor: FactorType;
  correlation: number; // -1 to 1
  sampleSize: number;
  significance: 'high' | 'medium' | 'low';
  insight: string;
}

// Chronotype detection thresholds
const CHRONOTYPE_THRESHOLDS = {
  early_bird: { peakStart: 5, peakEnd: 10 },
  morning_lark: { peakStart: 8, peakEnd: 12 },
  third_bird: { peakStart: 10, peakEnd: 14 },
  afternoon_eagle: { peakStart: 14, peakEnd: 18 },
  night_owl: { peakStart: 18, peakEnd: 23 },
};

// Factor impact weights (default assumptions)
const FACTOR_WEIGHTS: Partial<Record<FactorType, number>> = {
  sleep_quality: 0.25,
  sleep_duration: 0.20,
  time_of_day: 0.15,
  mood: 0.10,
  caffeine: 0.08,
  exercise: 0.07,
  stress: 0.08,
  calendar_load: 0.05,
};

export class EnergyMappingService {
  private static READINGS_KEY = 'energyReadings';
  private static PROFILE_KEY = 'energyProfile';
  private static CORRELATIONS_KEY = 'energyCorrelations';

  /**
   * Record energy reading
   */
  static async recordEnergy(
    level: number,
    source: EnergySource = 'self_reported',
    factors: EnergyFactor[] = [],
    metadata?: { sessionId?: string; focusScore?: number; notes?: string }
  ): Promise<EnergyReading> {
    const readings = await this.getReadings();

    const reading: EnergyReading = {
      id: `energy_${Date.now()}`,
      timestamp: Date.now(),
      level: Math.max(0, Math.min(100, level)),
      source,
      factors,
      ...metadata,
    };

    readings.push(reading);
    await AsyncStorage.setItem(this.READINGS_KEY, JSON.stringify(readings));

    // Update profile asynchronously
    this.updateProfile().catch(console.error);

    return reading;
  }

  /**
   * Record energy from focus session
   */
  static async recordFromSession(
    sessionId: string,
    focusScore: number,
    duration: number,
    completed: boolean
  ): Promise<EnergyReading> {
    // Derive energy level from focus metrics
    let derivedEnergy = focusScore;

    // Adjust for session completion
    if (!completed) {
      derivedEnergy = Math.max(30, derivedEnergy - 20);
    }

    // Adjust for session duration (longer sessions with high scores = higher energy)
    if (duration >= 45 && focusScore >= 70) {
      derivedEnergy = Math.min(100, derivedEnergy + 10);
    }

    const factors = await this.getCurrentFactors();

    return this.recordEnergy(derivedEnergy, 'session_derived', factors, {
      sessionId,
      focusScore,
    });
  }

  /**
   * Get current energy factors
   */
  static async getCurrentFactors(): Promise<EnergyFactor[]> {
    const factors: EnergyFactor[] = [];
    const now = new Date();

    // Time of day
    const hour = now.getHours();
    let timeImpact = 0;

    if (hour >= 9 && hour <= 11) timeImpact = 0.8; // Morning peak
    else if (hour >= 14 && hour <= 16) timeImpact = -0.3; // Post-lunch dip
    else if (hour >= 19) timeImpact = -0.2; // Evening decline
    else timeImpact = 0.3;

    factors.push({
      type: 'time_of_day',
      value: hour,
      impact: timeImpact,
      confidence: 0.9,
    });

    // Day of week
    const day = now.getDay();
    let dayImpact = 0;

    if (day === 1) dayImpact = -0.1; // Monday blues
    else if (day === 3) dayImpact = 0.2; // Wednesday peak
    else if (day === 5) dayImpact = -0.2; // Friday fatigue
    else if (day === 0 || day === 6) dayImpact = 0.1; // Weekend

    factors.push({
      type: 'day_of_week',
      value: day,
      impact: dayImpact,
      confidence: 0.7,
    });

    // In production, would fetch:
    // - Sleep data from HealthKit
    // - Weather from API
    // - Calendar load
    // - Location

    return factors;
  }

  /**
   * Get energy profile
   */
  static async getProfile(): Promise<EnergyProfile> {
    try {
      const data = await AsyncStorage.getItem(this.PROFILE_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    // Generate default profile
    return this.generateDefaultProfile();
  }

  /**
   * Update energy profile based on readings
   */
  static async updateProfile(): Promise<EnergyProfile> {
    const readings = await this.getReadings();
    const recent = readings.filter(
      r => r.timestamp > Date.now() - 30 * 24 * 60 * 60 * 1000
    );

    if (recent.length < 10) {
      return this.generateDefaultProfile();
    }

    // Calculate hourly averages
    const hourlyEnergy: Record<number, number[]> = {};
    for (let i = 0; i < 24; i++) hourlyEnergy[i] = [];

    for (const reading of recent) {
      const hour = new Date(reading.timestamp).getHours();
      hourlyEnergy[hour].push(reading.level);
    }

    const hourlyAverages: Record<number, number> = {};
    for (const [hour, levels] of Object.entries(hourlyEnergy)) {
      if (levels.length > 0) {
        hourlyAverages[parseInt(hour)] =
          levels.reduce((a, b) => a + b, 0) / levels.length;
      }
    }

    // Find peak and low hours
    const sortedHours = Object.entries(hourlyAverages)
      .sort(([, a], [, b]) => b - a)
      .map(([h]) => parseInt(h));

    const peakHours = sortedHours.slice(0, 3);
    const lowHours = sortedHours.slice(-3);

    // Detect chronotype
    const chronotype = this.detectChronotype(peakHours);

    // Analyze factor impacts
    const correlations = await this.calculateCorrelations(recent);
    const positiveFactors = correlations
      .filter(c => c.correlation > 0)
      .sort((a, b) => b.correlation - a.correlation)
      .slice(0, 3)
      .map(c => ({ factor: c.factor, impact: c.correlation }));

    const negativeFactors = correlations
      .filter(c => c.correlation < 0)
      .sort((a, b) => a.correlation - b.correlation)
      .slice(0, 3)
      .map(c => ({ factor: c.factor, impact: c.correlation }));

    // Identify patterns
    const patterns = await this.identifyPatterns(recent);

    const profile: EnergyProfile = {
      userId: 'current_user',
      chronotype,
      averageEnergy: recent.reduce((sum, r) => sum + r.level, 0) / recent.length,
      peakHours,
      lowHours,
      topPositiveFactors: positiveFactors,
      topNegativeFactors: negativeFactors,
      patterns,
      lastUpdated: Date.now(),
    };

    await AsyncStorage.setItem(this.PROFILE_KEY, JSON.stringify(profile));
    return profile;
  }

  /**
   * Get energy forecast for today/tomorrow
   */
  static async getForecast(date: Date = new Date()): Promise<EnergyForecast> {
    const profile = await this.getProfile();
    const hourlyPredictions: HourlyEnergyPrediction[] = [];

    // Generate hourly predictions
    for (let hour = 0; hour < 24; hour++) {
      const baseEnergy = this.getBaseEnergyForHour(hour, profile);
      const adjustedEnergy = await this.adjustForFactors(baseEnergy, date, hour);

      let recommendation: HourlyEnergyPrediction['recommendation'];
      if (adjustedEnergy >= 75) recommendation = 'deep_work';
      else if (adjustedEnergy >= 55) recommendation = 'light_tasks';
      else if (adjustedEnergy >= 40) recommendation = 'break';
      else recommendation = 'avoid_focus';

      hourlyPredictions.push({
        hour,
        predictedEnergy: Math.round(adjustedEnergy),
        confidence: 0.7 + (profile.patterns.length * 0.05),
        recommendation,
      });
    }

    // Find recommended focus windows
    const focusWindows = this.findFocusWindows(hourlyPredictions);

    // Calculate day score
    const dayScore = Math.round(
      hourlyPredictions
        .filter(p => p.hour >= 8 && p.hour <= 20)
        .reduce((sum, p) => sum + p.predictedEnergy, 0) / 12
    );

    // Get forecast factors
    const factors = await this.getForecastFactors(date);

    return {
      date: date.toISOString().split('T')[0],
      hourlyPredictions,
      recommendedFocusWindows: focusWindows,
      dayScore,
      factors,
    };
  }

  /**
   * Get energy correlations
   */
  static async getCorrelations(): Promise<EnergyCorrelation[]> {
    try {
      const data = await AsyncStorage.getItem(this.CORRELATIONS_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    const readings = await this.getReadings();
    return this.calculateCorrelations(readings);
  }

  /**
   * Get current energy level (real-time)
   */
  static async getCurrentEnergy(): Promise<{
    level: number;
    trend: 'rising' | 'falling' | 'stable';
    recommendation: string;
    nextPeak: string;
  }> {
    const readings = await this.getReadings();
    const recent = readings.filter(
      r => r.timestamp > Date.now() - 6 * 60 * 60 * 1000
    );

    const profile = await this.getProfile();
    const now = new Date();
    const currentHour = now.getHours();

    // Get current energy based on last reading or prediction
    let currentLevel: number;
    let trend: 'rising' | 'falling' | 'stable';

    if (recent.length >= 2) {
      currentLevel = recent[recent.length - 1].level;
      const previousLevel = recent[recent.length - 2].level;
      const diff = currentLevel - previousLevel;

      if (diff > 5) trend = 'rising';
      else if (diff < -5) trend = 'falling';
      else trend = 'stable';
    } else {
      currentLevel = this.getBaseEnergyForHour(currentHour, profile);
      trend = 'stable';
    }

    // Find next peak
    const nextPeakHour = profile.peakHours.find(h => h > currentHour) ||
      profile.peakHours[0];
    const nextPeak = `${nextPeakHour}:00`;

    // Generate recommendation
    let recommendation: string;
    if (currentLevel >= 70) {
      recommendation = 'Great energy! Perfect time for deep work.';
    } else if (currentLevel >= 50) {
      recommendation = 'Good energy for light tasks or creative work.';
    } else if (currentLevel >= 30) {
      recommendation = 'Consider a break or energizing activity.';
    } else {
      recommendation = 'Low energy - rest or do something refreshing.';
    }

    return {
      level: Math.round(currentLevel),
      trend,
      recommendation,
      nextPeak,
    };
  }

  /**
   * Get energy insights
   */
  static async getInsights(): Promise<{
    topInsight: string;
    patterns: string[];
    recommendations: string[];
  }> {
    const profile = await this.getProfile();
    const correlations = await this.getCorrelations();

    const patterns: string[] = [];
    const recommendations: string[] = [];

    // Chronotype insight
    const chronotypeNames: Record<Chronotype, string> = {
      early_bird: 'Early Bird (5-10 AM peak)',
      morning_lark: 'Morning Lark (8 AM-12 PM peak)',
      third_bird: 'Third Bird (10 AM-2 PM peak)',
      afternoon_eagle: 'Afternoon Eagle (2-6 PM peak)',
      night_owl: 'Night Owl (6 PM+ peak)',
    };

    const topInsight = `You're a ${chronotypeNames[profile.chronotype]}. Schedule deep work during ${profile.peakHours.map(h => `${h}:00`).join(', ')}.`;

    // Pattern insights
    for (const pattern of profile.patterns) {
      patterns.push(pattern.description);
    }

    // Correlation-based recommendations
    for (const corr of correlations.filter(c => Math.abs(c.correlation) > 0.3)) {
      recommendations.push(corr.insight);
    }

    // Default recommendations if none
    if (recommendations.length === 0) {
      recommendations.push('Track more sessions to discover your patterns');
      recommendations.push('Try logging your mood before sessions');
    }

    return { topInsight, patterns, recommendations };
  }

  /**
   * Log environmental factor
   */
  static async logFactor(
    type: FactorType,
    value: string | number
  ): Promise<void> {
    // In production, store for correlation analysis
    console.log(`[EnergyMapping] Logged factor: ${type} = ${value}`);
  }

  // Private helpers

  private static async getReadings(): Promise<EnergyReading[]> {
    try {
      const data = await AsyncStorage.getItem(this.READINGS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private static generateDefaultProfile(): EnergyProfile {
    return {
      userId: 'current_user',
      chronotype: 'morning_lark',
      averageEnergy: 65,
      peakHours: [9, 10, 11],
      lowHours: [14, 15, 22],
      topPositiveFactors: [
        { factor: 'sleep_quality', impact: 0.8 },
        { factor: 'exercise', impact: 0.5 },
      ],
      topNegativeFactors: [
        { factor: 'stress', impact: -0.6 },
        { factor: 'screen_time', impact: -0.4 },
      ],
      patterns: [],
      lastUpdated: Date.now(),
    };
  }

  private static detectChronotype(peakHours: number[]): Chronotype {
    const avgPeak = peakHours.reduce((a, b) => a + b, 0) / peakHours.length;

    for (const [type, range] of Object.entries(CHRONOTYPE_THRESHOLDS)) {
      if (avgPeak >= range.peakStart && avgPeak <= range.peakEnd) {
        return type as Chronotype;
      }
    }

    return 'third_bird'; // Default middle-of-the-road
  }

  private static async calculateCorrelations(
    readings: EnergyReading[]
  ): Promise<EnergyCorrelation[]> {
    const correlations: EnergyCorrelation[] = [];
    const factorGroups: Record<FactorType, { value: number; energy: number }[]> = {} as any;

    // Group readings by factor
    for (const reading of readings) {
      for (const factor of reading.factors) {
        if (!factorGroups[factor.type]) {
          factorGroups[factor.type] = [];
        }
        factorGroups[factor.type].push({
          value: typeof factor.value === 'number' ? factor.value : 0,
          energy: reading.level,
        });
      }
    }

    // Calculate correlations
    for (const [factorType, data] of Object.entries(factorGroups)) {
      if (data.length < 5) continue;

      const correlation = this.pearsonCorrelation(
        data.map(d => d.value),
        data.map(d => d.energy)
      );

      const insight = this.generateInsight(factorType as FactorType, correlation);

      correlations.push({
        factor: factorType as FactorType,
        correlation: Math.round(correlation * 100) / 100,
        sampleSize: data.length,
        significance: data.length > 20 ? 'high' : data.length > 10 ? 'medium' : 'low',
        insight,
      });
    }

    return correlations.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));
  }

  private static pearsonCorrelation(x: number[], y: number[]): number {
    const n = x.length;
    if (n < 2) return 0;

    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
    const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt(
      (n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY)
    );

    return denominator === 0 ? 0 : numerator / denominator;
  }

  private static generateInsight(factor: FactorType, correlation: number): string {
    const direction = correlation > 0 ? 'increases' : 'decreases';
    const strength = Math.abs(correlation) > 0.5 ? 'significantly' : 'moderately';

    const factorNames: Partial<Record<FactorType, string>> = {
      sleep_quality: 'Better sleep quality',
      sleep_duration: 'More sleep',
      caffeine: 'Caffeine consumption',
      exercise: 'Exercise',
      stress: 'Higher stress',
      mood: 'Positive mood',
      hydration: 'Staying hydrated',
    };

    const name = factorNames[factor] || factor.replace('_', ' ');
    return `${name} ${strength} ${direction} your energy levels.`;
  }

  private static async identifyPatterns(
    readings: EnergyReading[]
  ): Promise<EnergyPattern[]> {
    const patterns: EnergyPattern[] = [];

    // Daily rhythm pattern
    const hourlyData: Record<number, number[]> = {};
    for (const reading of readings) {
      const hour = new Date(reading.timestamp).getHours();
      if (!hourlyData[hour]) hourlyData[hour] = [];
      hourlyData[hour].push(reading.level);
    }

    const hourlyAverages = Object.entries(hourlyData).map(([hour, levels]) => ({
      hour: parseInt(hour),
      avg: levels.reduce((a, b) => a + b, 0) / levels.length,
    }));

    const peakHours = hourlyAverages
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 3)
      .map(h => `${h.hour}:00`);

    const lowHours = hourlyAverages
      .sort((a, b) => a.avg - b.avg)
      .slice(0, 3)
      .map(h => `${h.hour}:00`);

    patterns.push({
      id: 'daily_rhythm',
      name: 'Daily Energy Rhythm',
      type: 'daily_rhythm',
      description: `Your energy peaks around ${peakHours[0]} and dips around ${lowHours[0]}`,
      peakTimes: peakHours,
      lowTimes: lowHours,
      confidence: 0.8,
      recommendations: [
        `Schedule important tasks around ${peakHours[0]}`,
        `Take breaks or do light tasks around ${lowHours[0]}`,
      ],
    });

    return patterns;
  }

  private static getBaseEnergyForHour(hour: number, profile: EnergyProfile): number {
    // Use profile data or default curve
    if (profile.peakHours.includes(hour)) {
      return 80 + Math.random() * 10;
    }
    if (profile.lowHours.includes(hour)) {
      return 40 + Math.random() * 10;
    }

    // Default energy curve
    if (hour >= 9 && hour <= 11) return 75;
    if (hour >= 14 && hour <= 16) return 50;
    if (hour >= 20) return 45;

    return 60 + Math.random() * 15;
  }

  private static async adjustForFactors(
    baseEnergy: number,
    date: Date,
    hour: number
  ): Promise<number> {
    // In production, fetch real factors
    // For now, apply slight random variation
    const dayAdjustment = date.getDay() === 1 ? -5 : 0; // Monday penalty
    const variation = (Math.random() - 0.5) * 10;

    return Math.max(0, Math.min(100, baseEnergy + dayAdjustment + variation));
  }

  private static findFocusWindows(
    predictions: HourlyEnergyPrediction[]
  ): FocusWindow[] {
    const windows: FocusWindow[] = [];
    const workingHours = predictions.filter(p => p.hour >= 8 && p.hour <= 20);

    // Find consecutive high-energy hours
    let windowStart: number | null = null;
    let windowHours: HourlyEnergyPrediction[] = [];

    for (const prediction of workingHours) {
      if (prediction.predictedEnergy >= 60) {
        if (windowStart === null) {
          windowStart = prediction.hour;
        }
        windowHours.push(prediction);
      } else if (windowStart !== null) {
        // Close window
        if (windowHours.length >= 2) {
          const avgEnergy = windowHours.reduce((sum, h) => sum + h.predictedEnergy, 0) / windowHours.length;
          windows.push({
            startHour: windowStart,
            endHour: windowHours[windowHours.length - 1].hour + 1,
            quality: avgEnergy >= 75 ? 'optimal' : avgEnergy >= 65 ? 'good' : 'moderate',
            suggestedDuration: windowHours.length * 45,
            reason: `${Math.round(avgEnergy)}% predicted energy`,
          });
        }
        windowStart = null;
        windowHours = [];
      }
    }

    // Close last window if open
    if (windowStart !== null && windowHours.length >= 2) {
      const avgEnergy = windowHours.reduce((sum, h) => sum + h.predictedEnergy, 0) / windowHours.length;
      windows.push({
        startHour: windowStart,
        endHour: windowHours[windowHours.length - 1].hour + 1,
        quality: avgEnergy >= 75 ? 'optimal' : avgEnergy >= 65 ? 'good' : 'moderate',
        suggestedDuration: windowHours.length * 45,
        reason: `${Math.round(avgEnergy)}% predicted energy`,
      });
    }

    return windows.sort((a, b) => {
      const qualityOrder = { optimal: 0, good: 1, moderate: 2 };
      return qualityOrder[a.quality] - qualityOrder[b.quality];
    });
  }

  private static async getForecastFactors(date: Date): Promise<ForecastFactor[]> {
    const factors: ForecastFactor[] = [];

    // Day of week
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    factors.push({
      type: 'day_of_week',
      value: dayNames[date.getDay()],
      predictedImpact: date.getDay() === 1 ? -0.1 : 0,
      source: 'historical',
    });

    // In production, add:
    // - Weather from API
    // - Sleep data from HealthKit
    // - Calendar events

    return factors;
  }
}
