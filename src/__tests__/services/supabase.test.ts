// Supabase Service Tests
// Comprehensive tests for backend integration

import { supabase, useAuth, useProfile } from '../../services/supabase';
import { renderHook, act, waitFor } from '@testing-library/react-native';

// Mock Supabase client
const mockUser = {
  id: 'test-user-123',
  email: 'test@example.com',
  created_at: '2024-01-01T00:00:00Z',
};

const mockSession = {
  access_token: 'test-token',
  refresh_token: 'test-refresh',
  user: mockUser,
};

const mockProfile = {
  id: 'test-user-123',
  email: 'test@example.com',
  display_name: 'Test User',
  avatar_url: null,
  is_premium: false,
  subscription_tier: 'free',
  total_focus_minutes: 1500,
  current_streak: 7,
  longest_streak: 14,
  level: 5,
  experience_points: 2500,
  timezone: 'America/New_York',
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-15T00:00:00Z',
};

jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => ({
    auth: {
      signUp: jest.fn().mockResolvedValue({ data: { user: mockUser, session: mockSession }, error: null }),
      signInWithPassword: jest.fn().mockResolvedValue({ data: { user: mockUser, session: mockSession }, error: null }),
      signInWithOAuth: jest.fn().mockResolvedValue({ data: { url: 'https://auth.url' }, error: null }),
      signOut: jest.fn().mockResolvedValue({ error: null }),
      getSession: jest.fn().mockResolvedValue({ data: { session: mockSession }, error: null }),
      getUser: jest.fn().mockResolvedValue({ data: { user: mockUser }, error: null }),
      onAuthStateChange: jest.fn().mockReturnValue({ data: { subscription: { unsubscribe: jest.fn() } } }),
      resetPasswordForEmail: jest.fn().mockResolvedValue({ error: null }),
      updateUser: jest.fn().mockResolvedValue({ data: { user: mockUser }, error: null }),
    },
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: mockProfile, error: null }),
      order: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      range: jest.fn().mockResolvedValue({ data: [], error: null }),
      gte: jest.fn().mockReturnThis(),
      lte: jest.fn().mockReturnThis(),
      in: jest.fn().mockReturnThis(),
    })),
    storage: {
      from: jest.fn(() => ({
        upload: jest.fn().mockResolvedValue({ data: { path: 'avatars/test.jpg' }, error: null }),
        getPublicUrl: jest.fn().mockReturnValue({ data: { publicUrl: 'https://storage.url/test.jpg' } }),
        remove: jest.fn().mockResolvedValue({ error: null }),
      })),
    },
    channel: jest.fn(() => ({
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn().mockReturnValue({ unsubscribe: jest.fn() }),
    })),
  })),
}));

