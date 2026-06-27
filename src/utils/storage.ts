/**
 * localStorage utility functions for the Nokia Snake game.
 * Provides typed read/write with error handling.
 */

import { LeaderboardEntry, Achievement, GameSettings, ReplayData } from '../game/types';
import { STORAGE_KEYS, MAX_LEADERBOARD_ENTRIES } from './constants';

// ─── Generic Helpers ─────────────────────────────────────────────────────────

/**
 * Safely read and parse JSON from localStorage.
 */
function readJSON<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      return JSON.parse(raw) as T;
    }
  } catch {
    // Corrupted data — reset to default
  }
  return defaultValue;
}

/**
 * Safely write JSON to localStorage.
 */
function writeJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full — silently fail
  }
}

// ─── High Score ──────────────────────────────────────────────────────────────

export function getHighScore(): number {
  return readJSON<number>(STORAGE_KEYS.HIGH_SCORE, 0);
}

export function setHighScore(score: number): void {
  const current = getHighScore();
  if (score > current) {
    writeJSON(STORAGE_KEYS.HIGH_SCORE, score);
  }
}

// ─── Settings ────────────────────────────────────────────────────────────────

export function getSettings(): GameSettings | null {
  return readJSON<GameSettings | null>(STORAGE_KEYS.SETTINGS, null);
}

export function saveSettings(settings: GameSettings): void {
  writeJSON(STORAGE_KEYS.SETTINGS, settings);
}

// ─── Leaderboard ─────────────────────────────────────────────────────────────

export function getLeaderboard(): LeaderboardEntry[] {
  return readJSON<LeaderboardEntry[]>(STORAGE_KEYS.LEADERBOARD, []);
}

export function addLeaderboardEntry(entry: LeaderboardEntry): LeaderboardEntry[] {
  const board = getLeaderboard();
  board.push(entry);
  board.sort((a, b) => b.score - a.score);
  const trimmed = board.slice(0, MAX_LEADERBOARD_ENTRIES);
  writeJSON(STORAGE_KEYS.LEADERBOARD, trimmed);
  return trimmed;
}

// ─── Achievements ────────────────────────────────────────────────────────────

export function getUnlockedAchievements(): Record<string, number> {
  return readJSON<Record<string, number>>(STORAGE_KEYS.ACHIEVEMENTS, {});
}

export function unlockAchievement(id: string): void {
  const achievements = getUnlockedAchievements();
  if (!achievements[id]) {
    achievements[id] = Date.now();
    writeJSON(STORAGE_KEYS.ACHIEVEMENTS, achievements);
  }
}

export function isAchievementUnlocked(id: string): boolean {
  const achievements = getUnlockedAchievements();
  return !!achievements[id];
}

// ─── Total Food Counter ──────────────────────────────────────────────────────

export function getTotalFoodEaten(): number {
  return readJSON<number>(STORAGE_KEYS.TOTAL_FOOD, 0);
}

export function addTotalFoodEaten(count: number): number {
  const total = getTotalFoodEaten() + count;
  writeJSON(STORAGE_KEYS.TOTAL_FOOD, total);
  return total;
}

// ─── Replay ──────────────────────────────────────────────────────────────────

export function getLastReplay(): ReplayData | null {
  return readJSON<ReplayData | null>(STORAGE_KEYS.REPLAY, null);
}

export function saveLastReplay(replay: ReplayData): void {
  writeJSON(STORAGE_KEYS.REPLAY, replay);
}
