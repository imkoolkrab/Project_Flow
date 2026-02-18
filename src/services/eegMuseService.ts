/**
 * EEG/Muse Integration Service - Brainwave Focus Detection
 *
 * Features:
 * - Muse headband integration
 * - Real-time brainwave monitoring
 * - Focus state detection
 * - Neurofeedback training
 * - Meditation quality tracking
 * - Brain-based session optimization
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type EEGDevice = 'muse_2' | 'muse_s' | 'muse_s_gen2' | 'neurosity' | 'emotiv' | 'generic';

export type BrainwaveType = 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';

export interface EEGDeviceInfo {
  id: string;
  name: string;
  type: EEGDevice;
  firmwareVersion?: string;
  batteryLevel: number;
  isConnected: boolean;
  lastConnected?: number;
  signalQuality: SignalQuality;
}

export type SignalQuality = 'excellent' | 'good' | 'fair' | 'poor' | 'no_signal';

export interface BrainwaveData {
  timestamp: number;
  delta: number; // 0.5-4 Hz (deep sleep)
  theta: number; // 4-8 Hz (relaxation, meditation)
  alpha: number; // 8-12 Hz (calm, alert)
  beta: number; // 12-30 Hz (active thinking)
  gamma: number; // 30-100 Hz (peak focus, insight)
  raw?: number[]; // Raw EEG data
}

export interface FocusState {
  timestamp: number;
  focusScore: number; // 0-100
  state: MentalState;
  dominantWave: BrainwaveType;
  concentration: number; // 0-100
  relaxation: number; // 0-100
  stress: number; // 0-100
  confidence: number; // 0-1 (prediction confidence)
}

export type MentalState =
  | 'deep_focus' // High beta/gamma, low theta
  | 'light_focus' // Moderate beta, some alpha
  | 'relaxed' // High alpha, low beta
  | 'meditative' // High theta, high alpha
  | 'drowsy' // High delta/theta
  | 'stressed' // High beta, erratic
  | 'distracted'; // Fluctuating, no dominant pattern

export interface EEGSession {
  id: string;
  focusSessionId?: string;
  deviceId: string;
  startTime: number;
  endTime?: number;
  duration: number;
  samples: FocusState[];
  summary: EEGSessionSummary;
  artifacts: ArtifactEvent[];
}

export interface EEGSessionSummary {
  averageFocusScore: number;
  peakFocusScore: number;
  focusDuration: number; // minutes in focus state
  dominantState: MentalState;
  stateDistribution: Record<MentalState, number>; // percentage
  waveDistribution: Record<BrainwaveType, number>; // average power
  focusConsistency: number; // 0-100
  improvementFromBaseline: number; // percentage
}

export interface ArtifactEvent {
  timestamp: number;
  type: 'blink' | 'jaw_clench' | 'movement' | 'electrode_issue';
  duration: number;
  affectedChannels: string[];
}

export interface NeurofeedbackConfig {
  targetState: MentalState;
  feedbackType: FeedbackType;
  sensitivity: number; // 0-1
  rewardThreshold: number; // Focus score threshold for reward
  audioFeedback: boolean;
  visualFeedback: boolean;
  hapticFeedback: boolean;
  adaptiveDifficulty: boolean;
}

export type FeedbackType =
  | 'audio_tone' // Pitch changes with focus
  | 'audio_volume' // Volume changes with focus
  | 'visual_brightness' // Screen brightness
  | 'visual_animation' // Animation speed/complexity
  | 'haptic_pulse' // Vibration patterns
  | 'ambient_sound'; // Soundscape intensity

export interface NeurofeedbackSession {
  id: string;
  config: NeurofeedbackConfig;
  startTime: number;
  endTime?: number;
  rewardCount: number;
  longestFocusStreak: number; // seconds
  currentStreak: number;
  progressToGoal: number; // 0-100
}

export interface BrainProfile {
  userId: string;
  baselineMeasured: boolean;
  baselineDate?: number;
  baseline: {
    focusScore: number;
    relaxationScore: number;
    waveBaseline: Record<BrainwaveType, number>;
  };
  optimalState: {
    peakFocusWaves: Record<BrainwaveType, number>;
    peakRelaxationWaves: Record<BrainwaveType, number>;
    bestTimeOfDay: string;
  };
  trainingProgress: {
    totalSessions: number;
    totalMinutes: number;
    averageImprovement: number;
    achievements: string[];
  };
}

export interface EEGCalibration {
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  progress: number; // 0-100
  steps: CalibrationStep[];
  currentStep: number;
  results?: CalibrationResults;
}

export interface CalibrationStep {
  name: string;
  instruction: string;
  duration: number; // seconds
  targetState: 'eyes_open' | 'eyes_closed' | 'focus' | 'relax';
  completed: boolean;
  data?: BrainwaveData[];
}

export interface CalibrationResults {
  signalQuality: Record<string, SignalQuality>; // per electrode
  baselineFocus: number;
  baselineRelaxation: number;
  waveBaseline: Record<BrainwaveType, number>;
  recommendations: string[];
}

// Muse electrode positions
const MUSE_ELECTRODES = ['AF7', 'AF8', 'TP9', 'TP10', 'Fpz'];

// Focus detection thresholds
const FOCUS_THRESHOLDS = {
  deep_focus: { beta: 0.6, gamma: 0.4, theta: 0.2 },
  light_focus: { beta: 0.4, gamma: 0.2, theta: 0.3 },
  relaxed: { alpha: 0.5, theta: 0.3, beta: 0.2 },
  meditative: { theta: 0.5, alpha: 0.4, beta: 0.1 },
};

// Supported devices configuration
export const SUPPORTED_DEVICES: Record<EEGDevice, {
  name: string;
  channels: number;
  sampleRate: number;
  features: string[];
}> = {
  muse_2: {
    name: 'Muse 2',
    channels: 4,
    sampleRate: 256,
    features: ['eeg', 'ppg', 'accelerometer', 'gyroscope'],
  },
  muse_s: {
    name: 'Muse S',
    channels: 4,
    sampleRate: 256,
    features: ['eeg', 'ppg', 'accelerometer', 'gyroscope', 'sleep'],
  },
  muse_s_gen2: {
    name: 'Muse S (Gen 2)',
    channels: 4,
    sampleRate: 256,
    features: ['eeg', 'ppg', 'accelerometer', 'gyroscope', 'sleep', 'improved_sensors'],
  },
  neurosity: {
    name: 'Neurosity Crown',
    channels: 8,
    sampleRate: 256,
    features: ['eeg', 'focus_detection', 'calm_detection'],
  },
  emotiv: {
    name: 'Emotiv Insight',
    channels: 5,
    sampleRate: 128,
    features: ['eeg', 'performance_metrics'],
  },
  generic: {
    name: 'Generic EEG',
    channels: 4,
    sampleRate: 256,
    features: ['eeg'],
  },
};

export class EEGMuseService {
  private static DEVICE_KEY = 'eegDevice';
  private static PROFILE_KEY = 'brainProfile';
  private static SESSIONS_KEY = 'eegSessions';
  private static CALIBRATION_KEY = 'eegCalibration';

  private static currentDevice: EEGDeviceInfo | null = null;
  private static isStreaming: boolean = false;
  private static currentSession: EEGSession | null = null;
  private static neurofeedbackSession: NeurofeedbackSession | null = null;

  /**
   * Scan for available devices
   */
  static async scanForDevices(): Promise<EEGDeviceInfo[]> {
    // In production, use react-native-ble-plx or expo-bluetooth
    console.log('[EEG] Scanning for devices...');

    // Simulated device discovery
    return new Promise(resolve => {
      setTimeout(() => {
        resolve([
          {
            id: 'muse_001',
            name: 'Muse-A1B2',
            type: 'muse_2',
            firmwareVersion: '7.8.0',
            batteryLevel: 85,
            isConnected: false,
            signalQuality: 'no_signal',
          },
        ]);
      }, 2000);
    });
  }

  /**
   * Connect to device
   */
  static async connect(deviceId: string): Promise<EEGDeviceInfo | null> {
    console.log(`[EEG] Connecting to device: ${deviceId}`);

    // In production, establish BLE connection
    return new Promise(resolve => {
      setTimeout(async () => {
        const device: EEGDeviceInfo = {
          id: deviceId,
          name: 'Muse-A1B2',
          type: 'muse_2',
          firmwareVersion: '7.8.0',
          batteryLevel: 85,
          isConnected: true,
          lastConnected: Date.now(),
          signalQuality: 'good',
        };

        this.currentDevice = device;
        await AsyncStorage.setItem(this.DEVICE_KEY, JSON.stringify(device));

        console.log('[EEG] Connected successfully');
        resolve(device);
      }, 1500);
    });
  }

  /**
   * Disconnect from device
   */
  static async disconnect(): Promise<void> {
    if (!this.currentDevice) return;

    if (this.isStreaming) {
      await this.stopStreaming();
    }

    this.currentDevice.isConnected = false;
    this.currentDevice = null;

    console.log('[EEG] Disconnected');
  }

  /**
   * Get connected device
   */
  static async getConnectedDevice(): Promise<EEGDeviceInfo | null> {
    if (this.currentDevice?.isConnected) {
      return this.currentDevice;
    }

    try {
      const data = await AsyncStorage.getItem(this.DEVICE_KEY);
      if (data) {
        const device = JSON.parse(data);
        // Try to reconnect
        return this.connect(device.id);
      }
    } catch {}

    return null;
  }

  /**
   * Start EEG streaming
   */
  static async startStreaming(
    focusSessionId?: string,
    onData?: (data: FocusState) => void
  ): Promise<EEGSession> {
    if (!this.currentDevice?.isConnected) {
      throw new Error('No device connected');
    }

    if (this.isStreaming) {
      throw new Error('Already streaming');
    }

    this.isStreaming = true;

    this.currentSession = {
      id: `eeg_${Date.now()}`,
      focusSessionId,
      deviceId: this.currentDevice.id,
      startTime: Date.now(),
      duration: 0,
      samples: [],
      summary: this.getEmptySummary(),
      artifacts: [],
    };

    // Start data collection
    this.startDataCollection(onData);

    console.log('[EEG] Streaming started');
    return this.currentSession;
  }

  /**
   * Stop EEG streaming
   */
  static async stopStreaming(): Promise<EEGSession | null> {
    if (!this.isStreaming || !this.currentSession) {
      return null;
    }

    this.isStreaming = false;
    this.currentSession.endTime = Date.now();
    this.currentSession.duration = Math.round(
      (this.currentSession.endTime - this.currentSession.startTime) / 1000 / 60
    );

    // Calculate summary
    this.currentSession.summary = this.calculateSessionSummary(this.currentSession);

    // Save session
    await this.saveSession(this.currentSession);

    // Update profile
    await this.updateBrainProfile(this.currentSession);

    const session = this.currentSession;
    this.currentSession = null;

    console.log('[EEG] Streaming stopped');
    return session;
  }

  /**
   * Get real-time focus state
   */
  static getCurrentFocusState(): FocusState | null {
    if (!this.currentSession || this.currentSession.samples.length === 0) {
      return null;
    }

    return this.currentSession.samples[this.currentSession.samples.length - 1];
  }

  /**
   * Start neurofeedback session
   */
  static async startNeurofeedback(
    config: NeurofeedbackConfig
  ): Promise<NeurofeedbackSession> {
    if (!this.isStreaming) {
      await this.startStreaming();
    }

    this.neurofeedbackSession = {
      id: `nf_${Date.now()}`,
      config,
      startTime: Date.now(),
      rewardCount: 0,
      longestFocusStreak: 0,
      currentStreak: 0,
      progressToGoal: 0,
    };

    console.log(`[EEG] Neurofeedback started: ${config.targetState}`);
    return this.neurofeedbackSession;
  }

  /**
   * Stop neurofeedback session
   */
  static async stopNeurofeedback(): Promise<NeurofeedbackSession | null> {
    if (!this.neurofeedbackSession) return null;

    this.neurofeedbackSession.endTime = Date.now();

    const session = this.neurofeedbackSession;
    this.neurofeedbackSession = null;

    console.log('[EEG] Neurofeedback stopped');
    return session;
  }

  /**
   * Start calibration
   */
  static async startCalibration(): Promise<EEGCalibration> {
    if (!this.currentDevice?.isConnected) {
      throw new Error('No device connected');
    }

    const calibration: EEGCalibration = {
      status: 'in_progress',
      progress: 0,
      steps: [
        {
          name: 'Signal Check',
          instruction: 'Sit still and relax. We\'re checking your signal quality.',
          duration: 10,
          targetState: 'eyes_open',
          completed: false,
        },
        {
          name: 'Eyes Closed Baseline',
          instruction: 'Close your eyes and relax. Breathe naturally.',
          duration: 60,
          targetState: 'eyes_closed',
          completed: false,
        },
        {
          name: 'Eyes Open Baseline',
          instruction: 'Open your eyes and look at the screen. Stay relaxed.',
          duration: 60,
          targetState: 'eyes_open',
          completed: false,
        },
        {
          name: 'Focus Test',
          instruction: 'Focus on the dot in the center. Try not to blink.',
          duration: 60,
          targetState: 'focus',
          completed: false,
        },
        {
          name: 'Relaxation Test',
          instruction: 'Close your eyes and think of a calm place.',
          duration: 60,
          targetState: 'relax',
          completed: false,
        },
      ],
      currentStep: 0,
    };

    await AsyncStorage.setItem(this.CALIBRATION_KEY, JSON.stringify(calibration));
    return calibration;
  }

  /**
   * Complete calibration step
   */
  static async completeCalibrationStep(
    stepIndex: number,
    data: BrainwaveData[]
  ): Promise<EEGCalibration> {
    const calibration = await this.getCalibration();
    if (!calibration || stepIndex >= calibration.steps.length) {
      throw new Error('Invalid calibration state');
    }

    calibration.steps[stepIndex].completed = true;
    calibration.steps[stepIndex].data = data;
    calibration.currentStep = stepIndex + 1;
    calibration.progress = Math.round(
      ((stepIndex + 1) / calibration.steps.length) * 100
    );

    // If all steps completed, calculate results
    if (calibration.currentStep >= calibration.steps.length) {
      calibration.status = 'completed';
      calibration.results = this.calculateCalibrationResults(calibration);

      // Update brain profile with baseline
      const profile = await this.getBrainProfile();
      profile.baselineMeasured = true;
      profile.baselineDate = Date.now();
      profile.baseline = {
        focusScore: calibration.results.baselineFocus,
        relaxationScore: calibration.results.baselineRelaxation,
        waveBaseline: calibration.results.waveBaseline,
      };
      await this.saveBrainProfile(profile);
    }

    await AsyncStorage.setItem(this.CALIBRATION_KEY, JSON.stringify(calibration));
    return calibration;
  }

  /**
   * Get brain profile
   */
  static async getBrainProfile(): Promise<BrainProfile> {
    try {
      const data = await AsyncStorage.getItem(this.PROFILE_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    return {
      userId: 'current_user',
      baselineMeasured: false,
      baseline: {
        focusScore: 50,
        relaxationScore: 50,
        waveBaseline: {
          delta: 0.2,
          theta: 0.2,
          alpha: 0.2,
          beta: 0.2,
          gamma: 0.2,
        },
      },
      optimalState: {
        peakFocusWaves: { delta: 0.1, theta: 0.15, alpha: 0.2, beta: 0.35, gamma: 0.2 },
        peakRelaxationWaves: { delta: 0.15, theta: 0.25, alpha: 0.4, beta: 0.15, gamma: 0.05 },
        bestTimeOfDay: '10:00',
      },
      trainingProgress: {
        totalSessions: 0,
        totalMinutes: 0,
        averageImprovement: 0,
        achievements: [],
      },
    };
  }

  /**
   * Get EEG session history
   */
  static async getSessionHistory(limit: number = 10): Promise<EEGSession[]> {
    try {
      const data = await AsyncStorage.getItem(this.SESSIONS_KEY);
      const sessions: EEGSession[] = data ? JSON.parse(data) : [];
      return sessions.slice(-limit).reverse();
    } catch {
      return [];
    }
  }

  /**
   * Get focus insights from EEG data
   */
  static async getFocusInsights(): Promise<{
    bestFocusTime: string;
    averageFocusScore: number;
    focusTrend: 'improving' | 'stable' | 'declining';
    recommendations: string[];
  }> {
    const sessions = await this.getSessionHistory(20);
    const profile = await this.getBrainProfile();

    if (sessions.length < 3) {
      return {
        bestFocusTime: '10:00 AM',
        averageFocusScore: 50,
        focusTrend: 'stable',
        recommendations: [
          'Complete more sessions to discover your brain patterns',
          'Try calibrating your device for better accuracy',
        ],
      };
    }

    // Calculate average focus score
    const avgScore = sessions.reduce(
      (sum, s) => sum + s.summary.averageFocusScore,
      0
    ) / sessions.length;

    // Calculate trend
    const recentSessions = sessions.slice(0, 5);
    const olderSessions = sessions.slice(5, 10);
    const recentAvg = recentSessions.reduce(
      (sum, s) => sum + s.summary.averageFocusScore,
      0
    ) / recentSessions.length;
    const olderAvg = olderSessions.length > 0
      ? olderSessions.reduce((sum, s) => sum + s.summary.averageFocusScore, 0) / olderSessions.length
      : recentAvg;

    let focusTrend: 'improving' | 'stable' | 'declining' = 'stable';
    if (recentAvg - olderAvg > 5) focusTrend = 'improving';
    if (olderAvg - recentAvg > 5) focusTrend = 'declining';

    // Generate recommendations
    const recommendations: string[] = [];

    if (avgScore < 60) {
      recommendations.push('Try neurofeedback training to improve focus');
    }

    if (profile.optimalState.bestTimeOfDay) {
      recommendations.push(
        `Your brain focuses best around ${profile.optimalState.bestTimeOfDay}`
      );
    }

    if (focusTrend === 'improving') {
      recommendations.push('Great progress! Your focus is improving.');
    } else if (focusTrend === 'declining') {
      recommendations.push('Consider taking breaks and ensuring good sleep.');
    }

    return {
      bestFocusTime: profile.optimalState.bestTimeOfDay || '10:00 AM',
      averageFocusScore: Math.round(avgScore),
      focusTrend,
      recommendations,
    };
  }

  /**
   * Check signal quality
   */
  static async checkSignalQuality(): Promise<Record<string, SignalQuality>> {
    if (!this.currentDevice?.isConnected) {
      return {};
    }

    // In production, check actual electrode signals
    const quality: Record<string, SignalQuality> = {};
    for (const electrode of MUSE_ELECTRODES) {
      quality[electrode] = Math.random() > 0.3 ? 'good' : 'fair';
    }

    return quality;
  }

  // Private helpers

  private static startDataCollection(onData?: (data: FocusState) => void): void {
    // In production, subscribe to BLE characteristic notifications
    // Simulated data for demo

    const interval = setInterval(() => {
      if (!this.isStreaming || !this.currentSession) {
        clearInterval(interval);
        return;
      }

      const brainwaves = this.generateSimulatedBrainwaves();
      const focusState = this.analyzeBrainwaves(brainwaves);

      this.currentSession.samples.push(focusState);

      // Check neurofeedback
      if (this.neurofeedbackSession) {
        this.processNeurofeedback(focusState);
      }

      if (onData) {
        onData(focusState);
      }
    }, 1000); // 1 Hz for demo, actual would be 256 Hz
  }

  private static generateSimulatedBrainwaves(): BrainwaveData {
    // Simulate realistic brainwave patterns
    const baseTime = Date.now();
    const variation = Math.sin(baseTime / 5000) * 0.2;

    return {
      timestamp: baseTime,
      delta: 0.15 + Math.random() * 0.1,
      theta: 0.2 + Math.random() * 0.1 + variation,
      alpha: 0.25 + Math.random() * 0.1 - variation,
      beta: 0.25 + Math.random() * 0.15,
      gamma: 0.1 + Math.random() * 0.1,
    };
  }

  private static analyzeBrainwaves(data: BrainwaveData): FocusState {
    // Normalize wave powers
    const total = data.delta + data.theta + data.alpha + data.beta + data.gamma;
    const normalized = {
      delta: data.delta / total,
      theta: data.theta / total,
      alpha: data.alpha / total,
      beta: data.beta / total,
      gamma: data.gamma / total,
    };

    // Determine mental state
    let state: MentalState = 'distracted';
    let focusScore = 50;

    // High beta + gamma = focus
    if (normalized.beta > 0.35 && normalized.gamma > 0.15) {
      state = 'deep_focus';
      focusScore = 80 + Math.random() * 20;
    } else if (normalized.beta > 0.25 && normalized.alpha > 0.2) {
      state = 'light_focus';
      focusScore = 60 + Math.random() * 15;
    } else if (normalized.alpha > 0.4 && normalized.theta > 0.2) {
      state = 'meditative';
      focusScore = 40 + Math.random() * 15;
    } else if (normalized.alpha > 0.35) {
      state = 'relaxed';
      focusScore = 35 + Math.random() * 15;
    } else if (normalized.delta > 0.3 || normalized.theta > 0.35) {
      state = 'drowsy';
      focusScore = 20 + Math.random() * 15;
    }

    // Find dominant wave
    const waves: [BrainwaveType, number][] = [
      ['delta', normalized.delta],
      ['theta', normalized.theta],
      ['alpha', normalized.alpha],
      ['beta', normalized.beta],
      ['gamma', normalized.gamma],
    ];
    const dominantWave = waves.sort((a, b) => b[1] - a[1])[0][0];

    return {
      timestamp: data.timestamp,
      focusScore: Math.round(focusScore),
      state,
      dominantWave,
      concentration: Math.round((normalized.beta + normalized.gamma) * 100),
      relaxation: Math.round((normalized.alpha + normalized.theta) * 80),
      stress: Math.round(normalized.beta > 0.4 ? (normalized.beta - 0.3) * 100 : 10),
      confidence: 0.8,
    };
  }

  private static processNeurofeedback(state: FocusState): void {
    if (!this.neurofeedbackSession) return;

    const config = this.neurofeedbackSession.config;

    // Check if current state matches target
    const isOnTarget = state.focusScore >= config.rewardThreshold;

    if (isOnTarget) {
      this.neurofeedbackSession.currentStreak += 1;
      if (this.neurofeedbackSession.currentStreak > this.neurofeedbackSession.longestFocusStreak) {
        this.neurofeedbackSession.longestFocusStreak = this.neurofeedbackSession.currentStreak;
      }

      // Give reward every 5 seconds of sustained focus
      if (this.neurofeedbackSession.currentStreak % 5 === 0) {
        this.neurofeedbackSession.rewardCount += 1;
        this.triggerFeedback(config, 'reward');
      }
    } else {
      if (this.neurofeedbackSession.currentStreak > 3) {
        this.triggerFeedback(config, 'lost_focus');
      }
      this.neurofeedbackSession.currentStreak = 0;
    }

    // Update progress (simplified: target 10 rewards)
    this.neurofeedbackSession.progressToGoal = Math.min(
      100,
      (this.neurofeedbackSession.rewardCount / 10) * 100
    );
  }

  private static triggerFeedback(
    config: NeurofeedbackConfig,
    type: 'reward' | 'lost_focus'
  ): void {
    // In production, trigger actual feedback
    if (type === 'reward') {
      if (config.audioFeedback) console.log('[EEG] Audio reward');
      if (config.hapticFeedback) console.log('[EEG] Haptic reward');
      if (config.visualFeedback) console.log('[EEG] Visual reward');
    } else {
      console.log('[EEG] Focus lost - gentle reminder');
    }
  }

  private static calculateSessionSummary(session: EEGSession): EEGSessionSummary {
    const samples = session.samples;
    if (samples.length === 0) {
      return this.getEmptySummary();
    }

    const focusScores = samples.map(s => s.focusScore);
    const avgFocus = focusScores.reduce((a, b) => a + b, 0) / focusScores.length;
    const peakFocus = Math.max(...focusScores);

    // Count time in each state
    const stateCounts: Record<MentalState, number> = {
      deep_focus: 0,
      light_focus: 0,
      relaxed: 0,
      meditative: 0,
      drowsy: 0,
      stressed: 0,
      distracted: 0,
    };

    for (const sample of samples) {
      stateCounts[sample.state] += 1;
    }

    const stateDistribution: Record<MentalState, number> = {} as any;
    for (const [state, count] of Object.entries(stateCounts)) {
      stateDistribution[state as MentalState] = Math.round((count / samples.length) * 100);
    }

    const dominantState = Object.entries(stateCounts)
      .sort(([, a], [, b]) => b - a)[0][0] as MentalState;

    const focusDuration = Math.round(
      ((stateCounts.deep_focus + stateCounts.light_focus) / samples.length) * session.duration
    );

    // Calculate focus consistency (inverse of standard deviation)
    const mean = avgFocus;
    const squaredDiffs = focusScores.map(s => Math.pow(s - mean, 2));
    const avgSquaredDiff = squaredDiffs.reduce((a, b) => a + b, 0) / squaredDiffs.length;
    const stdDev = Math.sqrt(avgSquaredDiff);
    const consistency = Math.round(Math.max(0, 100 - stdDev));

    return {
      averageFocusScore: Math.round(avgFocus),
      peakFocusScore: peakFocus,
      focusDuration,
      dominantState,
      stateDistribution,
      waveDistribution: {
        delta: 0.15,
        theta: 0.2,
        alpha: 0.25,
        beta: 0.25,
        gamma: 0.15,
      },
      focusConsistency: consistency,
      improvementFromBaseline: 0,
    };
  }

  private static getEmptySummary(): EEGSessionSummary {
    return {
      averageFocusScore: 0,
      peakFocusScore: 0,
      focusDuration: 0,
      dominantState: 'distracted',
      stateDistribution: {
        deep_focus: 0,
        light_focus: 0,
        relaxed: 0,
        meditative: 0,
        drowsy: 0,
        stressed: 0,
        distracted: 100,
      },
      waveDistribution: {
        delta: 0.2,
        theta: 0.2,
        alpha: 0.2,
        beta: 0.2,
        gamma: 0.2,
      },
      focusConsistency: 0,
      improvementFromBaseline: 0,
    };
  }

  private static calculateCalibrationResults(
    calibration: EEGCalibration
  ): CalibrationResults {
    // In production, analyze actual calibration data
    return {
      signalQuality: {
        AF7: 'good',
        AF8: 'good',
        TP9: 'excellent',
        TP10: 'good',
        Fpz: 'fair',
      },
      baselineFocus: 55,
      baselineRelaxation: 60,
      waveBaseline: {
        delta: 0.18,
        theta: 0.22,
        alpha: 0.25,
        beta: 0.23,
        gamma: 0.12,
      },
      recommendations: [
        'Your signal quality is good overall',
        'Peak focus detected in beta/gamma range',
        'Consider neurofeedback training to improve concentration',
      ],
    };
  }

  private static async getCalibration(): Promise<EEGCalibration | null> {
    try {
      const data = await AsyncStorage.getItem(this.CALIBRATION_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  private static async saveSession(session: EEGSession): Promise<void> {
    const data = await AsyncStorage.getItem(this.SESSIONS_KEY);
    const sessions: EEGSession[] = data ? JSON.parse(data) : [];

    // Store without raw samples to save space
    const toStore = {
      ...session,
      samples: session.samples.slice(-100), // Keep last 100 samples only
    };

    sessions.push(toStore);
    await AsyncStorage.setItem(
      this.SESSIONS_KEY,
      JSON.stringify(sessions.slice(-50))
    );
  }

  private static async saveBrainProfile(profile: BrainProfile): Promise<void> {
    await AsyncStorage.setItem(this.PROFILE_KEY, JSON.stringify(profile));
  }

  private static async updateBrainProfile(session: EEGSession): Promise<void> {
    const profile = await this.getBrainProfile();

    profile.trainingProgress.totalSessions += 1;
    profile.trainingProgress.totalMinutes += session.duration;

    // Calculate improvement from baseline
    if (profile.baseline.focusScore > 0) {
      const improvement =
        ((session.summary.averageFocusScore - profile.baseline.focusScore) /
          profile.baseline.focusScore) *
        100;
      session.summary.improvementFromBaseline = Math.round(improvement);

      // Update running average improvement
      const prevTotal = profile.trainingProgress.averageImprovement * (profile.trainingProgress.totalSessions - 1);
      profile.trainingProgress.averageImprovement =
        (prevTotal + improvement) / profile.trainingProgress.totalSessions;
    }

    // Check for achievements
    if (session.summary.peakFocusScore >= 90 && !profile.trainingProgress.achievements.includes('peak_90')) {
      profile.trainingProgress.achievements.push('peak_90');
    }
    if (session.summary.focusConsistency >= 80 && !profile.trainingProgress.achievements.includes('consistent_80')) {
      profile.trainingProgress.achievements.push('consistent_80');
    }

    await this.saveBrainProfile(profile);
  }
}