describe('Supabase Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('authentication', () => {
    it('should sign up new user', async () => {
      const result = await supabase.signUp('test@example.com', 'password123', 'TestUser');

      expect(result.user).toBeDefined();
      expect(result.error).toBeNull();
    });

    it('should sign in existing user', async () => {
      const result = await supabase.signIn('test@example.com', 'password123');

      expect(result.user).toBeDefined();
      expect(result.session).toBeDefined();
      expect(result.error).toBeNull();
    });

    it('should sign out user', async () => {
      const result = await supabase.signOut();

      expect(result.error).toBeNull();
    });

    it('should get current session', async () => {
      const session = await supabase.getSession();

      expect(session).toBeDefined();
      expect(session?.user.id).toBe('test-user-123');
    });

    it('should handle password reset', async () => {
      const result = await supabase.resetPassword('test@example.com');

      expect(result.error).toBeNull();
    });
  });

  describe('profiles', () => {
    it('should get user profile', async () => {
      const profile = await supabase.getProfile('test-user-123');

      expect(profile).toBeDefined();
      expect(profile?.display_name).toBe('Test User');
      expect(profile?.current_streak).toBe(7);
    });

    it('should update user profile', async () => {
      const result = await supabase.updateProfile('test-user-123', {
        display_name: 'Updated Name',
      });

      expect(result.error).toBeNull();
    });
  });

  describe('focus sessions', () => {
    it('should create focus session', async () => {
      const session = {
        user_id: 'test-user-123',
        duration_minutes: 25,
        focus_type: 'deep_work' as const,
        completed: true,
      };

      const result = await supabase.createFocusSession(session);

      expect(result.error).toBeNull();
    });

    it('should get user sessions', async () => {
      const sessions = await supabase.getFocusSessions('test-user-123', 10);

      expect(Array.isArray(sessions)).toBe(true);
    });

    it('should get session stats', async () => {
      const stats = await supabase.getSessionStats('test-user-123', 'week');

      expect(stats).toBeDefined();
    });
  });

  describe('achievements', () => {
    it('should get user achievements', async () => {
      const achievements = await supabase.getAchievements('test-user-123');

      expect(Array.isArray(achievements)).toBe(true);
    });

    it('should unlock achievement', async () => {
      const result = await supabase.unlockAchievement('test-user-123', 'first_session');

      expect(result.error).toBeNull();
    });
  });

  describe('partnerships', () => {
    it('should create partnership request', async () => {
      const result = await supabase.createPartnership('test-user-123', 'partner-456');

      expect(result.error).toBeNull();
    });

    it('should get partnerships', async () => {
      const partnerships = await supabase.getPartnerships('test-user-123');

      expect(Array.isArray(partnerships)).toBe(true);
    });

    it('should accept partnership', async () => {
      const result = await supabase.acceptPartnership('partnership-123');

      expect(result.error).toBeNull();
    });
  });

  describe('focus battles', () => {
    it('should create battle', async () => {
      const battle = {
        challenger_id: 'test-user-123',
        opponent_id: 'opponent-456',
        duration_minutes: 25,
        wager_points: 100,
      };

      const result = await supabase.createBattle(battle);

      expect(result.error).toBeNull();
    });

    it('should get active battles', async () => {
      const battles = await supabase.getActiveBattles('test-user-123');

      expect(Array.isArray(battles)).toBe(true);
    });

    it('should update battle result', async () => {
      const result = await supabase.updateBattleResult('battle-123', 'test-user-123', 25);

      expect(result.error).toBeNull();
    });
  });

  describe('leaderboard', () => {
    it('should get global leaderboard', async () => {
      const leaderboard = await supabase.getLeaderboard('week', 10);

      expect(Array.isArray(leaderboard)).toBe(true);
    });

    it('should get user rank', async () => {
      const rank = await supabase.getUserRank('test-user-123', 'week');

      expect(rank).toBeDefined();
    });
  });

  describe('time capsules', () => {
    it('should create time capsule', async () => {
      const capsule = {
        user_id: 'test-user-123',
        title: 'Future Goals',
        content: 'My goals for next year...',
        unlock_at: '2025-01-01T00:00:00Z',
      };

      const result = await supabase.createTimeCapsule(capsule);

      expect(result.error).toBeNull();
    });

    it('should get time capsules', async () => {
      const capsules = await supabase.getTimeCapsules('test-user-123');

      expect(Array.isArray(capsules)).toBe(true);
    });
  });

  describe('real-time subscriptions', () => {
    it('should subscribe to battle updates', () => {
      const callback = jest.fn();
      const subscription = supabase.subscribeToBattle('battle-123', callback);

      expect(subscription).toBeDefined();
      expect(subscription.unsubscribe).toBeDefined();
    });

    it('should subscribe to partner activity', () => {
      const callback = jest.fn();
      const subscription = supabase.subscribeToPartnerActivity('partner-123', callback);

      expect(subscription).toBeDefined();
      expect(subscription.unsubscribe).toBeDefined();
    });
  });

  describe('storage', () => {
    it('should upload avatar', async () => {
      const mockFile = new Blob(['test'], { type: 'image/jpeg' });
      const result = await supabase.uploadAvatar('test-user-123', mockFile as any);

      expect(result.url).toBeDefined();
      expect(result.error).toBeNull();
    });

    it('should get avatar URL', () => {
      const url = supabase.getAvatarUrl('avatars/test.jpg');

      expect(url).toContain('https://');
    });
  });
});

describe('useAuth hook', () => {
  it('should return auth state', async () => {
    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.user).toBeDefined();
    expect(result.current.signIn).toBeDefined();
    expect(result.current.signOut).toBeDefined();
  });

  it('should handle sign in', async () => {
    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      const signInResult = await result.current.signIn('test@example.com', 'password');
      expect(signInResult.error).toBeNull();
    });
  });
});

describe('useProfile hook', () => {
  it('should return profile data', async () => {
    const { result } = renderHook(() => useProfile('test-user-123'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.profile).toBeDefined();
    expect(result.current.updateProfile).toBeDefined();
  });
});
