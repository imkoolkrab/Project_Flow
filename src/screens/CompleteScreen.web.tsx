/**
 * CompleteScreen - Web Version
 * Session completion celebration for web platform
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  bg: '#0D7C66',
  card: '#FFFFFF',
  textPrimary: '#000000',
  textSecondary: '#3C3C43',
  textTertiary: '#8E8E93',
  blue: '#0D7C66',
  green: '#34C759',
};

interface FocusModeConfig {
  id: string;
  name: string;
  duration: number;
  icon: string;
  color: string;
}

interface CompleteScreenProps {
  mode: FocusModeConfig;
  onDone: () => void;
  onStartAnother: () => void;
}

export function CompleteScreen({ mode, onDone, onStartAnother }: CompleteScreenProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Celebration animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.2,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      delay: 200,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <View style={styles.container}>
      {/* Confetti Background Effect */}
      <View style={styles.confettiContainer}>
        {['🎉', '✨', '🌟', '💫', '🎊'].map((emoji, index) => (
          <Text
            key={index}
            style={[
              styles.confetti,
              { left: `${20 + index * 15}%`, top: `${10 + (index % 3) * 20}%` },
            ]}
          >
            {emoji}
          </Text>
        ))}
      </View>

      {/* Main Content */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.successIcon}>
          <Ionicons name="checkmark-circle" size={80} color="#FFFFFF" />
        </View>

        <Text style={styles.title}>Session Complete!</Text>
        <Text style={styles.subtitle}>Great work staying focused</Text>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Ionicons name="time" size={28} color={COLORS.blue} />
            <Text style={styles.statValue}>{mode.duration}</Text>
            <Text style={styles.statLabel}>Minutes</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.statItem}>
            <Ionicons name="flame" size={28} color="#E8863A" />
            <Text style={styles.statValue}>+1</Text>
            <Text style={styles.statLabel}>Streak</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.statItem}>
            <Ionicons name="diamond" size={28} color={COLORS.green} />
            <Text style={styles.statValue}>+{Math.floor(mode.duration / 6)}</Text>
            <Text style={styles.statLabel}>Coins</Text>
          </View>
        </View>

        {/* Motivational Message */}
        <View style={styles.messageCard}>
          <Text style={styles.messageEmoji}>💪</Text>
          <Text style={styles.messageText}>
            Every focused minute builds your success. Keep up the momentum!
          </Text>
        </View>
      </Animated.View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.primaryButton} onPress={onStartAnother}>
          <Ionicons name="refresh" size={24} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>Start Another</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton} onPress={onDone}>
          <Text style={styles.secondaryButtonText}>Done</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  confetti: {
    position: 'absolute',
    fontSize: 32,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  successIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 17,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 32,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 13,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  divider: {
    width: 1,
    backgroundColor: '#E5E5EA',
  },
  messageCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    maxWidth: 340,
  },
  messageEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  messageText: {
    flex: 1,
    fontSize: 15,
    color: '#FFFFFF',
    lineHeight: 22,
  },
  actions: {
    padding: 20,
    paddingBottom: 40,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 16,
    gap: 8,
    marginBottom: 12,
  },
  primaryButtonText: {
    color: COLORS.blue,
    fontSize: 18,
    fontWeight: '600',
  },
  secondaryButton: {
    alignItems: 'center',
    padding: 18,
  },
  secondaryButtonText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
    fontWeight: '500',
  },
});
