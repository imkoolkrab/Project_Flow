/**
 * Focus Battles - Competitive 1v1 Focus Sessions
 *
 * Features:
 * - Real-time 1v1 focus battles
 * - ELO ranking system
 * - Live focus tracking
 * - Battle rewards and XP
 * - Matchmaking system
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Modal,
  Platform,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS, FONT_SIZES, BRAND } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Rank System
interface Rank {
  id: string;
  name: string;
  minELO: number;
  maxELO: number;
  icon: string;
  color: string;
  gradient: [string, string];
}

const RANKS: Rank[] = [
  { id: 'bronze', name: 'Bronze', minELO: 0, maxELO: 999, icon: '🥉', color: '#CD7F32', gradient: ['#8B4513', '#CD7F32'] },
  { id: 'silver', name: 'Silver', minELO: 1000, maxELO: 1499, icon: '🥈', color: '#C0C0C0', gradient: ['#708090', '#C0C0C0'] },
  { id: 'gold', name: 'Gold', minELO: 1500, maxELO: 1999, icon: '🥇', color: '#FFD700', gradient: ['#DAA520', '#FFD700'] },
  { id: 'platinum', name: 'Platinum', minELO: 2000, maxELO: 2499, icon: '💎', color: '#E5E4E2', gradient: ['#A0A0A0', '#E5E4E2'] },
  { id: 'diamond', name: 'Diamond', minELO: 2500, maxELO: 2999, icon: '💠', color: '#00D9FF', gradient: ['#0088AA', '#00D9FF'] },
  { id: 'master', name: 'Master', minELO: 3000, maxELO: 3499, icon: '👑', color: '#A55EEA', gradient: ['#6B2D8B', '#A55EEA'] },
  { id: 'grandmaster', name: 'Grandmaster', minELO: 3500, maxELO: 9999, icon: '🌟', color: '#FF00FF', gradient: ['#8B008B', '#FF00FF'] },
];

// Battle Types
type BattleType = 'quick' | 'standard' | 'marathon';

interface BattleMode {
  id: BattleType;
  name: string;
  duration: number; // minutes
  description: string;
  icon: string;
  xpMultiplier: number;
}

const BATTLE_MODES: BattleMode[] = [
  { id: 'quick', name: 'Quick Battle', duration: 15, description: 'Fast-paced focus sprint', icon: '⚡', xpMultiplier: 1 },
  { id: 'standard', name: 'Standard', duration: 25, description: 'Classic Pomodoro battle', icon: '⏱️', xpMultiplier: 1.5 },
  { id: 'marathon', name: 'Marathon', duration: 45, description: 'Deep work showdown', icon: '🏃', xpMultiplier: 2 },
];

// Battle State
interface BattleState {
  id: string;
  type: BattleType;
  status: 'waiting' | 'countdown' | 'active' | 'finished';
  startTime?: number;
  endTime?: number;
  player1: BattlePlayer;
  player2: BattlePlayer;
  winner?: 'player1' | 'player2' | 'draw';
}

interface BattlePlayer {
  id: string;
  name: string;
  avatar: string;
  elo: number;
  rank: Rank;
  focusScore: number;
  isReady: boolean;
  distractions: number;
}

// ============================================
// RANK BADGE COMPONENT
// ============================================

interface RankBadgeProps {
  rank: Rank;
  size?: 'small' | 'medium' | 'large';
  showName?: boolean;
}

function RankBadge({ rank, size = 'medium', showName = true }: RankBadgeProps) {
  const sizes = {
    small: { badge: 30, icon: 16, text: FONT_SIZES.caption2 },
    medium: { badge: 44, icon: 24, text: FONT_SIZES.caption1 },
    large: { badge: 60, icon: 32, text: FONT_SIZES.subheadline },
  };

  const s = sizes[size];

  return (
    <View style={styles.rankBadgeContainer}>
      <LinearGradient
        colors={rank.gradient}
        style={[styles.rankBadge, { width: s.badge, height: s.badge, borderRadius: s.badge / 2 }]}
      >
        <Text style={{ fontSize: s.icon }}>{rank.icon}</Text>
      </LinearGradient>
      {showName && (
        <Text style={[styles.rankName, { fontSize: s.text, color: rank.color }]}>
          {rank.name}
        </Text>
      )}
    </View>
  );
}

// ============================================
// ELO DISPLAY COMPONENT
// ============================================

interface ELODisplayProps {
  elo: number;
  change?: number;
}

function ELODisplay({ elo, change }: ELODisplayProps) {
  const rank = RANKS.find(r => elo >= r.minELO && elo <= r.maxELO) || RANKS[0];
  const progressToNext = RANKS.find(r => r.minELO > elo);
  const progress = progressToNext
    ? (elo - rank.minELO) / (rank.maxELO - rank.minELO + 1)
    : 1;

  return (
    <View style={styles.eloDisplay}>
      <RankBadge rank={rank} size="large" />
      <View style={styles.eloInfo}>
        <View style={styles.eloRow}>
          <Text style={styles.eloValue}>{elo}</Text>
          {change !== undefined && change !== 0 && (
            <Text style={[styles.eloChange, { color: change > 0 ? '#34C759' : '#FF3B30' }]}>
              {change > 0 ? '+' : ''}{change}
            </Text>
          )}
        </View>
        <Text style={styles.eloLabel}>Rating Points</Text>

        {progressToNext && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <LinearGradient
                colors={rank.gradient}
                style={[styles.progressFill, { width: `${progress * 100}%` }]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              />
            </View>
            <Text style={styles.progressText}>
              {progressToNext.minELO - elo} to {progressToNext.name}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

// ============================================
// PLAYER CARD COMPONENT
// ============================================

interface PlayerCardProps {
  player: BattlePlayer;
  isCurrentUser?: boolean;
  showScore?: boolean;
}

function PlayerCard({ player, isCurrentUser, showScore }: PlayerCardProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (showScore) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [showScore]);

  return (
    <Animated.View
      style={[
        styles.playerCard,
        isCurrentUser && styles.playerCardCurrent,
        { transform: [{ scale: pulseAnim }] },
      ]}
    >
      <View style={styles.playerAvatar}>
        <Text style={styles.playerAvatarText}>{player.avatar}</Text>
        <View style={[styles.playerRankBadge, { backgroundColor: player.rank.color }]}>
          <Text style={styles.playerRankIcon}>{player.rank.icon}</Text>
        </View>
      </View>

      <Text style={styles.playerName} numberOfLines={1}>
        {player.name}
        {isCurrentUser && ' (You)'}
      </Text>

      <Text style={styles.playerELO}>{player.elo} ELO</Text>

      {showScore && (
        <View style={styles.playerScore}>
          <LinearGradient
            colors={player.focusScore >= 80 ? ['#34C759', '#30D158'] : ['#E8863A', '#FFCC00']}
            style={styles.scoreGradient}
          >
            <Text style={styles.scoreValue}>{player.focusScore}%</Text>
            <Text style={styles.scoreLabel}>Focus</Text>
          </LinearGradient>
        </View>
      )}

      {player.isReady && (
        <View style={styles.readyBadge}>
          <Ionicons name="checkmark-circle" size={16} color="#34C759" />
          <Text style={styles.readyText}>Ready</Text>
        </View>
      )}
    </Animated.View>
  );
}

// ============================================
// VS ANIMATION COMPONENT
// ============================================

function VSAnimation() {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 10000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ),
    ]).start();
  }, []);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.vsContainer}>
      <Animated.View
        style={[
          styles.vsRing,
          { transform: [{ rotate: spin }] },
        ]}
      />
      <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
        <LinearGradient
          colors={['#FF4757', '#FF6B6B', '#FFD700']}
          style={styles.vsBadge}
        >
          <Text style={styles.vsText}>VS</Text>
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

// ============================================
// BATTLE MODE SELECTOR
// ============================================

interface BattleModeSelectorProps {
  selected: BattleType;
  onSelect: (type: BattleType) => void;
}

function BattleModeSelector({ selected, onSelect }: BattleModeSelectorProps) {
  return (
    <View style={styles.modeSelector}>
      {BATTLE_MODES.map((mode) => (
        <TouchableOpacity
          key={mode.id}
          style={[
            styles.modeCard,
            selected === mode.id && styles.modeCardSelected,
          ]}
          onPress={() => onSelect(mode.id)}
        >
          <LinearGradient
            colors={selected === mode.id ? [BRAND.blue, BRAND.pink] : ['#2a2a3a', '#1a1a2a']}
            style={styles.modeGradient}
          >
            <Text style={styles.modeIcon}>{mode.icon}</Text>
            <Text style={styles.modeName}>{mode.name}</Text>
            <Text style={styles.modeDuration}>{mode.duration} min</Text>
            <Text style={styles.modeDescription}>{mode.description}</Text>
            <View style={styles.modeXP}>
              <Text style={styles.modeXPText}>{mode.xpMultiplier}x XP</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ============================================
// MATCHMAKING SCREEN
// ============================================

interface MatchmakingScreenProps {
  visible: boolean;
  onCancel: () => void;
  onMatch: (battle: BattleState) => void;
  currentPlayer: BattlePlayer;
  selectedMode: BattleType;
}

export function MatchmakingScreen({
  visible,
  onCancel,
  onMatch,
  currentPlayer,
  selectedMode,
}: MatchmakingScreenProps) {
  const [searchTime, setSearchTime] = useState(0);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      setSearchTime(0);
      return;
    }

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Rotation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Search timer
    const timer = setInterval(() => {
      setSearchTime((prev) => prev + 1);
    }, 1000);

    // Simulate finding a match after 3-8 seconds
    const matchTimeout = setTimeout(() => {
      const mockOpponent: BattlePlayer = {
        id: 'opponent_1',
        name: 'FocusMaster99',
        avatar: '🧠',
        elo: currentPlayer.elo + Math.floor(Math.random() * 200) - 100,
        rank: RANKS.find(r => r.id === 'gold') || RANKS[2],
        focusScore: 0,
        isReady: true,
        distractions: 0,
      };

      const battle: BattleState = {
        id: `battle_${Date.now()}`,
        type: selectedMode,
        status: 'countdown',
        player1: currentPlayer,
        player2: mockOpponent,
      };

      onMatch(battle);
    }, 3000 + Math.random() * 5000);

    return () => {
      clearInterval(timer);
      clearTimeout(matchTimeout);
      pulseAnim.stopAnimation();
      rotateAnim.stopAnimation();
    };
  }, [visible]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.matchmakingOverlay}>
        <LinearGradient
          colors={['#1a1a2e', '#16213e', '#0f3460']}
          style={styles.matchmakingGradient}
        >
          {/* Search Animation */}
          <View style={styles.searchAnimation}>
            <Animated.View
              style={[
                styles.searchRing,
                styles.searchRing1,
                { transform: [{ scale: pulseAnim }, { rotate: spin }] },
              ]}
            />
            <Animated.View
              style={[
                styles.searchRing,
                styles.searchRing2,
                { transform: [{ scale: pulseAnim }] },
              ]}
            />
            <View style={styles.searchCenter}>
              <Text style={styles.searchEmoji}>🎯</Text>
            </View>
          </View>

          <Text style={styles.matchmakingTitle}>Finding Opponent...</Text>
          <Text style={styles.matchmakingTime}>{formatTime(searchTime)}</Text>

          {/* Player Info */}
          <View style={styles.matchmakingPlayer}>
            <RankBadge rank={currentPlayer.rank} size="medium" />
            <Text style={styles.matchmakingPlayerName}>{currentPlayer.name}</Text>
            <Text style={styles.matchmakingELO}>{currentPlayer.elo} ELO</Text>
          </View>

          {/* Search Range */}
          <Text style={styles.searchRange}>
            Searching: {Math.max(0, currentPlayer.elo - 200)} - {currentPlayer.elo + 200} ELO
          </Text>

          {/* Cancel Button */}
          <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel Search</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    </Modal>
  );
}

