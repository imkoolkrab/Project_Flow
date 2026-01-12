/**
 * Social & Accountability Features
 * Focus together, grow together
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Animated,
  Dimensions,
  Image,
  FlatList,
  Share,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// ============================================
// TYPES
// ============================================

export interface FocusBuddy {
  id: string;
  name: string;
  avatar: string;
  status: 'focusing' | 'online' | 'offline' | 'break';
  currentStreak: number;
  todayMinutes: number;
  level: number;
  lastActive: Date;
  mutualAccountability: boolean;
}

export interface FocusGroup {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  activeNow: number;
  theme: 'productivity' | 'study' | 'work' | 'creative' | 'wellness';
  isPrivate: boolean;
  weeklyGoal: number;
  weeklyProgress: number;
  topMembers: FocusBuddy[];
}

export interface FocusRoom {
  id: string;
  name: string;
  host: FocusBuddy;
  participants: FocusBuddy[];
  sessionDuration: number;
  remainingTime: number;
  ambientSound: string;
  maxParticipants: number;
  isLocked: boolean;
}

export interface AccountabilityPact {
  id: string;
  partner: FocusBuddy;
  startDate: Date;
  dailyGoal: number;
  checkInTime: string;
  streak: number;
  totalDaysTogether: number;
  successRate: number;
}

export interface LeaderboardEntry {
  rank: number;
  user: FocusBuddy;
  score: number;
  change: 'up' | 'down' | 'same';
  badge?: string;
}

// ============================================
// MOCK DATA
// ============================================

const MOCK_BUDDIES: FocusBuddy[] = [
  { id: '1', name: 'Alex M.', avatar: '🧑‍💻', status: 'focusing', currentStreak: 45, todayMinutes: 120, level: 12, lastActive: new Date(), mutualAccountability: true },
  { id: '2', name: 'Sarah K.', avatar: '👩‍🎨', status: 'online', currentStreak: 23, todayMinutes: 60, level: 8, lastActive: new Date(), mutualAccountability: false },
  { id: '3', name: 'Mike R.', avatar: '👨‍🔬', status: 'break', currentStreak: 67, todayMinutes: 90, level: 15, lastActive: new Date(), mutualAccountability: true },
  { id: '4', name: 'Emma L.', avatar: '👩‍💼', status: 'offline', currentStreak: 12, todayMinutes: 45, level: 6, lastActive: new Date(Date.now() - 3600000), mutualAccountability: false },
];

const MOCK_GROUPS: FocusGroup[] = [
  { id: '1', name: 'Morning Focus Club', description: 'Early birds who crush their goals before 9 AM', memberCount: 1247, activeNow: 89, theme: 'productivity', isPrivate: false, weeklyGoal: 300, weeklyProgress: 245, topMembers: MOCK_BUDDIES.slice(0, 3) },
  { id: '2', name: 'Deep Work Collective', description: 'Cal Newport enthusiasts practicing deep work', memberCount: 892, activeNow: 156, theme: 'work', isPrivate: false, weeklyGoal: 420, weeklyProgress: 380, topMembers: MOCK_BUDDIES.slice(1, 4) },
  { id: '3', name: 'Study Squad', description: 'Students helping students focus and succeed', memberCount: 2341, activeNow: 234, theme: 'study', isPrivate: false, weeklyGoal: 360, weeklyProgress: 290, topMembers: MOCK_BUDDIES },
];

const MOCK_ROOMS: FocusRoom[] = [
  { id: '1', name: 'Silent Study Hall', host: MOCK_BUDDIES[0], participants: MOCK_BUDDIES.slice(0, 3), sessionDuration: 45, remainingTime: 23, ambientSound: 'library', maxParticipants: 10, isLocked: false },
  { id: '2', name: 'Creative Flow', host: MOCK_BUDDIES[1], participants: MOCK_BUDDIES.slice(1, 4), sessionDuration: 60, remainingTime: 45, ambientSound: 'lo-fi', maxParticipants: 8, isLocked: false },
];

// ============================================
// STATUS INDICATOR
// ============================================

const StatusIndicator: React.FC<{ status: FocusBuddy['status']; size?: number }> = ({ status, size = 12 }) => {
  const colors: Record<FocusBuddy['status'], string> = {
    focusing: '#4CAF50',
    online: '#2196F3',
    break: '#FF9800',
    offline: '#9E9E9E',
  };

  return (
    <View style={[styles.statusDot, { width: size, height: size, backgroundColor: colors[status] }]}>
      {status === 'focusing' && (
        <Animated.View style={[styles.pulseRing, { width: size * 2, height: size * 2, borderRadius: size }]} />
      )}
    </View>
  );
};

// ============================================
// FOCUS BUDDY CARD
// ============================================

interface BuddyCardProps {
  buddy: FocusBuddy;
  onPress: (buddy: FocusBuddy) => void;
  compact?: boolean;
}

export const BuddyCard: React.FC<BuddyCardProps> = ({ buddy, onPress, compact = false }) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (buddy.status === 'focusing') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.05, duration: 1000, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [buddy.status]);

  if (compact) {
    return (
      <TouchableOpacity style={styles.compactBuddyCard} onPress={() => onPress(buddy)}>
        <Text style={styles.buddyAvatar}>{buddy.avatar}</Text>
        <StatusIndicator status={buddy.status} size={8} />
        <Text style={styles.compactBuddyName} numberOfLines={1}>{buddy.name.split(' ')[0]}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <Animated.View style={{ transform: [{ scale: buddy.status === 'focusing' ? pulseAnim : 1 }] }}>
      <TouchableOpacity
        style={[styles.buddyCard, buddy.status === 'focusing' && styles.buddyCardFocusing]}
        onPress={() => onPress(buddy)}
      >
        <View style={styles.buddyHeader}>
          <Text style={styles.buddyAvatarLarge}>{buddy.avatar}</Text>
          <StatusIndicator status={buddy.status} />
        </View>
        <Text style={styles.buddyName}>{buddy.name}</Text>
        <Text style={styles.buddyStatus}>
          {buddy.status === 'focusing' ? `Focusing now` :
           buddy.status === 'online' ? 'Online' :
           buddy.status === 'break' ? 'Taking break' : 'Offline'}
        </Text>
        <View style={styles.buddyStats}>
          <View style={styles.buddyStat}>
            <Ionicons name="flame" size={14} color="#FF6B35" />
            <Text style={styles.buddyStatText}>{buddy.currentStreak}d</Text>
          </View>
          <View style={styles.buddyStat}>
            <Ionicons name="time" size={14} color="#4ECDC4" />
            <Text style={styles.buddyStatText}>{buddy.todayMinutes}m</Text>
          </View>
          <View style={styles.buddyStat}>
            <Ionicons name="star" size={14} color="#FFD93D" />
            <Text style={styles.buddyStatText}>Lv.{buddy.level}</Text>
          </View>
        </View>
        {buddy.mutualAccountability && (
          <View style={styles.pactBadge}>
            <Ionicons name="link" size={12} color="#fff" />
            <Text style={styles.pactBadgeText}>Pact</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

// ============================================
// FOCUS BUDDIES LIST
// ============================================

interface FocusBuddiesProps {
  buddies?: FocusBuddy[];
  onBuddyPress?: (buddy: FocusBuddy) => void;
  onInvite?: () => void;
}

export const FocusBuddies: React.FC<FocusBuddiesProps> = ({
  buddies = MOCK_BUDDIES,
  onBuddyPress = () => {},
  onInvite = () => {},
}) => {
  const [filter, setFilter] = useState<'all' | 'focusing' | 'pact'>('all');

  const filteredBuddies = buddies.filter(buddy => {
    if (filter === 'focusing') return buddy.status === 'focusing';
    if (filter === 'pact') return buddy.mutualAccountability;
    return true;
  });

  const focusingCount = buddies.filter(b => b.status === 'focusing').length;

  return (
    <View style={styles.buddiesContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Focus Buddies</Text>
        {focusingCount > 0 && (
          <View style={styles.focusingBadge}>
            <Text style={styles.focusingBadgeText}>{focusingCount} focusing now</Text>
          </View>
        )}
      </View>

      <View style={styles.filterRow}>
        {(['all', 'focusing', 'pact'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterButton, filter === f && styles.filterButtonActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterButtonText, filter === f && styles.filterButtonTextActive]}>
              {f === 'all' ? 'All' : f === 'focusing' ? 'Focusing' : 'Pact Partners'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.buddiesScroll}>
        <TouchableOpacity style={styles.addBuddyCard} onPress={onInvite}>
          <Ionicons name="person-add" size={28} color="#6C5CE7" />
          <Text style={styles.addBuddyText}>Invite</Text>
        </TouchableOpacity>
        {filteredBuddies.map((buddy) => (
          <BuddyCard key={buddy.id} buddy={buddy} onPress={onBuddyPress} />
        ))}
      </ScrollView>
    </View>
  );
};

// ============================================
// FOCUS ROOM CARD
// ============================================

interface FocusRoomCardProps {
  room: FocusRoom;
  onJoin: (room: FocusRoom) => void;
}

export const FocusRoomCard: React.FC<FocusRoomCardProps> = ({ room, onJoin }) => {
  const progress = 1 - (room.remainingTime / room.sessionDuration);

  return (
    <TouchableOpacity style={styles.roomCard} onPress={() => onJoin(room)}>
      <LinearGradient
        colors={['rgba(108, 92, 231, 0.1)', 'rgba(78, 205, 196, 0.1)']}
        style={styles.roomGradient}
      >
        <View style={styles.roomHeader}>
          <Text style={styles.roomName}>{room.name}</Text>
          {room.isLocked && <Ionicons name="lock-closed" size={16} color="#666" />}
        </View>

        <View style={styles.roomHost}>
          <Text style={styles.roomHostAvatar}>{room.host.avatar}</Text>
          <Text style={styles.roomHostName}>Hosted by {room.host.name}</Text>
        </View>

        <View style={styles.roomParticipants}>
          <View style={styles.avatarStack}>
            {room.participants.slice(0, 4).map((p, i) => (
              <View key={p.id} style={[styles.stackedAvatar, { marginLeft: i * -8 }]}>
                <Text style={styles.stackedAvatarText}>{p.avatar}</Text>
              </View>
            ))}
            {room.participants.length > 4 && (
              <View style={[styles.stackedAvatar, styles.moreAvatar, { marginLeft: 3 * -8 }]}>
                <Text style={styles.moreAvatarText}>+{room.participants.length - 4}</Text>
              </View>
            )}
          </View>
          <Text style={styles.participantCount}>
            {room.participants.length}/{room.maxParticipants}
          </Text>
        </View>

        <View style={styles.roomProgress}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.roomTime}>{room.remainingTime}m left</Text>
        </View>

        <View style={styles.roomAmbient}>
          <Ionicons name="musical-notes" size={14} color="#888" />
          <Text style={styles.roomAmbientText}>{room.ambientSound}</Text>
        </View>

        <TouchableOpacity style={styles.joinButton} onPress={() => onJoin(room)}>
          <Text style={styles.joinButtonText}>Join Room</Text>
        </TouchableOpacity>
      </LinearGradient>
    </TouchableOpacity>
  );
};

// ============================================
// FOCUS ROOMS SECTION
// ============================================

interface FocusRoomsProps {
  rooms?: FocusRoom[];
  onJoinRoom?: (room: FocusRoom) => void;
  onCreateRoom?: () => void;
}

export const FocusRooms: React.FC<FocusRoomsProps> = ({
  rooms = MOCK_ROOMS,
  onJoinRoom = () => {},
  onCreateRoom = () => {},
}) => {
  return (
    <View style={styles.roomsContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Live Focus Rooms</Text>
        <TouchableOpacity style={styles.createButton} onPress={onCreateRoom}>
          <Ionicons name="add-circle" size={24} color="#6C5CE7" />
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {rooms.map((room) => (
          <FocusRoomCard key={room.id} room={room} onJoin={onJoinRoom} />
        ))}
      </ScrollView>
    </View>
  );
};

// ============================================
// ACCOUNTABILITY PACT CARD
// ============================================

interface AccountabilityPactCardProps {
  pact: AccountabilityPact;
  onCheckIn: () => void;
  onMessage: () => void;
}

export const AccountabilityPactCard: React.FC<AccountabilityPactCardProps> = ({
  pact,
  onCheckIn,
  onMessage,
}) => {
  const successColor = pact.successRate > 0.8 ? '#4CAF50' : pact.successRate > 0.5 ? '#FF9800' : '#F44336';

  return (
    <View style={styles.pactCard}>
      <LinearGradient
        colors={['#6C5CE7', '#a29bfe']}
        style={styles.pactGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.pactHeader}>
          <Text style={styles.pactTitle}>Accountability Pact</Text>
          <View style={styles.pactStreak}>
            <Ionicons name="flame" size={16} color="#FFD93D" />
            <Text style={styles.pactStreakText}>{pact.streak} days</Text>
          </View>
        </View>

        <View style={styles.pactPartner}>
          <Text style={styles.pactPartnerAvatar}>{pact.partner.avatar}</Text>
          <View style={styles.pactPartnerInfo}>
            <Text style={styles.pactPartnerName}>{pact.partner.name}</Text>
            <Text style={styles.pactPartnerMeta}>
              {pact.totalDaysTogether} days together
            </Text>
          </View>
        </View>

        <View style={styles.pactStats}>
          <View style={styles.pactStat}>
            <Text style={styles.pactStatValue}>{pact.dailyGoal}m</Text>
            <Text style={styles.pactStatLabel}>Daily Goal</Text>
          </View>
          <View style={styles.pactStat}>
            <Text style={styles.pactStatValue}>{pact.checkInTime}</Text>
            <Text style={styles.pactStatLabel}>Check-in</Text>
          </View>
          <View style={styles.pactStat}>
            <Text style={[styles.pactStatValue, { color: successColor }]}>
              {Math.round(pact.successRate * 100)}%
            </Text>
            <Text style={styles.pactStatLabel}>Success</Text>
          </View>
        </View>

        <View style={styles.pactActions}>
          <TouchableOpacity style={styles.pactActionButton} onPress={onCheckIn}>
            <Ionicons name="checkmark-circle" size={20} color="#fff" />
            <Text style={styles.pactActionText}>Check In</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.pactActionButton} onPress={onMessage}>
            <Ionicons name="chatbubble" size={20} color="#fff" />
            <Text style={styles.pactActionText}>Message</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
};

// ============================================
// LEADERBOARD
// ============================================

interface LeaderboardProps {
  entries?: LeaderboardEntry[];
  type?: 'weekly' | 'monthly' | 'allTime';
  onTypeChange?: (type: 'weekly' | 'monthly' | 'allTime') => void;
  currentUserId?: string;
}

const MOCK_LEADERBOARD: LeaderboardEntry[] = MOCK_BUDDIES.map((buddy, i) => ({
  rank: i + 1,
  user: buddy,
  score: [2450, 2120, 1890, 1650][i],
  change: (['up', 'same', 'down', 'up'] as const)[i],
  badge: i === 0 ? 'crown' : undefined,
}));

export const Leaderboard: React.FC<LeaderboardProps> = ({
  entries = MOCK_LEADERBOARD,
  type = 'weekly',
  onTypeChange = () => {},
  currentUserId = '1',
}) => {
  const [selectedType, setSelectedType] = useState(type);

  const handleTypeChange = (newType: typeof type) => {
    setSelectedType(newType);
    onTypeChange(newType);
  };

  return (
    <View style={styles.leaderboardContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Leaderboard</Text>
      </View>

      <View style={styles.leaderboardTabs}>
        {(['weekly', 'monthly', 'allTime'] as const).map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.leaderboardTab, selectedType === t && styles.leaderboardTabActive]}
            onPress={() => handleTypeChange(t)}
          >
            <Text style={[styles.leaderboardTabText, selectedType === t && styles.leaderboardTabTextActive]}>
              {t === 'weekly' ? 'Week' : t === 'monthly' ? 'Month' : 'All Time'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Top 3 Podium */}
      <View style={styles.podium}>
        {[1, 0, 2].map((idx) => {
          const entry = entries[idx];
          if (!entry) return null;
          const isFirst = idx === 0;
          return (
            <View key={entry.rank} style={[styles.podiumSpot, isFirst && styles.podiumFirst]}>
              {isFirst && (
                <View style={styles.crownContainer}>
                  <Text style={styles.crown}>👑</Text>
                </View>
              )}
              <Text style={[styles.podiumAvatar, isFirst && styles.podiumAvatarFirst]}>
                {entry.user.avatar}
              </Text>
              <Text style={styles.podiumName}>{entry.user.name.split(' ')[0]}</Text>
              <Text style={styles.podiumScore}>{entry.score}pts</Text>
              <View style={[styles.podiumRank, isFirst && styles.podiumRankFirst]}>
                <Text style={styles.podiumRankText}>{entry.rank}</Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* Rest of Leaderboard */}
      {entries.slice(3).map((entry) => (
        <View
          key={entry.rank}
          style={[styles.leaderboardRow, entry.user.id === currentUserId && styles.leaderboardRowCurrent]}
        >
          <Text style={styles.leaderboardRank}>{entry.rank}</Text>
          <Text style={styles.leaderboardAvatar}>{entry.user.avatar}</Text>
          <View style={styles.leaderboardInfo}>
            <Text style={styles.leaderboardName}>{entry.user.name}</Text>
            <View style={styles.leaderboardMeta}>
              <Ionicons name="flame" size={12} color="#FF6B35" />
              <Text style={styles.leaderboardStreak}>{entry.user.currentStreak}d</Text>
            </View>
          </View>
          <Text style={styles.leaderboardScore}>{entry.score}</Text>
          <Ionicons
            name={entry.change === 'up' ? 'arrow-up' : entry.change === 'down' ? 'arrow-down' : 'remove'}
            size={16}
            color={entry.change === 'up' ? '#4CAF50' : entry.change === 'down' ? '#F44336' : '#888'}
          />
        </View>
      ))}
    </View>
  );
};

// ============================================
// GROUP CARD
// ============================================

interface GroupCardProps {
  group: FocusGroup;
  onJoin: (group: FocusGroup) => void;
}

export const GroupCard: React.FC<GroupCardProps> = ({ group, onJoin }) => {
  const themeColors: Record<FocusGroup['theme'], [string, string]> = {
    productivity: ['#6C5CE7', '#a29bfe'],
    study: ['#00cec9', '#81ecec'],
    work: ['#fdcb6e', '#ffeaa7'],
    creative: ['#e17055', '#fab1a0'],
    wellness: ['#00b894', '#55efc4'],
  };

  const progress = group.weeklyProgress / group.weeklyGoal;

  return (
    <TouchableOpacity style={styles.groupCard} onPress={() => onJoin(group)}>
      <LinearGradient
        colors={themeColors[group.theme]}
        style={styles.groupGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.groupHeader}>
          <Text style={styles.groupName}>{group.name}</Text>
          {group.isPrivate && <Ionicons name="lock-closed" size={14} color="#fff" />}
        </View>

        <Text style={styles.groupDescription} numberOfLines={2}>{group.description}</Text>

        <View style={styles.groupStats}>
          <View style={styles.groupStat}>
            <Ionicons name="people" size={14} color="#fff" />
            <Text style={styles.groupStatText}>{group.memberCount}</Text>
          </View>
          <View style={styles.groupStat}>
            <View style={styles.activeDot} />
            <Text style={styles.groupStatText}>{group.activeNow} active</Text>
          </View>
        </View>

        <View style={styles.groupProgress}>
          <Text style={styles.groupProgressLabel}>Weekly Goal</Text>
          <View style={styles.groupProgressBar}>
            <View style={[styles.groupProgressFill, { width: `${Math.min(100, progress * 100)}%` }]} />
          </View>
          <Text style={styles.groupProgressText}>
            {group.weeklyProgress}/{group.weeklyGoal}m
          </Text>
        </View>

        <View style={styles.groupMembers}>
          {group.topMembers.slice(0, 3).map((member, i) => (
            <View key={member.id} style={[styles.groupMemberAvatar, { marginLeft: i * -6 }]}>
              <Text style={styles.groupMemberAvatarText}>{member.avatar}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

// ============================================
// FOCUS GROUPS SECTION
// ============================================

interface FocusGroupsProps {
  groups?: FocusGroup[];
  onJoinGroup?: (group: FocusGroup) => void;
  onCreateGroup?: () => void;
  onExplore?: () => void;
}

export const FocusGroups: React.FC<FocusGroupsProps> = ({
  groups = MOCK_GROUPS,
  onJoinGroup = () => {},
  onCreateGroup = () => {},
  onExplore = () => {},
}) => {
  return (
    <View style={styles.groupsContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Focus Groups</Text>
        <TouchableOpacity onPress={onExplore}>
          <Text style={styles.exploreLink}>Explore All</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {groups.map((group) => (
          <GroupCard key={group.id} group={group} onJoin={onJoinGroup} />
        ))}
        <TouchableOpacity style={styles.createGroupCard} onPress={onCreateGroup}>
          <Ionicons name="add" size={32} color="#6C5CE7" />
          <Text style={styles.createGroupText}>Create Group</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

// ============================================
// SHARE ACHIEVEMENT
// ============================================

interface ShareAchievementProps {
  title: string;
  description: string;
  stat: string;
  statLabel: string;
  onShare?: () => void;
}

export const ShareAchievement: React.FC<ShareAchievementProps> = ({
  title,
  description,
  stat,
  statLabel,
  onShare,
}) => {
  const handleShare = async () => {
    try {
      await Share.share({
        message: `${title}\n\n${description}\n\n${stat} ${statLabel}\n\nAchieved with Flow - Focus & Productivity App`,
      });
      onShare?.();
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  return (
    <TouchableOpacity style={styles.shareCard} onPress={handleShare}>
      <LinearGradient
        colors={['#6C5CE7', '#a29bfe']}
        style={styles.shareGradient}
      >
        <View style={styles.shareContent}>
          <View style={styles.shareIcon}>
            <Ionicons name="trophy" size={24} color="#FFD93D" />
          </View>
          <View style={styles.shareInfo}>
            <Text style={styles.shareTitle}>{title}</Text>
            <Text style={styles.shareDescription}>{description}</Text>
            <View style={styles.shareStat}>
              <Text style={styles.shareStatValue}>{stat}</Text>
              <Text style={styles.shareStatLabel}>{statLabel}</Text>
            </View>
          </View>
        </View>
        <View style={styles.shareButton}>
          <Ionicons name="share-social" size={20} color="#fff" />
          <Text style={styles.shareButtonText}>Share</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

// ============================================
// FOCUS TOGETHER WIDGET (Compact)
// ============================================

interface FocusTogetherWidgetProps {
  activeFriends: number;
  focusingNow: number;
  onPress?: () => void;
}

export const FocusTogetherWidget: React.FC<FocusTogetherWidgetProps> = ({
  activeFriends = 12,
  focusingNow = 5,
  onPress = () => {},
}) => {
  return (
    <TouchableOpacity style={styles.widgetCard} onPress={onPress}>
      <View style={styles.widgetHeader}>
        <Ionicons name="people" size={20} color="#6C5CE7" />
        <Text style={styles.widgetTitle}>Focus Together</Text>
      </View>
      <View style={styles.widgetStats}>
        <View style={styles.widgetStat}>
          <Text style={styles.widgetStatValue}>{focusingNow}</Text>
          <Text style={styles.widgetStatLabel}>Focusing Now</Text>
        </View>
        <View style={styles.widgetDivider} />
        <View style={styles.widgetStat}>
          <Text style={styles.widgetStatValue}>{activeFriends}</Text>
          <Text style={styles.widgetStatLabel}>Friends Active</Text>
        </View>
      </View>
      <View style={styles.widgetAvatars}>
        {MOCK_BUDDIES.slice(0, 4).map((buddy, i) => (
          <View key={buddy.id} style={[styles.widgetAvatar, { marginLeft: i === 0 ? 0 : -10 }]}>
            <Text style={styles.widgetAvatarText}>{buddy.avatar}</Text>
          </View>
        ))}
        <Text style={styles.widgetAvatarMore}>+{activeFriends - 4}</Text>
      </View>
    </TouchableOpacity>
  );
};

// ============================================
// MAIN SOCIAL SCREEN
// ============================================

interface SocialScreenProps {
  buddies?: FocusBuddy[];
  rooms?: FocusRoom[];
  groups?: FocusGroup[];
  leaderboard?: LeaderboardEntry[];
  pact?: AccountabilityPact;
}

export const SocialScreen: React.FC<SocialScreenProps> = ({
  buddies = MOCK_BUDDIES,
  rooms = MOCK_ROOMS,
  groups = MOCK_GROUPS,
  leaderboard = MOCK_LEADERBOARD,
  pact,
}) => {
  const mockPact: AccountabilityPact = {
    id: '1',
    partner: MOCK_BUDDIES[0],
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    dailyGoal: 60,
    checkInTime: '09:00',
    streak: 28,
    totalDaysTogether: 30,
    successRate: 0.93,
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.screenTitle}>Focus Community</Text>
      <Text style={styles.screenSubtitle}>Better together</Text>

      <AccountabilityPactCard
        pact={pact || mockPact}
        onCheckIn={() => console.log('Check in')}
        onMessage={() => console.log('Message')}
      />

      <FocusBuddies buddies={buddies} />
      <FocusRooms rooms={rooms} />
      <FocusGroups groups={groups} />
      <Leaderboard entries={leaderboard} />

      <ShareAchievement
        title="30-Day Focus Champion!"
        description="You've maintained an incredible 30-day focus streak"
        stat="30"
        statLabel="Day Streak"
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
  screenTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  screenSubtitle: {
    fontSize: 16,
    color: '#888',
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  // Status
  statusDot: {
    borderRadius: 6,
    position: 'absolute',
    top: 0,
    right: 0,
  },
  pulseRing: {
    position: 'absolute',
    top: -6,
    left: -6,
    borderWidth: 2,
    borderColor: '#4CAF50',
    opacity: 0.3,
  },
  // Buddy Card
  buddiesContainer: {
    marginBottom: 24,
  },
  buddiesScroll: {
    paddingVertical: 8,
  },
  buddyCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    width: 140,
    alignItems: 'center',
  },
  buddyCardFocusing: {
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  buddyHeader: {
    position: 'relative',
    marginBottom: 8,
  },
  buddyAvatar: {
    fontSize: 24,
  },
  buddyAvatarLarge: {
    fontSize: 40,
  },
  buddyName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
    textAlign: 'center',
  },
  buddyStatus: {
    fontSize: 12,
    color: '#888',
    marginBottom: 12,
  },
  buddyStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  buddyStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  buddyStatText: {
    fontSize: 11,
    color: '#ccc',
  },
  pactBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 4,
  },
  pactBadgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  compactBuddyCard: {
    alignItems: 'center',
    marginRight: 16,
    position: 'relative',
  },
  compactBuddyName: {
    fontSize: 11,
    color: '#ccc',
    marginTop: 4,
    width: 50,
    textAlign: 'center',
  },
  addBuddyCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    width: 140,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#333',
    borderStyle: 'dashed',
  },
  addBuddyText: {
    fontSize: 14,
    color: '#6C5CE7',
    marginTop: 8,
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#1a1a1a',
  },
  filterButtonActive: {
    backgroundColor: '#6C5CE7',
  },
  filterButtonText: {
    fontSize: 12,
    color: '#888',
  },
  filterButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  focusingBadge: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  focusingBadgeText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '500',
  },
  // Focus Room
  roomsContainer: {
    marginBottom: 24,
  },
  createButton: {
    padding: 4,
  },
  roomCard: {
    width: width * 0.75,
    marginRight: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  roomGradient: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  roomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  roomName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  roomHost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  roomHostAvatar: {
    fontSize: 20,
  },
  roomHostName: {
    fontSize: 13,
    color: '#aaa',
  },
  roomParticipants: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarStack: {
    flexDirection: 'row',
  },
  stackedAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#2a2a2a',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#1a1a1a',
  },
  stackedAvatarText: {
    fontSize: 14,
  },
  moreAvatar: {
    backgroundColor: '#444',
  },
  moreAvatarText: {
    fontSize: 10,
    color: '#fff',
  },
  participantCount: {
    fontSize: 13,
    color: '#888',
  },
  roomProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: '#333',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6C5CE7',
  },
  roomTime: {
    fontSize: 12,
    color: '#888',
  },
  roomAmbient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  roomAmbientText: {
    fontSize: 12,
    color: '#888',
    textTransform: 'capitalize',
  },
  joinButton: {
    backgroundColor: '#6C5CE7',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  joinButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  // Pact Card
  pactCard: {
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
  },
  pactGradient: {
    padding: 20,
  },
  pactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  pactTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  pactStreak: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  pactStreakText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  pactPartner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  pactPartnerAvatar: {
    fontSize: 48,
  },
  pactPartnerInfo: {
    flex: 1,
  },
  pactPartnerName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  pactPartnerMeta: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  pactStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 12,
    padding: 16,
  },
  pactStat: {
    alignItems: 'center',
  },
  pactStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  pactStatLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  pactActions: {
    flexDirection: 'row',
    gap: 12,
  },
  pactActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  pactActionText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  // Leaderboard
  leaderboardContainer: {
    marginBottom: 24,
  },
  leaderboardTabs: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  leaderboardTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  leaderboardTabActive: {
    backgroundColor: '#6C5CE7',
  },
  leaderboardTabText: {
    fontSize: 13,
    color: '#888',
  },
  leaderboardTabTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  podium: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    marginBottom: 24,
    paddingTop: 40,
  },
  podiumSpot: {
    alignItems: 'center',
    width: 90,
    paddingVertical: 16,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    marginHorizontal: 6,
  },
  podiumFirst: {
    paddingVertical: 24,
    backgroundColor: '#2a2a2a',
    transform: [{ translateY: -16 }],
  },
  crownContainer: {
    position: 'absolute',
    top: -30,
  },
  crown: {
    fontSize: 24,
  },
  podiumAvatar: {
    fontSize: 32,
    marginBottom: 8,
  },
  podiumAvatarFirst: {
    fontSize: 40,
  },
  podiumName: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
    marginBottom: 4,
  },
  podiumScore: {
    fontSize: 14,
    color: '#6C5CE7',
    fontWeight: '600',
  },
  podiumRank: {
    position: 'absolute',
    bottom: -10,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  podiumRankFirst: {
    backgroundColor: '#6C5CE7',
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  podiumRankText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: 'bold',
  },
  leaderboardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  leaderboardRowCurrent: {
    borderWidth: 1,
    borderColor: '#6C5CE7',
  },
  leaderboardRank: {
    width: 24,
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
    textAlign: 'center',
  },
  leaderboardAvatar: {
    fontSize: 24,
    marginHorizontal: 12,
  },
  leaderboardInfo: {
    flex: 1,
  },
  leaderboardName: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  leaderboardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  leaderboardStreak: {
    fontSize: 11,
    color: '#888',
  },
  leaderboardScore: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6C5CE7',
    marginRight: 8,
  },
  // Groups
  groupsContainer: {
    marginBottom: 24,
  },
  exploreLink: {
    fontSize: 14,
    color: '#6C5CE7',
    fontWeight: '500',
  },
  groupCard: {
    width: width * 0.7,
    marginRight: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  groupGradient: {
    padding: 16,
    minHeight: 180,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  groupName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
  },
  groupDescription: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 12,
    lineHeight: 18,
  },
  groupStats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  groupStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  groupStatText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4CAF50',
  },
  groupProgress: {
    marginBottom: 12,
  },
  groupProgressLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 4,
  },
  groupProgressBar: {
    height: 4,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  groupProgressFill: {
    height: '100%',
    backgroundColor: '#fff',
  },
  groupProgressText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '500',
  },
  groupMembers: {
    flexDirection: 'row',
  },
  groupMemberAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  groupMemberAvatarText: {
    fontSize: 12,
  },
  createGroupCard: {
    width: width * 0.35,
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#333',
    borderStyle: 'dashed',
    minHeight: 180,
  },
  createGroupText: {
    fontSize: 13,
    color: '#6C5CE7',
    marginTop: 8,
    fontWeight: '600',
  },
  // Share
  shareCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
  },
  shareGradient: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  shareContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  shareIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  shareInfo: {
    flex: 1,
  },
  shareTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  shareDescription: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  shareStat: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  shareStatValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD93D',
  },
  shareStatLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  shareButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  // Widget
  widgetCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
  },
  widgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  widgetTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  widgetStats: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  widgetStat: {
    flex: 1,
    alignItems: 'center',
  },
  widgetStatValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#6C5CE7',
  },
  widgetStatLabel: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  widgetDivider: {
    width: 1,
    backgroundColor: '#333',
  },
  widgetAvatars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  widgetAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2a2a2a',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#1a1a1a',
  },
  widgetAvatarText: {
    fontSize: 16,
  },
  widgetAvatarMore: {
    fontSize: 12,
    color: '#888',
    marginLeft: 8,
  },
});

export default SocialScreen;
