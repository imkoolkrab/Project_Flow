/**
 * User types for role-based multi-user management
 */

export type UserRole = 'admin' | 'developer' | 'enduser';

export interface UserRecord {
  username: string;
  email: string;
  displayName: string;
  passwordHash: string;
  salt: string;
  avatarColor: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  lastActiveAt: string;
  termsAcceptedAt: string;
  totalFocusMinutes: number;
  totalSessions: number;
}

export const ROLE_CONFIG: Record<UserRole, { label: string; icon: string; color: string; description: string }> = {
  admin: { label: 'Admin', icon: 'shield', color: '#E8863A', description: 'Full access, manage users' },
  developer: { label: 'Developer', icon: 'code-slash', color: '#0D7C66', description: 'View admin dashboard' },
  enduser: { label: 'End User', icon: 'person', color: '#34C759', description: 'Standard user access' },
};