// ============================================
// LIVE BATTLE SCREEN
// ============================================

interface LiveBattleScreenProps {
  battle: BattleState;
  onLeave: () => void;
  onComplete: (result: 'win' | 'lose' | 'draw') => void;
}

export function LiveBattleScreen({ battle, onLeave, onComplete }: LiveBattleScreenProps) {
  const [timeLeft, setTimeLeft] = useState(BATTLE_MODES.find(m => m.id === battle.type)?.duration || 25);
  const [player1Score, setPlayer1Score] = useState(95);
  const [player2Score, setPlayer2Score] = useState(87);
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Countdown timer
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Determine winner
          const result = player1Score > player2Score ? 'win' : player1Score < player2Score ? 'lose' : 'draw';
          setTimeout(() => onComplete(result), 1000);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Animate progress
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: timeLeft * 1000 * 60,
      useNativeDriver: false,
    }).start();

    // Simulate score fluctuations
    const scoreInterval = setInterval(() => {
      setPlayer1Score((prev) => Math.max(60, Math.min(100, prev + (Math.random() - 0.4) * 5)));
      setPlayer2Score((prev) => Math.max(60, Math.min(100, prev + (Math.random() - 0.5) * 5)));
    }, 3000);

    return () => {
      clearInterval(timer);
      clearInterval(scoreInterval);
    };
  }, []);

  const formatTime = (minutes: number) => {
    const mins = Math.floor(minutes);
    const secs = Math.round((minutes - mins) * 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getLeader = () => {
    if (player1Score > player2Score) return 'player1';
    if (player2Score > player1Score) return 'player2';
    return 'tie';
  };

  return (
    <View style={styles.battleScreen}>
      <LinearGradient
        colors={['#0a0a14', '#1a1a2e', '#0f3460']}
        style={styles.battleGradient}
      >
        {/* Header */}
        <View style={styles.battleHeader}>
          <TouchableOpacity onPress={onLeave} style={styles.leaveButton}>
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.timerContainer}>
            <Text style={styles.timerLabel}>Time Left</Text>
            <Text style={styles.timerValue}>{formatTime(timeLeft)}</Text>
          </View>
          <View style={styles.battleModeBadge}>
            <Text style={styles.battleModeText}>
              {BATTLE_MODES.find(m => m.id === battle.type)?.icon}
            </Text>
          </View>
        </View>

        {/* Players */}
        <View style={styles.battlePlayers}>
          <View style={[styles.battlePlayer, getLeader() === 'player1' && styles.battlePlayerLeading]}>
            <Text style={styles.battleAvatar}>{battle.player1.avatar}</Text>
            <Text style={styles.battlePlayerName}>{battle.player1.name}</Text>
            <View style={styles.battleScoreContainer}>
              <LinearGradient
                colors={player1Score >= player2Score ? ['#34C759', '#30D158'] : ['#8E8E93', '#636366']}
                style={styles.battleScoreGradient}
              >
                <Text style={styles.battleScore}>{Math.round(player1Score)}%</Text>
              </LinearGradient>
            </View>
          </View>

          <VSAnimation />

          <View style={[styles.battlePlayer, getLeader() === 'player2' && styles.battlePlayerLeading]}>
            <Text style={styles.battleAvatar}>{battle.player2.avatar}</Text>
            <Text style={styles.battlePlayerName}>{battle.player2.name}</Text>
            <View style={styles.battleScoreContainer}>
              <LinearGradient
                colors={player2Score > player1Score ? ['#34C759', '#30D158'] : ['#8E8E93', '#636366']}
                style={styles.battleScoreGradient}
              >
                <Text style={styles.battleScore}>{Math.round(player2Score)}%</Text>
              </LinearGradient>
            </View>
          </View>
        </View>

        {/* Live Status */}
        <View style={styles.liveStatus}>
          <View style={styles.liveIndicator} />
          <Text style={styles.liveText}>LIVE BATTLE</Text>
        </View>

        {/* Focus Tip */}
        <View style={styles.focusTip}>
          <Ionicons name="bulb" size={20} color={BRAND.blue} />
          <Text style={styles.focusTipText}>
            Stay focused! Your score updates based on your device activity.
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
}

// ============================================
// BATTLE RESULT MODAL
// ============================================

interface BattleResultProps {
  visible: boolean;
  result: 'win' | 'lose' | 'draw';
  eloChange: number;
  xpGained: number;
  battle: BattleState;
  onClose: () => void;
  onRematch: () => void;
}

export function BattleResult({
  visible,
  result,
  eloChange,
  xpGained,
  battle,
  onClose,
  onRematch,
}: BattleResultProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const resultConfig = {
    win: {
      title: 'VICTORY!',
      emoji: '🏆',
      color: '#FFD700',
      gradient: ['#FFD700', '#FFA500'] as [string, string],
      message: 'You dominated this battle!',
    },
    lose: {
      title: 'DEFEAT',
      emoji: '😤',
      color: '#FF4757',
      gradient: ['#FF4757', '#FF6B6B'] as [string, string],
      message: 'Keep practicing, you\'ll get them next time!',
    },
    draw: {
      title: 'DRAW',
      emoji: '🤝',
      color: '#A55EEA',
      gradient: ['#A55EEA', '#D1A3FF'] as [string, string],
      message: 'A worthy opponent!',
    },
  };

  const config = resultConfig[result];

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.resultOverlay}>
        <BlurView intensity={90} style={styles.resultBlur}>
          <Animated.View
            style={[
              styles.resultContent,
              { transform: [{ scale: scaleAnim }] },
            ]}
          >
            {/* Result Badge */}
            <LinearGradient
              colors={config.gradient}
              style={styles.resultBadge}
            >
              <Text style={styles.resultEmoji}>{config.emoji}</Text>
            </LinearGradient>

            <Text style={[styles.resultTitle, { color: config.color }]}>
              {config.title}
            </Text>
            <Text style={styles.resultMessage}>{config.message}</Text>

            {/* Stats */}
            <View style={styles.resultStats}>
              <View style={styles.resultStat}>
                <Text style={[styles.resultStatValue, { color: eloChange >= 0 ? '#34C759' : '#FF3B30' }]}>
                  {eloChange >= 0 ? '+' : ''}{eloChange}
                </Text>
                <Text style={styles.resultStatLabel}>ELO</Text>
              </View>
              <View style={styles.resultStatDivider} />
              <View style={styles.resultStat}>
                <Text style={[styles.resultStatValue, { color: BRAND.blue }]}>
                  +{xpGained}
                </Text>
                <Text style={styles.resultStatLabel}>XP</Text>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.resultActions}>
              <TouchableOpacity
                style={styles.rematchButton}
                onPress={onRematch}
              >
                <LinearGradient
                  colors={[BRAND.blue, BRAND.pink]}
                  style={styles.rematchGradient}
                >
                  <Ionicons name="repeat" size={20} color="#fff" />
                  <Text style={styles.rematchText}>Rematch</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.closeResultButton}
                onPress={onClose}
              >
                <Text style={styles.closeResultText}>Done</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </BlurView>
      </View>
    </Modal>
  );
}

