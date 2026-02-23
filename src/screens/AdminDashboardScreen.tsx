/**
 * AdminDashboardScreen — User management + usage analytics
 *
 * Admin: full CRUD (view all users, change roles, activate/deactivate)
 * Developer: read-only dashboard access
 *
 * FAANG-level features:
 * - Self-password change for admin
 * - Audit log with timestamped admin actions
 * - Skeleton loading placeholders
 * - CSV data export
 * - Bulk select operations (activate/deactivate)
 * - Haptic feedback on actions
 * - Enhanced deactivation with last-admin guard
 *
 * Data source: local AsyncStorage merged with Supabase cloud registry
 * so admins can see test users from ALL devices.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  Platform,
  RefreshControl,
  AppState,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { UserManagementService } from '../services/userManagementService';
import { UserSyncService } from '../services/userSyncService';
import { AuditLogService, AuditAction, AuditEntry } from '../services/auditLogService';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { UserEventBus } from '../utils/userEventBus';
import { UserRecord, UserRole, ROLE_CONFIG } from '../types/user';
import { SPACING, RADIUS, FONT_SIZES } from '../constants/theme';
import { ValidatedInput } from '../components/auth/ValidatedInput';
import { PasswordStrengthMeter } from '../components/auth/PasswordStrengthMeter';
import { getPasswordStrength, validatePasswordMatch } from '../utils/validation';
import { AdminDashboardSkeleton } from '../components/admin/SkeletonLoader';

let Haptics: any = null;
let FileSystem: any = null;
let Sharing: any = null;
try { Haptics = require('expo-haptics'); } catch {}
try { FileSystem = require('expo-file-system'); } catch {}
try { Sharing = require('expo-sharing'); } catch {}

const C = {
  bg: '#F8FAFC',
  card: '#FFFFFF',
  text: '#1E293B',
  textSec: '#64748B',
  textTer: '#94A3B8',
  divider: '#E2E8F0',
  violet: '#E8863A',
  blue: '#0D7C66',
  green: '#34C759',
  orange: '#E8863A',
  red: '#FF3B30',
  rose: '#0D7C66',
};

type RoleFilter = 'all' | UserRole;

// ── Stat Card ───────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, color }: {
  label: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ── Role Badge ──────────────────────────────────────────────────────────────
function RoleBadge({ role }: { role: UserRole }) {
  const config = ROLE_CONFIG[role];
  return (
    <View style={[styles.roleBadge, { backgroundColor: config.color + '18' }]}>
      <Ionicons
        name={config.icon as keyof typeof Ionicons.glyphMap}
        size={11}
        color={config.color}
      />
      <Text style={[styles.roleBadgeText, { color: config.color }]}>
        {config.label}
      </Text>
    </View>
  );
}

// ── User Row ────────────────────────────────────────────────────────────────
function UserRow({
  user,
  onPress,
  bulkMode,
  selected,
  onToggleSelect,
}: {
  user: UserRecord;
  onPress: () => void;
  bulkMode?: boolean;
  selected?: boolean;
  onToggleSelect?: () => void;
}) {
  const initial = (user.displayName || '?').charAt(0).toUpperCase();
  const lastActive = formatRelativeDate(user.lastActiveAt);

  return (
    <TouchableOpacity
      style={[styles.userRow, !user.isActive && styles.userRowInactive]}
      onPress={bulkMode ? onToggleSelect : onPress}
      activeOpacity={0.7}
    >
      {bulkMode && (
        <Ionicons
          name={selected ? 'checkbox' : 'square-outline'}
          size={22}
          color={selected ? C.violet : C.textTer}
          style={{ marginRight: 10 }}
        />
      )}
      <View style={[styles.userAvatar, { backgroundColor: user.avatarColor }]}>
        <Text style={styles.userAvatarText}>{initial}</Text>
      </View>
      <View style={styles.userInfo}>
        <View style={styles.userNameRow}>
          <Text style={[styles.userName, !user.isActive && styles.userInactiveText]}>
            {user.displayName}
          </Text>
          <RoleBadge role={user.role} />
          {!user.isActive && (
            <View style={[styles.roleBadge, { backgroundColor: C.red + '18' }]}>
              <Text style={[styles.roleBadgeText, { color: C.red }]}>Inactive</Text>
            </View>
          )}
        </View>
        <Text style={styles.userEmail}>{user.email}</Text>
        <View style={styles.userMeta}>
          <Text style={styles.userMetaText}>@{user.username}</Text>
          <Text style={styles.userMetaDot}> · </Text>
          <Text style={styles.userMetaText}>Active {lastActive}</Text>
          <Text style={styles.userMetaDot}> · </Text>
          <Text style={styles.userMetaText}>{user.totalFocusMinutes}m focus</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={16} color={C.textTer} />
    </TouchableOpacity>
  );
}

// ── User Detail Modal ───────────────────────────────────────────────────────
function UserDetailModal({
  user,
  visible,
  isAdmin,
  currentUsername,
  onClose,
  onRoleChange,
  onToggleActive,
  onResetPassword,
  onChangeOwnPassword,
}: {
  user: UserRecord | null;
  visible: boolean;
  isAdmin: boolean;
  currentUsername: string;
  onClose: () => void;
  onRoleChange: (username: string, newRole: UserRole) => void;
  onToggleActive: (username: string, activate: boolean) => void;
  onResetPassword: (username: string) => void;
  onChangeOwnPassword: (currentPass: string, newPass: string) => Promise<void>;
}) {
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [changePassError, setChangePassError] = useState<string | null>(null);
  const [changePassSuccess, setChangePassSuccess] = useState(false);

  const resetPasswordForm = useCallback(() => {
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    setShowCurrentPass(false);
    setShowNewPass(false);
    setChangingPassword(false);
    setChangePassError(null);
    setChangePassSuccess(false);
    setShowChangePassword(false);
  }, []);

  // Reset form when modal closes
  useEffect(() => {
    if (!visible) resetPasswordForm();
  }, [visible, resetPasswordForm]);

  if (!user) return null;
  const isSelf = user.username.toLowerCase() === currentUsername.toLowerCase();
  const initial = (user.displayName || '?').charAt(0).toUpperCase();

  const passwordStrength = getPasswordStrength(newPass);
  const passwordsMatch = validatePasswordMatch(newPass, confirmPass);
  const canSubmitPasswordChange =
    currentPass.length > 0 &&
    passwordStrength.checks.minLength &&
    passwordsMatch.valid;

  const handleSubmitPasswordChange = async () => {
    if (!canSubmitPasswordChange) return;
    setChangingPassword(true);
    setChangePassError(null);
    try {
      await onChangeOwnPassword(currentPass, newPass);
      setChangePassSuccess(true);
      triggerHaptic('success');
      setTimeout(resetPasswordForm, 2000);
    } catch (e: any) {
      if (e?.message === 'WRONG_PASSWORD') {
        setChangePassError('Incorrect current password');
      } else {
        setChangePassError(e?.message || 'Could not change password');
      }
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.modalBackdrop} onPress={onClose} activeOpacity={1} />
        <View style={styles.modalContent}>
          <View style={styles.modalHandle} />

          {/* User header */}
          <View style={styles.detailHeader}>
            <View style={[styles.detailAvatar, { backgroundColor: user.avatarColor }]}>
              <Text style={styles.detailAvatarText}>{initial}</Text>
            </View>
            <Text style={styles.detailName}>{user.displayName}</Text>
            <Text style={styles.detailUsername}>@{user.username}</Text>
            <RoleBadge role={user.role} />
          </View>

          <ScrollView style={styles.detailScroll} showsVerticalScrollIndicator={false}>
            {/* Stats */}
            <View style={styles.detailSection}>
              <Text style={styles.detailSectionTitle}>STATS</Text>
              <View style={styles.detailStatsRow}>
                <View style={styles.detailStatItem}>
                  <Text style={styles.detailStatValue}>{user.totalSessions}</Text>
                  <Text style={styles.detailStatLabel}>Sessions</Text>
                </View>
                <View style={styles.detailStatItem}>
                  <Text style={styles.detailStatValue}>{user.totalFocusMinutes}</Text>
                  <Text style={styles.detailStatLabel}>Minutes</Text>
                </View>
                <View style={styles.detailStatItem}>
                  <Text style={styles.detailStatValue}>
                    {user.totalSessions > 0
                      ? Math.round(user.totalFocusMinutes / user.totalSessions)
                      : 0}
                  </Text>
                  <Text style={styles.detailStatLabel}>Avg Min</Text>
                </View>
              </View>
            </View>

            {/* Info */}
            <View style={styles.detailSection}>
              <Text style={styles.detailSectionTitle}>INFO</Text>
              <DetailRow label="Email" value={user.email} />
              <DetailRow label="Registered" value={formatDate(user.createdAt)} />
              <DetailRow label="Last Active" value={formatRelativeDate(user.lastActiveAt)} />
              <DetailRow label="Status" value={user.isActive ? 'Active' : 'Deactivated'} />
            </View>

            {/* Admin actions for OTHER users */}
            {isAdmin && !isSelf && (
              <View style={styles.detailSection}>
                <Text style={styles.detailSectionTitle}>ADMIN ACTIONS</Text>

                {/* Role picker */}
                <Text style={styles.rolePickerLabel}>Change Role</Text>
                <View style={styles.rolePickerRow}>
                  {(['admin', 'developer', 'enduser'] as UserRole[]).map((r) => {
                    const config = ROLE_CONFIG[r];
                    const isSelected = user.role === r;
                    return (
                      <TouchableOpacity
                        key={r}
                        style={[
                          styles.roleOption,
                          isSelected && { backgroundColor: config.color + '18', borderColor: config.color },
                        ]}
                        onPress={() => onRoleChange(user.username, r)}
                        disabled={isSelected}
                        activeOpacity={0.7}
                      >
                        <Ionicons
                          name={config.icon as keyof typeof Ionicons.glyphMap}
                          size={14}
                          color={isSelected ? config.color : C.textTer}
                        />
                        <Text style={[
                          styles.roleOptionText,
                          isSelected && { color: config.color, fontWeight: '600' },
                        ]}>
                          {config.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Reset Password */}
                <TouchableOpacity
                  style={[
                    styles.toggleActiveBtn,
                    { backgroundColor: C.orange + '12', borderColor: C.orange + '40' },
                  ]}
                  onPress={() => onResetPassword(user.username)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="key" size={18} color={C.orange} />
                  <Text style={[styles.toggleActiveText, { color: C.orange }]}>
                    Reset Password
                  </Text>
                </TouchableOpacity>

                {/* Activate / Deactivate */}
                <TouchableOpacity
                  style={[
                    styles.toggleActiveBtn,
                    { marginTop: 8 },
                    user.isActive
                      ? { backgroundColor: C.red + '12', borderColor: C.red + '40' }
                      : { backgroundColor: C.green + '12', borderColor: C.green + '40' },
                  ]}
                  onPress={() => onToggleActive(user.username, !user.isActive)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={user.isActive ? 'close-circle' : 'checkmark-circle'}
                    size={18}
                    color={user.isActive ? C.red : C.green}
                  />
                  <Text style={[
                    styles.toggleActiveText,
                    { color: user.isActive ? C.red : C.green },
                  ]}>
                    {user.isActive ? 'Deactivate User' : 'Activate User'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Self-account: info note + Change Password */}
            {isSelf && isAdmin && (
              <View style={styles.detailSection}>
                <View style={styles.selfNote}>
                  <Ionicons name="information-circle" size={16} color={C.textTer} />
                  <Text style={styles.selfNoteText}>This is your account</Text>
                </View>

                <Text style={styles.detailSectionTitle}>ACCOUNT ACTIONS</Text>

                {!showChangePassword ? (
                  <TouchableOpacity
                    style={[
                      styles.toggleActiveBtn,
                      { backgroundColor: C.blue + '12', borderColor: C.blue + '40' },
                    ]}
                    onPress={() => setShowChangePassword(true)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="key" size={18} color={C.blue} />
                    <Text style={[styles.toggleActiveText, { color: C.blue }]}>
                      Change Password
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.changePasswordForm}>
                    {changePassSuccess ? (
                      <View style={styles.successBanner}>
                        <Ionicons name="checkmark-circle" size={20} color={C.green} />
                        <Text style={styles.successBannerText}>
                          Password changed successfully!
                        </Text>
                      </View>
                    ) : (
                      <>
                        {changePassError && (
                          <View style={styles.errorBanner}>
                            <Ionicons name="alert-circle" size={16} color={C.red} />
                            <Text style={styles.errorBannerText}>{changePassError}</Text>
                          </View>
                        )}

                        <ValidatedInput
                          label="Current Password"
                          value={currentPass}
                          onChangeText={(v: string) => { setCurrentPass(v); setChangePassError(null); }}
                          placeholder="Enter current password"
                          icon="lock-closed-outline"
                          validationState={changePassError === 'Incorrect current password' ? 'invalid' : 'idle'}
                          errorMessage={changePassError === 'Incorrect current password' ? changePassError : undefined}
                          secureTextEntry={!showCurrentPass}
                          showSecureToggle
                          onToggleSecure={() => setShowCurrentPass(v => !v)}
                          autoCapitalize="none"
                        />

                        <ValidatedInput
                          label="New Password"
                          value={newPass}
                          onChangeText={setNewPass}
                          placeholder="Enter new password (min 6 chars)"
                          icon="lock-closed-outline"
                          validationState={
                            !newPass ? 'idle'
                            : passwordStrength.checks.minLength ? 'valid' : 'invalid'
                          }
                          errorMessage={newPass && !passwordStrength.checks.minLength ? 'Must be at least 6 characters' : undefined}
                          secureTextEntry={!showNewPass}
                          showSecureToggle
                          onToggleSecure={() => setShowNewPass(v => !v)}
                          autoCapitalize="none"
                        />

                        <PasswordStrengthMeter password={newPass} style={{ marginTop: -4 }} />

                        <ValidatedInput
                          label="Confirm New Password"
                          value={confirmPass}
                          onChangeText={setConfirmPass}
                          placeholder="Re-enter new password"
                          icon="lock-closed-outline"
                          validationState={
                            !confirmPass ? 'idle'
                            : passwordsMatch.valid ? 'valid' : 'invalid'
                          }
                          errorMessage={confirmPass && !passwordsMatch.valid ? passwordsMatch.message || undefined : undefined}
                          successMessage={passwordsMatch.valid ? 'Passwords match' : undefined}
                          secureTextEntry={!showNewPass}
                          autoCapitalize="none"
                        />

                        <View style={styles.changePassBtnRow}>
                          <TouchableOpacity
                            style={[styles.changePassBtn, { backgroundColor: C.bg, borderColor: C.divider, borderWidth: 1 }]}
                            onPress={resetPasswordForm}
                            activeOpacity={0.7}
                          >
                            <Text style={[styles.changePassBtnText, { color: C.textSec }]}>Cancel</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={[
                              styles.changePassBtn,
                              canSubmitPasswordChange
                                ? { backgroundColor: C.blue + '12', borderColor: C.blue + '40', borderWidth: 1 }
                                : { backgroundColor: C.bg, borderColor: C.divider, borderWidth: 1, opacity: 0.5 },
                            ]}
                            onPress={handleSubmitPasswordChange}
                            disabled={!canSubmitPasswordChange || changingPassword}
                            activeOpacity={0.7}
                          >
                            {changingPassword ? (
                              <ActivityIndicator size="small" color={C.blue} />
                            ) : (
                              <>
                                <Ionicons name="checkmark" size={18} color={canSubmitPasswordChange ? C.blue : C.textTer} />
                                <Text style={[styles.changePassBtnText, { color: canSubmitPasswordChange ? C.blue : C.textTer }]}>
                                  Save
                                </Text>
                              </>
                            )}
                          </TouchableOpacity>
                        </View>
                      </>
                    )}
                  </View>
                )}
              </View>
            )}

            {/* Self note for non-admin users */}
            {isSelf && !isAdmin && (
              <View style={styles.selfNote}>
                <Ionicons name="information-circle" size={16} color={C.textTer} />
                <Text style={styles.selfNoteText}>This is your account</Text>
              </View>
            )}
          </ScrollView>

          <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.closeBtnText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailRowLabel}>{label}</Text>
      <Text style={styles.detailRowValue}>{value}</Text>
    </View>
  );
}

// ── Audit Log Section ───────────────────────────────────────────────────────
function AuditLogSection() {
  const [expanded, setExpanded] = useState(false);
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loadingLog, setLoadingLog] = useState(false);

  const loadLog = useCallback(async () => {
    setLoadingLog(true);
    const recent = await AuditLogService.getRecent(50);
    setEntries(recent);
    setLoadingLog(false);
  }, []);

  useEffect(() => {
    if (expanded) loadLog();
  }, [expanded, loadLog]);

  const actionIcons: Record<AuditAction, { icon: keyof typeof Ionicons.glyphMap; color: string }> = {
    'user:roleChanged': { icon: 'swap-horizontal', color: C.blue },
    'user:deactivated': { icon: 'close-circle', color: C.red },
    'user:activated': { icon: 'checkmark-circle', color: C.green },
    'user:passwordReset': { icon: 'key', color: C.orange },
    'user:passwordChanged': { icon: 'lock-closed', color: C.blue },
    'user:exported': { icon: 'download-outline', color: C.violet },
  };

  return (
    <View style={styles.auditSection}>
      <TouchableOpacity
        style={styles.auditHeader}
        onPress={() => setExpanded(v => !v)}
        activeOpacity={0.7}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons name="document-text" size={16} color={C.violet} />
          <Text style={styles.auditHeaderText}>Audit Log</Text>
          {entries.length > 0 && (
            <View style={styles.auditBadge}>
              <Text style={styles.auditBadgeText}>{entries.length}</Text>
            </View>
          )}
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={C.textTer}
        />
      </TouchableOpacity>

      {expanded && (
        <View style={styles.auditBody}>
          {loadingLog ? (
            <ActivityIndicator size="small" color={C.violet} style={{ paddingVertical: SPACING.md }} />
          ) : entries.length === 0 ? (
            <Text style={styles.auditEmpty}>No actions recorded yet</Text>
          ) : (
            entries.map((entry) => {
              const cfg = actionIcons[entry.action] || { icon: 'ellipse' as keyof typeof Ionicons.glyphMap, color: C.textTer };
              return (
                <View key={entry.id} style={styles.auditRow}>
                  <View style={[styles.auditDot, { backgroundColor: cfg.color + '20' }]}>
                    <Ionicons name={cfg.icon} size={12} color={cfg.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.auditRowText}>
                      <Text style={{ fontWeight: '600' }}>@{entry.adminUsername}</Text>
                      {' '}{entry.details}
                      {entry.targetUsername !== entry.adminUsername && (
                        <Text style={{ fontWeight: '600' }}> @{entry.targetUsername}</Text>
                      )}
                    </Text>
                    <Text style={styles.auditRowTime}>
                      {formatRelativeDate(entry.timestamp)}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>
      )}
    </View>
  );
}

// ── Helpers ─────────────────────────────────────────────────────────────────
function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  } catch { return iso; }
}

function formatRelativeDate(iso: string): string {
  try {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return formatDate(iso);
  } catch { return 'unknown'; }
}

function triggerHaptic(type: 'success' | 'warning' | 'medium') {
  if (Platform.OS === 'web' || !Haptics) return;
  try {
    if (type === 'medium') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else if (type === 'success') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
  } catch {}
}

// ═══════════════════════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════════════════════
export function AdminDashboardScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { user: currentUser, isAdmin, isDeveloper, loading: userLoading } = useCurrentUser();

  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<RoleFilter>('all');
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [cloudConfigured, setCloudConfigured] = useState(false);

  // Bulk operations state
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedUsernames, setSelectedUsernames] = useState<Set<string>>(new Set());

  const loadUsers = useCallback(async () => {
    try {
      const all = await UserManagementService.getAllUsersWithCloud();
      setUsers(all);
      const syncTime = await UserSyncService.getLastSyncTime();
      setLastSync(syncTime);
      setCloudConfigured(UserSyncService.isCloudConfigured());
    } catch (e) {
      console.warn('[AdminDashboard] Failed to load users:', e);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Pull-to-refresh handler with haptics
  const onRefresh = useCallback(async () => {
    triggerHaptic('medium');
    setRefreshing(true);
    await loadUsers();
    setRefreshing(false);
    triggerHaptic('success');
  }, [loadUsers]);

  // Manual cloud sync
  const handleSyncNow = useCallback(async () => {
    setSyncing(true);
    try {
      const count = await UserManagementService.syncAllToCloud();
      await loadUsers();
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined') window.alert(`Synced ${count} users to cloud`);
      } else {
        Alert.alert('Sync Complete', `${count} user(s) synced to cloud.`);
      }
    } catch (e: any) {
      const msg = e?.message || 'Sync failed';
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined') window.alert(msg);
      } else {
        Alert.alert('Sync Error', msg);
      }
    } finally {
      setSyncing(false);
    }
  }, [loadUsers]);

  // Load on mount
  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Auto-refresh when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadUsers();
    });
    return unsubscribe;
  }, [navigation, loadUsers]);

  // Auto-refresh when app returns to foreground
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') loadUsers();
    });
    return () => sub.remove();
  }, [loadUsers]);

  // React to user lifecycle events
  useEffect(() => {
    const unsubs = [
      UserEventBus.on('user:registered', loadUsers),
      UserEventBus.on('user:roleChanged', loadUsers),
      UserEventBus.on('user:statusChanged', loadUsers),
      UserEventBus.on('user:synced', loadUsers),
      UserEventBus.on('user:passwordChanged', loadUsers),
    ];
    return () => unsubs.forEach((u) => u());
  }, [loadUsers]);

  // Computed stats
  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.isActive).length;
  const totalFocusHours = Math.round(
    users.reduce((sum, u) => sum + u.totalFocusMinutes, 0) / 60
  );
  const avgDailyMin = totalUsers > 0
    ? Math.round(users.reduce((sum, u) => sum + u.totalFocusMinutes, 0) / totalUsers)
    : 0;

  // Filtered + searched users
  const filteredUsers = users.filter(u => {
    if (filter !== 'all' && u.role !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // ── Bulk Operations ────────────────────────────────────────────────────
  const toggleBulkSelect = useCallback((username: string) => {
    setSelectedUsernames(prev => {
      const next = new Set(prev);
      if (next.has(username)) next.delete(username);
      else next.add(username);
      return next;
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedUsernames(new Set());
    setBulkMode(false);
  }, []);

  const handleBulkToggleActive = useCallback(async (activate: boolean) => {
    if (!currentUser || selectedUsernames.size === 0) return;
    const usernames = Array.from(selectedUsernames);

    const doAction = async () => {
      let success = 0;
      const errors: string[] = [];

      for (const username of usernames) {
        try {
          if (activate) {
            await UserManagementService.activateUser(username, currentUser.username);
          } else {
            await UserManagementService.deactivateUser(username, currentUser.username);
          }
          AuditLogService.log({
            adminUsername: currentUser.username,
            action: activate ? 'user:activated' : 'user:deactivated',
            targetUsername: username,
            details: activate ? 'Bulk: activated' : 'Bulk: deactivated',
          });
          success++;
        } catch (e: any) {
          errors.push(`@${username}: ${e?.message || 'failed'}`);
        }
      }

      await loadUsers();
      clearSelection();
      triggerHaptic(activate ? 'success' : 'warning');

      const msg = `${success} user(s) updated.${errors.length > 0 ? `\n\nErrors:\n${errors.join('\n')}` : ''}`;
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined') window.alert(msg);
      } else {
        Alert.alert(activate ? 'Bulk Activate' : 'Bulk Deactivate', msg);
      }
    };

    const confirmMsg = activate
      ? `Activate ${usernames.length} user(s)?`
      : `Deactivate ${usernames.length} user(s)? They will not be able to log in.`;

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(confirmMsg)) {
        await doAction();
      }
    } else {
      Alert.alert(
        activate ? 'Bulk Activate' : 'Bulk Deactivate',
        confirmMsg,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: activate ? 'Activate' : 'Deactivate', style: activate ? 'default' : 'destructive', onPress: doAction },
        ]
      );
    }
  }, [currentUser, selectedUsernames, loadUsers, clearSelection]);

  // ── Individual Action Handlers ─────────────────────────────────────────
  const handleRoleChange = async (username: string, newRole: UserRole) => {
    if (!currentUser) return;
    try {
      await UserManagementService.updateUserRole(username, newRole, currentUser.username);
      await loadUsers();
      const updated = await UserManagementService.getUserByUsername(username);
      if (updated) setSelectedUser(updated);
      AuditLogService.log({
        adminUsername: currentUser.username,
        action: 'user:roleChanged',
        targetUsername: username,
        details: `Changed role to ${newRole}`,
      });
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Could not change role');
    }
  };

  const handleToggleActive = async (username: string, activate: boolean) => {
    if (!currentUser) return;

    const targetUser = users.find(u => u.username === username);
    const displayLabel = targetUser ? `${targetUser.displayName} (@${username})` : `@${username}`;

    const confirmMsg = activate
      ? `Activate ${displayLabel}?\n\nThey will be able to log in again.`
      : `Deactivate ${displayLabel}?\n\nThey will not be able to log in until reactivated by an admin.`;

    const doAction = async () => {
      try {
        if (activate) {
          await UserManagementService.activateUser(username, currentUser.username);
        } else {
          await UserManagementService.deactivateUser(username, currentUser.username);
        }
        await loadUsers();
        const updated = await UserManagementService.getUserByUsername(username);
        if (updated) setSelectedUser(updated);
        triggerHaptic(activate ? 'success' : 'warning');
        AuditLogService.log({
          adminUsername: currentUser.username,
          action: activate ? 'user:activated' : 'user:deactivated',
          targetUsername: username,
          details: activate ? 'User activated' : 'User deactivated',
        });
      } catch (e: any) {
        Alert.alert('Error', e?.message || `Could not ${activate ? 'activate' : 'deactivate'} user`);
      }
    };

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(confirmMsg)) {
        await doAction();
      }
    } else {
      Alert.alert(
        activate ? 'Activate User' : 'Deactivate User',
        confirmMsg,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: activate ? 'Activate' : 'Deactivate', style: activate ? 'default' : 'destructive', onPress: doAction },
        ]
      );
    }
  };

  // Admin reset password — generates temporary password
  const handleResetPassword = async (username: string) => {
    if (!currentUser) return;

    const doReset = async () => {
      const tempPass = 'Flow' + Math.floor(1000 + Math.random() * 9000);
      try {
        const Crypto = require('expo-crypto');
        const saltBytes = await Crypto.getRandomBytesAsync(16);
        const salt = Array.from(saltBytes as Uint8Array).map((b: number) => b.toString(16).padStart(2, '0')).join('');
        const hash = await Crypto.digestStringAsync(
          Crypto.CryptoDigestAlgorithm.SHA256,
          tempPass + salt
        );
        await UserManagementService.resetPassword(username, hash, salt, currentUser.username);
        await loadUsers();
        const updated = await UserManagementService.getUserByUsername(username);
        if (updated) setSelectedUser(updated);
        AuditLogService.log({
          adminUsername: currentUser.username,
          action: 'user:passwordReset',
          targetUsername: username,
          details: 'Temporary password generated',
        });

        if (Platform.OS === 'web') {
          if (typeof window !== 'undefined') window.alert(`Password reset for @${username}.\n\nTemporary password: ${tempPass}\n\nPlease share this with the user securely.`);
        } else {
          Alert.alert(
            'Password Reset',
            `Temporary password for @${username}:\n\n${tempPass}\n\nShare this with the user securely. They should change it after logging in.`,
          );
        }
      } catch (e: any) {
        const msg = e?.message || 'Could not reset password';
        if (Platform.OS === 'web') {
          if (typeof window !== 'undefined') window.alert(msg);
        } else {
          Alert.alert('Error', msg);
        }
      }
    };

    const confirmMsg = `Reset password for @${username}? A temporary password will be generated.`;
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(confirmMsg)) {
        await doReset();
      }
    } else {
      Alert.alert('Reset Password', confirmMsg, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: doReset },
      ]);
    }
  };

  // Self-service password change
  const handleChangeOwnPassword = async (currentPassword: string, newPassword: string) => {
    if (!currentUser) throw new Error('Not logged in');

    const Crypto = require('expo-crypto');

    // Hash current password with existing salt to verify
    const currentHash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      currentPassword + currentUser.salt
    );

    // Generate new salt and hash
    const newSaltBytes = await Crypto.getRandomBytesAsync(16);
    const newSalt = Array.from(newSaltBytes as Uint8Array).map((b: number) => b.toString(16).padStart(2, '0')).join('');
    const newHash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      newPassword + newSalt
    );

    await UserManagementService.changeOwnPassword(
      currentUser.username,
      currentHash,
      newHash,
      newSalt
    );

    AuditLogService.log({
      adminUsername: currentUser.username,
      action: 'user:passwordChanged',
      targetUsername: currentUser.username,
      details: 'Changed own password',
    });

    await loadUsers();
  };

  // CSV Export
  const handleExportCSV = async () => {
    try {
      const headers = ['Username', 'Display Name', 'Email', 'Role', 'Status', 'Created', 'Last Active', 'Focus Minutes', 'Sessions'];
      const rows = filteredUsers.map(u => [
        u.username,
        u.displayName,
        u.email,
        u.role,
        u.isActive ? 'Active' : 'Inactive',
        u.createdAt,
        u.lastActiveAt,
        u.totalFocusMinutes.toString(),
        u.totalSessions.toString(),
      ]);

      const csv = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')),
      ].join('\n');

      const filename = `flow-users-${new Date().toISOString().slice(0, 10)}.csv`;

      if (Platform.OS === 'web') {
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      } else if (FileSystem && Sharing) {
        const filePath = `${FileSystem.cacheDirectory}${filename}`;
        await FileSystem.writeAsStringAsync(filePath, csv, { encoding: FileSystem.EncodingType.UTF8 });

        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(filePath, { mimeType: 'text/csv', dialogTitle: 'Export Users' });
        } else {
          Alert.alert('Export Complete', `File saved to: ${filePath}`);
        }
      }

      AuditLogService.log({
        adminUsername: currentUser?.username || 'unknown',
        action: 'user:exported',
        targetUsername: 'all',
        details: `Exported ${filteredUsers.length} users to CSV`,
      });

      triggerHaptic('success');
    } catch (e: any) {
      Alert.alert('Export Error', e?.message || 'Could not export data');
    }
  };

  // Access control — show skeleton while loading
  if (userLoading || loading) {
    return (
      <View style={styles.container}>
        <AdminDashboardSkeleton />
      </View>
    );
  }

  if (!isAdmin && !isDeveloper) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Ionicons name="lock-closed" size={48} color={C.textTer} />
        <Text style={styles.accessDeniedText}>Access Denied</Text>
        <Text style={styles.accessDeniedSub}>Admin or Developer role required.</Text>
      </View>
    );
  }

  const FILTER_TABS: { key: RoleFilter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'admin', label: 'Admin' },
    { key: 'developer', label: 'Developer' },
    { key: 'enduser', label: 'End User' },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={C.violet}
            colors={[C.violet]}
          />
        }
      >
        {/* Cloud sync status banner */}
        <View style={styles.syncBanner}>
          <View style={styles.syncBannerLeft}>
            <Ionicons
              name={cloudConfigured ? 'cloud-done' : 'cloud-offline'}
              size={16}
              color={cloudConfigured ? C.green : C.orange}
            />
            <Text style={styles.syncBannerText}>
              {cloudConfigured
                ? `Cloud sync active${lastSync ? ` · Last: ${formatRelativeDate(lastSync)}` : ''}`
                : 'Cloud sync not configured — showing local users only'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.syncBtn, syncing && { opacity: 0.5 }]}
            onPress={handleSyncNow}
            disabled={syncing || !cloudConfigured}
            activeOpacity={0.7}
          >
            {syncing ? (
              <ActivityIndicator size="small" color={C.violet} />
            ) : (
              <>
                <Ionicons name="sync" size={14} color={cloudConfigured ? C.violet : C.textTer} />
                <Text style={[styles.syncBtnText, !cloudConfigured && { color: C.textTer }]}>Sync</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Summary Stats */}
        <View style={styles.statsGrid}>
          <StatCard label="Total Users" value={totalUsers} icon="people" color={C.violet} />
          <StatCard label="Active Users" value={activeUsers} icon="checkmark-circle" color={C.green} />
          <StatCard label="Focus Hours" value={totalFocusHours} icon="time" color={C.blue} />
          <StatCard label="Avg Min/User" value={avgDailyMin} icon="analytics" color={C.orange} />
        </View>

        {/* Admin action row: Export CSV + Bulk Select */}
        {isAdmin && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={handleExportCSV}
              activeOpacity={0.7}
            >
              <Ionicons name="download-outline" size={14} color={C.violet} />
              <Text style={styles.actionBtnText}>Export CSV</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, bulkMode && styles.actionBtnActive]}
              onPress={() => bulkMode ? clearSelection() : setBulkMode(true)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={bulkMode ? 'close' : 'checkbox-outline'}
                size={14}
                color={bulkMode ? C.card : C.violet}
              />
              <Text style={[styles.actionBtnText, bulkMode && styles.actionBtnTextActive]}>
                {bulkMode ? 'Cancel' : 'Select'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color={C.textTer} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search users..."
            placeholderTextColor={C.textTer}
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close-circle" size={18} color={C.textTer} />
            </TouchableOpacity>
          )}
        </View>

        {/* Role filter tabs */}
        <View style={styles.filterRow}>
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.filterTab, active && styles.filterTabActive]}
                onPress={() => setFilter(tab.key)}
                activeOpacity={0.7}
              >
                <Text style={[styles.filterTabText, active && styles.filterTabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Bulk action bar */}
        {bulkMode && selectedUsernames.size > 0 && (
          <View style={styles.bulkBar}>
            <Text style={styles.bulkBarText}>
              {selectedUsernames.size} selected
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity
                style={styles.bulkBarBtn}
                onPress={() => handleBulkToggleActive(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close-circle" size={16} color={C.red} />
                <Text style={[styles.bulkBarBtnText, { color: C.red }]}>Deactivate</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.bulkBarBtn}
                onPress={() => handleBulkToggleActive(true)}
                activeOpacity={0.7}
              >
                <Ionicons name="checkmark-circle" size={16} color={C.green} />
                <Text style={[styles.bulkBarBtnText, { color: C.green }]}>Activate</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Select all in bulk mode */}
        {bulkMode && (
          <TouchableOpacity
            style={styles.selectAllBtn}
            onPress={() => {
              if (selectedUsernames.size === filteredUsers.length) {
                setSelectedUsernames(new Set());
              } else {
                setSelectedUsernames(new Set(filteredUsers.map(u => u.username)));
              }
            }}
            activeOpacity={0.7}
          >
            <Ionicons
              name={selectedUsernames.size === filteredUsers.length ? 'checkbox' : 'square-outline'}
              size={18}
              color={C.violet}
            />
            <Text style={styles.selectAllText}>
              {selectedUsernames.size === filteredUsers.length ? 'Deselect All' : 'Select All'}
            </Text>
          </TouchableOpacity>
        )}

        {/* User list */}
        <View style={styles.userList}>
          {filteredUsers.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={40} color={C.textTer} />
              <Text style={styles.emptyText}>No users found</Text>
            </View>
          ) : (
            filteredUsers.map((u) => (
              <UserRow
                key={u.username}
                user={u}
                bulkMode={bulkMode}
                selected={selectedUsernames.has(u.username)}
                onToggleSelect={() => toggleBulkSelect(u.username)}
                onPress={() => {
                  setSelectedUser(u);
                  setShowDetail(true);
                }}
              />
            ))
          )}
        </View>

        {/* Audit Log — admin only */}
        {isAdmin && <AuditLogSection />}

        {!isAdmin && isDeveloper && (
          <View style={styles.readOnlyBanner}>
            <Ionicons name="eye" size={16} color={C.blue} />
            <Text style={styles.readOnlyText}>Developer view — read-only access</Text>
          </View>
        )}
      </ScrollView>

      {/* Detail modal */}
      <UserDetailModal
        user={selectedUser}
        visible={showDetail}
        isAdmin={isAdmin}
        currentUsername={currentUser?.username || ''}
        onClose={() => setShowDetail(false)}
        onRoleChange={handleRoleChange}
        onToggleActive={handleToggleActive}
        onResetPassword={handleResetPassword}
        onChangeOwnPassword={handleChangeOwnPassword}
      />
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Styles
// ═══════════════════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  centered: { alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: SPACING.lg },

  // Access denied
  accessDeniedText: { fontSize: FONT_SIZES.title3, fontWeight: '700', color: C.text, marginTop: SPACING.md },
  accessDeniedSub: { fontSize: FONT_SIZES.footnote, color: C.textSec, marginTop: 4 },

  // Sync banner
  syncBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.card,
    borderRadius: RADIUS.card,
    padding: SPACING.sm + 2,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: C.divider,
  },
  syncBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  syncBannerText: {
    fontSize: 12,
    color: C.textSec,
    flex: 1,
  },
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: C.violet + '10',
  },
  syncBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: C.violet,
  },

  // Stats grid
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: SPACING.md,
  },
  statCard: {
    flex: 1,
    minWidth: 140,
    backgroundColor: C.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
      android: { elevation: 2 },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
    }),
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: { fontSize: 24, fontWeight: '700', color: C.text },
  statLabel: { fontSize: 11, fontWeight: '500', color: C.textTer, marginTop: 2, textAlign: 'center' },

  // Admin action row
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginBottom: SPACING.md,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: C.violet + '10',
  },
  actionBtnActive: {
    backgroundColor: C.violet,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: C.violet,
  },
  actionBtnTextActive: {
    color: C.card,
  },

  // Search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    borderRadius: RADIUS.card,
    paddingHorizontal: SPACING.md,
    paddingVertical: Platform.select({ ios: 10, default: 6 }),
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: C.divider,
  },
  searchIcon: { marginRight: 8 },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZES.body,
    color: C.text,
    paddingVertical: 0,
  },

  // Filter tabs
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.lg,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.divider,
  },
  filterTabActive: {
    backgroundColor: C.violet + '15',
    borderColor: C.violet,
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '500',
    color: C.textSec,
  },
  filterTabTextActive: {
    color: C.violet,
    fontWeight: '600',
  },

  // Bulk operations
  bulkBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.card,
    borderRadius: RADIUS.card,
    padding: SPACING.sm + 2,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: C.violet + '40',
  },
  bulkBarText: {
    fontSize: 13,
    fontWeight: '600',
    color: C.violet,
  },
  bulkBarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: C.bg,
  },
  bulkBarBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  selectAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SPACING.sm,
    paddingLeft: 4,
  },
  selectAllText: {
    fontSize: 13,
    fontWeight: '500',
    color: C.violet,
  },

  // User list
  userList: { gap: 8 },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3 },
      android: { elevation: 1 },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3 },
    }),
  },
  userRowInactive: {
    borderLeftWidth: 3,
    borderLeftColor: C.red + '60',
    opacity: 0.7,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  userInfo: { flex: 1, marginLeft: 12 },
  userNameRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  userName: { fontSize: FONT_SIZES.body, fontWeight: '600', color: C.text },
  userInactiveText: { opacity: 0.5 },
  userEmail: { fontSize: 12, color: C.textSec, marginTop: 1 },
  userMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  userMetaText: { fontSize: 11, color: C.textTer },
  userMetaDot: { fontSize: 11, color: C.textTer },

  // Role badge
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  roleBadgeText: { fontSize: 11, fontWeight: '600' },

  // Empty state
  emptyState: { alignItems: 'center', paddingVertical: SPACING.xl * 2 },
  emptyText: { fontSize: FONT_SIZES.callout, color: C.textTer, marginTop: 8 },

  // Read-only banner
  readOnlyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: C.blue + '10',
    borderRadius: RADIUS.md,
  },
  readOnlyText: { fontSize: 13, color: C.blue, fontWeight: '500' },

  // Audit Log
  auditSection: {
    marginTop: SPACING.lg,
    backgroundColor: C.card,
    borderRadius: RADIUS.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.divider,
  },
  auditHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
  },
  auditHeaderText: {
    fontSize: FONT_SIZES.callout,
    fontWeight: '600',
    color: C.text,
  },
  auditBadge: {
    backgroundColor: C.violet + '18',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
    minWidth: 20,
    alignItems: 'center',
  },
  auditBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: C.violet,
  },
  auditBody: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
  },
  auditEmpty: {
    fontSize: 13,
    color: C.textTer,
    textAlign: 'center',
    paddingVertical: SPACING.md,
  },
  auditRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.divider,
  },
  auditDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  auditRowText: {
    fontSize: 13,
    color: C.text,
    lineHeight: 18,
  },
  auditRowTime: {
    fontSize: 11,
    color: C.textTer,
    marginTop: 2,
  },

  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContent: {
    backgroundColor: C.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingBottom: 16,
  },
  modalHandle: {
    width: 36,
    height: 5,
    backgroundColor: '#D1D5DB',
    borderRadius: 2.5,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 12,
  },

  // Detail header
  detailHeader: {
    alignItems: 'center',
    paddingBottom: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.divider,
    marginHorizontal: SPACING.lg,
  },
  detailAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  detailAvatarText: { color: '#FFF', fontSize: 26, fontWeight: '700' },
  detailName: { fontSize: FONT_SIZES.title3, fontWeight: '700', color: C.text },
  detailUsername: { fontSize: FONT_SIZES.footnote, color: C.textSec, marginBottom: 6 },

  // Detail scroll
  detailScroll: { paddingHorizontal: SPACING.lg, maxHeight: 400 },

  // Detail sections
  detailSection: { marginTop: SPACING.lg },
  detailSectionTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: C.textTer,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  detailStatsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  detailStatItem: {
    flex: 1,
    backgroundColor: C.bg,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
  },
  detailStatValue: { fontSize: 20, fontWeight: '700', color: C.text },
  detailStatLabel: { fontSize: 11, color: C.textTer, marginTop: 2 },

  // Detail rows
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.divider,
  },
  detailRowLabel: { fontSize: FONT_SIZES.footnote, color: C.textSec },
  detailRowValue: { fontSize: FONT_SIZES.footnote, color: C.text, fontWeight: '500' },

  // Role picker
  rolePickerLabel: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '500',
    color: C.textSec,
    marginBottom: 8,
  },
  rolePickerRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  roleOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: C.bg,
    borderWidth: 1.5,
    borderColor: C.divider,
  },
  roleOptionText: { fontSize: 13, color: C.textSec },

  // Toggle active
  toggleActiveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  toggleActiveText: { fontSize: FONT_SIZES.callout, fontWeight: '600' },

  // Change password form
  changePasswordForm: {
    marginTop: SPACING.sm,
    gap: 4,
  },
  changePassBtnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  changePassBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
  },
  changePassBtnText: {
    fontSize: FONT_SIZES.callout,
    fontWeight: '600',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.red + '08',
    borderRadius: RADIUS.md,
    padding: SPACING.sm + 2,
    gap: 6,
    marginBottom: SPACING.sm,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12,
    color: C.red,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.green + '12',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: 8,
  },
  successBannerText: {
    fontSize: FONT_SIZES.callout,
    fontWeight: '600',
    color: C.green,
  },

  // Self note
  selfNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  selfNoteText: { fontSize: 13, color: C.textTer },

  // Close button
  closeBtn: {
    marginTop: SPACING.md,
    marginHorizontal: SPACING.lg,
    paddingVertical: 14,
    borderRadius: RADIUS.lg,
    backgroundColor: C.bg,
    alignItems: 'center',
  },
  closeBtnText: { fontSize: FONT_SIZES.headline, fontWeight: '600', color: C.textSec },
});
