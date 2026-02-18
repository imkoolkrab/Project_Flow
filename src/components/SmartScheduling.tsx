/**
 * Smart Scheduling - AI-Powered Focus Time Optimization
 *
 * Premium feature that:
 * - Analyzes calendar for optimal focus slots
 * - Suggests best times based on productivity patterns
 * - Auto-blocks focus time in calendar
 * - Integrates with Focus DNA insights
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Modal,
  Platform,
  Easing,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, RADIUS, SHADOWS, FONT_SIZES, BRAND } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Time Slot Types
interface TimeSlot {
  id: string;
  startTime: Date;
  endTime: Date;
  duration: number; // minutes
  score: number; // 0-100 focus potential
  type: 'optimal' | 'good' | 'available' | 'busy';
  conflictsWith?: string[];
  reason?: string;
}

interface CalendarEvent {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  isAllDay: boolean;
  color?: string;
}

interface ScheduleSuggestion {
  id: string;
  title: string;
  description: string;
  slots: TimeSlot[];
  duration: number;
  priority: 'high' | 'medium' | 'low';
  icon: string;
}

// Day patterns for visualization
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// ============================================
// TIME SLOT CARD
// ============================================

interface TimeSlotCardProps {
  slot: TimeSlot;
  onSelect: () => void;
  isSelected: boolean;
}

function TimeSlotCard({ slot, onSelect, isSelected }: TimeSlotCardProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getSlotColor = () => {
    switch (slot.type) {
      case 'optimal':
        return { bg: '#34C759', gradient: ['#34C759', '#30D158'] };
      case 'good':
        return { bg: '#0A84FF', gradient: ['#0A84FF', '#5856D6'] };
      case 'available':
        return { bg: '#8E8E93', gradient: ['#8E8E93', '#636366'] };
      default:
        return { bg: '#FF3B30', gradient: ['#FF3B30', '#FF6B6B'] };
    }
  };

  const colors = getSlotColor();

  return (
    <TouchableOpacity
      style={[styles.slotCard, isSelected && { borderColor: colors.bg, borderWidth: 2 }]}
      onPress={onSelect}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={isSelected ? colors.gradient : ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)']}
        style={styles.slotGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <View style={styles.slotTime}>
          <Text style={[styles.slotTimeText, isSelected && { color: '#fff' }]}>
            {formatTime(slot.startTime)}
          </Text>
          <Ionicons name="arrow-forward" size={12} color={isSelected ? '#fff' : COLORS.textTertiary} />
          <Text style={[styles.slotTimeText, isSelected && { color: '#fff' }]}>
            {formatTime(slot.endTime)}
          </Text>
        </View>

        <View style={styles.slotInfo}>
          <View style={styles.slotDuration}>
            <Ionicons name="time-outline" size={14} color={isSelected ? '#fff' : COLORS.textTertiary} />
            <Text style={[styles.slotDurationText, isSelected && { color: '#fff' }]}>
              {slot.duration}m
            </Text>
          </View>

          <View style={[styles.slotScore, { backgroundColor: colors.bg }]}>
            <Text style={styles.slotScoreText}>{slot.score}%</Text>
          </View>
        </View>

        {slot.reason && (
          <Text style={[styles.slotReason, isSelected && { color: 'rgba(255,255,255,0.8)' }]}>
            {slot.reason}
          </Text>
        )}

        {isSelected && (
          <View style={styles.selectedCheck}>
            <Ionicons name="checkmark-circle" size={20} color="#fff" />
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ============================================
// DAY TIMELINE VIEW
// ============================================

interface DayTimelineProps {
  date: Date;
  events: CalendarEvent[];
  slots: TimeSlot[];
  onSlotSelect: (slot: TimeSlot) => void;
  selectedSlotId?: string;
}

function DayTimeline({ date, events, slots, onSlotSelect, selectedSlotId }: DayTimelineProps) {
  const formatDate = (d: Date) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  // Filter slots for this day
  const daySlots = slots.filter(
    (s) => s.startTime.toDateString() === date.toDateString()
  );

  return (
    <View style={styles.dayTimeline}>
      <Text style={styles.dayTitle}>{formatDate(date)}</Text>

      {/* Timeline visualization */}
      <View style={styles.timeline}>
        {HOURS.filter((h) => h >= 6 && h <= 22).map((hour) => {
          const hourSlots = daySlots.filter((s) => s.startTime.getHours() === hour);
          const hourEvents = events.filter(
            (e) =>
              e.startTime.toDateString() === date.toDateString() &&
              e.startTime.getHours() === hour
          );

          return (
            <View key={hour} style={styles.timelineHour}>
              <Text style={styles.timelineHourText}>
                {hour === 0 ? '12am' : hour < 12 ? `${hour}am` : hour === 12 ? '12pm' : `${hour - 12}pm`}
              </Text>
              <View style={styles.timelineBar}>
                {hourEvents.map((event) => (
                  <View
                    key={event.id}
                    style={[styles.timelineEvent, { backgroundColor: event.color || '#FF3B30' }]}
                  >
                    <Text style={styles.timelineEventText} numberOfLines={1}>
                      {event.title}
                    </Text>
                  </View>
                ))}
                {hourSlots.map((slot) => (
                  <TouchableOpacity
                    key={slot.id}
                    style={[
                      styles.timelineSlot,
                      {
                        backgroundColor:
                          slot.type === 'optimal'
                            ? '#34C759'
                            : slot.type === 'good'
                            ? '#0A84FF'
                            : '#8E8E93',
                      },
                      selectedSlotId === slot.id && styles.timelineSlotSelected,
                    ]}
                    onPress={() => onSlotSelect(slot)}
                  />
                ))}
              </View>
            </View>
          );
        })}
      </View>

      {/* Slot cards */}
      {daySlots.length > 0 && (
        <View style={styles.slotsContainer}>
          {daySlots.map((slot) => (
            <TimeSlotCard
              key={slot.id}
              slot={slot}
              onSelect={() => onSlotSelect(slot)}
              isSelected={selectedSlotId === slot.id}
            />
          ))}
        </View>
      )}

      {daySlots.length === 0 && (
        <View style={styles.noSlots}>
          <Text style={styles.noSlotsText}>No available focus slots</Text>
        </View>
      )}
    </View>
  );
}

