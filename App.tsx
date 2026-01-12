/**
 * Flow App - Premium iOS Design
 *
 * Main application with iOS-style tab navigation
 */

import React, { useState, useCallback, useEffect } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import {
  HomeScreen,
  FocusScreen,
  CompleteScreen,
  StatsScreen,
  SettingsScreen,
  CoachScreen,
  AchievementsScreen,
  InsightsScreen,
  OnboardingScreen,
  WellnessScreen,
} from './src/screens';
import type { OnboardingSettings } from './src/screens';
import { ErrorBoundary, AnimatedLogo } from './src/components';
import { FocusModeConfig } from './src/types';
import { COLORS, SPACING, LAYOUT, FONT_SIZES, BRAND } from './src/constants/theme';

type AppScreen = 'tabs' | 'focus' | 'complete';

const Tab = createBottomTabNavigator();
const StatsStack = createNativeStackNavigator();

// iOS Tab Bar Icon Configuration
const TAB_ICONS = {
  Home: {
    focused: 'home',
    unfocused: 'home-outline',
  },
  Wellness: {
    focused: 'leaf',
    unfocused: 'leaf-outline',
  },
  Coach: {
    focused: 'sparkles',
    unfocused: 'sparkles-outline',
  },
  Stats: {
    focused: 'stats-chart',
    unfocused: 'stats-chart-outline',
  },
  Settings: {
    focused: 'settings',
    unfocused: 'settings-outline',
  },
} as const;

type TabName = keyof typeof TAB_ICONS;

function StatsStackScreen() {
  return (
    <StatsStack.Navigator screenOptions={{ headerShown: false }}>
      <StatsStack.Screen name="StatsMain" component={StatsScreen} />
      <StatsStack.Screen
        name="Achievements"
        component={AchievementsScreen}
        options={{
          headerShown: true,
          headerTitle: '',
          headerBackTitle: 'Stats',
          headerTintColor: COLORS.tint,
          headerStyle: { backgroundColor: COLORS.bg },
          headerShadowVisible: false,
        }}
      />
      <StatsStack.Screen
        name="Insights"
        component={InsightsScreen}
        options={{
          headerShown: true,
          headerTitle: '',
          headerBackTitle: 'Stats',
          headerTintColor: COLORS.tint,
          headerStyle: { backgroundColor: COLORS.bg },
          headerShadowVisible: false,
        }}
      />
    </StatsStack.Navigator>
  );
}

// Premium iOS-style Tab Bar Icon
interface TabBarIconProps {
  name: TabName;
  focused: boolean;
  color: string;
  size: number;
}

function TabBarIcon({ name, focused, color, size }: TabBarIconProps) {
  const iconConfig = TAB_ICONS[name];
  const iconName = focused ? iconConfig.focused : iconConfig.unfocused;

  return (
    <View style={styles.tabIconContainer}>
      <Ionicons
        name={iconName as keyof typeof Ionicons.glyphMap}
        size={size}
        color={color}
        style={styles.tabIcon}
      />
      {focused && <View style={[styles.tabIndicator, { backgroundColor: color }]} />}
    </View>
  );
}

