/**
 * useProgressiveDisclosure — Hook for level-based feature gating.
 * Returns current level, unlocked/locked features, and utility methods.
 */
import { useState, useEffect, useCallback } from 'react';
import {
  ProgressiveDisclosureService,
  FeatureUnlock,
} from '../services/progressiveDisclosureService';
import { UserLevel } from '../services/gamificationEngine';

interface ProgressiveDisclosureState {
  level: UserLevel;
  unlockedFeatures: FeatureUnlock[];
  lockedFeatures: FeatureUnlock[];
  nextUnlock: { nextLevel: number; features: FeatureUnlock[] } | null;
  isUnlocked: (featureId: string) => boolean;
  sessionsToNextUnlock: number;
  loading: boolean;
  refresh: () => Promise<void>;
}

export function useProgressiveDisclosure(): ProgressiveDisclosureState {
  const [level, setLevel] = useState<UserLevel>({
    level: 1,
    currentXP: 0,
    xpForNextLevel: 100,
    totalXP: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadLevel = useCallback(async () => {
    try {
      const userLevel = await ProgressiveDisclosureService.getUserLevel();
      setLevel(userLevel);
    } catch (e) {
      console.warn('[useProgressiveDisclosure] Failed to load level:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLevel();
  }, [loadLevel]);

  const unlockedFeatures = ProgressiveDisclosureService.getUnlockedFeatures(level.level);
  const lockedFeatures = ProgressiveDisclosureService.getLockedFeatures(level.level);
  const nextUnlock = ProgressiveDisclosureService.getNextUnlock(level.level);

  const isUnlocked = useCallback(
    (featureId: string) => ProgressiveDisclosureService.isFeatureUnlocked(featureId, level.level),
    [level.level]
  );

  const sessionsToNextUnlock = nextUnlock
    ? ProgressiveDisclosureService.estimateSessionsToLevel(level.totalXP, nextUnlock.nextLevel)
    : 0;

  return {
    level,
    unlockedFeatures,
    lockedFeatures,
    nextUnlock,
    isUnlocked,
    sessionsToNextUnlock,
    loading,
    refresh: loadLevel,
  };
}
