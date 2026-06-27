/**
 * Game constants for the Nokia Snake game.
 * Centralized configuration values used across the application.
 */

import { LcdTheme, ThemeColors, Difficulty, AchievementId, Achievement } from '../game/types';

// ─── Grid Constants ──────────────────────────────────────────────────────────

export const GRID_WIDTH = 20;
export const GRID_HEIGHT = 15;
export const CELL_SIZE = 8;

// ─── Canvas Constants ────────────────────────────────────────────────────────

/** The canvas is rendered at 2× for crisp pixels on high-DPI displays. */
export const CANVAS_SCALE = 2;
export const CANVAS_WIDTH = GRID_WIDTH * CELL_SIZE;
export const CANVAS_HEIGHT = GRID_HEIGHT * CELL_SIZE;

// ─── Speed Constants ─────────────────────────────────────────────────────────

export const FOOD_PER_LEVEL = 5;
export const BASE_POINTS = 10;

/** Minimum swipe distance in pixels for touch controls. */
export const MIN_SWIPE_DISTANCE = 30;

/** Maximum moves buffered ahead. */
export const MAX_INPUT_BUFFER = 2;

// ─── Animation Constants ────────────────────────────────────────────────────

/** Duration of the Nokia startup animation in ms. */
export const STARTUP_DURATION_MS = 2500;

/** Duration for achievement toast display in ms. */
export const ACHIEVEMENT_TOAST_DURATION_MS = 3000;

// ─── Theme Colors ────────────────────────────────────────────────────────────

export const THEME_COLORS: Record<LcdTheme, ThemeColors> = {
  [LcdTheme.GREEN]: {
    background: '#9bbc0f',
    darkPixel: '#0f380f',
    lightPixel: '#8bac0f',
    shadow: '#306230',
  },
  [LcdTheme.AMBER]: {
    background: '#ffb000',
    darkPixel: '#4a2800',
    lightPixel: '#e6a000',
    shadow: '#7a4400',
  },
  [LcdTheme.GREY]: {
    background: '#c7c7c7',
    darkPixel: '#1a1a1a',
    lightPixel: '#b0b0b0',
    shadow: '#555555',
  },
};

// ─── Storage Keys ────────────────────────────────────────────────────────────

export const STORAGE_KEYS = {
  HIGH_SCORE: 'nokia_snake_high_score',
  SETTINGS: 'nokia_snake_settings',
  LEADERBOARD: 'nokia_snake_leaderboard',
  ACHIEVEMENTS: 'nokia_snake_achievements',
  TOTAL_FOOD: 'nokia_snake_total_food',
  REPLAY: 'nokia_snake_last_replay',
} as const;

// ─── Leaderboard ─────────────────────────────────────────────────────────────

export const MAX_LEADERBOARD_ENTRIES = 10;

// ─── Achievements ────────────────────────────────────────────────────────────

export const ACHIEVEMENT_DEFINITIONS: Achievement[] = [
  {
    id: AchievementId.FIRST_GAME,
    name: 'First Bite',
    description: 'Complete your first game',
    icon: '🐍',
    unlockedAt: null,
  },
  {
    id: AchievementId.FOOD_100,
    name: 'Hungry Snake',
    description: 'Eat 100 food items total',
    icon: '🍎',
    unlockedAt: null,
  },
  {
    id: AchievementId.FOOD_500,
    name: 'Insatiable',
    description: 'Eat 500 food items total',
    icon: '🏆',
    unlockedAt: null,
  },
  {
    id: AchievementId.NO_WALL,
    name: 'Boundary Breaker',
    description: 'Score 200+ in Wrap Around mode',
    icon: '🌀',
    unlockedAt: null,
  },
  {
    id: AchievementId.SPEED_MASTER,
    name: 'Speed Demon',
    description: 'Reach level 10 on Hard difficulty',
    icon: '⚡',
    unlockedAt: null,
  },
];

// ─── Difficulty Labels ───────────────────────────────────────────────────────

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  [Difficulty.EASY]: 'EASY',
  [Difficulty.NORMAL]: 'NORMAL',
  [Difficulty.HARD]: 'HARD',
};