function AppContent() {
  const [appScreen, setAppScreen] = useState<AppScreen>('tabs');
  const [selectedMode, setSelectedMode] = useState<FocusModeConfig | null>(null);
  const [completedMode, setCompletedMode] = useState<FocusModeConfig | null>(null);
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);

  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const hasOnboarded = await AsyncStorage.getItem('hasOnboarded');
        setShowOnboarding(hasOnboarded !== 'true');
      } catch {
        setShowOnboarding(false);
      }
    };
    checkOnboarding();
  }, []);

  const handleOnboardingComplete = useCallback(async (settings: OnboardingSettings) => {
    try {
      await AsyncStorage.setItem('hasOnboarded', 'true');
      await AsyncStorage.setItem('selectedClock', settings.clockId);
      await AsyncStorage.setItem('dailyGoal', settings.dailyGoal.toString());
      await AsyncStorage.setItem('notificationsEnabled', settings.reminderEnabled.toString());
      await AsyncStorage.setItem('dailyReminder', settings.reminderEnabled.toString());
      await AsyncStorage.setItem('reminderTime', settings.reminderTime);
      setShowOnboarding(false);
    } catch {
      setShowOnboarding(false);
    }
  }, []);

  const handleStartSession = useCallback((mode: FocusModeConfig) => {
    setSelectedMode(mode);
    setAppScreen('focus');
  }, []);

  const handleSessionComplete = useCallback(() => {
    setCompletedMode(selectedMode);
    setAppScreen('complete');
  }, [selectedMode]);

  const handleSessionCancel = useCallback(() => {
    setSelectedMode(null);
    setCompletedMode(null);
    setAppScreen('tabs');
  }, []);

  const handleDone = useCallback(() => {
    setSelectedMode(null);
    setCompletedMode(null);
    setAppScreen('tabs');
  }, []);

  const handleStartAnother = useCallback(() => {
    if (completedMode) {
      setSelectedMode(completedMode);
    }
    setAppScreen('focus');
  }, [completedMode]);

  const modeForComplete = completedMode || selectedMode;

  // Loading state
  if (showOnboarding === null) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <StatusBar style="dark" />
        <AnimatedLogo size={80} />
      </View>
    );
  }

  // Onboarding
  if (showOnboarding) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      </View>
    );
  }

  // Focus screen
  if (appScreen === 'focus' && selectedMode) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <FocusScreen
          mode={selectedMode}
          onComplete={handleSessionComplete}
          onCancel={handleSessionCancel}
        />
      </View>
    );
  }

  // Complete screen
  if (appScreen === 'complete' && modeForComplete) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <CompleteScreen
          mode={modeForComplete}
          onDone={handleDone}
          onStartAnother={handleStartAnother}
        />
      </View>
    );
  }

  // Main tab navigation with iOS-style tab bar
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            position: 'absolute',
            backgroundColor: Platform.select({
              ios: 'rgba(255, 255, 255, 0.85)',
              default: COLORS.card,
            }),
            borderTopWidth: 0,
            elevation: 0,
            height: Platform.select({ ios: 88, default: 70 }),
            paddingBottom: Platform.select({ ios: 28, default: 8 }),
            paddingTop: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
          },
          tabBarActiveTintColor: BRAND.blue,
          tabBarInactiveTintColor: COLORS.textTertiary,
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '500',
            marginTop: 4,
          },
          tabBarIconStyle: {
            marginBottom: 0,
          },
        }}
      >
        <Tab.Screen
          name="Home"
          options={{
            tabBarIcon: ({ focused, color }) => (
              <TabBarIcon name="Home" focused={focused} color={color} size={30} />
            ),
            tabBarAccessibilityLabel: 'Home tab',
          }}
        >
          {() => <HomeScreen onStartSession={handleStartSession} />}
        </Tab.Screen>

        <Tab.Screen
          name="Wellness"
          component={WellnessScreen}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <TabBarIcon name="Wellness" focused={focused} color={color} size={30} />
            ),
            tabBarAccessibilityLabel: 'Wellness tab',
          }}
        />

        <Tab.Screen
          name="Coach"
          component={CoachScreen}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <TabBarIcon name="Coach" focused={focused} color={color} size={30} />
            ),
            tabBarAccessibilityLabel: 'AI Coach tab',
          }}
        />

        <Tab.Screen
          name="Stats"
          component={StatsStackScreen}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <TabBarIcon name="Stats" focused={focused} color={color} size={30} />
            ),
            tabBarAccessibilityLabel: 'Statistics tab',
          }}
        />

        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <TabBarIcon name="Settings" focused={focused} color={color} size={30} />
            ),
            tabBarAccessibilityLabel: 'Settings tab',
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    height: 30,
  },
  tabIcon: {
    // Icon styles applied via props
  },
  tabIndicator: {
    position: 'absolute',
    bottom: -8,
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
});
