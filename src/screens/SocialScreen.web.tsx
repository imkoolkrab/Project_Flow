/**
 * SocialScreen - Web Version
 * Simplified social features for web platform
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  bg: '#F2F2F7',
  card: '#FFFFFF',
  textPrimary: '#000000',
  textSecondary: '#3C3C43',
  textTertiary: '#8E8E93',
  blue: '#0D7C66',
  pink: '#E8863A',
  green: '#34C759',
  orange: '#E8863A',
  purple: '#14A38B',
};

// Mock data for friends
const MOCK_FRIENDS = [
  { id: '1', name: 'Sarah', avatar: '👩', streak: 15, status: 'focusing', minutes: 45 },
  { id: '2', name: 'Mike', avatar: '👨', streak: 23, status: 'idle', minutes: 120 },
  { id: '3', name: 'Emma', avatar: '👧', streak: 7, status: 'focusing', minutes: 30 },
  { id: '4', name: 'James', avatar: '🧑', streak: 31, status: 'idle', minutes: 90 },
];

// Mock leaderboard
const MOCK_LEADERBOARD = [
  { rank: 1, name: 'Alex', minutes: 2450, streak: 45 },
  { rank: 2, name: 'Jordan', minutes: 2280, streak: 38 },
  { rank: 3, name: 'Taylor', minutes: 2100, streak: 32 },
  { rank: 4, name: 'You', minutes: 1890, streak: 28, isMe: true },
  { rank: 5, name: 'Casey', minutes: 1750, streak: 25 },
];

export function SocialScreen() {
  const [activeTab, setActiveTab] = useState<'friends' | 'leaderboard' | 'rooms'>('friends');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Social</Text>
        <TouchableOpacity style={styles.addButton}>
          <Ionicons name="person-add" size={24} color={COLORS.blue} />
        </TouchableOpacity>
      </View>

      {/* Tab Selector */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'friends' && styles.tabActive]}
          onPress={() => setActiveTab('friends')}
        >
          <Text style={[styles.tabText, activeTab === 'friends' && styles.tabTextActive]}>
            Friends
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'leaderboard' && styles.tabActive]}
          onPress={() => setActiveTab('leaderboard')}
        >
          <Text style={[styles.tabText, activeTab === 'leaderboard' && styles.tabTextActive]}>
            Leaderboard
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'rooms' && styles.tabActive]}
          onPress={() => setActiveTab('rooms')}
        >
          <Text style={[styles.tabText, activeTab === 'rooms' && styles.tabTextActive]}>
            Rooms
          </Text>
        </TouchableOpacity>
      </View>

      {/* Friends Tab */}
      {activeTab === 'friends' && (
        <View>
          {/* Search */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color={COLORS.textTertiary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search friends..."
              placeholderTextColor={COLORS.textTertiary}
            />
          </View>

          {/* Online Now */}
          <Text style={styles.sectionTitle}>Focusing Now</Text>
          <View style={styles.friendsList}>
            {MOCK_FRIENDS.filter(f => f.status === 'focusing').map(friend => (
              <View key={friend.id} style={styles.friendCard}>
                <View style={styles.friendAvatar}>
                  <Text style={styles.avatarEmoji}>{friend.avatar}</Text>
                  <View style={styles.statusDot} />
                </View>
                <View style={styles.friendInfo}>
                  <Text style={styles.friendName}>{friend.name}</Text>
                  <Text style={styles.friendStatus}>
                    <Ionicons name="flame" size={12} color={COLORS.orange} /> {friend.streak} day streak
                  </Text>
                </View>
                <TouchableOpacity style={styles.joinButton}>
                  <Text style={styles.joinButtonText}>Join</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* All Friends */}
          <Text style={styles.sectionTitle}>All Friends</Text>
          <View style={styles.friendsList}>
            {MOCK_FRIENDS.map(friend => (
              <View key={friend.id} style={styles.friendCard}>
                <View style={styles.friendAvatar}>
                  <Text style={styles.avatarEmoji}>{friend.avatar}</Text>
                </View>
                <View style={styles.friendInfo}>
                  <Text style={styles.friendName}>{friend.name}</Text>
                  <Text style={styles.friendStatus}>
                    {friend.minutes} min this week
                  </Text>
                </View>
                <TouchableOpacity style={styles.messageButton}>
                  <Ionicons name="chatbubble" size={20} color={COLORS.blue} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Leaderboard Tab */}
      {activeTab === 'leaderboard' && (
        <View>
          <View style={styles.leaderboardHeader}>
            <Text style={styles.leaderboardTitle}>Weekly Rankings</Text>
            <Text style={styles.leaderboardSubtitle}>Top focus achievers</Text>
          </View>

          {/* Top 3 Podium */}
          <View style={styles.podium}>
            <View style={styles.podiumPlace}>
              <Text style={styles.podiumAvatar}>🥈</Text>
              <Text style={styles.podiumName}>{MOCK_LEADERBOARD[1].name}</Text>
              <Text style={styles.podiumScore}>{MOCK_LEADERBOARD[1].minutes}m</Text>
            </View>
            <View style={[styles.podiumPlace, styles.podiumFirst]}>
              <Text style={styles.podiumCrown}>👑</Text>
              <Text style={styles.podiumAvatar}>🥇</Text>
              <Text style={styles.podiumName}>{MOCK_LEADERBOARD[0].name}</Text>
              <Text style={styles.podiumScore}>{MOCK_LEADERBOARD[0].minutes}m</Text>
            </View>
            <View style={styles.podiumPlace}>
              <Text style={styles.podiumAvatar}>🥉</Text>
              <Text style={styles.podiumName}>{MOCK_LEADERBOARD[2].name}</Text>
              <Text style={styles.podiumScore}>{MOCK_LEADERBOARD[2].minutes}m</Text>
            </View>
          </View>

          {/* Full Leaderboard */}
          <View style={styles.leaderboardList}>
            {MOCK_LEADERBOARD.map(entry => (
              <View
                key={entry.rank}
                style={[styles.leaderboardRow, entry.isMe && styles.leaderboardRowMe]}
              >
                <Text style={styles.leaderboardRank}>#{entry.rank}</Text>
                <Text style={styles.leaderboardName}>
                  {entry.name} {entry.isMe && '(You)'}
                </Text>
                <View style={styles.leaderboardStats}>
                  <Text style={styles.leaderboardMinutes}>{entry.minutes}m</Text>
                  <View style={styles.streakBadge}>
                    <Ionicons name="flame" size={12} color={COLORS.orange} />
                    <Text style={styles.streakText}>{entry.streak}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Focus Rooms Tab */}
      {activeTab === 'rooms' && (
        <View>
          <Text style={styles.sectionTitle}>Active Rooms</Text>

          <View style={styles.roomCard}>
            <View style={styles.roomHeader}>
              <Text style={styles.roomEmoji}>📚</Text>
              <View style={styles.roomInfo}>
                <Text style={styles.roomName}>Deep Work Session</Text>
                <Text style={styles.roomParticipants}>12 people focusing</Text>
              </View>
              <View style={styles.roomLive}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.joinRoomButton}>
              <Text style={styles.joinRoomText}>Join Room</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.roomCard}>
            <View style={styles.roomHeader}>
              <Text style={styles.roomEmoji}>💻</Text>
              <View style={styles.roomInfo}>
                <Text style={styles.roomName}>Coding Focus</Text>
                <Text style={styles.roomParticipants}>8 people focusing</Text>
              </View>
              <View style={styles.roomLive}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.joinRoomButton}>
              <Text style={styles.joinRoomText}>Join Room</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.createRoomButton}>
            <Ionicons name="add-circle" size={24} color={COLORS.blue} />
            <Text style={styles.createRoomText}>Create a Room</Text>
          </TouchableOpacity>
        </View>
      )}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: COLORS.blue,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 24,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  friendsList: {
    marginBottom: 24,
  },
  friendCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  friendAvatar: {
    position: 'relative',
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: {
    fontSize: 24,
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.green,
    borderWidth: 2,
    borderColor: COLORS.card,
  },
  friendInfo: {
    flex: 1,
    marginLeft: 12,
  },
  friendName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  friendStatus: {
    fontSize: 13,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  joinButton: {
    backgroundColor: COLORS.blue,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  joinButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  messageButton: {
    padding: 8,
  },
  leaderboardHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  leaderboardTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  leaderboardSubtitle: {
    fontSize: 15,
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  podium: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    marginBottom: 24,
  },
  podiumPlace: {
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 16,
    marginHorizontal: 4,
    width: 100,
  },
  podiumFirst: {
    marginBottom: 20,
  },
  podiumCrown: {
    fontSize: 20,
    marginBottom: 4,
  },
  podiumAvatar: {
    fontSize: 32,
  },
  podiumName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  podiumScore: {
    fontSize: 12,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  leaderboardList: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    overflow: 'hidden',
  },
  leaderboardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  leaderboardRowMe: {
    backgroundColor: '#E8F5F1',
  },
  leaderboardRank: {
    width: 40,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textTertiary,
  },
  leaderboardName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  leaderboardStats: {
    alignItems: 'flex-end',
  },
  leaderboardMinutes: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  streakText: {
    fontSize: 12,
    color: COLORS.orange,
    marginLeft: 2,
  },
  roomCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  roomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  roomEmoji: {
    fontSize: 32,
  },
  roomInfo: {
    flex: 1,
    marginLeft: 12,
  },
  roomName: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  roomParticipants: {
    fontSize: 13,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  roomLive: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFE5E5',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.pink,
    marginRight: 4,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.pink,
  },
  joinRoomButton: {
    backgroundColor: COLORS.blue,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  joinRoomText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  createRoomButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 16,
    gap: 8,
    marginTop: 12,
  },
  createRoomText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.blue,
  },
});
