/**
 * WellnessScreen - Premium iOS Design
 *
 * AI-Powered wellness hub with:
 * - SF Symbols style icons
 * - iOS-standard card layouts
 * - Proper typography and spacing
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Animated,
  Platform,
  Modal,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  SPACING,
  RADIUS,
  BRAND,
  LAYOUT,
  SHADOWS,
  FONT_SIZES,
  ICON_SIZE,
  responsive,
} from '../constants/theme';
import { BreathingExercise } from '../components/BreathingExercise';
import { MeditationSession } from '../components/MeditationSession';
import { YogaFlow } from '../components/YogaFlow';
import { useSession } from '../hooks/useSession';
import { useStore } from '../hooks/useStore';
import { useAI } from '../hooks/useAI';
import { getWellnessRecommendations } from '../services/ai/wellnessAI';
import { WellnessRecommendation } from '../services/ai/types';

type ActivityType = 'breathing' | 'meditation' | 'yoga' | null;

interface QuickActivity {
  id: string;
  name: string;
  duration: string;
  icon: keyof typeof Ionicons.glyphMap;
  type: ActivityType;
  color: string;
}

const QUICK_ACTIVITIES: QuickActivity[] = [
  { id: 'quick-breath', name: 'Breathe', duration: '1 min', icon: 'leaf', type: 'breathing', color: BRAND.blue },
  { id: 'mindful-moment', name: 'Meditate', duration: '3 min', icon: 'flower', type: 'meditation', color: '#5856D6' },
  { id: 'desk-reset', name: 'Stretch', duration: '5 min', icon: 'body', type: 'yoga', color: BRAND.pink },
];

interface ActivityCategory {
  id: ActivityType;
  name: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  features: string[];
}

const ACTIVITY_CATEGORIES: ActivityCategory[] = [
  {
    id: 'breathing',
    name: 'Breathing',
    description: 'Calm your mind with guided breathing exercises',
    icon: 'leaf-outline',
    color: BRAND.blue,
    features: ['Box Breathing', '4-7-8 Relaxation', 'Quick Focus'],
  },
  {
    id: 'meditation',
    name: 'Meditation',
    description: 'Find inner peace and mental clarity',
    icon: 'flower-outline',
    color: '#5856D6',
    features: ['Mindfulness', 'Sleep Journey', 'Body Scan'],
  },
  {
    id: 'yoga',
    name: 'Yoga',
    description: 'Move, stretch, and energize your body',
    icon: 'body-outline',
    color: BRAND.pink,
    features: ['Morning Flow', 'Desk Yoga', 'Evening Restore'],
  },
];

// Icon mapping for recommendations
const TYPE_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  breathing: 'leaf',
  meditation: 'flower',
  yoga: 'body',
  break: 'cafe',
  ambient_sound: 'musical-notes',
};

// AI Recommendation Card Component
function AIRecommendationCard({
  recommendation,
  onPress,
}: {
  recommendation: WellnessRecommendation;
  onPress: () => void;
}) {
  const urgencyConfig = {
    important: { color: COLORS.error, bg: COLORS.errorLight, label: 'Important' },
    recommended: { color: COLORS.warning, bg: COLORS.warningLight, label: 'Recommended' },
    suggested: { color: BRAND.blue, bg: COLORS.tintLight, label: 'Suggested' },
    optional: { color: COLORS.textTertiary, bg: COLORS.subtle, label: 'Optional' },
  };

  const config = urgencyConfig[recommendation.urgency];
  const icon = TYPE_ICONS[recommendation.type] || 'sparkles';

  return (
    <TouchableOpacity
      style={styles.recCard}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.recIconBg, { backgroundColor: config.bg }]}>
        <Ionicons name={icon} size={ICON_SIZE.lg} color={config.color} />
      </View>
      <View style={styles.recContent}>
        <View style={styles.recHeader}>
          <Text style={styles.recName}>{recommendation.activity}</Text>
          <View style={[styles.recBadge, { backgroundColor: config.bg }]}>
            <Text style={[styles.recBadgeText, { color: config.color }]}>{config.label}</Text>
          </View>
        </View>
        <Text style={styles.recDuration}>
          {recommendation.duration > 0 ? `${recommendation.duration} min` : 'Continuous'}
        </Text>
        <Text style={styles.recReason} numberOfLines={2}>{recommendation.reason}</Text>
      </View>
      <Ionicons name="chevron-forward" size={ICON_SIZE.md} color={COLORS.textTertiary} />
    </TouchableOpacity>
  );
}

// Mental State Indicator
function MentalStateIndicator({ mentalState }: { mentalState: any }) {
  if (!mentalState) return null;

  const states = [
    { key: 'energy', label: 'Energy', value: mentalState.energy, color: '#FF9500', icon: 'flash' as const },
    { key: 'calm', label: 'Calm', value: 100 - mentalState.stress, color: '#34C759', icon: 'leaf' as const },
    { key: 'focus', label: 'Focus', value: mentalState.focus, color: BRAND.blue, icon: 'eye' as const },
  ];

  return (
    <View style={styles.mentalCard}>
      <View style={styles.mentalHeader}>
        <Ionicons name="pulse" size={ICON_SIZE.md} color={BRAND.blue} />
        <Text style={styles.mentalTitle}>Your Current State</Text>
      </View>
      <View style={styles.mentalGrid}>
        {states.map((state) => (
          <View key={state.key} style={styles.mentalItem}>
            <View style={[styles.mentalIconBg, { backgroundColor: `${state.color}15` }]}>
              <Ionicons name={state.icon} size={ICON_SIZE.sm} color={state.color} />
            </View>
            <View style={styles.mentalBarContainer}>
              <View style={[styles.mentalBar, { width: `${state.value}%`, backgroundColor: state.color }]} />
            </View>
            <Text style={styles.mentalLabel}>{state.label}</Text>
          </View>
        ))}
      </View>
      {mentalState.stress > 50 && (
        <View style={styles.stressAlert}>
          <Ionicons name="alert-circle" size={ICON_SIZE.sm} color={COLORS.error} />
          <Text style={styles.stressAlertText}>
            Elevated stress detected. Try a calming activity.
          </Text>
        </View>
      )}
    </View>
  );
}

export function WellnessScreen() {
  const [activeModal, setActiveModal] = useState<ActivityType>(null);
  const [refreshing, setRefreshing] = useState(false);
  const { stats, sessions } = useSession();
  const [dailyGoal] = useStore<number>('dailyGoal', 60);

  const { context, profile, mentalState, refresh } = useAI({
    sessions,
    streak: stats.streak,
    dailyGoal,
  });

  const aiRecommendations = useMemo(() => {
    if (!context || !profile || !mentalState) return [];
    return getWellnessRecommendations(context, profile, mentalState, 'anytime');
  }, [context, profile, mentalState]);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    refresh();
    setTimeout(() => setRefreshing(false), 500);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const handleRecommendationPress = (rec: WellnessRecommendation) => {
    if (rec.type === 'breathing') setActiveModal('breathing');
    else if (rec.type === 'meditation') setActiveModal('meditation');
    else if (rec.type === 'yoga' || rec.type === 'break') setActiveModal('yoga');
  };

  const closeModal = () => setActiveModal(null);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BRAND.blue} />
        }
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.title}>Wellness</Text>
          </View>

          {/* Mental State */}
          <MentalStateIndicator mentalState={mentalState} />

          {/* Quick Actions */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>QUICK START</Text>
            <View style={styles.quickGrid}>
              {QUICK_ACTIVITIES.map((activity) => (
                <TouchableOpacity
                  key={activity.id}
                  style={styles.quickCard}
                  onPress={() => setActiveModal(activity.type)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.quickIconBg, { backgroundColor: `${activity.color}15` }]}>
                    <Ionicons name={activity.icon} size={ICON_SIZE.xl} color={activity.color} />
                  </View>
                  <Text style={styles.quickName}>{activity.name}</Text>
                  <View style={[styles.quickDuration, { backgroundColor: activity.color }]}>
                    <Text style={styles.quickDurationText}>{activity.duration}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* AI Recommendations */}
          {aiRecommendations.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionLabel}>RECOMMENDED FOR YOU</Text>
                <View style={styles.aiTag}>
                  <Ionicons name="sparkles" size={10} color="#FFFFFF" />
                  <Text style={styles.aiTagText}>AI</Text>
                </View>
              </View>
              {aiRecommendations.slice(0, 3).map((rec, index) => (
                <AIRecommendationCard
                  key={`${rec.type}-${index}`}
                  recommendation={rec}
                  onPress={() => handleRecommendationPress(rec)}
                />
              ))}
            </View>
          )}

          {/* Activity Categories */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>EXPLORE</Text>
            {ACTIVITY_CATEGORIES.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={styles.categoryCard}
                onPress={() => setActiveModal(category.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.categoryIcon, { backgroundColor: `${category.color}15` }]}>
                  <Ionicons name={category.icon} size={ICON_SIZE.xl} color={category.color} />
                </View>
                <View style={styles.categoryContent}>
                  <Text style={styles.categoryName}>{category.name}</Text>
                  <Text style={styles.categoryDesc} numberOfLines={1}>{category.description}</Text>
                  <View style={styles.categoryFeatures}>
                    {category.features.slice(0, 2).map((feature, i) => (
                      <View key={i} style={[styles.featureTag, { backgroundColor: `${category.color}10` }]}>
                        <Text style={[styles.featureText, { color: category.color }]}>{feature}</Text>
                      </View>
                    ))}
                    {category.features.length > 2 && (
                      <Text style={styles.moreText}>+{category.features.length - 2}</Text>
                    )}
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={ICON_SIZE.md} color={COLORS.textTertiary} />
              </TouchableOpacity>
            ))}
          </View>

          {/* Benefits */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>WHY PRACTICE DAILY</Text>
            <View style={styles.benefitsCard}>
              {[
                { icon: 'bulb-outline' as const, title: 'Mental Clarity', desc: 'Sharper focus', color: '#FF9500' },
                { icon: 'heart-outline' as const, title: 'Stress Relief', desc: 'Lower anxiety', color: '#FF2D55' },
                { icon: 'moon-outline' as const, title: 'Better Sleep', desc: 'Fall asleep faster', color: '#5856D6' },
                { icon: 'flash-outline' as const, title: 'More Energy', desc: 'Natural vitality', color: '#34C759' },
              ].map((benefit) => (
                <View key={benefit.title} style={styles.benefitItem}>
                  <View style={[styles.benefitIcon, { backgroundColor: `${benefit.color}15` }]}>
                    <Ionicons name={benefit.icon} size={ICON_SIZE.md} color={benefit.color} />
                  </View>
                  <Text style={styles.benefitTitle}>{benefit.title}</Text>
                  <Text style={styles.benefitDesc}>{benefit.desc}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Stats */}
          {stats.totalSessions > 0 && (
            <View style={styles.statsCard}>
              <Text style={styles.statsTitle}>Your Wellness Journey</Text>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Ionicons name="flame" size={ICON_SIZE.lg} color="#FF9500" />
                  <Text style={styles.statValue}>{stats.streak}</Text>
                  <Text style={styles.statLabel}>Day Streak</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Ionicons name="checkmark-circle" size={ICON_SIZE.lg} color="#34C759" />
                  <Text style={styles.statValue}>{stats.totalSessions}</Text>
                  <Text style={styles.statLabel}>Sessions</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Ionicons name="time" size={ICON_SIZE.lg} color={BRAND.blue} />
                  <Text style={styles.statValue}>{Math.round(stats.totalMinutes / 60)}h</Text>
                  <Text style={styles.statLabel}>Practice</Text>
                </View>
              </View>
            </View>
          )}

          {/* Bottom spacing */}
          <View style={{ height: LAYOUT.tabBarHeight + SPACING.lg }} />
        </Animated.View>
      </ScrollView>

      {/* Modals */}
      <Modal visible={activeModal === 'breathing'} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={closeModal} style={styles.modalClose}>
              <Ionicons name="close" size={ICON_SIZE.lg} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <BreathingExercise onComplete={closeModal} onCancel={closeModal} />
        </SafeAreaView>
      </Modal>

      <Modal visible={activeModal === 'meditation'} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={closeModal} style={styles.modalClose}>
              <Ionicons name="close" size={ICON_SIZE.lg} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <MeditationSession onComplete={closeModal} onCancel={closeModal} />
        </SafeAreaView>
      </Modal>

      <Modal visible={activeModal === 'yoga'} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={closeModal} style={styles.modalClose}>
              <Ionicons name="close" size={ICON_SIZE.lg} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <YogaFlow onComplete={closeModal} onCancel={closeModal} />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
  },

  // Header
  header: {
    paddingTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  greeting: {
    fontSize: FONT_SIZES.subheadline,
    color: COLORS.textSecondary,
  },
  title: {
    fontSize: FONT_SIZES.largeTitle,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 2,
  },

  // Section
  section: {
    marginBottom: SPACING.lg,
  },
  sectionLabel: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: COLORS.textTertiary,
    letterSpacing: 1,
    marginBottom: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  aiTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BRAND.blue,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  aiTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Quick Actions
  quickGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickCard: {
    width: responsive.gridWidth(3, SPACING.sm, SPACING.lg),
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  quickIconBg: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  quickName: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  quickDuration: {
    marginTop: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  quickDurationText: {
    fontSize: FONT_SIZES.caption2,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  // Recommendation Card
  recCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.card,
  },
  recIconBg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recContent: {
    flex: 1,
    marginLeft: SPACING.md,
    marginRight: SPACING.sm,
  },
  recHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  recName: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  recBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  recBadgeText: {
    fontSize: FONT_SIZES.caption2,
    fontWeight: '600',
  },
  recDuration: {
    fontSize: FONT_SIZES.footnote,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  recReason: {
    fontSize: FONT_SIZES.footnote,
    color: COLORS.textTertiary,
    marginTop: 4,
    lineHeight: 18,
  },

  // Mental State
  mentalCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.card,
  },
  mentalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  mentalTitle: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  mentalGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  mentalItem: {
    flex: 1,
    alignItems: 'center',
  },
  mentalIconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  mentalBarContainer: {
    width: '80%',
    height: 4,
    backgroundColor: COLORS.subtle,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: SPACING.xs,
  },
  mentalBar: {
    height: '100%',
    borderRadius: 2,
  },
  mentalLabel: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textSecondary,
  },
  stressAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.divider,
    gap: SPACING.sm,
  },
  stressAlertText: {
    flex: 1,
    fontSize: FONT_SIZES.footnote,
    color: COLORS.error,
  },

  // Category Card
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.card,
  },
  categoryIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryContent: {
    flex: 1,
    marginLeft: SPACING.md,
    marginRight: SPACING.sm,
  },
  categoryName: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  categoryDesc: {
    fontSize: FONT_SIZES.footnote,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  categoryFeatures: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
    gap: SPACING.xs,
  },
  featureTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  featureText: {
    fontSize: FONT_SIZES.caption2,
    fontWeight: '500',
  },
  moreText: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
    marginLeft: SPACING.xs,
  },

  // Benefits
  benefitsCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  benefitItem: {
    width: (LAYOUT.screenWidth - SPACING.lg * 2 - SPACING.sm) / 2,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  benefitIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  benefitTitle: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  benefitDesc: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
    marginTop: 2,
  },

  // Stats
  statsCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: SPACING.lg,
    ...SHADOWS.card,
  },
  statsTitle: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  statsRow: {
    flexDirection: 'row',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.xs,
  },
  statLabel: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.divider,
  },

  // Modal
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: SPACING.md,
  },
  modalClose: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
