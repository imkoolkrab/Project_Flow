/**
 * SettingsScreen - Web Version
 * Fully functional settings for web platform
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Modal,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useStore, clearAllData } from '../hooks/useStore';
import { ClockPickerModal } from '../components/ClockPickerModal';
import { CLOCK_STYLES, getClockById } from '../constants/clockStyles';
import { Logo } from '../components/Logo';
import { APP_THEMES, applyAppTheme, getAppThemeById } from '../constants/theme';

const COLORS = {
  bg: '#F2F2F7',
  card: '#FFFFFF',
  textPrimary: '#000000',
  textSecondary: '#3C3C43',
  textTertiary: '#8E8E93',
  blue: '#007AFF',
  pink: '#FF2D55',
  success: '#34C759',
  orange: '#FF9500',
  purple: '#5856D6',
  divider: 'rgba(60, 60, 67, 0.12)',
  overlay: 'rgba(0, 0, 0, 0.4)',
  error: '#FF3B30',
};

const DAILY_GOAL_OPTIONS = [15, 30, 45, 60, 90, 120, 180, 240];
const DARK_MODE_OPTIONS = ['System', 'Light', 'Dark'] as const;

interface SettingItemProps {
  icon: string;
  iconColor: string;
  title: string;
  subtitle?: string;
  rightElement?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
}

function SettingItem({ icon, iconColor, title, subtitle, rightElement, onPress, danger }: SettingItemProps) {
  return (
    <TouchableOpacity style={styles.settingItem} onPress={onPress} disabled={!onPress}>
      <View style={[styles.iconContainer, { backgroundColor: iconColor + '20' }]}>
        <Ionicons name={icon as any} size={20} color={iconColor} />
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, danger && styles.dangerText]}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      {rightElement || (onPress && (
        <Ionicons name="chevron-forward" size={20} color={COLORS.textTertiary} />
      ))}
    </TouchableOpacity>
  );
}

// Daily Goal Picker Modal
function DailyGoalModal({
  visible,
  currentGoal,
  onSelect,
  onClose,
}: {
  visible: boolean;
  currentGoal: number;
  onSelect: (goal: number) => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.modalOverlay} onPress={onClose} activeOpacity={1}>
        <TouchableOpacity style={styles.modalContent} activeOpacity={1}>
          <Text style={styles.modalTitle}>Daily Goal</Text>
          <Text style={styles.modalSubtitle}>Set your daily focus goal in minutes</Text>
          <View style={styles.optionsList}>
            {DAILY_GOAL_OPTIONS.map((goal) => (
              <TouchableOpacity
                key={goal}
                style={[styles.optionItem, currentGoal === goal && styles.optionItemSelected]}
                onPress={() => {
                  onSelect(goal);
                  onClose();
                }}
              >
                <Text style={[styles.optionText, currentGoal === goal && styles.optionTextSelected]}>
                  {goal} minutes
                </Text>
                {currentGoal === goal && (
                  <Ionicons name="checkmark" size={20} color={COLORS.blue} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

// Dark Mode Picker Modal
function DarkModeModal({
  visible,
  currentMode,
  onSelect,
  onClose,
}: {
  visible: boolean;
  currentMode: string;
  onSelect: (mode: string) => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.modalOverlay} onPress={onClose} activeOpacity={1}>
        <TouchableOpacity style={styles.modalContent} activeOpacity={1}>
          <Text style={styles.modalTitle}>Dark Mode</Text>
          <Text style={styles.modalSubtitle}>Choose your preferred appearance</Text>
          <View style={styles.optionsList}>
            {DARK_MODE_OPTIONS.map((mode) => (
              <TouchableOpacity
                key={mode}
                style={[styles.optionItem, currentMode === mode && styles.optionItemSelected]}
                onPress={() => {
                  onSelect(mode);
                  onClose();
                }}
              >
                <Text style={[styles.optionText, currentMode === mode && styles.optionTextSelected]}>
                  {mode}
                </Text>
                {currentMode === mode && (
                  <Ionicons name="checkmark" size={20} color={COLORS.blue} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

// About Modal
function AboutModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.modalOverlay} onPress={onClose} activeOpacity={1}>
        <TouchableOpacity style={styles.aboutModal} activeOpacity={1}>
          <View style={styles.aboutHeader}>
            <Logo size={72} variant="icon" animated />
            <Text style={styles.aboutTitle}>flow</Text>
            <Text style={styles.aboutTagline}>focus • flow • achieve</Text>
            <Text style={styles.aboutVersion}>Version 1.0.0</Text>
          </View>
          <View style={styles.aboutContent}>
            <Text style={styles.aboutText}>
              Flow is a premium focus timer designed to help you achieve deep work and maintain
              productivity streaks.
            </Text>
            <Text style={styles.aboutText}>
              Experience the infinity of flow state with our beautifully crafted timer.
            </Text>
            <Text style={styles.aboutText}>
              Built with love using React Native and Expo.
            </Text>
          </View>
          <TouchableOpacity style={styles.aboutButton} onPress={onClose}>
            <Text style={styles.aboutButtonText}>Close</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

// Rate App Modal
function RateAppModal({
  visible,
  onClose
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');

  const handleSubmit = () => {
    if (rating === 0) {
      Alert.alert('Rating Required', 'Please select a star rating before submitting.');
      return;
    }

    // Save rating to storage
    AsyncStorage.setItem('flow_userRating', JSON.stringify({ rating, feedback, date: new Date().toISOString() }));

    Alert.alert(
      'Thank You!',
      `Thanks for your ${rating}-star rating! ${rating >= 4 ? 'We appreciate your support!' : 'We\'ll use your feedback to improve Flow.'}`,
      [{ text: 'OK', onPress: onClose }]
    );

    // Reset form
    setRating(0);
    setFeedback('');
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.modalOverlay} onPress={onClose} activeOpacity={1}>
        <TouchableOpacity style={styles.formModal} activeOpacity={1}>
          <View style={styles.formHeader}>
            <Logo size={48} variant="icon" />
            <Text style={styles.formTitle}>Rate <Text style={styles.brandText}>flow</Text></Text>
            <Text style={styles.formSubtitle}>How would you rate your experience?</Text>
          </View>

          {/* Star Rating */}
          <View style={styles.starContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => setRating(star)}
                style={styles.starButton}
              >
                <Ionicons
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={40}
                  color={star <= rating ? COLORS.orange : COLORS.textTertiary}
                />
              </TouchableOpacity>
            ))}
          </View>

          {/* Feedback Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Tell us more (optional)</Text>
            <textarea
              style={{
                width: '100%',
                minHeight: 100,
                padding: 12,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: COLORS.divider,
                fontSize: 15,
                fontFamily: 'system-ui',
                resize: 'vertical',
              }}
              placeholder="What do you love about Flow? What could be better?"
              value={feedback}
              onChange={(e: any) => setFeedback(e.target.value)}
              maxLength={500}
            />
            <Text style={styles.charCount}>{feedback.length}/500</Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.formActions}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>Submit Rating</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

// Contact Form Modal
function ContactFormModal({
  visible,
  onClose
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');

  const subjectOptions = ['General Inquiry', 'Bug Report', 'Feature Request', 'Feedback', 'Other'];

  const handleSubmit = () => {
    if (!email || !message) {
      Alert.alert('Required Fields', 'Please fill in your email and message.');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    // Save to storage (in a real app, this would send to a server)
    const contactData = {
      name,
      email,
      subject,
      message,
      date: new Date().toISOString(),
    };

    AsyncStorage.getItem('flow_contactSubmissions').then((existing) => {
      const submissions = existing ? JSON.parse(existing) : [];
      submissions.push(contactData);
      AsyncStorage.setItem('flow_contactSubmissions', JSON.stringify(submissions));
    });

    Alert.alert(
      'Message Sent!',
      'Thank you for contacting us. We\'ll get back to you soon at ' + email,
      [{ text: 'OK', onPress: onClose }]
    );

    // Reset form
    setName('');
    setEmail('');
    setSubject('General Inquiry');
    setMessage('');
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.modalOverlay} onPress={onClose} activeOpacity={1}>
        <TouchableOpacity style={styles.formModal} activeOpacity={1}>
          <View style={styles.formHeader}>
            <Logo size={48} variant="icon" />
            <Text style={styles.formTitle}>Contact <Text style={styles.brandText}>flow</Text> Support</Text>
            <Text style={styles.formSubtitle}>We'd love to hear from you!</Text>
          </View>

          <ScrollView style={styles.formContent} showsVerticalScrollIndicator={false}>
            {/* Name Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Name (optional)</Text>
              <input
                style={{
                  width: '100%',
                  padding: 12,
                  borderRadius: 8,
                  border: `1px solid ${COLORS.divider}`,
                  fontSize: 15,
                  fontFamily: 'system-ui',
                }}
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e: any) => setName(e.target.value)}
              />
            </View>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Email *</Text>
              <input
                style={{
                  width: '100%',
                  padding: 12,
                  borderRadius: 8,
                  border: `1px solid ${COLORS.divider}`,
                  fontSize: 15,
                  fontFamily: 'system-ui',
                }}
                type="email"
                placeholder="your.email@example.com"
                value={email}
                onChange={(e: any) => setEmail(e.target.value)}
              />
            </View>

            {/* Subject Dropdown */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Subject</Text>
              <select
                style={{
                  width: '100%',
                  padding: 12,
                  borderRadius: 8,
                  border: `1px solid ${COLORS.divider}`,
                  fontSize: 15,
                  fontFamily: 'system-ui',
                  backgroundColor: 'white',
                }}
                value={subject}
                onChange={(e: any) => setSubject(e.target.value)}
              >
                {subjectOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </View>

            {/* Message Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Message *</Text>
              <textarea
                style={{
                  width: '100%',
                  minHeight: 120,
                  padding: 12,
                  borderRadius: 8,
                  border: `1px solid ${COLORS.divider}`,
                  fontSize: 15,
                  fontFamily: 'system-ui',
                  resize: 'vertical',
                }}
                placeholder="How can we help you?"
                value={message}
                onChange={(e: any) => setMessage(e.target.value)}
                maxLength={1000}
              />
              <Text style={styles.charCount}>{message.length}/1000</Text>
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.formActions}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>Send Message</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

export function SettingsScreen() {
  const [clockId, setClockId] = useStore<string>('selectedClock', 'swiss-railway');
  const [soundEnabled, setSoundEnabled] = useStore<boolean>('soundEnabled', true);
  const [hapticsEnabled, setHapticsEnabled] = useStore<boolean>('hapticsEnabled', true);
  const [notificationsEnabled, setNotificationsEnabled] = useStore<boolean>('notificationsEnabled', true);
  const [dailyGoal, setDailyGoal] = useStore<number>('dailyGoal', 60);
  const [darkMode, setDarkMode] = useStore<string>('darkMode', 'System');

  const [appThemeId, setAppThemeId] = useStore<string>('appThemeId', 'ocean-blue');
  const currentTheme = useMemo(() => getAppThemeById(appThemeId), [appThemeId]);
  const themeAccent = currentTheme.brand.blue;

  // Apply theme globally when it changes
  useEffect(() => {
    applyAppTheme(appThemeId);
  }, [appThemeId]);

  const [showGoalPicker, setShowGoalPicker] = useState(false);
  const [showClockPicker, setShowClockPicker] = useState(false);
  const [showDarkModePicker, setShowDarkModePicker] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);

  const selectedClock = getClockById(clockId);

  const handleExportData = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const flowKeys = keys.filter(key => key.startsWith('flow_'));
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
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `flow-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      Alert.alert('Success', 'Your data has been exported successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to export data. Please try again.');
      console.error('Export error:', error);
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

  const handleRateApp = () => {
    setShowRateModal(true);
  };

  const handleContactSupport = () => {
    setShowContactModal(true);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Settings</Text>

      {/* Timer Settings */}
      <Text style={styles.sectionTitle}>Timer</Text>
      <View style={styles.section}>
        <SettingItem
          icon="time"
          iconColor={COLORS.blue}
          title="Daily Goal"
          subtitle={`${dailyGoal} minutes`}
          onPress={() => setShowGoalPicker(true)}
        />
        <View style={styles.divider} />
        <SettingItem
          icon="musical-notes"
          iconColor={COLORS.pink}
          title="Sound Effects"
          rightElement={
            <Switch
              value={soundEnabled}
              onValueChange={setSoundEnabled}
              trackColor={{ false: '#E5E5EA', true: themeAccent }}
            />
          }
        />
        <View style={styles.divider} />
        <SettingItem
          icon="phone-portrait"
          iconColor={COLORS.purple}
          title="Haptic Feedback"
          rightElement={
            <Switch
              value={hapticsEnabled}
              onValueChange={setHapticsEnabled}
              trackColor={{ false: '#E5E5EA', true: themeAccent }}
            />
          }
        />
        <View style={styles.divider} />
        <SettingItem
          icon="notifications"
          iconColor={COLORS.success}
          title="Notifications"
          rightElement={
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#E5E5EA', true: themeAccent }}
            />
          }
        />
      </View>

      {/* Appearance */}
      <Text style={styles.sectionTitle}>Appearance</Text>
      <View style={styles.section}>
        <SettingItem
          icon="color-palette"
          iconColor={APP_THEMES.find(t => t.id === appThemeId)?.brand.blue || COLORS.blue}
          title="App Theme"
          subtitle={APP_THEMES.find(t => t.id === appThemeId)?.name || 'Ocean Blue'}
          onPress={() => setShowThemePicker(true)}
        />
        <View style={styles.divider} />
        <SettingItem
          icon="watch"
          iconColor={COLORS.purple}
          title="Clock Style"
          subtitle={selectedClock.name}
          onPress={() => setShowClockPicker(true)}
        />
        <View style={styles.divider} />
        <SettingItem
          icon="moon"
          iconColor={COLORS.orange}
          title="Dark Mode"
          subtitle={darkMode}
          onPress={() => setShowDarkModePicker(true)}
        />
      </View>

      {/* Data */}
      <Text style={styles.sectionTitle}>Data</Text>
      <View style={styles.section}>
        <SettingItem
          icon="download"
          iconColor={COLORS.success}
          title="Export Data"
          subtitle="Download your stats as JSON"
          onPress={handleExportData}
        />
        <View style={styles.divider} />
        <SettingItem
          icon="trash"
          iconColor={COLORS.error}
          title="Clear Data"
          subtitle="Reset all progress"
          onPress={handleClearData}
          danger
        />
      </View>

      {/* About */}
      <Text style={styles.sectionTitle}>About</Text>
      <View style={styles.section}>
        <SettingItem
          icon="information-circle"
          iconColor={COLORS.blue}
          title="About Flow"
          subtitle="Version 1.0.0"
          onPress={() => setShowAboutModal(true)}
        />
        <View style={styles.divider} />
        <SettingItem
          icon="star"
          iconColor={COLORS.orange}
          title="Rate App"
          subtitle="Love Flow? Leave a review!"
          onPress={handleRateApp}
        />
        <View style={styles.divider} />
        <SettingItem
          icon="mail"
          iconColor={COLORS.success}
          title="Contact Support"
          subtitle="support@flowapp.com"
          onPress={handleContactSupport}
        />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Flow - Premium Focus Timer</Text>
        <Text style={styles.footerVersion}>Made with ❤️ and ☕</Text>
      </View>

      {/* Modals */}
      <DailyGoalModal
        visible={showGoalPicker}
        currentGoal={dailyGoal}
        onSelect={setDailyGoal}
        onClose={() => setShowGoalPicker(false)}
      />

      <ClockPickerModal
        visible={showClockPicker}
        clocks={CLOCK_STYLES}
        selectedId={clockId}
        onSelect={(clock) => setClockId(clock.id)}
        onClose={() => setShowClockPicker(false)}
      />

      <DarkModeModal
        visible={showDarkModePicker}
        currentMode={darkMode}
        onSelect={setDarkMode}
        onClose={() => setShowDarkModePicker(false)}
      />

      {/* Theme Picker Modal */}
      <Modal visible={showThemePicker} transparent animationType="fade" onRequestClose={() => setShowThemePicker(false)}>
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setShowThemePicker(false)} activeOpacity={1}>
          <TouchableOpacity style={[styles.modalContent, { maxHeight: 500 }]} activeOpacity={1}>
            <Text style={styles.modalTitle}>App Theme</Text>
            <Text style={{ fontSize: 14, color: COLORS.textTertiary, marginBottom: 16 }}>
              Choose a color theme for your Flow experience
            </Text>
            {APP_THEMES.map((theme) => (
              <TouchableOpacity
                key={theme.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 14,
                  borderRadius: 12,
                  marginBottom: 8,
                  backgroundColor: appThemeId === theme.id ? theme.brand.blue + '15' : '#F9F9FB',
                  borderWidth: appThemeId === theme.id ? 2 : 1,
                  borderColor: appThemeId === theme.id ? theme.brand.blue : 'rgba(60,60,67,0.1)',
                }}
                onPress={() => {
                  setAppThemeId(theme.id);
                  setShowThemePicker(false);
                }}
              >
                <View style={{ flexDirection: 'row', marginRight: 12, borderRadius: 8, overflow: 'hidden' }}>
                  <View style={{ width: 24, height: 32, backgroundColor: theme.preview[0] }} />
                  <View style={{ width: 24, height: 32, backgroundColor: theme.preview[1] }} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16, fontWeight: '600', color: COLORS.textPrimary }}>{theme.name}</Text>
                  <Text style={{ fontSize: 13, color: COLORS.textTertiary }}>{theme.description}</Text>
                </View>
                {appThemeId === theme.id && (
                  <Ionicons name="checkmark-circle" size={22} color={theme.brand.blue} />
                )}
              </TouchableOpacity>
            ))}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <AboutModal
        visible={showAboutModal}
        onClose={() => setShowAboutModal(false)}
      />

      <RateAppModal
        visible={showRateModal}
        onClose={() => setShowRateModal(false)}
      />

      <ContactFormModal
        visible={showContactModal}
        onClose={() => setShowContactModal(false)}
      />
    </ScrollView>
  );
}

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
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 16,
  },
  section: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    marginBottom: 24,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    paddingHorizontal: 16,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  settingSubtitle: {
    fontSize: 13,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  dangerText: {
    color: COLORS.error,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginLeft: 60,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  footerText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  footerVersion: {
    fontSize: 13,
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: COLORS.textTertiary,
    marginBottom: 20,
    textAlign: 'center',
  },
  optionsList: {
    gap: 8,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    backgroundColor: COLORS.bg,
  },
  optionItemSelected: {
    backgroundColor: COLORS.blue + '15',
  },
  optionText: {
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  optionTextSelected: {
    color: COLORS.blue,
    fontWeight: '600',
  },
  // About Modal
  aboutModal: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 32,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  aboutHeader: {
    alignItems: 'center',
    marginBottom: 24,
    gap: 4,
  },
  aboutTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#C44D92',
    marginTop: 16,
    letterSpacing: 1,
    textTransform: 'lowercase',
  },
  aboutTagline: {
    fontSize: 11,
    fontWeight: '600',
    color: '#E880C0',
    letterSpacing: 3,
    textTransform: 'lowercase',
    opacity: 0.9,
    marginTop: 2,
  },
  aboutVersion: {
    fontSize: 13,
    color: COLORS.textTertiary,
    marginTop: 8,
    fontWeight: '500',
  },
  aboutContent: {
    gap: 12,
    marginBottom: 24,
  },
  aboutText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  aboutButton: {
    backgroundColor: COLORS.blue,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  aboutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  // Form Modal
  formModal: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 500,
    maxHeight: '85%',
  },
  formHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 12,
  },
  brandText: {
    color: '#C44D92',
    textTransform: 'lowercase',
    letterSpacing: 0.5,
  },
  formSubtitle: {
    fontSize: 14,
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  formContent: {
    maxHeight: 400,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  charCount: {
    fontSize: 12,
    color: COLORS.textTertiary,
    textAlign: 'right',
    marginTop: 4,
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  submitButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: COLORS.blue,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  // Star Rating
  starContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 24,
  },
  starButton: {
    padding: 4,
  },
});
