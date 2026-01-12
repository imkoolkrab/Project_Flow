import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Animated,
} from 'react-native';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { Card, LiveClock } from '../components';
import { FEATURED_CLOCKS, DEFAULT_CLOCK_STYLE } from '../constants/clockStyles';
import { ClockStyle } from '../components/AnalogClock';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingScreenProps {
  onComplete: (settings: OnboardingSettings) => void;
}

export interface OnboardingSettings {
  clockId: string;
  dailyGoal: number;
  reminderEnabled: boolean;
  reminderTime: string;
}

// Step indicator dots
function StepIndicator({ currentStep, totalSteps }: { currentStep: number; totalSteps: number }) {
  return (
    <View style={styles.stepIndicator}>
      {Array.from({ length: totalSteps }).map((_, index) => (
        <View
          key={index}
          style={[
            styles.stepDot,
            index === currentStep && styles.stepDotActive,
            index < currentStep && styles.stepDotCompleted,
          ]}
        />
      ))}
    </View>
  );
}

// Welcome Step
function WelcomeStep({ onNext }: { onNext: () => void }) {
  return (
    <View style={styles.stepContent}>
      <View style={styles.welcomeHeader}>
        <Text style={styles.welcomeEmoji}>🎯</Text>
        <Text style={styles.welcomeTitle}>Welcome to Flow</Text>
        <Text style={styles.welcomeSubtitle}>
          Your personal focus companion for deep work and productivity
        </Text>
      </View>

      <View style={styles.featureList}>
        <View style={styles.featureItem}>
          <Text style={styles.featureIcon}>⏱️</Text>
          <View style={styles.featureText}>
            <Text style={styles.featureTitle}>Beautiful Focus Timers</Text>
            <Text style={styles.featureDescription}>Elegant analog clocks to keep you in flow</Text>
          </View>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureIcon}>🔥</Text>
          <View style={styles.featureText}>
            <Text style={styles.featureTitle}>Build Streaks</Text>
            <Text style={styles.featureDescription}>Stay consistent with daily focus habits</Text>
          </View>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureIcon}>📊</Text>
          <View style={styles.featureText}>
            <Text style={styles.featureTitle}>Track Progress</Text>
            <Text style={styles.featureDescription}>Insights and analytics for your focus time</Text>
          </View>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureIcon}>🏆</Text>
          <View style={styles.featureText}>
            <Text style={styles.featureTitle}>Earn Achievements</Text>
            <Text style={styles.featureDescription}>Unlock badges as you master focus</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={onNext}>
        <Text style={styles.primaryButtonText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );
}

