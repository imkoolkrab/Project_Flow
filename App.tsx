/**
 * Flow App - Premium Focus Timer
 * Full version with all features
 */


//Add imports at the top of App.tsx;
import { featureGating } from './src/services/featureGating';
import { activationEngine } from './src/services/activationEngine';
import { productAnalytics } from './src/services/productAnalytics';
import { challengesAndStreaks } from './src/services/challengesAndStreaks';
import { contextualNotifications } from './src/services/contextualNotifications';
import { AuthScreen as AuthScreenComponent } from './src/screens/AuthScreen';
import { UserManagementService } from './src/services/userManagementService';

import React, { useState, useCallback, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  Text,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { setupStorageQueueListeners } from './src/hooks/useBatchedStore';
import { ThemeProvider, useThemeColors } from './src/contexts/ThemeContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  Montserrat_300Light,
  Montserrat_700Bold,
} from '@expo-google-fonts/montserrat';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

// Error Boundary to catch runtime errors
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('App Error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, backgroundColor: '#F8FAFC', padding: 20, paddingTop: 60 }}>
          <ScrollView>
            <Text style={{ fontSize: 24, fontWeight: '700', color: '#EF4444', marginBottom: 16 }}>
              Something went wrong
            </Text>
            <Text style={{ fontSize: 16, color: '#64748B', marginBottom: 16 }}>
              The app encountered an error. This might be due to incompatible features.
            </Text>
            <View style={{ backgroundColor: '#FEE2E2', padding: 16, borderRadius: 12, marginBottom: 16 }}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: '#991B1B', marginBottom: 8 }}>
                Error:
              </Text>
              <Text style={{ fontSize: 12, color: '#991B1B', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>
                {this.state.error?.message || 'Unknown error'}
              </Text>
            </View>
            {this.state.errorInfo && (
              <View style={{ backgroundColor: '#F1F5F9', padding: 16, borderRadius: 12 }}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: '#475569', marginBottom: 8 }}>
                  Stack:
                </Text>
                <Text style={{ fontSize: 10, color: '#64748B', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>
                  {this.state.errorInfo.componentStack?.slice(0, 500)}...
                </Text>
              </View>
            )}
            <TouchableOpacity
              onPress={() => this.setState({ hasError: false, error: null, errorInfo: null })}
              style={{ backgroundColor: '#0D7C66', padding: 16, borderRadius: 16, marginTop: 24, alignItems: 'center' }}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}>Try Again</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      );
    }

    return this.props.children;
  }
}

// Import screens - use web-compatible versions on web platform
// AuthScreen is directly imported (web-safe — no native-only deps)
const AuthScreen = AuthScreenComponent;

let HomeScreen: React.ComponentType<any>;
let FocusScreen: React.ComponentType<any>;
let CompleteScreen: React.ComponentType<any>;
let StatsScreen: React.ComponentType<any>;
let SettingsScreen: React.ComponentType<any>;
let AchievementsScreen: React.ComponentType<any>;
let InsightsScreen: React.ComponentType<any>;
let SessionHistoryScreen: React.ComponentType<any>;
let OnboardingScreen: React.ComponentType<any>;
let ImpactScreen: React.ComponentType<any>;
let SocialScreen: React.ComponentType<any>;
let AdminDashboardScreen: React.ComponentType<any>;

// Load each screen with platform-specific fallback
const loadScreen = (
  name: string,
  nativeLoader: () => any,
  webLoader: () => any
): React.ComponentType<any> | undefined => {
  try {
    // On web, use web version
    if (Platform.OS === 'web') {
      try {
        const screen = webLoader();
        console.log(`✅ Loaded (web): ${name}`);
        return screen;
      } catch (webError) {
        console.warn(`⚠️ Web version failed for ${name}:`, webError);
        return undefined;
      }
    }

    // On native (iOS/Android), try native first, then fallback to web version
    try {
      const screen = nativeLoader();
      console.log(`✅ Loaded (native): ${name}`);
      return screen;
    } catch (nativeError) {
      console.warn(`⚠️ Native version failed for ${name}, trying web fallback:`, nativeError);
      try {
        const webScreen = webLoader();
        console.log(`✅ Loaded (web fallback): ${name}`);
        return webScreen;
      } catch (webError) {
        console.error(`❌ Both native and web failed for ${name}:`, webError);
        return undefined;
      }
    }
  } catch (e) {
    console.error(`❌ Failed to load ${name}:`, e);
    return undefined;
  }
};

