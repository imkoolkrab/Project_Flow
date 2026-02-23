/**
 * Voice Control Service - Siri Shortcuts & Hands-Free Control
 *
 * Features:
 * - Siri Shortcuts integration
 * - Voice command recognition
 * - Hands-free session control
 * - Voice status updates
 * - Custom voice triggers
 * - Accessibility support
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export type VoiceCommand =
  | 'start_focus'
  | 'stop_focus'
  | 'pause_focus'
  | 'resume_focus'
  | 'take_break'
  | 'skip_break'
  | 'extend_session'
  | 'check_status'
  | 'check_streak'
  | 'check_goal'
  | 'start_breathing'
  | 'play_sounds'
  | 'stop_sounds'
  | 'set_timer'
  | 'add_minutes'
  | 'quick_note'
  | 'enable_dnd'
  | 'disable_dnd';

export interface VoiceCommandConfig {
  command: VoiceCommand;
  phrases: string[];
  siriPhrase?: string;
  shortcutId?: string;
  requiresConfirmation: boolean;
  parameters?: VoiceParameter[];
  response: VoiceResponse;
  isEnabled: boolean;
}

export interface VoiceParameter {
  name: string;
  type: 'duration' | 'mode' | 'number' | 'text';
  required: boolean;
  defaultValue?: string | number;
  validValues?: (string | number)[];
}

export interface VoiceResponse {
  success: string;
  failure: string;
  confirmation?: string;
  includeStatus?: boolean;
}

export interface SiriShortcut {
  id: string;
  command: VoiceCommand;
  phrase: string;
  iconName: string;
  iconColor: string;
  isConfigured: boolean;
  lastUsed?: number;
  usageCount: number;
}

export interface VoiceCommandResult {
  success: boolean;
  command: VoiceCommand;
  response: string;
  action?: {
    type: string;
    payload?: any;
  };
  followUp?: string;
}

export interface VoiceSettings {
  voiceControlEnabled: boolean;
  siriShortcutsEnabled: boolean;
  listenForWakeWord: boolean;
  wakeWord: string;
  voiceFeedbackEnabled: boolean;
  voiceFeedbackVolume: number;
  preferredVoice: string;
  requireConfirmation: boolean;
  confirmationTimeout: number; // seconds
  enableAccessibilityMode: boolean;
  hapticFeedback: boolean;
}

export interface VoiceSession {
  id: string;
  startedAt: number;
  endedAt?: number;
  commandsProcessed: ProcessedCommand[];
  errors: number;
  successRate: number;
}

export interface ProcessedCommand {
  command: VoiceCommand;
  rawInput: string;
  parameters?: Record<string, any>;
  success: boolean;
  processingTime: number;
  timestamp: number;
}

// Default voice commands configuration
export const DEFAULT_VOICE_COMMANDS: VoiceCommandConfig[] = [
  {
    command: 'start_focus',
    phrases: [
      'start focus',
      'begin focus',
      'start focusing',
      'let\'s focus',
      'time to focus',
      'start a focus session',
      'start pomodoro',
    ],
    siriPhrase: 'Start Focus',
    requiresConfirmation: false,
    parameters: [
      {
        name: 'duration',
        type: 'duration',
        required: false,
        defaultValue: 25,
        validValues: [15, 25, 30, 45, 50, 60, 90],
      },
      {
        name: 'mode',
        type: 'mode',
        required: false,
        defaultValue: 'pomodoro',
        validValues: ['focus', 'pomodoro', 'deep'],
      },
    ],
    response: {
      success: 'Starting {duration} minute focus session. Good luck!',
      failure: 'Sorry, I couldn\'t start the focus session. Please try again.',
      confirmation: 'Start a {duration} minute session?',
    },
    isEnabled: true,
  },
  {
    command: 'stop_focus',
    phrases: [
      'stop focus',
      'end focus',
      'stop session',
      'end session',
      'finish focus',
      'I\'m done',
    ],
    siriPhrase: 'Stop Focus',
    requiresConfirmation: true,
    response: {
      success: 'Focus session ended. You focused for {duration} minutes.',
      failure: 'No active session to stop.',
      confirmation: 'Are you sure you want to end your focus session?',
    },
    isEnabled: true,
  },
  {
    command: 'pause_focus',
    phrases: [
      'pause focus',
      'pause session',
      'pause',
      'hold on',
    ],
    siriPhrase: 'Pause Focus',
    requiresConfirmation: false,
    response: {
      success: 'Session paused. Say "resume" when you\'re ready.',
      failure: 'No active session to pause.',
    },
    isEnabled: true,
  },
  {
    command: 'resume_focus',
    phrases: [
      'resume focus',
      'resume session',
      'resume',
      'continue',
      'unpause',
    ],
    siriPhrase: 'Resume Focus',
    requiresConfirmation: false,
    response: {
      success: 'Resuming your focus session. {remaining} minutes remaining.',
      failure: 'No paused session to resume.',
    },
    isEnabled: true,
  },
  {
    command: 'take_break',
    phrases: [
      'take a break',
      'start break',
      'break time',
      'I need a break',
    ],
    siriPhrase: 'Take Break',
    requiresConfirmation: false,
    parameters: [
      {
        name: 'duration',
        type: 'duration',
        required: false,
        defaultValue: 5,
        validValues: [5, 10, 15],
      },
    ],
    response: {
      success: 'Starting {duration} minute break. You\'ve earned it!',
      failure: 'Couldn\'t start break.',
    },
    isEnabled: true,
  },
  {
    command: 'check_status',
    phrases: [
      'check status',
      'how much time left',
      'time remaining',
      'status',
      'how am I doing',
    ],
    siriPhrase: 'Check Status',
    requiresConfirmation: false,
    response: {
      success: '{remaining} minutes remaining in your focus session. Focus score: {score}.',
      failure: 'No active session. Would you like to start one?',
      includeStatus: true,
    },
    isEnabled: true,
  },
  {
    command: 'check_streak',
    phrases: [
      'check streak',
      'what\'s my streak',
      'streak status',
      'how long is my streak',
    ],
    siriPhrase: 'Check Streak',
    requiresConfirmation: false,
    response: {
      success: 'Your current streak is {streak} days. Keep it up!',
      failure: 'Couldn\'t get streak information.',
    },
    isEnabled: true,
  },
  {
    command: 'check_goal',
    phrases: [
      'check goal',
      'goal progress',
      'how close am I to my goal',
      'daily progress',
    ],
    siriPhrase: 'Check Goal',
    requiresConfirmation: false,
    response: {
      success: 'You\'ve completed {minutes} of your {goal} minute daily goal. {percent}% done!',
      failure: 'Couldn\'t get goal information.',
    },
    isEnabled: true,
  },
  {
    command: 'extend_session',
    phrases: [
      'extend session',
      'add more time',
      'extend',
      'keep going',
    ],
    siriPhrase: 'Extend Session',
    requiresConfirmation: false,
    parameters: [
      {
        name: 'duration',
        type: 'duration',
        required: false,
        defaultValue: 15,
        validValues: [5, 10, 15, 25],
      },
    ],
    response: {
      success: 'Added {duration} more minutes. New end time: {endTime}.',
      failure: 'No active session to extend.',
    },
    isEnabled: true,
  },
  {
    command: 'start_breathing',
    phrases: [
      'start breathing',
      'breathing exercise',
      'help me breathe',
      'calm down',
      'relax',
    ],
    siriPhrase: 'Breathing Exercise',
    requiresConfirmation: false,
    response: {
      success: 'Starting breathing exercise. Follow my lead.',
      failure: 'Couldn\'t start breathing exercise.',
    },
    isEnabled: true,
  },
  {
    command: 'play_sounds',
    phrases: [
      'play sounds',
      'start sounds',
      'play music',
      'ambient sounds',
      'background sounds',
    ],
    siriPhrase: 'Play Focus Sounds',
    requiresConfirmation: false,
    parameters: [
      {
        name: 'soundscape',
        type: 'text',
        required: false,
        defaultValue: 'rain',
        validValues: ['rain', 'forest', 'ocean', 'cafe', 'brown noise', 'white noise'],
      },
    ],
    response: {
      success: 'Playing {soundscape} sounds.',
      failure: 'Couldn\'t play sounds.',
    },
    isEnabled: true,
  },
  {
    command: 'stop_sounds',
    phrases: [
      'stop sounds',
      'stop music',
      'silence',
      'mute',
    ],
    siriPhrase: 'Stop Sounds',
    requiresConfirmation: false,
    response: {
      success: 'Sounds stopped.',
      failure: 'No sounds playing.',
    },
    isEnabled: true,
  },
  {
    command: 'quick_note',
    phrases: [
      'quick note',
      'take a note',
      'note',
      'remember',
    ],
    siriPhrase: 'Quick Note',
    requiresConfirmation: false,
    parameters: [
      {
        name: 'note',
        type: 'text',
        required: true,
      },
    ],
    response: {
      success: 'Note saved to your session.',
      failure: 'Couldn\'t save note.',
    },
    isEnabled: true,
  },
];

// Siri Shortcuts templates
export const SIRI_SHORTCUTS: Omit<SiriShortcut, 'isConfigured' | 'lastUsed' | 'usageCount'>[] = [
  {
    id: 'siri_start_focus',
    command: 'start_focus',
    phrase: 'Start Focus',
    iconName: 'timer',
    iconColor: '#E8863A',
  },
  {
    id: 'siri_quick_focus',
    command: 'start_focus',
    phrase: 'Quick Focus',
    iconName: 'bolt',
    iconColor: '#F59E0B',
  },
  {
    id: 'siri_deep_work',
    command: 'start_focus',
    phrase: 'Deep Work Mode',
    iconName: 'brain',
    iconColor: '#3B82F6',
  },
  {
    id: 'siri_check_status',
    command: 'check_status',
    phrase: 'Focus Status',
    iconName: 'chart',
    iconColor: '#10B981',
  },
  {
    id: 'siri_take_break',
    command: 'take_break',
    phrase: 'Take a Break',
    iconName: 'cup',
    iconColor: '#0D7C66',
  },
];

export class VoiceControlService {
  private static SETTINGS_KEY = 'voiceSettings';
  private static SHORTCUTS_KEY = 'siriShortcuts';
  private static SESSIONS_KEY = 'voiceSessions';
  private static COMMANDS_KEY = 'voiceCommands';

  private static currentSession: VoiceSession | null = null;

  /**
   * Get voice settings
   */
  static async getSettings(): Promise<VoiceSettings> {
    try {
      const data = await AsyncStorage.getItem(this.SETTINGS_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    return {
      voiceControlEnabled: true,
      siriShortcutsEnabled: true,
      listenForWakeWord: false,
      wakeWord: 'Hey Flow',
      voiceFeedbackEnabled: true,
      voiceFeedbackVolume: 0.8,
      preferredVoice: 'default',
      requireConfirmation: false,
      confirmationTimeout: 5,
      enableAccessibilityMode: false,
      hapticFeedback: true,
    };
  }

  /**
   * Update voice settings
   */
  static async updateSettings(
    updates: Partial<VoiceSettings>
  ): Promise<VoiceSettings> {
    const current = await this.getSettings();
    const updated = { ...current, ...updates };
    await AsyncStorage.setItem(this.SETTINGS_KEY, JSON.stringify(updated));
    return updated;
  }

  /**
   * Process voice command
   */
  static async processVoiceInput(
    input: string,
    context?: { sessionActive?: boolean; currentMode?: string }
  ): Promise<VoiceCommandResult> {
    const startTime = Date.now();
    const settings = await this.getSettings();

    if (!settings.voiceControlEnabled) {
      return {
        success: false,
        command: 'check_status',
        response: 'Voice control is disabled. Enable it in settings.',
      };
    }

    // Normalize input
    const normalizedInput = input.toLowerCase().trim();

    // Find matching command
    const commands = await this.getCommands();
    let matchedCommand: VoiceCommandConfig | null = null;
    let matchedPhrase = '';

    for (const cmd of commands) {
      if (!cmd.isEnabled) continue;

      for (const phrase of cmd.phrases) {
        if (normalizedInput.includes(phrase.toLowerCase())) {
          matchedCommand = cmd;
          matchedPhrase = phrase;
          break;
        }
      }
      if (matchedCommand) break;
    }

    if (!matchedCommand) {
      return {
        success: false,
        command: 'check_status',
        response: "I didn't understand that. Try saying 'start focus' or 'check status'.",
      };
    }

    // Extract parameters
    const parameters = this.extractParameters(normalizedInput, matchedCommand);

    // Check if confirmation is required
    if (matchedCommand.requiresConfirmation && settings.requireConfirmation) {
      return {
        success: true,
        command: matchedCommand.command,
        response: this.formatResponse(
          matchedCommand.response.confirmation || 'Confirm?',
          parameters
        ),
        followUp: 'Say "yes" or "confirm" to proceed.',
      };
    }

    // Execute command
    const result = await this.executeCommand(matchedCommand, parameters, context);

    // Log processed command
    await this.logCommand({
      command: matchedCommand.command,
      rawInput: input,
      parameters,
      success: result.success,
      processingTime: Date.now() - startTime,
      timestamp: Date.now(),
    });

    // Provide haptic feedback
    if (settings.hapticFeedback) {
      this.triggerHaptic(result.success ? 'success' : 'error');
    }

    return result;
  }

  /**
   * Execute a specific command
   */
  static async executeCommand(
    config: VoiceCommandConfig,
    parameters: Record<string, any>,
    context?: { sessionActive?: boolean; currentMode?: string }
  ): Promise<VoiceCommandResult> {
    const command = config.command;

    // In production, these would call actual service methods
    switch (command) {
      case 'start_focus':
        const duration = parameters.duration || 25;
        const mode = parameters.mode || 'pomodoro';
        console.log(`[Voice] Starting ${duration}min ${mode} session`);
        return {
          success: true,
          command,
          response: this.formatResponse(config.response.success, { duration, mode }),
          action: {
            type: 'START_SESSION',
            payload: { duration, mode },
          },
        };

      case 'stop_focus':
        if (!context?.sessionActive) {
          return {
            success: false,
            command,
            response: config.response.failure,
          };
        }
        return {
          success: true,
          command,
          response: this.formatResponse(config.response.success, { duration: 25 }),
          action: { type: 'STOP_SESSION' },
        };

      case 'pause_focus':
        return {
          success: true,
          command,
          response: config.response.success,
          action: { type: 'PAUSE_SESSION' },
        };

      case 'resume_focus':
        return {
          success: true,
          command,
          response: this.formatResponse(config.response.success, { remaining: 15 }),
          action: { type: 'RESUME_SESSION' },
        };

      case 'take_break':
        const breakDuration = parameters.duration || 5;
        return {
          success: true,
          command,
          response: this.formatResponse(config.response.success, { duration: breakDuration }),
          action: {
            type: 'START_BREAK',
            payload: { duration: breakDuration },
          },
        };

      case 'check_status':
        if (!context?.sessionActive) {
          return {
            success: false,
            command,
            response: config.response.failure,
            followUp: 'Say "start focus" to begin.',
          };
        }
        return {
          success: true,
          command,
          response: this.formatResponse(config.response.success, {
            remaining: 15,
            score: 85,
          }),
        };

      case 'check_streak':
        return {
          success: true,
          command,
          response: this.formatResponse(config.response.success, { streak: 7 }),
        };

      case 'check_goal':
        return {
          success: true,
          command,
          response: this.formatResponse(config.response.success, {
            minutes: 45,
            goal: 60,
            percent: 75,
          }),
        };

      case 'extend_session':
        const extendMinutes = parameters.duration || 15;
        return {
          success: true,
          command,
          response: this.formatResponse(config.response.success, {
            duration: extendMinutes,
            endTime: '2:30 PM',
          }),
          action: {
            type: 'EXTEND_SESSION',
            payload: { minutes: extendMinutes },
          },
        };

      case 'start_breathing':
        return {
          success: true,
          command,
          response: config.response.success,
          action: { type: 'START_BREATHING' },
        };

      case 'play_sounds':
        const soundscape = parameters.soundscape || 'rain';
        return {
          success: true,
          command,
          response: this.formatResponse(config.response.success, { soundscape }),
          action: {
            type: 'PLAY_SOUNDS',
            payload: { soundscape },
          },
        };

      case 'stop_sounds':
        return {
          success: true,
          command,
          response: config.response.success,
          action: { type: 'STOP_SOUNDS' },
        };

      case 'quick_note':
        const note = parameters.note || '';
        return {
          success: true,
          command,
          response: config.response.success,
          action: {
            type: 'ADD_NOTE',
            payload: { note },
          },
        };

      default:
        return {
          success: false,
          command,
          response: 'Command not implemented.',
        };
    }
  }

  /**
   * Get configured Siri shortcuts
   */
  static async getSiriShortcuts(): Promise<SiriShortcut[]> {
    try {
      const data = await AsyncStorage.getItem(this.SHORTCUTS_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    // Return default shortcuts
    return SIRI_SHORTCUTS.map(s => ({
      ...s,
      isConfigured: false,
      usageCount: 0,
    }));
  }

  /**
   * Configure Siri shortcut
   */
  static async configureSiriShortcut(
    shortcutId: string,
    customPhrase?: string
  ): Promise<SiriShortcut | null> {
    const shortcuts = await this.getSiriShortcuts();
    const shortcut = shortcuts.find(s => s.id === shortcutId);

    if (!shortcut) return null;

    shortcut.isConfigured = true;
    if (customPhrase) {
      shortcut.phrase = customPhrase;
    }

    await AsyncStorage.setItem(this.SHORTCUTS_KEY, JSON.stringify(shortcuts));

    // In production, register with Siri
    console.log(`[Voice] Registered Siri shortcut: "${shortcut.phrase}"`);

    return shortcut;
  }

  /**
   * Handle Siri shortcut activation
   */
  static async handleSiriShortcut(shortcutId: string): Promise<VoiceCommandResult> {
    const shortcuts = await this.getSiriShortcuts();
    const shortcut = shortcuts.find(s => s.id === shortcutId);

    if (!shortcut) {
      return {
        success: false,
        command: 'check_status',
        response: 'Unknown shortcut.',
      };
    }

    // Update usage stats
    shortcut.lastUsed = Date.now();
    shortcut.usageCount += 1;
    await AsyncStorage.setItem(this.SHORTCUTS_KEY, JSON.stringify(shortcuts));

    // Get command config
    const commands = await this.getCommands();
    const config = commands.find(c => c.command === shortcut.command);

    if (!config) {
      return {
        success: false,
        command: shortcut.command,
        response: 'Command not found.',
      };
    }

    return this.executeCommand(config, {}, {});
  }

  /**
   * Get available voice commands
   */
  static async getCommands(): Promise<VoiceCommandConfig[]> {
    try {
      const data = await AsyncStorage.getItem(this.COMMANDS_KEY);
      if (data) return JSON.parse(data);
    } catch {}

    return DEFAULT_VOICE_COMMANDS;
  }

  /**
   * Update command configuration
   */
  static async updateCommand(
    command: VoiceCommand,
    updates: Partial<VoiceCommandConfig>
  ): Promise<VoiceCommandConfig | null> {
    const commands = await this.getCommands();
    const index = commands.findIndex(c => c.command === command);

    if (index === -1) return null;

    commands[index] = { ...commands[index], ...updates };
    await AsyncStorage.setItem(this.COMMANDS_KEY, JSON.stringify(commands));

    return commands[index];
  }

  /**
   * Add custom phrase to command
   */
  static async addCustomPhrase(
    command: VoiceCommand,
    phrase: string
  ): Promise<boolean> {
    const commands = await this.getCommands();
    const cmd = commands.find(c => c.command === command);

    if (!cmd) return false;

    if (!cmd.phrases.includes(phrase.toLowerCase())) {
      cmd.phrases.push(phrase.toLowerCase());
      await AsyncStorage.setItem(this.COMMANDS_KEY, JSON.stringify(commands));
    }

    return true;
  }

  /**
   * Speak response (text-to-speech)
   */
  static async speak(text: string): Promise<void> {
    const settings = await this.getSettings();

    if (!settings.voiceFeedbackEnabled) return;

    // In production, use react-native-tts or expo-speech
    console.log(`[Voice TTS] Speaking: "${text}"`);
  }

  /**
   * Start listening session
   */
  static async startListening(): Promise<VoiceSession> {
    this.currentSession = {
      id: `voice_${Date.now()}`,
      startedAt: Date.now(),
      commandsProcessed: [],
      errors: 0,
      successRate: 100,
    };

    console.log('[Voice] Listening session started');
    return this.currentSession;
  }

  /**
   * Stop listening session
   */
  static async stopListening(): Promise<VoiceSession | null> {
    if (!this.currentSession) return null;

    this.currentSession.endedAt = Date.now();

    // Calculate success rate
    const processed = this.currentSession.commandsProcessed;
    if (processed.length > 0) {
      const successes = processed.filter(c => c.success).length;
      this.currentSession.successRate = (successes / processed.length) * 100;
    }

    // Save session
    const data = await AsyncStorage.getItem(this.SESSIONS_KEY);
    const sessions: VoiceSession[] = data ? JSON.parse(data) : [];
    sessions.push(this.currentSession);
    await AsyncStorage.setItem(
      this.SESSIONS_KEY,
      JSON.stringify(sessions.slice(-50))
    );

    const session = this.currentSession;
    this.currentSession = null;

    console.log('[Voice] Listening session ended');
    return session;
  }

  /**
   * Get voice command suggestions based on context
   */
  static getSuggestions(context: {
    sessionActive: boolean;
    onBreak: boolean;
    soundsPlaying: boolean;
  }): string[] {
    const suggestions: string[] = [];

    if (!context.sessionActive) {
      suggestions.push('Start focus');
      suggestions.push('Check streak');
      suggestions.push('Check goal');
    } else if (context.onBreak) {
      suggestions.push('End break');
      suggestions.push('Extend break');
      suggestions.push('Start breathing');
    } else {
      suggestions.push('Check status');
      suggestions.push('Take a break');
      suggestions.push('Add 15 minutes');
    }

    if (!context.soundsPlaying) {
      suggestions.push('Play rain sounds');
    } else {
      suggestions.push('Stop sounds');
    }

    return suggestions.slice(0, 4);
  }

  // Private helpers

  private static extractParameters(
    input: string,
    command: VoiceCommandConfig
  ): Record<string, any> {
    const params: Record<string, any> = {};

    if (!command.parameters) return params;

    for (const param of command.parameters) {
      if (param.type === 'duration') {
        // Extract duration (e.g., "25 minutes", "30 min", "1 hour")
        const durationMatch = input.match(/(\d+)\s*(minute|min|hour|hr)/i);
        if (durationMatch) {
          let value = parseInt(durationMatch[1]);
          if (durationMatch[2].toLowerCase().startsWith('hour')) {
            value *= 60;
          }
          params[param.name] = value;
        } else {
          params[param.name] = param.defaultValue;
        }
      } else if (param.type === 'mode') {
        if (input.includes('deep')) params[param.name] = 'deep';
        else if (input.includes('pomodoro')) params[param.name] = 'pomodoro';
        else if (input.includes('focus')) params[param.name] = 'focus';
        else params[param.name] = param.defaultValue;
      } else if (param.type === 'text' && param.name === 'soundscape') {
        const sounds = ['rain', 'forest', 'ocean', 'cafe', 'brown noise', 'white noise'];
        for (const sound of sounds) {
          if (input.includes(sound)) {
            params[param.name] = sound;
            break;
          }
        }
        if (!params[param.name]) params[param.name] = param.defaultValue;
      }
    }

    return params;
  }

  private static formatResponse(
    template: string,
    params: Record<string, any>
  ): string {
    let response = template;
    for (const [key, value] of Object.entries(params)) {
      response = response.replace(`{${key}}`, String(value));
    }
    return response;
  }

  private static async logCommand(command: ProcessedCommand): Promise<void> {
    if (this.currentSession) {
      this.currentSession.commandsProcessed.push(command);
      if (!command.success) {
        this.currentSession.errors += 1;
      }
    }
  }

  private static triggerHaptic(type: 'success' | 'error' | 'warning'): void {
    // In production, use expo-haptics
    console.log(`[Voice] Haptic: ${type}`);
  }
}
