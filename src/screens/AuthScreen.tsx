/**
 * AuthScreen - Premium Multi-Step Registration & Login
 *
 * Light theme with animated waves, rose/pink brand colors matching the Flow logo.
 * Registration: 4-step wizard (Account → Security → Profile → Terms)
 * Login: Single form with inline validation
 * Security: password hashed with SHA-256 + random salt via expo-crypto
 */

import React, { useState, useRef, useEffect, useReducer, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import * as Crypto from 'expo-crypto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SPACING, RADIUS, FONT_SIZES } from '../constants/theme';
import { Logo } from '../components/Logo';
import {
  ValidatedInput,
  PasswordStrengthMeter,
  StepProgressBar,
  StepTransition,
  AvatarColorPicker,
  TermsCheckbox,
} from '../components/auth';
import type { ValidationState } from '../components/auth';
import {
  validateEmail,
  validateUsername,
  validateDisplayName,
  getPasswordStrength,
  validatePasswordMatch,
} from '../utils/validation';
import { UserManagementService } from '../services/userManagementService';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

// Brand colors — Emerald Teal + Sunset Orange palette
const C = {
  rose: '#0D7C66',
  roseLight: '#14A38B',
  roseDark: '#095C4B',
  roseMuted: '#C5E8E0',
  roseSubtle: '#E8F5F1',
  violet: '#E8863A',
  violetLight: '#F0A868',
  bg: '#F7F8FA',
  card: '#FFFFFF',
  text: '#1A1D26',
  textSec: '#5A6170',
  textTer: '#8E95A2',
  inputBg: '#F0F2F5',
  inputBorder: '#DDE1E8',
  error: '#E04545',
};

interface AuthScreenProps {
  onCreateAccount: (name: string, email: string) => void;
  onLogin: (name: string) => void;
}

type AuthMode = 'splash' | 'register' | 'login' | 'resetPassword';

async function hashPassword(password: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password + salt
  );
}

async function generateSalt(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(16);
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

// ─── Registration State ──────────────────────────────────────────────────────
type RegistrationStep = 0 | 1 | 2 | 3;
const STEP_LABELS = ['Account', 'Security', 'Profile', 'Terms'];

interface RegistrationState {
  displayName: string;
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  showPassword: boolean;
  showConfirmPassword: boolean;
  avatarColor: string;
  termsAccepted: boolean;
  privacyAccepted: boolean;
  currentStep: RegistrationStep;
  stepDirection: 'forward' | 'backward';
  isSubmitting: boolean;
  submissionError: string | null;
}

type RegistrationAction =
  | { type: 'SET_FIELD'; field: string; value: any }
  | { type: 'NEXT_STEP' }
  | { type: 'PREV_STEP' }
  | { type: 'SET_SUBMITTING'; value: boolean }
  | { type: 'SET_ERROR'; error: string | null }
  | { type: 'RESET' };

const initialRegState: RegistrationState = {
  displayName: '',
  email: '',
  username: '',
  password: '',
  confirmPassword: '',
  showPassword: false,
  showConfirmPassword: false,
  avatarColor: '#0D7C66',
  termsAccepted: false,
  privacyAccepted: false,
  currentStep: 0,
  stepDirection: 'forward',
  isSubmitting: false,
  submissionError: null,
};

function regReducer(state: RegistrationState, action: RegistrationAction): RegistrationState {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value };
    case 'NEXT_STEP':
      return state.currentStep < 3
        ? { ...state, currentStep: (state.currentStep + 1) as RegistrationStep, stepDirection: 'forward' }
        : state;
    case 'PREV_STEP':
      return state.currentStep > 0
        ? { ...state, currentStep: (state.currentStep - 1) as RegistrationStep, stepDirection: 'backward' }
        : state;
    case 'SET_SUBMITTING':
      return { ...state, isSubmitting: action.value };
    case 'SET_ERROR':
      return { ...state, submissionError: action.error };
    case 'RESET':
      return initialRegState;
    default:
      return state;
  }
}

