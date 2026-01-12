/**
 * On-Device ML Engine
 * Lightweight machine learning for focus prediction and pattern recognition
 * No external dependencies - runs entirely on-device
 */

import { Session } from '../../types';
import {
  ModelWeights,
  PredictionResult,
  TrainingData,
  AIContext
} from './types';

// ============================================
// FEATURE EXTRACTION
// ============================================

/**
 * Extract features from a session for ML processing
 */
export function extractSessionFeatures(session: Session, context: AIContext): number[] {
  const sessionDate = new Date(session.date);
  const hour = sessionDate.getHours();
  const dayOfWeek = sessionDate.getDay();

  return [
    // Time features (normalized 0-1)
    hour / 24,
    Math.sin((2 * Math.PI * hour) / 24), // Cyclical hour encoding
    Math.cos((2 * Math.PI * hour) / 24),
    dayOfWeek / 7,
    dayOfWeek === 0 || dayOfWeek === 6 ? 1 : 0, // Weekend flag

    // Duration features
    session.duration / 60, // Normalized duration
    session.duration === 15 ? 1 : 0,
    session.duration === 25 ? 1 : 0,
    session.duration === 45 ? 1 : 0,
    session.duration === 60 ? 1 : 0,

    // Mode features (one-hot encoded)
    session.mode === 'quick' ? 1 : 0,
    session.mode === 'pomodoro' ? 1 : 0,
    session.mode === 'deep' ? 1 : 0,

    // Success features
    session.completed ? 1 : 0,
    (session.flowScore ?? 3) / 5,
    (session.rating ?? 3) / 5,

    // Context features
    context.streak / 100,
    context.todayMinutes / 120,
    context.weeklyMinutes / 500,
    context.consecutiveDaysActive / 30,
  ];
}

/**
 * Extract context features for prediction
 */
export function extractContextFeatures(context: AIContext): number[] {
  const hour = context.hourOfDay;

  return [
    // Current time
    hour / 24,
    Math.sin((2 * Math.PI * hour) / 24),
    Math.cos((2 * Math.PI * hour) / 24),
    context.dayOfWeek / 7,
    context.isWeekend ? 1 : 0,

    // User state
    context.streak / 100,
    Math.min(context.todayMinutes / 120, 1),
    Math.min(context.weeklyMinutes / 500, 1),
    context.todaySessions / 5,
    context.consecutiveDaysActive / 30,

    // Goal progress
    context.dailyGoal > 0 ? context.todayMinutes / context.dailyGoal : 0.5,
    context.dailyGoal > 0 ? 1 : 0,
  ];
}

// ============================================
// LIGHTWEIGHT NEURAL NETWORK
// ============================================

/**
 * Simple feedforward neural network for on-device inference
 */
export class MicroNeuralNetwork {
  private weights1: number[][];
  private weights2: number[][];
  private bias1: number[];
  private bias2: number[];
  private inputSize: number;
  private hiddenSize: number;
  private outputSize: number;

  constructor(inputSize: number, hiddenSize: number, outputSize: number) {
    this.inputSize = inputSize;
    this.hiddenSize = hiddenSize;
    this.outputSize = outputSize;

    // Initialize weights with Xavier initialization
    this.weights1 = this.initializeWeights(inputSize, hiddenSize);
    this.weights2 = this.initializeWeights(hiddenSize, outputSize);
    this.bias1 = new Array(hiddenSize).fill(0);
    this.bias2 = new Array(outputSize).fill(0);
  }

