// Premium Onboarding - AI-Powered Personalized Setup Experience
// A $99/year worthy first impression with intelligent personalization

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  ScrollView,
  TextInput,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

// ============================================================================
// TYPES
// ============================================================================

interface OnboardingStep {
  id: string;
  type: 'welcome' | 'question' | 'selection' | 'slider' | 'schedule' | 'goals' | 'personalization' | 'complete';
  title: string;
  subtitle?: string;
  aiInsight?: string;
}

interface UserProfile {
  name: string;
  focusGoal: string;
  experience: 'beginner' | 'intermediate' | 'advanced';
  primaryChallenge: string;
  preferredDuration: number;
  workStyle: string;
  peakHours: string[];
  weeklyGoal: number;
  notifications: boolean;
  focusPersonality?: string;
}

interface OnboardingOption {
  id: string;
  icon: string;
  label: string;
  description: string;
  gradient: string[];
}

// ============================================================================
// CONSTANTS
// ============================================================================

const FOCUS_GOALS: OnboardingOption[] = [
  {
    id: 'productivity',
    icon: 'rocket',
    label: 'Boost Productivity',
    description: 'Get more done in less time',
    gradient: ['#6366F1', '#8B5CF6'],
  },
  {
    id: 'learning',
    icon: 'book',
    label: 'Deep Learning',
    description: 'Master new skills faster',
    gradient: ['#10B981', '#34D399'],
  },
  {
    id: 'creativity',
    icon: 'color-palette',
    label: 'Creative Flow',
    description: 'Unlock creative potential',
    gradient: ['#F59E0B', '#FBBF24'],
  },
  {
    id: 'mindfulness',
    icon: 'leaf',
    label: 'Mindful Focus',
    description: 'Reduce stress & anxiety',
    gradient: ['#06B6D4', '#22D3EE'],
  },
];

const CHALLENGES: OnboardingOption[] = [
  {
    id: 'distractions',
    icon: 'phone-portrait',
    label: 'Phone Distractions',
    description: 'Social media & notifications',
    gradient: ['#EF4444', '#F87171'],
  },
  {
    id: 'procrastination',
    icon: 'time',
    label: 'Procrastination',
    description: 'Starting is the hardest part',
    gradient: ['#8B5CF6', '#A78BFA'],
  },
  {
    id: 'burnout',
    icon: 'battery-dead',
    label: 'Mental Fatigue',
    description: 'Running out of energy',
    gradient: ['#F59E0B', '#FBBF24'],
  },
  {
    id: 'consistency',
    icon: 'calendar',
    label: 'Staying Consistent',
    description: 'Building lasting habits',
    gradient: ['#10B981', '#34D399'],
  },
];

const WORK_STYLES: OnboardingOption[] = [
  {
    id: 'sprinter',
    icon: 'flash',
    label: 'Sprinter',
    description: 'Short intense bursts',
    gradient: ['#EF4444', '#F87171'],
  },
  {
    id: 'marathoner',
    icon: 'trending-up',
    label: 'Marathoner',
    description: 'Long steady sessions',
    gradient: ['#6366F1', '#8B5CF6'],
  },
  {
    id: 'pomodoro',
    icon: 'timer',
    label: 'Pomodoro Pro',
    description: '25/5 work-break cycles',
    gradient: ['#10B981', '#34D399'],
  },
  {
    id: 'flow',
    icon: 'water',
    label: 'Flow Seeker',
    description: 'Uninterrupted deep work',
    gradient: ['#06B6D4', '#22D3EE'],
  },
];

