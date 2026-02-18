/**
 * Team Service - Social and collaborative features
 *
 * Features:
 * - Focus rooms (co-working sessions)
 * - Team leaderboards
 * - Accountability partners
 * - Team challenges
 * - Real-time presence
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar?: string;
  level: number;
  totalXP: number;
  currentStreak: number;
}

export interface FocusRoom {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  createdAt: number;
  maxParticipants: number;
  isPublic: boolean;
  password?: string;
  participants: RoomParticipant[];
  activeSession?: RoomSession;
}

export interface RoomParticipant {
  user: User;
  joinedAt: number;
  status: 'active' | 'focusing' | 'on-break' | 'idle';
  sessionStart?: number;
  sessionEnd?: number;
}

export interface RoomSession {
  startTime: number;
  duration: number; // minutes
  mode: 'synchronized' | 'flexible'; // everyone starts together or individually
}

export interface AccountabilityPartner {
  user: User;
  since: number;
  sharedGoals: string[];
  weeklyCheckIns: number;
  mutualStreak: number;
}

export interface TeamChallenge {
  id: string;
  name: string;
  description: string;
  icon: string;
  startDate: number;
  endDate: number;
  target: number;
  currentProgress: number;
  teamMembers: User[];
  reward: string;
}

export interface LeaderboardEntry {
  rank: number;
  user: User;
  score: number;
  change: number; // rank change from last period
}

export class TeamService {
  /**
   * Create a focus room
   */
  static async createRoom(
    name: string,
    description: string,
    isPublic: boolean,
    maxParticipants: number = 10,
    password?: string
  ): Promise<FocusRoom> {
    // In production, this would call a backend API
    const userId = await this.getCurrentUserId();

    const room: FocusRoom = {
      id: `room_${Date.now()}`,
      name,
      description,
      createdBy: userId,
      createdAt: Date.now(),
      maxParticipants,
      isPublic,
      password,
      participants: [],
    };

    // Save to local storage (in production, save to backend)
    await this.saveRoom(room);

    return room;
  }

  /**
   * Join a focus room
   */
  static async joinRoom(roomId: string, password?: string): Promise<boolean> {
    try {
      const room = await this.getRoom(roomId);
      if (!room) return false;

      // Check password
      if (room.password && room.password !== password) {
        throw new Error('Incorrect password');
      }

      // Check capacity
      if (room.participants.length >= room.maxParticipants) {
        throw new Error('Room is full');
      }

      const user = await this.getCurrentUser();
      const participant: RoomParticipant = {
        user,
        joinedAt: Date.now(),
        status: 'active',
      };

      room.participants.push(participant);
      await this.saveRoom(room);

      return true;
    } catch (error) {
      console.error('Join room error:', error);
      return false;
    }
  }

  /**
   * Leave a focus room
   */
  static async leaveRoom(roomId: string): Promise<void> {
    try {
      const room = await this.getRoom(roomId);
      if (!room) return;

      const userId = await this.getCurrentUserId();
      room.participants = room.participants.filter((p) => p.user.id !== userId);

      await this.saveRoom(room);
    } catch (error) {
      console.error('Leave room error:', error);
    }
  }

  /**
   * Start a synchronized session in a room
   */
  static async startRoomSession(roomId: string, duration: number): Promise<void> {
    try {
      const room = await this.getRoom(roomId);
      if (!room) return;

      room.activeSession = {
        startTime: Date.now(),
        duration,
        mode: 'synchronized',
      };

      // Update all participants to focusing status
      room.participants.forEach((p) => {
        p.status = 'focusing';
        p.sessionStart = Date.now();
        p.sessionEnd = Date.now() + duration * 60 * 1000;
      });

      await this.saveRoom(room);
    } catch (error) {
      console.error('Start room session error:', error);
    }
  }

  /**
   * Get public rooms
   */
  static async getPublicRooms(): Promise<FocusRoom[]> {
    // In production, fetch from backend
    const rooms = await this.getAllRooms();
    return rooms.filter((r) => r.isPublic);
  }

  /**
   * Get user's rooms
   */
  static async getUserRooms(): Promise<FocusRoom[]> {
    const userId = await this.getCurrentUserId();
    const rooms = await this.getAllRooms();
    return rooms.filter(
      (r) => r.createdBy === userId || r.participants.some((p) => p.user.id === userId)
    );
  }

  /**
   * Add accountability partner
   */
  static async addAccountabilityPartner(userId: string): Promise<AccountabilityPartner> {
    const user = await this.getUser(userId);

    const partner: AccountabilityPartner = {
      user,
      since: Date.now(),
      sharedGoals: [],
      weeklyCheckIns: 0,
      mutualStreak: 0,
    };

    await this.savePartner(partner);
    return partner;
  }

  /**
   * Get accountability partners
   */
  static async getAccountabilityPartners(): Promise<AccountabilityPartner[]> {
    try {
      const data = await AsyncStorage.getItem('accountabilityPartners');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  /**
   * Get leaderboard
   */
  static async getLeaderboard(
    period: 'daily' | 'weekly' | 'monthly' | 'allTime' = 'weekly',
    limit: number = 50
  ): Promise<LeaderboardEntry[]> {
    // In production, fetch from backend
    // This is a mock implementation
    const mockUsers: User[] = [
      {
        id: '1',
        username: 'focusmaster',
        displayName: 'Focus Master',
        level: 25,
        totalXP: 12500,
        currentStreak: 30,
      },
      {
        id: '2',
        username: 'deepwork',
        displayName: 'Deep Work Pro',
        level: 20,
        totalXP: 10000,
        currentStreak: 15,
      },
      {
        id: '3',
        username: 'zenmaster',
        displayName: 'Zen Master',
        level: 18,
        totalXP: 9000,
        currentStreak: 45,
      },
    ];

    return mockUsers.map((user, index) => ({
      rank: index + 1,
      user,
      score: user.totalXP,
      change: 0,
    }));
  }

  /**
   * Create team challenge
   */
  static async createTeamChallenge(
    name: string,
    description: string,
    target: number,
    durationDays: number,
    memberIds: string[]
  ): Promise<TeamChallenge> {
    const members = await Promise.all(memberIds.map((id) => this.getUser(id)));

    const challenge: TeamChallenge = {
      id: `challenge_${Date.now()}`,
      name,
      description,
      icon: '🏆',
      startDate: Date.now(),
      endDate: Date.now() + durationDays * 24 * 60 * 60 * 1000,
      target,
      currentProgress: 0,
      teamMembers: members,
      reward: 'Team badge + 500 XP each',
    };

    await this.saveTeamChallenge(challenge);
    return challenge;
  }

  /**
   * Get active team challenges
   */
  static async getActiveTeamChallenges(): Promise<TeamChallenge[]> {
    try {
      const data = await AsyncStorage.getItem('teamChallenges');
      const challenges: TeamChallenge[] = data ? JSON.parse(data) : [];

      // Filter active challenges
      const now = Date.now();
      return challenges.filter((c) => c.endDate > now);
    } catch (error) {
      return [];
    }
  }

  /**
   * Update user presence
   */
  static async updatePresence(status: 'online' | 'focusing' | 'away' | 'offline'): Promise<void> {
    try {
      await AsyncStorage.setItem('userPresence', JSON.stringify({
        status,
        lastUpdated: Date.now(),
      }));
    } catch (error) {
      console.error('Update presence error:', error);
    }
  }

  /**
   * Helper methods
   */
  private static async getCurrentUserId(): Promise<string> {
    let userId = await AsyncStorage.getItem('userId');
    if (!userId) {
      userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await AsyncStorage.setItem('userId', userId);
    }
    return userId;
  }

  private static async getCurrentUser(): Promise<User> {
    const userId = await this.getCurrentUserId();
    const username = await AsyncStorage.getItem('username') || 'User';
    const levelData = await AsyncStorage.getItem('gamification');
    const level = levelData ? JSON.parse(levelData).level || 1 : 1;
    const totalXP = levelData ? JSON.parse(levelData).totalXP || 0 : 0;

    return {
      id: userId,
      username: username.toLowerCase().replace(/\s+/g, ''),
      displayName: username,
      level,
      totalXP,
      currentStreak: 0,
    };
  }

  private static async getUser(userId: string): Promise<User> {
    // In production, fetch from backend
    return {
      id: userId,
      username: `user${userId.slice(-4)}`,
      displayName: `User ${userId.slice(-4)}`,
      level: 10,
      totalXP: 5000,
      currentStreak: 7,
    };
  }

  private static async saveRoom(room: FocusRoom): Promise<void> {
    try {
      const rooms = await this.getAllRooms();
      const index = rooms.findIndex((r) => r.id === room.id);

      if (index >= 0) {
        rooms[index] = room;
      } else {
        rooms.push(room);
      }

      await AsyncStorage.setItem('focusRooms', JSON.stringify(rooms));
    } catch (error) {
      console.error('Save room error:', error);
    }
  }

  private static async getRoom(roomId: string): Promise<FocusRoom | null> {
    const rooms = await this.getAllRooms();
    return rooms.find((r) => r.id === roomId) || null;
  }

  private static async getAllRooms(): Promise<FocusRoom[]> {
    try {
      const data = await AsyncStorage.getItem('focusRooms');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  private static async savePartner(partner: AccountabilityPartner): Promise<void> {
    try {
      const partners = await this.getAccountabilityPartners();
      partners.push(partner);
      await AsyncStorage.setItem('accountabilityPartners', JSON.stringify(partners));
    } catch (error) {
      console.error('Save partner error:', error);
    }
  }

  private static async saveTeamChallenge(challenge: TeamChallenge): Promise<void> {
    try {
      const challenges = await this.getActiveTeamChallenges();
      challenges.push(challenge);
      await AsyncStorage.setItem('teamChallenges', JSON.stringify(challenges));
    } catch (error) {
      console.error('Save team challenge error:', error);
    }
  }
}
