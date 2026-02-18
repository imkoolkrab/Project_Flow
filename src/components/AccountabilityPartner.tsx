// Accountability Partner - Social Focus Matching System
// Connect with focus buddies for $99/year premium social features

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  ScrollView,
  Image,
  TextInput,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

// ============================================================================
// TYPES
// ============================================================================

interface Partner {
  id: string;
  name: string;
  avatar?: string;
  focusPersonality: string;
  timezone: string;
  weeklyGoal: number;
  currentStreak: number;
  matchScore: number;
  status: 'online' | 'focusing' | 'offline';
  bio?: string;
  totalFocusHours: number;
  badges: string[];
  interests: string[];
  preferredTimes: string[];
}

interface PartnerRequest {
  id: string;
  partner: Partner;
  message: string;
  sentAt: Date;
  status: 'pending' | 'accepted' | 'declined';
}

interface ActivePartnership {
  id: string;
  partner: Partner;
  startedAt: Date;
  sharedSessions: number;
  combinedStreak: number;
  lastActivity: Date;
  chatEnabled: boolean;
}

interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date;
  type: 'text' | 'celebration' | 'nudge' | 'focus_invite';
}

// ============================================================================
// CONSTANTS
// ============================================================================

const FOCUS_PERSONALITIES = [
  { id: 'early_bird', name: 'Early Bird', icon: 'sunny', color: '#F59E0B' },
  { id: 'night_owl', name: 'Night Owl', icon: 'moon', color: '#8B5CF6' },
  { id: 'marathoner', name: 'Marathoner', icon: 'trending-up', color: '#10B981' },
  { id: 'sprinter', name: 'Sprinter', icon: 'flash', color: '#EF4444' },
  { id: 'zen_master', name: 'Zen Master', icon: 'leaf', color: '#06B6D4' },
];

const BADGES = [
  { id: 'streak_7', name: '7-Day Streak', icon: 'flame' },
  { id: 'streak_30', name: '30-Day Streak', icon: 'bonfire' },
  { id: 'early_riser', name: 'Early Riser', icon: 'sunny' },
  { id: 'night_warrior', name: 'Night Warrior', icon: 'moon' },
  { id: 'team_player', name: 'Team Player', icon: 'people' },
  { id: 'mentor', name: 'Mentor', icon: 'school' },
];

// ============================================================================
// MOCK DATA
// ============================================================================

const generateMockPartners = (): Partner[] => [
  {
    id: '1',
    name: 'Sarah Chen',
    focusPersonality: 'Early Bird',
    timezone: 'PST (GMT-8)',
    weeklyGoal: 20,
    currentStreak: 14,
    matchScore: 95,
    status: 'focusing',
    bio: 'Product designer who loves deep work sessions. Looking for an accountability buddy for morning focus!',
    totalFocusHours: 847,
    badges: ['streak_30', 'early_riser', 'team_player'],
    interests: ['Design', 'Writing', 'Learning'],
    preferredTimes: ['Early Morning', 'Morning'],
  },
  {
    id: '2',
    name: 'Alex Rivera',
    focusPersonality: 'Marathoner',
    timezone: 'EST (GMT-5)',
    weeklyGoal: 25,
    currentStreak: 7,
    matchScore: 88,
    status: 'online',
    bio: 'Software engineer grinding through a side project. Let\'s hold each other accountable!',
    totalFocusHours: 562,
    badges: ['streak_7', 'mentor'],
    interests: ['Coding', 'Building', 'Reading'],
    preferredTimes: ['Morning', 'Afternoon'],
  },
  {
    id: '3',
    name: 'Maya Patel',
    focusPersonality: 'Night Owl',
    timezone: 'IST (GMT+5:30)',
    weeklyGoal: 15,
    currentStreak: 21,
    matchScore: 82,
    status: 'offline',
    bio: 'Writer working on my first novel. Looking for someone to share the creative journey.',
    totalFocusHours: 1243,
    badges: ['streak_30', 'night_warrior'],
    interests: ['Writing', 'Creativity', 'Mindfulness'],
    preferredTimes: ['Evening', 'Night'],
  },
  {
    id: '4',
    name: 'James Wilson',
    focusPersonality: 'Sprinter',
    timezone: 'GMT',
    weeklyGoal: 18,
    currentStreak: 5,
    matchScore: 79,
    status: 'online',
    bio: 'Startup founder mastering the art of intense focus bursts. Pomodoro enthusiast!',
    totalFocusHours: 421,
    badges: ['team_player'],
    interests: ['Business', 'Strategy', 'Learning'],
    preferredTimes: ['Morning', 'Afternoon'],
  },
];

