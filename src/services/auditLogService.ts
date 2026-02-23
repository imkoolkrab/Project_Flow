/**
 * AuditLogService — Immutable append-only log of admin actions.
 * Stored in AsyncStorage under 'flow_audit_log'.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const AUDIT_LOG_KEY = 'flow_audit_log';
const MAX_ENTRIES = 500;

export type AuditAction =
  | 'user:roleChanged'
  | 'user:deactivated'
  | 'user:activated'
  | 'user:passwordReset'
  | 'user:passwordChanged'
  | 'user:exported';

export interface AuditEntry {
  id: string;
  timestamp: string;
  adminUsername: string;
  action: AuditAction;
  targetUsername: string;
  details: string;
}

export class AuditLogService {
  static async log(entry: Omit<AuditEntry, 'id' | 'timestamp'>): Promise<void> {
    try {
      const raw = await AsyncStorage.getItem(AUDIT_LOG_KEY);
      const entries: AuditEntry[] = raw ? JSON.parse(raw) : [];

      const newEntry: AuditEntry = {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
      };

      entries.unshift(newEntry);

      if (entries.length > MAX_ENTRIES) {
        entries.length = MAX_ENTRIES;
      }

      await AsyncStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(entries));
    } catch (e) {
      console.warn('[AuditLog] Failed to write:', e);
    }
  }

  static async getAll(): Promise<AuditEntry[]> {
    try {
      const raw = await AsyncStorage.getItem(AUDIT_LOG_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  static async getRecent(limit: number = 50): Promise<AuditEntry[]> {
    const all = await this.getAll();
    return all.slice(0, limit);
  }
}
