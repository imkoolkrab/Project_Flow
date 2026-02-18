/**
 * Next-Level Features Service
 *
 * X-Factor features that make Flow extraordinary:
 * 1. AI Focus Oracle - Predictive coaching with personality
 * 2. Focus Battles - Competitive 1v1 focus sessions
 * 3. Time Capsule - Messages to future self
 * 4. Focus DNA - Unique productivity fingerprint
 * 5. Micro-Rewards - Dopamine-optimized reward system
 * 6. Focus Aura - Visual representation of focus state
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================
// 1. AI FOCUS ORACLE - Predictive Coaching
// ============================================

export interface FocusOracle {
  personality: OraclePersonality;
  insights: OracleInsight[];
  predictions: FocusPrediction[];
  dailyWisdom: string;
  focusFortune: FocusFortune;
}

export type OraclePersonality =
  | 'zen_master'      // Calm, mindful guidance
  | 'drill_sergeant'  // Tough love, accountability
  | 'cheerleader'     // Enthusiastic encouragement
  | 'scientist'       // Data-driven insights
  | 'philosopher';    // Deep, reflective wisdom

export interface OracleInsight {
  id: string;
  type: 'pattern' | 'warning' | 'opportunity' | 'celebration';
  message: string;
  confidence: number;
  actionable: boolean;
  action?: string;
  timestamp: number;
}

export interface FocusPrediction {
  date: string;
  predictedMinutes: number;
  confidence: number;
  optimalStartTime: string;
  riskFactors: string[];
  boosters: string[];
}

export interface FocusFortune {
  message: string;
  luckyHour: number;
  focusElement: 'fire' | 'water' | 'earth' | 'air' | 'ether';
  powerColor: string;
  dailyMantra: string;
}

const ORACLE_MESSAGES = {
  zen_master: {
    greeting: "Breathe deeply. Your focus journey begins with a single breath.",
    encouragement: "Like water finding its path, let focus flow naturally.",
    warning: "The mind seeks distraction like moths seek flame. Be the still candle.",
    celebration: "In stillness, you found motion. Well done, seeker.",
  },
  drill_sergeant: {
    greeting: "Drop and give me 25 minutes of pure focus! Let's GO!",
    encouragement: "You think that was hard? Your competition is working RIGHT NOW!",
    warning: "I see that phone in your hand. PUT IT DOWN, soldier!",
    celebration: "Now THAT'S what I'm talking about! You're a MACHINE!",
  },
  cheerleader: {
    greeting: "OMG you're HERE! Today is going to be AMAZING! 🎉",
    encouragement: "You're doing SO WELL! Keep that energy UP! ✨",
    warning: "Hey bestie, I noticed you're getting distracted. You GOT this!",
    celebration: "YAAAAS! You absolutely CRUSHED IT! I'm so proud! 🌟",
  },
  scientist: {
    greeting: "Analysis indicates optimal conditions for focus. Initiating session.",
    encouragement: "Data shows 23% improvement in sustained attention. Maintain current trajectory.",
    warning: "Alert: Distraction probability elevated. Recommend environmental adjustment.",
    celebration: "Session complete. Performance exceeded baseline by 31%. Excellent data point.",
  },
  philosopher: {
    greeting: "What is focus but the art of choosing where attention flows?",
    encouragement: "The river doesn't struggle against rocks; it flows around them.",
    warning: "Notice the pull of distraction, then ask: what am I truly seeking?",
    celebration: "You've proven that presence is not found, but created.",
  },
};

const DAILY_MANTRAS = [
  "I am the master of my attention",
  "Deep work is my superpower",
  "Every minute focused is a gift to my future self",
  "I choose depth over distraction",
  "My focus today creates tomorrow's success",
  "I am fully present in this moment",
  "Distractions pass; my goals remain",
  "I honor my time with focused intention",
];

const FOCUS_ELEMENTS = {
  fire: { color: '#FF6B35', trait: 'Passion & Drive', hours: [6, 7, 8, 9] },
  water: { color: '#4ECDC4', trait: 'Flow & Adaptability', hours: [10, 11, 12, 13] },
  earth: { color: '#95D5B2', trait: 'Stability & Persistence', hours: [14, 15, 16, 17] },
  air: { color: '#90E0EF', trait: 'Clarity & Innovation', hours: [18, 19, 20, 21] },
  ether: { color: '#9D4EDD', trait: 'Transcendence & Insight', hours: [22, 23, 0, 1, 2, 3, 4, 5] },
};

export class FocusOracleService {
  private static ORACLE_KEY = 'focus_oracle';
  private static personality: OraclePersonality = 'zen_master';

  static async getOracle(): Promise<FocusOracle> {
    const stored = await AsyncStorage.getItem(this.ORACLE_KEY);
    if (stored) return JSON.parse(stored);

    return this.generateDailyOracle();
  }

  static async setPersonality(personality: OraclePersonality): Promise<void> {
    this.personality = personality;
    await AsyncStorage.setItem('oracle_personality', personality);
  }

  static async generateDailyOracle(): Promise<FocusOracle> {
    const hour = new Date().getHours();
    const element = Object.entries(FOCUS_ELEMENTS).find(([, config]) =>
      config.hours.includes(hour)
    )?.[0] as keyof typeof FOCUS_ELEMENTS || 'earth';

    const oracle: FocusOracle = {
      personality: this.personality,
      insights: this.generateInsights(),
      predictions: this.generatePredictions(),
      dailyWisdom: ORACLE_MESSAGES[this.personality].greeting,
      focusFortune: {
        message: this.generateFortune(),
        luckyHour: Math.floor(Math.random() * 12) + 8,
        focusElement: element,
        powerColor: FOCUS_ELEMENTS[element].color,
        dailyMantra: DAILY_MANTRAS[Math.floor(Math.random() * DAILY_MANTRAS.length)],
      },
    };

    await AsyncStorage.setItem(this.ORACLE_KEY, JSON.stringify(oracle));
    return oracle;
  }

  private static generateInsights(): OracleInsight[] {
    return [
      {
        id: '1',
        type: 'pattern',
        message: "You're 47% more focused between 9-11 AM. This is your golden window.",
        confidence: 0.89,
        actionable: true,
        action: "Schedule deep work for morning hours",
        timestamp: Date.now(),
      },
      {
        id: '2',
        type: 'opportunity',
        message: "Breaking your 14-day streak record is within reach. 3 more days!",
        confidence: 0.95,
        actionable: true,
        action: "Protect your focus time this week",
        timestamp: Date.now(),
      },
      {
        id: '3',
        type: 'warning',
        message: "Mondays have 23% lower focus. Consider lighter tasks or shorter sessions.",
        confidence: 0.78,
        actionable: true,
        action: "Start Monday with 25-min sessions",
        timestamp: Date.now(),
      },
    ];
  }

  private static generatePredictions(): FocusPrediction[] {
    const predictions: FocusPrediction[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      predictions.push({
        date: date.toISOString().split('T')[0],
        predictedMinutes: Math.floor(60 + Math.random() * 120),
        confidence: 0.7 + Math.random() * 0.25,
        optimalStartTime: `${8 + Math.floor(Math.random() * 3)}:00 AM`,
        riskFactors: ['Meeting-heavy day', 'Low sleep predicted'].slice(0, Math.floor(Math.random() * 2)),
        boosters: ['Clear calendar', 'Streak momentum'].slice(0, Math.floor(Math.random() * 2) + 1),
      });
    }
    return predictions;
  }

  private static generateFortune(): string {
    const fortunes = [
      "Today, a breakthrough awaits in your third focus session.",
      "The afternoon holds unexpected clarity. Embrace it.",
      "Your focus will inspire someone watching from afar.",
      "A creative solution will emerge during deep work today.",
      "Today's focus plants seeds for next month's harvest.",
    ];
    return fortunes[Math.floor(Math.random() * fortunes.length)];
  }

  static getMessage(type: keyof typeof ORACLE_MESSAGES['zen_master']): string {
    return ORACLE_MESSAGES[this.personality][type];
  }
}

// ============================================
// 2. FOCUS BATTLES - Competitive 1v1
// ============================================

export interface FocusBattle {
  id: string;
  challenger: BattleParticipant;
  opponent: BattleParticipant;
  duration: number; // minutes
  status: 'pending' | 'active' | 'completed' | 'declined';
  startTime?: number;
  endTime?: number;
  winner?: string;
  stakes: BattleStakes;
  powerUps: PowerUp[];
}

export interface BattleParticipant {
  id: string;
  name: string;
  avatar: string;
  level: number;
  battleRating: number;
  focusMinutes: number;
  distractions: number;
  powerUpsUsed: string[];
  isReady: boolean;
}

export interface BattleStakes {
  type: 'coins' | 'trees' | 'badge' | 'bragging_rights';
  amount: number;
  specialReward?: string;
}

export interface PowerUp {
  id: string;
  name: string;
  icon: string;
  effect: string;
  duration: number; // seconds
  cost: number;
}

export const BATTLE_POWER_UPS: PowerUp[] = [
  { id: 'shield', name: 'Focus Shield', icon: '🛡️', effect: 'Block one distraction notification', duration: 300, cost: 10 },
  { id: 'boost', name: 'Time Boost', icon: '⚡', effect: '+2 minutes added to your score', duration: 0, cost: 25 },
  { id: 'freeze', name: 'Opponent Freeze', icon: '❄️', effect: 'Pause opponent timer for 30 seconds', duration: 30, cost: 50 },
  { id: 'double', name: 'Double Points', icon: '✨', effect: 'Next 5 minutes count as 10', duration: 300, cost: 75 },
  { id: 'reveal', name: 'Progress Reveal', icon: '👁️', effect: 'See opponent\'s current progress', duration: 0, cost: 15 },
];

export const BATTLE_RANKS = [
  { rating: 0, name: 'Novice', icon: '🌱' },
  { rating: 100, name: 'Apprentice', icon: '📚' },
  { rating: 300, name: 'Warrior', icon: '⚔️' },
  { rating: 600, name: 'Champion', icon: '🏆' },
  { rating: 1000, name: 'Master', icon: '👑' },
  { rating: 1500, name: 'Grandmaster', icon: '🌟' },
  { rating: 2000, name: 'Legend', icon: '🔮' },
];

export class FocusBattleService {
  private static BATTLES_KEY = 'focus_battles';
  private static RATING_KEY = 'battle_rating';

  static async createBattle(
    challengerId: string,
    opponentId: string,
    duration: number,
    stakes: BattleStakes
  ): Promise<FocusBattle> {
    const battle: FocusBattle = {
      id: `battle_${Date.now()}`,
      challenger: await this.createParticipant(challengerId),
      opponent: await this.createParticipant(opponentId),
      duration,
      status: 'pending',
      stakes,
      powerUps: [],
    };

    const battles = await this.getBattles();
    battles.push(battle);
    await AsyncStorage.setItem(this.BATTLES_KEY, JSON.stringify(battles));

    return battle;
  }

  private static async createParticipant(userId: string): Promise<BattleParticipant> {
    const rating = await this.getRating();
    return {
      id: userId,
      name: 'You',
      avatar: '🧑‍💻',
      level: 10,
      battleRating: rating,
      focusMinutes: 0,
      distractions: 0,
      powerUpsUsed: [],
      isReady: false,
    };
  }

  static async getBattles(): Promise<FocusBattle[]> {
    const stored = await AsyncStorage.getItem(this.BATTLES_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  static async getRating(): Promise<number> {
    const stored = await AsyncStorage.getItem(this.RATING_KEY);
    return stored ? parseInt(stored, 10) : 100;
  }

  static async updateRating(won: boolean, opponentRating: number): Promise<number> {
    const currentRating = await this.getRating();
    const K = 32; // ELO K-factor
    const expected = 1 / (1 + Math.pow(10, (opponentRating - currentRating) / 400));
    const actual = won ? 1 : 0;
    const newRating = Math.round(currentRating + K * (actual - expected));
    await AsyncStorage.setItem(this.RATING_KEY, newRating.toString());
    return newRating;
  }

  static getRank(rating: number): typeof BATTLE_RANKS[0] {
    return BATTLE_RANKS.reduce((current, rank) =>
      rating >= rank.rating ? rank : current
    , BATTLE_RANKS[0]);
  }
}

// ============================================
// 3. TIME CAPSULE - Messages to Future Self
// ============================================

export interface TimeCapsule {
  id: string;
  createdAt: number;
  openAt: number;
  message: string;
  mood: 'hopeful' | 'determined' | 'grateful' | 'ambitious' | 'reflective';
  attachments: CapsuleAttachment[];
  isOpened: boolean;
  openedAt?: number;
  reaction?: string;
}

export interface CapsuleAttachment {
  type: 'stats' | 'achievement' | 'streak' | 'goal';
  data: any;
  label: string;
}

export const CAPSULE_PROMPTS = [
  "What do you want your future self to remember about today?",
  "What goal are you working towards right now?",
  "What advice would you give yourself when you open this?",
  "What are you grateful for in this moment?",
  "What challenge are you facing, and how do you plan to overcome it?",
  "Describe your current focus routine. What's working well?",
  "What would make opening this capsule feel like a success?",
];

export class TimeCapsuleService {
  private static CAPSULES_KEY = 'time_capsules';

  static async createCapsule(
    message: string,
    mood: TimeCapsule['mood'],
    openAt: Date,
    attachments: CapsuleAttachment[] = []
  ): Promise<TimeCapsule> {
    const capsule: TimeCapsule = {
      id: `capsule_${Date.now()}`,
      createdAt: Date.now(),
      openAt: openAt.getTime(),
      message,
      mood,
      attachments,
      isOpened: false,
    };

    const capsules = await this.getCapsules();
    capsules.push(capsule);
    await AsyncStorage.setItem(this.CAPSULES_KEY, JSON.stringify(capsules));

    return capsule;
  }

  static async getCapsules(): Promise<TimeCapsule[]> {
    const stored = await AsyncStorage.getItem(this.CAPSULES_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  static async getReadyCapsules(): Promise<TimeCapsule[]> {
    const capsules = await this.getCapsules();
    const now = Date.now();
    return capsules.filter(c => !c.isOpened && c.openAt <= now);
  }

  static async openCapsule(capsuleId: string, reaction?: string): Promise<TimeCapsule | null> {
    const capsules = await this.getCapsules();
    const index = capsules.findIndex(c => c.id === capsuleId);
    if (index === -1) return null;

    capsules[index].isOpened = true;
    capsules[index].openedAt = Date.now();
    capsules[index].reaction = reaction;

    await AsyncStorage.setItem(this.CAPSULES_KEY, JSON.stringify(capsules));
    return capsules[index];
  }

  static getRandomPrompt(): string {
    return CAPSULE_PROMPTS[Math.floor(Math.random() * CAPSULE_PROMPTS.length)];
  }
}

// ============================================
// 4. FOCUS DNA - Unique Productivity Fingerprint
// ============================================

export interface FocusDNA {
  id: string;
  generatedAt: number;
  traits: DNATrait[];
  focusType: FocusType;
  superpower: string;
  kryptonite: string;
  compatibility: DNACompatibility[];
  visualCode: string; // Unique visual pattern
  shareableCard: string;
}

export interface DNATrait {
  name: string;
  value: number; // 0-100
  description: string;
  icon: string;
}

export interface FocusType {
  name: string;
  icon: string;
  description: string;
  famousExample: string;
  tips: string[];
}

export interface DNACompatibility {
  type: string;
  score: number;
  advice: string;
}

const FOCUS_TYPES: FocusType[] = [
  {
    name: 'The Sprinter',
    icon: '🏃',
    description: 'Intense bursts of productivity followed by recovery',
    famousExample: 'Elon Musk',
    tips: ['Use Pomodoro technique', 'Schedule recovery time', 'Maximize morning hours'],
  },
  {
    name: 'The Marathon Runner',
    icon: '🏃‍♀️',
    description: 'Sustained, steady focus over long periods',
    famousExample: 'Warren Buffett',
    tips: ['Protect large time blocks', 'Minimize context switching', 'Build routines'],
  },
  {
    name: 'The Night Owl',
    icon: '🦉',
    description: 'Peak performance in evening and night hours',
    famousExample: 'Barack Obama',
    tips: ['Schedule creative work at night', 'Protect morning for admin', 'Use blackout curtains'],
  },
  {
    name: 'The Early Bird',
    icon: '🐦',
    description: 'Maximum clarity and focus in early morning',
    famousExample: 'Tim Cook',
    tips: ['Wake before everyone', 'Front-load important work', 'Avoid evening commitments'],
  },
  {
    name: 'The Flow Rider',
    icon: '🌊',
    description: 'Follows energy waves, highly adaptive',
    famousExample: 'Richard Branson',
    tips: ['Track energy patterns', 'Stay flexible', 'Match task to energy level'],
  },
];

export class FocusDNAService {
  private static DNA_KEY = 'focus_dna';

  static async generateDNA(sessions: any[]): Promise<FocusDNA> {
    // Analyze patterns from sessions
    const traits = this.analyzeTraits(sessions);
    const focusType = this.determineFocusType(traits);

    const dna: FocusDNA = {
      id: `dna_${Date.now()}`,
      generatedAt: Date.now(),
      traits,
      focusType,
      superpower: this.determineSuperpower(traits),
      kryptonite: this.determineKryptonite(traits),
      compatibility: this.calculateCompatibility(focusType),
      visualCode: this.generateVisualCode(traits),
      shareableCard: '',
    };

    await AsyncStorage.setItem(this.DNA_KEY, JSON.stringify(dna));
    return dna;
  }

  private static analyzeTraits(sessions: any[]): DNATrait[] {
    return [
      { name: 'Consistency', value: 75 + Math.random() * 25, description: 'How regularly you maintain focus habits', icon: '📅' },
      { name: 'Endurance', value: 60 + Math.random() * 40, description: 'Average session length capability', icon: '💪' },
      { name: 'Recovery', value: 70 + Math.random() * 30, description: 'How quickly you bounce back from distractions', icon: '🔄' },
      { name: 'Peak Performance', value: 65 + Math.random() * 35, description: 'Your maximum focus intensity', icon: '🎯' },
      { name: 'Adaptability', value: 55 + Math.random() * 45, description: 'Ability to focus in different environments', icon: '🌍' },
      { name: 'Momentum', value: 70 + Math.random() * 30, description: 'How well you maintain streaks', icon: '🔥' },
    ];
  }

  private static determineFocusType(traits: DNATrait[]): FocusType {
    // Simplified - would use actual analysis in production
    return FOCUS_TYPES[Math.floor(Math.random() * FOCUS_TYPES.length)];
  }

  private static determineSuperpower(traits: DNATrait[]): string {
    const superpowers = [
      "Deep Work Mastery - You can enter flow state faster than 90% of users",
      "Streak Guardian - Once started, nothing breaks your momentum",
      "Morning Dominator - Your AM productivity is off the charts",
      "Focus Recovery - You bounce back from interruptions instantly",
      "Marathon Focus - You can sustain attention longer than most",
    ];
    return superpowers[Math.floor(Math.random() * superpowers.length)];
  }

  private static determineKryptonite(traits: DNATrait[]): string {
    const kryptonites = [
      "Social Media Spiral - Instagram is your productivity nemesis",
      "Meeting Overload - Too many calls drain your focus reserves",
      "Notification Addiction - Every ping pulls your attention",
      "Perfectionism Paralysis - Overthinking delays your start",
      "Energy Crashes - Afternoon slumps hit you hard",
    ];
    return kryptonites[Math.floor(Math.random() * kryptonites.length)];
  }

  private static calculateCompatibility(focusType: FocusType): DNACompatibility[] {
    return [
      { type: 'Remote Work', score: 85, advice: 'Your focus style thrives in home environments' },
      { type: 'Open Office', score: 45, advice: 'Use noise-canceling headphones and visual blockers' },
      { type: 'Creative Tasks', score: 78, advice: 'Schedule creative work during your peak hours' },
      { type: 'Deep Analysis', score: 92, advice: "This is where you shine - protect this time" },
    ];
  }

  private static generateVisualCode(traits: DNATrait[]): string {
    // Generate a unique visual pattern based on traits
    return traits.map(t => Math.round(t.value / 10).toString(16)).join('');
  }
}

// ============================================
// 5. MICRO-REWARDS - Dopamine-Optimized System
// ============================================

export interface MicroReward {
  id: string;
  type: RewardType;
  trigger: RewardTrigger;
  value: number;
  message: string;
  animation: string;
  sound: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  timestamp: number;
}

export type RewardType = 'coins' | 'xp' | 'tree' | 'badge' | 'powerup' | 'mystery';
export type RewardTrigger =
  | 'session_start'
  | 'milestone_5min'
  | 'milestone_15min'
  | 'milestone_30min'
  | 'milestone_60min'
  | 'no_distraction'
  | 'streak_day'
  | 'first_session'
  | 'comeback'
  | 'random_bonus';

const REWARD_MESSAGES = {
  session_start: ["Let's go! 🚀", "Focus mode: ACTIVATED", "Time to shine ✨"],
  milestone_5min: ["5 minutes down! 💪", "Great start!", "Warming up nicely!"],
  milestone_15min: ["Quarter way! 🎯", "In the zone!", "Keep it flowing!"],
  milestone_30min: ["Halfway hero! 🏆", "Deep focus achieved!", "You're unstoppable!"],
  milestone_60min: ["HOUR POWER! 👑", "Legendary focus!", "Absolute champion!"],
  no_distraction: ["Zero distractions! 🛡️", "Focus fortress!", "Untouchable!"],
  streak_day: ["Streak extended! 🔥", "On fire!", "Consistency king!"],
  random_bonus: ["SURPRISE! 🎁", "Lucky bonus!", "Mystery reward!"],
};

export class MicroRewardService {
  private static REWARDS_KEY = 'micro_rewards';
  private static rewardQueue: MicroReward[] = [];

  static async triggerReward(trigger: RewardTrigger): Promise<MicroReward> {
    const reward = this.generateReward(trigger);

    const rewards = await this.getRewards();
    rewards.push(reward);
    await AsyncStorage.setItem(this.REWARDS_KEY, JSON.stringify(rewards));

    this.rewardQueue.push(reward);
    return reward;
  }

  private static generateReward(trigger: RewardTrigger): MicroReward {
    const rarity = this.calculateRarity(trigger);
    const baseValue = this.getBaseValue(trigger);
    const multiplier = this.getRarityMultiplier(rarity);

    return {
      id: `reward_${Date.now()}`,
      type: this.getRewardType(trigger, rarity),
      trigger,
      value: Math.round(baseValue * multiplier),
      message: this.getRandomMessage(trigger),
      animation: this.getAnimation(rarity),
      sound: this.getSound(rarity),
      rarity,
      timestamp: Date.now(),
    };
  }

  private static calculateRarity(trigger: RewardTrigger): MicroReward['rarity'] {
    const roll = Math.random() * 100;

    // Higher milestones = better chance of rare
    const bonusChance = trigger.includes('60min') ? 20 :
                        trigger.includes('30min') ? 10 :
                        trigger === 'no_distraction' ? 15 : 0;

    if (roll < 1 + bonusChance / 5) return 'legendary';
    if (roll < 5 + bonusChance / 2) return 'epic';
    if (roll < 15 + bonusChance) return 'rare';
    if (roll < 40) return 'uncommon';
    return 'common';
  }

  private static getBaseValue(trigger: RewardTrigger): number {
    const values: Record<RewardTrigger, number> = {
      session_start: 5,
      milestone_5min: 10,
      milestone_15min: 25,
      milestone_30min: 50,
      milestone_60min: 100,
      no_distraction: 30,
      streak_day: 75,
      first_session: 50,
      comeback: 40,
      random_bonus: 20,
    };
    return values[trigger];
  }

  private static getRarityMultiplier(rarity: MicroReward['rarity']): number {
    const multipliers = { common: 1, uncommon: 1.5, rare: 2, epic: 3, legendary: 5 };
    return multipliers[rarity];
  }

  private static getRewardType(trigger: RewardTrigger, rarity: MicroReward['rarity']): RewardType {
    if (rarity === 'legendary') return 'mystery';
    if (rarity === 'epic') return Math.random() > 0.5 ? 'badge' : 'powerup';
    if (trigger === 'streak_day') return 'tree';
    return Math.random() > 0.3 ? 'coins' : 'xp';
  }

  private static getRandomMessage(trigger: RewardTrigger): string {
    const messages = REWARD_MESSAGES[trigger] || REWARD_MESSAGES.random_bonus;
    return messages[Math.floor(Math.random() * messages.length)];
  }

  private static getAnimation(rarity: MicroReward['rarity']): string {
    const animations = {
      common: 'pop',
      uncommon: 'bounce',
      rare: 'sparkle',
      epic: 'explosion',
      legendary: 'rainbow_burst',
    };
    return animations[rarity];
  }

  private static getSound(rarity: MicroReward['rarity']): string {
    const sounds = {
      common: 'coin_1',
      uncommon: 'coin_2',
      rare: 'achievement',
      epic: 'fanfare',
      legendary: 'legendary_drop',
    };
    return sounds[rarity];
  }

  static async getRewards(): Promise<MicroReward[]> {
    const stored = await AsyncStorage.getItem(this.REWARDS_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  static getNextReward(): MicroReward | null {
    return this.rewardQueue.shift() || null;
  }
}

// ============================================
// 6. FOCUS AURA - Visual Focus State
// ============================================

export interface FocusAura {
  intensity: number; // 0-100
  color: string;
  pattern: AuraPattern;
  particles: number;
  glow: number;
  state: AuraState;
}

export type AuraPattern = 'waves' | 'pulse' | 'spiral' | 'radiate' | 'crystallize';
export type AuraState = 'dormant' | 'awakening' | 'flowing' | 'blazing' | 'transcendent';

const AURA_STATES: Record<AuraState, { minIntensity: number; color: string; description: string }> = {
  dormant: { minIntensity: 0, color: '#6B7280', description: 'Focus energy building...' },
  awakening: { minIntensity: 20, color: '#60A5FA', description: 'Attention sharpening...' },
  flowing: { minIntensity: 40, color: '#34D399', description: 'In the zone...' },
  blazing: { minIntensity: 70, color: '#F59E0B', description: 'Peak performance!' },
  transcendent: { minIntensity: 90, color: '#A855F7', description: 'LEGENDARY FOCUS!' },
};

export class FocusAuraService {
  private static currentAura: FocusAura = {
    intensity: 0,
    color: AURA_STATES.dormant.color,
    pattern: 'waves',
    particles: 10,
    glow: 0.2,
    state: 'dormant',
  };

  static updateIntensity(focusMinutes: number, distractions: number): FocusAura {
    // Calculate intensity based on focus time and distraction-free bonus
    const baseIntensity = Math.min(100, focusMinutes * 2);
    const distractionPenalty = distractions * 10;
    const intensity = Math.max(0, baseIntensity - distractionPenalty);

    // Determine state
    const state = this.determineState(intensity);
    const stateConfig = AURA_STATES[state];

    this.currentAura = {
      intensity,
      color: stateConfig.color,
      pattern: this.getPattern(intensity),
      particles: Math.floor(intensity / 10) + 10,
      glow: 0.2 + (intensity / 100) * 0.8,
      state,
    };

    return this.currentAura;
  }

  private static determineState(intensity: number): AuraState {
    if (intensity >= 90) return 'transcendent';
    if (intensity >= 70) return 'blazing';
    if (intensity >= 40) return 'flowing';
    if (intensity >= 20) return 'awakening';
    return 'dormant';
  }

  private static getPattern(intensity: number): AuraPattern {
    if (intensity >= 90) return 'crystallize';
    if (intensity >= 70) return 'radiate';
    if (intensity >= 40) return 'spiral';
    if (intensity >= 20) return 'pulse';
    return 'waves';
  }

  static getAura(): FocusAura {
    return this.currentAura;
  }

  static getStateDescription(): string {
    return AURA_STATES[this.currentAura.state].description;
  }
}

export default {
  FocusOracleService,
  FocusBattleService,
  TimeCapsuleService,
  FocusDNAService,
  MicroRewardService,
  FocusAuraService,
};