// ============================================
// SUGGESTION CARD
// ============================================

interface SuggestionCardProps {
  suggestion: ScheduleSuggestion;
  onAccept: () => void;
}

function SuggestionCard({ suggestion, onAccept }: SuggestionCardProps) {
  const priorityColors = {
    high: '#FF3B30',
    medium: '#FF9500',
    low: '#34C759',
  };

  return (
    <View style={styles.suggestionCard}>
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.02)']}
        style={styles.suggestionGradient}
      >
        <View style={styles.suggestionHeader}>
          <View style={styles.suggestionIcon}>
            <Text style={styles.suggestionIconText}>{suggestion.icon}</Text>
          </View>
          <View style={styles.suggestionInfo}>
            <Text style={styles.suggestionTitle}>{suggestion.title}</Text>
            <Text style={styles.suggestionDescription}>{suggestion.description}</Text>
          </View>
          <View style={[styles.priorityBadge, { backgroundColor: priorityColors[suggestion.priority] }]}>
            <Text style={styles.priorityText}>{suggestion.priority}</Text>
          </View>
        </View>

        <View style={styles.suggestionSlots}>
          {suggestion.slots.slice(0, 3).map((slot, i) => (
            <View key={slot.id} style={styles.suggestionSlot}>
              <Text style={styles.suggestionSlotTime}>
                {slot.startTime.toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true,
                })}
              </Text>
              <View style={[styles.suggestionSlotScore, { backgroundColor: slot.type === 'optimal' ? '#34C759' : '#0A84FF' }]}>
                <Text style={styles.suggestionSlotScoreText}>{slot.score}%</Text>
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.acceptButton} onPress={onAccept}>
          <LinearGradient
            colors={[BRAND.blue, BRAND.pink]}
            style={styles.acceptGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Ionicons name="calendar" size={18} color="#fff" />
            <Text style={styles.acceptText}>Schedule {suggestion.duration}m Focus</Text>
          </LinearGradient>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
}

// ============================================
// WEEKLY HEATMAP
// ============================================

interface WeeklyHeatmapProps {
  data: number[][]; // 7 days x 24 hours, values 0-100
  onCellPress?: (day: number, hour: number) => void;
}

function WeeklyHeatmap({ data, onCellPress }: WeeklyHeatmapProps) {
  const getColor = (value: number) => {
    if (value >= 80) return '#34C759';
    if (value >= 60) return '#0A84FF';
    if (value >= 40) return '#5856D6';
    if (value >= 20) return '#AF52DE';
    return 'rgba(255,255,255,0.1)';
  };

  return (
    <View style={styles.heatmapContainer}>
      <Text style={styles.heatmapTitle}>Your Optimal Focus Times</Text>

      {/* Hour labels */}
      <View style={styles.heatmapHours}>
        <View style={{ width: 30 }} />
        {[6, 9, 12, 15, 18, 21].map((hour) => (
          <Text key={hour} style={styles.heatmapHourLabel}>
            {hour === 12 ? '12p' : hour < 12 ? `${hour}a` : `${hour - 12}p`}
          </Text>
        ))}
      </View>

      {/* Grid */}
      <View style={styles.heatmapGrid}>
        {DAYS.map((day, dayIndex) => (
          <View key={day} style={styles.heatmapRow}>
            <Text style={styles.heatmapDayLabel}>{day}</Text>
            <View style={styles.heatmapCells}>
              {HOURS.filter((h) => h >= 6 && h <= 22).map((hour) => (
                <TouchableOpacity
                  key={hour}
                  style={[
                    styles.heatmapCell,
                    { backgroundColor: getColor(data[dayIndex]?.[hour] || 0) },
                  ]}
                  onPress={() => onCellPress?.(dayIndex, hour)}
                />
              ))}
            </View>
          </View>
        ))}
      </View>

      {/* Legend */}
      <View style={styles.heatmapLegend}>
        <Text style={styles.heatmapLegendLabel}>Low</Text>
        {[0, 20, 40, 60, 80].map((value) => (
          <View
            key={value}
            style={[styles.heatmapLegendCell, { backgroundColor: getColor(value + 10) }]}
          />
        ))}
        <Text style={styles.heatmapLegendLabel}>High</Text>
      </View>
    </View>
  );
}

// ============================================
// AUTO-SCHEDULE SETTINGS
// ============================================

interface AutoScheduleSettingsProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  settings: {
    minDuration: number;
    maxSessionsPerDay: number;
    preferMorning: boolean;
    avoidMeetingDays: boolean;
    respectLunchTime: boolean;
  };
  onSettingsChange: (settings: any) => void;
}