// ─── Animated Wave Background ──────────────────────────────────────────────
function AnimatedWaves() {
  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;
  const wave3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animate = (anim: Animated.Value, dur: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, { toValue: 1, duration: dur, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: dur, useNativeDriver: true }),
        ])
      );
    animate(wave1, 6000).start();
    animate(wave2, 8000).start();
    animate(wave3, 10000).start();
  }, []);

  const tx1 = wave1.interpolate({ inputRange: [0, 1], outputRange: [0, -60] });
  const tx2 = wave2.interpolate({ inputRange: [0, 1], outputRange: [0, 50] });
  const tx3 = wave3.interpolate({ inputRange: [0, 1], outputRange: [0, -40] });

  const waveW = SCREEN_W + 120;
  const waveH = 220;

  return (
    <View style={s.wavesWrap} pointerEvents="none">
      <Animated.View style={[s.waveLayer, { bottom: -20, transform: [{ translateX: tx1 }] }]}>
        <Svg width={waveW} height={waveH} viewBox={`0 0 ${waveW} ${waveH}`}>
          <Defs>
            <SvgGradient id="w1" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor={C.roseMuted} stopOpacity="0.4" />
              <Stop offset="50%" stopColor={C.roseLight} stopOpacity="0.25" />
              <Stop offset="100%" stopColor="#C4B5FD" stopOpacity="0.3" />
            </SvgGradient>
          </Defs>
          <Path
            d={`M0 100 Q${waveW * 0.15} 40 ${waveW * 0.3} 90 T${waveW * 0.6} 70 T${waveW * 0.85} 95 T${waveW} 80 L${waveW} ${waveH} L0 ${waveH} Z`}
            fill="url(#w1)"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={[s.waveLayer, { bottom: -10, transform: [{ translateX: tx2 }] }]}>
        <Svg width={waveW} height={waveH} viewBox={`0 0 ${waveW} ${waveH}`}>
          <Defs>
            <SvgGradient id="w2" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor={C.roseLight} stopOpacity="0.35" />
              <Stop offset="50%" stopColor={C.rose} stopOpacity="0.2" />
              <Stop offset="100%" stopColor={C.violetLight} stopOpacity="0.25" />
            </SvgGradient>
          </Defs>
          <Path
            d={`M0 110 Q${waveW * 0.2} 60 ${waveW * 0.35} 100 T${waveW * 0.55} 80 T${waveW * 0.8} 105 T${waveW} 90 L${waveW} ${waveH} L0 ${waveH} Z`}
            fill="url(#w2)"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={[s.waveLayer, { bottom: 0, transform: [{ translateX: tx3 }] }]}>
        <Svg width={waveW} height={waveH} viewBox={`0 0 ${waveW} ${waveH}`}>
          <Defs>
            <SvgGradient id="w3" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor={C.rose} stopOpacity="0.18" />
              <Stop offset="60%" stopColor={C.roseDark} stopOpacity="0.12" />
              <Stop offset="100%" stopColor={C.violet} stopOpacity="0.15" />
            </SvgGradient>
          </Defs>
          <Path
            d={`M0 120 Q${waveW * 0.18} 70 ${waveW * 0.33} 110 T${waveW * 0.5} 90 T${waveW * 0.75} 115 T${waveW} 100 L${waveW} ${waveH} L0 ${waveH} Z`}
            fill="url(#w3)"
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

// ─── Floating Orbs (background depth effect) ───────────────────────────────
function FloatingOrbs() {
  const orbs = useRef(
    Array.from({ length: 5 }, (_, i) => ({
      x: new Animated.Value(0),
      y: new Animated.Value(0),
      left: Math.random() * SCREEN_W,
      top: SCREEN_H * 0.15 + Math.random() * SCREEN_H * 0.5,
      size: 80 + Math.random() * 140,
      color: i % 2 === 0 ? C.rose : C.violet,
      opacity: 0.06 + Math.random() * 0.06,
      dur: 5000 + Math.random() * 6000,
    }))
  ).current;

  useEffect(() => {
    orbs.forEach((o) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(o.y, { toValue: 1, duration: o.dur, useNativeDriver: true }),
          Animated.timing(o.y, { toValue: 0, duration: o.dur, useNativeDriver: true }),
        ])
      ).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(o.x, { toValue: 1, duration: o.dur * 1.3, useNativeDriver: true }),
          Animated.timing(o.x, { toValue: 0, duration: o.dur * 1.3, useNativeDriver: true }),
        ])
      ).start();
    });
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {orbs.map((o, i) => {
        const ty = o.y.interpolate({ inputRange: [0, 1], outputRange: [0, -30] });
        const tx = o.x.interpolate({ inputRange: [0, 1], outputRange: [0, 20] });
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: o.left,
              top: o.top,
              width: o.size,
              height: o.size,
              borderRadius: o.size / 2,
              backgroundColor: o.color,
              opacity: o.opacity,
              transform: [{ translateY: ty }, { translateX: tx }],
            }}
          />
        );
      })}
    </View>
  );
}

// ─── Fade-in stagger helper ────────────────────────────────────────────────
function FadeSlideIn({ delay = 0, children }: { delay?: number; children: React.ReactNode }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const ty = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    const timeout = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(ty, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]).start();
    }, delay);
    return () => clearTimeout(timeout);
  }, [delay]);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY: ty }] }}>
      {children}
    </Animated.View>
  );
}

// ─── Validation state helpers ───────────────────────────────────────────────
function getFieldValidation(value: string, validator: (v: string) => { valid: boolean; message: string }, touched: boolean): { state: ValidationState; message: string } {
  if (!touched || !value) return { state: 'idle', message: '' };
  const result = validator(value);
  return { state: result.valid ? 'valid' : 'invalid', message: result.message };
}

