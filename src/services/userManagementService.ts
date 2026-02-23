/**
 * UserManagementService — Multi-user CRUD, role management, migration
 * Local-first via AsyncStorage + background cloud sync to Supabase.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserRecord, UserRole } from '../types/user';
import { UserSyncService } from './userSyncService';
import { UserEventBus } from '../utils/userEventBus';

const USERS_KEY = 'flow_users';
const CURRENT_USER_KEY = 'flow_currentUser';
const OLD_CREDENTIALS_KEY = 'flow_credentials';

// ── Write mutex ─────────────────────────────────────────────────────────────
// Prevents concurrent read-modify-write from corrupting the users array.
let _writeLock: Promise<void> = Promise.resolve();
function withWriteLock<T>(fn: () => Promise<T>): Promise<T> {
  const prev = _writeLock;
  let resolve: () => void;
  _writeLock = new Promise<void>((r) => { resolve = r; });
  return prev.then(fn).finally(() => resolve!());
}

export class UserManagementService {
  // ── User Registry ───────────────────────────────────────────────────

  static async getAllUsers(): Promise<UserRecord[]> {
    try {
      const raw = await AsyncStorage.getItem(USERS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        console.warn('[UserMgmt] flow_users is not an array — resetting');
        return [];
      }
      return parsed;
    } catch (e) {
      console.error('[UserMgmt] Failed to read users from storage:', e);
      return [];
    }
  }

  /**
   * Returns all users visible to the admin: local + cloud-synced.
   * Falls back to local-only if Supabase is not configured.
   */
  static async getAllUsersWithCloud(): Promise<UserRecord[]> {
    const local = await this.getAllUsers();
    if (!UserSyncService.isCloudConfigured()) return local;
    try {
      return await UserSyncService.getMergedUserList(local);
    } catch (e) {
      console.warn('[UserMgmt] Cloud merge failed, returning local only:', e);
      return local;
    }
  }

  static async getUserByUsername(username: string): Promise<UserRecord | null> {
    const users = await this.getAllUsers();
    return users.find(u => u.username.toLowerCase() === username.toLowerCase()) || null;
  }

  static async getCurrentUser(): Promise<UserRecord | null> {
    try {
      const username = await AsyncStorage.getItem(CURRENT_USER_KEY);
      if (!username) return null;
      return this.getUserByUsername(username);
    } catch {
      return null;
    }
  }

  static async setCurrentUser(username: string): Promise<void> {
    await AsyncStorage.setItem(CURRENT_USER_KEY, username);
  }

  static async clearCurrentUser(): Promise<void> {
    await AsyncStorage.removeItem(CURRENT_USER_KEY);
  }

  // ── Registration ────────────────────────────────────────────────────

  static async registerUser(userData: {
    username: string;
    email: string;
    displayName: string;
    passwordHash: string;
    salt: string;
    avatarColor: string;
    termsAcceptedAt: string;
    createdAt: string;
  }): Promise<UserRecord> {
    return withWriteLock(async () => {
      const users = await this.getAllUsers();

      // Check username uniqueness
      const existing = users.find(
        u => u.username.toLowerCase() === userData.username.toLowerCase()
      );
      if (existing) throw new Error('Username already taken');

      const newUser: UserRecord = {
        ...userData,
        role: users.length === 0 ? 'admin' : 'enduser',
        isActive: true,
        lastActiveAt: new Date().toISOString(),
        totalFocusMinutes: 0,
        totalSessions: 0,
      };

      users.push(newUser);
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
      await this.setCurrentUser(newUser.username);

      // Background cloud sync (non-blocking)
      UserSyncService.syncUserToCloud(newUser).catch(() => {});

      // Notify listeners
      UserEventBus.emit('user:registered');

      console.log('[UserMgmt] Registered:', newUser.username, '| role:', newUser.role);
      return newUser;
    });
  }

  // ── Authentication ──────────────────────────────────────────────────

  static async login(username: string, passwordHash: string): Promise<UserRecord> {
    return withWriteLock(async () => {
      const users = await this.getAllUsers();
      const user = users.find(
        u => u.username.toLowerCase() === username.toLowerCase()
      );

      if (!user) throw new Error('NO_ACCOUNT');
      if (user.passwordHash !== passwordHash) throw new Error('WRONG_PASSWORD');
      if (!user.isActive) throw new Error('ACCOUNT_DEACTIVATED');

      // Update last active
      user.lastActiveAt = new Date().toISOString();
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
      await this.setCurrentUser(user.username);

      // Background cloud sync
      UserSyncService.syncUserToCloud(user).catch(() => {});

      UserEventBus.emit('user:loggedIn');

      return user;
    });
  }

  static async logout(): Promise<void> {
    try {
      const user = await this.getCurrentUser();
      if (user) {
        await withWriteLock(async () => {
          const users = await this.getAllUsers();
          const idx = users.findIndex(
            u => u.username.toLowerCase() === user.username.toLowerCase()
          );
          if (idx >= 0) {
            users[idx].lastActiveAt = new Date().toISOString();
            await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
            UserSyncService.syncUserToCloud(users[idx]).catch(() => {});
          }
        });
      }
    } catch (e) {
      console.warn('[UserMgmt] Error during logout cleanup:', e);
    }
    await this.clearCurrentUser();
    UserEventBus.emit('user:loggedOut');
  }

  // ── Admin Operations ────────────────────────────────────────────────

  static async updateUserRole(
    targetUsername: string,
    newRole: UserRole,
    adminUsername: string
  ): Promise<UserRecord> {
    return withWriteLock(async () => {
      const users = await this.getAllUsers();
      const admin = users.find(u => u.username.toLowerCase() === adminUsername.toLowerCase());
      if (!admin || admin.role !== 'admin') throw new Error('Unauthorized: admin role required');

      const target = users.find(u => u.username.toLowerCase() === targetUsername.toLowerCase());
      if (!target) throw new Error('User not found');

      // Prevent removing last admin
      if (target.role === 'admin' && newRole !== 'admin') {
        const adminCount = users.filter(u => u.role === 'admin' && u.isActive).length;
        if (adminCount <= 1) throw new Error('Cannot remove the last admin');
      }

      target.role = newRole;
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

      UserSyncService.syncUserToCloud(target).catch(() => {});
      UserEventBus.emit('user:roleChanged');

      return target;
    });
  }

  static async deactivateUser(
    targetUsername: string,
    adminUsername: string
  ): Promise<UserRecord> {
    return withWriteLock(async () => {
      const users = await this.getAllUsers();
      const admin = users.find(u => u.username.toLowerCase() === adminUsername.toLowerCase());
      if (!admin || admin.role !== 'admin') throw new Error('Unauthorized: admin role required');

      if (targetUsername.toLowerCase() === adminUsername.toLowerCase()) {
        throw new Error('Cannot deactivate yourself');
      }

      const target = users.find(u => u.username.toLowerCase() === targetUsername.toLowerCase());
      if (!target) throw new Error('User not found');

      // Prevent deactivating the last active admin
      if (target.role === 'admin') {
        const activeAdminCount = users.filter(u => u.role === 'admin' && u.isActive).length;
        if (activeAdminCount <= 1) {
          throw new Error('Cannot deactivate the last active admin. Promote another user to admin first.');
        }
      }

      target.isActive = false;
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

      UserSyncService.syncUserToCloud(target).catch(() => {});
      UserEventBus.emit('user:statusChanged');

      return target;
    });
  }

  static async activateUser(
    targetUsername: string,
    adminUsername: string
  ): Promise<UserRecord> {
    return withWriteLock(async () => {
      const users = await this.getAllUsers();
      const admin = users.find(u => u.username.toLowerCase() === adminUsername.toLowerCase());
      if (!admin || admin.role !== 'admin') throw new Error('Unauthorized: admin role required');

      const target = users.find(u => u.username.toLowerCase() === targetUsername.toLowerCase());
      if (!target) throw new Error('User not found');

      target.isActive = true;
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

      UserSyncService.syncUserToCloud(target).catch(() => {});
      UserEventBus.emit('user:statusChanged');

      return target;
    });
  }

  // ── Password Reset ───────────────────────────────────────────────────

  /**
   * Admin-initiated password reset. Sets a new hash + salt for the target user.
   */
  static async resetPassword(
    targetUsername: string,
    newPasswordHash: string,
    newSalt: string,
    adminUsername: string
  ): Promise<UserRecord> {
    return withWriteLock(async () => {
      const users = await this.getAllUsers();
      const admin = users.find(u => u.username.toLowerCase() === adminUsername.toLowerCase());
      if (!admin || admin.role !== 'admin') throw new Error('Unauthorized: admin role required');

      const target = users.find(u => u.username.toLowerCase() === targetUsername.toLowerCase());
      if (!target) throw new Error('User not found');

      target.passwordHash = newPasswordHash;
      target.salt = newSalt;
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

      console.log('[UserMgmt] Password reset for:', targetUsername, 'by:', adminUsername);
      return target;
    });
  }

  /**
   * Self-service password reset via email verification.
   * Verifies the email matches the username, then sets the new password.
   */
  static async resetPasswordByEmail(
    username: string,
    email: string,
    newPasswordHash: string,
    newSalt: string
  ): Promise<UserRecord> {
    return withWriteLock(async () => {
      const users = await this.getAllUsers();
      const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());

      if (!user) throw new Error('NO_ACCOUNT');
      if (user.email.toLowerCase() !== email.toLowerCase()) throw new Error('EMAIL_MISMATCH');
      if (!user.isActive) throw new Error('ACCOUNT_DEACTIVATED');

      user.passwordHash = newPasswordHash;
      user.salt = newSalt;
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

      console.log('[UserMgmt] Self-service password reset for:', username);
      return user;
    });
  }

  /**
   * Self-service password change. Verifies current password before accepting new one.
   */
  static async changeOwnPassword(
    username: string,
    currentPasswordHash: string,
    newPasswordHash: string,
    newSalt: string
  ): Promise<UserRecord> {
    return withWriteLock(async () => {
      const users = await this.getAllUsers();
      const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (!user) throw new Error('User not found');

      if (user.passwordHash !== currentPasswordHash) {
        throw new Error('WRONG_PASSWORD');
      }

      user.passwordHash = newPasswordHash;
      user.salt = newSalt;
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

      UserEventBus.emit('user:passwordChanged');

      console.log('[UserMgmt] Self-service password change for:', username);
      return user;
    });
  }

  // ── Stats ───────────────────────────────────────────────────────────

  static async updateUserStats(
    username: string,
    additionalMinutes: number,
    additionalSessions: number
  ): Promise<void> {
    await withWriteLock(async () => {
      const users = await this.getAllUsers();
      const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (!user) return;

      user.totalFocusMinutes += additionalMinutes;
      user.totalSessions += additionalSessions;
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

      UserSyncService.syncUserToCloud(user).catch(() => {});
    });
  }

  static async updateLastActive(username: string): Promise<void> {
    await withWriteLock(async () => {
      const users = await this.getAllUsers();
      const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (!user) return;

      user.lastActiveAt = new Date().toISOString();
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
    });
  }

  // ── Cloud Sync Helpers ──────────────────────────────────────────────

  /**
   * Push all local users to the cloud. Call from admin "Sync Now" button.
   */
  static async syncAllToCloud(): Promise<number> {
    const users = await this.getAllUsers();
    const count = await UserSyncService.syncAllLocalToCloud(users);
    if (count > 0) UserEventBus.emit('user:synced');
    return count;
  }

  // ── Migration ───────────────────────────────────────────────────────

  static async migrateFromSingleUser(): Promise<boolean> {
    try {
      const existingUsers = await AsyncStorage.getItem(USERS_KEY);
      if (existingUsers) return false; // Already migrated

      const oldCredentials = await AsyncStorage.getItem(OLD_CREDENTIALS_KEY);
      if (!oldCredentials) return false; // No existing user

      const cred = JSON.parse(oldCredentials);

      // Read existing session data for stats
      let totalMinutes = 0;
      let totalSessions = 0;
      try {
        const sessionsRaw = await AsyncStorage.getItem('flow_sessions');
        if (sessionsRaw) {
          const sessions = JSON.parse(sessionsRaw);
          const completed = Array.isArray(sessions)
            ? sessions.filter((s: any) => s.completed)
            : [];
          totalSessions = completed.length;
          totalMinutes = completed.reduce(
            (sum: number, s: any) => sum + (s.duration || s.durationMinutes || 0),
            0
          );
        }
      } catch {}

      const user: UserRecord = {
        username: cred.username || 'user',
        email: cred.email || '',
        displayName: cred.displayName || cred.username || 'User',
        passwordHash: cred.passwordHash,
        salt: cred.salt,
        avatarColor: cred.avatarColor || '#0D7C66',
        role: 'admin',
        isActive: true,
        createdAt: cred.createdAt || new Date().toISOString(),
        lastActiveAt: new Date().toISOString(),
        termsAcceptedAt: cred.termsAcceptedAt || new Date().toISOString(),
        totalFocusMinutes: totalMinutes,
        totalSessions,
      };

      await AsyncStorage.setItem(USERS_KEY, JSON.stringify([user]));
      await this.setCurrentUser(user.username);

      // Sync migrated user to cloud
      UserSyncService.syncUserToCloud(user).catch(() => {});

      console.log('[Migration] Converted single user to multi-user. User is admin.');
      return true;
    } catch (error) {
      console.error('[Migration] Failed:', error);
      return false;
    }
  }

  // ── Helpers ─────────────────────────────────────────────────────────

  static async isFirstUser(): Promise<boolean> {
    const users = await this.getAllUsers();
    return users.length === 0;
  }

  static async getUserCount(): Promise<number> {
    const users = await this.getAllUsers();
    return users.length;
  }
}
