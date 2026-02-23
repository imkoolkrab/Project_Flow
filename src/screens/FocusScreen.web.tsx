/**
 * FocusScreen - Web Version
 * Simplified timer for web platform
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const COLORS = {
  bg: '#F2F2F7',
  card: '#FFFFFF',
  textPrimary: '#000000',
  textSecondary: '#3C3C43',
  textTertiary: '#8E8E93',
  blue: '#0D7C66',
  pink: '#E8863A',
  success: '#34C759',
};

interface FocusModeConfig {
  id: string;
  name: string;
  duration: number;
  icon: string;
  color: string;
}

interface FocusScreenProps {
  mode: FocusModeConfig;
  onComplete: () => void;
  onCancel: () => void;
}

export function FocusScreen({ mode, onComplete, onCancel }: FocusScreenProps) {
  const [secondsRemaining, setSecondsRemaining] = useState(mode.duration * 60);
  const [isPaused, setIsPaused] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);
  const progressAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const totalSeconds = mode.duration * 60;
  const progress = secondsRemaining / totalSeconds;
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;

  // Pulse animation
  useEffect(() => {
    if (!isPaused && sessionStarted) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [isPaused, sessionStarted]);

  // Timer countdown
  useEffect(() => {
    if (!sessionStarted || isPaused) return;

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [sessionStarted, isPaused]);

  const handleComplete = useCallback(async () => {
    // Save session
    try {
      const storedMinutes = await AsyncStorage.getItem('flow_todayMinutes');
      const currentMinutes = storedMinutes ? parseInt(storedMinutes, 10) : 0;
      await AsyncStorage.setItem('flow_todayMinutes', (currentMinutes + mode.duration).toString());
    } catch (e) {
      console.log('Failed to save session');
    }
    onComplete();
  }, [mode.duration, onComplete]);

  const handleStart = () => {
    setSessionStarted(true);
  };

  const handlePauseResume = () => {
    setIsPaused((prev) => !prev);
  };

  const formatTime = (mins: number, secs: number) => {
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Ionicons name="close" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{mode.name}</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Timer Display */}
      <View style={styles.timerContainer}>
        <Animated.View
          style={[
            styles.timerCircle,
            { transform: [{ scale: pulseAnim }] },
          ]}
        >
          <View style={styles.timerInner}>
            <Text style={styles.timerText}>{formatTime(minutes, seconds)}</Text>
            <Text style={styles.timerLabel}>
              {isPaused ? 'Paused' : sessionStarted ? 'Focus' : 'Ready'}
            </Text>
          </View>
          {/* Progress Ring */}
          <View style={[styles.progressRing, { opacity: progress }]} />
        </Animated.View>
      </View>

      {/* Session Info */}
      <View style={styles.infoCard}>
        <Ionicons name="information-circle" size={20} color={COLORS.blue} />
        <Text style={styles.infoText}>
          {!sessionStarted
            ? 'Tap Start to begin your focus session'
            : isPaused
            ? 'Session paused. Tap Resume to continue'
            : 'Stay focused! Your session is in progress'}
        </Text>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        {!sessionStarted ? (
          <TouchableOpacity style={styles.startButton} onPress={handleStart}>
            <Ionicons name="play" size={28} color="#FFFFFF" />
            <Text style={styles.buttonText}>Start</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.controlButton, isPaused && styles.resumeButton]}
            onPress={handlePauseResume}
          >
            <Ionicons
              name={isPaused ? 'play' : 'pause'}
              size={28}
              color="#FFFFFF"
            />
            <Text style={styles.buttonText}>{isPaused ? 'Resume' : 'Pause'}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Motivational Message */}
      <Text style={styles.motivation}>
        {sessionStarted && !isPaused
          ? '🎯 You\'re doing great! Stay focused.'
          : 'Every minute of focus builds your success.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 40,
    marginBottom: 40,
  },
  cancelButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  timerCircle: {
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.blue,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  timerInner: {
    alignItems: 'center',
  },
  timerText: {
    fontSize: 64,
    fontWeight: '200',
    color: COLORS.textPrimary,
    letterSpacing: -2,
  },
  timerLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textTertiary,
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  progressRing: {
    position: 'absolute',
    width: 290,
    height: 290,
    borderRadius: 145,
    borderWidth: 4,
    borderColor: COLORS.blue,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 12,
    gap: 12,
    marginBottom: 32,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  controls: {
    alignItems: 'center',
    marginBottom: 24,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.blue,
    paddingVertical: 18,
    paddingHorizontal: 48,
    borderRadius: 30,
    gap: 8,
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.textTertiary,
    paddingVertical: 18,
    paddingHorizontal: 48,
    borderRadius: 30,
    gap: 8,
  },
  resumeButton: {
    backgroundColor: COLORS.success,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  motivation: {
    textAlign: 'center',
    fontSize: 15,
    color: COLORS.textTertiary,
    fontStyle: 'italic',
  },
});