const PEAK_HOURS = [
  { id: 'early', label: 'Early Bird', time: '5AM - 9AM', icon: 'sunny' },
  { id: 'morning', label: 'Morning', time: '9AM - 12PM', icon: 'partly-sunny' },
  { id: 'afternoon', label: 'Afternoon', time: '12PM - 5PM', icon: 'cloud' },
  { id: 'evening', label: 'Evening', time: '5PM - 9PM', icon: 'moon' },
  { id: 'night', label: 'Night Owl', time: '9PM - 1AM', icon: 'star' },
];

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome',
    type: 'welcome',
    title: 'Welcome to Flow',
    subtitle: 'Your AI-powered focus companion',
  },
  {
    id: 'name',
    type: 'question',
    title: "What should we call you?",
    subtitle: 'Personalize your experience',
  },
  {
    id: 'goal',
    type: 'selection',
    title: "What's your primary focus goal?",
    subtitle: 'This helps us personalize your experience',
    aiInsight: 'AI will adapt recommendations based on your goal',
  },
  {
    id: 'challenge',
    type: 'selection',
    title: "What's your biggest challenge?",
    subtitle: "We'll help you overcome this",
    aiInsight: 'Your Focus Oracle will provide targeted advice',
  },
  {
    id: 'style',
    type: 'selection',
    title: "What's your work style?",
    subtitle: 'We adapt to how you focus best',
    aiInsight: 'AI will optimize session lengths for you',
  },
  {
    id: 'duration',
    type: 'slider',
    title: 'Ideal focus session length?',
    subtitle: 'You can always adjust this later',
    aiInsight: 'Based on your style, we recommend 25-45 minutes',
  },
  {
    id: 'schedule',
    type: 'schedule',
    title: 'When do you focus best?',
    subtitle: 'Select your peak productivity hours',
    aiInsight: 'Smart Scheduling will optimize around these times',
  },
  {
    id: 'weekly',
    type: 'goals',
    title: 'Weekly focus goal?',
    subtitle: 'How many hours of deep work per week?',
    aiInsight: 'Start achievable, build up over time',
  },
  {
    id: 'personalization',
    type: 'personalization',
    title: 'Creating your Focus DNA...',
    subtitle: 'Analyzing your preferences',
  },
  {
    id: 'complete',
    type: 'complete',
    title: 'You\'re all set!',
    subtitle: 'Your personalized focus journey begins',
  },
];

// ============================================================================
// ANIMATED COMPONENTS
// ============================================================================

const FloatingOrb: React.FC<{ delay: number; size: number; color: string }> = ({ delay, size, color }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animate = () => {
      Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(translateY, {
              toValue: -30,
              duration: 3000,
              useNativeDriver: true,
            }),
            Animated.timing(opacity, {
              toValue: 0.6,
              duration: 3000,
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(translateY, {
              toValue: 0,
              duration: 3000,
              useNativeDriver: true,
            }),
            Animated.timing(opacity, {
              toValue: 0.3,
              duration: 3000,
              useNativeDriver: true,
            }),
          ]),
        ])
      ).start();
    };

    const timeout = setTimeout(animate, delay);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <Animated.View
      style={[
        styles.floatingOrb,
        {
          width: size,
          height: size,
          backgroundColor: color,
          transform: [{ translateY }],
          opacity,
        },
      ]}
    />
  );
};

const PulsingRing: React.FC<{ size: number; color: string; delay: number }> = ({ size, color, delay }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const timeout = setTimeout(() => {
      Animated.loop(
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 2,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }, delay);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <Animated.View
      style={[
        styles.pulsingRing,
        {
          width: size,
          height: size,
          borderColor: color,
          transform: [{ scale }],
          opacity,
        },
      ]}
    />
  );
};

// ============================================================================
// STEP COMPONENTS
// ============================================================================

