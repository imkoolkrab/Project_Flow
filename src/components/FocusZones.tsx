// Focus Zones - Location-Based Auto Focus Triggers
// Premium geofencing feature for $99/year subscription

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
  Switch,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Path, Defs, RadialGradient, Stop } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

// ============================================================================
// TYPES
// ============================================================================

interface FocusZone {
  id: string;
  name: string;
  type: 'work' | 'home' | 'library' | 'cafe' | 'gym' | 'custom';
  address: string;
  latitude: number;
  longitude: number;
  radius: number; // meters
  enabled: boolean;
  autoStart: boolean;
  defaultDuration: number; // minutes
  notifyOnEnter: boolean;
  notifyOnExit: boolean;
  sessionsCompleted: number;
  totalFocusMinutes: number;
  quietMode: boolean;
  blockedApps: string[];
}

interface ZoneStats {
  totalZones: number;
  activeZones: number;
  sessionsToday: number;
  autoStarted: number;
}

interface ZoneActivity {
  id: string;
  zoneId: string;
  zoneName: string;
  action: 'entered' | 'exited' | 'session_started' | 'session_completed';
  timestamp: Date;
  duration?: number;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const ZONE_TYPES = [
  { id: 'work', name: 'Office', icon: 'briefcase', color: '#6366F1' },
  { id: 'home', name: 'Home', icon: 'home', color: '#10B981' },
  { id: 'library', name: 'Library', icon: 'library', color: '#8B5CF6' },
  { id: 'cafe', name: 'Cafe', icon: 'cafe', color: '#F59E0B' },
  { id: 'gym', name: 'Gym', icon: 'fitness', color: '#EF4444' },
  { id: 'custom', name: 'Custom', icon: 'location', color: '#06B6D4' },
];

const RADIUS_OPTIONS = [
  { value: 50, label: '50m', description: 'Very precise' },
  { value: 100, label: '100m', description: 'Precise' },
  { value: 200, label: '200m', description: 'Standard' },
  { value: 500, label: '500m', description: 'Wide area' },
];

// ============================================================================
// MOCK DATA
// ============================================================================

const generateMockZones = (): FocusZone[] => [
  {
    id: '1',
    name: 'Office HQ',
    type: 'work',
    address: '123 Market St, San Francisco, CA',
    latitude: 37.7749,
    longitude: -122.4194,
    radius: 100,
    enabled: true,
    autoStart: true,
    defaultDuration: 45,
    notifyOnEnter: true,
    notifyOnExit: false,
    sessionsCompleted: 47,
    totalFocusMinutes: 2115,
    quietMode: true,
    blockedApps: ['social', 'entertainment'],
  },
  {
    id: '2',
    name: 'Home Office',
    type: 'home',
    address: '456 Oak Ave, San Francisco, CA',
    latitude: 37.7849,
    longitude: -122.4094,
    radius: 50,
    enabled: true,
    autoStart: false,
    defaultDuration: 30,
    notifyOnEnter: true,
    notifyOnExit: true,
    sessionsCompleted: 23,
    totalFocusMinutes: 690,
    quietMode: false,
    blockedApps: ['social'],
  },
  {
    id: '3',
    name: 'Public Library',
    type: 'library',
    address: '100 Larkin St, San Francisco, CA',
    latitude: 37.7785,
    longitude: -122.4156,
    radius: 200,
    enabled: true,
    autoStart: true,
    defaultDuration: 60,
    notifyOnEnter: true,
    notifyOnExit: false,
    sessionsCompleted: 12,
    totalFocusMinutes: 720,
    quietMode: true,
    blockedApps: ['social', 'entertainment', 'games'],
  },
];

const generateMockActivity = (): ZoneActivity[] => [
  {
    id: '1',
    zoneId: '1',
    zoneName: 'Office HQ',
    action: 'session_completed',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    duration: 45,
  },
  {
    id: '2',
    zoneId: '1',
    zoneName: 'Office HQ',
    action: 'entered',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
  },
  {
    id: '3',
    zoneId: '2',
    zoneName: 'Home Office',
    action: 'exited',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
  },
];

// ============================================================================
// COMPONENTS
// ============================================================================

const ZoneMapVisualization: React.FC<{ zone: FocusZone }> = ({ zone }) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    if (zone.enabled) {
      Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.2,
              duration: 1500,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 1500,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(opacityAnim, {
              toValue: 0.3,
              duration: 1500,
              useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
              toValue: 0.6,
              duration: 1500,
              useNativeDriver: true,
            }),
          ]),
        ])
      ).start();
    }
  }, [zone.enabled]);

  const zoneType = ZONE_TYPES.find((t) => t.id === zone.type) || ZONE_TYPES[5];

  return (
    <View style={styles.mapVisualization}>
      <Svg width={100} height={100}>
        <Defs>
          <RadialGradient id="zoneGradient" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={zoneType.color} stopOpacity="0.4" />
            <Stop offset="100%" stopColor={zoneType.color} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={50} cy={50} r={45} fill="url(#zoneGradient)" />
        <Circle
          cx={50}
          cy={50}
          r={30}
          fill="none"
          stroke={zoneType.color}
          strokeWidth={2}
          strokeDasharray="4,4"
          opacity={0.5}
        />
      </Svg>
      <Animated.View
        style={[
          styles.zonePulse,
          {
            backgroundColor: zoneType.color,
            transform: [{ scale: pulseAnim }],
            opacity: opacityAnim,
          },
        ]}
      />
      <View style={[styles.zoneCenter, { backgroundColor: zoneType.color }]}>
        <Ionicons name={zoneType.icon as any} size={20} color="#fff" />
      </View>
    </View>
  );
};

