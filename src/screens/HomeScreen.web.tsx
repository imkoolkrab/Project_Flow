/**
 * HomeScreen - Web Version with Elegant Analog Clock
 * Premium iOS-style design with 10 memorable clock selections
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ScrollView,
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BreathingExercise } from '../components/BreathingExercise';
import { MeditationSession } from '../components/MeditationSession';
import { YogaFlow, YOGA_SEQUENCES } from '../components/YogaFlow';
import { Logo } from '../components/Logo';
import { useStore } from '../hooks/useStore';
import { getAppThemeById } from '../constants/theme';

// ============================================
// CLOCK STYLES - 10 Memorable Timepieces
// ============================================

interface ClockStyle {
  id: string;
  name: string;
  emoji: string;
  face: string;
  hourHand: string;
  minuteHand: string;
  secondHand: string;
  center: string;
  markers: string;
  description: string;
  glowEffect?: boolean;
}

const CLOCK_STYLES: ClockStyle[] = [
  {
    id: 'swiss-railway',
    name: 'Swiss Railway',
    emoji: '🇨🇭',
    face: '#FFFFFF',
    hourHand: '#1A1A1A',
    minuteHand: '#1A1A1A',
    secondHand: '#DD0000',
    center: '#1A1A1A',
    markers: '#1A1A1A',
    description: 'Iconic precision',
  },
  {
    id: 'midnight-luxe',
    name: 'Midnight Luxe',
    emoji: '🌙',
    face: '#0D0D0D',
    hourHand: '#E5C687',
    minuteHand: '#E5C687',
    secondHand: '#FFFFFF',
    center: '#E5C687',
    markers: '#E5C687',
    description: 'Dark elegance',
    glowEffect: true,
  },
  {
    id: 'ocean-flow',
    name: 'Ocean Flow',
    emoji: '🌊',
    face: '#FFFFFF',
    hourHand: '#0D7C66',
    minuteHand: '#0D7C66',
    secondHand: '#E8863A',
    center: '#0D7C66',
    markers: '#095C4B',
    description: 'Flow signature',
  },
  {
    id: 'rose-petal',
    name: 'Rose Petal',
    emoji: '🌸',
    face: '#FFF9F9',
    hourHand: '#C4A484',
    minuteHand: '#C4A484',
    secondHand: '#E8B4B8',
    center: '#C4A484',
    markers: '#D4B5A0',
    description: 'Soft elegance',
  },
  {
    id: 'zen-garden',
    name: 'Zen Garden',
    emoji: '🍃',
    face: '#F7F5F0',
    hourHand: '#3D3D3D',
    minuteHand: '#3D3D3D',
    secondHand: '#8B9A7D',
    center: '#3D3D3D',
    markers: '#C8C4BC',
    description: 'Mindful focus',
  },
  {
    id: 'arctic-frost',
    name: 'Arctic Frost',
    emoji: '❄️',
    face: '#F0F8FF',
    hourHand: '#4A90D9',
    minuteHand: '#4A90D9',
    secondHand: '#87CEEB',
    center: '#4A90D9',
    markers: '#B0C4DE',
    description: 'Cool clarity',
  },
  {
    id: 'sunset-glow',
    name: 'Sunset Glow',
    emoji: '🌅',
    face: '#FFF5EB',
    hourHand: '#D2691E',
    minuteHand: '#D2691E',
    secondHand: '#FF6347',
    center: '#D2691E',
    markers: '#DEB887',
    description: 'Warm energy',
  },
  {
    id: 'royal-purple',
    name: 'Royal Purple',
    emoji: '👑',
    face: '#1A1A2E',
    hourHand: '#9B59B6',
    minuteHand: '#9B59B6',
    secondHand: '#E74C3C',
    center: '#9B59B6',
    markers: '#8E44AD',
    description: 'Regal focus',
    glowEffect: true,
  },
  {
    id: 'forest-moss',
    name: 'Forest Moss',
    emoji: '🌲',
    face: '#F5F5DC',
    hourHand: '#2E8B57',
    minuteHand: '#2E8B57',
    secondHand: '#228B22',
    center: '#2E8B57',
    markers: '#3CB371',
    description: 'Natural calm',
  },
  {
    id: 'neon-cyber',
    name: 'Neon Cyber',
    emoji: '🎮',
    face: '#0A0A0A',
    hourHand: '#00D4FF',
    minuteHand: '#00D4FF',
    secondHand: '#FF00D4',
    center: '#00D4FF',
    markers: '#00D4FF',
    description: 'Future tech',
    glowEffect: true,
  },
];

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

interface HomeScreenProps {
  onStartSession: (mode: FocusModeConfig) => void;
}

const DURATIONS = [15, 25, 45, 60];

// ============================================
// ELEGANT ANALOG CLOCK COMPONENT
// ============================================

// Digital Time Display Component - Tap to toggle 12/24 hour
function DigitalTimeDisplay() {
  const [time, setTime] = useState(new Date());
  const [is24Hour, setIs24Hour] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = time.getHours();
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();
  const displayHours = is24Hour ? hours : (hours % 12 || 12);
  const isPM = hours >= 12;
  const pad = (n: number) => n.toString().padStart(2, '0');

  return (
    <TouchableOpacity
      style={styles.digitalDisplay}
      onPress={() => setIs24Hour(!is24Hour)}
      activeOpacity={0.7}
    >
      <Text style={styles.digitalTimeText}>
        {pad(displayHours)}:{pad(minutes)}
        <Text style={styles.digitalSeconds}>:{pad(seconds)}</Text>
      </Text>
      {!is24Hour && <Text style={styles.digitalAmPm}>{isPM ? 'PM' : 'AM'}</Text>}
    </TouchableOpacity>
  );
}

interface AnalogClockProps {
  size: number;
  clockStyle: ClockStyle;
  showLiveTime?: boolean;
}

function AnalogClock({ size, clockStyle, showLiveTime = true }: AnalogClockProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    if (showLiveTime) {
      // Update every 50ms for smooth second hand movement
      const interval = setInterval(() => {
        setTime(new Date());
      }, 50);
      return () => clearInterval(interval);
    }
  }, [showLiveTime]);

  const hours = time.getHours() % 12;
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();
  const milliseconds = time.getMilliseconds();

  // Include milliseconds for smooth continuous movement
  const smoothSeconds = seconds + milliseconds / 1000;

  const hourRotation = hours * 30 + minutes * 0.5 + smoothSeconds * (0.5 / 60);
  const minuteRotation = minutes * 6 + smoothSeconds * 0.1;
  const secondRotation = smoothSeconds * 6; // Smooth sweep instead of discrete ticks

  const center = size / 2;
  const hourHandLength = size * 0.25;
  const minuteHandLength = size * 0.35;
  const secondHandLength = size * 0.4;

  const isDark = clockStyle.face === '#0D0D0D' || clockStyle.face === '#0A0A0A' || clockStyle.face === '#1A1A2E';

  return (
    <View style={[styles.clockContainer, { width: size, height: size }]}>
      {/* Clock Face */}
      <View
        style={[
          styles.clockFace,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: clockStyle.face,
            shadowColor: isDark ? clockStyle.secondHand : '#000',
            shadowOpacity: clockStyle.glowEffect ? 0.3 : 0.15,
          },
        ]}
      >
        {/* Hour Markers */}
        {[...Array(12)].map((_, i) => {
          const angle = (i * 30 - 90) * (Math.PI / 180);
          const isMainMarker = i % 3 === 0;
          const markerLength = isMainMarker ? size * 0.08 : size * 0.04;
          const markerWidth = isMainMarker ? 3 : 1.5;
          const radius = size * 0.42;

          return (
            <View
              key={i}
              style={{
                position: 'absolute',
                width: markerWidth,
                height: markerLength,
                backgroundColor: clockStyle.markers,
                left: center + Math.cos(angle) * radius - markerWidth / 2,
                top: center + Math.sin(angle) * radius - markerLength / 2,
                transform: [{ rotate: `${i * 30}deg` }],
                borderRadius: markerWidth / 2,
              }}
            />
          );
        })}

        {/* Hour Hand */}
        <View
          style={[
            styles.handContainer,
            { width: size, height: size, transform: [{ rotate: `${hourRotation}deg` }] },
          ]}
        >
          <View
            style={[
              styles.hand,
              {
                width: 7,
                height: hourHandLength,
                backgroundColor: clockStyle.hourHand,
                bottom: center,
                left: center - 3.5,
                borderRadius: 3.5,
                shadowColor: clockStyle.glowEffect ? clockStyle.hourHand : '#000',
                shadowOpacity: clockStyle.glowEffect ? 0.5 : 0.3,
              },
            ]}
          />
        </View>

        {/* Minute Hand */}
        <View
          style={[
            styles.handContainer,
            { width: size, height: size, transform: [{ rotate: `${minuteRotation}deg` }] },
          ]}
        >
          <View
            style={[
              styles.hand,
              {
                width: 5,
                height: minuteHandLength,
                backgroundColor: clockStyle.minuteHand,
                bottom: center,
                left: center - 2.5,
                borderRadius: 2.5,
                shadowColor: clockStyle.glowEffect ? clockStyle.minuteHand : '#000',
                shadowOpacity: clockStyle.glowEffect ? 0.5 : 0.25,
              },
            ]}
          />
        </View>

        {/* Second Hand */}
        <View
          style={[
            styles.handContainer,
            { width: size, height: size, transform: [{ rotate: `${secondRotation}deg` }] },
          ]}
        >
          {/* Tail */}
          <View
            style={[
              styles.hand,
              {
                width: 2,
                height: size * 0.08,
                backgroundColor: clockStyle.secondHand,
                top: center,
                left: center - 1,
                borderRadius: 1,
              },
            ]}
          />
          {/* Main */}
          <View
            style={[
              styles.hand,
              {
                width: 2,
                height: secondHandLength,
                backgroundColor: clockStyle.secondHand,
                bottom: center,
                left: center - 1,
                borderRadius: 1,
                shadowColor: clockStyle.glowEffect ? clockStyle.secondHand : '#000',
                shadowOpacity: clockStyle.glowEffect ? 0.6 : 0.2,
              },
            ]}
          />
        </View>

        {/* Center Cap */}
        <View
          style={[
            styles.centerCap,
            {
              width: 16,
              height: 16,
              borderRadius: 8,
              backgroundColor: clockStyle.center,
              left: center - 8,
              top: center - 8,
            },
          ]}
        />
        <View
          style={{
            position: 'absolute',
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: clockStyle.secondHand,
            left: center - 3,
            top: center - 3,
          }}
        />
      </View>
    </View>
  );
}

