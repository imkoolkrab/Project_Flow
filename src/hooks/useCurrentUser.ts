/**
 * useCurrentUser — Hook to access the currently logged-in user and role.
 * Auto-refreshes when the UserEventBus fires auth/role events.
 */

import { useState, useEffect, useCallback } from 'react';
import { UserRecord, UserRole } from '../types/user';
import { UserManagementService } from '../services/userManagementService';
import { UserEventBus } from '../utils/userEventBus';

export function useCurrentUser() {
  const [user, setUser] = useState<UserRecord | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const current = await UserManagementService.getCurrentUser();
      setUser(current);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Auto-refresh when user-lifecycle events fire
  useEffect(() => {
    const unsubs = [
      UserEventBus.on('user:loggedIn', refresh),
      UserEventBus.on('user:loggedOut', refresh),
      UserEventBus.on('user:roleChanged', refresh),
      UserEventBus.on('user:statusChanged', refresh),
    ];
    return () => unsubs.forEach((u) => u());
  }, [refresh]);

  return {
    user,
    loading,
    role: (user?.role ?? null) as UserRole | null,
    isAdmin: user?.role === 'admin',
    isDeveloper: user?.role === 'developer',
    isActive: user?.isActive ?? false,
    refresh,
  };
}
