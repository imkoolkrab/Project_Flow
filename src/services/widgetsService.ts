/**
 * Widget Service - iOS Home Screen Widgets
 *
 * Features:
 * - Small, medium, large widget sizes
 * - Focus timer widget
 * - Streak widget
 * - Daily progress widget
 * - Quick start widget
 * - Real-time updates
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type WidgetSize = 'small' | 'medium' | 'large';
export type WidgetType =
  | 'focus_timer'
  | 'daily_progress'
  | 'streak'
  | 'quick_start'
  | 'weekly_stats'
  | 'focus_score'
  | 'next_session';

export interface WidgetConfiguration {
  id: string;
  type: WidgetType;
  size: WidgetSize;
  position?: { row: number; column: number };
  settings: Record<string, any>;
  lastUpdated: number;
}

export interface WidgetData {
  // Focus timer data
  isSessionActive?: boolean;
  remainingSeconds?: number;
  sessionType?: 'focus' | 'break';
  progress?: number;

  // Daily progress
  todayMinutes?: number;
  dailyGoal?: number;
  sessionsCompleted?: number;

  // Streak
  currentStreak?: number;
  longestStreak?: number;
  streakActive?: boolean;

  // Weekly stats
  weeklyMinutes?: number;
  weeklyGoalPercent?: number;
  daysActive?: number;

  // Focus score
  focusScore?: number;
  scoreGrade?: string;
  scoreTrend?: 'up' | 'down' | 'stable';

  // Next session
  suggestedTime?: Date;
  suggestedDuration?: number;
  optimalHour?: number;
}

export interface WidgetTemplate {
  type: WidgetType;
  name: string;
  description: string;
  supportedSizes: WidgetSize[];
  previewIcon: string;
  accentColor: string;
  dataFields: string[];
}

// Widget templates
export const WIDGET_TEMPLATES: WidgetTemplate[] = [
  {
    type: 'focus_timer',
    name: 'Focus Timer',
    description: 'See your active timer at a glance',
    supportedSizes: ['small', 'medium'],
    previewIcon: '⏱️',
    accentColor: '#14A38B',
    dataFields: ['isSessionActive', 'remainingSeconds', 'progress'],
  },
  {
    type: 'daily_progress',
    name: 'Daily Progress',
    description: 'Track your daily focus goal',
    supportedSizes: ['small', 'medium', 'large'],
    previewIcon: '📊',
    accentColor: '#34C759',
    dataFields: ['todayMinutes', 'dailyGoal', 'sessionsCompleted'],
  },
  {
    type: 'streak',
    name: 'Focus Streak',
    description: 'Keep your streak alive',
    supportedSizes: ['small', 'medium'],
    previewIcon: '🔥',
    accentColor: '#E8863A',
    dataFields: ['currentStreak', 'longestStreak', 'streakActive'],
  },
  {
    type: 'quick_start',
    name: 'Quick Start',
    description: 'One tap to start focusing',
    supportedSizes: ['small'],
    previewIcon: '▶️',
    accentColor: '#0D7C66',
    dataFields: [],
  },
  {
    type: 'weekly_stats',
    name: 'Weekly Stats',
    description: 'Your week at a glance',
    supportedSizes: ['medium', 'large'],
    previewIcon: '📈',
    accentColor: '#AF52DE',
    dataFields: ['weeklyMinutes', 'weeklyGoalPercent', 'daysActive'],
  },
  {
    type: 'focus_score',
    name: 'Focus Score',
    description: 'Your productivity score',
    supportedSizes: ['small', 'medium'],
    previewIcon: '⭐',
    accentColor: '#FFD60A',
    dataFields: ['focusScore', 'scoreGrade', 'scoreTrend'],
  },
  {
    type: 'next_session',
    name: 'Next Session',
    description: 'AI-suggested focus time',
    supportedSizes: ['small', 'medium'],
    previewIcon: '🤖',
    accentColor: '#00D4AA',
    dataFields: ['suggestedTime', 'suggestedDuration', 'optimalHour'],
  },
];

// Widget layout configurations for each size
export const WIDGET_LAYOUTS: Record<WidgetSize, { width: number; height: number; columns: number }> = {
  small: { width: 169, height: 169, columns: 1 },
  medium: { width: 360, height: 169, columns: 2 },
  large: { width: 360, height: 376, columns: 2 },
};

export class WidgetsService {
  private static CONFIGS_KEY = 'widgetConfigurations';
  private static DATA_KEY = 'widgetData';

  /**
   * Get all widget templates
   */
  static getTemplates(): WidgetTemplate[] {
    return WIDGET_TEMPLATES;
  }

  /**
   * Get template by type
   */
  static getTemplate(type: WidgetType): WidgetTemplate | undefined {
    return WIDGET_TEMPLATES.find(t => t.type === type);
  }

  /**
   * Get templates by size
   */
  static getTemplatesBySize(size: WidgetSize): WidgetTemplate[] {
    return WIDGET_TEMPLATES.filter(t => t.supportedSizes.includes(size));
  }

  /**
   * Create widget configuration
   */
  static async createWidget(
    type: WidgetType,
    size: WidgetSize,
    settings: Record<string, any> = {}
  ): Promise<WidgetConfiguration> {
    const config: WidgetConfiguration = {
      id: `widget_${Date.now()}`,
      type,
      size,
      settings,
      lastUpdated: Date.now(),
    };

    const configs = await this.getConfigurations();
    configs.push(config);
    await this.saveConfigurations(configs);

    return config;
  }

  /**
   * Update widget configuration
   */
  static async updateWidget(
    id: string,
    updates: Partial<WidgetConfiguration>
  ): Promise<WidgetConfiguration | null> {
    const configs = await this.getConfigurations();
    const index = configs.findIndex(c => c.id === id);

    if (index === -1) return null;

    configs[index] = {
      ...configs[index],
      ...updates,
      lastUpdated: Date.now(),
    };

    await this.saveConfigurations(configs);
    return configs[index];
  }

  /**
   * Delete widget
   */
  static async deleteWidget(id: string): Promise<boolean> {
    const configs = await this.getConfigurations();
    const index = configs.findIndex(c => c.id === id);

    if (index === -1) return false;

    configs.splice(index, 1);
    await this.saveConfigurations(configs);
    return true;
  }

  /**
   * Get all widget configurations
   */
  static async getConfigurations(): Promise<WidgetConfiguration[]> {
    try {
      const data = await AsyncStorage.getItem(this.CONFIGS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Save configurations
   */
  private static async saveConfigurations(configs: WidgetConfiguration[]): Promise<void> {
    await AsyncStorage.setItem(this.CONFIGS_KEY, JSON.stringify(configs));
  }

  /**
   * Update widget data (call this to sync data to widgets)
   */
  static async updateWidgetData(data: Partial<WidgetData>): Promise<void> {
    const currentData = await this.getWidgetData();
    const updatedData = { ...currentData, ...data };
    await AsyncStorage.setItem(this.DATA_KEY, JSON.stringify(updatedData));

    // In production, this would update the native widget:
    // await NativeModules.WidgetKit.reloadTimelines('all');
  }

  /**
   * Get current widget data
   */
  static async getWidgetData(): Promise<WidgetData> {
    try {
      const data = await AsyncStorage.getItem(this.DATA_KEY);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  /**
   * Generate widget render data for a specific configuration
   */
  static async generateRenderData(config: WidgetConfiguration): Promise<{
    template: WidgetTemplate;
    layout: typeof WIDGET_LAYOUTS[WidgetSize];
    data: WidgetData;
    displayValues: Record<string, string | number>;
  }> {
    const template = this.getTemplate(config.type);
    if (!template) throw new Error('Template not found');

    const layout = WIDGET_LAYOUTS[config.size];
    const data = await this.getWidgetData();

    // Generate display values based on template type
    const displayValues = this.getDisplayValues(config.type, data);

    return { template, layout, data, displayValues };
  }

  /**
   * Get formatted display values for widget type
   */
  private static getDisplayValues(
    type: WidgetType,
    data: WidgetData
  ): Record<string, string | number> {
    switch (type) {
      case 'focus_timer':
        return {
          status: data.isSessionActive ? 'In Focus' : 'Ready',
          time: data.remainingSeconds
            ? this.formatTime(data.remainingSeconds)
            : '00:00',
          progress: Math.round((data.progress || 0) * 100),
          sessionType: data.sessionType || 'focus',
        };

      case 'daily_progress':
        const todayMin = data.todayMinutes || 0;
        const goal = data.dailyGoal || 90;
        return {
          minutes: todayMin,
          goal: goal,
          percent: Math.round((todayMin / goal) * 100),
          sessions: data.sessionsCompleted || 0,
          remaining: Math.max(0, goal - todayMin),
        };

      case 'streak':
        return {
          current: data.currentStreak || 0,
          longest: data.longestStreak || 0,
          status: data.streakActive ? '🔥 Active' : '⚠️ At Risk',
        };

      case 'quick_start':
        return {
          label: 'Start Focus',
          icon: '▶️',
        };

      case 'weekly_stats':
        return {
          minutes: data.weeklyMinutes || 0,
          hours: Math.round((data.weeklyMinutes || 0) / 60 * 10) / 10,
          goalPercent: data.weeklyGoalPercent || 0,
          daysActive: data.daysActive || 0,
        };

      case 'focus_score':
        return {
          score: data.focusScore || 0,
          grade: data.scoreGrade || 'N/A',
          trend: data.scoreTrend === 'up' ? '↑' : data.scoreTrend === 'down' ? '↓' : '→',
          trendLabel: data.scoreTrend === 'up' ? 'Improving' :
            data.scoreTrend === 'down' ? 'Declining' : 'Stable',
        };

      case 'next_session':
        return {
          suggestedTime: data.suggestedTime
            ? new Date(data.suggestedTime).toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
              })
            : 'Now',
          duration: data.suggestedDuration || 25,
          reason: `Optimal at ${data.optimalHour || 9}:00`,
        };

      default:
        return {};
    }
  }

  /**
   * Format seconds to mm:ss
   */
  private static formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  /**
   * Request widget refresh (call native module)
   */
  static async refreshWidgets(): Promise<void> {
    // In production:
    // await NativeModules.WidgetKit.reloadAllTimelines();
    console.log('[WidgetsService] Refreshing all widgets');
  }

  /**
   * Refresh specific widget type
   */
  static async refreshWidgetType(type: WidgetType): Promise<void> {
    // In production:
    // await NativeModules.WidgetKit.reloadTimelines(type);
    console.log(`[WidgetsService] Refreshing ${type} widgets`);
  }

  /**
   * Get widget deep link URL
   */
  static getDeepLink(type: WidgetType, action?: string): string {
    const baseUrl = 'flowapp://';

    switch (type) {
      case 'quick_start':
        return `${baseUrl}start-session`;
      case 'focus_timer':
        return action === 'pause' ? `${baseUrl}pause-session` : `${baseUrl}timer`;
      case 'daily_progress':
        return `${baseUrl}stats`;
      case 'streak':
        return `${baseUrl}streak`;
      case 'weekly_stats':
        return `${baseUrl}analytics`;
      case 'focus_score':
        return `${baseUrl}focus-score`;
      case 'next_session':
        return `${baseUrl}start-session?suggested=true`;
      default:
        return baseUrl;
    }
  }

  /**
   * Get recommended widgets for new users
   */
  static getRecommendedWidgets(): { type: WidgetType; size: WidgetSize; reason: string }[] {
    return [
      {
        type: 'daily_progress',
        size: 'small',
        reason: 'Track your daily focus at a glance',
      },
      {
        type: 'streak',
        size: 'small',
        reason: 'Keep your motivation high',
      },
      {
        type: 'quick_start',
        size: 'small',
        reason: 'One tap to start focusing',
      },
    ];
  }
}
