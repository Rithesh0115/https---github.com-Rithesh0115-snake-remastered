/**
 * Core game engine for the Nokia Snake game.
 *
 * The engine is a pure state machine: `gameTick()` takes the current
 * state and an input direction, and returns the next state. No side
 * effects, no mutation — perfect for testing and replay.
 */

import {
  GameState,
  GameStatus,
  GameMode,
  Difficulty,
  Direction,
  LcdTheme,
  Position,
} from './types';
import { createSnake, moveSnake, getNextHead, resolveDirection } from './snake';
import { spawnFood, createRNG, generateSeed } from './food';
import { checkAllCollisions } from './collision';
import { GRID_WIDTH, GRID_HEIGHT } from './grid';

// ─── Speed Configuration ─────────────────────────────────────────────────────

/** Tick rate configuration per difficulty. */
interface SpeedConfig {
  /** Starting interval in milliseconds. */
  startMs: number;
  /** Milliseconds subtracted per level. */
  decreasePerLevel: number;
  /** Minimum interval (speed cap). */
  minMs: number;
}

const SPEED_CONFIGS: Record<Difficulty, SpeedConfig> = {
  [Difficulty.EASY]:   { startMs: 250, decreasePerLevel: 15, minMs: 100 },
  [Difficulty.NORMAL]: { startMs: 200, decreasePerLevel: 15, minMs: 80 },
  [Difficulty.HARD]:   { startMs: 150, decreasePerLevel: 15, minMs: 50 },
};

/** Food items needed to advance to the next level. */
const FOOD_PER_LEVEL = 5;

/** Points per food item = 10 × current level. */
const BASE_POINTS = 10;

// ─── State Creation ──────────────────────────────────────────────────────────

/**
 * Create a fresh game state with the given settings.
 *
 * @param mode - Game mode (CLASSIC or WRAP_AROUND)
 * @param difficulty - Difficulty level
 * @param highScore - Persisted high score to display
 * @param seed - Optional RNG seed (generated if not provided)
 */
export function createInitialState(
  mode: GameMode = GameMode.CLASSIC,
  difficulty: Difficulty = Difficulty.NORMAL,
  highScore: number = 0,
  seed?: number,
): GameState & { _rng: () => number; _seed: number } {
  const gameSeed = seed ?? generateSeed();
  const rng = createRNG(gameSeed);
  const snake = createSnake();
  const food = spawnFood(snake, rng)!;

  return {
    snake,
    direction: Direction.RIGHT,
    nextDirection: Direction.RIGHT,
    food,
    score: 0,
    highScore,
    level: 1,
    foodEaten: 0,
    status: GameStatus.PLAYING,
    mode,
    difficulty,
    aiEnabled: false,
    soundEnabled: true,
    theme: LcdTheme.GREEN,
    tickCount: 0,
    _rng: rng,
    _seed: gameSeed,
  };
}

// ─── Tick Rate ───────────────────────────────────────────────────────────────

/**
 * Get the tick interval in milliseconds for the current level and difficulty.
 */
export function getTickRate(level: number, difficulty: Difficulty): number {
  const config = SPEED_CONFIGS[difficulty];
  const rate = config.startMs - (level - 1) * config.decreasePerLevel;
  return Math.max(rate, config.minMs);
}

// ─── Game Tick ───────────────────────────────────────────────────────────────

/** Events produced by a game tick (used to trigger sounds, achievements, etc.) */
export interface TickEvents {
  ate: boolean;
  died: boolean;
  levelUp: boolean;
}

/**
 * Advance the game by one tick.
 *
 * This is the heart of the engine. It takes the current state and
 * a queued direction input, and returns the next state plus any
 * events that occurred (for sound/achievement triggers).
 *
 * @param state - Current game state (with _rng attached)
 * @param inputDirection - Direction from player input (or null for no input)
 * @returns Tuple of [nextState, events]
 */
export function gameTick(
  state: GameState & { _rng: () => number; _seed: number },
  inputDirection: Direction | null,
): [(GameState & { _rng: () => number; _seed: number }), TickEvents] {
  const events: TickEvents = { ate: false, died: false, levelUp: false };

  // Only tick when actively playing
  if (state.status !== GameStatus.PLAYING) {
    return [state, events];
  }

  // Resolve direction input (prevent 180° reversals)
  const direction = inputDirection
    ? resolveDirection(state.direction, inputDirection)
    : state.direction;

  // Move the snake (don't grow yet — check food first)
  const newHead = getNextHead(state.snake[0], direction, state.mode);

  // Check all collisions with the NEW head position
  // For self-collision, we check against the current body (before tail removal)
  // but exclude the last segment since it will move away (unless growing)
  const bodyForCollision = state.snake.slice(0, -1); // Exclude tail tip
  const collisions = checkAllCollisions(newHead, bodyForCollision, state.food, state.mode);

  // Fatal collision — game over
  if (collisions.isDead) {
    events.died = true;
    return [{
      ...state,
      direction,
      status: GameStatus.GAME_OVER,
      highScore: Math.max(state.score, state.highScore),
      tickCount: state.tickCount + 1,
    }, events];
  }

  // Move the snake (grow if eating food)
  const grow = collisions.food;
  const newSnake = moveSnake(state.snake, direction, grow, state.mode);

  // Calculate new score and level
  let newScore = state.score;
  let newFoodEaten = state.foodEaten;
  let newLevel = state.level;
  let newFood = state.food;

  if (collisions.food) {
    events.ate = true;
    newFoodEaten += 1;
    newScore += BASE_POINTS * state.level;

    // Level up every FOOD_PER_LEVEL items
    const newLevelCalc = Math.floor(newFoodEaten / FOOD_PER_LEVEL) + 1;
    if (newLevelCalc > newLevel) {
      newLevel = newLevelCalc;
      events.levelUp = true;
    }

    // Spawn new food
    const spawned = spawnFood(newSnake, state._rng);
    if (spawned) {
      newFood = spawned;
    }
    // If spawned is null, the snake fills the grid — you win!
    // We keep the old food position (it won't matter since the game effectively ends)
  }

  return [{
    ...state,
    snake: newSnake,
    direction,
    nextDirection: direction,
    food: newFood,
    score: newScore,
    foodEaten: newFoodEaten,
    level: newLevel,
    highScore: Math.max(newScore, state.highScore),
    tickCount: state.tickCount + 1,
    _rng: state._rng,
    _seed: state._seed,
  }, events];
}