// ============================================
// MAIN FOCUS BATTLES SCREEN
// ============================================

interface FocusBattlesScreenProps {
  currentPlayer: BattlePlayer;
  onClose?: () => void;
}

export function FocusBattlesScreen({ currentPlayer, onClose }: FocusBattlesScreenProps) {
  const [selectedMode, setSelectedMode] = useState<BattleType>('standard');
  const [isSearching, setIsSearching] = useState(false);
  const [activeBattle, setActiveBattle] = useState<BattleState | null>(null);
  const [battleResult, setBattleResult] = useState<{
    visible: boolean;
    result: 'win' | 'lose' | 'draw';
    eloChange: number;
    xpGained: number;
  } | null>(null);

  const handleStartSearch = () => {
    setIsSearching(true);
  };

  const handleCancelSearch = () => {
    setIsSearching(false);
  };

  const handleMatchFound = (battle: BattleState) => {
    setIsSearching(false);
    setActiveBattle(battle);
  };

  const handleBattleComplete = (result: 'win' | 'lose' | 'draw') => {
    const eloChange = result === 'win' ? 25 : result === 'lose' ? -15 : 5;
    const xpGained = result === 'win' ? 150 : result === 'lose' ? 50 : 75;

    setBattleResult({
      visible: true,
      result,
      eloChange,
      xpGained,
    });
  };

  const handleResultClose = () => {
    setBattleResult(null);
    setActiveBattle(null);
  };

  const handleRematch = () => {
    setBattleResult(null);
    setIsSearching(true);
  };

  if (activeBattle && !battleResult?.visible) {
    return (
      <LiveBattleScreen
        battle={activeBattle}
        onLeave={() => setActiveBattle(null)}
        onComplete={handleBattleComplete}
      />
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0a0a14', '#1a1a2e', '#0f3460']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.backButton}>
            <Ionicons name="chevron-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Focus Battles</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Player Stats */}
          <ELODisplay elo={currentPlayer.elo} />

          {/* Battle Mode Selection */}
          <Text style={styles.sectionTitle}>Choose Battle Mode</Text>
          <BattleModeSelector selected={selectedMode} onSelect={setSelectedMode} />

          {/* Start Battle Button */}
          <TouchableOpacity style={styles.startButton} onPress={handleStartSearch}>
            <LinearGradient
              colors={[BRAND.blue, BRAND.pink]}
              style={styles.startGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="flash" size={24} color="#fff" />
              <Text style={styles.startText}>Find Opponent</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Recent Battles */}
          <Text style={styles.sectionTitle}>Recent Battles</Text>
          <View style={styles.recentBattles}>
            {[
              { opponent: '🧠 MindMaster', result: 'win', elo: '+22' },
              { opponent: '🎯 LaserFocus', result: 'lose', elo: '-15' },
              { opponent: '⚡ QuickThink', result: 'win', elo: '+18' },
            ].map((battle, index) => (
              <View key={index} style={styles.recentBattle}>
                <Text style={styles.recentOpponent}>{battle.opponent}</Text>
                <View style={[
                  styles.recentResult,
                  { backgroundColor: battle.result === 'win' ? '#34C759' : '#FF3B30' },
                ]}>
                  <Text style={styles.recentResultText}>
                    {battle.result.toUpperCase()}
                  </Text>
                </View>
                <Text style={[
                  styles.recentELO,
                  { color: battle.result === 'win' ? '#34C759' : '#FF3B30' },
                ]}>
                  {battle.elo}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </LinearGradient>

      {/* Matchmaking Modal */}
      <MatchmakingScreen
        visible={isSearching}
        onCancel={handleCancelSearch}
        onMatch={handleMatchFound}
        currentPlayer={currentPlayer}
        selectedMode={selectedMode}
      />

      {/* Battle Result Modal */}
      {battleResult && activeBattle && (
        <BattleResult
          visible={battleResult.visible}
          result={battleResult.result}
          eloChange={battleResult.eloChange}
          xpGained={battleResult.xpGained}
          battle={activeBattle}
          onClose={handleResultClose}
          onRematch={handleRematch}
        />
      )}
    </View>
  );
}

// ============================================
// COMPACT BATTLE WIDGET
// ============================================

interface BattleWidgetProps {
  elo: number;
  onPress?: () => void;
}

export function BattleWidget({ elo, onPress }: BattleWidgetProps) {
  const rank = RANKS.find(r => elo >= r.minELO && elo <= r.maxELO) || RANKS[0];

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <LinearGradient
        colors={['#1a1a2e', '#16213e', rank.color]}
        style={styles.battleWidget}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.battleWidgetContent}>
          <View style={styles.battleWidgetLeft}>
            <Text style={styles.battleWidgetIcon}>⚔️</Text>
          </View>
          <View style={styles.battleWidgetCenter}>
            <Text style={styles.battleWidgetTitle}>Focus Battles</Text>
            <View style={styles.battleWidgetRank}>
              <Text style={styles.battleWidgetRankIcon}>{rank.icon}</Text>
              <Text style={[styles.battleWidgetRankName, { color: rank.color }]}>
                {rank.name}
              </Text>
              <Text style={styles.battleWidgetELO}>{elo} ELO</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.6)" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ============================================
// EXPORTS
// ============================================

export { RANKS, BATTLE_MODES };
export type { Rank, BattleMode, BattleState, BattlePlayer, BattleType };

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: Platform.select({ ios: 60, default: 40 }),
    paddingBottom: SPACING.md,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '700',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },

  // Rank Badge
  rankBadgeContainer: {
    alignItems: 'center',
  },
  rankBadge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankName: {
    fontWeight: '600',
    marginTop: SPACING.xs,
  },

  // ELO Display
  eloDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
  },
  eloInfo: {
    flex: 1,
    marginLeft: SPACING.lg,
  },
  eloRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  eloValue: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '800',
    color: '#fff',
  },
  eloChange: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    marginLeft: SPACING.sm,
  },
  eloLabel: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.5)',
    marginTop: SPACING.xxs,
  },
  progressContainer: {
    marginTop: SPACING.md,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  progressText: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.5)',
    marginTop: SPACING.xs,
  },

  // Mode Selector
  modeSelector: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  modeCard: {
    flex: 1,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
  },
  modeCardSelected: {
    borderWidth: 2,
    borderColor: '#fff',
  },
  modeGradient: {
    padding: SPACING.md,
    alignItems: 'center',
  },
  modeIcon: {
    fontSize: 28,
    marginBottom: SPACING.sm,
  },
  modeName: {
    fontSize: FONT_SIZES.footnote,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },
  modeDuration: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.7)',
    marginTop: SPACING.xxs,
  },
  modeDescription: {
    fontSize: FONT_SIZES.caption2,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  modeXP: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: SPACING.xxs,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.full,
    marginTop: SPACING.sm,
  },
  modeXPText: {
    fontSize: FONT_SIZES.caption2,
    color: '#fff',
    fontWeight: '600',
  },

  // Start Button
  startButton: {
    marginTop: SPACING.xl,
  },
  startGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  startText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
    color: '#fff',
    marginLeft: SPACING.sm,
  },

  // Recent Battles
  recentBattles: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
  },
  recentBattle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  recentOpponent: {
    flex: 1,
    fontSize: FONT_SIZES.body,
    color: '#fff',
  },
  recentResult: {
    paddingVertical: SPACING.xxs,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.sm,
    marginRight: SPACING.md,
  },
  recentResultText: {
    fontSize: FONT_SIZES.caption2,
    fontWeight: '700',
    color: '#fff',
  },
  recentELO: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    width: 50,
    textAlign: 'right',
  },

  // Player Card
  playerCard: {
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: RADIUS.xl,
    width: (SCREEN_WIDTH - SPACING.lg * 3) / 2,
  },
  playerCardCurrent: {
    borderWidth: 2,
    borderColor: BRAND.blue,
  },
  playerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  playerAvatarText: {
    fontSize: 32,
  },
  playerRankBadge: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerRankIcon: {
    fontSize: 12,
  },
  playerName: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
  },
  playerELO: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.5)',
    marginTop: SPACING.xxs,
  },
  playerScore: {
    marginTop: SPACING.md,
    width: '100%',
  },
  scoreGradient: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
  },
  scoreValue: {
    fontSize: FONT_SIZES.title3,
    fontWeight: '800',
    color: '#fff',
  },
  scoreLabel: {
    fontSize: FONT_SIZES.caption2,
    color: 'rgba(255,255,255,0.8)',
  },
  readyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  readyText: {
    fontSize: FONT_SIZES.caption1,
    color: '#34C759',
    marginLeft: SPACING.xxs,
  },

  // VS Animation
  vsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
  },
  vsRing: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    borderStyle: 'dashed',
  },
  vsBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vsText: {
    fontSize: FONT_SIZES.headline,
    fontWeight: '900',
    color: '#fff',
  },

  // Matchmaking
  matchmakingOverlay: {
    flex: 1,
  },
  matchmakingGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  searchAnimation: {
    width: 150,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  searchRing: {
    position: 'absolute',
    borderRadius: 100,
    borderWidth: 2,
  },
  searchRing1: {
    width: 150,
    height: 150,
    borderColor: BRAND.blue,
  },
  searchRing2: {
    width: 120,
    height: 120,
    borderColor: BRAND.pink,
  },
  searchCenter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchEmoji: {
    fontSize: 40,
  },
  matchmakingTitle: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '700',
    color: '#fff',
    marginBottom: SPACING.sm,
  },
  matchmakingTime: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '300',
    color: 'rgba(255,255,255,0.7)',
    marginBottom: SPACING.xl,
  },
  matchmakingPlayer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  matchmakingPlayerName: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
    marginTop: SPACING.sm,
  },
  matchmakingELO: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.5)',
    marginTop: SPACING.xxs,
  },
  searchRange: {
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.5)',
    marginBottom: SPACING.xl,
  },
  cancelButton: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.lg,
  },
  cancelText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
  },

  // Battle Screen
  battleScreen: {
    flex: 1,
  },
  battleGradient: {
    flex: 1,
  },
  battleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: Platform.select({ ios: 60, default: 40 }),
    paddingBottom: SPACING.md,
  },
  leaveButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerContainer: {
    alignItems: 'center',
  },
  timerLabel: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.5)',
  },
  timerValue: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '700',
    color: '#fff',
  },
  battleModeBadge: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  battleModeText: {
    fontSize: 24,
  },
  battlePlayers: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.xl,
  },
  battlePlayer: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.md,
  },
  battlePlayerLeading: {
    backgroundColor: 'rgba(52, 199, 89, 0.1)',
    borderRadius: RADIUS.xl,
  },
  battleAvatar: {
    fontSize: 48,
    marginBottom: SPACING.sm,
  },
  battlePlayerName: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
    marginBottom: SPACING.md,
  },
  battleScoreContainer: {
    width: '100%',
  },
  battleScoreGradient: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  battleScore: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '800',
    color: '#fff',
  },
  liveStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xl,
  },
  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF3B30',
    marginRight: SPACING.sm,
  },
  liveText: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '700',
    color: '#FF3B30',
    letterSpacing: 2,
  },
  focusTip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xl,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  focusTipText: {
    flex: 1,
    fontSize: FONT_SIZES.footnote,
    color: 'rgba(255,255,255,0.7)',
    marginLeft: SPACING.sm,
  },

  // Result Modal
  resultOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultBlur: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultContent: {
    width: SCREEN_WIDTH - SPACING.lg * 2,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    padding: SPACING.xl,
    alignItems: 'center',
    ...SHADOWS.xl,
  },
  resultBadge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  resultEmoji: {
    fontSize: 48,
  },
  resultTitle: {
    fontSize: FONT_SIZES.title1,
    fontWeight: '900',
    marginBottom: SPACING.sm,
  },
  resultMessage: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xl,
    textAlign: 'center',
  },
  resultStats: {
    flexDirection: 'row',
    backgroundColor: COLORS.subtle,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  resultStat: {
    flex: 1,
    alignItems: 'center',
  },
  resultStatValue: {
    fontSize: FONT_SIZES.title2,
    fontWeight: '800',
  },
  resultStatLabel: {
    fontSize: FONT_SIZES.footnote,
    color: COLORS.textTertiary,
    marginTop: SPACING.xxs,
  },
  resultStatDivider: {
    width: 1,
    backgroundColor: COLORS.divider,
    marginHorizontal: SPACING.lg,
  },
  resultActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  rematchButton: {
    flex: 1,
  },
  rematchGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  rematchText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: '#fff',
    marginLeft: SPACING.sm,
  },
  closeResultButton: {
    flex: 1,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  closeResultText: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },

  // Battle Widget
  battleWidget: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.lg,
  },
  battleWidgetContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  battleWidgetLeft: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  battleWidgetIcon: {
    fontSize: 28,
  },
  battleWidgetCenter: {
    flex: 1,
  },
  battleWidgetTitle: {
    fontSize: FONT_SIZES.subheadline,
    fontWeight: '600',
    color: '#fff',
  },
  battleWidgetRank: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xxs,
  },
  battleWidgetRankIcon: {
    fontSize: 14,
    marginRight: SPACING.xxs,
  },
  battleWidgetRankName: {
    fontSize: FONT_SIZES.caption1,
    fontWeight: '600',
  },
  battleWidgetELO: {
    fontSize: FONT_SIZES.caption1,
    color: 'rgba(255,255,255,0.5)',
    marginLeft: SPACING.sm,
  },
});