  private initializeWeights(rows: number, cols: number): number[][] {
    const scale = Math.sqrt(2.0 / (rows + cols));
    return Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => (Math.random() * 2 - 1) * scale)
    );
  }

  private relu(x: number): number {
    return Math.max(0, x);
  }

  private sigmoid(x: number): number {
    return 1 / (1 + Math.exp(-Math.max(-500, Math.min(500, x))));
  }

  private matmul(input: number[], weights: number[][]): number[] {
    return weights[0].map((_, colIdx) =>
      input.reduce((sum, val, rowIdx) => sum + val * weights[rowIdx][colIdx], 0)
    );
  }

  predict(input: number[]): number[] {
    // Hidden layer
    let hidden = this.matmul(input, this.weights1);
    hidden = hidden.map((val, i) => this.relu(val + this.bias1[i]));

    // Output layer
    let output = this.matmul(hidden, this.weights2);
    output = output.map((val, i) => this.sigmoid(val + this.bias2[i]));

    return output;
  }

  /**
   * Simple online learning with gradient descent
   */
  train(input: number[], target: number[], learningRate: number = 0.01): void {
    // Forward pass
    let hidden = this.matmul(input, this.weights1);
    hidden = hidden.map((val, i) => this.relu(val + this.bias1[i]));

    let output = this.matmul(hidden, this.weights2);
    output = output.map((val, i) => this.sigmoid(val + this.bias2[i]));

    // Output error
    const outputError = output.map((o, i) => (target[i] - o) * o * (1 - o));

    // Hidden error
    const hiddenError = this.weights2.map((row, i) =>
      row.reduce((sum, w, j) => sum + w * outputError[j], 0) * (hidden[i] > 0 ? 1 : 0)
    );

    // Update weights2
    for (let i = 0; i < this.hiddenSize; i++) {
      for (let j = 0; j < this.outputSize; j++) {
        this.weights2[i][j] += learningRate * hidden[i] * outputError[j];
      }
    }

    // Update bias2
    for (let j = 0; j < this.outputSize; j++) {
      this.bias2[j] += learningRate * outputError[j];
    }

    // Update weights1
    for (let i = 0; i < this.inputSize; i++) {
      for (let j = 0; j < this.hiddenSize; j++) {
        this.weights1[i][j] += learningRate * input[i] * hiddenError[j];
      }
    }

    // Update bias1
    for (let j = 0; j < this.hiddenSize; j++) {
      this.bias1[j] += learningRate * hiddenError[j];
    }
  }

  /**
   * Export weights for persistence
   */
  exportWeights(): ModelWeights {
    return {
      timeOfDay: this.weights1.slice(0, 5).flat(),
      dayOfWeek: this.weights1.slice(5, 10).flat(),
      sessionHistory: this.weights1.slice(10, 15).flat(),
      moodFactors: this.weights1.slice(15, 20).flat(),
      streakImpact: this.bias1[0],
      consistencyBonus: this.bias2[0],
    };
  }
}

// ============================================
// STATISTICAL MODELS
// ============================================

/**
 * Bayesian probability estimator for success prediction
 */
export class BayesianPredictor {
  private priors: Map<string, number> = new Map();
  private likelihoods: Map<string, Map<string, number>> = new Map();
  private observations: number = 0;

  /**
   * Update model with new observation
   */
  observe(features: Record<string, string>, outcome: boolean): void {
    this.observations++;
    const outcomeKey = outcome ? 'success' : 'failure';

    // Update prior
    const currentPrior = this.priors.get(outcomeKey) ?? 0;
    this.priors.set(outcomeKey, currentPrior + 1);

    // Update likelihoods
    for (const [feature, value] of Object.entries(features)) {
      const key = `${feature}:${value}`;
      if (!this.likelihoods.has(key)) {
        this.likelihoods.set(key, new Map());
      }
      const featureLikelihoods = this.likelihoods.get(key)!;
      const current = featureLikelihoods.get(outcomeKey) ?? 0;
      featureLikelihoods.set(outcomeKey, current + 1);
    }
  }

