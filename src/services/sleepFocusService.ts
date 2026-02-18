/**
 * Sleep-Focus Integration Service
 *
 * Features:
 * - HealthKit sleep data integration
 * - Sleep quality analysis for focus optimization
 * - Smart wake-up time suggestions
 * - Focus capacity prediction based on sleep
 * - Bedtime reminders for next-day productivity
 * - Sleep debt tracking and recovery
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type SleepStage = 'awake' | 'light' | 'deep' | 'rem';

export interface SleepRecord {
  id: string;
  date: string; // YYYY-MM-DD
  bedtime: number; // timestamp
  wakeTime: number; // timestamp
  totalDuration: number; // minutes
  sleepEfficiency: number; // 0-100%
  stages: SleepStageRecord[];
  heartRateAvg?: number;
  respiratoryRateAvg?: number;
  interruptions: number;
  qualityScore: number; // 0-100
  source: 'healthkit' | 'manual' | 'estimated';
}

export interface SleepStageRecord {
  stage: SleepStage;
  startTime: number;
  endTime: number;
  duration: number; // minutes
}

export interface SleepAnalysis {
  averageDuration: number;
  averageQuality: number;
  averageBedtime: string; // HH:MM
  averageWakeTime: string; // HH:MM
  consistency: number; // 0-100
  sleepDebt: number; // minutes
  weekTrend: 'improving' | 'declining' | 'stable';
  deepSleepPercent: number;
  remSleepPercent: number;
}

export interface FocusCapacity {
  level: 'optimal' | 'good' | 'moderate' | 'limited' | 'poor';
  score: number; // 0-100
  peakHours: string[]; // ["09:00", "10:00", "11:00"]
  lowEnergyHours: string[]; // ["14:00", "15:00"]
  recommendedSessionLength: number; // minutes
  maxProductiveHours: number;
  factors: FocusCapacityFactor[];
}

export interface FocusCapacityFactor {
  name: string;
  impact: 'positive' | 'negative' | 'neutral';
  weight: number;
  description: string;
}

export interface SleepRecommendation {
  type: 'bedtime' | 'wake_time' | 'duration' | 'consistency' | 'recovery';
  title: string;
  description: string;
  targetValue: string;
  currentValue: string;
  priority: 'high' | 'medium' | 'low';
  impact: string;
}

export interface BedtimeReminder {
  id: string;
  targetBedtime: string; // HH:MM
  reminderTime: string; // HH:MM (usually 30-60 min before)
  isEnabled: boolean;
  message: string;
  smartAdjust: boolean; // Adjust based on next day's schedule
}

export interface SleepGoal {
  targetDuration: number; // minutes (default 480 = 8 hours)
  targetBedtime: string; // HH:MM
  targetWakeTime: string; // HH:MM
  targetQuality: number; // 0-100
  allowWeekendVariation: boolean;
  weekendBedtimeShift: number; // minutes later
}

// Sleep quality thresholds
const SLEEP_QUALITY_THRESHOLDS = {
  excellent: 85,
  good: 70,
  fair: 55,
  poor: 40,
};

// Optimal sleep duration by age (we'll use adult default)
const OPTIMAL_SLEEP_MINUTES = 480; // 8 hours

// Sleep debt recovery rate (can recover ~20% per night)
const DEBT_RECOVERY_RATE = 0.2;

export class SleepFocusService {
  private static RECORDS_KEY = 'sleepRecords';
  private static GOAL_KEY = 'sleepGoal';
  private static REMINDER_KEY = 'bedtimeReminder';

  /**
   * Get sleep records for date range
   */
  static async getSleepRecords(
    startDate: string,
    endDate: string
  ): Promise<SleepRecord[]> {
    try {
      const data = await AsyncStorage.getItem(this.RECORDS_KEY);
      const records: SleepRecord[] = data ? JSON.parse(data) : [];

      return records.filter(
        r => r.date >= startDate && r.date <= endDate
      ).sort((a, b) => a.date.localeCompare(b.date));
    } catch {
      return [];
    }
  }

  /**
   * Get last night's sleep
   */
  static async getLastNightSleep(): Promise<SleepRecord | null> {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const dateStr = yesterday.toISOString().split('T')[0];

    const records = await this.getSleepRecords(dateStr, dateStr);
    return records[0] || null;
  }

  /**
   * Add sleep record (from HealthKit or manual entry)
   */
  static async addSleepRecord(
    record: Omit<SleepRecord, 'id' | 'qualityScore'>
  ): Promise<SleepRecord> {
    const records = await this.getAllRecords();

    const qualityScore = this.calculateQualityScore(record);

    const newRecord: SleepRecord = {
      ...record,
      id: `sleep_${Date.now()}`,
      qualityScore,
    };

    // Replace if same date exists
    const existingIndex = records.findIndex(r => r.date === record.date);
    if (existingIndex >= 0) {
      records[existingIndex] = newRecord;
    } else {
      records.push(newRecord);
    }

    await AsyncStorage.setItem(this.RECORDS_KEY, JSON.stringify(records));
    return newRecord;
  }

  /**
   * Calculate sleep quality score
   */
  private static calculateQualityScore(
    record: Omit<SleepRecord, 'id' | 'qualityScore'>
  ): number {
    let score = 50; // Base score

    // Duration factor (optimal is 7-9 hours)
    const durationHours = record.totalDuration / 60;
    if (durationHours >= 7 && durationHours <= 9) {
      score += 20;
    } else if (durationHours >= 6 && durationHours < 7) {
      score += 10;
    } else if (durationHours > 9 && durationHours <= 10) {
      score += 10;
    } else if (durationHours < 6) {
      score -= 15;
    } else if (durationHours > 10) {
      score -= 5;
    }

    // Sleep efficiency factor
    if (record.sleepEfficiency >= 90) {
      score += 15;
    } else if (record.sleepEfficiency >= 80) {
      score += 10;
    } else if (record.sleepEfficiency < 70) {
      score -= 10;
    }

    // Interruptions factor
    if (record.interruptions === 0) {
      score += 10;
    } else if (record.interruptions <= 2) {
      score += 5;
    } else if (record.interruptions > 5) {
      score -= 10;
    }

    // Sleep stages factor (if available)
    if (record.stages.length > 0) {
      const deepSleep = record.stages
        .filter(s => s.stage === 'deep')
        .reduce((sum, s) => sum + s.duration, 0);
      const remSleep = record.stages
        .filter(s => s.stage === 'rem')
        .reduce((sum, s) => sum + s.duration, 0);

      const deepPercent = (deepSleep / record.totalDuration) * 100;
      const remPercent = (remSleep / record.totalDuration) * 100;

      // Optimal deep sleep: 15-20%
      if (deepPercent >= 15 && deepPercent <= 25) {
        score += 5;
      }

      // Optimal REM: 20-25%
      if (remPercent >= 20 && remPercent <= 30) {
        score += 5;
      }
    }

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Analyze sleep patterns
   */
  static async analyzeSleep(days: number = 14): Promise<SleepAnalysis> {
    const endDate = new Date().toISOString().split('T')[0];
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const records = await this.getSleepRecords(
      startDate.toISOString().split('T')[0],
      endDate
    );

    if (records.length === 0) {
      return this.getDefaultAnalysis();
    }

    // Calculate averages
    const avgDuration = records.reduce((sum, r) => sum + r.totalDuration, 0) / records.length;
    const avgQuality = records.reduce((sum, r) => sum + r.qualityScore, 0) / records.length;

    // Calculate average bedtime and wake time
    const bedtimes = records.map(r => {
      const date = new Date(r.bedtime);
      return date.getHours() * 60 + date.getMinutes();
    });
    const wakeTimes = records.map(r => {
      const date = new Date(r.wakeTime);
      return date.getHours() * 60 + date.getMinutes();
    });

    const avgBedtimeMinutes = bedtimes.reduce((a, b) => a + b, 0) / bedtimes.length;
    const avgWakeTimeMinutes = wakeTimes.reduce((a, b) => a + b, 0) / wakeTimes.length;

    // Calculate consistency (standard deviation of bedtimes)
    const bedtimeVariance = bedtimes.reduce(
      (sum, bt) => sum + Math.pow(bt - avgBedtimeMinutes, 2),
      0
    ) / bedtimes.length;
    const bedtimeStdDev = Math.sqrt(bedtimeVariance);
    const consistency = Math.max(0, 100 - bedtimeStdDev);

    // Calculate sleep debt
    const targetDuration = OPTIMAL_SLEEP_MINUTES;
    const recentRecords = records.slice(-7);
    let sleepDebt = 0;
    for (const record of recentRecords) {
      const deficit = targetDuration - record.totalDuration;
      if (deficit > 0) {
        sleepDebt += deficit;
      } else {
        // Recovery (limited)
        sleepDebt = Math.max(0, sleepDebt + deficit * DEBT_RECOVERY_RATE);
      }
    }

    // Calculate trend
    const firstHalf = records.slice(0, Math.floor(records.length / 2));
    const secondHalf = records.slice(Math.floor(records.length / 2));
    const firstAvg = firstHalf.reduce((sum, r) => sum + r.qualityScore, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, r) => sum + r.qualityScore, 0) / secondHalf.length;

    let weekTrend: 'improving' | 'declining' | 'stable' = 'stable';
    if (secondAvg - firstAvg > 5) weekTrend = 'improving';
    if (firstAvg - secondAvg > 5) weekTrend = 'declining';

    // Calculate sleep stage percentages
    let totalDeep = 0;
    let totalRem = 0;
    let totalWithStages = 0;

    for (const record of records) {
      if (record.stages.length > 0) {
        totalWithStages += record.totalDuration;
        totalDeep += record.stages
          .filter(s => s.stage === 'deep')
          .reduce((sum, s) => sum + s.duration, 0);
        totalRem += record.stages
          .filter(s => s.stage === 'rem')
          .reduce((sum, s) => sum + s.duration, 0);
      }
    }

    return {
      averageDuration: Math.round(avgDuration),
      averageQuality: Math.round(avgQuality),
      averageBedtime: this.minutesToTime(avgBedtimeMinutes),
      averageWakeTime: this.minutesToTime(avgWakeTimeMinutes),
      consistency: Math.round(consistency),
      sleepDebt: Math.round(sleepDebt),
      weekTrend,
      deepSleepPercent: totalWithStages > 0 ? Math.round((totalDeep / totalWithStages) * 100) : 18,
      remSleepPercent: totalWithStages > 0 ? Math.round((totalRem / totalWithStages) * 100) : 22,
    };
  }

  /**
   * Calculate focus capacity based on sleep
   */
  static async calculateFocusCapacity(): Promise<FocusCapacity> {
    const lastNight = await this.getLastNightSleep();
    const analysis = await this.analyzeSleep(7);

    const factors: FocusCapacityFactor[] = [];
    let score = 70; // Base score

    // Last night's sleep impact
    if (lastNight) {
      if (lastNight.qualityScore >= SLEEP_QUALITY_THRESHOLDS.excellent) {
        score += 15;
        factors.push({
          name: 'Last Night Sleep',
          impact: 'positive',
          weight: 0.3,
          description: 'Excellent sleep quality last night',
        });
      } else if (lastNight.qualityScore >= SLEEP_QUALITY_THRESHOLDS.good) {
        score += 8;
        factors.push({
          name: 'Last Night Sleep',
          impact: 'positive',
          weight: 0.2,
          description: 'Good sleep quality last night',
        });
      } else if (lastNight.qualityScore < SLEEP_QUALITY_THRESHOLDS.poor) {
        score -= 20;
        factors.push({
          name: 'Last Night Sleep',
          impact: 'negative',
          weight: 0.4,
          description: 'Poor sleep quality affecting focus',
        });
      }

      // Duration impact
      const durationHours = lastNight.totalDuration / 60;
      if (durationHours < 6) {
        score -= 15;
        factors.push({
          name: 'Sleep Duration',
          impact: 'negative',
          weight: 0.25,
          description: `Only ${durationHours.toFixed(1)} hours of sleep`,
        });
      } else if (durationHours >= 7 && durationHours <= 9) {
        score += 10;
        factors.push({
          name: 'Sleep Duration',
          impact: 'positive',
          weight: 0.2,
          description: 'Optimal sleep duration achieved',
        });
      }
    } else {
      factors.push({
        name: 'Sleep Data',
        impact: 'neutral',
        weight: 0.1,
        description: 'No sleep data available for last night',
      });
    }

    // Sleep debt impact
    if (analysis.sleepDebt > 180) { // More than 3 hours debt
      score -= 15;
      factors.push({
        name: 'Sleep Debt',
        impact: 'negative',
        weight: 0.2,
        description: `${Math.round(analysis.sleepDebt / 60)} hours of sleep debt accumulated`,
      });
    } else if (analysis.sleepDebt < 60) {
      score += 5;
      factors.push({
        name: 'Sleep Debt',
        impact: 'positive',
        weight: 0.1,
        description: 'Minimal sleep debt',
      });
    }

    // Consistency impact
    if (analysis.consistency >= 80) {
      score += 10;
      factors.push({
        name: 'Sleep Consistency',
        impact: 'positive',
        weight: 0.15,
        description: 'Consistent sleep schedule',
      });
    } else if (analysis.consistency < 50) {
      score -= 10;
      factors.push({
        name: 'Sleep Consistency',
        impact: 'negative',
        weight: 0.15,
        description: 'Irregular sleep schedule affecting focus',
      });
    }

    // Clamp score
    score = Math.max(0, Math.min(100, score));

    // Determine level
    let level: FocusCapacity['level'];
    if (score >= 85) level = 'optimal';
    else if (score >= 70) level = 'good';
    else if (score >= 55) level = 'moderate';
    else if (score >= 40) level = 'limited';
    else level = 'poor';

    // Calculate peak hours based on wake time and circadian rhythm
    const wakeTimeMinutes = lastNight
      ? new Date(lastNight.wakeTime).getHours() * 60 + new Date(lastNight.wakeTime).getMinutes()
      : 7 * 60; // Default 7 AM

    // Peak focus is typically 2-4 hours after waking
    const peakStart = wakeTimeMinutes + 120;
    const peakHours = [
      this.minutesToTime(peakStart),
      this.minutesToTime(peakStart + 60),
      this.minutesToTime(peakStart + 120),
    ];

    // Post-lunch dip around 1-3 PM
    const lowEnergyHours = ['13:00', '14:00', '15:00'];

    // Recommended session length based on focus capacity
    let recommendedSessionLength: number;
    let maxProductiveHours: number;

    switch (level) {
      case 'optimal':
        recommendedSessionLength = 50;
        maxProductiveHours = 6;
        break;
      case 'good':
        recommendedSessionLength = 45;
        maxProductiveHours = 5;
        break;
      case 'moderate':
        recommendedSessionLength = 35;
        maxProductiveHours = 4;
        break;
      case 'limited':
        recommendedSessionLength = 25;
        maxProductiveHours = 3;
        break;
      case 'poor':
        recommendedSessionLength = 20;
        maxProductiveHours = 2;
        break;
    }

    return {
      level,
      score,
      peakHours,
      lowEnergyHours,
      recommendedSessionLength,
      maxProductiveHours,
      factors,
    };
  }

  /**
   * Get sleep recommendations
   */
  static async getRecommendations(): Promise<SleepRecommendation[]> {
    const analysis = await this.analyzeSleep(14);
    const goal = await this.getGoal();
    const recommendations: SleepRecommendation[] = [];

    // Duration recommendation
    if (analysis.averageDuration < goal.targetDuration - 30) {
      recommendations.push({
        type: 'duration',
        title: 'Increase Sleep Duration',
        description: `You're averaging ${Math.round(analysis.averageDuration / 60 * 10) / 10} hours. Try to get ${Math.round(goal.targetDuration / 60)} hours for better focus.`,
        targetValue: `${Math.round(goal.targetDuration / 60)} hours`,
        currentValue: `${Math.round(analysis.averageDuration / 60 * 10) / 10} hours`,
        priority: analysis.averageDuration < 360 ? 'high' : 'medium',
        impact: '+15% focus capacity',
      });
    }

    // Consistency recommendation
    if (analysis.consistency < 70) {
      recommendations.push({
        type: 'consistency',
        title: 'Improve Sleep Schedule',
        description: 'Your bedtime varies too much. A consistent schedule improves sleep quality and focus.',
        targetValue: '80%+ consistency',
        currentValue: `${analysis.consistency}% consistent`,
        priority: 'medium',
        impact: '+10% sleep quality',
      });
    }

    // Sleep debt recommendation
    if (analysis.sleepDebt > 120) {
      recommendations.push({
        type: 'recovery',
        title: 'Recover Sleep Debt',
        description: `You have ${Math.round(analysis.sleepDebt / 60)} hours of sleep debt. Try going to bed 30 minutes earlier this week.`,
        targetValue: '< 1 hour debt',
        currentValue: `${Math.round(analysis.sleepDebt / 60)} hours debt`,
        priority: analysis.sleepDebt > 240 ? 'high' : 'medium',
        impact: 'Restore full focus capacity',
      });
    }

    // Quality recommendation
    if (analysis.averageQuality < 70) {
      recommendations.push({
        type: 'bedtime',
        title: 'Improve Sleep Quality',
        description: 'Your sleep quality is below optimal. Try avoiding screens 1 hour before bed.',
        targetValue: '85+ quality score',
        currentValue: `${analysis.averageQuality} quality score`,
        priority: 'medium',
        impact: '+20% morning energy',
      });
    }

    // Deep sleep recommendation
    if (analysis.deepSleepPercent < 15) {
      recommendations.push({
        type: 'bedtime',
        title: 'Increase Deep Sleep',
        description: 'Low deep sleep affects memory and recovery. Exercise earlier in the day can help.',
        targetValue: '15-20% deep sleep',
        currentValue: `${analysis.deepSleepPercent}% deep sleep`,
        priority: 'low',
        impact: 'Better memory consolidation',
      });
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }

  /**
   * Get optimal bedtime for tomorrow's schedule
   */
  static async getOptimalBedtime(
    wakeTime: string, // HH:MM
    importantMeetingTime?: string // HH:MM
  ): Promise<{
    bedtime: string;
    reason: string;
    sleepDuration: number;
  }> {
    const goal = await this.getGoal();
    const analysis = await this.analyzeSleep(7);

    // Parse wake time
    const [wakeHour, wakeMinute] = wakeTime.split(':').map(Number);
    const wakeMinutes = wakeHour * 60 + wakeMinute;

    // Calculate target sleep duration (adjust for sleep debt)
    let targetDuration = goal.targetDuration;
    if (analysis.sleepDebt > 60) {
      // Add 15-30 minutes to recover debt
      targetDuration += Math.min(30, analysis.sleepDebt * DEBT_RECOVERY_RATE);
    }

    // Account for sleep latency (time to fall asleep) ~15 minutes
    const sleepLatency = 15;

    // Calculate bedtime
    let bedtimeMinutes = wakeMinutes - targetDuration - sleepLatency;
    if (bedtimeMinutes < 0) {
      bedtimeMinutes += 24 * 60; // Wrap to previous day
    }

    let reason = 'Based on your wake time and sleep goals';

    // Adjust if there's an important meeting
    if (importantMeetingTime) {
      const [meetHour, meetMinute] = importantMeetingTime.split(':').map(Number);
      const meetMinutes = meetHour * 60 + meetMinute;

      // If meeting is in the morning, ensure enough sleep + prep time
      if (meetMinutes < wakeMinutes + 120) {
        const idealWake = meetMinutes - 90; // 1.5 hours before meeting
        const idealBedtime = idealWake - targetDuration - sleepLatency;
        if (idealBedtime < bedtimeMinutes) {
          bedtimeMinutes = idealBedtime;
          reason = `Optimized for your ${importantMeetingTime} meeting`;
        }
      }
    }

    return {
      bedtime: this.minutesToTime(bedtimeMinutes),
      reason,
      sleepDuration: Math.round(targetDuration),
    };
  }

  /**
   * Set bedtime reminder
   */
  static async setBedtimeReminder(
    targetBedtime: string,
    reminderMinutesBefore: number = 30,
    smartAdjust: boolean = true
  ): Promise<BedtimeReminder> {
    const [hour, minute] = targetBedtime.split(':').map(Number);
    const reminderMinutes = hour * 60 + minute - reminderMinutesBefore;

    const reminder: BedtimeReminder = {
      id: `bedtime_${Date.now()}`,
      targetBedtime,
      reminderTime: this.minutesToTime(reminderMinutes),
      isEnabled: true,
      message: `Time to wind down! Your target bedtime is ${targetBedtime}.`,
      smartAdjust,
    };

    await AsyncStorage.setItem(this.REMINDER_KEY, JSON.stringify(reminder));

    // In production, schedule native notification
    console.log('[SleepFocus] Bedtime reminder set for', reminder.reminderTime);

    return reminder;
  }

  /**
   * Get bedtime reminder
   */
  static async getBedtimeReminder(): Promise<BedtimeReminder | null> {
    try {
      const data = await AsyncStorage.getItem(this.REMINDER_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  /**
   * Get/set sleep goal
   */
  static async getGoal(): Promise<SleepGoal> {
    try {
      const data = await AsyncStorage.getItem(this.GOAL_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    return {
      targetDuration: 480, // 8 hours
      targetBedtime: '22:30',
      targetWakeTime: '06:30',
      targetQuality: 80,
      allowWeekendVariation: true,
      weekendBedtimeShift: 60, // 1 hour later on weekends
    };
  }

  static async setGoal(goal: Partial<SleepGoal>): Promise<SleepGoal> {
    const current = await this.getGoal();
    const updated = { ...current, ...goal };
    await AsyncStorage.setItem(this.GOAL_KEY, JSON.stringify(updated));
    return updated;
  }

  /**
   * Sync with HealthKit (simulated)
   */
  static async syncWithHealthKit(): Promise<SleepRecord[]> {
    // In production, this would call:
    // const sleepData = await AppleHealthKit.getSleepSamples({...});

    console.log('[SleepFocus] Syncing with HealthKit...');

    // Return simulated data for demo
    const today = new Date();
    const records: SleepRecord[] = [];

    for (let i = 1; i <= 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);

      const bedtime = new Date(date);
      bedtime.setHours(22 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60));

      const wakeTime = new Date(date);
      wakeTime.setDate(wakeTime.getDate() + 1);
      wakeTime.setHours(6 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60));

      const totalDuration = Math.round((wakeTime.getTime() - bedtime.getTime()) / 60000);

      records.push({
        id: `hk_${date.toISOString().split('T')[0]}`,
        date: date.toISOString().split('T')[0],
        bedtime: bedtime.getTime(),
        wakeTime: wakeTime.getTime(),
        totalDuration,
        sleepEfficiency: 85 + Math.floor(Math.random() * 10),
        stages: this.generateSimulatedStages(bedtime.getTime(), wakeTime.getTime()),
        heartRateAvg: 58 + Math.floor(Math.random() * 8),
        interruptions: Math.floor(Math.random() * 3),
        qualityScore: 70 + Math.floor(Math.random() * 20),
        source: 'healthkit',
      });
    }

    // Save records
    const existing = await this.getAllRecords();
    const merged = [...existing];

    for (const record of records) {
      const idx = merged.findIndex(r => r.date === record.date);
      if (idx >= 0) {
        merged[idx] = record;
      } else {
        merged.push(record);
      }
    }

    await AsyncStorage.setItem(this.RECORDS_KEY, JSON.stringify(merged));

    return records;
  }

  /**
   * Get sleep insights for today
   */
  static async getTodayInsights(): Promise<{
    summary: string;
    focusImpact: string;
    recommendation: string;
    emoji: string;
  }> {
    const lastNight = await this.getLastNightSleep();
    const capacity = await this.calculateFocusCapacity();

    if (!lastNight) {
      return {
        summary: 'No sleep data available',
        focusImpact: 'Unable to assess focus capacity',
        recommendation: 'Connect to Apple Health for personalized insights',
        emoji: '😴',
      };
    }

    const hours = Math.round(lastNight.totalDuration / 60 * 10) / 10;

    if (lastNight.qualityScore >= SLEEP_QUALITY_THRESHOLDS.excellent) {
      return {
        summary: `Excellent! ${hours} hours of quality sleep`,
        focusImpact: `Peak focus capacity today (${capacity.score}%)`,
        recommendation: `Great day for deep work! Aim for ${capacity.maxProductiveHours} hours of focused time.`,
        emoji: '🌟',
      };
    } else if (lastNight.qualityScore >= SLEEP_QUALITY_THRESHOLDS.good) {
      return {
        summary: `Good sleep: ${hours} hours`,
        focusImpact: `Good focus capacity (${capacity.score}%)`,
        recommendation: `${capacity.recommendedSessionLength}-minute sessions recommended today.`,
        emoji: '😊',
      };
    } else if (lastNight.qualityScore >= SLEEP_QUALITY_THRESHOLDS.fair) {
      return {
        summary: `Fair sleep: ${hours} hours`,
        focusImpact: `Moderate focus capacity (${capacity.score}%)`,
        recommendation: 'Take more breaks and consider a short power nap if possible.',
        emoji: '😐',
      };
    } else {
      return {
        summary: `Light sleep: only ${hours} hours`,
        focusImpact: `Limited focus capacity (${capacity.score}%)`,
        recommendation: 'Keep sessions short (20-25 min) and prioritize rest tonight.',
        emoji: '😴',
      };
    }
  }

  // Private helpers

  private static async getAllRecords(): Promise<SleepRecord[]> {
    try {
      const data = await AsyncStorage.getItem(this.RECORDS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private static getDefaultAnalysis(): SleepAnalysis {
    return {
      averageDuration: 420,
      averageQuality: 70,
      averageBedtime: '23:00',
      averageWakeTime: '07:00',
      consistency: 60,
      sleepDebt: 60,
      weekTrend: 'stable',
      deepSleepPercent: 18,
      remSleepPercent: 22,
    };
  }

  private static minutesToTime(minutes: number): string {
    const normalizedMinutes = ((minutes % (24 * 60)) + 24 * 60) % (24 * 60);
    const hours = Math.floor(normalizedMinutes / 60);
    const mins = normalizedMinutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  }

  private static generateSimulatedStages(
    bedtime: number,
    wakeTime: number
  ): SleepStageRecord[] {
    const stages: SleepStageRecord[] = [];
    let currentTime = bedtime;
    const totalDuration = (wakeTime - bedtime) / 60000;

    // Simulate 4-5 sleep cycles (90 min each)
    const cycleCount = Math.floor(totalDuration / 90);

    for (let cycle = 0; cycle < cycleCount; cycle++) {
      // Light sleep (20-30 min)
      const lightDuration = 20 + Math.floor(Math.random() * 10);
      stages.push({
        stage: 'light',
        startTime: currentTime,
        endTime: currentTime + lightDuration * 60000,
        duration: lightDuration,
      });
      currentTime += lightDuration * 60000;

      // Deep sleep (more in first half of night)
      const deepDuration = cycle < cycleCount / 2
        ? 30 + Math.floor(Math.random() * 15)
        : 10 + Math.floor(Math.random() * 10);
      stages.push({
        stage: 'deep',
        startTime: currentTime,
        endTime: currentTime + deepDuration * 60000,
        duration: deepDuration,
      });
      currentTime += deepDuration * 60000;

      // REM sleep (more in second half of night)
      const remDuration = cycle < cycleCount / 2
        ? 10 + Math.floor(Math.random() * 10)
        : 20 + Math.floor(Math.random() * 15);
      stages.push({
        stage: 'rem',
        startTime: currentTime,
        endTime: currentTime + remDuration * 60000,
        duration: remDuration,
      });
      currentTime += remDuration * 60000;
    }

    return stages;
  }
}
