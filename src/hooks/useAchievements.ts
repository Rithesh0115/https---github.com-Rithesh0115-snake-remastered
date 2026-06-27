/**
 * Achievement tracking hook for the Nokia Snake game.
 *
 * Monitors game events and unlocks achievements based on conditions.
 * Persists unlock status to localStorage and shows toast notifications.
 */

import { useCallback, useRef, useState } from 'react';
import {
  AchievementId,
  Achievement,
  GameState,
  GameMode,
  Difficulty,
  GameStatus,
} from '../game/types';
import {
  isAchievementUnlocked,
  unlockAchievement,
  getTotalFoodEaten,
  addTotalFoodEaten,
} from '../utils/storage';
import { ACHIEVEMENT_DEFINITIONS, ACHIEVEMENT_TOAST_DURATION_MS } from '../utils/constants';

interface UseAchievementsReturn {
  /** Currently showing toast notification (or null). */
  activeToast: Achievement | null;
  /** Dismiss the current toast. */
  dismissToast: () => void;
  /** Check and unlock achievements based on current game state. */
  checkAchievements: (state: GameState) => void;
  /** Get all achievements with their unlock status. */
  getAllAchievements: () => Achievement[];
}

/**
 * Hook for tracking and displaying achievements.
 */
export function useAchievements(): UseAchievementsReturn {
  const [activeToast, setActiveToast] = useState<Achievement | null>(null);
  const toastTimeoutRef = useRef<number>(0);

  const showToast = useCallback((achievement: Achievement) => {
    setActiveToast(achievement);
    window.clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = window.setTimeout(() => {
      setActiveToast(null);
    }, ACHIEVEMENT_TOAST_DURATION_MS);
  }, []);

  const dismissToast = useCallback(() => {
    setActiveToast(null);
    window.clearTimeout(toastTimeoutRef.current);
  }, []);

  const tryUnlock = useCallback((id: AchievementId): boolean => {
    if (isAchievementUnlocked(id)) return false;
    unlockAchievement(id);
    const def = ACHIEVEMENT_DEFINITIONS.find(a => a.id === id);
    if (def) {
      showToast({ ...def, unlockedAt: Date.now() });
    }
    return true;
  }, [showToast]);

  const checkAchievements = useCallback((state: GameState) => {
    // Only check on game over
    if (state.status !== GameStatus.GAME_OVER) return;

    // First Game
    tryUnlock(AchievementId.FIRST_GAME);

    // Track total food eaten
    const newTotal = addTotalFoodEaten(state.foodEaten);

    // Food milestones
    if (newTotal >= 100) tryUnlock(AchievementId.FOOD_100);
    if (newTotal >= 500) tryUnlock(AchievementId.FOOD_500);

    // Boundary Breaker: Score 200+ in Wrap Around
    if (state.mode === GameMode.WRAP_AROUND && state.score >= 200) {
      tryUnlock(AchievementId.NO_WALL);
    }

    // Speed Master: Reach level 10 on Hard
    if (state.difficulty === Difficulty.HARD && state.level >= 10) {
      tryUnlock(AchievementId.SPEED_MASTER);
    }
  }, [tryUnlock]);

  const getAllAchievements = useCallback((): Achievement[] => {
    const unlocked = getTotalFoodEaten; // Just to avoid lint warning
    return ACHIEVEMENT_DEFINITIONS.map(def => ({
      ...def,
      unlockedAt: isAchievementUnlocked(def.id) ? 1 : null,
    }));
  }, []);

  return {
    activeToast,
    dismissToast,
    checkAchievements,
    getAllAchievements,
  };
}
