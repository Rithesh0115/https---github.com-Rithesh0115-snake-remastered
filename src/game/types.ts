/**
 * Core type definitions for the Nokia 3310 Snake game.
 * All game state is represented as plain data — no classes, no mutation.
 *
 * NOTE: We use `as const` objects instead of TypeScript enums because
 * Vite 8 uses native TypeScript stripping which doesn't support enums.
 */

// ─── Direction ───────────────────────────────────────────────────────────────

/** Cardinal directions for snake movement. */
export const Direction = {
  UP: 'UP',
  DOWN: 'DOWN',
  LEFT: 'LEFT',
  RIGHT: 'RIGHT',
} as const;
export type Direction = (typeof Direction)[keyof typeof Direction];

// ─── Position ────────────────────────────────────────────────────────────────

/** A 2D grid coordinate (0-indexed). */
export interface Position {
  x: number;
  y: number;
}

// ─── Game Mode ───────────────────────────────────────────────────────────────

/** Game mode determines wall behavior. */
export const GameMode = {
  /** Hitting a wall ends the game. */
  CLASSIC: 'CLASSIC',
  /** Snake wraps around to the opposite side. */
  WRAP_AROUND: 'WRAP_AROUND',
} as const;
export type GameMode = (typeof GameMode)[keyof typeof GameMode];

// ─── Difficulty ──────────────────────────────────────────────────────────────

/** Difficulty affects starting speed and speed progression. */
export const Difficulty = {
  EASY: 'EASY',
  NORMAL: 'NORMAL',
  HARD: 'HARD',
} as const;
export type Difficulty = (typeof Difficulty)[keyof typeof Difficulty];

// ─── Game Status ─────────────────────────────────────────────────────────────

/** Represents the current phase of the game lifecycle. */
export const GameStatus = {
  /** Nokia boot animation playing. */
  STARTUP: 'STARTUP',
  /** Main menu displayed. */
  MENU: 'MENU',
  /** Game is actively running. */
  PLAYING: 'PLAYING',
  /** Game is paused. */
  PAUSED: 'PAUSED',
  /** Snake has collided — game over. */
  GAME_OVER: 'GAME_OVER',
  /** Replaying a recorded game. */
  REPLAYING: 'REPLAYING',
} as const;
export type GameStatus = (typeof GameStatus)[keyof typeof GameStatus];

// ─── LCD Theme ───────────────────────────────────────────────────────────────

/** Color themes for the LCD display. */
export const LcdTheme = {
  /** Classic Nokia green (#9bbc0f / #0f380f). */
  GREEN: 'GREEN',
  /** Amber/orange monochrome. */
  AMBER: 'AMBER',
  /** Grey/black monochrome. */
  GREY: 'GREY',
} as const;
export type LcdTheme = (typeof LcdTheme)[keyof typeof LcdTheme];

// ─── Game State ──────────────────────────────────────────────────────────────

/** Complete snapshot of the game at any point in time. */
export interface GameState {
  /** Ordered array of positions — head is index 0. */
  snake: Position[];
  /** Current movement direction. */
  direction: Direction;
  /** Queued direction (buffered input, max 1 ahead). */
  nextDirection: Direction;
  /** Current food position on the grid. */
  food: Position;
  /** Current score. */
  score: number;
  /** All-time high score (persisted). */
  highScore: number;
  /** Current level (increases every 5 food items). */
  level: number;
  /** Number of food items eaten in this game. */
  foodEaten: number;
  /** Current game lifecycle phase. */
  status: GameStatus;
  /** Wall behavior mode. */
  mode: GameMode;
  /** Speed/difficulty setting. */
  difficulty: Difficulty;
  /** Whether AI autoplay is active. */
  aiEnabled: boolean;
  /** Whether sound effects are on. */
  soundEnabled: boolean;
  /** LCD color theme. */
  theme: LcdTheme;
  /** Tick count for timing animations. */
  tickCount: number;
}

// ─── Settings ────────────────────────────────────────────────────────────────

/** Persisted user settings. */
export interface GameSettings {
  mode: GameMode;
  difficulty: Difficulty;
  soundEnabled: boolean;
  theme: LcdTheme;
  aiEnabled: boolean;
}

// ─── Achievements ────────────────────────────────────────────────────────────

/** Unique achievement identifiers. */
export const AchievementId = {
  FIRST_GAME: 'first_game',
  FOOD_100: 'food_100',
  FOOD_500: 'food_500',
  NO_WALL: 'no_wall',
  SPEED_MASTER: 'speed_master',
} as const;
export type AchievementId = (typeof AchievementId)[keyof typeof AchievementId];

/** An achievement that can be unlocked. */
export interface Achievement {
  id: AchievementId;
  name: string;
  description: string;
  icon: string;
  unlockedAt: number | null; // timestamp or null if locked
}

// ─── Leaderboard ─────────────────────────────────────────────────────────────

/** A single leaderboard entry. */
export interface LeaderboardEntry {
  score: number;
  level: number;
  mode: GameMode;
  difficulty: Difficulty;
  foodEaten: number;
  date: string; // ISO date string
}

// ─── Replay ──────────────────────────────────────────────────────────────────

/** A single frame of replay data — just the input at that tick. */
export interface ReplayFrame {
  tick: number;
  direction: Direction;
}

/** Complete replay data for one game session. */
export interface ReplayData {
  frames: ReplayFrame[];
  mode: GameMode;
  difficulty: Difficulty;
  finalScore: number;
  date: string;
  /** The random seed used for food spawning (for deterministic replay). */
  seed: number;
}

// ─── Theme Colors ────────────────────────────────────────────────────────────

/** RGB-style color values for a given LCD theme. */
export interface ThemeColors {
  /** LCD background color. */
  background: string;
  /** Dark pixel color (snake, food, text). */
  darkPixel: string;
  /** Slightly lighter shade for subtle grid/effects. */
  lightPixel: string;
  /** Shadow/glow color for LCD effect. */
  shadow: string;
}

// ─── Menu ────────────────────────────────────────────────────────────────────

/** Items available in the Nokia-style menu. */
export const MenuItem = {
  NEW_GAME: 'NEW_GAME',
  GAME_MODE: 'GAME_MODE',
  DIFFICULTY: 'DIFFICULTY',
  SOUND: 'SOUND',
  THEME: 'THEME',
  LEADERBOARD: 'LEADERBOARD',
  ACHIEVEMENTS: 'ACHIEVEMENTS',
  AI_MODE: 'AI_MODE',
  REPLAY: 'REPLAY',
} as const;
export type MenuItem = (typeof MenuItem)[keyof typeof MenuItem];