// ============================================
// CLOCK PICKER MODAL
// ============================================

interface ClockPickerModalProps {
  visible: boolean;
  selectedClockId: string;
  onSelect: (clockId: string) => void;
  onClose: () => void;
}

function ClockPickerModal({ visible, selectedClockId, onSelect, onClose }: ClockPickerModalProps) {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Choose Your Clock</Text>
            <TouchableOpacity onPress={onClose} style={styles.modalClose}>
              <Ionicons name="close" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.modalSubtitle}>Select a timepiece that inspires focus</Text>

          <ScrollView style={styles.clockGrid} showsVerticalScrollIndicator={false}>
            <View style={styles.clockGridInner}>
              {CLOCK_STYLES.map((clock) => (
                <TouchableOpacity
                  key={clock.id}
                  style={[
                    styles.clockOption,
                    selectedClockId === clock.id && styles.clockOptionSelected,
                  ]}
                  onPress={() => {
                    onSelect(clock.id);
                    onClose();
                  }}
                >
                  <View style={styles.clockPreviewContainer}>
                    <AnalogClock size={80} clockStyle={clock} showLiveTime={false} />
                  </View>
                  <Text style={styles.clockEmoji}>{clock.emoji}</Text>
                  <Text style={styles.clockName}>{clock.name}</Text>
                  <Text style={styles.clockDescription}>{clock.description}</Text>
                  {selectedClockId === clock.id && (
                    <View style={styles.selectedBadge}>
                      <Ionicons name="checkmark-circle" size={20} color={COLORS.blue} />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ============================================
// HOME SCREEN
// ============================================

// ============================================
// MODERN FLOW LOGO - Snowflake Blue Theme
// ============================================

// Snowflake Blue theme - Clean, professional, tech-forward
// Inspired by Snowflake's iconic cyan-blue branding
const LOGO_THEME = {
  gradient: 'linear-gradient(135deg, #29B5E8 0%, #4FC3F7 50%, #81D4FA 100%)',
  primary: '#29B5E8',
  accent: '#0288D1',
};

// Modern Flow Logo Icon with stylized F mark
function FlowLogoIcon({ size = 48 }: { size?: number }) {
  const iconSize = size;
  const strokeWidth = 3;

  return (
    <View style={[logoStyles.iconWrapper, { width: iconSize, height: iconSize, borderRadius: iconSize * 0.24 }]}>
      {/* Gradient background */}
      <View style={[logoStyles.iconGradient, { borderRadius: iconSize * 0.24 }]}>
        {/* Abstract F mark that flows */}
        <View style={logoStyles.markContainer}>
          {/* Top horizontal line */}
          <View style={[logoStyles.topLine, { height: strokeWidth }]} />
          {/* Vertical stem */}
          <View style={[logoStyles.verticalLine, { width: strokeWidth }]} />
          {/* Flowing middle curve - using border trick */}
          <View style={logoStyles.flowCurve} />
          {/* Accent dot */}
          <View style={logoStyles.accentDot} />
        </View>
      </View>
      {/* Glass shine effect */}
      <View style={[logoStyles.shineOverlay, { borderRadius: iconSize * 0.24 }]} />
    </View>
  );
}

// Modern Flow Logo Component
function FlowLogo({ size = 48, variant = 'full' }: { size?: number; variant?: 'full' | 'icon' | 'text' }) {
  if (variant === 'icon') {
    return <FlowLogoIcon size={size} />;
  }

  if (variant === 'text') {
    return (
      <View style={logoStyles.textContainer}>
        <Text style={[logoStyles.wordmark, { fontSize: size * 0.75 }]}>flow</Text>
        <Text style={logoStyles.tagline}>GET IN THE ZONE</Text>
      </View>
    );
  }

  return (
    <View style={logoStyles.container}>
      <FlowLogoIcon size={size} />
      <View style={logoStyles.textContainer}>
        <Text style={[logoStyles.wordmark, { fontSize: size * 0.65 }]}>flow</Text>
        <Text style={logoStyles.tagline}>GET IN THE ZONE</Text>
      </View>
    </View>
  );
}

const logoStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    // Premium shadow
    shadowColor: LOGO_THEME.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 15,
  },
  iconGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    // Electric Violet gradient - Discord/Twitch inspired
    backgroundColor: LOGO_THEME.primary,
  },
  markContainer: {
    width: '55%',
    height: '55%',
    position: 'relative',
  },
  topLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderRadius: 2,
  },
  verticalLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: 'white',
    borderRadius: 2,
  },
  flowCurve: {
    position: 'absolute',
    top: '40%',
    left: 0,
    width: '80%',
    height: '35%',
    borderWidth: 3,
    borderColor: 'white',
    borderRadius: 10,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    backgroundColor: 'transparent',
  },
  accentDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'white',
    opacity: 0.9,
  },
  shineOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderBottomLeftRadius: 100,
    borderBottomRightRadius: 100,
  },
  textContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
  },
  wordmark: {
    fontWeight: '900',
    letterSpacing: -2,
    color: LOGO_THEME.primary,
    textTransform: 'lowercase',
  },
  tagline: {
    fontSize: 9,
    fontWeight: '700',
    color: LOGO_THEME.accent,
    letterSpacing: 2.5,
    marginTop: 2,
    textTransform: 'uppercase',
  },
});

