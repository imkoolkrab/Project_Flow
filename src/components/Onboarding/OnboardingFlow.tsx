/**
 * Premium Onboarding Flow - Animated walkthrough
 *
 * Features:
 * - Lottie animations for each step
 * - Smooth page transitions
 * - Progress indicator
 * - Skip functionality
 * - Feature highlights
 * - User registration with personalization
 */

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  StatusBar,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SPACING, RADIUS, FONT_SIZES, BRAND } from '../../constants/theme';

const { width, height } = Dimensions.get('window');

interface OnboardingStep {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  gradient: [string, string];
  features: string[];
  animation?: string; // Lottie animation file
  isRegistration?: boolean; // Whether this step includes user input
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'register',
    title: 'Welcome to Flow',
    subtitle: 'Master your minutes',
    description: "Let's personalize your experience. What should we call you?",
    icon: '👋',
    gradient: [BRAND.blue, BRAND.gradientEnd],
    features: [],
    isRegistration: true,
  },
  {
    id: 'welcome',
    title: 'Your Focus Journey',
    subtitle: 'Starts here',
    description: 'Transform your productivity with immersive focus sessions, beautiful environments, and science-backed techniques.',
    icon: '🌊',
    gradient: ['#667eea', '#764ba2'],
    features: ['Deep focus timer', 'Beautiful soundscapes', 'Progress tracking'],
  },
  {
    id: 'spaces',
    title: '3D Focus Spaces',
    subtitle: 'Immersive environments',
    description: 'Escape into stunning 3D environments designed to help you focus. From cozy cafés to mountain retreats.',
    icon: '🏔️',
    gradient: ['#f093fb', '#f5576c'],
    features: ['12+ unique spaces', 'Day/night cycles', 'Weather effects'],
  },
  {
    id: 'quests',
    title: 'Focus Quests',
    subtitle: 'Your journey awaits',
    description: 'Embark on narrative-driven quests that make focusing feel like an adventure. Unlock characters and rewards.',
    icon: '⚔️',
    gradient: ['#4facfe', '#00f2fe'],
    features: ['Story-driven goals', 'Character unlocks', 'Epic rewards'],
  },
  {
    id: 'biometrics',
    title: 'Smart Biometrics',
    subtitle: 'Know your body',
    description: 'Connect your Apple Watch for real-time stress detection, optimal break timing, and flow state tracking.',
    icon: '💓',
    gradient: ['#43e97b', '#38f9d7'],
    features: ['Heart rate tracking', 'Stress detection', 'Flow state alerts'],
  },
  {
    id: 'impact',
    title: 'Plant Real Trees',
    subtitle: 'Focus for good',
    description: 'Every focus session grows your virtual forest and contributes to planting real trees around the world.',
    icon: '🌳',
    gradient: ['#fa709a', '#fee140'],
    features: ['Virtual forest', 'Real tree planting', 'Carbon offset'],
  },
];

interface OnboardingFlowProps {
  onComplete: () => void;
  onSkip?: () => void;
}