try {
  HomeScreen = loadScreen(
    'HomeScreen',
    () => require('./src/screens/HomeScreen').HomeScreen,
    () => require('./src/screens/HomeScreen.web').HomeScreen
  );
  FocusScreen = loadScreen(
    'FocusScreen',
    () => require('./src/screens/FocusScreen').FocusScreen,
    () => require('./src/screens/FocusScreen.web').FocusScreen
  );
  CompleteScreen = loadScreen(
    'CompleteScreen',
    () => require('./src/screens/CompleteScreen').CompleteScreen,
    () => require('./src/screens/CompleteScreen.web').CompleteScreen
  );
  StatsScreen = loadScreen(
    'StatsScreen',
    () => require('./src/screens/StatsScreen').StatsScreen,
    () => require('./src/screens/StatsScreen.web').StatsScreen
  );
  SettingsScreen = loadScreen(
    'SettingsScreen',
    () => require('./src/screens/SettingsScreen').SettingsScreen,
    () => require('./src/screens/SettingsScreen.web').SettingsScreen
  );
  AchievementsScreen = loadScreen(
    'AchievementsScreen',
    () => require('./src/screens/AchievementsScreen').AchievementsScreen,
    () => require('./src/screens/StatsScreen.web').StatsScreen // Fallback to Stats
  );
  InsightsScreen = loadScreen(
    'InsightsScreen',
    () => require('./src/screens/InsightsScreen').InsightsScreen,
    () => require('./src/screens/StatsScreen.web').StatsScreen // Fallback to Stats
  );
  SessionHistoryScreen = loadScreen(
    'SessionHistoryScreen',
    () => require('./src/screens/SessionHistoryScreen').SessionHistoryScreen,
    () => require('./src/screens/StatsScreen.web').StatsScreen // Fallback to Stats
  );
  OnboardingScreen = loadScreen(
    'OnboardingScreen',
    () => require('./src/screens/OnboardingScreen').OnboardingScreen,
    () => null // Skip onboarding on web for now
  );
  // AuthScreen is directly imported above — no loadScreen needed
  ImpactScreen = loadScreen(
    'ImpactScreen',
    () => require('./src/screens/ImpactScreen').ImpactScreen,
    () => require('./src/screens/ImpactScreen.web').ImpactScreen
  );
  SocialScreen = loadScreen(
    'SocialScreen',
    () => require('./src/screens/SocialScreen').SocialScreen,
    () => require('./src/screens/SocialScreen.web').SocialScreen
  );
  AdminDashboardScreen = loadScreen(
    'AdminDashboardScreen',
    () => require('./src/screens/AdminDashboardScreen').AdminDashboardScreen,
    () => require('./src/screens/AdminDashboardScreen').AdminDashboardScreen
  );
} catch (e) {
  console.error('Failed to load screens:', e);
}

// Theme colors — Emerald Teal palette
const COLORS = {
  bg: '#F7F8FA',
  card: '#FFFFFF',
  tint: '#0D7C66',
  textPrimary: '#1A1D26',
  textSecondary: '#5A6170',
  textTertiary: '#8E95A2',
};

const BRAND = {
  blue: '#0D7C66',
};

// Types
type AppScreen = 'tabs' | 'focus' | 'complete';

interface FocusModeConfig {
  id: string;
  name: string;
  duration: number;
  icon: string;
  color: string;
}

interface OnboardingSettings {
  clockId: string;
  dailyGoal: number;
  reminderEnabled: boolean;
  reminderTime: string;
}

const Tab = createBottomTabNavigator();
const StatsStack = createNativeStackNavigator();
const SettingsStack = createNativeStackNavigator();

// Fallback screen component
function FallbackScreen({ name }: { name: string }) {
  return (
    <View style={[styles.container, styles.centered]}>
      <Text style={styles.fallbackTitle}>{name}</Text>
      <Text style={styles.fallbackText}>Coming soon...</Text>
    </View>
  );
}

// Tab icons configuration
const TAB_ICONS = {
  Home: { focused: 'home', unfocused: 'home-outline' },
  Impact: { focused: 'earth', unfocused: 'earth-outline' },
  Social: { focused: 'people', unfocused: 'people-outline' },
  Stats: { focused: 'stats-chart', unfocused: 'stats-chart-outline' },
  Settings: { focused: 'settings', unfocused: 'settings-outline' },
} as const;

type TabName = keyof typeof TAB_ICONS;

