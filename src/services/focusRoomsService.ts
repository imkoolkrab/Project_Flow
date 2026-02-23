/**
 * FocusRoomsService — Social body-doubling focus room lifecycle.
 *
 * Room types:
 *   • Public  — Anyone can join
 *   • Private — Invite code required
 *   • Matched — Auto-matched by focus mode
 *
 * No chat during focus — just ambient awareness of co-focusers.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================================================
// TYPES
// ============================================================================

export type RoomType = 'public' | 'private' | 'matched';
export type RoomStatus = 'waiting' | 'active' | 'completed' | 'cancelled';

export interface FocusRoom {
  id: string;
  hostId: string;
  name: string;
  type: RoomType;
  status: RoomStatus;
  focusMode: string;
  durationMinutes: number;
  maxParticipants: number;
  inviteCode?: string;
  startedAt?: number;
  endedAt?: number;
  createdAt: number;
  participants: RoomParticipant[];
}

export interface RoomParticipant {
  id: string;
  userId: string;
  displayName: string;
  avatar: string;
  isActive: boolean;
  joinedAt: number;
  focusMinutes: number;
}

export interface RoomInvite {
  id: string;
  roomId: string;
  inviterId: string;
  inviteCode: string;
  accepted: boolean;
}

export interface CreateRoomParams {
  name: string;
  type: RoomType;
  focusMode: string;
  durationMinutes: number;
  maxParticipants: number;
}

// ============================================================================
// LOCAL ROOM STORAGE (offline-first, syncs via Supabase when available)
// ============================================================================

const ROOMS_KEY = 'focus_rooms_local';
const ACTIVE_ROOM_KEY = 'active_focus_room';

export class FocusRoomsService {
  /**
   * Create a new focus room.
   */
  static async createRoom(
    params: CreateRoomParams,
    hostId: string,
  ): Promise<FocusRoom> {
    const inviteCode =
      params.type === 'private'
        ? this.generateInviteCode()
        : undefined;

    const room: FocusRoom = {
      id: `room_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      hostId,
      name: params.name,
      type: params.type,
      status: 'waiting',
      focusMode: params.focusMode,
      durationMinutes: params.durationMinutes,
      maxParticipants: params.maxParticipants,
      inviteCode,
      createdAt: Date.now(),
      participants: [
        {
          id: `p_${hostId}`,
          userId: hostId,
          displayName: 'You',
          avatar: '🧑‍💻',
          isActive: true,
          joinedAt: Date.now(),
          focusMinutes: 0,
        },
      ],
    };

    await this.saveRoom(room);
    return room;
  }

  /**
   * Join an existing room.
   */
  static async joinRoom(
    roomId: string,
    userId: string,
    displayName: string,
  ): Promise<FocusRoom | null> {
    const room = await this.getRoom(roomId);
    if (!room) return null;
    if (room.status !== 'waiting' && room.status !== 'active') return null;
    if (room.participants.length >= room.maxParticipants) return null;
    if (room.participants.some((p) => p.userId === userId)) return room;

    room.participants.push({
      id: `p_${userId}`,
      userId,
      displayName,
      avatar: '🧑‍💻',
      isActive: true,
      joinedAt: Date.now(),
      focusMinutes: 0,
    });

    await this.saveRoom(room);
    await AsyncStorage.setItem(ACTIVE_ROOM_KEY, roomId);
    return room;
  }

  /**
   * Leave a room.
   */
  static async leaveRoom(roomId: string, userId: string): Promise<void> {
    const room = await this.getRoom(roomId);
    if (!room) return;

    const participant = room.participants.find((p) => p.userId === userId);
    if (participant) {
      participant.isActive = false;
    }

    // If host leaves, cancel the room
    if (room.hostId === userId) {
      room.status = 'cancelled';
    }

    await this.saveRoom(room);
    await AsyncStorage.removeItem(ACTIVE_ROOM_KEY);
  }

  /**
   * Start the focus session for a room.
   */
  static async startRoom(roomId: string): Promise<FocusRoom | null> {
    const room = await this.getRoom(roomId);
    if (!room || room.status !== 'waiting') return null;

    room.status = 'active';
    room.startedAt = Date.now();

    await this.saveRoom(room);
    await AsyncStorage.setItem(ACTIVE_ROOM_KEY, roomId);
    return room;
  }

  /**
   * Complete a room session.
   */
  static async completeRoom(roomId: string): Promise<void> {
    const room = await this.getRoom(roomId);
    if (!room) return;

    room.status = 'completed';
    room.endedAt = Date.now();

    await this.saveRoom(room);
    await AsyncStorage.removeItem(ACTIVE_ROOM_KEY);
  }

  /**
   * Get all available (waiting) public rooms.
   */
  static async getPublicRooms(): Promise<FocusRoom[]> {
    const rooms = await this.getAllRooms();
    return rooms.filter(
      (r) =>
        r.type === 'public' &&
        r.status === 'waiting' &&
        r.participants.length < r.maxParticipants,
    );
  }

  /**
   * Find or create a matched room by focus mode.
   */
  static async findMatchedRoom(
    focusMode: string,
    userId: string,
    displayName: string,
  ): Promise<FocusRoom> {
    const rooms = await this.getAllRooms();
    const match = rooms.find(
      (r) =>
        r.type === 'matched' &&
        r.status === 'waiting' &&
        r.focusMode === focusMode &&
        r.participants.length < r.maxParticipants,
    );

    if (match) {
      const joined = await this.joinRoom(match.id, userId, displayName);
      return joined || match;
    }

    // No match found — create a new matched room
    return this.createRoom(
      {
        name: `${focusMode} Focus Room`,
        type: 'matched',
        focusMode,
        durationMinutes: 25,
        maxParticipants: 6,
      },
      userId,
    );
  }

  /**
   * Get the user's currently active room.
   */
  static async getActiveRoom(): Promise<FocusRoom | null> {
    const roomId = await AsyncStorage.getItem(ACTIVE_ROOM_KEY);
    if (!roomId) return null;
    return this.getRoom(roomId);
  }

  /**
   * Join a room by invite code.
   */
  static async joinByInviteCode(
    code: string,
    userId: string,
    displayName: string,
  ): Promise<FocusRoom | null> {
    const rooms = await this.getAllRooms();
    const room = rooms.find(
      (r) => r.inviteCode === code && r.status === 'waiting',
    );
    if (!room) return null;
    return this.joinRoom(room.id, userId, displayName);
  }

  // --------------------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------------------

  private static generateInviteCode(): string {
    return Math.random().toString(36).slice(2, 8).toUpperCase();
  }

  private static async getRoom(roomId: string): Promise<FocusRoom | null> {
    const rooms = await this.getAllRooms();
    return rooms.find((r) => r.id === roomId) || null;
  }

  private static async getAllRooms(): Promise<FocusRoom[]> {
    try {
      const raw = await AsyncStorage.getItem(ROOMS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private static async saveRoom(room: FocusRoom): Promise<void> {
    try {
      const rooms = await this.getAllRooms();
      const idx = rooms.findIndex((r) => r.id === room.id);
      if (idx >= 0) {
        rooms[idx] = room;
      } else {
        rooms.unshift(room);
      }
      // Keep only last 50 rooms
      if (rooms.length > 50) rooms.length = 50;
      await AsyncStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
    } catch {
      // Silently fail
    }
  }
}
