/**
 * Focus Battles Service - Real-time 1v1 focus competitions
 *
 * Features:
 * - Real-time matchmaking
 * - Live battle tracking
 * - ELO ranking system
 * - Battle history & stats
 * - Rewards & achievements
 * - Spectator mode
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type BattleStatus = 'waiting' | 'matched' | 'countdown' | 'active' | 'completed' | 'cancelled';
export type BattleType = 'quick' | 'ranked' | 'friendly' | 'tournament';
export type BattleResult = 'win' | 'loss' | 'draw' | 'forfeit';

export interface BattlePlayer {
  id: string;
  name: string;
  avatar: string;
  level: number;
  eloRating: number;
  currentProgress: number; // 0-100
  focusMinutes: number;
  interruptions: number;
  isConnected: boolean;
  streak?: number;
}

export interface FocusBattle {
  id: string;
  type: BattleType;
  status: BattleStatus;

  // Players
  player1: BattlePlayer;
  player2: BattlePlayer | null;

  // Battle config
  duration: number; // minutes
  targetMinutes?: number; // for timed battles

  // Timing
  createdAt: Date;
  startedAt?: Date;
  endedAt?: Date;
  countdownSeconds?: number;

  // Results
  winnerId?: string;
  player1Result?: BattleResult;
  player2Result?: BattleResult;

  // Rewards
  eloChange?: number;
  xpReward?: number;
  coinsReward?: number;

  // Spectators
  spectatorCount: number;
  isPublic: boolean;
}

export interface BattleStats {
  totalBattles: number;
  wins: number;
  losses: number;
  draws: number;
  winStreak: number;
  longestWinStreak: number;
  eloRating: number;
  rank: BattleRank;
  totalFocusMinutes: number;
  averageScore: number;
}

export type BattleRank =
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'platinum'
  | 'diamond'
  | 'master'
  | 'grandmaster';

export interface BattleRankInfo {
  rank: BattleRank;
  name: string;
  minElo: number;
  maxElo: number;
  icon: string;
  color: string;
  rewards: {
    xpMultiplier: number;
    coinsMultiplier: number;
  };
}

// Rank configuration
export const BATTLE_RANKS: BattleRankInfo[] = [
  { rank: 'bronze', name: 'Bronze', minElo: 0, maxElo: 999, icon: '🥉', color: '#CD7F32', rewards: { xpMultiplier: 1.0, coinsMultiplier: 1.0 } },
  { rank: 'silver', name: 'Silver', minElo: 1000, maxElo: 1199, icon: '🥈', color: '#C0C0C0', rewards: { xpMultiplier: 1.1, coinsMultiplier: 1.1 } },
  { rank: 'gold', name: 'Gold', minElo: 1200, maxElo: 1399, icon: '🥇', color: '#FFD700', rewards: { xpMultiplier: 1.25, coinsMultiplier: 1.25 } },
  { rank: 'platinum', name: 'Platinum', minElo: 1400, maxElo: 1599, icon: '💎', color: '#E5E4E2', rewards: { xpMultiplier: 1.5, coinsMultiplier: 1.5 } },
  { rank: 'diamond', name: 'Diamond', minElo: 1600, maxElo: 1899, icon: '💠', color: '#B9F2FF', rewards: { xpMultiplier: 1.75, coinsMultiplier: 1.75 } },
  { rank: 'master', name: 'Master', minElo: 1900, maxElo: 2199, icon: '👑', color: '#9966CC', rewards: { xpMultiplier: 2.0, coinsMultiplier: 2.0 } },
  { rank: 'grandmaster', name: 'Grandmaster', minElo: 2200, maxElo: 9999, icon: '🏆', color: '#FF4500', rewards: { xpMultiplier: 2.5, coinsMultiplier: 2.5 } },
];

// Battle rewards
const BASE_REWARDS = {
  win: { xp: 100, coins: 50 },
  loss: { xp: 25, coins: 10 },
  draw: { xp: 50, coins: 25 },
  forfeit: { xp: 0, coins: 0 },
};

// ELO K-factor
const ELO_K_FACTOR = 32;

export class FocusBattlesService {
  private static BATTLES_KEY = 'focusBattles';
  private static STATS_KEY = 'battleStats';
  private static ACTIVE_BATTLE_KEY = 'activeBattle';

  private static currentBattle: FocusBattle | null = null;
  private static updateInterval: ReturnType<typeof setInterval> | null = null;

  /**
   * Create a new battle (matchmaking)
   */
  static async createBattle(
    type: BattleType,
    duration: number,
    isPublic: boolean = true
  ): Promise<FocusBattle> {
    const stats = await this.getStats();
    const player = await this.getCurrentPlayer();

    const battle: FocusBattle = {
      id: `battle_${Date.now()}`,
      type,
      status: 'waiting',
      player1: player,
      player2: null,
      duration,
      createdAt: new Date(),
      spectatorCount: 0,
      isPublic,
    };

    this.currentBattle = battle;
    await this.saveBattle(battle);

    // Start matchmaking
    if (type !== 'friendly') {
      this.startMatchmaking(battle);
    }

    return battle;
  }

  /**
   * Join an existing battle
   */
  static async joinBattle(battleId: string): Promise<FocusBattle | null> {
    const battle = await this.getBattle(battleId);
    if (!battle || battle.status !== 'waiting') return null;

    const player = await this.getCurrentPlayer();

    battle.player2 = player;
    battle.status = 'matched';

    await this.saveBattle(battle);
    this.currentBattle = battle;

    // Start countdown
    setTimeout(() => this.startCountdown(battle.id), 1000);

    return battle;
  }

  /**
   * Start battle countdown
   */
  private static async startCountdown(battleId: string): Promise<void> {
    const battle = await this.getBattle(battleId);
    if (!battle) return;

    battle.status = 'countdown';
    battle.countdownSeconds = 5;
    await this.saveBattle(battle);

    // Countdown timer
    const countdownInterval = setInterval(async () => {
      const b = await this.getBattle(battleId);
      if (!b || b.status !== 'countdown') {
        clearInterval(countdownInterval);
        return;
      }

      b.countdownSeconds = (b.countdownSeconds || 0) - 1;

      if (b.countdownSeconds <= 0) {
        clearInterval(countdownInterval);
        await this.startBattle(battleId);
      } else {
        await this.saveBattle(b);
      }
    }, 1000);
  }

  /**
   * Start the actual battle
   */
  static async startBattle(battleId: string): Promise<FocusBattle | null> {
    const battle = await this.getBattle(battleId);
    if (!battle) return null;

    battle.status = 'active';
    battle.startedAt = new Date();
    battle.player1.currentProgress = 0;
    battle.player1.focusMinutes = 0;
    battle.player1.interruptions = 0;

    if (battle.player2) {
      battle.player2.currentProgress = 0;
      battle.player2.focusMinutes = 0;
      battle.player2.interruptions = 0;
    }

    await this.saveBattle(battle);
    this.currentBattle = battle;

    // Start progress tracking
    this.startProgressTracking(battleId);

    return battle;
  }

  /**
   * Update player progress during battle
   */
  static async updateProgress(
    battleId: string,
    playerId: string,
    focusMinutes: number,
    interruptions: number
  ): Promise<FocusBattle | null> {
    const battle = await this.getBattle(battleId);
    if (!battle || battle.status !== 'active') return null;

    const player = battle.player1.id === playerId ? battle.player1 : battle.player2;
    if (!player) return null;

    player.focusMinutes = focusMinutes;
    player.interruptions = interruptions;
    player.currentProgress = Math.min(100, (focusMinutes / battle.duration) * 100);

    // Check if battle is complete
    const elapsed = battle.startedAt
      ? (Date.now() - new Date(battle.startedAt).getTime()) / 1000 / 60
      : 0;

    if (elapsed >= battle.duration) {
      await this.endBattle(battleId);
    } else {
      await this.saveBattle(battle);
    }

    return battle;
  }

  /**
   * Report interruption (phone pickup, app switch, etc.)
   */
  static async reportInterruption(battleId: string, playerId: string): Promise<void> {
    const battle = await this.getBattle(battleId);
    if (!battle || battle.status !== 'active') return;

    const player = battle.player1.id === playerId ? battle.player1 : battle.player2;
    if (!player) return;

    player.interruptions += 1;
    await this.saveBattle(battle);
  }

  /**
   * End the battle and calculate results
   */
  static async endBattle(battleId: string): Promise<FocusBattle | null> {
    const battle = await this.getBattle(battleId);
    if (!battle) return null;

    battle.status = 'completed';
    battle.endedAt = new Date();

    // Calculate scores
    const score1 = this.calculateScore(battle.player1);
    const score2 = battle.player2 ? this.calculateScore(battle.player2) : 0;

    // Determine winner
    if (score1 > score2) {
      battle.winnerId = battle.player1.id;
      battle.player1Result = 'win';
      battle.player2Result = 'loss';
    } else if (score2 > score1) {
      battle.winnerId = battle.player2?.id;
      battle.player1Result = 'loss';
      battle.player2Result = 'win';
    } else {
      battle.player1Result = 'draw';
      battle.player2Result = 'draw';
    }

    // Calculate ELO change (only for ranked battles)
    if (battle.type === 'ranked' && battle.player2) {
      battle.eloChange = this.calculateEloChange(
        battle.player1.eloRating,
        battle.player2.eloRating,
        battle.player1Result === 'win' ? 1 : battle.player1Result === 'loss' ? 0 : 0.5
      );
    }

    // Calculate rewards
    const rankInfo = this.getRankInfo(battle.player1.eloRating);
    const baseReward = BASE_REWARDS[battle.player1Result || 'loss'];
    battle.xpReward = Math.round(baseReward.xp * rankInfo.rewards.xpMultiplier);
    battle.coinsReward = Math.round(baseReward.coins * rankInfo.rewards.coinsMultiplier);

    await this.saveBattle(battle);

    // Update stats
    await this.updateStats(battle);

    // Stop tracking
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }

    this.currentBattle = null;

    return battle;
  }

  /**
   * Forfeit current battle
   */
  static async forfeitBattle(battleId: string, playerId: string): Promise<FocusBattle | null> {
    const battle = await this.getBattle(battleId);
    if (!battle || battle.status !== 'active') return null;

    battle.status = 'completed';
    battle.endedAt = new Date();

    if (battle.player1.id === playerId) {
      battle.player1Result = 'forfeit';
      battle.player2Result = 'win';
      battle.winnerId = battle.player2?.id;
    } else {
      battle.player2Result = 'forfeit';
      battle.player1Result = 'win';
      battle.winnerId = battle.player1.id;
    }

    // Forfeit penalty
    if (battle.type === 'ranked') {
      battle.eloChange = -25;
    }

    battle.xpReward = 0;
    battle.coinsReward = 0;

    await this.saveBattle(battle);
    await this.updateStats(battle);

    this.currentBattle = null;

    return battle;
  }

  /**
   * Calculate player score
   */
  private static calculateScore(player: BattlePlayer): number {
    // Score formula: Focus minutes * 10 - Interruptions * 5
    const focusScore = player.focusMinutes * 10;
    const interruptionPenalty = player.interruptions * 5;
    return Math.max(0, focusScore - interruptionPenalty);
  }

  /**
   * Calculate ELO change
   */
  private static calculateEloChange(
    playerElo: number,
    opponentElo: number,
    result: number // 1 = win, 0 = loss, 0.5 = draw
  ): number {
    const expectedScore = 1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));
    return Math.round(ELO_K_FACTOR * (result - expectedScore));
  }

  /**
   * Get rank info for ELO rating
   */
  static getRankInfo(elo: number): BattleRankInfo {
    return BATTLE_RANKS.find(r => elo >= r.minElo && elo <= r.maxElo) || BATTLE_RANKS[0];
  }

  /**
   * Start matchmaking
   */
  private static async startMatchmaking(battle: FocusBattle): Promise<void> {
    // In production, this would connect to a real-time server
    // For now, simulate finding an opponent after a delay

    console.log('[FocusBattles] Starting matchmaking...');

    // Simulate matchmaking delay (2-5 seconds)
    setTimeout(async () => {
      if (battle.status !== 'waiting') return;

      // Create simulated opponent
      const opponent: BattlePlayer = {
        id: `opponent_${Date.now()}`,
        name: this.getRandomOpponentName(),
        avatar: '🤖',
        level: Math.max(1, battle.player1.level + Math.floor(Math.random() * 5) - 2),
        eloRating: battle.player1.eloRating + Math.floor(Math.random() * 200) - 100,
        currentProgress: 0,
        focusMinutes: 0,
        interruptions: 0,
        isConnected: true,
      };

      battle.player2 = opponent;
      battle.status = 'matched';
      await this.saveBattle(battle);

      // Start countdown
      setTimeout(() => this.startCountdown(battle.id), 1000);
    }, 2000 + Math.random() * 3000);
  }

  /**
   * Start progress tracking interval
   */
  private static startProgressTracking(battleId: string): void {
    // Update every 30 seconds
    this.updateInterval = setInterval(async () => {
      const battle = await this.getBattle(battleId);
      if (!battle || battle.status !== 'active') {
        if (this.updateInterval) {
          clearInterval(this.updateInterval);
          this.updateInterval = null;
        }
        return;
      }

      // Simulate opponent progress (in production, this comes from server)
      if (battle.player2) {
        const progressRate = 0.5 + Math.random() * 0.5; // 50-100% focus rate
        const elapsedMinutes = battle.startedAt
          ? (Date.now() - new Date(battle.startedAt).getTime()) / 1000 / 60
          : 0;

        battle.player2.focusMinutes = Math.min(
          battle.duration,
          elapsedMinutes * progressRate
        );
        battle.player2.currentProgress = (battle.player2.focusMinutes / battle.duration) * 100;

        // Random interruptions for opponent
        if (Math.random() < 0.1) {
          battle.player2.interruptions += 1;
        }

        await this.saveBattle(battle);
      }
    }, 30000);
  }

  /**
   * Get random opponent name
   */
  private static getRandomOpponentName(): string {
    const names = [
      'FocusNinja', 'DeepWorkPro', 'ZenMaster', 'FlowState',
      'ProductivityKing', 'MindfulMonk', 'ConcentrationGuru',
      'TaskSlayer', 'FocusChampion', 'BrainPower'
    ];
    return names[Math.floor(Math.random() * names.length)];
  }

  /**
   * Get current player
   */
  private static async getCurrentPlayer(): Promise<BattlePlayer> {
    const stats = await this.getStats();

    // In production, get from user profile
    return {
      id: 'current_user',
      name: 'You',
      avatar: '😊',
      level: 10,
      eloRating: stats.eloRating,
      currentProgress: 0,
      focusMinutes: 0,
      interruptions: 0,
      isConnected: true,
      streak: stats.winStreak,
    };
  }

  /**
   * Get battle by ID
   */
  static async getBattle(battleId: string): Promise<FocusBattle | null> {
    try {
      const battles = await this.getAllBattles();
      return battles.find(b => b.id === battleId) || null;
    } catch {
      return null;
    }
  }

  /**
   * Get active battle
   */
  static async getActiveBattle(): Promise<FocusBattle | null> {
    return this.currentBattle;
  }

  /**
   * Get all battles
   */
  static async getAllBattles(): Promise<FocusBattle[]> {
    try {
      const data = await AsyncStorage.getItem(this.BATTLES_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get battle history
   */
  static async getBattleHistory(limit: number = 20): Promise<FocusBattle[]> {
    const battles = await this.getAllBattles();
    return battles
      .filter(b => b.status === 'completed')
      .sort((a, b) => new Date(b.endedAt!).getTime() - new Date(a.endedAt!).getTime())
      .slice(0, limit);
  }

  /**
   * Save battle
   */
  private static async saveBattle(battle: FocusBattle): Promise<void> {
    const battles = await this.getAllBattles();
    const index = battles.findIndex(b => b.id === battle.id);

    if (index >= 0) {
      battles[index] = battle;
    } else {
      battles.push(battle);
    }

    // Keep last 100 battles
    const trimmed = battles.slice(-100);
    await AsyncStorage.setItem(this.BATTLES_KEY, JSON.stringify(trimmed));

    this.currentBattle = battle;
  }

  /**
   * Get battle stats
   */
  static async getStats(): Promise<BattleStats> {
    try {
      const data = await AsyncStorage.getItem(this.STATS_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    return {
      totalBattles: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      winStreak: 0,
      longestWinStreak: 0,
      eloRating: 1000, // Starting ELO
      rank: 'bronze',
      totalFocusMinutes: 0,
      averageScore: 0,
    };
  }

  /**
   * Update stats after battle
   */
  private static async updateStats(battle: FocusBattle): Promise<void> {
    const stats = await this.getStats();

    stats.totalBattles += 1;
    stats.totalFocusMinutes += battle.player1.focusMinutes;

    if (battle.player1Result === 'win') {
      stats.wins += 1;
      stats.winStreak += 1;
      stats.longestWinStreak = Math.max(stats.longestWinStreak, stats.winStreak);
    } else if (battle.player1Result === 'loss' || battle.player1Result === 'forfeit') {
      stats.losses += 1;
      stats.winStreak = 0;
    } else {
      stats.draws += 1;
    }

    // Update ELO
    if (battle.eloChange) {
      stats.eloRating = Math.max(0, stats.eloRating + battle.eloChange);
    }

    // Update rank
    const rankInfo = this.getRankInfo(stats.eloRating);
    stats.rank = rankInfo.rank;

    // Update average score
    const score = this.calculateScore(battle.player1);
    stats.averageScore = (stats.averageScore * (stats.totalBattles - 1) + score) / stats.totalBattles;

    await AsyncStorage.setItem(this.STATS_KEY, JSON.stringify(stats));
  }

  /**
   * Get leaderboard
   */
  static async getLeaderboard(limit: number = 50): Promise<{
    rank: number;
    name: string;
    avatar: string;
    eloRating: number;
    battleRank: BattleRank;
    wins: number;
  }[]> {
    // In production, this would come from a server
    // For now, generate simulated leaderboard

    const currentStats = await this.getStats();
    const leaderboard = [];

    // Generate simulated players
    for (let i = 0; i < limit; i++) {
      const elo = 2500 - i * 30 + Math.floor(Math.random() * 20);
      leaderboard.push({
        rank: i + 1,
        name: i === Math.floor(limit / 2) ? 'You' : this.getRandomOpponentName() + i,
        avatar: i === Math.floor(limit / 2) ? '😊' : ['🦊', '🐼', '🦁', '🐯', '🐻'][i % 5],
        eloRating: i === Math.floor(limit / 2) ? currentStats.eloRating : elo,
        battleRank: this.getRankInfo(elo).rank,
        wins: Math.floor(Math.random() * 100) + 20,
      });
    }

    // Sort by ELO
    leaderboard.sort((a, b) => b.eloRating - a.eloRating);

    // Update ranks
    leaderboard.forEach((entry, index) => {
      entry.rank = index + 1;
    });

    return leaderboard;
  }

  /**
   * Get upcoming tournaments
   */
  static getUpcomingTournaments(): {
    id: string;
    name: string;
    startTime: Date;
    participants: number;
    maxParticipants: number;
    prizePool: { xp: number; coins: number };
    entryFee?: number;
  }[] {
    const now = new Date();
    return [
      {
        id: 'daily_1',
        name: 'Daily Focus Cup',
        startTime: new Date(now.getTime() + 2 * 60 * 60 * 1000),
        participants: 45,
        maxParticipants: 64,
        prizePool: { xp: 5000, coins: 1000 },
      },
      {
        id: 'weekly_1',
        name: 'Weekend Warriors',
        startTime: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        participants: 128,
        maxParticipants: 256,
        prizePool: { xp: 25000, coins: 5000 },
        entryFee: 100,
      },
      {
        id: 'monthly_1',
        name: 'Grand Focus Championship',
        startTime: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        participants: 512,
        maxParticipants: 1024,
        prizePool: { xp: 100000, coins: 25000 },
        entryFee: 500,
      },
    ];
  }
}