function AutoScheduleSettings({
  enabled,
  onToggle,
  settings,
  onSettingsChange,
}: AutoScheduleSettingsProps) {
  return (
    <View style={styles.autoScheduleContainer}>
      <View style={styles.autoScheduleHeader}>
        <View>
          <Text style={styles.autoScheduleTitle}>Auto-Schedule Focus Time</Text>
          <Text style={styles.autoScheduleSubtitle}>
            AI automatically blocks focus time in your calendar
          </Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={onToggle}
          trackColor={{ false: COLORS.systemGray4, true: BRAND.blue }}
          thumbColor="#fff"
        />
      </View>

      {enabled && (
        <View style={styles.autoScheduleOptions}>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Minimum duration</Text>
            <View style={styles.settingPicker}>
              {[15, 25, 45, 60].map((mins) => (
                <TouchableOpacity
                  key={mins}
                  style={[
                    styles.settingOption,
                    settings.minDuration === mins && styles.settingOptionSelected,
                  ]}
                  onPress={() => onSettingsChange({ ...settings, minDuration: mins })}
                >
                  <Text
                    style={[
                      styles.settingOptionText,
                      settings.minDuration === mins && styles.settingOptionTextSelected,
                    ]}
                  >
                    {mins}m
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Max sessions per day</Text>
            <View style={styles.settingPicker}>
              {[1, 2, 3, 4].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={[
                    styles.settingOption,
                    settings.maxSessionsPerDay === num && styles.settingOptionSelected,
                  ]}
                  onPress={() => onSettingsChange({ ...settings, maxSessionsPerDay: num })}
                >
                  <Text
                    style={[
                      styles.settingOptionText,
                      settings.maxSessionsPerDay === num && styles.settingOptionTextSelected,
                    ]}
                  >
                    {num}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.toggleRow}>
            <Text style={styles.settingLabel}>Prefer morning slots</Text>
            <Switch
              value={settings.preferMorning}
              onValueChange={(v) => onSettingsChange({ ...settings, preferMorning: v })}
              trackColor={{ false: COLORS.systemGray4, true: BRAND.blue }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.toggleRow}>
            <Text style={styles.settingLabel}>Avoid meeting-heavy days</Text>
            <Switch
              value={settings.avoidMeetingDays}
              onValueChange={(v) => onSettingsChange({ ...settings, avoidMeetingDays: v })}
              trackColor={{ false: COLORS.systemGray4, true: BRAND.blue }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.toggleRow}>
            <Text style={styles.settingLabel}>Respect lunch time (12-1pm)</Text>
            <Switch
              value={settings.respectLunchTime}
              onValueChange={(v) => onSettingsChange({ ...settings, respectLunchTime: v })}
              trackColor={{ false: COLORS.systemGray4, true: BRAND.blue }}
              thumbColor="#fff"
            />
          </View>
        </View>
      )}
    </View>
  );
}

// ============================================
// MAIN SMART SCHEDULING SCREEN
// ============================================

interface SmartSchedulingScreenProps {
  onClose?: () => void;
  onScheduleSession: (slot: TimeSlot) => void;
}

export function SmartSchedulingScreen({ onClose, onScheduleSession }: SmartSchedulingScreenProps) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [autoScheduleEnabled, setAutoScheduleEnabled] = useState(false);
  const [autoScheduleSettings, setAutoScheduleSettings] = useState({
    minDuration: 25,
    maxSessionsPerDay: 2,
    preferMorning: true,
    avoidMeetingDays: true,
    respectLunchTime: true,
  });

  // Generate mock data
  const mockEvents: CalendarEvent[] = [
    {
      id: '1',
      title: 'Team Meeting',
      startTime: new Date(new Date().setHours(10, 0)),
      endTime: new Date(new Date().setHours(11, 0)),
      isAllDay: false,
      color: '#FF3B30',
    },
    {
      id: '2',
      title: 'Lunch',
      startTime: new Date(new Date().setHours(12, 0)),
      endTime: new Date(new Date().setHours(13, 0)),
      isAllDay: false,
      color: '#FF9500',
    },
  ];

  const mockSlots: TimeSlot[] = [
    {
      id: 's1',
      startTime: new Date(new Date().setHours(8, 0)),
      endTime: new Date(new Date().setHours(9, 30)),
      duration: 90,
      score: 95,
      type: 'optimal',
      reason: 'Your peak focus time based on history',
    },
    {
      id: 's2',
      startTime: new Date(new Date().setHours(14, 0)),
      endTime: new Date(new Date().setHours(15, 0)),
      duration: 60,
      score: 82,
      type: 'good',
      reason: 'Post-lunch recovery complete',
    },
    {
      id: 's3',
      startTime: new Date(new Date().setHours(16, 30)),
      endTime: new Date(new Date().setHours(17, 30)),
      duration: 60,
      score: 75,
      type: 'good',
      reason: 'Before end of day',
    },
  ];

  const mockSuggestions: ScheduleSuggestion[] = [
    {
      id: 'sug1',
      title: 'Deep Work Block',
      description: 'Based on your Focus DNA, morning is your peak time',
      slots: mockSlots.filter((s) => s.type === 'optimal'),
      duration: 90,
      priority: 'high',
      icon: '🎯',
    },
    {
      id: 'sug2',
      title: 'Quick Focus Session',
      description: 'Fit a Pomodoro before your next meeting',
      slots: mockSlots.filter((s) => s.type === 'good'),
      duration: 25,
      priority: 'medium',
      icon: '⚡',
    },
  ];

  // Generate heatmap data (mock)
  const heatmapData = useMemo(() => {
    return DAYS.map(() =>
      HOURS.map((hour) => {
        if (hour < 6 || hour > 22) return 0;
        if (hour >= 8 && hour <= 10) return 70 + Math.random() * 30;
        if (hour >= 14 && hour <= 16) return 50 + Math.random() * 30;
        return 20 + Math.random() * 30;
      })
    );
  }, []);

  const handleSchedule = () => {
    if (selectedSlot) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onScheduleSession(selectedSlot);
    }
  };

  // Generate dates for next 7 days
  const dates = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() + i);
      return date;
    });
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0a0a14', '#1a1a2e', '#0f3460']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.headerButton}>
            <Ionicons name="chevron-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Smart Scheduling</Text>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="settings-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* AI Suggestions */}
          <Text style={styles.sectionTitle}>AI Suggestions</Text>
          {mockSuggestions.map((suggestion) => (
            <SuggestionCard
              key={suggestion.id}
              suggestion={suggestion}
              onAccept={() => {
                if (suggestion.slots[0]) {
                  setSelectedSlot(suggestion.slots[0]);
                }
              }}
            />
          ))}

          {/* Weekly Heatmap */}
          <WeeklyHeatmap data={heatmapData} />

          {/* Date Selector */}
          <View style={styles.dateSelector}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {dates.map((date) => {
                const isSelected = date.toDateString() === selectedDate.toDateString();
                const isToday = date.toDateString() === new Date().toDateString();

                return (
                  <TouchableOpacity
                    key={date.toISOString()}
                    style={[styles.dateCard, isSelected && styles.dateCardSelected]}
                    onPress={() => setSelectedDate(date)}
                  >
                    <Text style={[styles.dateDayName, isSelected && styles.dateDayNameSelected]}>
                      {isToday ? 'Today' : DAYS[date.getDay()]}
                    </Text>
                    <Text style={[styles.dateNumber, isSelected && styles.dateNumberSelected]}>
                      {date.getDate()}
                    </Text>
                    {mockSlots.some((s) => s.startTime.toDateString() === date.toDateString() && s.type === 'optimal') && (
                      <View style={styles.dateIndicator} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Day Timeline */}
          <DayTimeline
            date={selectedDate}
            events={mockEvents}
            slots={mockSlots}
            onSlotSelect={setSelectedSlot}
            selectedSlotId={selectedSlot?.id}
          />

          {/* Auto-Schedule Settings */}
          <AutoScheduleSettings
            enabled={autoScheduleEnabled}
            onToggle={setAutoScheduleEnabled}
            settings={autoScheduleSettings}
            onSettingsChange={setAutoScheduleSettings}
          />
        </ScrollView>

        {/* Schedule Button */}
        {selectedSlot && (
          <View style={styles.scheduleButtonContainer}>
            <TouchableOpacity style={styles.scheduleButton} onPress={handleSchedule}>
              <LinearGradient
                colors={[BRAND.blue, BRAND.pink]}
                style={styles.scheduleGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Ionicons name="calendar" size={20} color="#fff" />
                <Text style={styles.scheduleText}>
                  Schedule {selectedSlot.duration}m Focus at{' '}
                  {selectedSlot.startTime.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true,
                  })}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </LinearGradient>
    </View>
  );
}

// ============================================
// COMPACT WIDGET
// ============================================

interface SmartSchedulingWidgetProps {
  nextOptimalSlot?: TimeSlot;
  onPress: () => void;
}

export function SmartSchedulingWidget({ nextOptimalSlot, onPress }: SmartSchedulingWidgetProps) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <LinearGradient
        colors={['#0f3460', '#1a1a2e']}
        style={styles.widget}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.widgetContent}>
          <View style={styles.widgetIcon}>
            <Ionicons name="calendar" size={24} color={BRAND.blue} />
          </View>
          <View style={styles.widgetInfo}>
            <Text style={styles.widgetTitle}>Smart Schedule</Text>
            {nextOptimalSlot ? (
              <Text style={styles.widgetSubtitle}>
                Optimal: {nextOptimalSlot.startTime.toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true,
                })} ({nextOptimalSlot.score}% score)
              </Text>
            ) : (
              <Text style={styles.widgetSubtitle}>Find your best focus times</Text>
            )}
          </View>
          <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.5)" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ============================================
