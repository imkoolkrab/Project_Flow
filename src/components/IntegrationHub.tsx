/**
 * Integration Ecosystem Hub
 * Connect Flow with your favorite tools
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Modal,
  Linking,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// ============================================
// TYPES
// ============================================

export interface Integration {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: IntegrationCategory;
  connected: boolean;
  premium: boolean;
  features: string[];
  color: string;
  comingSoon?: boolean;
}

export type IntegrationCategory =
  | 'calendar'
  | 'productivity'
  | 'health'
  | 'music'
  | 'automation'
  | 'communication'
  | 'analytics';

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: 'focus' | 'meeting' | 'break' | 'personal';
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artist: string;
  albumArt: string;
  duration: number;
}

export interface HealthData {
  steps: number;
  heartRate: number;
  sleepHours: number;
  stressLevel: number;
}

// ============================================
// INTEGRATIONS DATA
// ============================================

export const INTEGRATIONS: Integration[] = [
  // Calendar
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    description: 'Auto-block focus time & sync sessions',
    icon: '📅',
    category: 'calendar',
    connected: false,
    premium: false,
    features: ['Auto-block focus time', 'Sync sessions', 'Smart scheduling', 'Meeting detection'],
    color: '#4285F4',
  },
  {
    id: 'apple-calendar',
    name: 'Apple Calendar',
    description: 'Seamless iOS calendar integration',
    icon: '🗓️',
    category: 'calendar',
    connected: false,
    premium: false,
    features: ['Focus time blocks', 'Session history', 'Siri shortcuts', 'Widget support'],
    color: '#FF3B30',
  },
  {
    id: 'outlook',
    name: 'Outlook Calendar',
    description: 'Microsoft 365 calendar sync',
    icon: '📆',
    category: 'calendar',
    connected: false,
    premium: false,
    features: ['Work calendar sync', 'Meeting conflicts', 'Focus time suggestions'],
    color: '#0078D4',
  },
  // Productivity
  {
    id: 'notion',
    name: 'Notion',
    description: 'Track focus sessions in your workspace',
    icon: '📝',
    category: 'productivity',
    connected: false,
    premium: true,
    features: ['Session logging', 'Progress database', 'Daily journals', 'Goal tracking'],
    color: '#000000',
  },
  {
    id: 'todoist',
    name: 'Todoist',
    description: 'Focus on specific tasks',
    icon: '✅',
    category: 'productivity',
    connected: false,
    premium: false,
    features: ['Task-focused sessions', 'Auto-complete tasks', 'Priority sync', 'Project tracking'],
    color: '#E44332',
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    description: 'Sync notes & focus insights',
    icon: '🔮',
    category: 'productivity',
    connected: false,
    premium: true,
    features: ['Daily notes', 'Focus reflections', 'Graph connections', 'Templates'],
    color: '#7C3AED',
  },
  {
    id: 'linear',
    name: 'Linear',
    description: 'Track work with focus sessions',
    icon: '🎯',
    category: 'productivity',
    connected: false,
    premium: true,
    features: ['Issue-linked sessions', 'Time tracking', 'Sprint insights', 'Team sync'],
    color: '#5E6AD2',
  },
  // Health
  {
    id: 'apple-health',
    name: 'Apple Health',
    description: 'Mindful minutes & wellness sync',
    icon: '❤️',
    category: 'health',
    connected: false,
    premium: false,
    features: ['Mindful minutes', 'Heart rate during focus', 'Sleep correlation', 'Activity reminders'],
    color: '#FF2D55',
  },
  {
    id: 'google-fit',
    name: 'Google Fit',
    description: 'Android health integration',
    icon: '💚',
    category: 'health',
    connected: false,
    premium: false,
    features: ['Activity tracking', 'Stress monitoring', 'Sleep data', 'Movement reminders'],
    color: '#4CAF50',
  },
  {
    id: 'oura',
    name: 'Oura Ring',
    description: 'Optimal focus based on readiness',
    icon: '💍',
    category: 'health',
    connected: false,
    premium: true,
    features: ['Readiness-based suggestions', 'Sleep quality insights', 'Recovery tracking', 'HRV monitoring'],
    color: '#1F1F1F',
  },
  {
    id: 'whoop',
    name: 'WHOOP',
    description: 'Strain-optimized focus sessions',
    icon: '⌚',
    category: 'health',
    connected: false,
    premium: true,
    features: ['Strain tracking', 'Recovery insights', 'Sleep analysis', 'Optimal windows'],
    color: '#00BCD4',
  },
  // Music
  {
    id: 'spotify',
    name: 'Spotify',
    description: 'Focus playlists & music sync',
    icon: '🎵',
    category: 'music',
    connected: false,
    premium: false,
    features: ['Focus playlists', 'Auto-play on session', 'Mood-based music', 'Listening stats'],
    color: '#1DB954',
  },
  {
    id: 'apple-music',
    name: 'Apple Music',
    description: 'Seamless music integration',
    icon: '🎶',
    category: 'music',
    connected: false,
    premium: false,
    features: ['Focus stations', 'Session playlists', 'Spatial audio', 'Lossless quality'],
    color: '#FA243C',
  },
  {
    id: 'brain-fm',
    name: 'Brain.fm',
    description: 'AI-generated focus music',
    icon: '🧠',
    category: 'music',
    connected: false,
    premium: true,
    features: ['Neural phase locking', 'Scientifically-designed', 'Focus enhancement', 'Relaxation tracks'],
    color: '#6366F1',
  },
  // Automation
  {
    id: 'shortcuts',
    name: 'Apple Shortcuts',
    description: 'Automate your focus routine',
    icon: '⚡',
    category: 'automation',
    connected: false,
    premium: false,
    features: ['Focus automations', 'DND triggers', 'App blocking', 'Custom workflows'],
    color: '#FF3B30',
  },
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Connect 5000+ apps',
    icon: '🔗',
    category: 'automation',
    connected: false,
    premium: true,
    features: ['Session webhooks', 'Custom triggers', 'Data exports', 'Team workflows'],
    color: '#FF4A00',
  },
  {
    id: 'ifttt',
    name: 'IFTTT',
    description: 'Simple automation recipes',
    icon: '🔌',
    category: 'automation',
    connected: false,
    premium: false,
    features: ['Smart home control', 'Notification triggers', 'Light automation', 'Device control'],
    color: '#000000',
  },
  // Communication
  {
    id: 'slack',
    name: 'Slack',
    description: 'Auto-status & focus mode',
    icon: '💬',
    category: 'communication',
    connected: false,
    premium: false,
    features: ['Auto-status updates', 'DND during focus', 'Team visibility', 'Channel muting'],
    color: '#4A154B',
  },
  {
    id: 'discord',
    name: 'Discord',
    description: 'Focus status for communities',
    icon: '🎮',
    category: 'communication',
    connected: false,
    premium: false,
    features: ['Rich presence', 'Status updates', 'Focus rooms', 'Bot integration'],
    color: '#5865F2',
  },
  // Analytics
  {
    id: 'rescuetime',
    name: 'RescueTime',
    description: 'Deep productivity insights',
    icon: '📊',
    category: 'analytics',
    connected: false,
    premium: true,
    features: ['Screen time sync', 'Productivity scoring', 'App usage', 'Weekly reports'],
    color: '#009688',
  },
  {
    id: 'toggl',
    name: 'Toggl Track',
    description: 'Professional time tracking',
    icon: '⏱️',
    category: 'analytics',
    connected: false,
    premium: true,
    features: ['Time entries', 'Project tracking', 'Client billing', 'Reports'],
    color: '#E57CD8',
  },
];

const CATEGORY_INFO: Record<IntegrationCategory, { name: string; icon: string }> = {
  calendar: { name: 'Calendars', icon: 'calendar' },
  productivity: { name: 'Productivity', icon: 'apps' },
  health: { name: 'Health & Fitness', icon: 'heart' },
  music: { name: 'Music', icon: 'musical-notes' },
  automation: { name: 'Automation', icon: 'flash' },
  communication: { name: 'Communication', icon: 'chatbubbles' },
  analytics: { name: 'Analytics', icon: 'analytics' },
};

// ============================================
// INTEGRATION CARD
// ============================================

interface IntegrationCardProps {
  integration: Integration;
  onConnect: (integration: Integration) => void;
  onDisconnect: (integration: Integration) => void;
  onViewDetails: (integration: Integration) => void;
}

export const IntegrationCard: React.FC<IntegrationCardProps> = ({
  integration,
  onConnect,
  onDisconnect,
  onViewDetails,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.integrationCard,
        integration.connected && styles.integrationCardConnected,
      ]}
      onPress={() => onViewDetails(integration)}
      disabled={integration.comingSoon}
    >
      <View style={styles.integrationHeader}>
        <View style={[styles.integrationIcon, { backgroundColor: `${integration.color}20` }]}>
          <Text style={styles.integrationIconText}>{integration.icon}</Text>
        </View>
        <View style={styles.integrationInfo}>
          <View style={styles.integrationTitleRow}>
            <Text style={styles.integrationName}>{integration.name}</Text>
            {integration.premium && (
              <View style={styles.premiumBadge}>
                <Text style={styles.premiumBadgeText}>PRO</Text>
              </View>
            )}
          </View>
          <Text style={styles.integrationDescription} numberOfLines={2}>
            {integration.description}
          </Text>
        </View>
      </View>

      {integration.comingSoon ? (
        <View style={styles.comingSoonBadge}>
          <Text style={styles.comingSoonText}>Coming Soon</Text>
        </View>
      ) : (
        <Switch
          value={integration.connected}
          onValueChange={(value) => value ? onConnect(integration) : onDisconnect(integration)}
          trackColor={{ false: '#333', true: '#6C5CE7' }}
          thumbColor={integration.connected ? '#fff' : '#888'}
        />
      )}
    </TouchableOpacity>
  );
};

// ============================================
// INTEGRATION DETAIL MODAL
// ============================================

interface IntegrationDetailProps {
  integration: Integration | null;
  visible: boolean;
  onClose: () => void;
  onConnect: (integration: Integration) => void;
  onDisconnect: (integration: Integration) => void;
}

export const IntegrationDetail: React.FC<IntegrationDetailProps> = ({
  integration,
  visible,
  onClose,
  onConnect,
  onDisconnect,
}) => {
  if (!integration) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <TouchableOpacity style={styles.modalClose} onPress={onClose}>
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>

          <View style={styles.modalHeader}>
            <View style={[styles.modalIcon, { backgroundColor: `${integration.color}20` }]}>
              <Text style={styles.modalIconText}>{integration.icon}</Text>
            </View>
            <Text style={styles.modalTitle}>{integration.name}</Text>
            {integration.premium && (
              <View style={styles.premiumBadgeLarge}>
                <Ionicons name="star" size={12} color="#FFD93D" />
                <Text style={styles.premiumBadgeLargeText}>Premium Feature</Text>
              </View>
            )}
          </View>

          <Text style={styles.modalDescription}>{integration.description}</Text>

          <View style={styles.featuresSection}>
            <Text style={styles.featuresTitle}>Features</Text>
            {integration.features.map((feature, i) => (
              <View key={i} style={styles.featureRow}>
                <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={[
              styles.connectButton,
              integration.connected && styles.disconnectButton,
            ]}
            onPress={() => integration.connected ? onDisconnect(integration) : onConnect(integration)}
          >
            <Ionicons
              name={integration.connected ? 'unlink' : 'link'}
              size={20}
              color="#fff"
            />
            <Text style={styles.connectButtonText}>
              {integration.connected ? 'Disconnect' : 'Connect'}
            </Text>
          </TouchableOpacity>

          {integration.connected && (
            <View style={styles.connectedInfo}>
              <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
              <Text style={styles.connectedText}>Connected & syncing</Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

// ============================================
// CONNECTED INTEGRATIONS WIDGET
// ============================================

interface ConnectedIntegrationsWidgetProps {
  integrations: Integration[];
  onManage: () => void;
}

export const ConnectedIntegrationsWidget: React.FC<ConnectedIntegrationsWidgetProps> = ({
  integrations,
  onManage,
}) => {
  const connected = integrations.filter(i => i.connected);

  return (
    <View style={styles.widgetContainer}>
      <View style={styles.widgetHeader}>
        <View style={styles.widgetTitleRow}>
          <Ionicons name="apps" size={20} color="#6C5CE7" />
          <Text style={styles.widgetTitle}>Connected Apps</Text>
        </View>
        <TouchableOpacity onPress={onManage}>
          <Text style={styles.manageLink}>Manage</Text>
        </TouchableOpacity>
      </View>

      {connected.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No apps connected yet</Text>
          <TouchableOpacity style={styles.emptyStateButton} onPress={onManage}>
            <Text style={styles.emptyStateButtonText}>Browse Integrations</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {connected.map((integration) => (
            <View key={integration.id} style={styles.connectedApp}>
              <View style={[styles.connectedAppIcon, { backgroundColor: `${integration.color}20` }]}>
                <Text style={styles.connectedAppIconText}>{integration.icon}</Text>
              </View>
              <Text style={styles.connectedAppName} numberOfLines={1}>
                {integration.name.split(' ')[0]}
              </Text>
              <View style={styles.syncDot} />
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

// ============================================
// CALENDAR SYNC PREVIEW
// ============================================

interface CalendarSyncPreviewProps {
  events?: CalendarEvent[];
  onViewFull: () => void;
}

export const CalendarSyncPreview: React.FC<CalendarSyncPreviewProps> = ({
  events = [],
  onViewFull,
}) => {
  const mockEvents: CalendarEvent[] = [
    { id: '1', title: 'Morning Focus Block', start: new Date(), end: new Date(), type: 'focus' },
    { id: '2', title: 'Team Standup', start: new Date(), end: new Date(), type: 'meeting' },
    { id: '3', title: 'Deep Work Session', start: new Date(), end: new Date(), type: 'focus' },
    { id: '4', title: 'Lunch Break', start: new Date(), end: new Date(), type: 'break' },
  ];

  const displayEvents = events.length > 0 ? events : mockEvents;
  const typeColors: Record<CalendarEvent['type'], string> = {
    focus: '#6C5CE7',
    meeting: '#E17055',
    break: '#00cec9',
    personal: '#fdcb6e',
  };

  return (
    <View style={styles.calendarPreview}>
      <View style={styles.calendarHeader}>
        <Text style={styles.calendarTitle}>Today's Schedule</Text>
        <TouchableOpacity onPress={onViewFull}>
          <Text style={styles.viewFullLink}>View Full</Text>
        </TouchableOpacity>
      </View>

      {displayEvents.slice(0, 4).map((event) => (
        <View key={event.id} style={styles.eventRow}>
          <View style={[styles.eventIndicator, { backgroundColor: typeColors[event.type] }]} />
          <View style={styles.eventInfo}>
            <Text style={styles.eventTitle}>{event.title}</Text>
            <Text style={styles.eventTime}>
              {event.type === 'focus' ? '45 min focus block' : '30 min'}
            </Text>
          </View>
          {event.type === 'focus' && (
            <TouchableOpacity style={styles.startButton}>
              <Ionicons name="play" size={14} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
      ))}
    </View>
  );
};

// ============================================
// SPOTIFY WIDGET
// ============================================

interface SpotifyWidgetProps {
  connected: boolean;
  currentTrack?: SpotifyTrack;
  focusPlaylist?: string;
  onConnect: () => void;
}

export const SpotifyWidget: React.FC<SpotifyWidgetProps> = ({
  connected,
  currentTrack,
  focusPlaylist = 'Deep Focus',
  onConnect,
}) => {
  if (!connected) {
    return (
      <TouchableOpacity style={styles.spotifyWidget} onPress={onConnect}>
        <LinearGradient
          colors={['#1DB954', '#191414']}
          style={styles.spotifyGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.spotifyIcon}>🎵</Text>
          <View style={styles.spotifyInfo}>
            <Text style={styles.spotifyTitle}>Connect Spotify</Text>
            <Text style={styles.spotifySubtitle}>Auto-play focus music</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.spotifyWidget}>
      <LinearGradient
        colors={['#1DB954', '#191414']}
        style={styles.spotifyGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.spotifyNowPlaying}>
          <View style={styles.albumArt}>
            <Text style={styles.albumArtPlaceholder}>🎧</Text>
          </View>
          <View style={styles.trackInfo}>
            <Text style={styles.trackName} numberOfLines={1}>
              {currentTrack?.name || 'Focus Playlist Ready'}
            </Text>
            <Text style={styles.artistName}>
              {currentTrack?.artist || focusPlaylist}
            </Text>
          </View>
          <TouchableOpacity style={styles.playButton}>
            <Ionicons name="play" size={20} color="#1DB954" />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
};

// ============================================
// MAIN INTEGRATION HUB
// ============================================

interface IntegrationHubProps {
  integrations?: Integration[];
}

export const IntegrationHub: React.FC<IntegrationHubProps> = ({
  integrations: initialIntegrations = INTEGRATIONS,
}) => {
  const [integrations, setIntegrations] = useState(initialIntegrations);
  const [selectedCategory, setSelectedCategory] = useState<IntegrationCategory | 'all'>('all');
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);

  const categories: (IntegrationCategory | 'all')[] = [
    'all', 'calendar', 'productivity', 'health', 'music', 'automation', 'communication', 'analytics'
  ];

  const filteredIntegrations = selectedCategory === 'all'
    ? integrations
    : integrations.filter(i => i.category === selectedCategory);

  const connectedCount = integrations.filter(i => i.connected).length;

  const handleConnect = (integration: Integration) => {
    setIntegrations(prev =>
      prev.map(i => i.id === integration.id ? { ...i, connected: true } : i)
    );
    setDetailVisible(false);
  };

  const handleDisconnect = (integration: Integration) => {
    setIntegrations(prev =>
      prev.map(i => i.id === integration.id ? { ...i, connected: false } : i)
    );
    setDetailVisible(false);
  };

  const handleViewDetails = (integration: Integration) => {
    setSelectedIntegration(integration);
    setDetailVisible(true);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Integrations</Text>
        <View style={styles.connectedBadge}>
          <Text style={styles.connectedBadgeText}>{connectedCount} connected</Text>
        </View>
      </View>

      <Text style={styles.screenSubtitle}>
        Connect your favorite apps to supercharge your focus workflow
      </Text>

      <SpotifyWidget
        connected={integrations.find(i => i.id === 'spotify')?.connected || false}
        onConnect={() => handleConnect(integrations.find(i => i.id === 'spotify')!)}
      />

      <CalendarSyncPreview onViewFull={() => {}} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContent}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryPill,
              selectedCategory === category && styles.categoryPillActive,
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            {category !== 'all' && (
              <Ionicons
                name={CATEGORY_INFO[category].icon as any}
                size={14}
                color={selectedCategory === category ? '#fff' : '#888'}
              />
            )}
            <Text style={[
              styles.categoryPillText,
              selectedCategory === category && styles.categoryPillTextActive,
            ]}>
              {category === 'all' ? 'All' : CATEGORY_INFO[category].name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.integrationsGrid}>
        {filteredIntegrations.map((integration) => (
          <IntegrationCard
            key={integration.id}
            integration={integration}
            onConnect={handleConnect}
            onDisconnect={handleDisconnect}
            onViewDetails={handleViewDetails}
          />
        ))}
      </View>

      <IntegrationDetail
        integration={selectedIntegration}
        visible={detailVisible}
        onClose={() => setDetailVisible(false)}
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
      />

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  screenSubtitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 24,
    lineHeight: 20,
  },
  connectedBadge: {
    backgroundColor: '#1b5e20',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  connectedBadgeText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
  },
  // Categories
  categoryScroll: {
    marginBottom: 20,
  },
  categoryContent: {
    paddingRight: 16,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    gap: 6,
  },
  categoryPillActive: {
    backgroundColor: '#6C5CE7',
  },
  categoryPillText: {
    fontSize: 13,
    color: '#888',
  },
  categoryPillTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  // Integration Card
  integrationsGrid: {
    gap: 12,
  },
  integrationCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  integrationCardConnected: {
    borderWidth: 1,
    borderColor: '#6C5CE7',
  },
  integrationHeader: {
    flexDirection: 'row',
    flex: 1,
    marginRight: 12,
  },
  integrationIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  integrationIconText: {
    fontSize: 24,
  },
  integrationInfo: {
    flex: 1,
  },
  integrationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  integrationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  integrationDescription: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  premiumBadge: {
    backgroundColor: '#FFD93D',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  premiumBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#000',
  },
  comingSoonBadge: {
    backgroundColor: '#333',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  comingSoonText: {
    fontSize: 11,
    color: '#888',
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalClose: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  modalIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalIconText: {
    fontSize: 32,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 24,
  },
  premiumBadgeLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 217, 61, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  premiumBadgeLargeText: {
    fontSize: 12,
    color: '#FFD93D',
  },
  featuresSection: {
    marginBottom: 24,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  featureText: {
    fontSize: 14,
    color: '#ccc',
  },
  connectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6C5CE7',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  disconnectButton: {
    backgroundColor: '#b71c1c',
  },
  connectButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  connectedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
  },
  connectedText: {
    fontSize: 13,
    color: '#4CAF50',
  },
  // Widget
  widgetContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  widgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  widgetTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  widgetTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  manageLink: {
    fontSize: 13,
    color: '#6C5CE7',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  emptyStateText: {
    fontSize: 13,
    color: '#888',
    marginBottom: 12,
  },
  emptyStateButton: {
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  emptyStateButtonText: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '500',
  },
  connectedApp: {
    alignItems: 'center',
    marginRight: 16,
    position: 'relative',
  },
  connectedAppIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  connectedAppIconText: {
    fontSize: 20,
  },
  connectedAppName: {
    fontSize: 11,
    color: '#888',
    width: 50,
    textAlign: 'center',
  },
  syncDot: {
    position: 'absolute',
    top: 0,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4CAF50',
    borderWidth: 2,
    borderColor: '#1a1a1a',
  },
  // Calendar Preview
  calendarPreview: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  calendarTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  viewFullLink: {
    fontSize: 13,
    color: '#6C5CE7',
  },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  eventIndicator: {
    width: 4,
    height: 32,
    borderRadius: 2,
    marginRight: 12,
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  eventTime: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  startButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#6C5CE7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Spotify Widget
  spotifyWidget: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  spotifyGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  spotifyIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  spotifyInfo: {
    flex: 1,
  },
  spotifyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  spotifySubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  spotifyNowPlaying: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  albumArt: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  albumArtPlaceholder: {
    fontSize: 24,
  },
  trackInfo: {
    flex: 1,
  },
  trackName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  artistName: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default IntegrationHub;
