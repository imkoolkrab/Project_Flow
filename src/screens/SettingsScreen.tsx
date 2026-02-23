/**
 * SettingsScreen - Premium iOS Design
 *
 * Apple Settings app-style with:
 * - iOS grouped table view style
 * - SF Symbols icons
 * - Proper iOS toggle styling
 */

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Modal,
  Linking,
  TextInput,
  Share,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  SPACING,
  RADIUS,
  LAYOUT,
  SHADOWS,
  FONT_SIZES,
  ICON_SIZE,
  BRAND,
  getAppThemeById,
  ThemeColors,
} from '../constants/theme';
import { useStore, clearAllData } from '../hooks/useStore';
import { Card, ClockPicker } from '../components';
import { ThemePicker } from '../components/ThemePicker';
import { getClockById } from '../constants/clockStyles';
import {
  notificationService,
  formatNotificationTime,
} from '../services/notifications';
import { useThemeColors } from '../contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { ROLE_CONFIG } from '../types/user';
import { siriIntegrationService } from '../services/siriIntegrationService';

// Dynamic styles factory — all color-sensitive styles use the passed colors object
function makeStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg },
    scrollView: { flex: 1 },
    content: { paddingHorizontal: SPACING.lg },
    title: {
      fontSize: FONT_SIZES.largeTitle,
      fontWeight: '700',
      color: colors.textPrimary,
      marginTop: SPACING.md,
      marginBottom: SPACING.lg,
    },
    sectionLabel: {
      fontSize: FONT_SIZES.footnote,
      fontWeight: '600',
      color: colors.textTertiary,
      letterSpacing: 0.5,
      marginTop: SPACING.lg,
      marginBottom: SPACING.sm,
      marginLeft: SPACING.sm,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: RADIUS.card,
      overflow: 'hidden' as const,
      ...SHADOWS.sm,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.divider,
      marginLeft: 60,
    },
    settingRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      paddingVertical: 12,
      paddingHorizontal: SPACING.md,
      minHeight: LAYOUT.minTouchTarget,
    },
    settingIcon: {
      width: 32,
      height: 32,
      borderRadius: 8,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    settingContent: {
      flex: 1,
      marginLeft: SPACING.md,
      marginRight: SPACING.sm,
    },
    settingLabel: {
      fontSize: FONT_SIZES.body,
      fontWeight: '400' as const,
      color: colors.textPrimary,
    },
    settingLabelDanger: { color: colors.error },
    settingDescription: {
      fontSize: FONT_SIZES.caption1,
      color: colors.textTertiary,
      marginTop: 1,
    },
    settingValue: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: SPACING.xs,
    },
    settingValueText: { fontSize: FONT_SIZES.body, color: colors.textTertiary },
    modalOverlay: { flex: 1, justifyContent: 'flex-end' as const },
    modalBackdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.overlay,
    },
    modalContent: {
      backgroundColor: colors.card,
      borderTopLeftRadius: RADIUS.xl,
      borderTopRightRadius: RADIUS.xl,
      paddingBottom: LAYOUT.safeAreaBottom + SPACING.lg,
      maxHeight: '50%' as any,
    },
    formModalContent: { maxHeight: '80%' as any },
    modalHandle: {
      width: 36,
      height: 5,
      backgroundColor: colors.systemGray4,
      borderRadius: 2.5,
      alignSelf: 'center' as const,
      marginTop: SPACING.sm,
      marginBottom: SPACING.md,
    },
    modalTitle: {
      fontSize: FONT_SIZES.headline,
      fontWeight: '600' as const,
      color: colors.textPrimary,
      textAlign: 'center' as const,
      paddingBottom: SPACING.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.divider,
    },
    timeList: { paddingHorizontal: SPACING.lg },
    timeOption: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'center' as const,
      paddingVertical: SPACING.md,
      paddingHorizontal: SPACING.md,
      borderRadius: RADIUS.md,
      marginVertical: 2,
    },
    timeOptionActive: { backgroundColor: colors.tintLight },
    timeOptionText: { fontSize: FONT_SIZES.body, color: colors.textPrimary },
    timeOptionTextActive: { color: BRAND.blue, fontWeight: '600' as const },
    darkModeOptionRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
    },
    formScroll: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md },
    rateSubtitle: {
      fontSize: FONT_SIZES.callout,
      color: colors.textSecondary,
      textAlign: 'center' as const,
      marginBottom: SPACING.lg,
    },
    starsRow: {
      flexDirection: 'row' as const,
      justifyContent: 'center' as const,
      gap: SPACING.sm,
      marginBottom: SPACING.xl,
    },
    starIcon: { fontSize: 40, color: colors.systemGray4 },
    starActive: { color: '#FFCC00' },
    inputLabel: {
      fontSize: FONT_SIZES.footnote,
      fontWeight: '600' as const,
      color: colors.textSecondary,
      marginBottom: SPACING.xs,
      marginTop: SPACING.sm,
    },
    textInput: {
      backgroundColor: colors.subtle,
      borderRadius: RADIUS.card,
      paddingHorizontal: SPACING.md,
      paddingVertical: 12,
      fontSize: FONT_SIZES.callout,
      color: colors.textPrimary,
      borderWidth: 1,
      borderColor: colors.divider,
    },
    textArea: {
      backgroundColor: colors.subtle,
      borderRadius: RADIUS.card,
      paddingHorizontal: SPACING.md,
      paddingVertical: 12,
      fontSize: FONT_SIZES.callout,
      color: colors.textPrimary,
      borderWidth: 1,
      borderColor: colors.divider,
      minHeight: 100,
      textAlignVertical: 'top' as const,
    },
    submitBtn: {
      backgroundColor: BRAND.blue,
      borderRadius: RADIUS.lg,
      paddingVertical: 14,
      alignItems: 'center' as const,
      marginTop: SPACING.lg,
      marginBottom: SPACING.sm,
    },
    submitBtnText: {
      fontSize: FONT_SIZES.headline,
      fontWeight: '600' as const,
      color: '#FFFFFF',
    },
    cancelLink: {
      alignItems: 'center' as const,
      paddingVertical: SPACING.sm,
      marginBottom: SPACING.md,
    },
    cancelLinkText: { fontSize: FONT_SIZES.callout, color: colors.textSecondary },
    thankYouContainer: {
      alignItems: 'center' as const,
      paddingVertical: SPACING.xl * 2,
    },
    thankYouIcon: { fontSize: 48, marginBottom: SPACING.md },
    thankYouText: {
      fontSize: FONT_SIZES.headline,
      fontWeight: '600' as const,
      color: colors.textPrimary,
      textAlign: 'center' as const,
    },
  });
}

