/**
 * Optimized Onboarding Flow
 * Progressive disclosure with quick wins
 *
 * Philosophy:
 * - Get user to first session within 30 seconds
 * - Show features contextually (not all at once)
 * - Personalize based on time of day
 * - Build trust with social proof
 * - Skip traditional multi-screen flows
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND, SHADOWS } from '../constants/theme';
import { haptics } from '../services/hapticOrchestrator';
import { AudioOrchestrator } from '../services/audioOrchestrator';
import { generateMockSocialData } from './SocialProof';

// ============================================
// ONBOARDING CONFIGURATION
// ============================================

interface OnboardingSettings {
  name?: string;
  preferredDuration: number;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  dailyGoal: number;
}

interface OnboardingProps {
  onComplete: (settings: OnboardingSettings) => void;
  onSkip?: () => void;
}

// ============================================
// OPTIMIZED ONBOARDING FLOW
// ============================================

export function OptimizedOnboarding({ onComplete, onSkip }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [settings, setSettings] = useState<OnboardingSettings>({
    preferredDuration: getSmartDefaultDuration(),
    notificationsEnabled: true,
    soundEnabled: true,
    hapticsEnabled: true,
    dailyGoal: getSmartDefaultGoal(),
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Animate in
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [step]);

  const handleNext = () => {
    haptics.buttonPress();
    AudioOrchestrator.buttonTap();

    // Reset animations
    fadeAnim.setValue(0);
    slideAnim.setValue(50);

    setStep((prev) => prev + 1);
  };

  const handleComplete = () => {
    haptics.success();
    AudioOrchestrator.success();
    onComplete(settings);
  };

  const socialData = generateMockSocialData();

  // Only 3 steps - get to first session fast!
  const steps = [
    <WelcomeStep
      key="welcome"
      socialData={socialData}
      onNext={handleNext}
      onSkip={onSkip}
    />,
    <QuickSetupStep
      key="setup"
      settings={settings}
      setSettings={setSettings}
      onNext={handleNext}
    />,
    <ReadyToStartStep
      key="ready"
      settings={settings}
      onComplete={handleComplete}
    />,
  ];

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {steps[step]}
      </Animated.View>

      {/* Progress Indicator */}
      <View style={styles.progressContainer}>
        {steps.map((_, index) => (
          <View
            key={index}
            style={[
              styles.progressDot,
              {
                backgroundColor: index <= step ? BRAND.blue : COLORS.systemGray5,
                width: index === step ? 24 : 8,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

// ============================================
// STEP 1: WELCOME (10 seconds)
// ============================================

interface WelcomeStepProps {
  socialData: any;
  onNext: () => void;
  onSkip?: () => void;
}

function WelcomeStep({ socialData, onNext, onSkip }: WelcomeStepProps) {
  return (
    <View style={styles.stepContainer}>
      {/* Skip button */}
      {onSkip && (
        <TouchableOpacity style={styles.skipButton} onPress={onSkip} activeOpacity={0.7}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      )}

      {/* Logo/Icon */}
      <View style={styles.heroIconContainer}>
        <LinearGradient
          colors={[BRAND.blue, BRAND.gradientEnd]}
          style={styles.heroIcon}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name="infinite" size={64} color="#FFFFFF" />
        </LinearGradient>
      </View>

      {/* Welcome Message */}
      <Text style={styles.heroTitle}>Welcome to Flow</Text>
      <Text style={styles.heroSubtitle}>
        {getTimeBasedGreeting()}
      </Text>

      {/* Social Proof */}
      <View style={styles.socialProof}>
        <View style={styles.socialProofItem}>
          <Ionicons name="people" size={20} color={BRAND.blue} />
          <Text style={styles.socialProofText}>
            {formatNumber(socialData.totalUsers)} users worldwide
          </Text>
        </View>
        <View style={styles.socialProofItem}>
          <View style={styles.liveIndicator} />
          <Text style={styles.socialProofText}>
            {formatNumber(socialData.activeFocusers)} focusing now
          </Text>
        </View>
      </View>

      {/* Key Benefits (3 max) */}
      <View style={styles.benefitsContainer}>
        <BenefitItem
          icon="timer-outline"
          text="Simple Pomodoro timer"
        />
        <BenefitItem
          icon="stats-chart-outline"
          text="Track your focus patterns"
        />
        <BenefitItem
          icon="flame-outline"
          text="Build consistency streaks"
        />
      </View>

      {/* CTA */}
      <TouchableOpacity style={styles.primaryButton} onPress={onNext} activeOpacity={0.8}>
        <Text style={styles.primaryButtonText}>Get Started</Text>
        <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}

// ============================================
// STEP 2: QUICK SETUP (10 seconds)
// ============================================

interface QuickSetupStepProps {
  settings: OnboardingSettings;
  setSettings: (settings: OnboardingSettings) => void;
  onNext: () => void;
}

function QuickSetupStep({ settings, setSettings, onNext }: QuickSetupStepProps) {
  const durations = [15, 25, 45, 60];
  const goals = [30, 60, 120, 180];

  return (
    <ScrollView style={styles.stepContainer} showsVerticalScrollIndicator={false}>
      <Text style={styles.stepTitle}>Personalize Your Flow</Text>
      <Text style={styles.stepDescription}>
        We've set smart defaults based on the time of day. Adjust if you'd like!
      </Text>

      {/* Preferred Duration */}
      <View style={styles.settingSection}>
        <Text style={styles.settingLabel}>Default Session Length</Text>
        <View style={styles.optionsGrid}>
          {durations.map((duration) => (
            <TouchableOpacity
              key={duration}
              style={[
                styles.optionCard,
                settings.preferredDuration === duration && styles.optionCardSelected,
              ]}
              onPress={() => {
                haptics.selection();
                setSettings({ ...settings, preferredDuration: duration });
              }}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.optionText,
                  settings.preferredDuration === duration && styles.optionTextSelected,
                ]}
              >
                {duration} min
              </Text>
              {duration === 25 && (
                <Text style={styles.recommendedBadge}>Popular</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Daily Goal */}
      <View style={styles.settingSection}>
        <Text style={styles.settingLabel}>Daily Focus Goal</Text>
        <View style={styles.optionsGrid}>
          {goals.map((goal) => (
            <TouchableOpacity
              key={goal}
              style={[
                styles.optionCard,
                settings.dailyGoal === goal && styles.optionCardSelected,
              ]}
              onPress={() => {
                haptics.selection();
                setSettings({ ...settings, dailyGoal: goal });
              }}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.optionText,
                  settings.dailyGoal === goal && styles.optionTextSelected,
                ]}
              >
                {goal} min
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Quick Preferences */}
      <View style={styles.settingSection}>
        <Text style={styles.settingLabel}>Preferences</Text>

        <TouchableOpacity
          style={styles.toggleRow}
          onPress={() => {
            haptics.toggleSwitch();
            setSettings({ ...settings, notificationsEnabled: !settings.notificationsEnabled });
          }}
          activeOpacity={0.7}
        >
          <View style={styles.toggleRowLeft}>
            <Ionicons name="notifications-outline" size={24} color={COLORS.textPrimary} />
            <Text style={styles.toggleRowText}>Daily Reminders</Text>
          </View>
          <View
            style={[
              styles.toggle,
              settings.notificationsEnabled && styles.toggleActive,
            ]}
          >
            <View style={styles.toggleThumb} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.toggleRow}
          onPress={() => {
            haptics.toggleSwitch();
            setSettings({ ...settings, soundEnabled: !settings.soundEnabled });
          }}
          activeOpacity={0.7}
        >
          <View style={styles.toggleRowLeft}>
            <Ionicons name="volume-medium-outline" size={24} color={COLORS.textPrimary} />
            <Text style={styles.toggleRowText}>Sound Effects</Text>
          </View>
          <View
            style={[
              styles.toggle,
              settings.soundEnabled && styles.toggleActive,
            ]}
          >
            <View style={styles.toggleThumb} />
          </View>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={onNext} activeOpacity={0.8}>
        <Text style={styles.primaryButtonText}>Continue</Text>
        <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ============================================
// STEP 3: READY TO START (5 seconds)
// ============================================

interface ReadyToStartStepProps {
  settings: OnboardingSettings;
  onComplete: () => void;
}

function ReadyToStartStep({ settings, onComplete }: ReadyToStartStepProps) {
  return (
    <View style={styles.stepContainer}>
      {/* Success Icon */}
      <View style={styles.successIconContainer}>
        <View style={styles.successIconOuter}>
          <LinearGradient
            colors={[BRAND.blue, BRAND.gradientEnd]}
            style={styles.successIcon}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="checkmark" size={48} color="#FFFFFF" />
          </LinearGradient>
        </View>
      </View>

      <Text style={styles.successTitle}>You're All Set!</Text>
      <Text style={styles.successDescription}>
        Time for your first focus session. We recommend starting with {settings.preferredDuration} minutes.
      </Text>

      {/* Summary Card */}
      <View style={styles.summaryCard}>
        <SummaryRow
          icon="timer-outline"
          label="Default session"
          value={`${settings.preferredDuration} minutes`}
        />
        <SummaryRow
          icon="target-outline"
          label="Daily goal"
          value={`${settings.dailyGoal} minutes`}
        />
        <SummaryRow
          icon="notifications-outline"
          label="Reminders"
          value={settings.notificationsEnabled ? 'Enabled' : 'Disabled'}
        />
      </View>

      {/* Motivation */}
      <View style={styles.motivationCard}>
        <Text style={styles.motivationEmoji}>💪</Text>
        <Text style={styles.motivationText}>
          Studies show focused work sessions increase productivity by 40%
        </Text>
      </View>

      {/* CTA */}
      <TouchableOpacity style={styles.primaryButton} onPress={onComplete} activeOpacity={0.8}>
        <Text style={styles.primaryButtonText}>Start First Session</Text>
        <Ionicons name="play" size={20} color="#FFFFFF" />
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton} onPress={onComplete} activeOpacity={0.7}>
        <Text style={styles.secondaryButtonText}>I'll start later</Text>
      </TouchableOpacity>
    </View>
  );
}

// ============================================
// HELPER COMPONENTS
// ============================================

function BenefitItem({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.benefitItem}>
      <View style={styles.benefitIcon}>
        <Ionicons name={icon} size={20} color={BRAND.blue} />
      </View>
      <Text style={styles.benefitText}>{text}</Text>
    </View>
  );
}

function SummaryRow({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <View style={styles.summaryRowLeft}>
        <Ionicons name={icon} size={20} color={COLORS.textSecondary} />
        <Text style={styles.summaryLabel}>{label}</Text>
      </View>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

// ============================================
// SMART DEFAULTS
// ============================================

function getSmartDefaultDuration(): number {
  const hour = new Date().getHours();

  // Morning: shorter sessions
  if (hour >= 6 && hour < 12) return 25;

  // Afternoon: standard sessions
  if (hour >= 12 && hour < 17) return 45;

  // Evening: flexible
  if (hour >= 17 && hour < 22) return 25;

  // Late night: shorter
  return 15;
}

function getSmartDefaultGoal(): number {
  const hour = new Date().getHours();

  // Weekday morning: ambitious
  const isWeekday = new Date().getDay() >= 1 && new Date().getDay() <= 5;
  if (isWeekday && hour >= 6 && hour < 12) return 120;

  // Weekend or evening: realistic
  return 60;
}

function getTimeBasedGreeting(): string {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) {
    return "Start your day with focused work";
  } else if (hour >= 12 && hour < 17) {
    return "Perfect time for deep work";
  } else if (hour >= 17 && hour < 22) {
    return "Finish strong with focused sessions";
  }
  return "Focus better, achieve more";
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  content: {
    flex: 1,
  },

  stepContainer: {
    flex: 1,
    padding: SPACING.xl,
  },

  // Skip Button
  skipButton: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    zIndex: 1,
  },

  skipText: {
    fontSize: FONT_SIZES.callout,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },

  // Welcome Step
  heroIconContainer: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: SPACING.xl,
  },

  heroIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.lg,
  },

  heroTitle: {
    fontSize: FONT_SIZES.largeTitle,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },

  heroSubtitle: {
    fontSize: FONT_SIZES.title3,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },

  socialProof: {
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },

  socialProofItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },

  socialProofText: {
    fontSize: FONT_SIZES.footnote,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },

  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: BRAND.pink,
  },

  benefitsContainer: {
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },

  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },

  benefitIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.tintLight,
    justifyContent: 'center',
    alignItems: 'center',
  },

  benefitText: {
    fontSize: FONT_SIZES.callout,
    color: COLORS.textPrimary,
    fontWeight: '500',
    flex: 1,
  },

  // Quick Setup Step
  stepTitle: {
    fontSize: FONT_SIZES.largeTitle,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },

  stepDescription: {
    fontSize: FONT_SIZES.callout,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xl,
    lineHeight: FONT_SIZES.callout * 1.5,
  },

  settingSection: {
    marginBottom: SPACING.xl,
  },

  settingLabel: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },

  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },

  optionCard: {
    flex: 1,
    minWidth: '45%',
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
  },

  optionCardSelected: {
    borderColor: BRAND.blue,
    backgroundColor: COLORS.tintLight,
  },

  optionText: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },

  optionTextSelected: {
    color: BRAND.blue,
  },

  recommendedBadge: {
    marginTop: SPACING.xs,
    fontSize: FONT_SIZES.caption1,
    color: BRAND.blue,
    fontWeight: '600',
  },

  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
  },

  toggleRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flex: 1,
  },

  toggleRowText: {
    fontSize: FONT_SIZES.callout,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },

  toggle: {
    width: 51,
    height: 31,
    borderRadius: 15.5,
    backgroundColor: COLORS.systemGray4,
    padding: 2,
    justifyContent: 'center',
  },

  toggleActive: {
    backgroundColor: BRAND.blue,
    justifyContent: 'flex-end',
  },

  toggleThumb: {
    width: 27,
    height: 27,
    borderRadius: 13.5,
    backgroundColor: '#FFFFFF',
    ...SHADOWS.sm,
  },

  // Ready Step
  successIconContainer: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: SPACING.xl,
  },

  successIconOuter: {
    padding: 8,
    backgroundColor: COLORS.tintLight,
    borderRadius: 80,
  },

  successIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.lg,
  },

  successTitle: {
    fontSize: FONT_SIZES.largeTitle,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },

  successDescription: {
    fontSize: FONT_SIZES.callout,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    lineHeight: FONT_SIZES.callout * 1.5,
  },

  summaryCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    gap: SPACING.md,
  },

  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  summaryRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  summaryLabel: {
    fontSize: FONT_SIZES.callout,
    color: COLORS.textSecondary,
  },

  summaryValue: {
    fontSize: FONT_SIZES.callout,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },

  motivationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.tintLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
    gap: SPACING.md,
  },

  motivationEmoji: {
    fontSize: 32,
  },

  motivationText: {
    flex: 1,
    fontSize: FONT_SIZES.footnote,
    color: BRAND.blue,
    fontWeight: '500',
    lineHeight: FONT_SIZES.footnote * 1.4,
  },

  // Buttons
  primaryButton: {
    flexDirection: 'row',
    height: 56,
    backgroundColor: BRAND.blue,
    borderRadius: RADIUS.button,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
    ...SHADOWS.md,
  },

  primaryButtonText: {
    fontSize: FONT_SIZES.callout,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  secondaryButton: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.md,
  },

  secondaryButtonText: {
    fontSize: FONT_SIZES.callout,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  // Progress Indicator
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.xl,
  },

  progressDot: {
    height: 8,
    borderRadius: 4,
    transition: 'all 0.3s',
  },
});
