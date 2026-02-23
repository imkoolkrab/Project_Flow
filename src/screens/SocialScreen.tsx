/**
 * SocialScreen - Focus Together, Grow Together
 *
 * Premium social features including:
 * - Focus Parties (real-time co-working)
 * - Accountability Partners
 * - Leaderboards
 * - Community Challenges
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Animated,
  Modal,
  TextInput,
  FlatList,
  RefreshControl,
  Share,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import {
  COLORS,
  SPACING,
  RADIUS,
  BRAND,
  FONT_SIZES,
  LAYOUT,
} from '../constants/theme';
import {
  FocusRoomsService,
  FocusRoom,
  CreateRoomParams,
  RoomType,
} from '../services/focusRoomsService';
import { FocusRoomLobby } from '../components/FocusRoomLobby';
import { RoomMatchmaker } from '../components/RoomMatchmaker';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

// ============================================
// TYPES
// ============================================

interface User {
  id: string;
  name: string;
  avatar: string;
  level: number;
  streak: number;
  todayMinutes: number;
  status: 'focusing' | 'online' | 'break' | 'offline';
  isPartner: boolean;
}

interface FocusParty {
  id: string;
  name: string;
  host: User;
  participants: User[];
  maxParticipants: number;
  duration: number;
  remainingTime: number;
  ambientSound: string;
  isLocked: boolean;
  theme: string;
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  participants: number;
  goal: number;
  progress: number;
  endDate: Date;
  reward: string;
  icon: string;
}

// ============================================
// MOCK DATA
// ============================================

const MOCK_USERS: User[] = [
  { id: '1', name: 'Alex M.', avatar: '🧑‍💻', level: 12, streak: 45, todayMinutes: 120, status: 'focusing', isPartner: true },
  { id: '2', name: 'Sarah K.', avatar: '👩‍🎨', level: 8, streak: 23, todayMinutes: 60, status: 'online', isPartner: false },
  { id: '3', name: 'Mike R.', avatar: '👨‍🔬', level: 15, streak: 67, todayMinutes: 90, status: 'break', isPartner: true },
  { id: '4', name: 'Emma L.', avatar: '👩‍💼', level: 6, streak: 12, todayMinutes: 45, status: 'offline', isPartner: false },
  { id: '5', name: 'James W.', avatar: '👨‍🎓', level: 20, streak: 89, todayMinutes: 180, status: 'focusing', isPartner: false },
  { id: '6', name: 'Lisa C.', avatar: '👩‍🏫', level: 10, streak: 34, todayMinutes: 75, status: 'online', isPartner: false },
];

const MOCK_PARTIES: FocusParty[] = [
  {
    id: '1',
    name: 'Morning Focus Club',
    host: MOCK_USERS[0],
    participants: MOCK_USERS.slice(0, 4),
    maxParticipants: 8,
    duration: 60,
    remainingTime: 42,
    ambientSound: 'cafe',
    isLocked: false,
    theme: 'productivity',
  },
  {
    id: '2',
    name: 'Deep Work Session',
    host: MOCK_USERS[2],
    participants: MOCK_USERS.slice(1, 5),
    maxParticipants: 6,
    duration: 90,
    remainingTime: 67,
    ambientSound: 'library',
    isLocked: false,
    theme: 'work',
  },
  {
    id: '3',
    name: 'Study Group',
    host: MOCK_USERS[4],
    participants: MOCK_USERS.slice(2, 6),
    maxParticipants: 10,
    duration: 45,
    remainingTime: 23,
    ambientSound: 'rain',
    isLocked: true,
    theme: 'study',
  },
];

const MOCK_CHALLENGES: Challenge[] = [
  {
    id: '1',
    title: 'Week of Focus',
    description: 'Complete 20 hours of focused work this week',
    participants: 1247,
    goal: 1200,
    progress: 890,
    endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    reward: '100 coins + Exclusive badge',
    icon: '🎯',
  },
  {
    id: '2',
    title: 'Plant 10K Trees',
    description: 'Community goal: Plant 10,000 trees together',
    participants: 3421,
    goal: 10000,
    progress: 7234,
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    reward: 'Rare tree species unlock',
    icon: '🌳',
  },
  {
    id: '3',
    title: 'Streak Warriors',
    description: 'Maintain a 7-day streak with your partner',
    participants: 892,
    goal: 7,
    progress: 5,
    endDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    reward: 'Partner badge',
    icon: '🔥',
  },
];

// ============================================
// STATUS INDICATOR
// ============================================

const StatusIndicator: React.FC<{ status: User['status']; size?: number }> = ({ status, size = 12 }) => {
  const statusColors = {
    focusing: '#34C759',
    online: '#0D7C66',
    break: '#E8863A',
    offline: '#8E8E93',
  };

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (status === 'focusing') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.3, duration: 1000, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [status]);

  return (
    <View style={styles.statusIndicatorContainer}>
      <Animated.View
        style={[
          styles.statusIndicator,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: statusColors[status],
            transform: status === 'focusing' ? [{ scale: pulseAnim }] : [],
          },
        ]}
      />
    </View>
  );
};

// ============================================
// USER AVATAR
// ============================================

interface UserAvatarProps {
  user: User;
  size?: number;
  showStatus?: boolean;
  showLevel?: boolean;
}

const UserAvatar: React.FC<UserAvatarProps> = ({ user, size = 48, showStatus = true, showLevel = false }) => {
  return (
    <View style={[styles.avatarContainer, { width: size, height: size }]}>
      <View
        style={[
          styles.avatar,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
      >
        <Text style={[styles.avatarEmoji, { fontSize: size * 0.5 }]}>{user.avatar}</Text>
      </View>
      {showStatus && (
        <View style={styles.statusBadge}>
          <StatusIndicator status={user.status} size={size * 0.25} />
        </View>
      )}
      {showLevel && (
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>{user.level}</Text>
        </View>
      )}
    </View>
  );
};

// ============================================
// FOCUS PARTY CARD
// ============================================

interface PartyCardProps {
  party: FocusParty;
  onJoin: () => void;
}

const PartyCard: React.FC<PartyCardProps> = ({ party, onJoin }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.98, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
  };

  const themeColors: Record<string, string[]> = {
    productivity: ['#0D7C66', '#14A38B'],
    work: ['#E8863A', '#FF3B30'],
    study: ['#34C759', '#30D158'],
    creative: ['#E8863A', '#AF52DE'],
  };

  const colors = themeColors[party.theme] || themeColors.productivity;

  return (
    <TouchableOpacity
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onJoin}
      activeOpacity={0.9}
    >
      <Animated.View style={[styles.partyCard, { transform: [{ scale: scaleAnim }] }]}>
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.partyGradient}
        >
          {/* Header */}
          <View style={styles.partyHeader}>
            <View style={styles.partyInfo}>
              <Text style={styles.partyName}>{party.name}</Text>
              <View style={styles.partyHost}>
                <Text style={styles.partyHostText}>Hosted by {party.host.name}</Text>
              </View>
            </View>
            {party.isLocked && (
              <View style={styles.lockBadge}>
                <Ionicons name="lock-closed" size={14} color="#fff" />
              </View>
            )}
          </View>

          {/* Timer */}
          <View style={styles.partyTimer}>
            <Ionicons name="time-outline" size={20} color="rgba(255,255,255,0.9)" />
            <Text style={styles.partyTimeText}>{party.remainingTime} min remaining</Text>
          </View>

          {/* Participants */}
          <View style={styles.partyParticipants}>
            <View style={styles.participantAvatars}>
              {party.participants.slice(0, 4).map((user, index) => (
                <View
                  key={user.id}
                  style={[styles.participantAvatar, { marginLeft: index > 0 ? -12 : 0 }]}
                >
                  <Text style={styles.participantEmoji}>{user.avatar}</Text>
                </View>
              ))}
              {party.participants.length > 4 && (
                <View style={[styles.participantAvatar, styles.moreParticipants, { marginLeft: -12 }]}>
                  <Text style={styles.moreText}>+{party.participants.length - 4}</Text>
                </View>
              )}
            </View>
            <Text style={styles.participantCount}>
              {party.participants.length}/{party.maxParticipants}
            </Text>
          </View>

          {/* Join Button */}
          <TouchableOpacity style={styles.joinButton} onPress={onJoin}>
            <Text style={styles.joinButtonText}>Join Party</Text>
            <Ionicons name="arrow-forward" size={16} color={colors[0]} />
          </TouchableOpacity>
        </LinearGradient>
      </Animated.View>
    </TouchableOpacity>
  );
};

