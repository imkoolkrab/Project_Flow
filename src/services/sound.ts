import * as Haptics from 'expo-haptics';

class SoundService {
  private isLoaded: boolean = false;

  async init() {
    // Haptics-only service, no audio setup needed
    this.isLoaded = true;
  }

  async playTick(enabled: boolean = true) {
    if (!enabled) return;
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
  }

  async playComplete(soundEnabled: boolean = true) {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }, 150);
    } catch {}
  }

  async cleanup() {
    this.isLoaded = false;
  }
}

export const soundService = new SoundService();

export const haptics = {
  light: async () => { try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {} },
  medium: async () => { try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {} },
  heavy: async () => { try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); } catch {} },
  success: async () => { try { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch {} },
  warning: async () => { try { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); } catch {} },
  error: async () => { try { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); } catch {} },
  selection: async () => { try { await Haptics.selectionAsync(); } catch {} },
};