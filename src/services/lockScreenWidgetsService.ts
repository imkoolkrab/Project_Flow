/**
 * Lock Screen Widgets Service - iOS 16+ Lock Screen Widgets
 *
 * Features:
 * - Live timer on lock screen
 * - Streak counter widget
 * - Daily progress circular
 * - Quick start accessory
 * - Multiple widget families
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type LockScreenWidgetFamily =
  | 'accessoryCircular'
  | 'accessoryRectangular'
  | 'accessoryInline';

export type LockScreenWidgetType =
  | 'timer'
  | 'streak'
  | 'progress'
  | 'quickStart'
  | 'focusScore'
  | 'nextSession';

export interface LockScreenWidget {
  id: string;
  type: LockScreenWidgetType;
  family: LockScreenWidgetFamily;
  isEnabled: boolean;
  position?: number;
  lastUpdated: number;
}

export interface LockScreenWidgetData {
  // Timer
  isTimerActive: boolean;
  remainingSeconds: number;
  sessionType: 'focus' | 'break';
  progress: number;

  // Streak
  currentStreak: number;
  streakActive: boolean;

  // Progress
  todayMinutes: number;
  dailyGoal: number;
  sessionsToday: number;

  // Focus Score
  focusScore: number;
  scoreGrade: string;

  // Next Session
  suggestedTime: string;
  suggestedDuration: number;
}

export interface LockScreenWidgetTemplate {
  type: LockScreenWidgetType;
  name: string;
  description: string;
  supportedFamilies: LockScreenWidgetFamily[];
  icon: string;
  previewText: string;
}

// Widget templates
export const LOCK_SCREEN_WIDGET_TEMPLATES: LockScreenWidgetTemplate[] = [
  {
    type: 'timer',
    name: 'Focus Timer',
    description: 'Live countdown timer',
    supportedFamilies: ['accessoryCircular', 'accessoryRectangular'],
    icon: '⏱️',
    previewText: '24:30',
  },
  {
    type: 'streak',
    name: 'Streak Counter',
    description: 'Your focus streak',
    supportedFamilies: ['accessoryCircular', 'accessoryInline'],
    icon: '🔥',
    previewText: '7 days',
  },
  {
    type: 'progress',
    name: 'Daily Progress',
    description: 'Goal completion ring',
    supportedFamilies: ['accessoryCircular', 'accessoryRectangular'],
    icon: '📊',
    previewText: '75%',
  },
  {
    type: 'quickStart',
    name: 'Quick Start',
    description: 'One-tap focus start',
    supportedFamilies: ['accessoryCircular'],
    icon: '▶️',
    previewText: 'Start',
  },
  {
    type: 'focusScore',
    name: 'Focus Score',
    description: 'Your weekly score',
    supportedFamilies: ['accessoryCircular', 'accessoryRectangular'],
    icon: '⭐',
    previewText: '85',
  },
  {
    type: 'nextSession',
    name: 'Next Session',
    description: 'AI-suggested time',
    supportedFamilies: ['accessoryRectangular', 'accessoryInline'],
    icon: '🤖',
    previewText: '2:00 PM',
  },
];

// Widget family configurations
export const WIDGET_FAMILY_CONFIG: Record<LockScreenWidgetFamily, {
  name: string;
  description: string;
  maxWidgets: number;
  dimensions: { width: number; height: number };
}> = {
  accessoryCircular: {
    name: 'Circular',
    description: 'Small circular widget',
    maxWidgets: 2,
    dimensions: { width: 76, height: 76 },
  },
  accessoryRectangular: {
    name: 'Rectangular',
    description: 'Rectangular below time',
    maxWidgets: 1,
    dimensions: { width: 172, height: 76 },
  },
  accessoryInline: {
    name: 'Inline',
    description: 'Text above time',
    maxWidgets: 1,
    dimensions: { width: 200, height: 20 },
  },
};

export class LockScreenWidgetsService {
  private static WIDGETS_KEY = 'lockScreenWidgets';
  private static DATA_KEY = 'lockScreenWidgetData';

  /**
   * Get all widget templates
   */
  static getTemplates(): LockScreenWidgetTemplate[] {
    return LOCK_SCREEN_WIDGET_TEMPLATES;
  }

  /**
   * Get templates by family
   */
  static getTemplatesByFamily(family: LockScreenWidgetFamily): LockScreenWidgetTemplate[] {
    return LOCK_SCREEN_WIDGET_TEMPLATES.filter(t =>
      t.supportedFamilies.includes(family)
    );
  }

  /**
   * Get configured widgets
   */
  static async getWidgets(): Promise<LockScreenWidget[]> {
    try {
      const data = await AsyncStorage.getItem(this.WIDGETS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Add widget to lock screen
   */
  static async addWidget(
    type: LockScreenWidgetType,
    family: LockScreenWidgetFamily
  ): Promise<LockScreenWidget | null> {
    const template = LOCK_SCREEN_WIDGET_TEMPLATES.find(t => t.type === type);
    if (!template || !template.supportedFamilies.includes(family)) {
      return null;
    }

    // Check max widgets for family
    const widgets = await this.getWidgets();
    const familyWidgets = widgets.filter(w => w.family === family && w.isEnabled);
    const maxWidgets = WIDGET_FAMILY_CONFIG[family].maxWidgets;

    if (familyWidgets.length >= maxWidgets) {
      // Disable oldest widget of same family
      const oldestWidget = familyWidgets[0];
      if (oldestWidget) {
        oldestWidget.isEnabled = false;
      }
    }

    const widget: LockScreenWidget = {
      id: `lsw_${Date.now()}`,
      type,
      family,
      isEnabled: true,
      position: familyWidgets.length,
      lastUpdated: Date.now(),
    };

    widgets.push(widget);
    await AsyncStorage.setItem(this.WIDGETS_KEY, JSON.stringify(widgets));

    // Trigger native widget update
    await this.refreshWidgets();

    return widget;
  }

  /**
   * Remove widget
   */
  static async removeWidget(widgetId: string): Promise<boolean> {
    const widgets = await this.getWidgets();
    const index = widgets.findIndex(w => w.id === widgetId);

    if (index === -1) return false;

    widgets.splice(index, 1);
    await AsyncStorage.setItem(this.WIDGETS_KEY, JSON.stringify(widgets));

    await this.refreshWidgets();
    return true;
  }

  /**
   * Toggle widget enabled state
   */
  static async toggleWidget(widgetId: string): Promise<LockScreenWidget | null> {
    const widgets = await this.getWidgets();
    const widget = widgets.find(w => w.id === widgetId);

    if (!widget) return null;

    widget.isEnabled = !widget.isEnabled;
    widget.lastUpdated = Date.now();

    await AsyncStorage.setItem(this.WIDGETS_KEY, JSON.stringify(widgets));
    await this.refreshWidgets();

    return widget;
  }

  /**
   * Update widget data
   */
  static async updateWidgetData(data: Partial<LockScreenWidgetData>): Promise<void> {
    const currentData = await this.getWidgetData();
    const updatedData = { ...currentData, ...data };
    await AsyncStorage.setItem(this.DATA_KEY, JSON.stringify(updatedData));

    // Trigger native widget refresh
    await this.refreshWidgets();
  }

  /**
   * Get current widget data
   */
  static async getWidgetData(): Promise<LockScreenWidgetData> {
    try {
      const data = await AsyncStorage.getItem(this.DATA_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    return {
      isTimerActive: false,
      remainingSeconds: 0,
      sessionType: 'focus',
      progress: 0,
      currentStreak: 0,
      streakActive: true,
      todayMinutes: 0,
      dailyGoal: 90,
      sessionsToday: 0,
      focusScore: 0,
      scoreGrade: 'N/A',
      suggestedTime: '',
      suggestedDuration: 25,
    };
  }

  /**
   * Generate widget render data
   */
  static async generateRenderData(widget: LockScreenWidget): Promise<{
    template: LockScreenWidgetTemplate;
    config: typeof WIDGET_FAMILY_CONFIG[LockScreenWidgetFamily];
    displayContent: {
      primary: string;
      secondary?: string;
      progress?: number;
      icon?: string;
    };
  }> {
    const template = LOCK_SCREEN_WIDGET_TEMPLATES.find(t => t.type === widget.type);
    if (!template) throw new Error('Template not found');

    const config = WIDGET_FAMILY_CONFIG[widget.family];
    const data = await this.getWidgetData();

    let displayContent: {
      primary: string;
      secondary?: string;
      progress?: number;
      icon?: string;
    };

    switch (widget.type) {
      case 'timer':
        displayContent = {
          primary: data.isTimerActive
            ? this.formatTime(data.remainingSeconds)
            : 'Ready',
          secondary: data.isTimerActive ? data.sessionType : undefined,
          progress: data.progress / 100,
          icon: data.isTimerActive ? '⏱️' : '▶️',
        };
        break;

      case 'streak':
        displayContent = {
          primary: `${data.currentStreak}`,
          secondary: data.currentStreak === 1 ? 'day' : 'days',
          icon: data.streakActive ? '🔥' : '⚠️',
        };
        break;

      case 'progress':
        const percent = Math.round((data.todayMinutes / data.dailyGoal) * 100);
        displayContent = {
          primary: `${percent}%`,
          secondary: `${data.todayMinutes}/${data.dailyGoal}m`,
          progress: percent / 100,
          icon: '📊',
        };
        break;

      case 'quickStart':
        displayContent = {
          primary: 'Focus',
          icon: '▶️',
        };
        break;

      case 'focusScore':
        displayContent = {
          primary: `${data.focusScore}`,
          secondary: data.scoreGrade,
          progress: data.focusScore / 100,
          icon: '⭐',
        };
        break;

      case 'nextSession':
        displayContent = {
          primary: data.suggestedTime || 'Now',
          secondary: `${data.suggestedDuration}m`,
          icon: '🤖',
        };
        break;

      default:
        displayContent = { primary: '' };
    }

    return { template, config, displayContent };
  }

  /**
   * Get deep link for widget tap
   */
  static getDeepLink(widgetType: LockScreenWidgetType): string {
    const baseUrl = 'flowapp://';

    switch (widgetType) {
      case 'timer':
        return `${baseUrl}timer`;
      case 'streak':
        return `${baseUrl}stats/streak`;
      case 'progress':
        return `${baseUrl}stats/today`;
      case 'quickStart':
        return `${baseUrl}start-session`;
      case 'focusScore':
        return `${baseUrl}focus-score`;
      case 'nextSession':
        return `${baseUrl}start-session?suggested=true`;
      default:
        return baseUrl;
    }
  }

  /**
   * Refresh all widgets (trigger native update)
   */
  static async refreshWidgets(): Promise<void> {
    // In production, this would call native module:
    // await NativeModules.WidgetKit.reloadAllTimelines();
    console.log('[LockScreenWidgets] Refreshing all widgets');
  }

  /**
   * Check if lock screen widgets are supported
   */
  static isSupported(): boolean {
    // Check iOS version >= 16
    // In production: Platform.Version >= 16
    return true;
  }

  /**
   * Get recommended widget configuration
   */
  static getRecommendedConfig(): {
    family: LockScreenWidgetFamily;
    type: LockScreenWidgetType;
    reason: string;
  }[] {
    return [
      {
        family: 'accessoryCircular',
        type: 'timer',
        reason: 'See your focus timer at a glance',
      },
      {
        family: 'accessoryCircular',
        type: 'streak',
        reason: 'Stay motivated with your streak',
      },
      {
        family: 'accessoryRectangular',
        type: 'progress',
        reason: 'Track daily goal progress',
      },
    ];
  }

  // Private helpers

  private static formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}