function StatsStackScreen() {
  const Stats = StatsScreen || (() => <FallbackScreen name="Stats" />);
  const Achievements = AchievementsScreen || (() => <FallbackScreen name="Achievements" />);
  const Insights = InsightsScreen || (() => <FallbackScreen name="Insights" />);
  const SessionHistory = SessionHistoryScreen || (() => <FallbackScreen name="Session History" />);

  return (
    <StatsStack.Navigator screenOptions={{ headerShown: false }}>
      <StatsStack.Screen name="StatsMain" component={Stats} />
      <StatsStack.Screen
        name="Achievements"
        component={Achievements}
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
        component={Insights}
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
        name="SessionHistory"
        component={SessionHistory}
        options={{
          headerShown: true,
          headerTitle: 'Session History',
          headerBackTitle: 'Stats',
          headerTintColor: COLORS.tint,
          headerStyle: { backgroundColor: COLORS.bg },
          headerShadowVisible: false,
        }}
      />
    </StatsStack.Navigator>
  );
}

function SettingsStackScreen({ onSignOut }: { onSignOut: () => void }) {
  const Settings = SettingsScreen || (() => <FallbackScreen name="Settings" />);
  const AdminDashboard = AdminDashboardScreen || (() => <FallbackScreen name="Admin Dashboard" />);

  return (
    <SettingsStack.Navigator screenOptions={{ headerShown: false }}>
      <SettingsStack.Screen name="SettingsMain">
        {() => <Settings onSignOut={onSignOut} />}
      </SettingsStack.Screen>
      <SettingsStack.Screen
        name="AdminDashboard"
        component={AdminDashboard}
        options={{
          headerShown: true,
          headerTitle: 'Admin Dashboard',
          headerBackTitle: 'Settings',
          headerTintColor: BRAND.blue,
          headerStyle: { backgroundColor: COLORS.bg },
          headerShadowVisible: false,
        }}
      />
    </SettingsStack.Navigator>
  );
}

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
      />
      {focused && <View style={[styles.tabIndicator, { backgroundColor: color }]} />}
    </View>
  );
}