  /**
   * Predict probability of success given features
   */
  predict(features: Record<string, string>): number {
    if (this.observations < 5) return 0.7; // Default prior

    const successPrior = (this.priors.get('success') ?? 1) / this.observations;
    const failurePrior = (this.priors.get('failure') ?? 1) / this.observations;

    let successLikelihood = 1;
    let failureLikelihood = 1;

    for (const [feature, value] of Object.entries(features)) {
      const key = `${feature}:${value}`;
      const featureLikelihoods = this.likelihoods.get(key);

      if (featureLikelihoods) {
        const successCount = featureLikelihoods.get('success') ?? 1;
        const failureCount = featureLikelihoods.get('failure') ?? 1;
        const totalSuccess = this.priors.get('success') ?? 1;
        const totalFailure = this.priors.get('failure') ?? 1;

        successLikelihood *= successCount / totalSuccess;
        failureLikelihood *= failureCount / totalFailure;
      }
    }

    const successPosterior = successPrior * successLikelihood;
    const failurePosterior = failurePrior * failureLikelihood;

    return successPosterior / (successPosterior + failurePosterior);
  }
}

/**
 * Time series analyzer for trend detection
 */
export class TrendAnalyzer {
  /**
   * Calculate linear regression slope
   */
  static calculateTrend(values: number[]): { slope: number; intercept: number; r2: number } {
    const n = values.length;
    if (n < 2) return { slope: 0, intercept: values[0] ?? 0, r2: 0 };

    const indices = Array.from({ length: n }, (_, i) => i);
    const meanX = indices.reduce((a, b) => a + b, 0) / n;
    const meanY = values.reduce((a, b) => a + b, 0) / n;

    let numerator = 0;
    let denominator = 0;

    for (let i = 0; i < n; i++) {
      numerator += (indices[i] - meanX) * (values[i] - meanY);
      denominator += (indices[i] - meanX) ** 2;
    }

    const slope = denominator !== 0 ? numerator / denominator : 0;
    const intercept = meanY - slope * meanX;

    // Calculate R²
    let ssRes = 0;
    let ssTot = 0;
    for (let i = 0; i < n; i++) {
      const predicted = slope * indices[i] + intercept;
      ssRes += (values[i] - predicted) ** 2;
      ssTot += (values[i] - meanY) ** 2;
    }
    const r2 = ssTot !== 0 ? 1 - ssRes / ssTot : 0;

    return { slope, intercept, r2 };
  }

  /**
   * Detect seasonality in time series
   */
  static detectSeasonality(values: number[], period: number): { strength: number; pattern: number[] } {
    if (values.length < period * 2) {
      return { strength: 0, pattern: [] };
    }

    const pattern = new Array(period).fill(0);
    const counts = new Array(period).fill(0);

    values.forEach((val, idx) => {
      const periodIdx = idx % period;
      pattern[periodIdx] += val;
      counts[periodIdx]++;
    });

    // Average pattern
    for (let i = 0; i < period; i++) {
      pattern[i] = counts[i] > 0 ? pattern[i] / counts[i] : 0;
    }

    // Calculate strength (variance explained by pattern)
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    let ssPattern = 0;
    let ssTotal = 0;

    values.forEach((val, idx) => {
      const periodIdx = idx % period;
      ssPattern += (pattern[periodIdx] - mean) ** 2;
      ssTotal += (val - mean) ** 2;
    });

    const strength = ssTotal > 0 ? ssPattern / ssTotal : 0;

    return { strength: Math.min(strength, 1), pattern };
  }

  /**
   * Detect anomalies using z-score
   */
  static detectAnomalies(values: number[], threshold: number = 2): number[] {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const std = Math.sqrt(
      values.reduce((sum, val) => sum + (val - mean) ** 2, 0) / values.length
    );

    if (std === 0) return [];

    return values
      .map((val, idx) => ({ val, idx, zScore: Math.abs((val - mean) / std) }))
      .filter(item => item.zScore > threshold)
      .map(item => item.idx);
  }
}

/**
 * Clustering for pattern discovery
 */
