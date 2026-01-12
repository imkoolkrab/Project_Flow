import { SessionStats } from '../hooks/useSession';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'streak' | 'sessions' | 'time' | 'special';
  requirement: number;
  unlocked: boolean;
  justUnlocked?: boolean;
  unlockedAt?: string;
}

// Achievement definitions
const ACHIEVEMENT_DEFINITIONS: Omit<Achievement, 'unlocked' | 'justUnlocked' | 'unlockedAt'>[] = [
  // Streak achievements
  {
    id: 'streak-3',
    name: 'Getting Started',
    description: '3 day focus streak',
    icon: '🌱',
    category: 'streak',
    requirement: 3,
  },
  {
    id: 'streak-7',
    name: 'Week Warrior',
    description: '7 day focus streak',
    icon: '🔥',
    category: 'streak',
    requirement: 7,
  },
  {
    id: 'streak-14',
    name: 'Fortnight Focus',
    description: '14 day focus streak',
    icon: '⚡',
    category: 'streak',
    requirement: 14,
  },
  {
    id: 'streak-30',
    name: 'Monthly Master',
    description: '30 day focus streak',
    icon: '👑',
    category: 'streak',
    requirement: 30,
  },
  {
    id: 'streak-100',
    name: 'Centurion',
    description: '100 day focus streak',
    icon: '🏆',
    category: 'streak',
    requirement: 100,
  },

  // Session count achievements
  {
    id: 'sessions-1',
    name: 'First Focus',
    description: 'Complete your first session',
    icon: '🎯',
    category: 'sessions',
    requirement: 1,
  },
  {
    id: 'sessions-10',
    name: 'Double Digits',
    description: 'Complete 10 sessions',
    icon: '🌟',
    category: 'sessions',
    requirement: 10,
  },
  {
    id: 'sessions-50',
    name: 'Half Century',
    description: 'Complete 50 sessions',
    icon: '💫',
    category: 'sessions',
    requirement: 50,
  },
  {
    id: 'sessions-100',
    name: 'Century Club',
    description: 'Complete 100 sessions',
    icon: '💯',
    category: 'sessions',
    requirement: 100,
  },
  {
    id: 'sessions-500',
    name: 'Focus Legend',
    description: 'Complete 500 sessions',
    icon: '🦄',
    category: 'sessions',
    requirement: 500,
  },

  // Time-based achievements (in minutes)
  {
    id: 'time-60',
    name: 'Hour Power',
    description: 'Focus for 1 hour total',
    icon: '⏰',
    category: 'time',
    requirement: 60,
  },
  {
    id: 'time-300',
    name: 'Five Hour Club',
    description: 'Focus for 5 hours total',
    icon: '🕐',
    category: 'time',
    requirement: 300,
  },
  {
    id: 'time-600',
    name: 'Deep Worker',
    description: 'Focus for 10 hours total',
    icon: '🧠',
    category: 'time',
    requirement: 600,
  },
  {
    id: 'time-1500',
    name: 'Time Master',
    description: 'Focus for 25 hours total',
    icon: '⌛',
    category: 'time',
    requirement: 1500,
  },
  {
    id: 'time-6000',
    name: 'Focus Elite',
    description: 'Focus for 100 hours total',
    icon: '🏅',
    category: 'time',
    requirement: 6000,
  },

  // Special achievements
  {
    id: 'early-bird',
    name: 'Early Bird',
    description: 'Complete a session before 7 AM',
    icon: '🐦',
    category: 'special',
    requirement: 1,
  },
  {
    id: 'night-owl',
    name: 'Night Owl',
    description: 'Complete a session after 10 PM',
    icon: '🦉',
    category: 'special',
    requirement: 1,
  },
  {
    id: 'weekend-warrior',
    name: 'Weekend Warrior',
    description: 'Focus on both Saturday and Sunday',
    icon: '💪',
    category: 'special',
    requirement: 1,
  },
];

// Check which achievements are unlocked based on stats
export function checkAchievements(stats: SessionStats, previouslyUnlocked: string[] = []): Achievement[] {
  const achievements: Achievement[] = ACHIEVEMENT_DEFINITIONS.map((def) => {
    let unlocked = false;
    const wasUnlocked = previouslyUnlocked.includes(def.id);

    switch (def.category) {
      case 'streak':
        unlocked = stats.streak >= def.requirement;
        break;
      case 'sessions':
        unlocked = stats.totalSessions >= def.requirement;
        break;
      case 'time':
        unlocked = stats.totalMinutes >= def.requirement;
        break;
      case 'special':
        // Special achievements need custom logic
        unlocked = wasUnlocked; // Keep previous state for now
        break;
    }

    return {
      ...def,
      unlocked,
      justUnlocked: unlocked && !wasUnlocked,
      unlockedAt: unlocked ? new Date().toISOString() : undefined,
    };
  });

  return achievements;
}

// Get all achievements with their status
export function getAllAchievements(stats: SessionStats, unlockedIds: string[] = []): Achievement[] {
  return checkAchievements(stats, unlockedIds);
}

// Get unlocked achievements count
export function getUnlockedCount(achievements: Achievement[]): number {
  return achievements.filter(a => a.unlocked).length;
}

// Get progress toward next achievement in a category
export function getNextAchievement(
  achievements: Achievement[],
  category: Achievement['category'],
  currentValue: number
): { achievement: Achievement; progress: number } | null {
  const categoryAchievements = achievements
    .filter(a => a.category === category && !a.unlocked)
    .sort((a, b) => a.requirement - b.requirement);

  if (categoryAchievements.length === 0) return null;

  const next = categoryAchievements[0];
  const progress = Math.min((currentValue / next.requirement) * 100, 100);

  return { achievement: next, progress };
}

// Format time for display
export function formatAchievementTime(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}
