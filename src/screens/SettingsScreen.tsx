/**
 * SettingsScreen - Premium iOS Design
 *
 * Apple Settings app-style with:
 * - iOS grouped table view style
 * - SF Symbols icons
 * - Proper iOS toggle styling
 */

import React, { useState } from 'react';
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
} from 'react-native';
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
} from '../constants/theme';
import { useStore, clearAllData } from '../hooks/useStore';
import { Card, ClockPicker } from '../components';
import { ThemePicker } from '../components/ThemePicker';
import { getClockById } from '../constants/clockStyles';
import {
  notificationService,
  formatNotificationTime,
} from '../services/notifications';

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

// Setting Row Component
function SettingRow({
  icon,
  iconColor = COLORS.textSecondary,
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

export function SettingsScreen() {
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

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.title}>Settings</Text>

        {/* Clock Style */}
        <Text style={styles.sectionLabel}>CLOCK STYLE</Text>
        <View style={styles.card}>
          <ClockPicker
            selectedClock={selectedClock}
            onSelect={(clock) => setClockId(clock.id)}
          />
        </View>

        {/* App Theme */}
        <Text style={styles.sectionLabel}>APP THEME</Text>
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
        </View>

        {/* Sound & Haptics */}
        <Text style={styles.sectionLabel}>SOUND & HAPTICS</Text>
        <View style={styles.card}>
          <SettingRow
            icon="volume-high"
            iconBg="#FF9500"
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
            iconBg="#5856D6"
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
                    iconBg="#007AFF"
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
                iconBg="#FF9500"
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
            icon="trash"
            iconColor={COLORS.error}
            label="Clear All Data"
            description="Delete sessions, streaks, and settings"
            type="button"
            danger
            onPress={handleClearData}
          />
        </View>

        {/* About */}
        <Text style={styles.sectionLabel}>ABOUT</Text>
        <View style={styles.card}>
          <SettingRow
            icon="information-circle"
            iconBg="#5856D6"
            label="Version"
            value="1.0.0"
            type="value"
          />
          <View style={styles.divider} />
          <SettingRow
            icon="heart"
            iconBg="#FF2D55"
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
            iconBg="#007AFF"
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
            iconBg="#FF9500"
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
            iconBg="#007AFF"
            label="Contact Support"
            description="support@flowapp.com"
            type="button"
            showChevron
            onPress={() => Linking.openURL('mailto:support@flowapp.com')}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="star"
            iconBg="#FFCC00"
            label="Rate Flow"
            description="Love the app? Leave a review!"
            type="button"
            showChevron
            onPress={() => Alert.alert(
              'Rate Flow',
              'Thanks for considering rating Flow! This feature will open the App Store when the app is published.'
            )}
          />
          <View style={styles.divider} />
          <SettingRow
            icon="share-social"
            iconBg="#5856D6"
            label="Share Flow"
            description="Tell your friends about Flow"
            type="button"
            showChevron
            onPress={() => Alert.alert(
              'Share Flow',
              'Thanks for sharing! Sharing functionality will be available when the app is published.'
            )}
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
  content: {
    paddingHorizontal: SPACING.lg,
  },
  title: {
    fontSize: FONT_SIZES.largeTitle,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  sectionLabel: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: COLORS.textTertiary,
    letterSpacing: 0.5,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
    marginLeft: SPACING.sm,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.divider,
    marginLeft: 60,
  },

  // Setting Row
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: SPACING.md,
    minHeight: LAYOUT.minTouchTarget,
  },
  settingIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingContent: {
    flex: 1,
    marginLeft: SPACING.md,
    marginRight: SPACING.sm,
  },
  settingLabel: {
    fontSize: FONT_SIZES.body,
    fontWeight: '400',
    color: COLORS.textPrimary,
  },
  settingLabelDanger: {
    color: COLORS.error,
  },
  settingDescription: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
    marginTop: 1,
  },
  settingValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  settingValueText: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textTertiary,
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingBottom: LAYOUT.safeAreaBottom + SPACING.lg,
    maxHeight: '50%',
  },
  modalHandle: {
    width: 36,
    height: 5,
    backgroundColor: COLORS.systemGray4,
    borderRadius: 2.5,
    alignSelf: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    paddingBottom: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.divider,
  },
  timeList: {
    paddingHorizontal: SPACING.lg,
  },
  timeOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    marginVertical: 2,
  },
  timeOptionActive: {
    backgroundColor: COLORS.tintLight,
  },
  timeOptionText: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textPrimary,
  },
  timeOptionTextActive: {
    color: BRAND.blue,
    fontWeight: '600',
  },
});
