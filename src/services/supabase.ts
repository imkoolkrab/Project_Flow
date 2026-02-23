// Supabase Backend Service
// Production-ready backend for social features, auth, and real-time sync

import { createClient, SupabaseClient, User, Session } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Platform } from 'react-native';

// ============================================================================
// CONFIGURATION
// ============================================================================

const SUPABASE_URL = 'https://rdxjcclvpdwyavbgxnct.supabase.co'; // Replace with actual URL
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJkeGpjY2x2cGR3eWF2Ymd4bmN0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE3NzMzOTcsImV4cCI6MjA4NzM0OTM5N30.C8Y_eIhch11MCqebMl6AaE7G0r_nMqdjrK994HfzfPU'; // Replace with actual key

// ============================================================================
// DATABASE TYPES
// ============================================================================

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: ProfileInsert;
        Update: ProfileUpdate;
      };
      focus_sessions: {
        Row: FocusSessionRow;
        Insert: FocusSessionInsert;
        Update: FocusSessionUpdate;
      };
      achievements: {
        Row: AchievementRow;
        Insert: AchievementInsert;
        Update: AchievementUpdate;
      };
      partnerships: {
        Row: PartnershipRow;
        Insert: PartnershipInsert;
        Update: PartnershipUpdate;
      };
      focus_battles: {
        Row: BattleRow;
        Insert: BattleInsert;
        Update: BattleUpdate;
      };
      time_capsules: {
        Row: TimeCapsuleRow;
        Insert: TimeCapsuleInsert;
        Update: TimeCapsuleUpdate;
      };
      focus_zones: {
        Row: FocusZoneRow;
        Insert: FocusZoneInsert;
        Update: FocusZoneUpdate;
      };
      leaderboard: {
        Row: LeaderboardRow;
        Insert: LeaderboardInsert;
        Update: LeaderboardUpdate;
      };
    };
  };
}

// Profile types
export interface ProfileRow {
  id: string;
  user_id: string;
  username: string | null;
  display_name: string;
  avatar_url: string | null;
  focus_personality: string | null;
  focus_dna: Record<string, any> | null;
  total_focus_minutes: number;
  current_streak: number;
  longest_streak: number;
  xp: number;
  level: number;
  rank: string;
  timezone: string;
  created_at: string;
  updated_at: string;
  is_premium: boolean;
  premium_until: string | null;
}

export interface ProfileInsert {
  user_id: string;
  username?: string | null;
  display_name: string;
  avatar_url?: string | null;
  focus_personality?: string | null;
  timezone?: string;
}

export interface ProfileUpdate {
  username?: string | null;
  display_name?: string;
  avatar_url?: string | null;
  focus_personality?: string | null;
  focus_dna?: Record<string, any> | null;
  total_focus_minutes?: number;
  current_streak?: number;
  longest_streak?: number;
  xp?: number;
  level?: number;
  rank?: string;
  timezone?: string;
  is_premium?: boolean;
  premium_until?: string | null;
}

// Focus session types
export interface FocusSessionRow {
  id: string;
  user_id: string;
  started_at: string;
  ended_at: string | null;
  duration_minutes: number;
  mode: string;
  completed: boolean;
  xp_earned: number;
  focus_score: number | null;
  tags: string[];
  project_id: string | null;
  zone_id: string | null;
  notes: string | null;
  created_at: string;
}

export interface FocusSessionInsert {
  user_id: string;
  started_at?: string;
  mode: string;
  tags?: string[];
  project_id?: string | null;
  zone_id?: string | null;
}

export interface FocusSessionUpdate {
  ended_at?: string;
  duration_minutes?: number;
  completed?: boolean;
  xp_earned?: number;
  focus_score?: number | null;
  notes?: string | null;
}

// Achievement types
export interface AchievementRow {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
  progress: number;
  metadata: Record<string, any> | null;
}

export interface AchievementInsert {
  user_id: string;
  achievement_id: string;
  progress?: number;
  metadata?: Record<string, any> | null;
}

export interface AchievementUpdate {
  progress?: number;
  unlocked_at?: string;
  metadata?: Record<string, any> | null;
}

