/**
 * StatsScreen - Web Version
 * Simplified stats display for web platform
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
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
  purple: '#14A38B',
  orange: '#E8863A',
};

export function StatsScreen() {
  const [stats, setStats] = useState({
    streak: 0,
    todayMinutes: 0,
    weekMinutes: 0,
    totalSessions: 0,
    totalMinutes: 0,
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const streak = await AsyncStorage.getItem('flow_streak');
        const todayMinutes = await AsyncStorage.getItem('flow_todayMinutes');
        const weekMinutes = await AsyncStorage.getItem('flow_weekMinutes');
        const totalSessions = await AsyncStorage.getItem('flow_totalSessions');
        const totalMinutes = await AsyncStorage.getItem('flow_totalMinutes');

        setStats({
          streak: streak ? parseInt(streak, 10) : 0,
          todayMinutes: todayMinutes ? parseInt(todayMinutes, 10) : 0,
          weekMinutes: weekMinutes ? parseInt(weekMinutes, 10) : 0,
          totalSessions: totalSessions ? parseInt(totalSessions, 10) : 0,
          totalMinutes: totalMinutes ? parseInt(totalMinutes, 10) : 0,
        });
      } catch (e) {
        console.log('Failed to load stats');
      }
    };
    loadStats();
  }, []);

  const formatHours = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    return `${hours}h ${mins}m`;
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Your Stats</Text>
      <Text style={styles.subtitle}>Track your focus journey</Text>

      {/* Main Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, styles.statCardLarge]}>
          <View style={[styles.iconCircle, { backgroundColor: '#FFF3E8' }]}>
            <Ionicons name="flame" size={28} color={COLORS.pink} />
          </View>
          <Text style={styles.statValue}>{stats.streak}</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </View>

        <View style={[styles.statCard, styles.statCardLarge]}>
          <View style={[styles.iconCircle, { backgroundColor: '#E8F5F1' }]}>
            <Ionicons name="time" size={28} color={COLORS.blue} />
          </View>
          <Text style={styles.statValue}>{stats.todayMinutes}</Text>
          <Text style={styles.statLabel}>Minutes Today</Text>
        </View>
      </View>

      {/* Secondary Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCardSmall}>
          <Ionicons name="calendar" size={24} color={COLORS.purple} />
          <Text style={styles.statValueSmall}>{formatHours(stats.weekMinutes)}</Text>
          <Text style={styles.statLabelSmall}>This Week</Text>
        </View>

        <View style={styles.statCardSmall}>
          <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
          <Text style={styles.statValueSmall}>{stats.totalSessions}</Text>
          <Text style={styles.statLabelSmall}>Sessions</Text>
        </View>

        <View style={styles.statCardSmall}>
          <Ionicons name="hourglass" size={24} color={COLORS.orange} />
          <Text style={styles.statValueSmall}>{formatHours(stats.totalMinutes)}</Text>
          <Text style={styles.statLabelSmall}>Total Time</Text>
        </View>
      </View>

      {/* Weekly Overview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>This Week</Text>
        <View style={styles.weekChart}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
            <View key={index} style={styles.dayColumn}>
              <View
                style={[
                  styles.dayBar,
                  { height: Math.random() * 60 + 20, backgroundColor: COLORS.blue },
                ]}
              />
              <Text style={styles.dayLabel}>{day}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Achievements Preview */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          <TouchableOpacity>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.achievementsRow}>
          <View style={styles.achievementBadge}>
            <Text style={styles.achievementEmoji}>🌟</Text>
            <Text style={styles.achievementName}>First Focus</Text>
          </View>
          <View style={styles.achievementBadge}>
            <Text style={styles.achievementEmoji}>🔥</Text>
            <Text style={styles.achievementName}>Streak Starter</Text>
          </View>
          <View style={[styles.achievementBadge, styles.achievementLocked]}>
            <Text style={styles.achievementEmoji}>🏆</Text>
            <Text style={styles.achievementName}>Champion</Text>
          </View>
        </View>
      </View>

      {/* Insights */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Insights</Text>
        <View style={styles.insightCard}>
          <Ionicons name="bulb" size={24} color={COLORS.orange} />
          <View style={styles.insightContent}>
            <Text style={styles.insightTitle}>Peak Focus Time</Text>
            <Text style={styles.insightText}>
              You focus best in the morning. Try scheduling important tasks between 9-11 AM.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 100,
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 17,
    color: COLORS.textTertiary,
    marginBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statCardLarge: {
    flex: 1,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 36,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: 13,
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCardSmall: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statValueSmall: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  statLabelSmall: {
    fontSize: 11,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 15,
    color: COLORS.blue,
    fontWeight: '500',
  },
  weekChart: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 140,
  },
  dayColumn: {
    alignItems: 'center',
  },
  dayBar: {
    width: 24,
    borderRadius: 12,
    marginBottom: 8,
  },
  dayLabel: {
    fontSize: 12,
    color: COLORS.textTertiary,
    fontWeight: '500',
  },
  achievementsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  achievementBadge: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  achievementLocked: {
    opacity: 0.5,
  },
  achievementEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  achievementName: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  insightText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