const WelcomeStep: React.FC<{ onNext: () => void }> = ({ onNext }) => {
  const logoScale = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(titleOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(buttonOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.welcomeContainer}>
      {/* Floating orbs background */}
      <View style={styles.orbsContainer}>
        <FloatingOrb delay={0} size={100} color="rgba(99, 102, 241, 0.3)" />
        <FloatingOrb delay={500} size={80} color="rgba(139, 92, 246, 0.3)" />
        <FloatingOrb delay={1000} size={60} color="rgba(16, 185, 129, 0.3)" />
      </View>

      {/* Logo */}
      <Animated.View style={[styles.logoContainer, { transform: [{ scale: logoScale }] }]}>
        <LinearGradient
          colors={['#6366F1', '#8B5CF6', '#A855F7']}
          style={styles.logoBg}
        >
          <PulsingRing size={80} color="#fff" delay={0} />
          <PulsingRing size={80} color="#fff" delay={700} />
          <Ionicons name="flash" size={48} color="#fff" />
        </LinearGradient>
      </Animated.View>

      {/* Title */}
      <Animated.Text style={[styles.welcomeTitle, { opacity: titleOpacity }]}>
        Welcome to Flow
      </Animated.Text>

      {/* Subtitle */}
      <Animated.Text style={[styles.welcomeSubtitle, { opacity: subtitleOpacity }]}>
        Your AI-powered focus companion that learns{'\n'}and adapts to help you achieve deep work
      </Animated.Text>

      {/* Features preview */}
      <Animated.View style={[styles.featuresPreview, { opacity: subtitleOpacity }]}>
        {[
          { icon: 'analytics', label: 'AI Insights' },
          { icon: 'trophy', label: 'Achievements' },
          { icon: 'people', label: 'Community' },
        ].map((feature, index) => (
          <View key={feature.label} style={styles.featureItem}>
            <LinearGradient
              colors={['rgba(99, 102, 241, 0.2)', 'rgba(139, 92, 246, 0.2)']}
              style={styles.featureIcon}
            >
              <Ionicons name={feature.icon as any} size={24} color="#8B5CF6" />
            </LinearGradient>
            <Text style={styles.featureLabel}>{feature.label}</Text>
          </View>
        ))}
      </Animated.View>

      {/* CTA Button */}
      <Animated.View style={{ opacity: buttonOpacity, width: '100%' }}>
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            onNext();
          }}
        >
          <LinearGradient
            colors={['#6366F1', '#8B5CF6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaButton}
          >
            <Text style={styles.ctaText}>Begin Your Journey</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const NameInputStep: React.FC<{
  value: string;
  onChange: (name: string) => void;
  onNext: () => void;
}> = ({ value, onChange, onNext }) => {
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 500);
  }, []);

  return (
    <View style={styles.stepContainer}>
      <View style={styles.iconHeader}>
        <LinearGradient colors={['#6366F1', '#8B5CF6']} style={styles.stepIcon}>
          <Ionicons name="person" size={32} color="#fff" />
        </LinearGradient>
      </View>

      <Text style={styles.stepTitle}>What should we call you?</Text>
      <Text style={styles.stepSubtitle}>Personalize your experience</Text>

      <View style={styles.inputContainer}>
        <TextInput
          ref={inputRef}
          style={styles.nameInput}
          value={value}
          onChangeText={onChange}
          placeholder="Enter your name"
          placeholderTextColor="rgba(255,255,255,0.4)"
          autoCapitalize="words"
          returnKeyType="done"
          onSubmitEditing={onNext}
        />
      </View>

      <TouchableOpacity
        style={[styles.nextButton, !value && styles.nextButtonDisabled]}
        onPress={onNext}
        disabled={!value}
      >
        <LinearGradient
          colors={value ? ['#6366F1', '#8B5CF6'] : ['#374151', '#4B5563']}
          style={styles.nextButtonGradient}
        >
          <Text style={styles.nextButtonText}>Continue</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const SelectionStep: React.FC<{
  title: string;
  subtitle: string;
  aiInsight?: string;
  options: OnboardingOption[];
  selected: string;
  onSelect: (id: string) => void;
  onNext: () => void;
}> = ({ title, subtitle, aiInsight, options, selected, onSelect, onNext }) => {
  return (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>{title}</Text>
      <Text style={styles.stepSubtitle}>{subtitle}</Text>

      {aiInsight && (
        <View style={styles.aiInsightBanner}>
          <Ionicons name="sparkles" size={16} color="#8B5CF6" />
          <Text style={styles.aiInsightText}>{aiInsight}</Text>
        </View>
      )}

      <View style={styles.optionsGrid}>
        {options.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={[
              styles.optionCard,
              selected === option.id && styles.optionCardSelected,
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onSelect(option.id);
            }}
          >
            <LinearGradient
              colors={selected === option.id ? option.gradient : ['#1F2937', '#374151']}
              style={styles.optionGradient}
            >
              <Ionicons
                name={option.icon as any}
                size={28}
                color={selected === option.id ? '#fff' : 'rgba(255,255,255,0.7)'}
              />
              <Text style={[
                styles.optionLabel,
                selected === option.id && styles.optionLabelSelected,
              ]}>
                {option.label}
              </Text>
              <Text style={[
                styles.optionDescription,
                selected === option.id && styles.optionDescriptionSelected,
              ]}>
                {option.description}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.nextButton, !selected && styles.nextButtonDisabled]}
        onPress={onNext}
        disabled={!selected}
      >
        <LinearGradient
          colors={selected ? ['#6366F1', '#8B5CF6'] : ['#374151', '#4B5563']}
          style={styles.nextButtonGradient}
        >
          <Text style={styles.nextButtonText}>Continue</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const DurationSliderStep: React.FC<{
  value: number;
  onChange: (value: number) => void;
  onNext: () => void;
  aiInsight?: string;
}> = ({ value, onChange, onNext, aiInsight }) => {
  const durations = [15, 25, 30, 45, 60, 90];

  return (
    <View style={styles.stepContainer}>
      <View style={styles.iconHeader}>
        <LinearGradient colors={['#10B981', '#34D399']} style={styles.stepIcon}>
          <Ionicons name="timer" size={32} color="#fff" />
        </LinearGradient>
      </View>

      <Text style={styles.stepTitle}>Ideal focus session length?</Text>
      <Text style={styles.stepSubtitle}>You can always adjust this later</Text>

      {aiInsight && (
        <View style={styles.aiInsightBanner}>
          <Ionicons name="sparkles" size={16} color="#8B5CF6" />
          <Text style={styles.aiInsightText}>{aiInsight}</Text>
        </View>
      )}

      <View style={styles.durationDisplay}>
        <Text style={styles.durationValue}>{value}</Text>
        <Text style={styles.durationUnit}>minutes</Text>
      </View>

      <View style={styles.durationOptions}>
        {durations.map((dur) => (
          <TouchableOpacity
            key={dur}
            style={[
              styles.durationOption,
              value === dur && styles.durationOptionSelected,
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onChange(dur);
            }}
          >
            <LinearGradient
              colors={value === dur ? ['#6366F1', '#8B5CF6'] : ['transparent', 'transparent']}
              style={styles.durationOptionGradient}
            >
              <Text style={[
                styles.durationOptionText,
                value === dur && styles.durationOptionTextSelected,
              ]}>
                {dur}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.nextButton} onPress={onNext}>
        <LinearGradient colors={['#6366F1', '#8B5CF6']} style={styles.nextButtonGradient}>
          <Text style={styles.nextButtonText}>Continue</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const ScheduleStep: React.FC<{
  selected: string[];
  onToggle: (id: string) => void;
  onNext: () => void;
  aiInsight?: string;
}> = ({ selected, onToggle, onNext, aiInsight }) => {
  return (
    <View style={styles.stepContainer}>
      <View style={styles.iconHeader}>
        <LinearGradient colors={['#F59E0B', '#FBBF24']} style={styles.stepIcon}>
          <Ionicons name="sunny" size={32} color="#fff" />
        </LinearGradient>
      </View>

      <Text style={styles.stepTitle}>When do you focus best?</Text>
      <Text style={styles.stepSubtitle}>Select your peak productivity hours</Text>

      {aiInsight && (
        <View style={styles.aiInsightBanner}>
          <Ionicons name="sparkles" size={16} color="#8B5CF6" />
          <Text style={styles.aiInsightText}>{aiInsight}</Text>
        </View>
      )}

      <View style={styles.scheduleOptions}>
        {PEAK_HOURS.map((hour) => (
          <TouchableOpacity
            key={hour.id}
            style={[
              styles.scheduleOption,
              selected.includes(hour.id) && styles.scheduleOptionSelected,
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onToggle(hour.id);
            }}
          >
            <Ionicons
              name={hour.icon as any}
              size={24}
              color={selected.includes(hour.id) ? '#8B5CF6' : 'rgba(255,255,255,0.5)'}
            />
            <View style={styles.scheduleInfo}>
              <Text style={[
                styles.scheduleLabel,
                selected.includes(hour.id) && styles.scheduleLabelSelected,
              ]}>
                {hour.label}
              </Text>
              <Text style={styles.scheduleTime}>{hour.time}</Text>
            </View>
            <View style={[
              styles.scheduleCheck,
              selected.includes(hour.id) && styles.scheduleCheckSelected,
            ]}>
              {selected.includes(hour.id) && (
                <Ionicons name="checkmark" size={16} color="#fff" />
              )}
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.nextButton, selected.length === 0 && styles.nextButtonDisabled]}
        onPress={onNext}
        disabled={selected.length === 0}
      >
        <LinearGradient
          colors={selected.length > 0 ? ['#6366F1', '#8B5CF6'] : ['#374151', '#4B5563']}
          style={styles.nextButtonGradient}
        >
          <Text style={styles.nextButtonText}>Continue</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const WeeklyGoalStep: React.FC<{
  value: number;
  onChange: (value: number) => void;
  onNext: () => void;
  aiInsight?: string;
}> = ({ value, onChange, onNext, aiInsight }) => {
  const goals = [5, 10, 15, 20, 25, 30, 40];

  const getGoalDescription = (hours: number): string => {
    if (hours <= 5) return 'Getting started - perfect for beginners';
    if (hours <= 10) return 'Building habits - 1-2 hours daily';
    if (hours <= 20) return 'Committed focus - serious productivity';
    if (hours <= 30) return 'Power user - deep work lifestyle';
    return 'Elite performer - maximum achievement';
  };

  return (
    <View style={styles.stepContainer}>
      <View style={styles.iconHeader}>
        <LinearGradient colors={['#8B5CF6', '#A855F7']} style={styles.stepIcon}>
          <Ionicons name="flag" size={32} color="#fff" />
        </LinearGradient>
      </View>

      <Text style={styles.stepTitle}>Weekly focus goal?</Text>
      <Text style={styles.stepSubtitle}>How many hours of deep work per week?</Text>

      {aiInsight && (
        <View style={styles.aiInsightBanner}>
          <Ionicons name="sparkles" size={16} color="#8B5CF6" />
          <Text style={styles.aiInsightText}>{aiInsight}</Text>
        </View>
      )}

      <View style={styles.weeklyGoalDisplay}>
        <Text style={styles.weeklyGoalValue}>{value}</Text>
        <Text style={styles.weeklyGoalUnit}>hours/week</Text>
        <Text style={styles.weeklyGoalDescription}>{getGoalDescription(value)}</Text>
      </View>

      <View style={styles.weeklyGoalOptions}>
        {goals.map((goal) => (
          <TouchableOpacity
            key={goal}
            style={[
              styles.weeklyGoalOption,
              value === goal && styles.weeklyGoalOptionSelected,
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onChange(goal);
            }}
          >
            <Text style={[
              styles.weeklyGoalOptionText,
              value === goal && styles.weeklyGoalOptionTextSelected,
            ]}>
              {goal}h
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.nextButton} onPress={onNext}>
        <LinearGradient colors={['#6366F1', '#8B5CF6']} style={styles.nextButtonGradient}>
          <Text style={styles.nextButtonText}>Continue</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const PersonalizationStep: React.FC<{
  profile: UserProfile;
  onComplete: () => void;
}> = ({ profile, onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [currentTask, setCurrentTask] = useState('Analyzing preferences...');
  const progressAnim = useRef(new Animated.Value(0)).current;
  const checkmarks = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  const tasks = [
    'Analyzing preferences...',
    'Building your Focus DNA...',
    'Configuring AI Oracle...',
    'Personalizing experience...',
  ];

  useEffect(() => {
    const animateProgress = async () => {
      for (let i = 0; i < tasks.length; i++) {
        setCurrentTask(tasks[i]);

        await new Promise<void>((resolve) => {
          Animated.timing(progressAnim, {
            toValue: ((i + 1) / tasks.length) * 100,
            duration: 800,
            useNativeDriver: false,
          }).start(() => {
            Animated.spring(checkmarks[i], {
              toValue: 1,
              tension: 50,
              friction: 7,
              useNativeDriver: true,
            }).start();
            setProgress((i + 1) * 25);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            resolve();
          });
        });

        await new Promise((r) => setTimeout(r, 400));
      }

      setTimeout(onComplete, 500);
    };

    animateProgress();
  }, []);

  return (
    <View style={styles.personalizationContainer}>
      <View style={styles.dnaAnimation}>
        <LinearGradient
          colors={['#6366F1', '#8B5CF6', '#A855F7']}
          style={styles.dnaOrb}
        >
          <PulsingRing size={100} color="#fff" delay={0} />
          <PulsingRing size={100} color="#fff" delay={500} />
          <PulsingRing size={100} color="#fff" delay={1000} />
          <Ionicons name="finger-print" size={48} color="#fff" />
        </LinearGradient>
      </View>

      <Text style={styles.personalizationTitle}>Creating Your Profile</Text>
      <Text style={styles.personalizationSubtitle}>
        Welcome, {profile.name}!
      </Text>

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
        <Text style={styles.progressText}>{progress}%</Text>
      </View>

      <Text style={styles.currentTask}>{currentTask}</Text>

      <View style={styles.taskList}>
        {tasks.map((task, index) => (
          <Animated.View
            key={task}
            style={[
              styles.taskItem,
              {
                opacity: checkmarks[index].interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.3, 1],
                }),
              },
            ]}
          >
            <Animated.View
              style={[
                styles.taskCheck,
                {
                  transform: [{ scale: checkmarks[index] }],
                  backgroundColor: checkmarks[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: ['#374151', '#10B981'],
                  }),
                },
              ]}
            >
              <Ionicons name="checkmark" size={14} color="#fff" />
            </Animated.View>
            <Text style={styles.taskLabel}>{task.replace('...', '')}</Text>
          </Animated.View>
        ))}
      </View>
    </View>
  );
};

const CompleteStep: React.FC<{
  profile: UserProfile;
  onFinish: () => void;
}> = ({ profile, onFinish }) => {
  const celebrationScale = useRef(new Animated.Value(0)).current;
  const statsOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    Animated.sequence([
      Animated.spring(celebrationScale, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(statsOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const getPersonalityType = (): string => {
    const style = profile.workStyle;
    const goal = profile.focusGoal;

    if (style === 'flow' && goal === 'creativity') return 'Creative Innovator';
    if (style === 'marathoner') return 'Endurance Champion';
    if (style === 'sprinter') return 'Intensity Master';
    if (style === 'pomodoro') return 'Rhythm Keeper';
    if (goal === 'learning') return 'Knowledge Seeker';
    if (goal === 'mindfulness') return 'Zen Master';
    return 'Productivity Pioneer';
  };

  return (
    <View style={styles.completeContainer}>
      {/* Celebration animation */}
      <Animated.View style={[styles.celebration, { transform: [{ scale: celebrationScale }] }]}>
        <LinearGradient
          colors={['#6366F1', '#8B5CF6', '#A855F7']}
          style={styles.celebrationGradient}
        >
          <Ionicons name="checkmark-circle" size={64} color="#fff" />
        </LinearGradient>
      </Animated.View>

      <Text style={styles.completeTitle}>You're All Set, {profile.name}!</Text>
      <Text style={styles.completeSubtitle}>Your personalized focus journey begins now</Text>

      {/* Profile summary */}
      <Animated.View style={[styles.profileSummary, { opacity: statsOpacity }]}>
        <View style={styles.personalityCard}>
          <LinearGradient
            colors={['rgba(99, 102, 241, 0.2)', 'rgba(139, 92, 246, 0.2)']}
            style={styles.personalityGradient}
          >
            <Text style={styles.personalityLabel}>Your Focus Personality</Text>
            <Text style={styles.personalityType}>{getPersonalityType()}</Text>
          </LinearGradient>
        </View>

        <View style={styles.summaryStats}>
          <View style={styles.summaryStat}>
            <Ionicons name="timer" size={24} color="#8B5CF6" />
            <Text style={styles.summaryValue}>{profile.preferredDuration}min</Text>
            <Text style={styles.summaryLabel}>Sessions</Text>
          </View>
          <View style={styles.summaryStat}>
            <Ionicons name="flag" size={24} color="#10B981" />
            <Text style={styles.summaryValue}>{profile.weeklyGoal}h</Text>
            <Text style={styles.summaryLabel}>Weekly Goal</Text>
          </View>
          <View style={styles.summaryStat}>
            <Ionicons name="sunny" size={24} color="#F59E0B" />
            <Text style={styles.summaryValue}>{profile.peakHours.length}</Text>
            <Text style={styles.summaryLabel}>Peak Times</Text>
          </View>
        </View>
      </Animated.View>

      {/* CTA */}
      <TouchableOpacity
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onFinish();
        }}
      >
        <LinearGradient
          colors={['#6366F1', '#8B5CF6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.finishButton}
        >
          <Text style={styles.finishButtonText}>Start First Focus Session</Text>
          <Ionicons name="play" size={20} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const PremiumOnboarding: React.FC<{
  onComplete: (profile: UserProfile) => void;
}> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    focusGoal: '',
    experience: 'beginner',
    primaryChallenge: '',
    preferredDuration: 25,
    workStyle: '',
    peakHours: [],
    weeklyGoal: 10,
    notifications: true,
  });

  const slideAnim = useRef(new Animated.Value(0)).current;

  const goToNext = () => {
    Animated.sequence([
      Animated.timing(slideAnim, {
        toValue: -width,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: width,
        duration: 0,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => setCurrentStep((prev) => prev + 1), 200);
  };

  const togglePeakHour = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      peakHours: prev.peakHours.includes(id)
        ? prev.peakHours.filter((h) => h !== id)
        : [...prev.peakHours, id],
    }));
  };

  const renderStep = () => {
    const step = ONBOARDING_STEPS[currentStep];
    if (!step) return null;

    switch (step.type) {
      case 'welcome':
        return <WelcomeStep onNext={goToNext} />;

      case 'question':
        return (
          <NameInputStep
            value={profile.name}
            onChange={(name) => setProfile((prev) => ({ ...prev, name }))}
            onNext={goToNext}
          />
        );

      case 'selection':
        if (step.id === 'goal') {
          return (
            <SelectionStep
              title={step.title}
              subtitle={step.subtitle || ''}
              aiInsight={step.aiInsight}
              options={FOCUS_GOALS}
              selected={profile.focusGoal}
              onSelect={(id) => setProfile((prev) => ({ ...prev, focusGoal: id }))}
              onNext={goToNext}
            />
          );
        }
        if (step.id === 'challenge') {
          return (
            <SelectionStep
              title={step.title}
              subtitle={step.subtitle || ''}
              aiInsight={step.aiInsight}
              options={CHALLENGES}
              selected={profile.primaryChallenge}
              onSelect={(id) => setProfile((prev) => ({ ...prev, primaryChallenge: id }))}
              onNext={goToNext}
            />
          );
        }
        if (step.id === 'style') {
          return (
            <SelectionStep
              title={step.title}
              subtitle={step.subtitle || ''}
              aiInsight={step.aiInsight}
              options={WORK_STYLES}
              selected={profile.workStyle}
              onSelect={(id) => setProfile((prev) => ({ ...prev, workStyle: id }))}
              onNext={goToNext}
            />
          );
        }
        return null;

      case 'slider':
        return (
          <DurationSliderStep
            value={profile.preferredDuration}
            onChange={(value) => setProfile((prev) => ({ ...prev, preferredDuration: value }))}
            onNext={goToNext}
            aiInsight={step.aiInsight}
          />
        );

      case 'schedule':
        return (
          <ScheduleStep
            selected={profile.peakHours}
            onToggle={togglePeakHour}
            onNext={goToNext}
            aiInsight={step.aiInsight}
          />
        );

      case 'goals':
        return (
          <WeeklyGoalStep
            value={profile.weeklyGoal}
            onChange={(value) => setProfile((prev) => ({ ...prev, weeklyGoal: value }))}
            onNext={goToNext}
            aiInsight={step.aiInsight}
          />
        );

      case 'personalization':
        return <PersonalizationStep profile={profile} onComplete={goToNext} />;

      case 'complete':
        return <CompleteStep profile={profile} onFinish={() => onComplete(profile)} />;

      default:
        return null;
    }
  };

  const progress = (currentStep / (ONBOARDING_STEPS.length - 1)) * 100;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0F172A', '#1E1B4B', '#0F172A']}
        style={StyleSheet.absoluteFill}
      />

      {/* Progress indicator */}
      {currentStep > 0 && currentStep < ONBOARDING_STEPS.length - 1 && (
        <View style={styles.progressIndicator}>
          <View style={styles.progressDots}>
            {ONBOARDING_STEPS.slice(1, -1).map((_, index) => (
              <View
                key={index}
                style={[
                  styles.progressDot,
                  index < currentStep && styles.progressDotCompleted,
                  index === currentStep - 1 && styles.progressDotActive,
                ]}
              />
            ))}
          </View>
        </View>
      )}

      {/* Content */}
      <Animated.View
        style={[
          styles.content,
          { transform: [{ translateX: slideAnim }] },
        ]}
      >
        {renderStep()}
      </Animated.View>
    </View>
  );
};

// ============================================================================
// COMPACT WIDGET
// ============================================================================

export const OnboardingProgress: React.FC<{
  currentStep: number;
  totalSteps: number;
  userName?: string;
}> = ({ currentStep, totalSteps, userName }) => {
  const progress = (currentStep / totalSteps) * 100;

  return (
    <View style={styles.widgetContainer}>
      <LinearGradient
        colors={['rgba(99, 102, 241, 0.1)', 'rgba(139, 92, 246, 0.1)']}
        style={styles.widgetGradient}
      >
        <View style={styles.widgetHeader}>
          <View style={styles.widgetIcon}>
            <Ionicons name="rocket" size={20} color="#8B5CF6" />
          </View>
          <View style={styles.widgetInfo}>
            <Text style={styles.widgetTitle}>
              {userName ? `Welcome, ${userName}!` : 'Getting Started'}
            </Text>
            <Text style={styles.widgetSubtitle}>
              {currentStep} of {totalSteps} steps completed
            </Text>
          </View>
          <Text style={styles.widgetPercent}>{Math.round(progress)}%</Text>
        </View>

        <View style={styles.widgetProgress}>
          <View style={[styles.widgetProgressFill, { width: `${progress}%` }]} />
        </View>
      </LinearGradient>
    </View>
  );
};

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  content: {
    flex: 1,
  },
  progressIndicator: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    zIndex: 100,
    alignItems: 'center',
  },
  progressDots: {
    flexDirection: 'row',
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  progressDotActive: {
    backgroundColor: '#8B5CF6',
    width: 24,
  },
  progressDotCompleted: {
    backgroundColor: '#10B981',
  },

  // Welcome
  welcomeContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  orbsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  floatingOrb: {
    position: 'absolute',
    borderRadius: 100,
    top: '20%',
    left: '10%',
  },
  logoContainer: {
    marginBottom: 32,
  },
  logoBg: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pulsingRing: {
    position: 'absolute',
    borderRadius: 100,
    borderWidth: 2,
  },
  welcomeTitle: {
    fontSize: 36,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  featuresPreview: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 48,
  },
  featureItem: {
    alignItems: 'center',
    gap: 8,
  },
  featureIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
  },
  ctaText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },

  // Step container
  stepContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 100,
  },
  iconHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  stepIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    marginBottom: 24,
  },
  aiInsightBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  aiInsightText: {
    fontSize: 14,
    color: '#A78BFA',
    flex: 1,
  },

  // Name input
  inputContainer: {
    marginBottom: 32,
  },
  nameInput: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    fontSize: 18,
    color: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },

  // Options grid
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 32,
  },
  optionCard: {
    width: (width - 60) / 2,
    borderRadius: 16,
    overflow: 'hidden',
  },
  optionCardSelected: {
    transform: [{ scale: 1.02 }],
  },
  optionGradient: {
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  optionLabelSelected: {
    color: '#fff',
  },
  optionDescription: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
  },
  optionDescriptionSelected: {
    color: 'rgba(255,255,255,0.8)',
  },

  // Duration
  durationDisplay: {
    alignItems: 'center',
    marginBottom: 32,
  },
  durationValue: {
    fontSize: 72,
    fontWeight: '700',
    color: '#fff',
  },
  durationUnit: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.6)',
  },
  durationOptions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 32,
  },
  durationOption: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  durationOptionSelected: {},
  durationOptionGradient: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  durationOptionText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '600',
  },
  durationOptionTextSelected: {
    color: '#fff',
  },

  // Schedule
  scheduleOptions: {
    gap: 12,
    marginBottom: 32,
  },
  scheduleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  scheduleOptionSelected: {
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    borderColor: '#8B5CF6',
  },
  scheduleInfo: {
    flex: 1,
  },
  scheduleLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  scheduleLabelSelected: {
    color: '#fff',
  },
  scheduleTime: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 2,
  },
  scheduleCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleCheckSelected: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },

  // Weekly goal
  weeklyGoalDisplay: {
    alignItems: 'center',
    marginBottom: 24,
  },
  weeklyGoalValue: {
    fontSize: 72,
    fontWeight: '700',
    color: '#fff',
  },
  weeklyGoalUnit: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.6)',
  },
  weeklyGoalDescription: {
    fontSize: 14,
    color: '#8B5CF6',
    marginTop: 8,
  },
  weeklyGoalOptions: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 32,
  },
  weeklyGoalOption: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  weeklyGoalOptionSelected: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  weeklyGoalOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
  },
  weeklyGoalOptionTextSelected: {
    color: '#fff',
  },

  // Next button
  nextButton: {
    marginTop: 'auto',
    marginBottom: 40,
    borderRadius: 16,
    overflow: 'hidden',
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  nextButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },

  // Personalization
  personalizationContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  dnaAnimation: {
    marginBottom: 32,
  },
  dnaOrb: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  personalizationTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  personalizationSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 32,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    width: '100%',
    marginBottom: 16,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#8B5CF6',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8B5CF6',
    width: 48,
  },
  currentTask: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 32,
  },
  taskList: {
    gap: 12,
    width: '100%',
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  taskCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },

  // Complete
  completeContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  celebration: {
    marginBottom: 32,
  },
  celebrationGradient: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  completeSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 32,
  },
  profileSummary: {
    width: '100%',
    marginBottom: 32,
  },
  personalityCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
  },
  personalityGradient: {
    padding: 20,
    alignItems: 'center',
  },
  personalityLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 4,
  },
  personalityType: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryStat: {
    alignItems: 'center',
    gap: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  summaryLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
  },
  finishButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
  },
  finishButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },

  // Widget
  widgetContainer: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  widgetGradient: {
    padding: 16,
  },
  widgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  widgetIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  widgetInfo: {
    flex: 1,
  },
  widgetTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  widgetSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
  },
  widgetPercent: {
    fontSize: 20,
    fontWeight: '700',
    color: '#8B5CF6',
  },
  widgetProgress: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  widgetProgressFill: {
    height: '100%',
    backgroundColor: '#8B5CF6',
    borderRadius: 3,
  },
});

export default PremiumOnboarding;