export class PatternClusterer {
  /**
   * Simple k-means clustering
   */
  static cluster(data: number[][], k: number, maxIterations: number = 100): {
    clusters: number[];
    centroids: number[][]
  } {
    if (data.length === 0) return { clusters: [], centroids: [] };
    if (data.length <= k) {
      return {
        clusters: data.map((_, i) => i % k),
        centroids: data.slice(0, k)
      };
    }

    const dimensions = data[0].length;

    // Initialize centroids randomly
    let centroids = data
      .sort(() => Math.random() - 0.5)
      .slice(0, k)
      .map(row => [...row]);

    let clusters = new Array(data.length).fill(0);

    for (let iter = 0; iter < maxIterations; iter++) {
      // Assign points to nearest centroid
      const newClusters = data.map(point => {
        let minDist = Infinity;
        let minIdx = 0;

        centroids.forEach((centroid, idx) => {
          const dist = point.reduce((sum, val, i) => sum + (val - centroid[i]) ** 2, 0);
          if (dist < minDist) {
            minDist = dist;
            minIdx = idx;
          }
        });

        return minIdx;
      });

      // Check convergence
      if (newClusters.every((c, i) => c === clusters[i])) break;
      clusters = newClusters;

      // Update centroids
      centroids = Array.from({ length: k }, (_, clusterIdx) => {
        const clusterPoints = data.filter((_, i) => clusters[i] === clusterIdx);
        if (clusterPoints.length === 0) return centroids[clusterIdx];

        return Array.from({ length: dimensions }, (_, dim) =>
          clusterPoints.reduce((sum, p) => sum + p[dim], 0) / clusterPoints.length
        );
      });
    }

    return { clusters, centroids };
  }
}

// ============================================
// PREDICTION ENGINE
// ============================================

export class FocusPredictionEngine {
  private neuralNet: MicroNeuralNetwork;
  private bayesian: BayesianPredictor;
  private trained: boolean = false;

  constructor() {
    // 12 input features, 8 hidden neurons, 4 outputs (success prob, optimal duration class)
    this.neuralNet = new MicroNeuralNetwork(12, 8, 4);
    this.bayesian = new BayesianPredictor();
  }

  /**
   * Train on historical sessions
   */
  trainOnSessions(sessions: Session[], context: AIContext): void {
    sessions.forEach(session => {
      const features = extractSessionFeatures(session, context);
      const target = [
        session.completed ? 1 : 0,
        session.duration === 15 ? 1 : 0,
        session.duration === 25 || session.duration === 45 ? 1 : 0,
        session.duration === 60 ? 1 : 0,
      ];

      this.neuralNet.train(features.slice(0, 12), target, 0.01);

      // Train Bayesian model
      const hour = new Date(session.date).getHours();
      this.bayesian.observe({
        timeSlot: hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening',
        duration: session.duration.toString(),
        mode: session.mode,
        weekday: new Date(session.date).getDay() < 6 ? 'weekday' : 'weekend',
      }, session.completed);
    });

    this.trained = true;
  }

  /**
   * Predict session success
   */
  predict(context: AIContext): PredictionResult {
    const features = extractContextFeatures(context);

    if (!this.trained) {
      return {
        value: 0.7,
        confidence: 0.3,
        features: { default: 1 },
      };
    }

    const nnOutput = this.neuralNet.predict(features);
    const bayesianProb = this.bayesian.predict({
      timeSlot: context.hourOfDay < 12 ? 'morning' : context.hourOfDay < 17 ? 'afternoon' : 'evening',
      weekday: context.isWeekend ? 'weekend' : 'weekday',
    });

    // Ensemble prediction
    const combinedProb = 0.6 * nnOutput[0] + 0.4 * bayesianProb;

    return {
      value: combinedProb,
      confidence: Math.min(0.9, 0.3 + context.sessions.length * 0.02),
      features: {
        timeOfDay: features[0],
        streakImpact: features[5],
        todayProgress: features[6],
      },
    };
  }
}