// EXPORTS
// ============================================

export type { TimeSlot, CalendarEvent, ScheduleSuggestion };

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: Platform.select({ ios: 60, default: 40 }),
    paddingBottom: SPACING.md,
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 120,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },

  // Slot Card
  slotCard: {
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
    overflow: 'hidden',
  },
  slotGradient: {
    padding: SPACING.md,
  },
  slotTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  slotTimeText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  slotInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
  },
  slotDuration: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  slotDurationText: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
  },
  slotScore: {
    paddingVertical: 2,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  slotScoreText: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
    color: '#fff',
  },
  slotReason: {
    fontSize: FONT_SIZES.caption1,
    color: COLORS.textTertiary,
    marginTop: SPACING.sm,
  },
  selectedCheck: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
  },

  // Day Timeline
  dayTimeline: {
    marginTop: SPACING.lg,
  },
  dayTitle: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '600',
    color: '#fff',
    marginBottom: SPACING.md,
  },
  timeline: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  timelineHour: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
  },
  timelineHourText: {
    width: 40,
    fontSize: FONT_SIZES.caption2,
    color: 'rgba(255,255,255,0.4)',
  },
  timelineBar: {
    flex: 1,
    height: 24,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  timelineEvent: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xs,
  },
  timelineEventText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '500',
  },
  timelineSlot: {
    width: 8,
    height: '100%',
    marginHorizontal: 2,
    borderRadius: 2,
  },
  timelineSlotSelected: {
    width: 12,
    borderWidth: 2,
    borderColor: '#fff',
  },
  slotsContainer: {
    marginTop: SPACING.md,
  },
  noSlots: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  noSlotsText: {
    fontSize: FONT_SIZES.body,
    color: 'rgba(255,255,255,0.5)',
  },

  // Suggestion Card
  suggestionCard: {
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  suggestionGradient: {
    padding: SPACING.lg,
  },
  suggestionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  suggestionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  suggestionIconText: {
    fontSize: 24,
  },
  suggestionInfo: {
    flex: 1,
  },
  suggestionTitle: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
  },
  suggestionDescription: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.6)',
    marginTop: SPACING.xxs,
  },
  priorityBadge: {
    paddingVertical: 2,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  priorityText: {
    fontSize: FONT_SIZES.caption2,
    fontWeight: '600',
    color: '#fff',
    textTransform: 'uppercase',
  },
  suggestionSlots: {
    flexDirection: 'row',
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  suggestionSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.md,
    gap: SPACING.xs,
  },
  suggestionSlotTime: {
    fontSize: FONT_SIZES.caption1,
    color: '#fff',
  },
  suggestionSlotScore: {
    paddingVertical: 1,
    paddingHorizontal: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  suggestionSlotScoreText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  acceptButton: {
    marginTop: SPACING.md,
  },
  acceptGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    gap: SPACING.sm,
  },
  acceptText: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
  },

  // Heatmap
  heatmapContainer: {
    marginTop: SPACING.xl,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
  },
  heatmapTitle: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
    marginBottom: SPACING.md,
  },
  heatmapHours: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
    paddingLeft: 30,
  },
  heatmapHourLabel: {
    flex: 1,
    fontSize: FONT_SIZES.caption2,
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'center',
  },
  heatmapGrid: {
    gap: 3,
  },
  heatmapRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heatmapDayLabel: {
    width: 30,
    fontSize: FONT_SIZES.caption2,
    color: 'rgba(255,255,255,0.4)',
  },
  heatmapCells: {
    flex: 1,
    flexDirection: 'row',
    gap: 2,
  },
  heatmapCell: {
    flex: 1,
    height: 20,
    borderRadius: 2,
  },
  heatmapLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
    gap: SPACING.xs,
  },
  heatmapLegendLabel: {
    fontSize: FONT_SIZES.caption2,
    color: 'rgba(255,255,255,0.4)',
  },
  heatmapLegendCell: {
    width: 20,
    height: 12,
    borderRadius: 2,
  },

  // Date Selector
  dateSelector: {
    marginTop: SPACING.lg,
  },
  dateCard: {
    width: 60,
    height: 70,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  dateCardSelected: {
    backgroundColor: BRAND.blue,
  },
  dateDayName: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.6)',
  },
  dateDayNameSelected: {
    color: '#fff',
  },
  dateNumber: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: '#fff',
    marginTop: SPACING.xxs,
  },
  dateNumberSelected: {
    color: '#fff',
  },
  dateIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34C759',
    marginTop: SPACING.xs,
  },

  // Auto-Schedule
  autoScheduleContainer: {
    marginTop: SPACING.xl,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
  },
  autoScheduleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  autoScheduleTitle: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
  },
  autoScheduleSubtitle: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.5)',
    marginTop: SPACING.xxs,
  },
  autoScheduleOptions: {
    marginTop: SPACING.lg,
    gap: SPACING.md,
  },
  settingRow: {
    gap: SPACING.sm,
  },
  settingLabel: {
    fontSize: FONT_SIZES.subheadline,
    color: 'rgba(255,255,255,0.8)',
  },
  settingPicker: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  settingOption: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.md,
  },
  settingOptionSelected: {
    backgroundColor: BRAND.blue,
  },
  settingOptionText: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
  },
  settingOptionTextSelected: {
    color: '#fff',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  // Schedule Button
  scheduleButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SPACING.lg,
    paddingBottom: Platform.select({ ios: 40, default: 20 }),
    backgroundColor: 'rgba(10, 10, 20, 0.9)',
  },
  scheduleButton: {},
  scheduleGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    gap: SPACING.sm,
  },
  scheduleText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
  },

  // Widget
  widget: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.lg,
  },
  widgetContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  widgetIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 122, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  widgetInfo: {
    flex: 1,
  },
  widgetTitle: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
  },
  widgetSubtitle: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.6)',
    marginTop: SPACING.xxs,
  },
});