function useStyles() {
  const { colors } = useThemeColors();
  return useMemo(() => makeStyles(colors), [colors]);
}

// Time Picker Modal Component
function TimePickerModal({
  visible,
  currentTime,
  onSelect,
  onClose,
}: {
  visible: boolean;
  currentTime: string;
  onSelect: (time: string) => void;
  onClose: () => void;
}) {
  const styles = useStyles();
  const times: string[] = [];
  for (let h = 5; h <= 22; h++) {
    for (let m = 0; m < 60; m += 30) {
      const timeStr = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
      times.push(timeStr);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.modalBackdrop} onPress={onClose} activeOpacity={1} />
        <View style={styles.modalContent}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>Select Time</Text>
          <ScrollView style={styles.timeList} showsVerticalScrollIndicator={false}>
            {times.map((time) => (
              <TouchableOpacity
                key={time}
                style={[styles.timeOption, currentTime === time && styles.timeOptionActive]}
                onPress={() => {
                  onSelect(time);
                  onClose();
                }}
              >
                <Text style={[styles.timeOptionText, currentTime === time && styles.timeOptionTextActive]}>
                  {formatNotificationTime(time)}
                </Text>
                {currentTime === time && (
                  <Ionicons name="checkmark" size={ICON_SIZE.md} color={BRAND.blue} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// Dark Mode Picker Modal
function DarkModeModal({
  visible,
  current,
  onSelect,
  onClose,
}: {
  visible: boolean;
  current: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}) {
  const styles = useStyles();
  const { colors } = useThemeColors();
  const options = [
    { value: 'System', label: 'System Default', icon: 'phone-portrait-outline' as const },
    { value: 'Light', label: 'Light', icon: 'sunny-outline' as const },
    { value: 'Dark', label: 'Dark', icon: 'moon-outline' as const },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.modalBackdrop} onPress={onClose} activeOpacity={1} />
        <View style={styles.modalContent}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>Appearance</Text>
          <View style={styles.timeList}>
            {options.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[styles.timeOption, current === opt.value && styles.timeOptionActive]}
                onPress={() => {
                  onSelect(opt.value);
                  onClose();
                }}
              >
                <View style={styles.darkModeOptionRow}>
                  <Ionicons name={opt.icon} size={ICON_SIZE.md} color={current === opt.value ? BRAND.blue : colors.textSecondary} />
                  <Text style={[styles.timeOptionText, current === opt.value && styles.timeOptionTextActive, { marginLeft: SPACING.sm }]}>
                    {opt.label}
                  </Text>
                </View>
                {current === opt.value && (
                  <Ionicons name="checkmark" size={ICON_SIZE.md} color={BRAND.blue} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

// Rate App Modal
function RateAppModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const styles = useStyles();
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (rating === 0) {
      Alert.alert('Please Rate', 'Tap the stars to rate Flow.');
      return;
    }
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setRating(0);
      setFeedback('');
      onClose();
    }, 1500);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.modalBackdrop} onPress={onClose} activeOpacity={1} />
        <View style={[styles.modalContent, styles.formModalContent]}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>Rate Flow</Text>
          {submitted ? (
            <View style={styles.thankYouContainer}>
              <Text style={styles.thankYouIcon}>🎉</Text>
              <Text style={styles.thankYouText}>Thank you for your feedback!</Text>
            </View>
          ) : (
            <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.rateSubtitle}>How would you rate your Flow experience?</Text>
              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity key={star} onPress={() => setRating(star)} activeOpacity={0.7}>
                    <Text style={[styles.starIcon, rating >= star && styles.starActive]}>★</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.inputLabel}>Tell us more (optional)</Text>
              <TextInput
                style={styles.textArea}
                multiline
                numberOfLines={4}
                placeholder="What do you love? What could be better?"
                placeholderTextColor={COLORS.textTertiary}
                value={feedback}
                onChangeText={setFeedback}
                textAlignVertical="top"
              />
              <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} activeOpacity={0.85}>
                <Text style={styles.submitBtnText}>Submit Review</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelLink} onPress={onClose}>
                <Text style={styles.cancelLinkText}>Maybe later</Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

// Contact Support Modal
function ContactSupportModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const styles = useStyles();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSend = () => {
    if (!email.trim()) {
      Alert.alert('Email Required', 'Please enter your email so we can get back to you.');
      return;
    }
    if (!message.trim()) {
      Alert.alert('Message Required', 'Please describe how we can help you.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setEmail('');
      setMessage('');
      onClose();
    }, 1500);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.modalBackdrop} onPress={onClose} activeOpacity={1} />
        <View style={[styles.modalContent, styles.formModalContent]}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>Contact Support</Text>
          {submitted ? (
            <View style={styles.thankYouContainer}>
              <Text style={styles.thankYouIcon}>✉️</Text>
              <Text style={styles.thankYouText}>Message sent! We'll get back to you soon.</Text>
            </View>
          ) : (
            <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.inputLabel}>Email *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="your.email@example.com"
                placeholderTextColor={COLORS.textTertiary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <Text style={styles.inputLabel}>Message *</Text>
              <TextInput
                style={styles.textArea}
                multiline
                numberOfLines={5}
                placeholder="How can we help you?"
                placeholderTextColor={COLORS.textTertiary}
                value={message}
                onChangeText={setMessage}
                textAlignVertical="top"
              />
              <TouchableOpacity style={styles.submitBtn} onPress={handleSend} activeOpacity={0.85}>
                <Text style={styles.submitBtnText}>Send Message</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelLink} onPress={onClose}>
                <Text style={styles.cancelLinkText}>Cancel</Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

// Setting Row Component
function SettingRow({
  icon,
  iconColor: iconColorProp,
  iconBg,
  label,
  description,
  value,
  type = 'toggle',
  onPress,
  onToggle,
  showChevron = false,
  danger = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  iconBg?: string;
  label: string;
  description?: string;
  value?: boolean | string;
  type?: 'toggle' | 'button' | 'value';
  onPress?: () => void;
  onToggle?: (value: boolean) => void;
  showChevron?: boolean;
  danger?: boolean;
}) {
  const styles = useStyles();
  const { colors } = useThemeColors();
  const iconColor = iconColorProp ?? colors.textSecondary;
  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      style={styles.settingRow}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.settingIcon, iconBg && { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={ICON_SIZE.md} color={iconBg ? '#FFFFFF' : iconColor} />
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingLabel, danger && styles.settingLabelDanger]}>{label}</Text>
        {description && <Text style={styles.settingDescription}>{description}</Text>}
      </View>
      {type === 'toggle' && onToggle && (
        <Switch
          value={value as boolean}
          onValueChange={onToggle}
          trackColor={{ false: COLORS.systemGray4, true: '#34C759' }}
          thumbColor="#FFFFFF"
          ios_backgroundColor={COLORS.systemGray4}
        />
      )}
      {type === 'value' && (
        <View style={styles.settingValue}>
          <Text style={styles.settingValueText}>{value as string}</Text>
          {showChevron && <Ionicons name="chevron-forward" size={ICON_SIZE.sm} color={COLORS.textTertiary} />}
        </View>
      )}
      {type === 'button' && showChevron && (
        <Ionicons name="chevron-forward" size={ICON_SIZE.sm} color={COLORS.textTertiary} />
      )}
    </Container>
  );
}

interface SettingsScreenProps {
  onSignOut?: () => void;
}

export function SettingsScreen({ onSignOut }: SettingsScreenProps = {}) {
  const styles = useStyles();
  const { darkModeSetting, colors } = useThemeColors();
  const navigation = useNavigation();
  const { user, role, isAdmin, isDeveloper } = useCurrentUser();
  const [clockId, setClockId] = useStore<string>('selectedClock', 'swiss-railway');
  const [soundEnabled, setSoundEnabled] = useStore<boolean>('soundEnabled', true);
  const [hapticsEnabled, setHapticsEnabled] = useStore<boolean>('hapticsEnabled', true);
  const [tickSound, setTickSound] = useStore<boolean>('tickSound', false);
  const [notificationsEnabled, setNotificationsEnabled] = useStore<boolean>('notificationsEnabled', true);
  const [dailyReminder, setDailyReminder] = useStore<boolean>('dailyReminder', true);
  const [reminderTime, setReminderTime] = useStore<string>('reminderTime', '09:00');
  const [streakAlerts, setStreakAlerts] = useStore<boolean>('streakAlerts', true);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [appThemeId, setAppThemeId] = useStore<string>('appThemeId', 'ocean-blue');
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showDarkModePicker, setShowDarkModePicker] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [siriEnabled, setSiriEnabled] = useState(() => siriIntegrationService.getEnabled());
  const [spotlightEnabled, setSpotlightEnabled] = useStore<boolean>('spotlightIndexing', true);

  // Account info — derived from the authoritative useCurrentUser() hook
  // so the display always matches the logged-in user, not stale AsyncStorage keys.
  const accountName = user?.displayName || '';
  const accountEmail = user?.email || '';
  const accountColor = user?.avatarColor || '#0D7C66';

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out? Your data will be preserved.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => onSignOut?.(),
        },
      ]
    );
  };

  const selectedClock = getClockById(clockId);
  const selectedTheme = getAppThemeById(appThemeId);

  const handleNotificationToggle = (enabled: boolean) => {
    setNotificationsEnabled(enabled);
    notificationService.updateSettings({ enabled });
  };

  const handleDailyReminderToggle = (enabled: boolean) => {
    setDailyReminder(enabled);
    notificationService.updateSettings({ dailyReminder: enabled });
  };

  const handleReminderTimeChange = (time: string) => {
    setReminderTime(time);
    notificationService.updateSettings({ dailyReminderTime: time });
  };

  const handleStreakAlertsToggle = (enabled: boolean) => {
    setStreakAlerts(enabled);
    notificationService.updateSettings({ streakAlerts: enabled });
  };

  const handleDarkModeSelect = async (value: string) => {
    try {
      await AsyncStorage.setItem('darkMode', value);
    } catch {
      // ignore
    }
  };

  const handleExportData = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const flowKeys = keys.filter(key => key.startsWith('flow_'));
      if (flowKeys.length === 0) {
        Alert.alert('No Data', 'No Flow data found to export.');
        return;
      }
      const items = await AsyncStorage.multiGet(flowKeys);
      const data: Record<string, any> = {};
      items.forEach(([key, value]) => {
        if (value) {
          try {
            data[key] = JSON.parse(value);
          } catch {
            data[key] = value;
          }
        }
      });
      const jsonString = JSON.stringify(data, null, 2);
      const fileName = `flow-data-${new Date().toISOString().split('T')[0]}.json`;
      const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(fileUri, jsonString, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      await Share.share(
        Platform.OS === 'ios'
          ? { url: fileUri, title: fileName }
          : { message: jsonString, title: 'Flow App Data Export' }
      );
    } catch {
      Alert.alert('Export Failed', 'Could not export your data. Please try again.');
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all your sessions, streaks, and settings. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            Alert.alert('Done', 'All data has been cleared.');
          },
        },
      ]
    );
  };

  const handleSiriToggle = (enabled: boolean) => {
    setSiriEnabled(enabled);
    siriIntegrationService.setEnabled(enabled);
    if (enabled) {
      siriIntegrationService.registerAppShortcuts().catch(() => {});
    }
  };

  const handleSpotlightToggle = (enabled: boolean) => {
    setSpotlightEnabled(enabled);
  };

  const darkModeLabel = darkModeSetting === 'Dark' ? 'Dark' : darkModeSetting === 'Light' ? 'Light' : 'System';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.title}>Settings</Text>

        {/* Account */}
        <Text style={styles.sectionLabel}>ACCOUNT</Text>
        <View style={styles.card}>
          <View style={[styles.settingRow, { gap: SPACING.md }]}>
            <View style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: accountColor,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '700' }}>
                {(accountName || '?').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={[styles.settingLabel, { fontWeight: '600' }]}>
                  {accountName || 'User'}
                </Text>
                {role && ROLE_CONFIG[role] && (
                  <View style={{
                    backgroundColor: ROLE_CONFIG[role].color + '18',
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: 10,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 4,
                  }}>
                    <Ionicons
                      name={ROLE_CONFIG[role].icon as keyof typeof Ionicons.glyphMap}
                      size={11}
                      color={ROLE_CONFIG[role].color}
                    />
                    <Text style={{
                      fontSize: 11,
                      fontWeight: '600',
                      color: ROLE_CONFIG[role].color,
                    }}>
                      {ROLE_CONFIG[role].label}
                    </Text>
                  </View>
                )}
              </View>
              {accountEmail ? (
                <Text style={styles.settingDescription}>{accountEmail}</Text>
              ) : null}
            </View>
          </View>
          {(isAdmin || isDeveloper) && (
            <>
              <View style={styles.divider} />
              <SettingRow
                icon="shield"
                iconBg="#E8863A"
                label="Admin Dashboard"
                description={isAdmin ? 'Manage users and view analytics' : 'View user analytics'}
                type="button"
                showChevron
                onPress={() => navigation.navigate('AdminDashboard' as never)}
              />
            </>
          )}
          <View style={styles.divider} />
          <SettingRow
            icon="log-out"
            iconColor={colors.error}
            label="Sign Out"
            description="Your data will be preserved"
            type="button"
            danger
            onPress={handleSignOut}
          />
        </View>

        {/* Clock Style */}
        <Text style={styles.sectionLabel}>CLOCK STYLE</Text>
        <View style={styles.card}>
          <ClockPicker
            selectedClock={selectedClock}
            onSelect={(clock) => setClockId(clock.id)}
          />
        </View>

        {/* Appearance */}
        <Text style={styles.sectionLabel}>APPEARANCE</Text>
        <View style={styles.card}>
          <SettingRow
            icon="color-palette"
            iconBg={selectedTheme.brand.blue}
            label="Color Theme"
            value={selectedTheme.name}
            type="value"
            showChevron
            onPress={() => setShowThemePicker(true)}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="moon"
            iconBg="#14A38B"
            label="Appearance"
            value={darkModeLabel}
            type="value"
            showChevron
            onPress={() => setShowDarkModePicker(true)}
          />
        </View>

        {/* Sound & Haptics */}
        <Text style={styles.sectionLabel}>SOUND & HAPTICS</Text>
        <View style={styles.card}>
          <SettingRow
            icon="volume-high"
            iconBg="#E8863A"
            label="Completion Sound"
            description="Play sound when timer ends"
            value={soundEnabled}
            type="toggle"
            onToggle={setSoundEnabled}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="musical-note"
            iconBg="#AF52DE"
            label="Tick Sound"
            description="Subtle tick every second"
            value={tickSound}
            type="toggle"
            onToggle={setTickSound}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="phone-portrait"
            iconBg="#14A38B"
            label="Haptic Feedback"
            description="Vibration on actions"
            value={hapticsEnabled}
            type="toggle"
            onToggle={setHapticsEnabled}
          />
        </View>

        {/* Notifications */}
        <Text style={styles.sectionLabel}>NOTIFICATIONS</Text>
        <View style={styles.card}>
          <SettingRow
            icon="notifications"
            iconBg="#FF3B30"
            label="Notifications"
            description="Reminders and alerts"
            value={notificationsEnabled}
            type="toggle"
            onToggle={handleNotificationToggle}
          />
          {notificationsEnabled && (
            <>
              <View style={styles.divider} />
              <SettingRow
                icon="alarm"
                iconBg="#34C759"
                label="Daily Reminder"
                description="Remind me to focus"
                value={dailyReminder}
                type="toggle"
                onToggle={handleDailyReminderToggle}
              />
              {dailyReminder && (
                <>
                  <View style={styles.divider} />
                  <SettingRow
                    icon="time"
                    iconBg="#0D7C66"
                    label="Reminder Time"
                    value={formatNotificationTime(reminderTime)}
                    type="value"
                    showChevron
                    onPress={() => setShowTimePicker(true)}
                  />
                </>
              )}
              <View style={styles.divider} />
              <SettingRow
                icon="flame"
                iconBg="#E8863A"
                label="Streak Alerts"
                description="Alert when streak is at risk"
                value={streakAlerts}
                type="toggle"
                onToggle={handleStreakAlertsToggle}
              />
            </>
          )}
        </View>

        {/* Data */}
        <Text style={styles.sectionLabel}>DATA</Text>
        <View style={styles.card}>
          <SettingRow
            icon="download"
            iconBg="#34C759"
            label="Export Data"
            description="Share your stats as JSON"
            type="button"
            showChevron
            onPress={handleExportData}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="trash"
            iconColor={colors.error}
            label="Clear All Data"
            description="Delete sessions, streaks, and settings"
            type="button"
            danger
            onPress={handleClearData}
          />
        </View>

        {/* Siri & Shortcuts (iOS only) */}
        {Platform.OS === 'ios' && (
          <>
            <Text style={styles.sectionLabel}>SIRI & SHORTCUTS</Text>
            <View style={styles.card}>
              <SettingRow
                icon="mic"
                iconBg="#5856D6"
                label="Siri Integration"
                description="Voice commands to start focus sessions"
                type="toggle"
                value={siriEnabled}
                onToggle={handleSiriToggle}
              />
              <View style={styles.divider} />
              <SettingRow
                icon="search"
                iconBg="#007AFF"
                label="Spotlight Indexing"
                description="Find sessions and achievements in Search"
                type="toggle"
                value={spotlightEnabled}
                onToggle={handleSpotlightToggle}
              />
              <View style={styles.divider} />
              <SettingRow
                icon="apps"
                iconBg="#34C759"
                label="App Shortcuts"
                description="Add Flow actions to the Shortcuts app"
                type="button"
                showChevron
                onPress={() => {
                  siriIntegrationService.registerAppShortcuts().catch(() => {});
                  Alert.alert(
                    'Shortcuts Updated',
                    'Flow shortcuts are now available in the Shortcuts app and Siri suggestions.'
                  );
                }}
              />
            </View>
          </>
        )}

        {/* About */}
        <Text style={styles.sectionLabel}>ABOUT</Text>
        <View style={styles.card}>
          <SettingRow
            icon="information-circle"
            iconBg="#14A38B"
            label="Version"
            value="1.0.0"
            type="value"
          />
          <View style={styles.divider} />
          <SettingRow
            icon="heart"
            iconBg="#E8863A"
            label="Made with"
            value="Love & Coffee"
            type="value"
          />
        </View>

        {/* Legal */}
        <Text style={styles.sectionLabel}>LEGAL</Text>
        <View style={styles.card}>
          <SettingRow
            icon="document-text"
            iconBg="#0D7C66"
            label="Privacy Policy"
            type="button"
            showChevron
            onPress={() => Linking.openURL('https://flowapp.com/privacy')}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="shield-checkmark"
            iconBg="#34C759"
            label="Terms of Service"
            type="button"
            showChevron
            onPress={() => Linking.openURL('https://flowapp.com/terms')}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="document"
            iconBg="#E8863A"
            label="Licenses"
            description="Open source libraries"
            type="button"
            showChevron
            onPress={() => Alert.alert(
              'Open Source Licenses',
              'Flow uses the following open source libraries:\n\n• React Native\n• Expo\n• React Navigation\n• AsyncStorage\n• Ionicons\n• expo-linear-gradient\n• react-native-svg\n\nAll libraries are used under their respective open source licenses.'
            )}
          />
        </View>

        {/* Support */}
        <Text style={styles.sectionLabel}>SUPPORT</Text>
        <View style={styles.card}>
          <SettingRow
            icon="mail"
            iconBg="#0D7C66"
            label="Contact Support"
            description="Get help from our team"
            type="button"
            showChevron
            onPress={() => setShowContactModal(true)}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="star"
            iconBg="#FFCC00"
            label="Rate Flow"
            description="Love the app? Leave a review!"
            type="button"
            showChevron
            onPress={() => setShowRateModal(true)}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="share-social"
            iconBg="#14A38B"
            label="Share Flow"
            description="Tell your friends about Flow"
            type="button"
            showChevron
            onPress={() => Share.share({
              message: 'Check out Flow – the best focus timer app! 🎯',
              title: 'Flow App',
            })}
          />
        </View>

        {/* Bottom spacing */}
        <View style={{ height: LAYOUT.tabBarHeight + SPACING.lg }} />
      </ScrollView>

      {/* Time Picker Modal */}
      <TimePickerModal
        visible={showTimePicker}
        currentTime={reminderTime}
        onSelect={handleReminderTimeChange}
        onClose={() => setShowTimePicker(false)}
      />

      {/* Theme Picker Modal */}
      <ThemePicker
        visible={showThemePicker}
        selectedThemeId={appThemeId}
        onSelect={setAppThemeId}
        onClose={() => setShowThemePicker(false)}
      />

      {/* Dark Mode Picker Modal */}
      <DarkModeModal
        visible={showDarkModePicker}
        current={darkModeSetting}
        onSelect={handleDarkModeSelect}
        onClose={() => setShowDarkModePicker(false)}
      />

      {/* Rate App Modal */}
      <RateAppModal
        visible={showRateModal}
        onClose={() => setShowRateModal(false)}
      />

      {/* Contact Support Modal */}
      <ContactSupportModal
        visible={showContactModal}
        onClose={() => setShowContactModal(false)}
      />
    </SafeAreaView>
  );
}