// Clock Selection Step
function ClockSelectionStep({
  selectedClock,
  onSelectClock,
  onNext,
  onBack,
}: {
  selectedClock: ClockStyle;
  onSelectClock: (clock: ClockStyle) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Choose Your Clock</Text>
      <Text style={styles.stepSubtitle}>Select a style that inspires you to focus</Text>

      <View style={styles.clockPreview}>
        <LiveClock size={160} clockStyle={selectedClock} showShadow />
        <Text style={styles.clockPreviewName}>{selectedClock.name}</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.clockOptions}
      >
        {FEATURED_CLOCKS.map((clock) => (
          <TouchableOpacity
            key={clock.id}
            style={[
              styles.clockOption,
              selectedClock.id === clock.id && styles.clockOptionSelected,
            ]}
            onPress={() => onSelectClock(clock)}
          >
            <LiveClock size={60} clockStyle={clock} showShadow={false} />
            <Text style={[
              styles.clockOptionName,
              selectedClock.id === clock.id && styles.clockOptionNameSelected,
            ]}>
              {clock.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={onBack}>
          <Text style={styles.secondaryButtonText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryButton} onPress={onNext}>
          <Text style={styles.primaryButtonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Daily Goal Step
function DailyGoalStep({
  selectedGoal,
  onSelectGoal,
  onNext,
  onBack,
}: {
  selectedGoal: number;
  onSelectGoal: (goal: number) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const goals = [
    { minutes: 15, label: '15 min', description: 'Light', icon: '🌱' },
    { minutes: 30, label: '30 min', description: 'Moderate', icon: '🌿' },
    { minutes: 60, label: '1 hour', description: 'Focused', icon: '🌳' },
    { minutes: 120, label: '2 hours', description: 'Deep Work', icon: '🏔️' },
  ];

  return (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Set Your Daily Goal</Text>
      <Text style={styles.stepSubtitle}>How much focus time do you want each day?</Text>

      <View style={styles.goalOptions}>
        {goals.map((goal) => (
          <TouchableOpacity
            key={goal.minutes}
            style={[
              styles.goalOption,
              selectedGoal === goal.minutes && styles.goalOptionSelected,
            ]}
            onPress={() => onSelectGoal(goal.minutes)}
          >
            <Text style={styles.goalIcon}>{goal.icon}</Text>
            <Text style={[
              styles.goalLabel,
              selectedGoal === goal.minutes && styles.goalLabelSelected,
            ]}>
              {goal.label}
            </Text>
            <Text style={styles.goalDescription}>{goal.description}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.goalHint}>
        You can always change this later in Settings
      </Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={onBack}>
          <Text style={styles.secondaryButtonText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryButton} onPress={onNext}>
          <Text style={styles.primaryButtonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Reminder Setup Step
function ReminderStep({
  reminderEnabled,
  reminderTime,
  onToggleReminder,
  onSelectTime,
  onComplete,
  onBack,
}: {
  reminderEnabled: boolean;
  reminderTime: string;
  onToggleReminder: (enabled: boolean) => void;
  onSelectTime: (time: string) => void;
  onComplete: () => void;
  onBack: () => void;
}) {
  const times = ['07:00', '08:00', '09:00', '10:00', '12:00', '18:00', '20:00'];

  const formatTime = (time: string) => {
    const [hours] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    return `${displayHour}:00 ${period}`;
  };

  return (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Daily Reminder</Text>
      <Text style={styles.stepSubtitle}>
        Get a gentle nudge to stay consistent
      </Text>

      <View style={styles.reminderCard}>
        <TouchableOpacity
          style={styles.reminderToggle}
          onPress={() => onToggleReminder(!reminderEnabled)}
        >
          <View style={styles.reminderInfo}>
            <Text style={styles.reminderIcon}>🔔</Text>
            <View>
              <Text style={styles.reminderLabel}>Enable Reminders</Text>
              <Text style={styles.reminderDescription}>
                We'll remind you to focus
              </Text>
            </View>
          </View>
          <View style={[
            styles.toggle,
            reminderEnabled && styles.toggleActive,
          ]}>
            <View style={[
              styles.toggleThumb,
              reminderEnabled && styles.toggleThumbActive,
            ]} />
          </View>
        </TouchableOpacity>

        {reminderEnabled && (
          <View style={styles.timeSelection}>
            <Text style={styles.timeLabel}>Reminder Time</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.timeOptions}
            >
              {times.map((time) => (
                <TouchableOpacity
                  key={time}
                  style={[
                    styles.timeOption,
                    reminderTime === time && styles.timeOptionSelected,
                  ]}
                  onPress={() => onSelectTime(time)}
                >
                  <Text style={[
                    styles.timeOptionText,
                    reminderTime === time && styles.timeOptionTextSelected,
                  ]}>
                    {formatTime(time)}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={onBack}>
          <Text style={styles.secondaryButtonText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryButton} onPress={onComplete}>
          <Text style={styles.primaryButtonText}>Start Focusing</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedClock, setSelectedClock] = useState<ClockStyle>(DEFAULT_CLOCK_STYLE);
  const [dailyGoal, setDailyGoal] = useState(30);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderTime, setReminderTime] = useState('09:00');

  const totalSteps = 4;

  const handleComplete = () => {
    onComplete({
      clockId: selectedClock.id,
      dailyGoal,
      reminderEnabled,
      reminderTime,
    });
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <WelcomeStep onNext={() => setCurrentStep(1)} />;
      case 1:
        return (
          <ClockSelectionStep
            selectedClock={selectedClock}
            onSelectClock={setSelectedClock}
            onNext={() => setCurrentStep(2)}
            onBack={() => setCurrentStep(0)}
          />
        );
      case 2:
        return (
          <DailyGoalStep
            selectedGoal={dailyGoal}
            onSelectGoal={setDailyGoal}
            onNext={() => setCurrentStep(3)}
            onBack={() => setCurrentStep(1)}
          />
        );
      case 3:
        return (
          <ReminderStep
            reminderEnabled={reminderEnabled}
            reminderTime={reminderTime}
            onToggleReminder={setReminderEnabled}
            onSelectTime={setReminderTime}
            onComplete={handleComplete}
            onBack={() => setCurrentStep(2)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <StepIndicator currentStep={currentStep} totalSteps={totalSteps} />
        {currentStep > 0 && (
          <TouchableOpacity
            style={styles.skipButton}
            onPress={handleComplete}
          >
            <Text style={styles.skipButtonText}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderStep()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  skipButton: {
    position: 'absolute',
    right: SPACING.lg,
  },
  skipButtonText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
  },
  stepContent: {
    flex: 1,
    paddingBottom: SPACING.xl,
  },

  // Step Indicator
  stepIndicator: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.subtle,
  },
  stepDotActive: {
    width: 24,
    backgroundColor: COLORS.tint,
  },
  stepDotCompleted: {
    backgroundColor: COLORS.tintLight,
  },

  // Welcome Step
  welcomeHeader: {
    alignItems: 'center',
    marginTop: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  welcomeEmoji: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  featureList: {
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    gap: SPACING.md,
  },
  featureIcon: {
    fontSize: 28,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  featureDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // Step Title
  stepTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginTop: SPACING.lg,
  },
  stepSubtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.xl,
  },

  // Clock Selection
  clockPreview: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  clockPreviewName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  clockOptions: {
    paddingHorizontal: SPACING.sm,
    gap: SPACING.md,
    paddingBottom: SPACING.md,
  },
  clockOption: {
    alignItems: 'center',
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  clockOptionSelected: {
    borderColor: COLORS.tint,
    backgroundColor: COLORS.tintLight,
  },
  clockOptionName: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  clockOptionNameSelected: {
    color: COLORS.tint,
    fontWeight: '600',
  },

  // Goal Selection
  goalOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  goalOption: {
    width: '45%',
    alignItems: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  goalOptionSelected: {
    borderColor: COLORS.tint,
    backgroundColor: COLORS.tintLight,
  },
  goalIcon: {
    fontSize: 32,
    marginBottom: SPACING.sm,
  },
  goalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  goalLabelSelected: {
    color: COLORS.tint,
  },
  goalDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  goalHint: {
    fontSize: 13,
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },

  // Reminder Setup
  reminderCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.xl,
  },
  reminderToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  reminderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  reminderIcon: {
    fontSize: 28,
  },
  reminderLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  reminderDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.subtle,
    padding: 2,
  },
  toggleActive: {
    backgroundColor: COLORS.tint,
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.textInverse,
  },
  toggleThumbActive: {
    marginLeft: 20,
  },
  timeSelection: {
    padding: SPACING.lg,
    paddingTop: 0,
  },
  timeLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  timeOptions: {
    gap: SPACING.sm,
  },
  timeOption: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.subtle,
  },
  timeOptionSelected: {
    backgroundColor: COLORS.tint,
  },
  timeOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  timeOptionTextSelected: {
    color: COLORS.textInverse,
  },

  // Buttons
  buttonRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: 'auto',
  },
  primaryButton: {
    flex: 1,
    backgroundColor: COLORS.tint,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textInverse,
  },
  secondaryButton: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.subtle,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});
