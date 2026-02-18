/**
 * ImpactScreen - Web Version
 * Simplified environmental impact display for web platform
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
  blue: '#007AFF',
  green: '#34C759',
  teal: '#5AC8FA',
  orange: '#FF9500',
};

export function ImpactScreen() {
  const [stats, setStats] = useState({
    treesPlanted: 0,
    co2Offset: 0,
    focusCoins: 0,
    totalMinutes: 0,
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const totalMinutes = await AsyncStorage.getItem('flow_totalMinutes');
        const minutes = totalMinutes ? parseInt(totalMinutes, 10) : 0;

        // Calculate impact based on focus time
        // Every 60 minutes = 1 tree, 2.5kg CO2, 10 coins
        setStats({
          treesPlanted: Math.floor(minutes / 60),
          co2Offset: Math.round((minutes / 60) * 2.5 * 10) / 10,
          focusCoins: Math.floor(minutes / 6),
          totalMinutes: minutes,
        });
      } catch (e) {
        console.log('Failed to load stats');
      }
    };
    loadStats();
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Your Impact</Text>
        <Text style={styles.subtitle}>See how your focus helps the planet</Text>
      </View>

      {/* Hero Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroIcon}>
          <Ionicons name="earth" size={48} color={COLORS.green} />
        </View>
        <Text style={styles.heroValue}>{stats.treesPlanted}</Text>
        <Text style={styles.heroLabel}>Trees Planted</Text>
        <Text style={styles.heroDescription}>
          Your focus sessions help fund tree planting projects worldwide
        </Text>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Ionicons name="leaf" size={28} color={COLORS.green} />
          <Text style={styles.statValue}>{stats.co2Offset}kg</Text>
          <Text style={styles.statLabel}>CO₂ Offset</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="diamond" size={28} color={COLORS.blue} />
          <Text style={styles.statValue}>{stats.focusCoins}</Text>
          <Text style={styles.statLabel}>Focus Coins</Text>
        </View>
      </View>

      {/* How It Works */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How It Works</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoStep}>
            <View style={[styles.stepIcon, { backgroundColor: '#E5F1FF' }]}>
              <Ionicons name="timer" size={24} color={COLORS.blue} />
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Focus</Text>
              <Text style={styles.stepText}>Complete focus sessions to earn Focus Coins</Text>
            </View>
          </View>

          <View style={styles.infoStep}>
            <View style={[styles.stepIcon, { backgroundColor: '#E8F9ED' }]}>
              <Ionicons name="diamond" size={24} color={COLORS.green} />
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Earn</Text>
              <Text style={styles.stepText}>Every 6 minutes of focus = 1 Focus Coin</Text>
            </View>
          </View>

          <View style={styles.infoStep}>
            <View style={[styles.stepIcon, { backgroundColor: '#FFF4E5' }]}>
              <Ionicons name="leaf" size={24} color={COLORS.orange} />
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Plant</Text>
              <Text style={styles.stepText}>Redeem coins to plant real trees worldwide</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Partner Organizations */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Our Partners</Text>
        <View style={styles.partnersRow}>
          <View style={styles.partnerCard}>
            <Text style={styles.partnerEmoji}>🌲</Text>
            <Text style={styles.partnerName}>One Tree Planted</Text>
          </View>
          <View style={styles.partnerCard}>
            <Text style={styles.partnerEmoji}>🌳</Text>
            <Text style={styles.partnerName}>Trees for the Future</Text>
          </View>
          <View style={styles.partnerCard}>
            <Text style={styles.partnerEmoji}>🌿</Text>
            <Text style={styles.partnerName}>Eden Reforestation</Text>
          </View>
        </View>
      </View>

      {/* Plant Tree Button */}
      <TouchableOpacity style={styles.plantButton}>
        <Ionicons name="leaf" size={24} color="#FFFFFF" />
        <Text style={styles.plantButtonText}>Plant a Tree</Text>
        <Text style={styles.plantButtonCost}>10 Coins</Text>
      </TouchableOpacity>

      {/* Impact Story */}
      <View style={styles.storyCard}>
        <Text style={styles.storyQuote}>
          "Every tree planted is a step towards a greener future. Your focus today creates forests tomorrow."
        </Text>
        <Text style={styles.storyAuthor}>— Flow Impact Team</Text>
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
  header: {
    marginBottom: 24,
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
  },
  heroCard: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
  },
  heroIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E8F9ED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heroValue: {
    fontSize: 56,
    fontWeight: '700',
    color: COLORS.green,
  },
  heroLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  heroDescription: {
    fontSize: 14,
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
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
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
  },
  infoStep: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  stepIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  stepText: {
    fontSize: 14,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  partnersRow: {
    flexDirection: 'row',
    gap: 12,
  },
  partnerCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  partnerEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  partnerName: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  plantButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.green,
    padding: 18,
    borderRadius: 16,
    gap: 8,
    marginBottom: 24,
  },
  plantButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  plantButtonCost: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
  storyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  storyQuote: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 24,
  },
  storyAuthor: {
    fontSize: 14,
    color: COLORS.textTertiary,
    marginTop: 12,
  },
});