// ============================================
// DAILY MOTIVATIONAL QUOTES
// ============================================

const MOTIVATIONAL_QUOTES = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "Small steps every day lead to big results.", author: "Unknown" },
  { text: "Your focus determines your reality.", author: "Qui-Gon Jinn" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
  { text: "Done is better than perfect.", author: "Sheryl Sandberg" },
  { text: "Energy flows where attention goes.", author: "Tony Robbins" },
  { text: "Progress, not perfection.", author: "Unknown" },
  { text: "Be present in all things and thankful for all things.", author: "Maya Angelou" },
  { text: "The mind is everything. What you think you become.", author: "Buddha" },
  { text: "Clarity comes from engagement, not thought.", author: "Marie Forleo" },
  { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
  { text: "One thing at a time. Most important thing first.", author: "Gary Keller" },
  { text: "Where focus goes, energy flows.", author: "Tony Robbins" },
  { text: "Deep work is the ability to focus without distraction.", author: "Cal Newport" },
  { text: "Mindfulness is a way of befriending ourselves.", author: "Jon Kabat-Zinn" },
  { text: "The present moment is filled with joy and happiness.", author: "Thich Nhat Hanh" },
  { text: "Concentrate all your thoughts upon the work at hand.", author: "Alexander Graham Bell" },
  { text: "It's not about having time, it's about making time.", author: "Unknown" },
  { text: "Less is more.", author: "Ludwig Mies van der Rohe" },
  { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
  { text: "The journey of a thousand miles begins with one step.", author: "Lao Tzu" },
  { text: "You don't have to be great to start.", author: "Zig Ziglar" },
  { text: "Make each day your masterpiece.", author: "John Wooden" },
  { text: "Breathe. Let go. And remind yourself.", author: "Unknown" },
  { text: "Today is a new beginning.", author: "Unknown" },
  { text: "Be the change you wish to see in the world.", author: "Gandhi" },
  { text: "What we think, we become.", author: "Buddha" },
  { text: "Every moment is a fresh beginning.", author: "T.S. Eliot" },
];

function getDailyQuote(): { text: string; author: string } {
  // Use the current date as a seed for consistent daily quote
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
  const quoteIndex = dayOfYear % MOTIVATIONAL_QUOTES.length;
  return MOTIVATIONAL_QUOTES[quoteIndex];
}

// ============================================
// PERSONALIZED GREETINGS
// ============================================

function getPersonalizedGreeting(userName: string): { greeting: string; message: string } {
  const hour = new Date().getHours();
  const name = userName || 'there';

  if (hour >= 5 && hour < 12) {
    // Morning greetings
    const morningGreetings = [
      { greeting: `Good morning, ${name}`, message: 'Rise and shine! Ready to focus?' },
      { greeting: `Morning, ${name}`, message: 'A fresh day for fresh achievements' },
      { greeting: `Hello, ${name}`, message: 'Let\'s make today count' },
    ];
    return morningGreetings[Math.floor(Math.random() * morningGreetings.length)];
  } else if (hour >= 12 && hour < 17) {
    // Afternoon greetings
    const afternoonGreetings = [
      { greeting: `Good afternoon, ${name}`, message: 'Stay focused, stay strong' },
      { greeting: `Hey, ${name}`, message: 'Keep the momentum going' },
      { greeting: `Hi there, ${name}`, message: 'Great time for deep work' },
    ];
    return afternoonGreetings[Math.floor(Math.random() * afternoonGreetings.length)];
  } else if (hour >= 17 && hour < 21) {
    // Evening greetings
    const eveningGreetings = [
      { greeting: `Good evening, ${name}`, message: 'Finish strong today' },
      { greeting: `Hey, ${name}`, message: 'Evening focus session?' },
      { greeting: `Welcome back, ${name}`, message: 'Let\'s wrap up productively' },
    ];
    return eveningGreetings[Math.floor(Math.random() * eveningGreetings.length)];
  } else {
    // Night greetings
    const nightGreetings = [
      { greeting: `Hey, ${name}`, message: 'Burning the midnight oil?' },
      { greeting: `Hello, ${name}`, message: 'Night owl mode activated' },
      { greeting: `Still here, ${name}?`, message: 'Remember to rest well' },
    ];
    return nightGreetings[Math.floor(Math.random() * nightGreetings.length)];
  }
}

// ============================================
// HOME SCREEN
// ============================================

export function HomeScreen({ onStartSession }: HomeScreenProps) {
  const [selectedDuration, setSelectedDuration] = useState(25);
  const [selectedClockId, setSelectedClockId] = useStore<string>('selectedClock', 'swiss-railway');
  const [appThemeId] = useStore<string>('appThemeId', 'ocean-blue');
  const appTheme = getAppThemeById(appThemeId);
  const accent = appTheme.brand.blue;
  const accentPink = appTheme.brand.pink;
  const [showClockPicker, setShowClockPicker] = useState(false);
  const [showBreathing, setShowBreathing] = useState(false);
  const [showMeditation, setShowMeditation] = useState(false);
  const [showStretching, setShowStretching] = useState(false);
  const [streak, setStreak] = useState(0);
  const [todayMinutes, setTodayMinutes] = useState(0);
  const [userName, setUserName] = useState('');
  const [greetingData, setGreetingData] = useState({ greeting: 'Hello', message: 'Ready to focus?' });
  const [dailyQuote, setDailyQuote] = useState({ text: '', author: '' });
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const selectedClock = CLOCK_STYLES.find(c => c.id === selectedClockId) || CLOCK_STYLES[0];

  useEffect(() => {
    // Load extra settings
    const loadSettings = async () => {
      try {
        const storedStreak = await AsyncStorage.getItem('flow_streak');
        const storedMinutes = await AsyncStorage.getItem('flow_todayMinutes');
        const storedUserName = await AsyncStorage.getItem('userName');

        if (storedStreak) setStreak(parseInt(storedStreak, 10));
        if (storedMinutes) setTodayMinutes(parseInt(storedMinutes, 10));
        if (storedUserName) setUserName(storedUserName);

        // Set personalized greeting
        setGreetingData(getPersonalizedGreeting(storedUserName || ''));

        // Set daily quote
        setDailyQuote(getDailyQuote());
      } catch (e) {
        console.log('Failed to load settings');
      }
    };
    loadSettings();

    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleClockSelect = (clockId: string) => {
    setSelectedClockId(clockId);
  };

  const handleStartFocus = () => {
    onStartSession({
      id: 'focus',
      name: 'Focus',
      duration: selectedDuration,
      icon: 'flame',
      color: COLORS.blue,
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Animated.View
        style={[
          styles.header,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <Logo size={48} variant="full" animated />
        <View style={styles.greetingContainer}>
          <Text style={styles.greeting}>{greetingData.greeting}</Text>
          <Text style={styles.greetingMessage}>{greetingData.message}</Text>
        </View>
      </Animated.View>

      {/* Daily Motivation Quote */}
      {dailyQuote.text && (
        <View style={[styles.quoteCard, { borderLeftColor: accent }]}>
          <View style={styles.quoteIconContainer}>
            <Ionicons name="sparkles" size={18} color={accent} />
          </View>
          <Text style={styles.quoteText}>"{dailyQuote.text}"</Text>
          <Text style={styles.quoteAuthor}>— {dailyQuote.author}</Text>
        </View>
      )}

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Ionicons name="flame" size={24} color={accentPink} />
          <Text style={styles.statValue}>{streak}</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="time" size={24} color={accent} />
          <Text style={styles.statValue}>{todayMinutes}</Text>
          <Text style={styles.statLabel}>Minutes Today</Text>
        </View>
      </View>

      {/* Elegant Analog Clock */}
      <Pressable onPress={() => setShowClockPicker(true)} style={styles.clockSection}>
        <View style={styles.clockWrapper}>
          <AnalogClock size={220} clockStyle={selectedClock} />
        </View>

        {/* Digital Clock Display */}
        <DigitalTimeDisplay />

        <View style={styles.clockInfo}>
          <Text style={styles.clockInfoEmoji}>{selectedClock.emoji}</Text>
          <Text style={styles.clockInfoName}>{selectedClock.name}</Text>
          <Text style={styles.clockInfoTap}>Tap to change clock style</Text>
        </View>
      </Pressable>

      {/* Duration Selector */}
      <Text style={styles.sectionTitle}>Session Duration</Text>
      <View style={styles.durationRow}>
        {DURATIONS.map((duration) => (
          <TouchableOpacity
            key={duration}
            style={[
              styles.durationButton,
              selectedDuration === duration && [styles.durationButtonActive, { borderColor: accent, backgroundColor: accent + '15' }],
            ]}
            onPress={() => setSelectedDuration(duration)}
          >
            <Text
              style={[
                styles.durationText,
                selectedDuration === duration && { color: accent },
              ]}
            >
              {duration}
            </Text>
            <Text
              style={[
                styles.durationLabel,
                selectedDuration === duration && { color: accent },
              ]}
            >
              min
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Start Button */}
      <TouchableOpacity style={[styles.startButton, { backgroundColor: accent }]} onPress={handleStartFocus}>
        <Ionicons name="play" size={24} color="#FFFFFF" />
        <Text style={styles.startButtonText}>Start Focus</Text>
      </TouchableOpacity>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Wellness</Text>
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => setShowBreathing(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="leaf" size={28} color={COLORS.success} />
          <Text style={styles.actionLabel}>Breathe</Text>
          <Text style={styles.actionDuration}>1-5 min</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => setShowMeditation(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="flower" size={28} color="#14A38B" />
          <Text style={styles.actionLabel}>Meditate</Text>
          <Text style={styles.actionDuration}>3-15 min</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => setShowStretching(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="body" size={28} color={COLORS.pink} />
          <Text style={styles.actionLabel}>Stretch</Text>
          <Text style={styles.actionDuration}>5-10 min</Text>
        </TouchableOpacity>
      </View>

      {/* Clock Picker Modal */}
      <ClockPickerModal
        visible={showClockPicker}
        selectedClockId={selectedClockId}
        onSelect={handleClockSelect}
        onClose={() => setShowClockPicker(false)}
      />

      {/* Breathing Modal */}
      <Modal
        visible={showBreathing}
        animationType="slide"
        presentationStyle="pageSheet"
        transparent={false}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setShowBreathing(false)}
              style={styles.modalClose}
            >
              <Ionicons name="close" size={28} color={COLORS.textSecondary} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Breathing Exercises</Text>
          </View>
          <BreathingExercise
            onComplete={() => setShowBreathing(false)}
            onCancel={() => setShowBreathing(false)}
          />
        </View>
      </Modal>

      {/* Meditation Modal */}
      <Modal
        visible={showMeditation}
        animationType="slide"
        presentationStyle="pageSheet"
        transparent={false}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setShowMeditation(false)}
              style={styles.modalClose}
            >
              <Ionicons name="close" size={28} color={COLORS.textSecondary} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Guided Meditation</Text>
          </View>
          <MeditationSession
            onComplete={() => setShowMeditation(false)}
            onCancel={() => setShowMeditation(false)}
          />
        </View>
      </Modal>

      {/* Stretching/Yoga Modal */}
      <Modal
        visible={showStretching}
        animationType="slide"
        presentationStyle="pageSheet"
        transparent={false}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setShowStretching(false)}
              style={styles.modalClose}
            >
              <Ionicons name="close" size={28} color={COLORS.textSecondary} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Yoga & Stretching</Text>
          </View>
          <YogaFlow
            sequence={YOGA_SEQUENCES[0]}
            onComplete={() => setShowStretching(false)}
            onCancel={() => setShowStretching(false)}
          />
        </View>
      </Modal>
    </ScrollView>
  );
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
    padding: 20,
    paddingTop: 60,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 24,
  },
  greetingContainer: {
    marginTop: 16,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  greetingMessage: {
    fontSize: 15,
    color: COLORS.textTertiary,
    fontWeight: '400',
  },
  quoteCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.blue,
  },
  quoteIconContainer: {
    marginBottom: 8,
  },
  quoteText: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.textPrimary,
    lineHeight: 24,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  quoteAuthor: {
    fontSize: 13,
    color: COLORS.textTertiary,
    fontWeight: '500',
    textAlign: 'right',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 13,
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  clockSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  clockWrapper: {
    padding: 20,
  },
  clockContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  clockFace: {
    position: 'relative',
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 24,
    elevation: 12,
  },
  handContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  hand: {
    position: 'absolute',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 5,
  },
  centerCap: {
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 6,
  },
  digitalDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginTop: 12,
    gap: 6,
  },
  digitalTimeText: {
    fontSize: 32,
    fontWeight: '200',
    color: COLORS.textPrimary,
    letterSpacing: -1,
    fontVariant: ['tabular-nums' as const],
  },
  digitalSeconds: {
    fontSize: 20,
    fontWeight: '300',
    color: COLORS.textTertiary,
  },
  digitalAmPm: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
    letterSpacing: 1,
  },
  clockInfo: {
    alignItems: 'center',
    marginTop: 12,
  },
  clockInfoEmoji: {
    fontSize: 20,
  },
  clockInfoName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  clockInfoTap: {
    fontSize: 12,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  durationRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  durationButton: {
    flex: 1,
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  durationButtonActive: {
    borderColor: COLORS.blue,
    backgroundColor: '#E8F5F1',
  },
  durationText: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  durationTextActive: {
    color: COLORS.blue,
  },
  durationLabel: {
    fontSize: 13,
    color: COLORS.textTertiary,
  },
  durationLabelActive: {
    color: COLORS.blue,
  },
  startButton: {
    backgroundColor: COLORS.blue,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 16,
    gap: 8,
    marginBottom: 32,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    gap: 8,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  actionDuration: {
    fontSize: 11,
    color: COLORS.textTertiary,
    marginTop: -4,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingBottom: 8,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  modalClose: {
    padding: 4,
  },
  modalSubtitle: {
    fontSize: 15,
    color: COLORS.textTertiary,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  clockGrid: {
    paddingHorizontal: 20,
  },
  clockGridInner: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  clockOption: {
    width: '48%',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  clockOptionSelected: {
    borderColor: COLORS.blue,
  },
  clockPreviewContainer: {
    marginBottom: 8,
  },
  clockEmoji: {
    fontSize: 20,
    marginBottom: 4,
  },
  clockName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  clockDescription: {
    fontSize: 11,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
});
