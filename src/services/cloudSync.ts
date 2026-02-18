/**
 * Cloud Sync Service - iCloud/Google Drive backup and sync
 *
 * Handles cloud backup, restore, and cross-device synchronization
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

export interface SyncStatus {
  lastSyncTime: number | null;
  isSyncing: boolean;
  syncError: string | null;
  pendingChanges: number;
}

export interface BackupData {
  version: string;
  createdAt: number;
  deviceId: string;
  platform: string;
  data: {
    sessions: any[];
    projects: any[];
    tags: any[];
    settings: any;
    achievements: any[];
    challenges: any[];
    gamification: any;
    stats: any;
  };
}

export class CloudSyncService {
  private static BACKUP_KEY = 'flow_backup';
  private static SYNC_INTERVAL = 5 * 60 * 1000; // 5 minutes
  private static syncTimeout: NodeJS.Timeout | null = null;

  /**
   * Initialize cloud sync
   */
  static async initialize() {
    try {
      // Check if user has enabled cloud sync
      const enabled = await AsyncStorage.getItem('cloudSyncEnabled');
      if (enabled === 'true') {
        await this.startAutoSync();
      }
    } catch (error) {
      console.error('Cloud sync initialization error:', error);
    }
  }

  /**
   * Create a backup of all app data
   */
  static async createBackup(): Promise<BackupData> {
    try {
      // Gather all data from AsyncStorage
      const keys = [
        'sessions',
        'projects',
        'tags',
        'settings',
        'achievements',
        'challenges',
        'gamification',
        'stats',
      ];

      const dataPromises = keys.map(async (key) => {
        const value = await AsyncStorage.getItem(key);
        return [key, value ? JSON.parse(value) : null];
      });

      const dataEntries = await Promise.all(dataPromises);
      const data = Object.fromEntries(dataEntries);

      const backup: BackupData = {
        version: '1.0.0',
        createdAt: Date.now(),
        deviceId: await this.getDeviceId(),
        platform: Platform.OS,
        data: data as any,
      };

      return backup;
    } catch (error) {
      console.error('Create backup error:', error);
      throw error;
    }
  }

  /**
   * Save backup to local file system
   */
  static async saveBackupLocally(backup: BackupData): Promise<string> {
    try {
      const fileName = `flow_backup_${Date.now()}.json`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;
      const jsonData = JSON.stringify(backup, null, 2);

      await FileSystem.writeAsStringAsync(filePath, jsonData);
      return filePath;
    } catch (error) {
      console.error('Save backup locally error:', error);
      throw error;
    }
  }

  /**
   * Restore from backup
   */
  static async restoreFromBackup(backup: BackupData): Promise<void> {
    try {
      // Validate backup
      if (!backup.data || typeof backup.data !== 'object') {
        throw new Error('Invalid backup format');
      }

      // Restore each data type
      for (const [key, value] of Object.entries(backup.data)) {
        if (value !== null) {
          await AsyncStorage.setItem(key, JSON.stringify(value));
        }
      }

      // Update last sync time
      await AsyncStorage.setItem('lastSyncTime', Date.now().toString());
    } catch (error) {
      console.error('Restore from backup error:', error);
      throw error;
    }
  }

  /**
   * Upload backup to cloud (placeholder - requires native implementation)
   */
  static async uploadToCloud(backup: BackupData): Promise<void> {
    try {
      if (Platform.OS === 'ios') {
        // iOS: Use iCloud Drive
        // This would require native implementation with NSFileManager
        // and NSUbiquityContainerIdentifier
        await this.uploadToICloud(backup);
      } else {
        // Android: Use Google Drive
        // This would require Google Drive API integration
        await this.uploadToGoogleDrive(backup);
      }

      // Update last sync time
      await AsyncStorage.setItem('lastSyncTime', Date.now().toString());
    } catch (error) {
      console.error('Upload to cloud error:', error);
      throw error;
    }
  }

  /**
   * Download backup from cloud (placeholder)
   */
  static async downloadFromCloud(): Promise<BackupData | null> {
    try {
      if (Platform.OS === 'ios') {
        return await this.downloadFromICloud();
      } else {
        return await this.downloadFromGoogleDrive();
      }
    } catch (error) {
      console.error('Download from cloud error:', error);
      return null;
    }
  }

  /**
   * iOS: iCloud backup (placeholder - requires native module)
   */
  private static async uploadToICloud(backup: BackupData): Promise<void> {
    // In production, this would use a native module to access iCloud
    // For now, we'll simulate with local storage
    console.log('[iCloud] Uploading backup...');
    await AsyncStorage.setItem(`${this.BACKUP_KEY}_icloud`, JSON.stringify(backup));
  }

  private static async downloadFromICloud(): Promise<BackupData | null> {
    console.log('[iCloud] Downloading backup...');
    const data = await AsyncStorage.getItem(`${this.BACKUP_KEY}_icloud`);
    return data ? JSON.parse(data) : null;
  }

  /**
   * Android: Google Drive backup (placeholder - requires native module)
   */
  private static async uploadToGoogleDrive(backup: BackupData): Promise<void> {
    // In production, this would use Google Drive API
    console.log('[Google Drive] Uploading backup...');
    await AsyncStorage.setItem(`${this.BACKUP_KEY}_gdrive`, JSON.stringify(backup));
  }

  private static async downloadFromGoogleDrive(): Promise<BackupData | null> {
    console.log('[Google Drive] Downloading backup...');
    const data = await AsyncStorage.getItem(`${this.BACKUP_KEY}_gdrive`);
    return data ? JSON.parse(data) : null;
  }

  /**
   * Auto-sync functionality
   */
  static async startAutoSync() {
    if (this.syncTimeout) {
      clearInterval(this.syncTimeout);
    }

    // Perform initial sync
    await this.performSync();

    // Schedule periodic syncs
    this.syncTimeout = setInterval(async () => {
      await this.performSync();
    }, this.SYNC_INTERVAL);
  }

  static stopAutoSync() {
    if (this.syncTimeout) {
      clearInterval(this.syncTimeout);
      this.syncTimeout = null;
    }
  }

  /**
   * Perform a sync operation
   */
  static async performSync(): Promise<void> {
    try {
      await AsyncStorage.setItem('isSyncing', 'true');

      // Check if we should push or pull
      const localBackup = await this.createBackup();
      const cloudBackup = await this.downloadFromCloud();

      if (!cloudBackup) {
        // No cloud backup exists, upload local
        await this.uploadToCloud(localBackup);
      } else {
        // Compare timestamps and sync newer data
        if (localBackup.createdAt > cloudBackup.createdAt) {
          // Local is newer, push to cloud
          await this.uploadToCloud(localBackup);
        } else if (cloudBackup.createdAt > localBackup.createdAt) {
          // Cloud is newer, pull from cloud
          await this.restoreFromBackup(cloudBackup);
        }
        // If equal, no sync needed
      }

      await AsyncStorage.setItem('isSyncing', 'false');
      await AsyncStorage.setItem('lastSyncTime', Date.now().toString());
      await AsyncStorage.removeItem('syncError');
    } catch (error) {
      console.error('Perform sync error:', error);
      await AsyncStorage.setItem('isSyncing', 'false');
      await AsyncStorage.setItem('syncError', (error as Error).message);
    }
  }

  /**
   * Get sync status
   */
  static async getSyncStatus(): Promise<SyncStatus> {
    try {
      const lastSyncTime = await AsyncStorage.getItem('lastSyncTime');
      const isSyncing = (await AsyncStorage.getItem('isSyncing')) === 'true';
      const syncError = await AsyncStorage.getItem('syncError');

      return {
        lastSyncTime: lastSyncTime ? parseInt(lastSyncTime) : null,
        isSyncing,
        syncError,
        pendingChanges: 0, // Would need to implement change tracking
      };
    } catch (error) {
      return {
        lastSyncTime: null,
        isSyncing: false,
        syncError: (error as Error).message,
        pendingChanges: 0,
      };
    }
  }

  /**
   * Enable/disable cloud sync
   */
  static async setCloudSyncEnabled(enabled: boolean) {
    await AsyncStorage.setItem('cloudSyncEnabled', enabled.toString());
    if (enabled) {
      await this.startAutoSync();
    } else {
      this.stopAutoSync();
    }
  }

  /**
   * Get device ID for conflict resolution
   */
  private static async getDeviceId(): Promise<string> {
    let deviceId = await AsyncStorage.getItem('deviceId');
    if (!deviceId) {
      deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await AsyncStorage.setItem('deviceId', deviceId);
    }
    return deviceId;
  }

  /**
   * Export backup to file (for manual sharing)
   */
  static async exportBackup(): Promise<string> {
    const backup = await this.createBackup();
    return await this.saveBackupLocally(backup);
  }

  /**
   * Import backup from file
   */
  static async importBackup(filePath: string): Promise<void> {
    try {
      const fileContent = await FileSystem.readAsStringAsync(filePath);
      const backup: BackupData = JSON.parse(fileContent);
      await this.restoreFromBackup(backup);
    } catch (error) {
      console.error('Import backup error:', error);
      throw error;
    }
  }
}