function AppContent() {
  const { isDark, colors: themeColors } = useThemeColors();
  const [appScreen, setAppScreen] = useState<AppScreen>('tabs');
  const [selectedMode, setSelectedMode] = useState<FocusModeConfig | null>(null);
  const [completedMode, setCompletedMode] = useState<FocusModeConfig | null>(null);
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);
  const [showAuth, setShowAuth] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        // Run migration from single-user to multi-user (idempotent)
        await UserManagementService.migrateFromSingleUser();

        const hasOnboarded = await AsyncStorage.getItem('hasOnboarded');
        const currentUser = await AsyncStorage.getItem('flow_currentUser');

        setShowAuth(!currentUser);
        setShowOnboarding(hasOnboarded !== 'true');
      } catch (e) {
        console.error('Auth check error:', e);
        // Safe default: always show auth on error
        setShowAuth(true);
        setShowOnboarding(false);
      }
    };
    checkOnboarding();
  }, []);

  // Inside AppContent function, add this useEffect:
  useEffect(() => {
    const initMonetization = async () => {
      try {
        await featureGating.initialize();
        await activationEngine.initialize();
        await productAnalytics.initialize();
        await challengesAndStreaks.initialize();
        await contextualNotifications.initialize();

        // Track app opened
        await productAnalytics.trackAppSession();

        // Schedule daily reminders
        await contextualNotifications.scheduleDailyReminders();

        console.log('✅ Monetization systems initialized');
      } catch (error) {
        console.error('Failed to initialize monetization:', error);
      }
    };

    initMonetization();
  }, []);
  const handleAuthCreateAccount = useCallback(async (_name: string, _email: string) => {
    // New account created — skip onboarding, go straight to app
    setShowAuth(false);
    setShowOnboarding(false);
  }, []);

  const handleAuthLogin = useCallback(async (_name: string) => {
    // Returning user: mark account and skip onboarding
    setShowAuth(false);
    setShowOnboarding(false);
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await UserManagementService.logout();
      setShowAuth(true);
    } catch (e) {
      console.error('Sign out error:', e);
    }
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
    } catch (e) {
      console.error('Failed to save onboarding:', e);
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

  // Error state
  if (error) {
    return (
      <View style={[styles.container, styles.centered]}>
        <StatusBar style="dark" />
        <Text style={styles.errorTitle}>Something went wrong</Text>
        <Text style={styles.errorMessage}>{error}</Text>
      </View>
    );
  }

  // Loading state (wait until both auth and onboarding status are known)
  if (showOnboarding === null || showAuth === null) {
    return (
      <View style={[styles.container, styles.centered]}>
        <StatusBar style="dark" />
        <Text style={styles.loadingText}>Flow</Text>
        <ActivityIndicator size="large" color={BRAND.blue} style={{ marginTop: 16 }} />
      </View>
    );
  }

  // Auth screen - block ALL access until user registers or logs in
  // Never bypass this gate: if AuthScreen fails to load, keep the user blocked
  if (showAuth) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        {AuthScreen ? (
          <AuthScreen
            onCreateAccount={handleAuthCreateAccount}
            onLogin={handleAuthLogin}
          />
        ) : (
          <View style={[styles.container, styles.centered]}>
            <Text style={styles.loadingText}>Flow</Text>
            <ActivityIndicator size="large" color={BRAND.blue} style={{ marginTop: 16 }} />
          </View>
        )}
      </View>
    );
  }

  // Onboarding - skip on web if not available
  if (showOnboarding && OnboardingScreen && Platform.OS !== 'web') {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      </View>
    );
  }

  // Focus screen
  if (appScreen === 'focus' && selectedMode && FocusScreen) {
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
  if (appScreen === 'complete' && modeForComplete && CompleteScreen) {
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

  // Main tab navigation
  const Home = HomeScreen || (() => <FallbackScreen name="Home" />);
  const Impact = ImpactScreen || (() => <FallbackScreen name="Impact" />);
  const Social = SocialScreen || (() => <FallbackScreen name="Social" />);

  return (
    <NavigationContainer theme={{
        ...(isDark ? DarkTheme : DefaultTheme),
        colors: {
          ...(isDark ? DarkTheme : DefaultTheme).colors,
          primary: BRAND.blue,
          background: themeColors.bg,
          card: themeColors.card,
          text: themeColors.textPrimary,
          border: themeColors.divider,
          notification: BRAND.blue,
        },
      }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            position: 'absolute',
            backgroundColor: isDark
              ? 'rgba(28, 28, 30, 0.95)'
              : Platform.select({ ios: 'rgba(255, 255, 255, 0.95)', default: themeColors.card }),
            borderTopWidth: 0,
            elevation: 0,
            height: Platform.select({ ios: 88, default: 70 }),
            paddingBottom: Platform.select({ ios: 28, default: 8 }),
            paddingTop: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: isDark ? 0.3 : 0.06,
            shadowRadius: 8,
          },
          tabBarActiveTintColor: BRAND.blue,
          tabBarInactiveTintColor: themeColors.textTertiary,
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '500',
            marginTop: 4,
          },
        }}
      >
        <Tab.Screen
          name="Home"
          options={{
            tabBarIcon: ({ focused, color }) => (
              <TabBarIcon name="Home" focused={focused} color={color} size={26} />
            ),
          }}
        >
          {() => <Home onStartSession={handleStartSession} />}
        </Tab.Screen>

        <Tab.Screen
          name="Impact"
          component={Impact}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <TabBarIcon name="Impact" focused={focused} color={color} size={26} />
            ),
          }}
        />

        <Tab.Screen
          name="Social"
          component={Social}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <TabBarIcon name="Social" focused={focused} color={color} size={26} />
            ),
          }}
        />

        <Tab.Screen
          name="Stats"
          component={StatsStackScreen}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <TabBarIcon name="Stats" focused={focused} color={color} size={26} />
            ),
          }}
        />

        <Tab.Screen
          name="Settings"
          options={{
            tabBarIcon: ({ focused, color }) => (
              <TabBarIcon name="Settings" focused={focused} color={color} size={26} />
            ),
          }}
        >
          {() => <SettingsStackScreen onSignOut={handleSignOut} />}
        </Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Montserrat_300Light,
    Montserrat_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    console.log('Flow App mounted successfully!');

    // Setup batched storage queue with background flush
    const cleanup = setupStorageQueueListeners();
    console.log('✅ Batched storage queue initialized');

    // Performance monitoring in development
    if (__DEV__) {
      const perfTimer = setTimeout(() => {
        console.log('\n📊 === PERFORMANCE REPORT ===\n');

        // Import dynamically to avoid issues
        import('./src/utils/performance').then(({ logPerformanceReport }) => {
          logPerformanceReport();
        }).catch(() => {
          console.log('Performance monitoring will be available once implemented');
        });

        // Log storage efficiency
        import('./src/hooks/useBatchedStore').then(({ storageQueue }) => {
          console.log('\n💾 === STORAGE EFFICIENCY ===');
          const stats = storageQueue.getStats();
          console.log(`Efficiency: ${stats.efficiency}`);
          console.log(`Writes Saved: ${stats.savedWrites}/${stats.totalWrites}`);
          console.log(`Batched Operations: ${stats.batchedWrites}`);
          console.log(`Queue Size: ${stats.queueSize}`);
        });
      }, 10000); // Report after 10 seconds

      return () => {
        clearTimeout(perfTimer);
        cleanup();
      };
    }

    return cleanup;
  }, []);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 48,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  fallbackTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  fallbackText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    height: 30,
  },
  tabIndicator: {
    position: 'absolute',
    bottom: -8,
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
});
