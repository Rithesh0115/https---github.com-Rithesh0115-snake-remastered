/**
 * Audio hook for the Nokia Snake game.
 * Wraps the audio utilities with React state for sound toggle.
 */

import { useCallback, useRef } from 'react';
import {
  playEatSound,
  playDieSound,
  playMoveSound,
  playMenuSelectSound,
  playLevelUpSound,
  playStartupSound,
  playAchievementSound,
  getAudioContext,
} from '../utils/audio';

interface UseAudioReturn {
  playEat: () => void;
  playDie: () => void;
  playMove: () => void;
  playMenuSelect: () => void;
  playLevelUp: () => void;
  playStartup: () => void;
  playAchievement: () => void;
  initAudio: () => void;
}

/**
 * Hook that provides sound effect functions gated by a sound-enabled flag.
 *
 * @param soundEnabled - Whether sound effects should play
 */
export function useAudio(soundEnabled: boolean): UseAudioReturn {
  const enabledRef = useRef(soundEnabled);
  enabledRef.current = soundEnabled;

  const guard = useCallback((fn: () => void) => {
    return () => {
      if (enabledRef.current) {
        fn();
      }
    };
  }, []);

  return {
    playEat: guard(playEatSound),
    playDie: guard(playDieSound),
    playMove: guard(playMoveSound),
    playMenuSelect: guard(playMenuSelectSound),
    playLevelUp: guard(playLevelUpSound),
    playStartup: guard(playStartupSound),
    playAchievement: guard(playAchievementSound),
    initAudio: useCallback(() => {
      // Initialize audio context on first user interaction
      try { getAudioContext(); } catch { /* ignore */ }
    }, []),
  };
}