const generateMockPartnerships = (): ActivePartnership[] => [
  {
    id: '1',
    partner: {
      id: '5',
      name: 'Emma Thompson',
      focusPersonality: 'Zen Master',
      timezone: 'EST (GMT-5)',
      weeklyGoal: 20,
      currentStreak: 28,
      matchScore: 97,
      status: 'online',
      totalFocusHours: 1567,
      badges: ['streak_30', 'mentor', 'zen_master'],
      interests: ['Mindfulness', 'Writing', 'Teaching'],
      preferredTimes: ['Morning'],
    },
    startedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    sharedSessions: 45,
    combinedStreak: 28,
    lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000),
    chatEnabled: true,
  },
];

// ============================================================================
// PARTNER CARD
// ============================================================================

const PartnerCard: React.FC<{
  partner: Partner;
  onConnect: () => void;
  onViewProfile: () => void;
}> = ({ partner, onConnect, onViewProfile }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const getStatusColor = (): string => {
    switch (partner.status) {
      case 'online':
        return '#10B981';
      case 'focusing':
        return '#F59E0B';
      default:
        return '#6B7280';
    }
  };

  const getStatusText = (): string => {
    switch (partner.status) {
      case 'online':
        return 'Online';
      case 'focusing':
        return 'In Focus Session';
      default:
        return 'Offline';
    }
  };

  const getPersonalityConfig = () => {
    return FOCUS_PERSONALITIES.find((p) => p.name === partner.focusPersonality) || FOCUS_PERSONALITIES[0];
  };

  const personality = getPersonalityConfig();

  return (
    <Animated.View style={[styles.partnerCard, { transform: [{ scale: scaleAnim }] }]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
        style={styles.partnerCardGradient}
      >
        {/* Header */}
        <View style={styles.partnerHeader}>
          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={['#6366F1', '#8B5CF6']}
              style={styles.avatarGradient}
            >
              <Text style={styles.avatarText}>{partner.name.charAt(0)}</Text>
            </LinearGradient>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
          </View>

          <View style={styles.partnerInfo}>
            <Text style={styles.partnerName}>{partner.name}</Text>
            <View style={styles.statusRow}>
              <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor()}20` }]}>
                <View style={[styles.statusIndicator, { backgroundColor: getStatusColor() }]} />
                <Text style={[styles.statusText, { color: getStatusColor() }]}>{getStatusText()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.matchScore}>
            <Text style={styles.matchScoreValue}>{partner.matchScore}%</Text>
            <Text style={styles.matchScoreLabel}>Match</Text>
          </View>
        </View>

        {/* Bio */}
        {partner.bio && (
          <Text style={styles.partnerBio} numberOfLines={2}>{partner.bio}</Text>
        )}

        {/* Stats */}
        <View style={styles.partnerStats}>
          <View style={styles.partnerStat}>
            <Ionicons name={personality.icon as any} size={16} color={personality.color} />
            <Text style={styles.partnerStatText}>{partner.focusPersonality}</Text>
          </View>
          <View style={styles.partnerStat}>
            <Ionicons name="flame" size={16} color="#EF4444" />
            <Text style={styles.partnerStatText}>{partner.currentStreak}d streak</Text>
          </View>
          <View style={styles.partnerStat}>
            <Ionicons name="time" size={16} color="#8B5CF6" />
            <Text style={styles.partnerStatText}>{partner.totalFocusHours}h total</Text>
          </View>
        </View>

        {/* Interests */}
        <View style={styles.interestTags}>
          {partner.interests.map((interest) => (
            <View key={interest} style={styles.interestTag}>
              <Text style={styles.interestTagText}>{interest}</Text>
            </View>
          ))}
        </View>

        {/* Actions */}
        <View style={styles.partnerActions}>
          <TouchableOpacity
            style={styles.viewProfileButton}
            onPress={onViewProfile}
          >
            <Text style={styles.viewProfileText}>View Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              onConnect();
            }}
          >
            <LinearGradient
              colors={['#6366F1', '#8B5CF6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.connectButton}
            >
              <Ionicons name="person-add" size={18} color="#fff" />
              <Text style={styles.connectButtonText}>Connect</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

// ============================================================================
// ACTIVE PARTNERSHIP CARD
// ============================================================================

const ActivePartnershipCard: React.FC<{
  partnership: ActivePartnership;
  onChat: () => void;
  onInvite: () => void;
  onNudge: () => void;
}> = ({ partnership, onChat, onInvite, onNudge }) => {
  const { partner } = partnership;

  const getStatusColor = (): string => {
    switch (partner.status) {
      case 'online':
        return '#10B981';
      case 'focusing':
        return '#F59E0B';
      default:
        return '#6B7280';
    }
  };

  const daysSince = Math.floor((Date.now() - partnership.startedAt.getTime()) / (24 * 60 * 60 * 1000));

  return (
    <LinearGradient
      colors={['rgba(99, 102, 241, 0.15)', 'rgba(139, 92, 246, 0.08)']}
      style={styles.activePartnerCard}
    >
      {/* Partner info */}
      <View style={styles.activePartnerHeader}>
        <View style={styles.avatarContainer}>
          <LinearGradient
            colors={['#10B981', '#34D399']}
            style={styles.avatarGradient}
          >
            <Text style={styles.avatarText}>{partner.name.charAt(0)}</Text>
          </LinearGradient>
          <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
        </View>

        <View style={styles.activePartnerInfo}>
          <Text style={styles.partnerName}>{partner.name}</Text>
          <Text style={styles.partnershipDuration}>Partners for {daysSince} days</Text>
        </View>

        <View style={styles.combinedStreak}>
          <Ionicons name="flame" size={24} color="#EF4444" />
          <Text style={styles.combinedStreakValue}>{partnership.combinedStreak}</Text>
        </View>
      </View>

      {/* Partnership stats */}
      <View style={styles.partnershipStats}>
        <View style={styles.partnershipStat}>
          <Text style={styles.partnershipStatValue}>{partnership.sharedSessions}</Text>
          <Text style={styles.partnershipStatLabel}>Shared Sessions</Text>
        </View>
        <View style={styles.partnershipDivider} />
        <View style={styles.partnershipStat}>
          <Text style={styles.partnershipStatValue}>{partnership.combinedStreak}d</Text>
          <Text style={styles.partnershipStatLabel}>Combined Streak</Text>
        </View>
      </View>

      {/* Quick actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onChat();
          }}
        >
          <View style={[styles.quickActionIcon, { backgroundColor: 'rgba(99, 102, 241, 0.2)' }]}>
            <Ionicons name="chatbubble" size={18} color="#6366F1" />
          </View>
          <Text style={styles.quickActionLabel}>Chat</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onInvite();
          }}
        >
          <View style={[styles.quickActionIcon, { backgroundColor: 'rgba(16, 185, 129, 0.2)' }]}>
            <Ionicons name="play" size={18} color="#10B981" />
          </View>
          <Text style={styles.quickActionLabel}>Invite to Focus</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            onNudge();
          }}
        >
          <View style={[styles.quickActionIcon, { backgroundColor: 'rgba(245, 158, 11, 0.2)' }]}>
            <Ionicons name="notifications" size={18} color="#F59E0B" />
          </View>
          <Text style={styles.quickActionLabel}>Nudge</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

// ============================================================================
// PROFILE MODAL
// ============================================================================

const ProfileModal: React.FC<{
  partner: Partner | null;
  visible: boolean;
  onClose: () => void;
  onConnect: () => void;
}> = ({ partner, visible, onClose, onConnect }) => {
  if (!partner) return null;

  const personality = FOCUS_PERSONALITIES.find((p) => p.name === partner.focusPersonality) || FOCUS_PERSONALITIES[0];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <BlurView intensity={20} style={styles.modalOverlay}>
        <View style={styles.profileModal}>
          <LinearGradient
            colors={['#1E1B4B', '#0F172A']}
            style={styles.profileModalGradient}
          >
            {/* Close button */}
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>

            {/* Header */}
            <View style={styles.profileHeader}>
              <LinearGradient
                colors={['#6366F1', '#8B5CF6']}
                style={styles.profileAvatar}
              >
                <Text style={styles.profileAvatarText}>{partner.name.charAt(0)}</Text>
              </LinearGradient>
              <Text style={styles.profileName}>{partner.name}</Text>
              <View style={styles.profilePersonality}>
                <Ionicons name={personality.icon as any} size={16} color={personality.color} />
                <Text style={[styles.profilePersonalityText, { color: personality.color }]}>
                  {partner.focusPersonality}
                </Text>
              </View>
            </View>

            {/* Bio */}
            <Text style={styles.profileBio}>{partner.bio}</Text>

            {/* Stats */}
            <View style={styles.profileStats}>
              <View style={styles.profileStat}>
                <Text style={styles.profileStatValue}>{partner.totalFocusHours}h</Text>
                <Text style={styles.profileStatLabel}>Total Focus</Text>
              </View>
              <View style={styles.profileStat}>
                <Text style={styles.profileStatValue}>{partner.currentStreak}d</Text>
                <Text style={styles.profileStatLabel}>Current Streak</Text>
              </View>
              <View style={styles.profileStat}>
                <Text style={styles.profileStatValue}>{partner.weeklyGoal}h</Text>
                <Text style={styles.profileStatLabel}>Weekly Goal</Text>
              </View>
            </View>

            {/* Badges */}
            <View style={styles.profileBadges}>
              <Text style={styles.profileSectionTitle}>Badges</Text>
              <View style={styles.badgeGrid}>
                {partner.badges.map((badgeId) => {
                  const badge = BADGES.find((b) => b.id === badgeId);
                  if (!badge) return null;
                  return (
                    <View key={badge.id} style={styles.badge}>
                      <Ionicons name={badge.icon as any} size={20} color="#8B5CF6" />
                      <Text style={styles.badgeName}>{badge.name}</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Preferred times */}
            <View style={styles.preferredTimes}>
              <Text style={styles.profileSectionTitle}>Preferred Focus Times</Text>
              <View style={styles.timeTags}>
                {partner.preferredTimes.map((time) => (
                  <View key={time} style={styles.timeTag}>
                    <Text style={styles.timeTagText}>{time}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Match score */}
            <View style={styles.matchScoreSection}>
              <View style={styles.matchScoreCircle}>
                <Text style={styles.matchScoreNumber}>{partner.matchScore}%</Text>
              </View>
              <View style={styles.matchScoreInfo}>
                <Text style={styles.matchScoreTitle}>Compatibility Score</Text>
                <Text style={styles.matchScoreDesc}>
                  Based on schedules, goals, and focus styles
                </Text>
              </View>
            </View>

            {/* Connect button */}
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                onConnect();
              }}
            >
              <LinearGradient
                colors={['#6366F1', '#8B5CF6']}
                style={styles.profileConnectButton}
              >
                <Ionicons name="person-add" size={20} color="#fff" />
                <Text style={styles.profileConnectText}>Send Connection Request</Text>
              </LinearGradient>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </BlurView>
    </Modal>
  );
};

// ============================================================================
// CONNECT REQUEST MODAL
// ============================================================================

const ConnectRequestModal: React.FC<{
  partner: Partner | null;
  visible: boolean;
  onClose: () => void;
  onSend: (message: string) => void;
}> = ({ partner, visible, onClose, onSend }) => {
  const [message, setMessage] = useState('');

  if (!partner) return null;

  const handleSend = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSend(message);
    setMessage('');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <BlurView intensity={20} style={styles.modalOverlay}>
        <View style={styles.connectModal}>
          <LinearGradient
            colors={['#1E1B4B', '#0F172A']}
            style={styles.connectModalGradient}
          >
            <Text style={styles.connectModalTitle}>Connect with {partner.name}</Text>
            <Text style={styles.connectModalSubtitle}>
              Send a message to introduce yourself
            </Text>

            <TextInput
              style={styles.messageInput}
              placeholder="Hey! I'd love to be your focus buddy..."
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={message}
              onChangeText={setMessage}
              multiline
              maxLength={200}
            />

            <Text style={styles.charCount}>{message.length}/200</Text>

            <View style={styles.connectModalActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleSend}>
                <LinearGradient
                  colors={['#6366F1', '#8B5CF6']}
                  style={styles.sendButton}
                >
                  <Ionicons name="send" size={18} color="#fff" />
                  <Text style={styles.sendButtonText}>Send Request</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      </BlurView>
    </Modal>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const AccountabilityPartnerScreen: React.FC<{
  onBack?: () => void;
}> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'discover' | 'partners'>('discover');
  const [partners, setPartners] = useState<Partner[]>(generateMockPartners);
  const [activePartnerships, setActivePartnerships] = useState<ActivePartnership[]>(generateMockPartnerships);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);

  const handleConnect = (partner: Partner) => {
    setSelectedPartner(partner);
    setShowConnectModal(true);
  };

  const handleViewProfile = (partner: Partner) => {
    setSelectedPartner(partner);
    setShowProfile(true);
  };

  const handleSendRequest = (message: string) => {
    // In real app, would send request to backend
    setShowConnectModal(false);
    setSelectedPartner(null);
    // Show success feedback
  };

  const tabs = [
    { id: 'discover', label: 'Discover', icon: 'compass' },
    { id: 'partners', label: 'My Partners', icon: 'people' },
  ];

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
          <Text style={styles.headerTitle}>Accountability Partners</Text>
          <Text style={styles.headerSubtitle}>Find your focus buddy</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {tabs.map((tab) => (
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
            {tab.id === 'partners' && activePartnerships.length > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{activePartnerships.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'discover' && (
          <>
            {/* Matching info */}
            <View style={styles.matchingInfo}>
              <LinearGradient
                colors={['rgba(99, 102, 241, 0.15)', 'rgba(139, 92, 246, 0.08)']}
                style={styles.matchingInfoGradient}
              >
                <Ionicons name="sparkles" size={24} color="#8B5CF6" />
                <View style={styles.matchingInfoContent}>
                  <Text style={styles.matchingInfoTitle}>AI-Powered Matching</Text>
                  <Text style={styles.matchingInfoText}>
                    We match you based on focus styles, schedules, and goals
                  </Text>
                </View>
              </LinearGradient>
            </View>

            {/* Partner cards */}
            <Text style={styles.sectionTitle}>Recommended Partners</Text>
            {partners.map((partner) => (
              <PartnerCard
                key={partner.id}
                partner={partner}
                onConnect={() => handleConnect(partner)}
                onViewProfile={() => handleViewProfile(partner)}
              />
            ))}
          </>
        )}

        {activeTab === 'partners' && (
          <>
            {activePartnerships.length > 0 ? (
              <>
                <Text style={styles.sectionTitle}>Active Partners</Text>
                {activePartnerships.map((partnership) => (
                  <ActivePartnershipCard
                    key={partnership.id}
                    partnership={partnership}
                    onChat={() => {}}
                    onInvite={() => {}}
                    onNudge={() => {}}
                  />
                ))}
              </>
            ) : (
              <View style={styles.emptyState}>
                <LinearGradient
                  colors={['rgba(99, 102, 241, 0.2)', 'rgba(139, 92, 246, 0.1)']}
                  style={styles.emptyStateIcon}
                >
                  <Ionicons name="people" size={48} color="#8B5CF6" />
                </LinearGradient>
                <Text style={styles.emptyStateTitle}>No Partners Yet</Text>
                <Text style={styles.emptyStateText}>
                  Connect with focus buddies to stay accountable and motivated together
                </Text>
                <TouchableOpacity
                  onPress={() => setActiveTab('discover')}
                  style={styles.emptyStateButton}
                >
                  <LinearGradient
                    colors={['#6366F1', '#8B5CF6']}
                    style={styles.emptyStateButtonGradient}
                  >
                    <Text style={styles.emptyStateButtonText}>Find Partners</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Modals */}
      <ProfileModal
        partner={selectedPartner}
        visible={showProfile}
        onClose={() => {
          setShowProfile(false);
          setSelectedPartner(null);
        }}
        onConnect={() => {
          setShowProfile(false);
          setShowConnectModal(true);
        }}
      />

      <ConnectRequestModal
        partner={selectedPartner}
        visible={showConnectModal}
        onClose={() => {
          setShowConnectModal(false);
          setSelectedPartner(null);
        }}
        onSend={handleSendRequest}
      />
    </View>
  );
};

// ============================================================================
// WIDGET
// ============================================================================

export const AccountabilityWidget: React.FC<{
  partnerships: ActivePartnership[];
  onPress?: () => void;
}> = ({ partnerships, onPress }) => {
  const activePartner = partnerships[0]?.partner;

  return (
    <TouchableOpacity onPress={onPress}>
      <LinearGradient
        colors={['rgba(99, 102, 241, 0.15)', 'rgba(139, 92, 246, 0.08)']}
        style={styles.widgetContainer}
      >
        <View style={styles.widgetHeader}>
          <View style={styles.widgetIcon}>
            <Ionicons name="people" size={20} color="#8B5CF6" />
          </View>
          <Text style={styles.widgetTitle}>Accountability</Text>
          <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.5)" />
        </View>

        {activePartner ? (
          <View style={styles.widgetPartner}>
            <LinearGradient
              colors={['#10B981', '#34D399']}
              style={styles.widgetAvatar}
            >
              <Text style={styles.widgetAvatarText}>{activePartner.name.charAt(0)}</Text>
            </LinearGradient>
            <View style={styles.widgetPartnerInfo}>
              <Text style={styles.widgetPartnerName}>{activePartner.name}</Text>
              <Text style={styles.widgetPartnerStatus}>
                {activePartner.status === 'focusing' ? 'Currently focusing' : 'Online'}
              </Text>
            </View>
            <View style={styles.widgetStreak}>
              <Ionicons name="flame" size={16} color="#EF4444" />
              <Text style={styles.widgetStreakText}>{partnerships[0].combinedStreak}d</Text>
            </View>
          </View>
        ) : (
          <Text style={styles.widgetEmptyText}>Find a focus buddy to stay accountable</Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

// ============================================================================
// EXPORTS
// ============================================================================

export {
  generateMockPartners,
  generateMockPartnerships,
  FOCUS_PERSONALITIES,
  BADGES,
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
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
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
  tabBadge: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 4,
  },
  tabBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
    marginTop: 8,
  },

  // Matching info
  matchingInfo: {
    marginBottom: 20,
  },
  matchingInfoGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 16,
  },
  matchingInfoContent: {
    flex: 1,
  },
  matchingInfoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  matchingInfoText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },

  // Partner card
  partnerCard: {
    marginBottom: 16,
    borderRadius: 20,
    overflow: 'hidden',
  },
  partnerCardGradient: {
    padding: 20,
  },
  partnerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  statusDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#0F172A',
  },
  partnerInfo: {
    flex: 1,
  },
  partnerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  statusRow: {
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  statusIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  matchScore: {
    alignItems: 'center',
  },
  matchScoreValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#10B981',
  },
  matchScoreLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
  },
  partnerBio: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    lineHeight: 20,
    marginBottom: 12,
  },
  partnerStats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  partnerStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  partnerStatText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  interestTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  interestTag: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  interestTagText: {
    fontSize: 12,
    color: '#A78BFA',
  },
  partnerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  viewProfileButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
  },
  viewProfileText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
  },
  connectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  connectButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },

  // Active partnership
  activePartnerCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  activePartnerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  activePartnerInfo: {
    flex: 1,
  },
  partnershipDuration: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 2,
  },
  combinedStreak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  combinedStreakValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#EF4444',
  },
  partnershipStats: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  partnershipStat: {
    flex: 1,
    alignItems: 'center',
  },
  partnershipStatValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  partnershipStatLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  partnershipDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  quickAction: {
    alignItems: 'center',
    gap: 8,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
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
    marginBottom: 24,
  },
  emptyStateButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  emptyStateButtonGradient: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  emptyStateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },

  // Modals
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  profileModal: {
    maxHeight: height * 0.85,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  profileModalGradient: {
    padding: 24,
    paddingBottom: 40,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  profileAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  profileAvatarText: {
    fontSize: 36,
    fontWeight: '700',
    color: '#fff',
  },
  profileName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  profilePersonality: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  profilePersonalityText: {
    fontSize: 14,
    fontWeight: '600',
  },
  profileBio: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 24,
  },
  profileStats: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  profileStat: {
    flex: 1,
    alignItems: 'center',
  },
  profileStatValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  profileStatLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
  },
  profileBadges: {
    marginBottom: 20,
  },
  profileSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 12,
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  badgeName: {
    fontSize: 13,
    color: '#A78BFA',
  },
  preferredTimes: {
    marginBottom: 24,
  },
  timeTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeTag: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  timeTagText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
  },
  matchScoreSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  matchScoreCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchScoreNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  matchScoreInfo: {
    flex: 1,
  },
  matchScoreTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  matchScoreDesc: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  profileConnectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
  },
  profileConnectText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },

  // Connect modal
  connectModal: {
    margin: 20,
    borderRadius: 24,
    overflow: 'hidden',
  },
  connectModalGradient: {
    padding: 24,
  },
  connectModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  connectModalSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 20,
  },
  messageInput: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 16,
    fontSize: 15,
    color: '#fff',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'right',
    marginTop: 8,
    marginBottom: 20,
  },
  connectModalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
  },
  sendButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  sendButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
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
  widgetPartner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  widgetAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  widgetAvatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  widgetPartnerInfo: {
    flex: 1,
  },
  widgetPartnerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  widgetPartnerStatus: {
    fontSize: 12,
    color: '#10B981',
  },
  widgetStreak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  widgetStreakText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EF4444',
  },
  widgetEmptyText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
  },
});

export default AccountabilityPartnerScreen;