export function OnboardingFlow({ onComplete, onSkip }: OnboardingFlowProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [userName, setUserName] = useState('');
  const [focusGoal, setFocusGoal] = useState<string>('');
  const scrollX = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const step = ONBOARDING_STEPS[currentStep];
  const isLastStep = currentStep === ONBOARDING_STEPS.length - 1;
  const isRegistrationStep = step.isRegistration;

  // Focus goal options for personalization
  const FOCUS_GOALS = [
    { id: 'productivity', label: 'Be more productive', icon: '🚀' },
    { id: 'studying', label: 'Study better', icon: '📚' },
    { id: 'creative', label: 'Creative work', icon: '🎨' },
    { id: 'wellness', label: 'Mental wellness', icon: '🧘' },
  ];

  const saveUserData = async () => {
    try {
      if (userName.trim()) {
        await AsyncStorage.setItem('flow_userName', JSON.stringify(userName.trim()));
      }
      if (focusGoal) {
        await AsyncStorage.setItem('flow_focusGoal', JSON.stringify(focusGoal));
      }
      await AsyncStorage.setItem('flow_onboardingComplete', JSON.stringify(true));
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  };

  const animateTransition = (nextStep: number) => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setCurrentStep(nextStep);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const handleNext = async () => {
    if (isLastStep) {
      await saveUserData();
      onComplete();
    } else {
      animateTransition(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      animateTransition(currentStep - 1);
    }
  };

  const handleSkip = () => {
    onSkip?.() || onComplete();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={step.gradient}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Skip Button */}
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>

        {/* Content */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            {/* Icon */}
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>{step.icon}</Text>
            </View>

            {/* Text */}
            <Text style={styles.title}>{step.title}</Text>
            <Text style={styles.subtitle}>{step.subtitle}</Text>
            <Text style={styles.description}>{step.description}</Text>

            {/* Registration Form */}
            {isRegistrationStep && (
              <View style={styles.registrationContainer}>
                {/* Name Input */}
                <View style={styles.inputContainer}>
                  <Ionicons name="person-outline" size={20} color="rgba(255,255,255,0.7)" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Your name"
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    value={userName}
                    onChangeText={setUserName}
                    autoCapitalize="words"
                    autoCorrect={false}
                  />
                </View>

                {/* Focus Goal Selection */}
                <Text style={styles.goalLabel}>What brings you to Flow?</Text>
                <View style={styles.goalsContainer}>
                  {FOCUS_GOALS.map((goal) => (
                    <TouchableOpacity
                      key={goal.id}
                      style={[
                        styles.goalButton,
                        focusGoal === goal.id && styles.goalButtonActive,
                      ]}
                      onPress={() => setFocusGoal(goal.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.goalIcon}>{goal.icon}</Text>
                      <Text style={[
                        styles.goalText,
                        focusGoal === goal.id && styles.goalTextActive,
                      ]}>
                        {goal.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* Features (for non-registration steps) */}
            {!isRegistrationStep && (
              <View style={styles.featuresContainer}>
                {step.features.map((feature, index) => (
                  <View key={index} style={styles.featureItem}>
                    <View style={styles.featureIcon}>
                      <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                    </View>
                    <Text style={styles.featureText}>{feature}</Text>
                  </View>
                ))}
              </View>
            )}
          </Animated.View>
        </KeyboardAvoidingView>

        {/* Progress Dots */}
        <View style={styles.progressContainer}>
          {ONBOARDING_STEPS.map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                index === currentStep && styles.progressDotActive,
                index < currentStep && styles.progressDotCompleted,
              ]}
            />
          ))}
        </View>

        {/* Navigation */}
        <View style={styles.navigation}>
          {currentStep > 0 ? (
            <TouchableOpacity style={styles.backButton} onPress={handleBack}>
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          ) : (
            <View style={styles.backButton} />
          )}

          <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
            <BlurView intensity={30} tint="light" style={styles.nextButtonBlur}>
              <Text style={styles.nextButtonText}>
                {isLastStep ? 'Get Started' : 'Next'}
              </Text>
              <Ionicons
                name={isLastStep ? 'rocket' : 'arrow-forward'}
                size={20}
                color="#FFFFFF"
              />
            </BlurView>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: SPACING.lg,
  },
  keyboardView: {
    flex: 1,
  },
  skipButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  skipText: {
    fontSize: FONT_SIZES.md,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  icon: {
    fontSize: 64,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  description: {
    fontSize: FONT_SIZES.md,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.xl,
  },
  featuresContainer: {
    width: '100%',
    maxWidth: 300,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  featureIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  featureText: {
    fontSize: FONT_SIZES.md,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 4,
  },
  progressDotActive: {
    width: 24,
    backgroundColor: '#FFFFFF',
  },
  progressDotCompleted: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButton: {
    overflow: 'hidden',
    borderRadius: 28,
  },
  nextButtonBlur: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  nextButtonText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: '#FFFFFF',
    marginRight: SPACING.sm,
  },

  // Registration Form Styles
  registrationContainer: {
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.lg,
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  inputIcon: {
    marginRight: SPACING.sm,
  },
  textInput: {
    flex: 1,
    fontSize: FONT_SIZES.lg,
    color: '#FFFFFF',
    fontWeight: '500',
    paddingVertical: SPACING.sm,
  },
  goalLabel: {
    fontSize: FONT_SIZES.md,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  goalsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  goalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  goalButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    borderColor: '#FFFFFF',
  },
  goalIcon: {
    fontSize: 18,
    marginRight: SPACING.xs,
  },
  goalText: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '600',
  },
  goalTextActive: {
    color: '#FFFFFF',
  },
});

export default OnboardingFlow;
