/**
 * UserSyncService — Cloud sync layer for the user registry.
 *
 * Dual-write strategy:
 *   1. Local AsyncStorage stays the source-of-truth for auth (passwords, salts).
 *   2. Supabase `registered_users` table stores non-sensitive metadata so
 *      the admin dashboard can aggregate users across ALL devices.
 *
 * All methods are fire-and-forget safe — if Supabase is unreachable the
 * local flow is never blocked.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { UserRecord } from '../types/user';

// ── Config ──────────────────────────────────────────────────────────────────
// Uses the same credentials as supabase.ts.
const SUPABASE_URL = 'https://rdxjcclvpdwyavbgxnct.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJkeGpjY2x2cGR3eWF2Ymd4bmN0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE3NzMzOTcsImV4cCI6MjA4NzM0OTM5N30.C8Y_eIhch11MCqebMl6AaE7G0r_nMqdjrK994HfzfPU';

const DEVICE_ID_KEY = 'flow_device_id';
const LAST_SYNC_KEY = 'flow_last_user_sync';

// ── Types ───────────────────────────────────────────────────────────────────
export interface CloudUserRecord {
  id?: string;
  username: string;
  email: string;
  display_name: string;
  avatar_color: string;
  role: string;
  is_active: boolean;
  device_id: string | null;
  created_at: string;
  last_active_at: string;
  terms_accepted_at: string | null;
  total_focus_minutes: number;
  total_sessions: number;
  synced_at?: string;
}

// ── Helpers ─────────────────────────────────────────────────────────────────
/**
 * Cloud user registry is disabled for release 1.0.
 * The `registered_users` table was readable and writable by anyone holding
 * the public anon key (see migration 004). Until it is tied to Supabase Auth,
 * the app must not send user records to it.
 */
const CLOUD_USER_SYNC_ENABLED = false;

function isConfigured(): boolean {
  return (
    CLOUD_USER_SYNC_ENABLED &&
    !SUPABASE_URL.includes('YOUR_PROJECT_ID') &&
    !SUPABASE_ANON_KEY.includes('YOUR_ANON_KEY')
  );
}

let _client: SupabaseClient | null = null;
function getClient(): SupabaseClient | null {
  if (!isConfigured()) return null;
  if (!_client) {
    _client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });
  }
  return _client;
}

async function getDeviceId(): Promise<string> {
  let id = await AsyncStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = `${Platform.OS}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await AsyncStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

function toCloudRecord(user: UserRecord, deviceId: string): CloudUserRecord {
  return {
    username: user.username,
    email: user.email,
    display_name: user.displayName,
    avatar_color: user.avatarColor,
    role: user.role,
    is_active: user.isActive,
    device_id: deviceId,
    created_at: user.createdAt,
    last_active_at: user.lastActiveAt,
    terms_accepted_at: user.termsAcceptedAt || null,
    total_focus_minutes: user.totalFocusMinutes,
    total_sessions: user.totalSessions,
    synced_at: new Date().toISOString(),
  };
}

function toLocalRecord(cloud: CloudUserRecord): Omit<UserRecord, 'passwordHash' | 'salt'> {
  return {
    username: cloud.username,
    email: cloud.email,
    displayName: cloud.display_name,
    avatarColor: cloud.avatar_color,
    role: cloud.role as UserRecord['role'],
    isActive: cloud.is_active,
    createdAt: cloud.created_at,
    lastActiveAt: cloud.last_active_at,
    termsAcceptedAt: cloud.terms_accepted_at || '',
    totalFocusMinutes: cloud.total_focus_minutes,
    totalSessions: cloud.total_sessions,
  };
}

// ── Public API ──────────────────────────────────────────────────────────────
export class UserSyncService {
  /**
   * Returns true when the Supabase URL and key are real (not placeholders).
   */
  static isCloudConfigured(): boolean {
    return isConfigured();
  }

  /**
   * Upsert a single user to the cloud after registration / profile update.
   * Safe to call even if Supabase is not configured — silently no-ops.
   */
  static async syncUserToCloud(user: UserRecord): Promise<boolean> {
    const client = getClient();
    if (!client) {
      console.log('[UserSync] Supabase not configured — skipping cloud sync');
      return false;
    }
    try {
      const deviceId = await getDeviceId();
      const record = toCloudRecord(user, deviceId);
      const { error } = await client
        .from('registered_users')
        .upsert(record, { onConflict: 'username' });
      if (error) throw error;
      console.log('[UserSync] Synced', user.username, 'to cloud');
      return true;
    } catch (e) {
      console.warn('[UserSync] Failed to sync user to cloud:', e);
      return false;
    }
  }

  /**
   * Push ALL local users to the cloud. Useful on first-time setup or
   * when the admin hits "Sync Now".
   */
  static async syncAllLocalToCloud(localUsers: UserRecord[]): Promise<number> {
    const client = getClient();
    if (!client || localUsers.length === 0) return 0;
    try {
      const deviceId = await getDeviceId();
      const records = localUsers.map((u) => toCloudRecord(u, deviceId));
      const { error } = await client
        .from('registered_users')
        .upsert(records, { onConflict: 'username' });
      if (error) throw error;
      await AsyncStorage.setItem(LAST_SYNC_KEY, new Date().toISOString());
      console.log('[UserSync] Bulk-synced', records.length, 'users to cloud');
      return records.length;
    } catch (e) {
      console.warn('[UserSync] Bulk sync failed:', e);
      return 0;
    }
  }

  /**
   * Fetch every user in the cloud registry — the admin dashboard calls this
   * to see users from ALL devices.
   */
  static async fetchAllUsersFromCloud(): Promise<CloudUserRecord[]> {
    const client = getClient();
    if (!client) return [];
    try {
      const { data, error } = await client
        .from('registered_users')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as CloudUserRecord[];
    } catch (e) {
      console.warn('[UserSync] Failed to fetch cloud users:', e);
      return [];
    }
  }

  /**
   * Fetch cloud users and merge with local data.
   * Local records win for fields that exist locally (e.g. they have the
   * latest role/active status set by admin on this device).
   * Cloud records fill in users registered on other devices.
   */
  static async getMergedUserList(localUsers: UserRecord[]): Promise<UserRecord[]> {
    const cloudRecords = await this.fetchAllUsersFromCloud();
    if (cloudRecords.length === 0) return localUsers;

    const merged = new Map<string, UserRecord>();

    // Seed with local users (they have passwords, full fidelity)
    for (const u of localUsers) {
      merged.set(u.username.toLowerCase(), u);
    }

    // Layer in cloud-only users (from other devices)
    for (const cu of cloudRecords) {
      const key = cu.username.toLowerCase();
      if (!merged.has(key)) {
        // User from another device — create a read-only record
        // (no passwordHash/salt since we don't have them)
        merged.set(key, {
          ...toLocalRecord(cu),
          passwordHash: '',
          salt: '',
        } as UserRecord);
      } else {
        // User exists locally — merge cloud stats if higher (they may
        // have used the app on another device too)
        const local = merged.get(key)!;
        if (cu.total_focus_minutes > local.totalFocusMinutes) {
          local.totalFocusMinutes = cu.total_focus_minutes;
        }
        if (cu.total_sessions > local.totalSessions) {
          local.totalSessions = cu.total_sessions;
        }
      }
    }

    // Sort by creation date descending
    return Array.from(merged.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  /**
   * Timestamp of last successful bulk sync, or null.
   */
  static async getLastSyncTime(): Promise<string | null> {
    return AsyncStorage.getItem(LAST_SYNC_KEY);
  }
}