// ═══════════════════════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════════════════════
export function AuthScreen({ onCreateAccount, onLogin }: AuthScreenProps) {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<AuthMode>('splash');
  const scrollRef = useRef<ScrollView>(null);

  // ── Registration state ─────────────────────────────────────────────────
  const [reg, dispatch] = useReducer(regReducer, initialRegState);
  const [regTouched, setRegTouched] = useState<Record<string, boolean>>({});

  const markTouched = useCallback((field: string) => {
    setRegTouched(prev => ({ ...prev, [field]: true }));
  }, []);

  // Refs for input focus chaining
  const emailRef = useRef<TextInput>(null);
  const usernameRef = useRef<TextInput>(null);
  const regPassRef = useRef<TextInput>(null);
  const regConfirmRef = useRef<TextInput>(null);

  // ── Login state ────────────────────────────────────────────────────────
  const [loginName, setLoginName] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginShowPass, setLoginShowPass] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginErrors, setLoginErrors] = useState<{ name?: string; password?: string; banner?: string }>({});
  const loginPassRef = useRef<TextInput>(null);

  // Async username uniqueness check
  const [usernameAsyncError, setUsernameAsyncError] = useState<string | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);

  // ── Reset password state ──────────────────────────────────────────────
  const [resetUsername, setResetUsername] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');
  const [resetShowPass, setResetShowPass] = useState(false);
  const [resetStep, setResetStep] = useState<'verify' | 'newpass' | 'done'>('verify');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const resetEmailRef = useRef<TextInput>(null);
  const resetNewPassRef = useRef<TextInput>(null);
  const resetConfirmRef = useRef<TextInput>(null);

  const goTo = useCallback((m: AuthMode) => {
    setMode(m);
    dispatch({ type: 'RESET' });
    setRegTouched({});
    setLoginName('');
    setLoginPassword('');
    setLoginErrors({});
    // Reset password state
    setResetUsername('');
    setResetEmail('');
    setResetNewPass('');
    setResetConfirmPass('');
    setResetShowPass(false);
    setResetStep('verify');
    setResetError(null);
  }, []);

  // ── Registration: step validation ──────────────────────────────────────
  const nameVal = getFieldValidation(reg.displayName, validateDisplayName, !!regTouched.displayName);
  const emailVal = getFieldValidation(reg.email, validateEmail, !!regTouched.email);
  const usernameVal = getFieldValidation(reg.username, validateUsername, !!regTouched.username);
  const effectiveUsernameVal: { state: ValidationState; message: string } = usernameAsyncError
    ? { state: 'invalid', message: usernameAsyncError }
    : usernameVal;
  const passwordStrength = getPasswordStrength(reg.password);
  const passMatchVal = reg.confirmPassword
    ? validatePasswordMatch(reg.password, reg.confirmPassword)
    : { valid: false, message: '' };

  const canProceedStep0 =
    validateDisplayName(reg.displayName).valid &&
    validateEmail(reg.email).valid &&
    validateUsername(reg.username).valid &&
    !usernameAsyncError &&
    !checkingUsername;

  const canProceedStep1 =
    passwordStrength.checks.minLength &&
    passMatchVal.valid;

  const canProceedStep3 = reg.termsAccepted && reg.privacyAccepted;

  const canProceedCurrentStep = () => {
    switch (reg.currentStep) {
      case 0: return canProceedStep0;
      case 1: return canProceedStep1;
      case 2: return true; // Profile is optional
      case 3: return canProceedStep3;
      default: return false;
    }
  };

  const handleNextStep = async () => {
    // Mark all fields touched for current step to show validation
    if (reg.currentStep === 0) {
      setRegTouched(prev => ({ ...prev, displayName: true, email: true, username: true }));
      if (!canProceedStep0) return;
      // Async username uniqueness check before proceeding
      setCheckingUsername(true);
      try {
        const existing = await UserManagementService.getUserByUsername(reg.username.trim());
        if (existing) {
          setUsernameAsyncError('Username already taken');
          return;
        }
        setUsernameAsyncError(null);
      } catch {
        // Proceed on error — will be caught at registration
      } finally {
        setCheckingUsername(false);
      }
    }
    if (reg.currentStep === 1) {
      setRegTouched(prev => ({ ...prev, password: true, confirmPassword: true }));
      if (!canProceedStep1) return;
    }
    dispatch({ type: 'NEXT_STEP' });
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const handlePrevStep = () => {
    dispatch({ type: 'PREV_STEP' });
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  // ── Register handler ────────────────────────────────────────────────────
  const handleRegister = async () => {
    if (!canProceedStep3) return;
    dispatch({ type: 'SET_SUBMITTING', value: true });
    dispatch({ type: 'SET_ERROR', error: null });
    try {
      const salt = await generateSalt();
      const passwordHash = await hashPassword(reg.password, salt);

      const userData = {
        username: reg.username.trim(),
        email: reg.email.trim().toLowerCase(),
        displayName: reg.displayName.trim(),
        passwordHash,
        salt,
        avatarColor: reg.avatarColor,
        termsAcceptedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };

      // Register via UserManagementService (auto-assigns role: first user = admin)
      const newUser = await UserManagementService.registerUser(userData);

      // Write per-field convenience keys for backward compatibility
      await AsyncStorage.setItem('flow_userName', newUser.displayName);
      await AsyncStorage.setItem('userName', newUser.displayName);
      await AsyncStorage.setItem('flow_userEmail', newUser.email);
      await AsyncStorage.setItem('flow_userDisplayName', newUser.displayName);
      await AsyncStorage.setItem('flow_userAvatarColor', newUser.avatarColor);

      onCreateAccount(newUser.displayName, newUser.email);
    } catch (e: any) {
      const msg = e?.message === 'Username already taken'
        ? 'Username already taken. Please choose a different one.'
        : 'Could not create account. Please try again.';
      dispatch({ type: 'SET_ERROR', error: msg });
    } finally {
      dispatch({ type: 'SET_SUBMITTING', value: false });
    }
  };

  // ── Login handler ───────────────────────────────────────────────────────
  const handleLogin = async () => {
    const name = loginName.trim();
    const pass = loginPassword.trim();
    const errors: typeof loginErrors = {};

    if (!name) errors.name = 'Username is required';
    if (!pass) errors.password = 'Password is required';
    if (Object.keys(errors).length > 0) {
      setLoginErrors(errors);
      return;
    }

    setLoginLoading(true);
    setLoginErrors({});
    try {
      // Find the user to get their salt for hashing
      const user = await UserManagementService.getUserByUsername(name);
      if (!user) {
        // Check if any users exist at all
        const count = await UserManagementService.getUserCount();
        if (count === 0) {
          setLoginErrors({ banner: 'No account found on this device.' });
        } else {
          setLoginErrors({ name: 'No account found with this username' });
        }
        return;
      }

      const inputHash = await hashPassword(pass, user.salt);
      const loggedInUser = await UserManagementService.login(name, inputHash);

      // Update per-field convenience keys
      await AsyncStorage.setItem('flow_userName', loggedInUser.displayName);
      await AsyncStorage.setItem('flow_userDisplayName', loggedInUser.displayName);
      await AsyncStorage.setItem('flow_userEmail', loggedInUser.email);
      await AsyncStorage.setItem('flow_userAvatarColor', loggedInUser.avatarColor);

      onLogin(loggedInUser.displayName);
    } catch (e: any) {
      if (e?.message === 'NO_ACCOUNT') {
        setLoginErrors({ name: 'No account found with this username' });
      } else if (e?.message === 'WRONG_PASSWORD') {
        setLoginErrors({ password: 'Incorrect password' });
      } else if (e?.message === 'ACCOUNT_DEACTIVATED') {
        setLoginErrors({ banner: 'Your account has been deactivated. Contact an admin.' });
      } else {
        setLoginErrors({ banner: 'Could not log in. Please try again.' });
      }
    } finally {
      setLoginLoading(false);
    }
  };

  // ── Reset password: verify identity ────────────────────────────────────
  const handleResetVerify = async () => {
    const uname = resetUsername.trim();
    const email = resetEmail.trim();
    if (!uname || !email) {
      setResetError('Please enter both username and email.');
      return;
    }
    setResetLoading(true);
    setResetError(null);
    try {
      const user = await UserManagementService.getUserByUsername(uname);
      if (!user) {
        setResetError('No account found with this username.');
        return;
      }
      if (user.email.toLowerCase() !== email.toLowerCase()) {
        setResetError('Email does not match our records for this username.');
        return;
      }
      if (!user.isActive) {
        setResetError('This account has been deactivated. Contact an admin.');
        return;
      }
      setResetStep('newpass');
    } catch {
      setResetError('Something went wrong. Please try again.');
    } finally {
      setResetLoading(false);
    }
  };

  // ── Reset password: set new password ───────────────────────────────────
  const handleResetSubmit = async () => {
    const pass = resetNewPass;
    const confirm = resetConfirmPass;
    if (!pass || pass.length < 6) {
      setResetError('Password must be at least 6 characters.');
      return;
    }
    if (pass !== confirm) {
      setResetError('Passwords do not match.');
      return;
    }
    setResetLoading(true);
    setResetError(null);
    try {
      const salt = await generateSalt();
      const hash = await hashPassword(pass, salt);
      await UserManagementService.resetPasswordByEmail(
        resetUsername.trim(),
        resetEmail.trim(),
        hash,
        salt
      );
      setResetStep('done');
    } catch (e: any) {
      if (e?.message === 'EMAIL_MISMATCH') {
        setResetError('Email verification failed.');
      } else {
        setResetError('Could not reset password. Please try again.');
      }
    } finally {
      setResetLoading(false);
    }
  };

  // ═════════════════════════════════════════════════════════════════════════
  // SPLASH SCREEN
  // ═════════════════════════════════════════════════════════════════════════
  if (mode === 'splash') {
    return (
      <View style={[s.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <FloatingOrbs />
        <AnimatedWaves />

        <View style={s.splashContent}>
          <FadeSlideIn delay={100}>
            <View style={s.splashTop}>
              <Logo size={80} variant="icon" animated />
              <Text style={s.splashTitle}>flow</Text>
              <Text style={s.splashTagline}>FOCUS  ·  FLOW  ·  ACHIEVE</Text>
            </View>
          </FadeSlideIn>

          <FadeSlideIn delay={400}>
            <View style={s.splashMid}>
              <Text style={s.splashHero}>
                Master your{'\n'}minutes.
              </Text>
              <Text style={s.splashDesc}>
                Build deep focus habits, track daily streaks, and reach your peak productivity — one session at a time.
              </Text>
            </View>
          </FadeSlideIn>

          <FadeSlideIn delay={700}>
            <View style={s.splashActions}>
              <TouchableOpacity style={s.primaryBtn} onPress={() => goTo('register')} activeOpacity={0.85}>
                <LinearGradient
                  colors={[C.rose, C.roseDark] as [string, string]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={s.primaryBtnGrad}
                >
                  <Ionicons name="sparkles" size={18} color="#FFF" style={{ marginRight: 8 }} />
                  <Text style={s.primaryBtnText}>Get Started</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity style={s.secondaryBtn} onPress={() => goTo('login')} activeOpacity={0.85}>
                <Text style={s.secondaryBtnText}>I already have an account</Text>
              </TouchableOpacity>

              <View style={s.trustRow}>
                <Ionicons name="shield-checkmark" size={14} color={C.textTer} />
                <Text style={s.trustText}>
                  All data stays on your device — no servers, no tracking.
                </Text>
              </View>
            </View>
          </FadeSlideIn>
        </View>
      </View>
    );
  }

  // ═════════════════════════════════════════════════════════════════════════
  // REGISTRATION — Multi-Step Wizard
  // ═════════════════════════════════════════════════════════════════════════
  if (mode === 'register') {
    return (
      <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {/* Subtle wave decoration */}
        <View style={s.formWaveWrap} pointerEvents="none">
          <Svg width={SCREEN_W} height={120} viewBox={`0 0 ${SCREEN_W} 120`}>
            <Defs>
              <SvgGradient id="fw" x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="0%" stopColor={C.rose} stopOpacity="0.12" />
                <Stop offset="100%" stopColor={C.violet} stopOpacity="0.08" />
              </SvgGradient>
            </Defs>
            <Path
              d={`M0 0 L${SCREEN_W} 0 L${SCREEN_W} 60 Q${SCREEN_W * 0.75} 110 ${SCREEN_W * 0.5} 70 T0 90 Z`}
              fill="url(#fw)"
            />
          </Svg>
        </View>

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[s.formScroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back button */}
          <TouchableOpacity
            style={s.backBtn}
            onPress={reg.currentStep === 0 ? () => goTo('splash') : handlePrevStep}
          >
            <Ionicons name="chevron-back" size={22} color={C.textSec} />
            <Text style={s.backText}>{reg.currentStep === 0 ? 'Back' : 'Previous'}</Text>
          </TouchableOpacity>

          {/* Header with logo */}
          <View style={s.formHeader}>
            <Logo size={48} variant="icon" />
            <Text style={s.formTitle}>Create Account</Text>
          </View>

          {/* Step Progress Bar */}
          <StepProgressBar
            currentStep={reg.currentStep}
            totalSteps={4}
            stepLabels={STEP_LABELS}
          />

          {/* Submission error banner */}
          {reg.submissionError && (
            <View style={s.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={C.error} />
              <Text style={s.errorBannerText}>{reg.submissionError}</Text>
            </View>
          )}

          {/* Step content with transitions */}
          <StepTransition stepKey={reg.currentStep} direction={reg.stepDirection}>
            {reg.currentStep === 0 && (
              <View>
                <Text style={s.stepTitle}>Account Basics</Text>
                <Text style={s.stepSubtitle}>Tell us about yourself to get started.</Text>

                <ValidatedInput
                  label="Display Name"
                  value={reg.displayName}
                  onChangeText={(v) => dispatch({ type: 'SET_FIELD', field: 'displayName', value: v })}
                  placeholder="Your name"
                  icon="person-outline"
                  validationState={nameVal.state}
                  errorMessage={nameVal.message}
                  autoCapitalize="words"
                  returnKeyType="next"
                  onSubmitEditing={() => {
                    markTouched('displayName');
                    emailRef.current?.focus();
                  }}
                />

                <ValidatedInput
                  label="Email"
                  value={reg.email}
                  onChangeText={(v) => dispatch({ type: 'SET_FIELD', field: 'email', value: v })}
                  placeholder="you@example.com"
                  icon="mail-outline"
                  validationState={emailVal.state}
                  errorMessage={emailVal.message}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  returnKeyType="next"
                  inputRef={emailRef}
                  onSubmitEditing={() => {
                    markTouched('email');
                    usernameRef.current?.focus();
                  }}
                />

                <ValidatedInput
                  label="Username"
                  value={reg.username}
                  onChangeText={(v) => {
                    dispatch({ type: 'SET_FIELD', field: 'username', value: v });
                    if (usernameAsyncError) setUsernameAsyncError(null);
                  }}
                  placeholder="Choose a username"
                  icon="at"
                  validationState={effectiveUsernameVal.state}
                  errorMessage={effectiveUsernameVal.message}
                  successMessage={effectiveUsernameVal.state === 'valid' ? 'Looks good!' : undefined}
                  autoCapitalize="none"
                  returnKeyType="next"
                  inputRef={usernameRef}
                  onSubmitEditing={() => {
                    markTouched('username');
                    handleNextStep();
                  }}
                />
              </View>
            )}

            {reg.currentStep === 1 && (
              <View>
                <Text style={s.stepTitle}>Secure Your Account</Text>
                <Text style={s.stepSubtitle}>Choose a strong password to protect your data.</Text>

                <ValidatedInput
                  label="Password"
                  value={reg.password}
                  onChangeText={(v) => {
                    dispatch({ type: 'SET_FIELD', field: 'password', value: v });
                    if (!regTouched.password) markTouched('password');
                  }}
                  placeholder="Create a password"
                  icon="lock-closed-outline"
                  validationState={
                    !regTouched.password ? 'idle'
                    : passwordStrength.checks.minLength ? 'valid' : 'invalid'
                  }
                  errorMessage={regTouched.password && !passwordStrength.checks.minLength ? 'Must be at least 6 characters' : undefined}
                  secureTextEntry={!reg.showPassword}
                  showSecureToggle
                  onToggleSecure={() => dispatch({ type: 'SET_FIELD', field: 'showPassword', value: !reg.showPassword })}
                  autoCapitalize="none"
                  returnKeyType="next"
                  inputRef={regPassRef}
                  onSubmitEditing={() => regConfirmRef.current?.focus()}
                />

                <PasswordStrengthMeter password={reg.password} style={{ marginTop: -4 }} />

                <ValidatedInput
                  label="Confirm Password"
                  value={reg.confirmPassword}
                  onChangeText={(v) => {
                    dispatch({ type: 'SET_FIELD', field: 'confirmPassword', value: v });
                    if (!regTouched.confirmPassword) markTouched('confirmPassword');
                  }}
                  placeholder="Re-enter your password"
                  icon="lock-closed-outline"
                  validationState={
                    !reg.confirmPassword ? 'idle'
                    : passMatchVal.valid ? 'valid' : 'invalid'
                  }
                  errorMessage={passMatchVal.message || undefined}
                  successMessage={passMatchVal.valid ? 'Passwords match' : undefined}
                  secureTextEntry={!reg.showConfirmPassword}
                  showSecureToggle
                  onToggleSecure={() => dispatch({ type: 'SET_FIELD', field: 'showConfirmPassword', value: !reg.showConfirmPassword })}
                  autoCapitalize="none"
                  returnKeyType="done"
                  inputRef={regConfirmRef}
                  onSubmitEditing={handleNextStep}
                />

                <View style={s.secNote}>
                  <Ionicons name="shield-checkmark-outline" size={14} color={C.textTer} />
                  <Text style={s.secNoteText}>
                    Password is hashed with SHA-256. Never stored in plain text.
                  </Text>
                </View>
              </View>
            )}

            {reg.currentStep === 2 && (
              <View>
                <Text style={s.stepTitle}>Personalize</Text>
                <Text style={s.stepSubtitle}>Choose a profile color that represents you.</Text>

                <AvatarColorPicker
                  selectedColor={reg.avatarColor}
                  onSelectColor={(c) => dispatch({ type: 'SET_FIELD', field: 'avatarColor', value: c })}
                  initial={reg.displayName}
                />
              </View>
            )}

            {reg.currentStep === 3 && (
              <View>
                <Text style={s.stepTitle}>Almost There!</Text>
                <Text style={s.stepSubtitle}>Review and accept our policies to create your account.</Text>

                <View style={s.privacySummary}>
                  <Ionicons name="shield-checkmark" size={24} color={C.rose} />
                  <Text style={s.privacySummaryText}>
                    Flow stores all your data locally on your device. We don't collect personal information, track your activity, or share anything with third parties.
                  </Text>
                </View>

                <View style={s.termsSection}>
                  <TermsCheckbox
                    checked={reg.termsAccepted}
                    onToggle={() => dispatch({ type: 'SET_FIELD', field: 'termsAccepted', value: !reg.termsAccepted })}
                    label="I agree to the"
                    linkText="Terms of Service"
                    linkUrl="https://flowapp.dev/terms"
                  />
                  <TermsCheckbox
                    checked={reg.privacyAccepted}
                    onToggle={() => dispatch({ type: 'SET_FIELD', field: 'privacyAccepted', value: !reg.privacyAccepted })}
                    label="I agree to the"
                    linkText="Privacy Policy"
                    linkUrl="https://flowapp.dev/privacy"
                  />
                </View>
              </View>
            )}
          </StepTransition>

          {/* Navigation buttons */}
          <View style={s.navButtons}>
            {reg.currentStep < 3 ? (
              <>
                <TouchableOpacity
                  style={[s.nextBtn, !canProceedCurrentStep() && s.nextBtnDisabled]}
                  onPress={handleNextStep}
                  activeOpacity={0.85}
                  disabled={!canProceedCurrentStep()}
                >
                  <LinearGradient
                    colors={canProceedCurrentStep() ? [C.rose, C.roseDark] as [string, string] : ['#CBD5E1', '#94A3B8'] as [string, string]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={s.nextBtnGrad}
                  >
                    <Text style={s.nextBtnText}>
                      {reg.currentStep === 2 ? 'Next' : 'Continue'}
                    </Text>
                    <Ionicons name="arrow-forward" size={18} color="#FFF" style={{ marginLeft: 8 }} />
                  </LinearGradient>
                </TouchableOpacity>

                {reg.currentStep === 2 && (
                  <TouchableOpacity
                    style={s.skipBtn}
                    onPress={() => { dispatch({ type: 'NEXT_STEP' }); scrollRef.current?.scrollTo({ y: 0, animated: true }); }}
                  >
                    <Text style={s.skipBtnText}>Skip for now</Text>
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <TouchableOpacity
                style={[s.nextBtn, !canProceedStep3 && s.nextBtnDisabled]}
                onPress={handleRegister}
                activeOpacity={0.85}
                disabled={!canProceedStep3 || reg.isSubmitting}
              >
                <LinearGradient
                  colors={canProceedStep3 ? [C.rose, C.roseDark] as [string, string] : ['#CBD5E1', '#94A3B8'] as [string, string]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={s.nextBtnGrad}
                >
                  {reg.isSubmitting ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <>
                      <Ionicons name="checkmark-circle" size={18} color="#FFF" style={{ marginRight: 8 }} />
                      <Text style={s.nextBtnText}>Create Account</Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>

          {/* Switch to login */}
          <TouchableOpacity style={s.switchLink} onPress={() => goTo('login')}>
            <Text style={s.switchText}>
              Already have an account? <Text style={s.switchBold}>Log In</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // ═════════════════════════════════════════════════════════════════════════
  // RESET PASSWORD SCREEN
  // ═════════════════════════════════════════════════════════════════════════
  if (mode === 'resetPassword') {
    const resetPassStrength = getPasswordStrength(resetNewPass);
    const resetMatchVal = resetConfirmPass
      ? validatePasswordMatch(resetNewPass, resetConfirmPass)
      : { valid: false, message: '' };

    return (
      <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={s.formWaveWrap} pointerEvents="none">
          <Svg width={SCREEN_W} height={120} viewBox={`0 0 ${SCREEN_W} 120`}>
            <Defs>
              <SvgGradient id="fw3" x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="0%" stopColor={C.rose} stopOpacity="0.12" />
                <Stop offset="100%" stopColor={C.violet} stopOpacity="0.08" />
              </SvgGradient>
            </Defs>
            <Path
              d={`M0 0 L${SCREEN_W} 0 L${SCREEN_W} 60 Q${SCREEN_W * 0.75} 110 ${SCREEN_W * 0.5} 70 T0 90 Z`}
              fill="url(#fw3)"
            />
          </Svg>
        </View>

        <ScrollView
          contentContainerStyle={[s.formScroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity style={s.backBtn} onPress={() => goTo('login')}>
            <Ionicons name="chevron-back" size={22} color={C.textSec} />
            <Text style={s.backText}>Back to Login</Text>
          </TouchableOpacity>

          <View style={s.formHeader}>
            <Logo size={48} variant="icon" />
            <Text style={s.formTitle}>Reset Password</Text>
            <Text style={s.formSubtitle}>
              {resetStep === 'verify'
                ? 'Verify your identity by entering your username and the email you registered with.'
                : resetStep === 'newpass'
                ? 'Identity verified. Choose a new password.'
                : 'Your password has been reset successfully.'}
            </Text>
          </View>

          {resetError && (
            <View style={s.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={C.error} />
              <Text style={s.errorBannerText}>{resetError}</Text>
            </View>
          )}

          {resetStep === 'verify' && (
            <View>
              <ValidatedInput
                label="Username"
                value={resetUsername}
                onChangeText={(v) => { setResetUsername(v); setResetError(null); }}
                placeholder="Enter your username"
                icon="person-outline"
                validationState="idle"
                autoCapitalize="none"
                returnKeyType="next"
                onSubmitEditing={() => resetEmailRef.current?.focus()}
              />
              <ValidatedInput
                label="Email"
                value={resetEmail}
                onChangeText={(v) => { setResetEmail(v); setResetError(null); }}
                placeholder="Enter your registered email"
                icon="mail-outline"
                validationState="idle"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                returnKeyType="done"
                inputRef={resetEmailRef}
                onSubmitEditing={handleResetVerify}
              />

              <TouchableOpacity
                style={[s.nextBtn, { marginTop: SPACING.lg }, (!resetUsername.trim() || !resetEmail.trim()) && s.nextBtnDisabled]}
                onPress={handleResetVerify}
                activeOpacity={0.85}
                disabled={resetLoading || !resetUsername.trim() || !resetEmail.trim()}
              >
                <LinearGradient
                  colors={resetUsername.trim() && resetEmail.trim() ? [C.rose, C.roseDark] as [string, string] : ['#CBD5E1', '#94A3B8'] as [string, string]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={s.nextBtnGrad}
                >
                  {resetLoading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <>
                      <Ionicons name="shield-checkmark" size={18} color="#FFF" style={{ marginRight: 8 }} />
                      <Text style={s.nextBtnText}>Verify Identity</Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

          {resetStep === 'newpass' && (
            <View>
              <View style={s.privacySummary}>
                <Ionicons name="checkmark-circle" size={24} color={C.rose} />
                <Text style={s.privacySummaryText}>
                  Identity verified for @{resetUsername.trim()}. Enter your new password below.
                </Text>
              </View>

              <ValidatedInput
                label="New Password"
                value={resetNewPass}
                onChangeText={setResetNewPass}
                placeholder="Enter new password"
                icon="lock-closed-outline"
                validationState={
                  !resetNewPass ? 'idle'
                  : resetPassStrength.checks.minLength ? 'valid' : 'invalid'
                }
                errorMessage={resetNewPass && !resetPassStrength.checks.minLength ? 'Must be at least 6 characters' : undefined}
                secureTextEntry={!resetShowPass}
                showSecureToggle
                onToggleSecure={() => setResetShowPass(v => !v)}
                autoCapitalize="none"
                returnKeyType="next"
                inputRef={resetNewPassRef}
                onSubmitEditing={() => resetConfirmRef.current?.focus()}
              />

              <PasswordStrengthMeter password={resetNewPass} style={{ marginTop: -4 }} />

              <ValidatedInput
                label="Confirm New Password"
                value={resetConfirmPass}
                onChangeText={setResetConfirmPass}
                placeholder="Re-enter new password"
                icon="lock-closed-outline"
                validationState={
                  !resetConfirmPass ? 'idle'
                  : resetMatchVal.valid ? 'valid' : 'invalid'
                }
                errorMessage={resetMatchVal.message || undefined}
                successMessage={resetMatchVal.valid ? 'Passwords match' : undefined}
                secureTextEntry={!resetShowPass}
                autoCapitalize="none"
                returnKeyType="done"
                inputRef={resetConfirmRef}
                onSubmitEditing={handleResetSubmit}
              />

              <TouchableOpacity
                style={[s.nextBtn, { marginTop: SPACING.lg }, (!resetPassStrength.checks.minLength || !resetMatchVal.valid) && s.nextBtnDisabled]}
                onPress={handleResetSubmit}
                activeOpacity={0.85}
                disabled={resetLoading || !resetPassStrength.checks.minLength || !resetMatchVal.valid}
              >
                <LinearGradient
                  colors={resetPassStrength.checks.minLength && resetMatchVal.valid ? [C.rose, C.roseDark] as [string, string] : ['#CBD5E1', '#94A3B8'] as [string, string]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={s.nextBtnGrad}
                >
                  {resetLoading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <>
                      <Ionicons name="key" size={18} color="#FFF" style={{ marginRight: 8 }} />
                      <Text style={s.nextBtnText}>Reset Password</Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

          {resetStep === 'done' && (
            <View style={{ alignItems: 'center', paddingTop: SPACING.xl }}>
              <Ionicons name="checkmark-circle" size={64} color={C.rose} />
              <Text style={[s.stepTitle, { textAlign: 'center', marginTop: SPACING.md }]}>
                Password Reset!
              </Text>
              <Text style={[s.stepSubtitle, { textAlign: 'center' }]}>
                You can now log in with your new password.
              </Text>
              <TouchableOpacity
                style={[s.nextBtn, { marginTop: SPACING.lg, width: '100%' }]}
                onPress={() => goTo('login')}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={[C.rose, C.roseDark] as [string, string]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={s.nextBtnGrad}
                >
                  <Text style={s.nextBtnText}>Go to Login</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // ═════════════════════════════════════════════════════════════════════════
  // LOGIN SCREEN — Single form with inline validation
  // ═════════════════════════════════════════════════════════════════════════
  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      {/* Subtle wave decoration */}
      <View style={s.formWaveWrap} pointerEvents="none">
        <Svg width={SCREEN_W} height={120} viewBox={`0 0 ${SCREEN_W} 120`}>
          <Defs>
            <SvgGradient id="fw2" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor={C.rose} stopOpacity="0.12" />
              <Stop offset="100%" stopColor={C.violet} stopOpacity="0.08" />
            </SvgGradient>
          </Defs>
          <Path
            d={`M0 0 L${SCREEN_W} 0 L${SCREEN_W} 60 Q${SCREEN_W * 0.75} 110 ${SCREEN_W * 0.5} 70 T0 90 Z`}
            fill="url(#fw2)"
          />
        </Svg>
      </View>

      <ScrollView
        contentContainerStyle={[s.formScroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Back */}
        <TouchableOpacity style={s.backBtn} onPress={() => goTo('splash')}>
          <Ionicons name="chevron-back" size={22} color={C.textSec} />
          <Text style={s.backText}>Back</Text>
        </TouchableOpacity>

        {/* Header */}
        <View style={s.formHeader}>
          <Logo size={48} variant="icon" />
          <Text style={s.formTitle}>Welcome Back</Text>
          <Text style={s.formSubtitle}>Enter your credentials to continue.</Text>
        </View>

        {/* Error banner */}
        {loginErrors.banner && (
          <View style={s.errorBanner}>
            <Ionicons name="alert-circle" size={18} color={C.error} />
            <Text style={s.errorBannerText}>{loginErrors.banner}</Text>
            <TouchableOpacity onPress={() => goTo('register')}>
              <Text style={s.errorBannerLink}>Register</Text>
            </TouchableOpacity>
          </View>
        )}

        <ValidatedInput
          label="Username"
          value={loginName}
          onChangeText={(v) => { setLoginName(v); setLoginErrors(prev => ({ ...prev, name: undefined })); }}
          placeholder="Enter your username"
          icon="person-outline"
          validationState={loginErrors.name ? 'invalid' : 'idle'}
          errorMessage={loginErrors.name}
          autoCapitalize="none"
          returnKeyType="next"
          onSubmitEditing={() => loginPassRef.current?.focus()}
        />

        <ValidatedInput
          label="Password"
          value={loginPassword}
          onChangeText={(v) => { setLoginPassword(v); setLoginErrors(prev => ({ ...prev, password: undefined })); }}
          placeholder="Enter your password"
          icon="lock-closed-outline"
          validationState={loginErrors.password ? 'invalid' : 'idle'}
          errorMessage={loginErrors.password}
          secureTextEntry={!loginShowPass}
          showSecureToggle
          onToggleSecure={() => setLoginShowPass(v => !v)}
          autoCapitalize="none"
          returnKeyType="done"
          inputRef={loginPassRef}
          onSubmitEditing={handleLogin}
        />

        {/* Submit */}
        <TouchableOpacity
          style={[s.nextBtn, { marginTop: SPACING.lg }, (!loginName.trim() || !loginPassword.trim()) && s.nextBtnDisabled]}
          onPress={handleLogin}
          activeOpacity={0.85}
          disabled={loginLoading || !loginName.trim() || !loginPassword.trim()}
        >
          <LinearGradient
            colors={loginName.trim() && loginPassword.trim() ? [C.rose, C.roseDark] as [string, string] : ['#CBD5E1', '#94A3B8'] as [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={s.nextBtnGrad}
          >
            {loginLoading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={s.nextBtnText}>Log In</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        {/* Forgot password */}
        <TouchableOpacity style={s.switchLink} onPress={() => goTo('resetPassword')}>
          <Text style={[s.switchText, { color: C.rose }]}>Forgot Password?</Text>
        </TouchableOpacity>

        {/* Switch mode */}
        <TouchableOpacity style={s.switchLink} onPress={() => goTo('register')}>
          <Text style={s.switchText}>
            Don't have an account? <Text style={s.switchBold}>Register</Text>
          </Text>
        </TouchableOpacity>

        <View style={s.secNote}>
          <Ionicons name="shield-checkmark-outline" size={14} color={C.textTer} />
          <Text style={s.secNoteText}>
            Password is hashed with SHA-256. Never stored in plain text.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Styles
// ═══════════════════════════════════════════════════════════════════════════
const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.bg,
  },

  // ── Waves ────────────────────────────────────────────────────────────
  wavesWrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 220,
    overflow: 'hidden',
  },
  waveLayer: {
    position: 'absolute',
    left: -60,
    right: -60,
  },

  // ── Splash ───────────────────────────────────────────────────────────
  splashContent: {
    flex: 1,
    paddingHorizontal: SPACING.lg + 4,
    justifyContent: 'space-between',
  },
  splashTop: {
    alignItems: 'center',
    paddingTop: SPACING.xl + 8,
    gap: 6,
  },
  splashTitle: {
    fontSize: 52,
    fontWeight: '800',
    color: C.rose,
    letterSpacing: -2,
    marginTop: SPACING.sm,
  },
  splashTagline: {
    fontSize: 10,
    fontWeight: '700',
    color: C.textTer,
    letterSpacing: 4,
  },
  splashMid: {
    paddingVertical: SPACING.lg,
  },
  splashHero: {
    fontSize: 40,
    fontWeight: '800',
    color: C.text,
    lineHeight: 50,
    marginBottom: SPACING.md,
    letterSpacing: -1,
  },
  splashDesc: {
    fontSize: FONT_SIZES.callout,
    color: C.textSec,
    lineHeight: 26,
  },
  splashActions: {
    gap: 10,
    paddingBottom: SPACING.md,
  },
  primaryBtn: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: C.rose, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 16 },
      android: { elevation: 8 },
      default: { shadowColor: C.rose, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 16 },
    }),
  },
  primaryBtnGrad: {
    flexDirection: 'row',
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  secondaryBtn: {
    backgroundColor: C.card,
    borderRadius: RADIUS.lg,
    paddingVertical: 17,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: C.roseMuted,
  },
  secondaryBtnText: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: C.rose,
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  trustText: {
    fontSize: 12,
    color: C.textTer,
  },

  // ── Form ─────────────────────────────────────────────────────────────
  formWaveWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  formScroll: {
    paddingHorizontal: SPACING.lg,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    marginTop: SPACING.sm,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: FONT_SIZES.callout,
    color: C.textSec,
    marginLeft: 2,
  },
  formHeader: {
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  formTitle: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: C.text,
    marginTop: SPACING.sm,
  },
  formSubtitle: {
    fontSize: FONT_SIZES.footnote,
    color: C.textSec,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: SPACING.md,
  },

  // ── Steps ────────────────────────────────────────────────────────────
  stepTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: C.text,
    marginBottom: 4,
    marginTop: SPACING.sm,
  },
  stepSubtitle: {
    fontSize: FONT_SIZES.footnote,
    color: C.textSec,
    marginBottom: SPACING.lg,
    lineHeight: 20,
  },

  // ── Error banner ─────────────────────────────────────────────────────
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: SPACING.md,
    marginBottom: SPACING.md,
    gap: 8,
  },
  errorBannerText: {
    flex: 1,
    fontSize: FONT_SIZES.footnote,
    color: C.error,
  },
  errorBannerLink: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: C.rose,
    textDecorationLine: 'underline',
  },

  // ── Terms ────────────────────────────────────────────────────────────
  privacySummary: {
    flexDirection: 'row',
    backgroundColor: C.roseSubtle,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    gap: 10,
    alignItems: 'flex-start',
  },
  privacySummaryText: {
    flex: 1,
    fontSize: FONT_SIZES.footnote,
    color: C.textSec,
    lineHeight: 20,
  },
  termsSection: {
    marginBottom: SPACING.md,
  },

  // ── Navigation buttons ───────────────────────────────────────────────
  navButtons: {
    marginTop: SPACING.lg,
  },
  nextBtn: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: C.rose, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12 },
      android: { elevation: 6 },
      default: { shadowColor: C.rose, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12 },
    }),
  },
  nextBtnDisabled: {
    opacity: 0.7,
    shadowOpacity: 0,
    elevation: 0,
  },
  nextBtnGrad: {
    flexDirection: 'row',
    paddingVertical: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtnText: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  skipBtn: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  skipBtnText: {
    fontSize: FONT_SIZES.footnote,
    color: C.textTer,
    fontWeight: '500',
  },

  // ── Shared ───────────────────────────────────────────────────────────
  switchLink: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  switchText: {
    fontSize: FONT_SIZES.footnote,
    color: C.textTer,
  },
  switchBold: {
    color: C.rose,
    fontWeight: '600',
  },
  secNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  secNoteText: {
    fontSize: 11,
    color: C.textTer,
    textAlign: 'center',
    lineHeight: 16,
    flex: 1,
  },
});
