/**
 * Replay recording and playback for the Nokia Snake game.
 *
 * Records direction inputs at each tick so games can be replayed
 * deterministically using the same RNG seed.
 */

import { Direction, GameMode, Difficulty, ReplayData, ReplayFrame } from './types';

// ─── Recording ───────────────────────────────────────────────────────────────

/**
 * Create a new replay recorder.
 * Call `record()` each tick, then `finalize()` to get the replay data.
 */
export function createReplayRecorder(
  mode: GameMode,
  difficulty: Difficulty,
  seed: number,
) {
  const frames: ReplayFrame[] = [];

  return {
    /** Record the direction input for this tick. */
    record(tick: number, direction: Direction): void {
      frames.push({ tick, direction });
    },

    /** Finalize the recording and return the replay data. */
    finalize(finalScore: number): ReplayData {
      return {
        frames: [...frames],
        mode,
        difficulty,
        finalScore,
        date: new Date().toISOString(),
        seed,
      };
    },

    /** Get current frame count. */
    get frameCount(): number {
      return frames.length;
    },
  };
}

// ─── Playback ────────────────────────────────────────────────────────────────

/**
 * Create a replay player that yields directions frame by frame.
 */
export function createReplayPlayer(replay: ReplayData) {
  let currentIndex = 0;

  return {
    /** Get the direction for the given tick, or null if no input at this tick. */
    getDirectionAtTick(tick: number): Direction | null {
      if (currentIndex >= replay.frames.length) {
        return null;
      }

      const frame = replay.frames[currentIndex];
      if (frame.tick === tick) {
        currentIndex++;
        return frame.direction;
      }

      return null;
    },

    /** Check if the replay has finished. */
    get isFinished(): boolean {
      return currentIndex >= replay.frames.length;
    },

    /** Reset playback to the beginning. */
    reset(): void {
      currentIndex = 0;
    },

    /** Get replay metadata. */
    get metadata() {
      return {
        mode: replay.mode,
        difficulty: replay.difficulty,
        finalScore: replay.finalScore,
        date: replay.date,
        seed: replay.seed,
        totalFrames: replay.frames.length,
      };
    },
  };
}

// ─── Storage ─────────────────────────────────────────────────────────────────

const REPLAY_STORAGE_KEY = 'nokia_snake_last_replay';

/**
 * Save a replay to localStorage.
 */
export function saveReplay(replay: ReplayData): void {
  try {
    localStorage.setItem(REPLAY_STORAGE_KEY, JSON.stringify(replay));
  } catch {
    // Storage full or unavailable — silently fail
  }
}

/**
 * Load the last saved replay from localStorage.
 */
export function loadReplay(): ReplayData | null {
  try {
    const data = localStorage.getItem(REPLAY_STORAGE_KEY);
    if (data) {
      return JSON.parse(data) as ReplayData;
    }
  } catch {
    // Invalid data — silently fail
  }
  return null;
}