// Partnership types
export interface PartnershipRow {
  id: string;
  user_id: string;
  partner_id: string;
  status: 'pending' | 'accepted' | 'declined' | 'blocked';
  message: string | null;
  combined_streak: number;
  shared_sessions: number;
  created_at: string;
  updated_at: string;
}

export interface PartnershipInsert {
  user_id: string;
  partner_id: string;
  message?: string | null;
}

export interface PartnershipUpdate {
  status?: 'pending' | 'accepted' | 'declined' | 'blocked';
  combined_streak?: number;
  shared_sessions?: number;
}

// Battle types
export interface BattleRow {
  id: string;
  challenger_id: string;
  opponent_id: string;
  mode: string;
  duration_minutes: number;
  status: 'pending' | 'active' | 'completed' | 'cancelled';
  challenger_score: number;
  opponent_score: number;
  winner_id: string | null;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
}

export interface BattleInsert {
  challenger_id: string;
  opponent_id: string;
  mode: string;
  duration_minutes: number;
}

export interface BattleUpdate {
  status?: 'pending' | 'active' | 'completed' | 'cancelled';
  challenger_score?: number;
  opponent_score?: number;
  winner_id?: string | null;
  started_at?: string | null;
  ended_at?: string | null;
}

// Time capsule types
export interface TimeCapsuleRow {
  id: string;
  user_id: string;
  type: string;
  message: string;
  media_urls: string[];
  unlock_date: string;
  unlock_trigger: string;
  is_opened: boolean;
  opened_at: string | null;
  created_at: string;
}

export interface TimeCapsuleInsert {
  user_id: string;
  type: string;
  message: string;
  media_urls?: string[];
  unlock_date: string;
  unlock_trigger?: string;
}

export interface TimeCapsuleUpdate {
  is_opened?: boolean;
  opened_at?: string | null;
}

// Focus zone types
export interface FocusZoneRow {
  id: string;
  user_id: string;
  name: string;
  type: string;
  address: string | null;
  latitude: number;
  longitude: number;
  radius: number;
  enabled: boolean;
  auto_start: boolean;
  default_duration: number;
  settings: Record<string, any>;
  sessions_completed: number;
  total_focus_minutes: number;
  created_at: string;
  updated_at: string;
}

export interface FocusZoneInsert {
  user_id: string;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  radius?: number;
  address?: string | null;
}

export interface FocusZoneUpdate {
  name?: string;
  type?: string;
  address?: string | null;
  latitude?: number;
  longitude?: number;
  radius?: number;
  enabled?: boolean;
  auto_start?: boolean;
  default_duration?: number;
  settings?: Record<string, any>;
  sessions_completed?: number;
  total_focus_minutes?: number;
}

// Leaderboard types
export interface LeaderboardRow {
  id: string;
  user_id: string;
  period: 'daily' | 'weekly' | 'monthly' | 'all_time';
  focus_minutes: number;
  sessions: number;
  streak: number;
  xp: number;
  rank: number;
  updated_at: string;
}

export interface LeaderboardInsert {
  user_id: string;
  period: 'daily' | 'weekly' | 'monthly' | 'all_time';
}

export interface LeaderboardUpdate {
  focus_minutes?: number;
  sessions?: number;
  streak?: number;
  xp?: number;
  rank?: number;
}

// ============================================================================
// SUPABASE CLIENT
// ============================================================================

class SupabaseService {
  private client: SupabaseClient<Database>;
  private currentUser: User | null = null;
  private currentSession: Session | null = null;
  private authListeners: Set<(user: User | null) => void> = new Set();

