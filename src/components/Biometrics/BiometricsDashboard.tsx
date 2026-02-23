/**
 * Biometrics Dashboard - Real-time health data visualization
 *
 * Features:
 * - Heart rate monitoring with graph
 * - HRV visualization
 * - Stress level indicator
 * - Flow state detection
 * - Sleep quality correlation
 * - Fatigue alerts
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { COLORS, SPACING, RADIUS, FONT_SIZES, SHADOWS } from '../../constants/theme';
import {
  BiometricsService,
  type StressLevel,
  type FatigueIndicator,
  type FocusPrediction,
  type SleepData,
} from '../../services/biometricsService';

const { width } = Dimensions.get('window');

interface BiometricsDashboardProps {
  isSessionActive?: boolean;
  currentHeartRate?: number;
  currentHRV?: number;
  onStartBreathing?: () => void;
}

export function BiometricsDashboard({
  isSessionActive = false,
  currentHeartRate = 72,
  currentHRV = 45,
  onStartBreathing,
}: BiometricsDashboardProps) {
  const [stressLevel, setStressLevel] = useState<StressLevel | null>(null);
  const [fatigue, setFatigue] = useState<FatigueIndicator | null>(null);
  const [prediction, setPrediction] = useState<FocusPrediction | null>(null);
  const [flowState, setFlowState] = useState({ inFlow: false, duration: 0, quality: 0 });
  const [heartRateHistory, setHeartRateHistory] = useState<number[]>([]);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const flowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadData();
    startPulseAnimation();
  }, []);

  useEffect(() => {
    if (isSessionActive) {
      updateRealTimeData();
    }
  }, [isSessionActive, currentHeartRate]);

  useEffect(() => {
    // Flow state animation
    Animated.timing(flowAnim, {
      toValue: flowState.inFlow ? 1 : 0,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [flowState.inFlow]);

  const loadData = async () => {
    const pred = await BiometricsService.getFocusPrediction();
    setPrediction(pred);

    // Simulate initial data
    setStressLevel({
      level: 35,
      category: 'normal',
      confidence: 0.7,
      factors: ['Good HRV', 'Stable heart rate'],
    });

    setFatigue({
      level: 25,
      needsBreak: false,
      suggestedBreakDuration: 5,
      focusCapacityRemaining: 45,
    });

    // Simulate heart rate history
    const history = Array(20).fill(0).map((_, i) =>
      70 + Math.sin(i * 0.5) * 5 + Math.random() * 3
    );
    setHeartRateHistory(history);
  };

  const updateRealTimeData = () => {
    // Update heart rate history
    setHeartRateHistory(prev => [...prev.slice(-19), currentHeartRate]);

    // Update stress level
    const stress = BiometricsService.calculateStressLevel();
    setStressLevel(stress);

    // Update fatigue
    const fat = BiometricsService.calculateFatigue();
    setFatigue(fat);

    // Detect flow state
    const flow = BiometricsService.detectFlowState();
    setFlowState(flow);
  };

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const getStressColor = (level: number) => {
    if (level < 30) return '#34C759';
    if (level < 50) return '#FFD60A';
    if (level < 70) return '#E8863A';
    return '#FF3B30';
  };

  const flowBorderColor = flowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(20, 163, 139, 0)', 'rgba(20, 163, 139, 1)'],
  });

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Flow State Banner */}
      {flowState.inFlow && (
        <Animated.View style={[styles.flowBanner]}>
          <LinearGradient
            colors={['#14A38B', '#AF52DE']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.flowGradient}
          >
            <View style={styles.flowIcon}>
              <Text style={styles.flowEmoji}>🌊</Text>
            </View>
            <View style={styles.flowContent}>
              <Text style={styles.flowTitle}>You're in Flow State!</Text>
              <Text style={styles.flowSubtitle}>
                {flowState.duration} min of deep focus • {flowState.quality}% quality
              </Text>
            </View>
          </LinearGradient>
        </Animated.View>
      )}

      {/* Heart Rate Card */}
      <Animated.View
        style={[
          styles.heartRateCard,
          { borderColor: flowBorderColor, borderWidth: 2 },
        ]}
      >
        <View style={styles.heartRateHeader}>
          <View style={styles.heartRateLeft}>
            <Animated.View
              style={[
                styles.heartIcon,
                { transform: [{ scale: pulseAnim }] },
              ]}
            >
              <Ionicons name="heart" size={28} color="#FF3B30" />
            </Animated.View>
            <View>
              <Text style={styles.heartRateLabel}>Heart Rate</Text>
              <View style={styles.heartRateValueRow}>
                <Text style={styles.heartRateValue}>{currentHeartRate}</Text>
                <Text style={styles.heartRateUnit}>BPM</Text>
              </View>
            </View>
          </View>
          <View style={styles.heartRateRight}>
            <View style={styles.hrvBadge}>
              <Text style={styles.hrvLabel}>HRV</Text>
              <Text style={styles.hrvValue}>{currentHRV}ms</Text>
            </View>
          </View>
        </View>

        {/* Heart Rate Graph */}
        <View style={styles.graphContainer}>
          <HeartRateGraph data={heartRateHistory} />
        </View>
      </Animated.View>

      {/* Stress & Fatigue Row */}
      <View style={styles.metricsRow}>
        {/* Stress Level */}
        <View style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <View
              style={[
                styles.metricIcon,
                { backgroundColor: getStressColor(stressLevel?.level || 30) + '20' },
              ]}
            >
              <Ionicons
                name="pulse"
                size={20}
                color={getStressColor(stressLevel?.level || 30)}
              />
            </View>
            <Text style={styles.metricTitle}>Stress</Text>
          </View>

          <View style={styles.metricBody}>
            <View style={styles.circularProgress}>
              <CircularProgress
                value={stressLevel?.level || 0}
                color={getStressColor(stressLevel?.level || 30)}
              />
              <Text style={styles.circularValue}>{stressLevel?.level || 0}%</Text>
            </View>
            <Text style={[
              styles.metricCategory,
              { color: getStressColor(stressLevel?.level || 30) },
            ]}>
              {stressLevel?.category?.charAt(0).toUpperCase()}
              {stressLevel?.category?.slice(1)}
            </Text>
          </View>
        </View>

        {/* Fatigue Level */}
        <View style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <View
              style={[
                styles.metricIcon,
                { backgroundColor: '#E8863A' + '20' },
              ]}
            >
              <Ionicons name="battery-half" size={20} color="#E8863A" />
            </View>
            <Text style={styles.metricTitle}>Energy</Text>
          </View>

          <View style={styles.metricBody}>
            <View style={styles.circularProgress}>
              <CircularProgress
                value={100 - (fatigue?.level || 0)}
                color="#34C759"
              />
              <Text style={styles.circularValue}>
                {100 - (fatigue?.level || 0)}%
              </Text>
            </View>
            <Text style={styles.metricSubtext}>
              {fatigue?.focusCapacityRemaining || 45}min left
            </Text>
          </View>
        </View>
      </View>

      {/* Focus Prediction */}
      {prediction && (
        <View style={styles.predictionCard}>
          <LinearGradient
            colors={['#1C1C1E', '#2C2C2E']}
            style={styles.predictionGradient}
          >
            <View style={styles.predictionHeader}>
              <View style={styles.predictionIcon}>
                <Ionicons name="sparkles" size={24} color="#FFD60A" />
              </View>
              <Text style={styles.predictionTitle}>AI Focus Prediction</Text>
            </View>

            <View style={styles.predictionBody}>
              <View style={styles.predictionMetric}>
                <Text style={styles.predictionValue}>
                  {prediction.optimalFocusDuration}
                </Text>
                <Text style={styles.predictionLabel}>Optimal Minutes</Text>
              </View>
              <View style={styles.predictionDivider} />
              <View style={styles.predictionMetric}>
                <Text style={styles.predictionValue}>
                  {Math.round(prediction.expectedFlowProbability * 100)}%
                </Text>
                <Text style={styles.predictionLabel}>Flow Probability</Text>
              </View>
            </View>

            <View style={styles.predictionFactors}>
              <Text style={styles.factorsTitle}>Based on:</Text>
              <View style={styles.factorsRow}>
                <View style={styles.factorBadge}>
                  <Ionicons name="moon" size={12} color="#14A38B" />
                  <Text style={styles.factorText}>
                    Sleep: {Math.round(prediction.factors.sleepQuality)}%
                  </Text>
                </View>
                <View style={styles.factorBadge}>
                  <Ionicons name="heart" size={12} color="#FF3B30" />
                  <Text style={styles.factorText}>
                    HRV: {prediction.factors.hrvBaseline}ms
                  </Text>
                </View>
                <View style={styles.factorBadge}>
                  <Ionicons name="sunny" size={12} color="#E8863A" />
                  <Text style={styles.factorText}>
                    Time: {Math.round(prediction.factors.timeOfDay)}%
                  </Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </View>
      )}

      {/* Break Recommendation */}
      {fatigue?.needsBreak && (
        <TouchableOpacity
          style={styles.breakCard}
          onPress={onStartBreathing}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#E8863A', '#D67830']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.breakGradient}
          >
            <View style={styles.breakIcon}>
              <Ionicons name="pause" size={28} color="#FFFFFF" />
            </View>
            <View style={styles.breakContent}>
              <Text style={styles.breakTitle}>Time for a Break</Text>
              <Text style={styles.breakSubtitle}>
                Your body needs {fatigue.suggestedBreakDuration} minutes to recharge
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* Quick Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={onStartBreathing}
        >
          <View style={[styles.actionIcon, { backgroundColor: '#4FACFE20' }]}>
            <Text style={styles.actionEmoji}>🫁</Text>
          </View>
          <Text style={styles.actionLabel}>Breathing</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <View style={[styles.actionIcon, { backgroundColor: '#14A38B20' }]}>
            <Text style={styles.actionEmoji}>📊</Text>
          </View>
          <Text style={styles.actionLabel}>History</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <View style={[styles.actionIcon, { backgroundColor: '#34C75920' }]}>
            <Text style={styles.actionEmoji}>⚡</Text>
          </View>
          <Text style={styles.actionLabel}>Insights</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// Heart Rate Graph Component
function HeartRateGraph({ data }: { data: number[] }) {
  const maxValue = Math.max(...data, 100);
  const minValue = Math.min(...data, 60);
  const range = maxValue - minValue || 1;

  return (
    <View style={styles.graph}>
      {data.map((value, index) => {
        const height = ((value - minValue) / range) * 60 + 10;
        const isLast = index === data.length - 1;

        return (
          <View
            key={index}
            style={[
              styles.graphBar,
              {
                height,
                backgroundColor: isLast ? '#FF3B30' : '#FF3B3050',
              },
            ]}
          />
        );
      })}
    </View>
  );
}

// Circular Progress Component
function CircularProgress({
  value,
  color,
  size = 60,
}: {
  value: number;
  color: string;
  size?: number;
}) {
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <View style={{ width: size, height: size }}>
      {/* Background circle */}
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: strokeWidth,
          borderColor: color + '20',
        }}
      />
      {/* Progress circle - simplified for RN */}
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: strokeWidth,
          borderColor: color,
          borderRightColor: 'transparent',
          borderBottomColor: value > 25 ? color : 'transparent',
          borderLeftColor: value > 50 ? color : 'transparent',
          borderTopColor: value > 75 ? color : 'transparent',
          transform: [{ rotate: '-90deg' }],
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: 100,
  },
  flowBanner: {
    marginBottom: SPACING.lg,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  flowGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  flowIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowEmoji: {
    fontSize: 24,
  },
  flowContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  flowTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  flowSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  heartRateCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  heartRateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  heartRateLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heartIcon: {
    marginRight: SPACING.md,
  },
  heartRateLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  heartRateValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  heartRateValue: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.text,
  },
  heartRateUnit: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  heartRateRight: {},
  hrvBadge: {
    backgroundColor: '#14A38B20',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  hrvLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#14A38B',
  },
  hrvValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: '#14A38B',
  },
  graphContainer: {
    height: 80,
    marginTop: SPACING.sm,
  },
  graph: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  graphBar: {
    width: (width - SPACING.lg * 2 - SPACING.lg * 2 - 8) / 20 - 2,
    borderRadius: 2,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  metricCard: {
    flex: 1,
    backgroundColor: COLORS.cardBg,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOWS.small,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  metricIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  metricTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  metricBody: {
    alignItems: 'center',
  },
  circularProgress: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  circularValue: {
    position: 'absolute',
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  metricCategory: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  metricSubtext: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  predictionCard: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  predictionGradient: {
    padding: SPACING.lg,
  },
  predictionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  predictionIcon: {
    marginRight: SPACING.sm,
  },
  predictionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  predictionBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  predictionMetric: {
    alignItems: 'center',
    flex: 1,
  },
  predictionValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFD60A',
  },
  predictionLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  predictionDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.lg,
  },
  predictionFactors: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
  },
  factorsTitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  factorsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  factorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  factorText: {
    fontSize: 11,
    color: COLORS.text,
  },
  breakCard: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  breakGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  breakIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  breakContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  breakTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  breakSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    alignItems: 'center',
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  actionEmoji: {
    fontSize: 24,
  },
  actionLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});

export default BiometricsDashboard;
