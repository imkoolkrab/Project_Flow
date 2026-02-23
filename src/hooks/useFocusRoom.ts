/**
 * useFocusRoom — Hook managing focus room state.
 * Provides participants list, connection status, room metadata,
 * and auto-refresh via polling (Supabase Realtime when authenticated).
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import {
  FocusRoomsService,
  FocusRoom,
  RoomParticipant,
  RoomStatus,
} from '../services/focusRoomsService';

export type RoomConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface UseFocusRoomResult {
  room: FocusRoom | null;
  participants: RoomParticipant[];
  connectionStatus: RoomConnectionStatus;
  isHost: boolean;
  error: string | null;
  joinRoom: (roomId: string, userId: string, displayName: string) => Promise<boolean>;
  leaveRoom: () => Promise<void>;
  startRoom: () => Promise<boolean>;
  completeRoom: () => Promise<void>;
  refreshRoom: () => Promise<void>;
}

const POLL_INTERVAL = 5000; // 5s polling for local-first mode

export function useFocusRoom(userId: string): UseFocusRoomResult {
  const [room, setRoom] = useState<FocusRoom | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<RoomConnectionStatus>('disconnected');
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const roomIdRef = useRef<string | null>(null);

  // Restore active room on mount
  useEffect(() => {
    const restoreActiveRoom = async () => {
      try {
        const activeRoom = await FocusRoomsService.getActiveRoom();
        if (activeRoom && activeRoom.status !== 'completed' && activeRoom.status !== 'cancelled') {
          setRoom(activeRoom);
          roomIdRef.current = activeRoom.id;
          setConnectionStatus('connected');
          startPolling(activeRoom.id);
        }
      } catch {
        // No active room
      }
    };
    restoreActiveRoom();

    return () => {
      stopPolling();
    };
  }, []);

  const startPolling = useCallback((roomId: string) => {
    stopPolling();
    pollRef.current = setInterval(async () => {
      try {
        const rooms = await FocusRoomsService.getPublicRooms();
        // Re-fetch current room from storage
        const updated = await FocusRoomsService.getActiveRoom();
        if (updated && updated.id === roomId) {
          setRoom(updated);
        }
      } catch {
        // Silently continue
      }
    }, POLL_INTERVAL);
  }, []);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const refreshRoom = useCallback(async () => {
    if (!roomIdRef.current) return;
    try {
      const activeRoom = await FocusRoomsService.getActiveRoom();
      if (activeRoom) {
        setRoom(activeRoom);
      }
    } catch {
      // ignore
    }
  }, []);

  const joinRoom = useCallback(async (
    roomId: string,
    joinUserId: string,
    displayName: string,
  ): Promise<boolean> => {
    setConnectionStatus('connecting');
    setError(null);
    try {
      const joined = await FocusRoomsService.joinRoom(roomId, joinUserId, displayName);
      if (joined) {
        setRoom(joined);
        roomIdRef.current = joined.id;
        setConnectionStatus('connected');
        startPolling(joined.id);
        return true;
      }
      setConnectionStatus('error');
      setError('Could not join room. It may be full or no longer available.');
      return false;
    } catch (err) {
      setConnectionStatus('error');
      setError('Failed to join room');
      return false;
    }
  }, [startPolling]);

  const leaveRoom = useCallback(async () => {
    if (!room) return;
    try {
      await FocusRoomsService.leaveRoom(room.id, userId);
      stopPolling();
      roomIdRef.current = null;
      setRoom(null);
      setConnectionStatus('disconnected');
    } catch {
      setError('Failed to leave room');
    }
  }, [room, userId, stopPolling]);

  const startRoom = useCallback(async (): Promise<boolean> => {
    if (!room) return false;
    try {
      const started = await FocusRoomsService.startRoom(room.id);
      if (started) {
        setRoom(started);
        return true;
      }
      return false;
    } catch {
      setError('Failed to start room');
      return false;
    }
  }, [room]);

  const completeRoom = useCallback(async () => {
    if (!room) return;
    try {
      await FocusRoomsService.completeRoom(room.id);
      stopPolling();
      roomIdRef.current = null;
      setRoom(null);
      setConnectionStatus('disconnected');
    } catch {
      setError('Failed to complete room');
    }
  }, [room, stopPolling]);

  const isHost = room ? room.hostId === userId : false;
  const participants = room?.participants ?? [];

  return {
    room,
    participants,
    connectionStatus,
    isHost,
    error,
    joinRoom,
    leaveRoom,
    startRoom,
    completeRoom,
    refreshRoom,
  };
}