  constructor() {
    this.client = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });

    // Listen for auth state changes
    this.client.auth.onAuthStateChange((event, session) => {
      this.currentSession = session;
      this.currentUser = session?.user ?? null;
      this.notifyAuthListeners();
    });

    // Handle app state changes for token refresh
    AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        this.client.auth.startAutoRefresh();
      } else {
        this.client.auth.stopAutoRefresh();
      }
    });
  }

  // --------------------------------------------------------------------------
  // AUTH METHODS
  // --------------------------------------------------------------------------

  async signUp(email: string, password: string, displayName: string) {
    const { data, error } = await this.client.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
      },
    });

    if (error) throw error;

    // Create profile
    if (data.user) {
      await this.createProfile(data.user.id, displayName);
    }

    return data;
  }

  async signIn(email: string, password: string) {
    const { data, error } = await this.client.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  }

  async signInWithApple() {
    const { data, error } = await this.client.auth.signInWithOAuth({
      provider: 'apple',
      options: {
        redirectTo: 'flowapp://auth/callback',
      },
    });

    if (error) throw error;
    return data;
  }

  async signInWithGoogle() {
    const { data, error } = await this.client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: 'flowapp://auth/callback',
      },
    });

    if (error) throw error;
    return data;
  }

  async signOut() {
    const { error } = await this.client.auth.signOut();
    if (error) throw error;
    this.currentUser = null;
    this.currentSession = null;
  }

  async resetPassword(email: string) {
    const { error } = await this.client.auth.resetPasswordForEmail(email);
    if (error) throw error;
  }

  getUser(): User | null {
    return this.currentUser;
  }

  getSession(): Session | null {
    return this.currentSession;
  }

  isAuthenticated(): boolean {
    return !!this.currentUser;
  }

  addAuthListener(listener: (user: User | null) => void): () => void {
    this.authListeners.add(listener);
    return () => this.authListeners.delete(listener);
  }

  private notifyAuthListeners() {
    this.authListeners.forEach((listener) => listener(this.currentUser));
  }

  // --------------------------------------------------------------------------
  // PROFILE METHODS
  // --------------------------------------------------------------------------

  private async createProfile(userId: string, displayName: string) {
    const { error } = await this.client.from('profiles').insert({
      user_id: userId,
      display_name: displayName,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });

    if (error) throw error;
  }

  async getProfile(userId?: string): Promise<ProfileRow | null> {
    const id = userId || this.currentUser?.id;
    if (!id) return null;

    const { data, error } = await this.client
      .from('profiles')
      .select('*')
      .eq('user_id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async updateProfile(updates: ProfileUpdate): Promise<ProfileRow> {
    const userId = this.currentUser?.id;
    if (!userId) throw new Error('Not authenticated');

    const { data, error } = await this.client
      .from('profiles')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async searchUsers(query: string): Promise<ProfileRow[]> {
    const { data, error } = await this.client
      .from('profiles')
      .select('*')
      .or(`username.ilike.%${query}%,display_name.ilike.%${query}%`)
      .limit(20);

    if (error) throw error;
    return data || [];
  }

  // --------------------------------------------------------------------------
  // FOCUS SESSION METHODS
  // --------------------------------------------------------------------------

  async startSession(mode: string, tags?: string[], projectId?: string, zoneId?: string): Promise<FocusSessionRow> {
    const userId = this.currentUser?.id;
    if (!userId) throw new Error('Not authenticated');

    const { data, error } = await this.client
      .from('focus_sessions')
      .insert({
        user_id: userId,
        mode,
        tags: tags || [],
        project_id: projectId,
        zone_id: zoneId,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async endSession(
    sessionId: string,
    durationMinutes: number,
    completed: boolean,
    focusScore?: number,
    notes?: string
  ): Promise<FocusSessionRow> {
    const xpEarned = completed ? Math.floor(durationMinutes * 2) : Math.floor(durationMinutes * 0.5);

    const { data, error } = await this.client
      .from('focus_sessions')
      .update({
        ended_at: new Date().toISOString(),
        duration_minutes: durationMinutes,
        completed,
        xp_earned: xpEarned,
        focus_score: focusScore,
        notes,
      })
      .eq('id', sessionId)
      .select()
      .single();

    if (error) throw error;

    // Update profile stats
    await this.incrementProfileStats(durationMinutes, xpEarned, completed);

    return data;
  }

  async getSessions(limit = 50, offset = 0): Promise<FocusSessionRow[]> {
    const userId = this.currentUser?.id;
    if (!userId) throw new Error('Not authenticated');

    const { data, error } = await this.client
      .from('focus_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    return data || [];
  }

  async getSessionStats(period: 'day' | 'week' | 'month' | 'year'): Promise<{
    totalMinutes: number;
    totalSessions: number;
    avgSessionLength: number;
    completionRate: number;
  }> {
    const userId = this.currentUser?.id;
    if (!userId) throw new Error('Not authenticated');

    const startDate = new Date();
    switch (period) {
      case 'day':
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
    }

    const { data, error } = await this.client
      .from('focus_sessions')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', startDate.toISOString());

    if (error) throw error;

    const sessions = data || [];
    const totalMinutes = sessions.reduce((sum, s) => sum + s.duration_minutes, 0);
    const completedSessions = sessions.filter((s) => s.completed).length;

    return {
      totalMinutes,
      totalSessions: sessions.length,
      avgSessionLength: sessions.length > 0 ? Math.round(totalMinutes / sessions.length) : 0,
      completionRate: sessions.length > 0 ? Math.round((completedSessions / sessions.length) * 100) : 0,
    };
  }

  private async incrementProfileStats(minutes: number, xp: number, completed: boolean) {
    const userId = this.currentUser?.id;
    if (!userId) return;

    const profile = await this.getProfile();
    if (!profile) return;

    const updates: ProfileUpdate = {
      total_focus_minutes: profile.total_focus_minutes + minutes,
      xp: profile.xp + xp,
    };

    // Update streak
    if (completed) {
      const lastSession = await this.getLastCompletedSession();
      const today = new Date().toDateString();
      const lastSessionDate = lastSession ? new Date(lastSession.ended_at!).toDateString() : null;

      if (lastSessionDate === today) {
        // Same day, no streak change
      } else if (lastSessionDate === new Date(Date.now() - 86400000).toDateString()) {
        // Yesterday, increment streak
        updates.current_streak = profile.current_streak + 1;
        if (updates.current_streak > profile.longest_streak) {
          updates.longest_streak = updates.current_streak;
        }
      } else {
        // Streak broken, reset to 1
        updates.current_streak = 1;
      }
    }

    // Calculate level
    const newXP = profile.xp + xp;
    updates.level = Math.floor(Math.sqrt(newXP / 100)) + 1;

    await this.updateProfile(updates);
  }

  private async getLastCompletedSession(): Promise<FocusSessionRow | null> {
    const userId = this.currentUser?.id;
    if (!userId) return null;

    const { data } = await this.client
      .from('focus_sessions')
      .select('*')
      .eq('user_id', userId)
      .eq('completed', true)
      .order('ended_at', { ascending: false })
      .limit(1)
      .single();

    return data;
  }

  // --------------------------------------------------------------------------
  // PARTNERSHIP METHODS
  // --------------------------------------------------------------------------

  async sendPartnerRequest(partnerId: string, message?: string): Promise<PartnershipRow> {
    const userId = this.currentUser?.id;
    if (!userId) throw new Error('Not authenticated');

    const { data, error } = await this.client
      .from('partnerships')
      .insert({
        user_id: userId,
        partner_id: partnerId,
        message,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async respondToRequest(partnershipId: string, accept: boolean): Promise<PartnershipRow> {
    const { data, error } = await this.client
      .from('partnerships')
      .update({
        status: accept ? 'accepted' : 'declined',
      })
      .eq('id', partnershipId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getPartners(): Promise<(PartnershipRow & { partner: ProfileRow })[]> {
    const userId = this.currentUser?.id;
    if (!userId) throw new Error('Not authenticated');

    const { data, error } = await this.client
      .from('partnerships')
      .select(`
        *,
        partner:profiles!partnerships_partner_id_fkey(*)
      `)
      .or(`user_id.eq.${userId},partner_id.eq.${userId}`)
      .eq('status', 'accepted');

    if (error) throw error;
    return data || [];
  }

  async getPendingRequests(): Promise<(PartnershipRow & { requester: ProfileRow })[]> {
    const userId = this.currentUser?.id;
    if (!userId) throw new Error('Not authenticated');

    const { data, error } = await this.client
      .from('partnerships')
      .select(`
        *,
        requester:profiles!partnerships_user_id_fkey(*)
      `)
      .eq('partner_id', userId)
      .eq('status', 'pending');

    if (error) throw error;
    return data || [];
  }

  // --------------------------------------------------------------------------
  // BATTLE METHODS
  // --------------------------------------------------------------------------

  async createBattle(opponentId: string, mode: string, durationMinutes: number): Promise<BattleRow> {
    const userId = this.currentUser?.id;
    if (!userId) throw new Error('Not authenticated');

    const { data, error } = await this.client
      .from('focus_battles')
      .insert({
        challenger_id: userId,
        opponent_id: opponentId,
        mode,
        duration_minutes: durationMinutes,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async acceptBattle(battleId: string): Promise<BattleRow> {
    const { data, error } = await this.client
      .from('focus_battles')
      .update({
        status: 'active',
        started_at: new Date().toISOString(),
      })
      .eq('id', battleId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateBattleScore(battleId: string, score: number): Promise<void> {
    const userId = this.currentUser?.id;
    if (!userId) throw new Error('Not authenticated');

    const battle = await this.getBattle(battleId);
    if (!battle) throw new Error('Battle not found');

    const isChallenger = battle.challenger_id === userId;
    const { error } = await this.client
      .from('focus_battles')
      .update({
        [isChallenger ? 'challenger_score' : 'opponent_score']: score,
      })
      .eq('id', battleId);

    if (error) throw error;
  }

  async endBattle(battleId: string): Promise<BattleRow> {
    const battle = await this.getBattle(battleId);
    if (!battle) throw new Error('Battle not found');

    const winnerId =
      battle.challenger_score > battle.opponent_score
        ? battle.challenger_id
        : battle.opponent_score > battle.challenger_score
        ? battle.opponent_id
        : null;

    const { data, error } = await this.client
      .from('focus_battles')
      .update({
        status: 'completed',
        ended_at: new Date().toISOString(),
        winner_id: winnerId,
      })
      .eq('id', battleId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getBattle(battleId: string): Promise<BattleRow | null> {
    const { data, error } = await this.client
      .from('focus_battles')
      .select('*')
      .eq('id', battleId)
      .single();

    if (error) throw error;
    return data;
  }

  async getActiveBattles(): Promise<BattleRow[]> {
    const userId = this.currentUser?.id;
    if (!userId) throw new Error('Not authenticated');

    const { data, error } = await this.client
      .from('focus_battles')
      .select('*')
      .or(`challenger_id.eq.${userId},opponent_id.eq.${userId}`)
      .in('status', ['pending', 'active']);

    if (error) throw error;
    return data || [];
  }

  // --------------------------------------------------------------------------
  // LEADERBOARD METHODS
  // --------------------------------------------------------------------------

  async getLeaderboard(period: 'daily' | 'weekly' | 'monthly' | 'all_time', limit = 100): Promise<(LeaderboardRow & { profile: ProfileRow })[]> {
    const { data, error } = await this.client
      .from('leaderboard')
      .select(`
        *,
        profile:profiles!leaderboard_user_id_fkey(*)
      `)
      .eq('period', period)
      .order('rank', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  async getMyRank(period: 'daily' | 'weekly' | 'monthly' | 'all_time'): Promise<LeaderboardRow | null> {
    const userId = this.currentUser?.id;
    if (!userId) throw new Error('Not authenticated');

    const { data, error } = await this.client
      .from('leaderboard')
      .select('*')
      .eq('user_id', userId)
      .eq('period', period)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  // --------------------------------------------------------------------------
  // REAL-TIME SUBSCRIPTIONS
  // --------------------------------------------------------------------------

  subscribeToBattleUpdates(battleId: string, callback: (battle: BattleRow) => void) {
    return this.client
      .channel(`battle:${battleId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'focus_battles',
          filter: `id=eq.${battleId}`,
        },
        (payload) => {
          callback(payload.new as BattleRow);
        }
      )
      .subscribe();
  }

  subscribeToPartnerActivity(partnerId: string, callback: (session: FocusSessionRow) => void) {
    return this.client
      .channel(`partner:${partnerId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'focus_sessions',
          filter: `user_id=eq.${partnerId}`,
        },
        (payload) => {
          callback(payload.new as FocusSessionRow);
        }
      )
      .subscribe();
  }

  subscribeToPartnerRequests(callback: (request: PartnershipRow) => void) {
    const userId = this.currentUser?.id;
    if (!userId) return null;

    return this.client
      .channel('partner_requests')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'partnerships',
          filter: `partner_id=eq.${userId}`,
        },
        (payload) => {
          callback(payload.new as PartnershipRow);
        }
      )
      .subscribe();
  }

  // Focus room subscriptions
  subscribeToRoomUpdates(roomId: string, callback: (room: any) => void) {
    return this.client
      .channel(`room:${roomId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'focus_rooms',
          filter: `id=eq.${roomId}`,
        },
        (payload) => {
          callback(payload.new);
        }
      )
      .subscribe();
  }

  subscribeToRoomParticipants(roomId: string, callback: (participant: any) => void) {
    return this.client
      .channel(`room_participants:${roomId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'room_participants',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          callback(payload.new);
        }
      )
      .subscribe();
  }

  subscribeToPublicRooms(callback: (room: any) => void) {
    return this.client
      .channel('public_rooms')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'focus_rooms',
        },
        (payload) => {
          callback(payload.new);
        }
      )
      .subscribe();
  }

  unsubscribe(channel: ReturnType<typeof this.client.channel>) {
    if (channel) {
      this.client.removeChannel(channel);
    }
  }

  // --------------------------------------------------------------------------
  // STORAGE METHODS
  // --------------------------------------------------------------------------

  async uploadAvatar(uri: string): Promise<string> {
    const userId = this.currentUser?.id;
    if (!userId) throw new Error('Not authenticated');

    const fileName = `${userId}/avatar-${Date.now()}.jpg`;

    const response = await fetch(uri);
    const blob = await response.blob();

    const { error } = await this.client.storage.from('avatars').upload(fileName, blob, {
      contentType: 'image/jpeg',
      upsert: true,
    });

    if (error) throw error;

    const { data } = this.client.storage.from('avatars').getPublicUrl(fileName);
    return data.publicUrl;
  }

  async uploadSessionMedia(uri: string): Promise<string> {
    const userId = this.currentUser?.id;
    if (!userId) throw new Error('Not authenticated');

    const fileName = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;

    const response = await fetch(uri);
    const blob = await response.blob();

    const { error } = await this.client.storage.from('session-media').upload(fileName, blob, {
      contentType: 'image/jpeg',
    });

    if (error) throw error;

    const { data } = this.client.storage.from('session-media').getPublicUrl(fileName);
    return data.publicUrl;
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const supabase = new SupabaseService();

// ============================================================================
// REACT HOOKS
// ============================================================================

import { useState, useEffect, useCallback } from 'react';

export function useAuth() {
  const [user, setUser] = useState<User | null>(supabase.getUser());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
    const unsubscribe = supabase.addAuthListener(setUser);
    return unsubscribe;
  }, []);

  return {
    user,
    loading,
    isAuthenticated: !!user,
    signIn: supabase.signIn.bind(supabase),
    signUp: supabase.signUp.bind(supabase),
    signOut: supabase.signOut.bind(supabase),
    signInWithApple: supabase.signInWithApple.bind(supabase),
    signInWithGoogle: supabase.signInWithGoogle.bind(supabase),
  };
}

export function useProfile() {
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await supabase.getProfile();
        setProfile(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const update = useCallback(async (updates: ProfileUpdate) => {
    try {
      const data = await supabase.updateProfile(updates);
      setProfile(data);
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  return { profile, loading, error, update };
}

export function useLeaderboard(period: 'daily' | 'weekly' | 'monthly' | 'all_time' = 'weekly') {
  const [leaderboard, setLeaderboard] = useState<(LeaderboardRow & { profile: ProfileRow })[]>([]);
  const [myRank, setMyRank] = useState<LeaderboardRow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [board, rank] = await Promise.all([
          supabase.getLeaderboard(period),
          supabase.getMyRank(period),
        ]);
        setLeaderboard(board);
        setMyRank(rank);
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [period]);

  return { leaderboard, myRank, loading };
}

export default supabase;