const ZoneCard: React.FC<{
  zone: FocusZone;
  onPress: () => void;
  onToggle: (enabled: boolean) => void;
}> = ({ zone, onPress, onToggle }) => {
  const zoneType = ZONE_TYPES.find((t) => t.id === zone.type) || ZONE_TYPES[5];

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <LinearGradient
        colors={[
          zone.enabled ? `${zoneType.color}15` : 'rgba(255,255,255,0.05)',
          zone.enabled ? `${zoneType.color}05` : 'rgba(255,255,255,0.02)',
        ]}
        style={styles.zoneCard}
      >
        <View style={styles.zoneCardHeader}>
          <View style={[styles.zoneIcon, { backgroundColor: `${zoneType.color}20` }]}>
            <Ionicons name={zoneType.icon as any} size={24} color={zoneType.color} />
          </View>
          <View style={styles.zoneInfo}>
            <Text style={styles.zoneName}>{zone.name}</Text>
            <Text style={styles.zoneAddress} numberOfLines={1}>{zone.address}</Text>
          </View>
          <Switch
            value={zone.enabled}
            onValueChange={(value) => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onToggle(value);
            }}
            trackColor={{ false: '#374151', true: `${zoneType.color}50` }}
            thumbColor={zone.enabled ? zoneType.color : '#9CA3AF'}
          />
        </View>

        <View style={styles.zoneStats}>
          <View style={styles.zoneStat}>
            <Ionicons name="radio-button-on" size={14} color={zone.enabled ? '#10B981' : '#6B7280'} />
            <Text style={styles.zoneStatText}>
              {zone.enabled ? 'Active' : 'Inactive'}
            </Text>
          </View>
          <View style={styles.zoneStat}>
            <Ionicons name="navigate" size={14} color="rgba(255,255,255,0.5)" />
            <Text style={styles.zoneStatText}>{zone.radius}m radius</Text>
          </View>
          <View style={styles.zoneStat}>
            <Ionicons name="time" size={14} color="rgba(255,255,255,0.5)" />
            <Text style={styles.zoneStatText}>{zone.defaultDuration}min</Text>
          </View>
        </View>

        <View style={styles.zoneFeatures}>
          {zone.autoStart && (
            <View style={[styles.featureTag, { backgroundColor: 'rgba(16, 185, 129, 0.2)' }]}>
              <Ionicons name="flash" size={12} color="#10B981" />
              <Text style={[styles.featureTagText, { color: '#10B981' }]}>Auto-start</Text>
            </View>
          )}
          {zone.quietMode && (
            <View style={[styles.featureTag, { backgroundColor: 'rgba(139, 92, 246, 0.2)' }]}>
              <Ionicons name="volume-mute" size={12} color="#8B5CF6" />
              <Text style={[styles.featureTagText, { color: '#8B5CF6' }]}>Quiet</Text>
            </View>
          )}
          {zone.blockedApps.length > 0 && (
            <View style={[styles.featureTag, { backgroundColor: 'rgba(239, 68, 68, 0.2)' }]}>
              <Ionicons name="ban" size={12} color="#EF4444" />
              <Text style={[styles.featureTagText, { color: '#EF4444' }]}>
                {zone.blockedApps.length} blocked
              </Text>
            </View>
          )}
        </View>

        <View style={styles.zoneFooter}>
          <Text style={styles.zoneFooterText}>
            {zone.sessionsCompleted} sessions • {Math.floor(zone.totalFocusMinutes / 60)}h focused
          </Text>
          <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.4)" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const ActivityItem: React.FC<{ activity: ZoneActivity }> = ({ activity }) => {
  const getActivityIcon = (): { icon: string; color: string } => {
    switch (activity.action) {
      case 'entered':
        return { icon: 'enter', color: '#10B981' };
      case 'exited':
        return { icon: 'exit', color: '#F59E0B' };
      case 'session_started':
        return { icon: 'play', color: '#6366F1' };
      case 'session_completed':
        return { icon: 'checkmark-circle', color: '#10B981' };
      default:
        return { icon: 'location', color: '#8B5CF6' };
    }
  };

  const getActivityText = (): string => {
    switch (activity.action) {
      case 'entered':
        return `Entered ${activity.zoneName}`;
      case 'exited':
        return `Left ${activity.zoneName}`;
      case 'session_started':
        return `Started focus at ${activity.zoneName}`;
      case 'session_completed':
        return `Completed ${activity.duration}min at ${activity.zoneName}`;
      default:
        return activity.action;
    }
  };

  const formatTime = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (60 * 60 * 1000));

    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  const { icon, color } = getActivityIcon();

  return (
    <View style={styles.activityItem}>
      <View style={[styles.activityIcon, { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon as any} size={16} color={color} />
      </View>
      <View style={styles.activityContent}>
        <Text style={styles.activityText}>{getActivityText()}</Text>
        <Text style={styles.activityTime}>{formatTime(activity.timestamp)}</Text>
      </View>
    </View>
  );
};

// ============================================================================
// ZONE EDITOR MODAL
// ============================================================================

const ZoneEditorModal: React.FC<{
  zone: FocusZone | null;
  visible: boolean;
  onClose: () => void;
  onSave: (zone: FocusZone) => void;
  onDelete?: () => void;
}> = ({ zone, visible, onClose, onSave, onDelete }) => {
  const [editedZone, setEditedZone] = useState<FocusZone | null>(zone);

  useEffect(() => {
    setEditedZone(zone);
  }, [zone]);

  if (!editedZone) return null;

  const zoneType = ZONE_TYPES.find((t) => t.id === editedZone.type) || ZONE_TYPES[5];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <BlurView intensity={20} style={styles.modalOverlay}>
        <View style={styles.editorModal}>
          <LinearGradient
            colors={['#1E1B4B', '#0F172A']}
            style={styles.editorContent}
          >
            {/* Header */}
            <View style={styles.editorHeader}>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.editorCancel}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.editorTitle}>Edit Zone</Text>
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  onSave(editedZone);
                }}
              >
                <Text style={styles.editorSave}>Save</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Zone visualization */}
              <View style={styles.editorVisualization}>
                <ZoneMapVisualization zone={editedZone} />
              </View>

              {/* Name input */}
              <View style={styles.editorSection}>
                <Text style={styles.editorLabel}>Zone Name</Text>
                <TextInput
                  style={styles.editorInput}
                  value={editedZone.name}
                  onChangeText={(name) => setEditedZone({ ...editedZone, name })}
                  placeholder="Enter zone name"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                />
              </View>

              {/* Zone type */}
              <View style={styles.editorSection}>
                <Text style={styles.editorLabel}>Zone Type</Text>
                <View style={styles.typeGrid}>
                  {ZONE_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type.id}
                      style={[
                        styles.typeOption,
                        editedZone.type === type.id && { backgroundColor: `${type.color}20` },
                      ]}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setEditedZone({ ...editedZone, type: type.id as any });
                      }}
                    >
                      <Ionicons
                        name={type.icon as any}
                        size={20}
                        color={editedZone.type === type.id ? type.color : 'rgba(255,255,255,0.5)'}
                      />
                      <Text
                        style={[
                          styles.typeOptionText,
                          editedZone.type === type.id && { color: type.color },
                        ]}
                      >
                        {type.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Radius */}
              <View style={styles.editorSection}>
                <Text style={styles.editorLabel}>Detection Radius</Text>
                <View style={styles.radiusOptions}>
                  {RADIUS_OPTIONS.map((option) => (
                    <TouchableOpacity
                      key={option.value}
                      style={[
                        styles.radiusOption,
                        editedZone.radius === option.value && styles.radiusOptionSelected,
                      ]}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setEditedZone({ ...editedZone, radius: option.value });
                      }}
                    >
                      <Text
                        style={[
                          styles.radiusValue,
                          editedZone.radius === option.value && styles.radiusValueSelected,
                        ]}
                      >
                        {option.label}
                      </Text>
                      <Text style={styles.radiusDesc}>{option.description}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Default duration */}
              <View style={styles.editorSection}>
                <Text style={styles.editorLabel}>Default Session Duration</Text>
                <View style={styles.durationOptions}>
                  {[15, 25, 30, 45, 60, 90].map((duration) => (
                    <TouchableOpacity
                      key={duration}
                      style={[
                        styles.durationOption,
                        editedZone.defaultDuration === duration && styles.durationOptionSelected,
                      ]}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setEditedZone({ ...editedZone, defaultDuration: duration });
                      }}
                    >
                      <Text
                        style={[
                          styles.durationText,
                          editedZone.defaultDuration === duration && styles.durationTextSelected,
                        ]}
                      >
                        {duration}m
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Settings toggles */}
              <View style={styles.editorSection}>
                <Text style={styles.editorLabel}>Automation</Text>

                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    <Ionicons name="flash" size={20} color="#10B981" />
                    <View style={styles.settingText}>
                      <Text style={styles.settingTitle}>Auto-start Focus</Text>
                      <Text style={styles.settingDesc}>Begin session when entering</Text>
                    </View>
                  </View>
                  <Switch
                    value={editedZone.autoStart}
                    onValueChange={(autoStart) => setEditedZone({ ...editedZone, autoStart })}
                    trackColor={{ false: '#374151', true: '#10B98150' }}
                    thumbColor={editedZone.autoStart ? '#10B981' : '#9CA3AF'}
                  />
                </View>

                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    <Ionicons name="volume-mute" size={20} color="#8B5CF6" />
                    <View style={styles.settingText}>
                      <Text style={styles.settingTitle}>Quiet Mode</Text>
                      <Text style={styles.settingDesc}>Silence notifications</Text>
                    </View>
                  </View>
                  <Switch
                    value={editedZone.quietMode}
                    onValueChange={(quietMode) => setEditedZone({ ...editedZone, quietMode })}
                    trackColor={{ false: '#374151', true: '#8B5CF650' }}
                    thumbColor={editedZone.quietMode ? '#8B5CF6' : '#9CA3AF'}
                  />
                </View>

                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    <Ionicons name="notifications" size={20} color="#F59E0B" />
                    <View style={styles.settingText}>
                      <Text style={styles.settingTitle}>Entry Notification</Text>
                      <Text style={styles.settingDesc}>Alert when arriving</Text>
                    </View>
                  </View>
                  <Switch
                    value={editedZone.notifyOnEnter}
                    onValueChange={(notifyOnEnter) => setEditedZone({ ...editedZone, notifyOnEnter })}
                    trackColor={{ false: '#374151', true: '#F59E0B50' }}
                    thumbColor={editedZone.notifyOnEnter ? '#F59E0B' : '#9CA3AF'}
                  />
                </View>
              </View>

              {/* Delete button */}
              {onDelete && (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                    onDelete();
                  }}
                >
                  <Ionicons name="trash" size={18} color="#EF4444" />
                  <Text style={styles.deleteButtonText}>Delete Zone</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          </LinearGradient>
        </View>
      </BlurView>
    </Modal>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const FocusZonesScreen: React.FC<{
  onBack?: () => void;
}> = ({ onBack }) => {
  const [zones, setZones] = useState<FocusZone[]>(generateMockZones);
  const [activity, setActivity] = useState<ZoneActivity[]>(generateMockActivity);
  const [selectedZone, setSelectedZone] = useState<FocusZone | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [activeTab, setActiveTab] = useState<'zones' | 'activity'>('zones');

  const stats: ZoneStats = {
    totalZones: zones.length,
    activeZones: zones.filter((z) => z.enabled).length,
    sessionsToday: activity.filter((a) => a.action === 'session_completed').length,
    autoStarted: zones.filter((z) => z.autoStart).length,
  };

  const handleToggleZone = (zoneId: string, enabled: boolean) => {
    setZones(zones.map((z) => (z.id === zoneId ? { ...z, enabled } : z)));
  };

  const handleSaveZone = (zone: FocusZone) => {
    setZones(zones.map((z) => (z.id === zone.id ? zone : z)));
    setShowEditor(false);
    setSelectedZone(null);
  };

  const handleDeleteZone = () => {
    if (selectedZone) {
      setZones(zones.filter((z) => z.id !== selectedZone.id));
      setShowEditor(false);
      setSelectedZone(null);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0F172A', '#1E1B4B', '#0F172A']}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <View style={styles.header}>
        {onBack && (
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        )}
        <View>
          <Text style={styles.headerTitle}>Focus Zones</Text>
          <Text style={styles.headerSubtitle}>Location-based triggers</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            // Would open location picker in real app
          }}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Stats banner */}
      <View style={styles.statsBanner}>
        <LinearGradient
          colors={['rgba(99, 102, 241, 0.15)', 'rgba(139, 92, 246, 0.08)']}
          style={styles.statsBannerGradient}
        >
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.totalZones}</Text>
            <Text style={styles.statLabel}>Zones</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.activeZones}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.sessionsToday}</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.autoStarted}</Text>
            <Text style={styles.statLabel}>Auto</Text>
          </View>
        </LinearGradient>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {[
          { id: 'zones', label: 'My Zones', icon: 'location' },
          { id: 'activity', label: 'Activity', icon: 'time' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.tabActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveTab(tab.id as any);
            }}
          >
            <Ionicons
              name={tab.icon as any}
              size={18}
              color={activeTab === tab.id ? '#8B5CF6' : 'rgba(255,255,255,0.5)'}
            />
            <Text style={[styles.tabLabel, activeTab === tab.id && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'zones' && (
          <>
            {/* How it works */}
            <View style={styles.infoCard}>
              <LinearGradient
                colors={['rgba(16, 185, 129, 0.15)', 'rgba(16, 185, 129, 0.05)']}
                style={styles.infoCardGradient}
              >
                <Ionicons name="information-circle" size={24} color="#10B981" />
                <Text style={styles.infoText}>
                  Focus Zones automatically trigger focus sessions when you arrive at saved locations.
                </Text>
              </LinearGradient>
            </View>

            {/* Zone cards */}
            {zones.map((zone) => (
              <ZoneCard
                key={zone.id}
                zone={zone}
                onPress={() => {
                  setSelectedZone(zone);
                  setShowEditor(true);
                }}
                onToggle={(enabled) => handleToggleZone(zone.id, enabled)}
              />
            ))}

            {zones.length === 0 && (
              <View style={styles.emptyState}>
                <LinearGradient
                  colors={['rgba(99, 102, 241, 0.2)', 'rgba(139, 92, 246, 0.1)']}
                  style={styles.emptyStateIcon}
                >
                  <Ionicons name="location" size={48} color="#8B5CF6" />
                </LinearGradient>
                <Text style={styles.emptyStateTitle}>No Focus Zones</Text>
                <Text style={styles.emptyStateText}>
                  Add locations where you want to automatically start focus sessions
                </Text>
              </View>
            )}
          </>
        )}

        {activeTab === 'activity' && (
          <>
            {activity.length > 0 ? (
              <View style={styles.activityList}>
                {activity.map((item) => (
                  <ActivityItem key={item.id} activity={item} />
                ))}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <LinearGradient
                  colors={['rgba(99, 102, 241, 0.2)', 'rgba(139, 92, 246, 0.1)']}
                  style={styles.emptyStateIcon}
                >
                  <Ionicons name="time" size={48} color="#8B5CF6" />
                </LinearGradient>
                <Text style={styles.emptyStateTitle}>No Activity Yet</Text>
                <Text style={styles.emptyStateText}>
                  Zone activity will appear here when you enter or exit focus zones
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Editor modal */}
      <ZoneEditorModal
        zone={selectedZone}
        visible={showEditor}
        onClose={() => {
          setShowEditor(false);
          setSelectedZone(null);
        }}
        onSave={handleSaveZone}
        onDelete={handleDeleteZone}
      />
    </View>
  );
};

// ============================================================================
// WIDGET
// ============================================================================

export const FocusZonesWidget: React.FC<{
  currentZone?: FocusZone;
  onPress?: () => void;
}> = ({ currentZone, onPress }) => {
  return (
    <TouchableOpacity onPress={onPress}>
      <LinearGradient
        colors={['rgba(99, 102, 241, 0.15)', 'rgba(139, 92, 246, 0.08)']}
        style={styles.widgetContainer}
      >
        <View style={styles.widgetHeader}>
          <View style={styles.widgetIcon}>
            <Ionicons name="location" size={20} color="#8B5CF6" />
          </View>
          <Text style={styles.widgetTitle}>Focus Zones</Text>
          <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.5)" />
        </View>

        {currentZone ? (
          <View style={styles.widgetZone}>
            <View style={[styles.widgetZoneStatus, { backgroundColor: '#10B981' }]} />
            <View style={styles.widgetZoneInfo}>
              <Text style={styles.widgetZoneName}>{currentZone.name}</Text>
              <Text style={styles.widgetZoneStatus2}>Currently in zone</Text>
            </View>
            {currentZone.autoStart && (
              <View style={styles.widgetAutoTag}>
                <Ionicons name="flash" size={12} color="#10B981" />
                <Text style={styles.widgetAutoText}>Auto</Text>
              </View>
            )}
          </View>
        ) : (
          <Text style={styles.widgetEmptyText}>Not in any focus zone</Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

// ============================================================================
// EXPORTS
// ============================================================================

export {
  generateMockZones,
  generateMockActivity,
  ZONE_TYPES,
  RADIUS_OPTIONS,
};

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
    gap: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    flex: 1,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Stats banner
  statsBanner: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  statsBannerGradient: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },

  // Tabs
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  tabActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.5)',
  },
  tabLabelActive: {
    color: '#8B5CF6',
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },

  // Info card
  infoCard: {
    marginBottom: 20,
  },
  infoCardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 16,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 20,
  },

  // Map visualization
  mapVisualization: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zonePulse: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  zoneCenter: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Zone card
  zoneCard: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
  },
  zoneCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  zoneIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoneInfo: {
    flex: 1,
  },
  zoneName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  zoneAddress: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 2,
  },
  zoneStats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  zoneStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  zoneStatText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
  },
  zoneFeatures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  featureTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  featureTagText: {
    fontSize: 12,
    fontWeight: '500',
  },
  zoneFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  zoneFooterText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
  },

  // Activity
  activityList: {
    gap: 12,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 14,
    borderRadius: 12,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    color: '#fff',
  },
  activityTime: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 2,
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyStateIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    maxWidth: 280,
  },

  // Editor modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  editorModal: {
    maxHeight: height * 0.9,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  editorContent: {
    padding: 20,
    paddingBottom: 40,
  },
  editorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  editorCancel: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
  },
  editorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  editorSave: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8B5CF6',
  },
  editorVisualization: {
    alignItems: 'center',
    marginBottom: 24,
  },
  editorSection: {
    marginBottom: 24,
  },
  editorLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 12,
  },
  editorInput: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#fff',
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  typeOption: {
    width: (width - 60) / 3,
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    gap: 6,
  },
  typeOptionText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
  },
  radiusOptions: {
    flexDirection: 'row',
    gap: 10,
  },
  radiusOption: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  radiusOptionSelected: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    borderColor: '#8B5CF6',
  },
  radiusValue: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  radiusValueSelected: {
    color: '#8B5CF6',
  },
  radiusDesc: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 2,
  },
  durationOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  durationOption: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  durationOptionSelected: {
    backgroundColor: '#8B5CF6',
  },
  durationText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  durationTextSelected: {
    color: '#fff',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingText: {},
  settingTitle: {
    fontSize: 15,
    color: '#fff',
  },
  settingDesc: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 2,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EF4444',
    marginTop: 20,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
  },

  // Widget
  widgetContainer: {
    borderRadius: 16,
    padding: 16,
  },
  widgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  widgetIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  widgetTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  widgetZone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  widgetZoneStatus: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  widgetZoneInfo: {
    flex: 1,
  },
  widgetZoneName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  widgetZoneStatus2: {
    fontSize: 12,
    color: '#10B981',
  },
  widgetAutoTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  widgetAutoText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#10B981',
  },
  widgetEmptyText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
  },
});

export default FocusZonesScreen;