// ============================================
// ACCOUNTABILITY PARTNER CARD
// ============================================

interface PartnerCardProps {
  partner: User;
  onMessage: () => void;
  onNudge: () => void;
}

const PartnerCard: React.FC<PartnerCardProps> = ({ partner, onMessage, onNudge }) => {
  return (
    <View style={styles.partnerCard}>
      <UserAvatar user={partner} size={56} showLevel />
      <View style={styles.partnerInfo}>
        <Text style={styles.partnerName}>{partner.name}</Text>
        <View style={styles.partnerStats}>
          <View style={styles.partnerStat}>
            <Ionicons name="flame" size={14} color="#E8863A" />
            <Text style={styles.partnerStatText}>{partner.streak} day streak</Text>
          </View>
          <View style={styles.partnerStat}>
            <Ionicons name="time-outline" size={14} color="#0D7C66" />
            <Text style={styles.partnerStatText}>{partner.todayMinutes}m today</Text>
          </View>
        </View>
      </View>
      <View style={styles.partnerActions}>
        {partner.status === 'online' || partner.status === 'break' ? (
          <TouchableOpacity style={styles.nudgeButton} onPress={onNudge}>
            <Ionicons name="notifications-outline" size={20} color={BRAND.blue} />
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity style={styles.messageButton} onPress={onMessage}>
          <Ionicons name="chatbubble-outline" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ============================================
// CHALLENGE CARD
// ============================================

interface ChallengeCardProps {
  challenge: Challenge;
  onJoin: () => void;
}

const ChallengeCard: React.FC<ChallengeCardProps> = ({ challenge, onJoin }) => {
  const progress = (challenge.progress / challenge.goal) * 100;
  const daysLeft = Math.ceil((challenge.endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <View style={styles.challengeCard}>
      <View style={styles.challengeHeader}>
        <Text style={styles.challengeIcon}>{challenge.icon}</Text>
        <View style={styles.challengeInfo}>
          <Text style={styles.challengeTitle}>{challenge.title}</Text>
          <Text style={styles.challengeDesc}>{challenge.description}</Text>
        </View>
      </View>

      <View style={styles.challengeProgress}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <View style={styles.progressStats}>
          <Text style={styles.progressText}>
            {challenge.progress}/{challenge.goal}
          </Text>
          <Text style={styles.daysLeft}>{daysLeft} days left</Text>
        </View>
      </View>

      <View style={styles.challengeFooter}>
        <View style={styles.participantInfo}>
          <Ionicons name="people-outline" size={16} color={COLORS.textSecondary} />
          <Text style={styles.participantText}>{challenge.participants.toLocaleString()} joined</Text>
        </View>
        <View style={styles.rewardInfo}>
          <Ionicons name="gift-outline" size={16} color={BRAND.purple} />
          <Text style={styles.rewardText}>{challenge.reward}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.joinChallengeButton} onPress={onJoin}>
        <Text style={styles.joinChallengeText}>Join Challenge</Text>
      </TouchableOpacity>
    </View>
  );
};

// ============================================
// LEADERBOARD
// ============================================

interface LeaderboardProps {
  users: User[];
  metric: 'streak' | 'todayMinutes' | 'level';
}

const Leaderboard: React.FC<LeaderboardProps> = ({ users, metric }) => {
  const sortedUsers = [...users].sort((a, b) => b[metric] - a[metric]);

  const getMetricValue = (user: User) => {
    switch (metric) {
      case 'streak':
        return `${user.streak} days`;
      case 'todayMinutes':
        return `${user.todayMinutes}m`;
      case 'level':
        return `Lv ${user.level}`;
    }
  };

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return { emoji: '🥇', color: '#FFD700' };
      case 2:
        return { emoji: '🥈', color: '#C0C0C0' };
      case 3:
        return { emoji: '🥉', color: '#CD7F32' };
      default:
        return null;
    }
  };

  return (
    <View style={styles.leaderboard}>
      {sortedUsers.map((user, index) => {
        const badge = getRankBadge(index + 1);
        return (
          <View
            key={user.id}
            style={[styles.leaderboardRow, index < 3 && styles.topThree]}
          >
            <View style={styles.rankContainer}>
              {badge ? (
                <Text style={styles.rankEmoji}>{badge.emoji}</Text>
              ) : (
                <Text style={styles.rankNumber}>{index + 1}</Text>
              )}
            </View>
            <UserAvatar user={user} size={40} showStatus={false} />
            <View style={styles.leaderboardInfo}>
              <Text style={styles.leaderboardName}>{user.name}</Text>
              <StatusIndicator status={user.status} size={8} />
            </View>
            <Text style={styles.leaderboardValue}>{getMetricValue(user)}</Text>
          </View>
        );
      })}
    </View>
  );
};

// ============================================
// FOCUS ROOM CARD
// ============================================

interface RoomCardProps {
  room: FocusRoom;
  onJoin: () => void;
}

const RoomCard: React.FC<RoomCardProps> = ({ room, onJoin }) => {
  const activeCount = room.participants.filter((p) => p.isActive).length;
  const typeIcon = room.type === 'private' ? '🔒' : room.type === 'matched' ? '🎯' : '🌐';

  return (
    <View style={styles.roomCard}>
      <View style={styles.roomCardHeader}>
        <Text style={styles.roomCardName}>{room.name}</Text>
        <Text style={styles.roomCardType}>{typeIcon}</Text>
      </View>
      <View style={styles.roomCardMeta}>
        <Text style={styles.roomCardMetaText}>{room.focusMode}</Text>
        <Text style={styles.roomCardDot}>·</Text>
        <Text style={styles.roomCardMetaText}>{room.durationMinutes} min</Text>
        <Text style={styles.roomCardDot}>·</Text>
        <Text style={styles.roomCardMetaText}>{activeCount}/{room.maxParticipants}</Text>
      </View>
      <View style={styles.roomCardFooter}>
        <View style={styles.roomCardAvatars}>
          {room.participants.filter((p) => p.isActive).slice(0, 4).map((p, idx) => (
            <View key={p.id} style={[styles.roomCardAvatar, { marginLeft: idx > 0 ? -8 : 0 }]}>
              <Text style={styles.roomCardAvatarEmoji}>{p.avatar}</Text>
            </View>
          ))}
        </View>
        <TouchableOpacity style={styles.roomJoinButton} onPress={onJoin}>
          <Text style={styles.roomJoinText}>Join</Text>
          <Ionicons name="arrow-forward" size={14} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ============================================
// CREATE PARTY MODAL
// ============================================

interface CreatePartyModalProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (party: Partial<FocusParty>) => void;
}

const CreatePartyModal: React.FC<CreatePartyModalProps> = ({ visible, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [duration, setDuration] = useState(45);
  const [isPrivate, setIsPrivate] = useState(false);
  const [maxParticipants, setMaxParticipants] = useState(8);

  const handleCreate = () => {
    onCreate({
      name: name || 'Focus Party',
      duration,
      isLocked: isPrivate,
      maxParticipants,
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.modalCancel}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Create Focus Party</Text>
          <TouchableOpacity onPress={handleCreate}>
            <Text style={styles.modalDone}>Create</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <Text style={styles.inputLabel}>Party Name</Text>
          <TextInput
            style={styles.textInput}
            value={name}
            onChangeText={setName}
            placeholder="e.g., Morning Focus Club"
            placeholderTextColor={COLORS.textTertiary}
          />

          <Text style={styles.inputLabel}>Duration</Text>
          <View style={styles.durationOptions}>
            {[25, 45, 60, 90].map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.durationOption, duration === d && styles.durationSelected]}
                onPress={() => setDuration(d)}
              >
                <Text
                  style={[
                    styles.durationText,
                    duration === d && styles.durationTextSelected,
                  ]}
                >
                  {d} min
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.inputLabel}>Max Participants</Text>
          <View style={styles.durationOptions}>
            {[4, 6, 8, 10].map((p) => (
              <TouchableOpacity
                key={p}
                style={[styles.durationOption, maxParticipants === p && styles.durationSelected]}
                onPress={() => setMaxParticipants(p)}
              >
                <Text
                  style={[
                    styles.durationText,
                    maxParticipants === p && styles.durationTextSelected,
                  ]}
                >
                  {p}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.privateToggle}
            onPress={() => setIsPrivate(!isPrivate)}
          >
            <View style={styles.privateInfo}>
              <Ionicons
                name={isPrivate ? 'lock-closed' : 'lock-open-outline'}
                size={20}
                color={isPrivate ? BRAND.blue : COLORS.textSecondary}
              />
              <View style={styles.privateText}>
                <Text style={styles.privateTitle}>Private Party</Text>
                <Text style={styles.privateDesc}>Only invited friends can join</Text>
              </View>
            </View>
            <View style={[styles.toggle, isPrivate && styles.toggleOn]}>
              <View style={[styles.toggleKnob, isPrivate && styles.toggleKnobOn]} />
            </View>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

// ============================================
// MAIN SOCIAL SCREEN
// ============================================

type TabType = 'rooms' | 'partners' | 'leaderboard' | 'challenges';

export function SocialScreen() {
  const [activeTab, setActiveTab] = useState<TabType>('rooms');
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [leaderboardMetric, setLeaderboardMetric] = useState<'streak' | 'todayMinutes' | 'level'>('streak');

  // Focus Rooms state
  const [focusRooms, setFocusRooms] = useState<FocusRoom[]>([]);
  const [activeRoom, setActiveRoom] = useState<FocusRoom | null>(null);
  const [showLobby, setShowLobby] = useState(false);
  const [showMatchmaker, setShowMatchmaker] = useState(false);
  const [localUserId, setLocalUserId] = useState('');
  const [inviteCode, setInviteCode] = useState('');

  // Load rooms and user ID on mount
  useEffect(() => {
    loadRooms();
    loadUserId();
  }, []);

  const loadUserId = async () => {
    let userId = await AsyncStorage.getItem('user_id');
    if (!userId) {
      userId = `user_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      await AsyncStorage.setItem('user_id', userId);
    }
    setLocalUserId(userId);
  };

  const loadRooms = async () => {
    try {
      const [publicRooms, active] = await Promise.all([
        FocusRoomsService.getPublicRooms(),
        FocusRoomsService.getActiveRoom(),
      ]);
      setFocusRooms(publicRooms);
      if (active && active.status !== 'completed' && active.status !== 'cancelled') {
        setActiveRoom(active);
      }
    } catch {
      // fallback
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadRooms();
    setRefreshing(false);
  }, []);

  const handleCreateRoom = async (params: Partial<FocusParty>) => {
    if (!localUserId) return;
    try {
      const room = await FocusRoomsService.createRoom(
        {
          name: params.name || 'Focus Room',
          type: (params.isLocked ? 'private' : 'public') as RoomType,
          focusMode: 'general',
          durationMinutes: params.duration || 25,
          maxParticipants: params.maxParticipants || 6,
        },
        localUserId,
      );
      setActiveRoom(room);
      setShowLobby(true);
      await loadRooms();
    } catch {
      console.log('Failed to create room');
    }
  };

  const handleJoinRoom = async (roomId: string) => {
    if (!localUserId) return;
    try {
      const room = await FocusRoomsService.joinRoom(roomId, localUserId, 'You');
      if (room) {
        setActiveRoom(room);
        setShowLobby(true);
      }
    } catch {
      console.log('Failed to join room');
    }
  };

  const handleJoinByInvite = async () => {
    if (!inviteCode.trim() || !localUserId) return;
    try {
      const room = await FocusRoomsService.joinByInviteCode(inviteCode.trim(), localUserId, 'You');
      if (room) {
        setActiveRoom(room);
        setShowLobby(true);
        setInviteCode('');
      }
    } catch {
      console.log('Invalid invite code');
    }
  };

  const handleMatchedRoom = async (room: FocusRoom) => {
    setActiveRoom(room);
    setShowMatchmaker(false);
    setShowLobby(true);
    await loadRooms();
  };

  const handleStartRoom = async () => {
    if (!activeRoom) return;
    try {
      const started = await FocusRoomsService.startRoom(activeRoom.id);
      if (started) setActiveRoom(started);
    } catch {
      // ignore
    }
  };

  const handleLeaveRoom = async () => {
    if (!activeRoom || !localUserId) return;
    await FocusRoomsService.leaveRoom(activeRoom.id, localUserId);
    setActiveRoom(null);
    setShowLobby(false);
    await loadRooms();
  };

  const partners = MOCK_USERS.filter((u) => u.isPartner);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'rooms':
        return (
          <View style={styles.tabContent}>
            {/* Auto-Match Button */}
            <TouchableOpacity
              style={styles.createPartyButton}
              onPress={() => setShowMatchmaker(true)}
            >
              <LinearGradient
                colors={[BRAND.blue, BRAND.blueLight]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.createPartyGradient}
              >
                <Ionicons name="people-outline" size={24} color="#fff" />
                <Text style={styles.createPartyText}>Find Co-focusers</Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Create Room + Join by Code Row */}
            <View style={styles.roomActionRow}>
              <TouchableOpacity
                style={styles.roomActionButton}
                onPress={() => setShowCreateModal(true)}
              >
                <Ionicons name="add-circle-outline" size={20} color={BRAND.blue} />
                <Text style={styles.roomActionText}>Create Room</Text>
              </TouchableOpacity>
              <View style={styles.inviteCodeInput}>
                <TextInput
                  style={styles.inviteCodeField}
                  value={inviteCode}
                  onChangeText={setInviteCode}
                  placeholder="Invite code"
                  placeholderTextColor={COLORS.textTertiary}
                  autoCapitalize="characters"
                  maxLength={6}
                />
                <TouchableOpacity
                  style={[styles.inviteJoinBtn, !inviteCode.trim() && { opacity: 0.4 }]}
                  onPress={handleJoinByInvite}
                  disabled={!inviteCode.trim()}
                >
                  <Text style={styles.inviteJoinText}>Join</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Active Room Banner */}
            {activeRoom && (activeRoom.status === 'waiting' || activeRoom.status === 'active') && (
              <TouchableOpacity style={styles.activeRoomBanner} onPress={() => setShowLobby(true)}>
                <View style={styles.activeRoomDot} />
                <View style={styles.activeRoomInfo}>
                  <Text style={styles.activeRoomName}>{activeRoom.name}</Text>
                  <Text style={styles.activeRoomMeta}>
                    {activeRoom.participants.filter((p) => p.isActive).length} participants · {activeRoom.status}
                  </Text>
                </View>
                <Text style={styles.activeRoomArrow}>→</Text>
              </TouchableOpacity>
            )}

            {/* Public Rooms */}
            <Text style={styles.sectionTitle}>Available Focus Rooms</Text>
            {focusRooms.length > 0 ? (
              focusRooms.map((room) => (
                <RoomCard key={room.id} room={room} onJoin={() => handleJoinRoom(room.id)} />
              ))
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🏠</Text>
                <Text style={styles.emptyTitle}>No rooms available</Text>
                <Text style={styles.emptyText}>
                  Create a room or use "Find Co-focusers" to get matched automatically!
                </Text>
              </View>
            )}

            {/* Legacy Parties (kept for backwards compat) */}
            {MOCK_PARTIES.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>Featured Sessions</Text>
                {MOCK_PARTIES.map((party) => (
                  <PartyCard
                    key={party.id}
                    party={party}
                    onJoin={() => console.log('Join party:', party.id)}
                  />
                ))}
              </>
            )}
          </View>
        );

      case 'partners':
        return (
          <View style={styles.tabContent}>
            {/* Add Partner Button */}
            <TouchableOpacity style={styles.addPartnerButton}>
              <Ionicons name="person-add-outline" size={20} color={BRAND.blue} />
              <Text style={styles.addPartnerText}>Invite Accountability Partner</Text>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Your Partners</Text>
            {partners.length > 0 ? (
              partners.map((partner) => (
                <PartnerCard
                  key={partner.id}
                  partner={partner}
                  onMessage={() => console.log('Message:', partner.id)}
                  onNudge={() => console.log('Nudge:', partner.id)}
                />
              ))
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🤝</Text>
                <Text style={styles.emptyTitle}>No partners yet</Text>
                <Text style={styles.emptyText}>
                  Invite a friend to be your accountability partner and stay focused together!
                </Text>
              </View>
            )}
          </View>
        );

      case 'leaderboard':
        return (
          <View style={styles.tabContent}>
            {/* Metric Selector */}
            <View style={styles.metricSelector}>
              {(['streak', 'todayMinutes', 'level'] as const).map((metric) => (
                <TouchableOpacity
                  key={metric}
                  style={[
                    styles.metricOption,
                    leaderboardMetric === metric && styles.metricSelected,
                  ]}
                  onPress={() => setLeaderboardMetric(metric)}
                >
                  <Text
                    style={[
                      styles.metricText,
                      leaderboardMetric === metric && styles.metricTextSelected,
                    ]}
                  >
                    {metric === 'streak' ? 'Streaks' : metric === 'todayMinutes' ? 'Today' : 'Level'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Leaderboard users={MOCK_USERS} metric={leaderboardMetric} />
          </View>
        );

      case 'challenges':
        return (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Active Challenges</Text>
            {MOCK_CHALLENGES.map((challenge) => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                onJoin={() => console.log('Join challenge:', challenge.id)}
              />
            ))}
          </View>
        );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Social</Text>
        <Text style={styles.headerSubtitle}>Focus together, grow together</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['rooms', 'partners', 'leaderboard', 'challenges'] as const).map((tab) => {
          const labels: Record<TabType, string> = {
            rooms: 'Rooms',
            partners: 'Partners',
            leaderboard: 'Leaderboard',
            challenges: 'Challenges',
          };
          return (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {labels[tab]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BRAND.blue} />
        }
      >
        {renderTabContent()}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Create Party Modal (creates a room now) */}
      <CreatePartyModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateRoom}
      />

      {/* Focus Room Lobby */}
      {activeRoom && (
        <FocusRoomLobby
          visible={showLobby}
          room={activeRoom}
          isHost={activeRoom.hostId === localUserId}
          onStart={handleStartRoom}
          onLeave={handleLeaveRoom}
          onClose={() => setShowLobby(false)}
        />
      )}

      {/* Room Matchmaker */}
      <RoomMatchmaker
        visible={showMatchmaker}
        userId={localUserId}
        displayName="You"
        onMatched={handleMatchedRoom}
        onClose={() => setShowMatchmaker(false)}
      />
    </SafeAreaView>
  );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  // Tabs
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: BRAND.blue,
  },
  tabText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  tabTextActive: {
    color: BRAND.blue,
    fontWeight: '600',
  },

  // Content
  content: {
    flex: 1,
  },
  tabContent: {
    padding: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
    marginTop: SPACING.md,
  },

  // Status Indicator
  statusIndicatorContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusIndicator: {},

  // Avatar
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    backgroundColor: COLORS.bgSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEmoji: {},
  statusBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.card,
    borderRadius: 10,
    padding: 2,
  },
  levelBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: BRAND.blue,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  levelText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },

  // Party Card
  partyCard: {
    marginBottom: SPACING.md,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  partyGradient: {
    padding: SPACING.lg,
  },
  partyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  partyInfo: {},
  partyName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: '#fff',
  },
  partyHost: {
    marginTop: 4,
  },
  partyHostText: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  lockBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 6,
  },
  partyTimer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  partyTimeText: {
    fontSize: FONT_SIZES.md,
    color: 'rgba(255,255,255,0.9)',
    marginLeft: 6,
  },
  partyParticipants: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  participantAvatars: {
    flexDirection: 'row',
  },
  participantAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  participantEmoji: {
    fontSize: 16,
  },
  moreParticipants: {
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  moreText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  participantCount: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: RADIUS.lg,
    padding: SPACING.sm,
  },
  joinButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    marginRight: 6,
  },

  // Create Party
  createPartyButton: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  createPartyGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
  },
  createPartyText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },

  // Partner Card
  partnerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  partnerInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  partnerName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  partnerStats: {
    flexDirection: 'row',
    marginTop: 4,
    gap: SPACING.md,
  },
  partnerStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  partnerStatText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  partnerActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  nudgeButton: {
    padding: SPACING.xs,
  },
  messageButton: {
    padding: SPACING.xs,
  },
  addPartnerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BRAND.blue + '15',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: BRAND.blue + '30',
    borderStyle: 'dashed',
  },
  addPartnerText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: BRAND.blue,
    marginLeft: 8,
  },

  // Challenge Card
  challengeCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  challengeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  challengeIcon: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  challengeInfo: {
    flex: 1,
  },
  challengeTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  challengeDesc: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  challengeProgress: {
    marginBottom: SPACING.md,
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.bgSecondary,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: BRAND.blue,
    borderRadius: 4,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  progressText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  daysLeft: {
    fontSize: FONT_SIZES.xs,
    color: BRAND.orange,
    fontWeight: '500',
  },
  challengeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  participantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  participantText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  rewardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rewardText: {
    fontSize: FONT_SIZES.xs,
    color: BRAND.purple,
    fontWeight: '500',
  },
  joinChallengeButton: {
    backgroundColor: BRAND.blue,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    alignItems: 'center',
  },
  joinChallengeText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: '#fff',
  },

  // Leaderboard
  leaderboard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  leaderboardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  topThree: {
    backgroundColor: COLORS.bgSecondary,
  },
  rankContainer: {
    width: 32,
    alignItems: 'center',
  },
  rankEmoji: {
    fontSize: 20,
  },
  rankNumber: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  leaderboardInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: SPACING.md,
    gap: 8,
  },
  leaderboardName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
  },
  leaderboardValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: BRAND.blue,
  },
  metricSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADIUS.lg,
    padding: 4,
    marginBottom: SPACING.md,
  },
  metricOption: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: RADIUS.md,
  },
  metricSelected: {
    backgroundColor: COLORS.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  metricText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  metricTextSelected: {
    color: BRAND.blue,
    fontWeight: '600',
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SPACING.lg,
  },

  // Modal
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalCancel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  modalTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalDone: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: BRAND.blue,
  },
  modalContent: {
    flex: 1,
    padding: SPACING.lg,
  },
  inputLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
    marginTop: SPACING.md,
  },
  textInput: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  durationOptions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  durationOption: {
    flex: 1,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  durationSelected: {
    borderColor: BRAND.blue,
    backgroundColor: BRAND.blue + '10',
  },
  durationText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
  },
  durationTextSelected: {
    color: BRAND.blue,
    fontWeight: '600',
  },
  privateToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.lg,
  },
  privateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  privateText: {},
  privateTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
  },
  privateDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.bgSecondary,
    padding: 2,
    justifyContent: 'center',
  },
  toggleOn: {
    backgroundColor: BRAND.blue,
  },
  toggleKnob: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleKnobOn: {
    alignSelf: 'flex-end',
  },

  // Focus Room Card
  roomCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  roomCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  roomCardName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  roomCardType: {
    fontSize: 16,
  },
  roomCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: SPACING.sm,
  },
  roomCardMetaText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  roomCardDot: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textTertiary,
  },
  roomCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roomCardAvatars: {
    flexDirection: 'row',
  },
  roomCardAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.card,
  },
  roomCardAvatarEmoji: {
    fontSize: 14,
  },
  roomJoinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BRAND.blue,
    paddingVertical: 6,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    gap: 4,
  },
  roomJoinText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: '#fff',
  },

  // Room Action Row
  roomActionRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  roomActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BRAND.blue + '15',
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: BRAND.blue + '30',
    borderStyle: 'dashed',
    gap: 6,
  },
  roomActionText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: BRAND.blue,
  },
  inviteCodeInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  inviteCodeField: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
    letterSpacing: 1,
  },
  inviteJoinBtn: {
    backgroundColor: BRAND.blue,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  inviteJoinText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: '#fff',
  },

  // Active Room Banner
  activeRoomBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BRAND.blue + '10',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: BRAND.blue + '20',
  },
  activeRoomDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#34C759',
    marginRight: SPACING.sm,
  },
  activeRoomInfo: {
    flex: 1,
  },
  activeRoomName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: BRAND.blue,
  },
  activeRoomMeta: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  activeRoomArrow: {
    fontSize: FONT_SIZES.lg,
    color: BRAND.blue,
  },
});

export default SocialScreen;
