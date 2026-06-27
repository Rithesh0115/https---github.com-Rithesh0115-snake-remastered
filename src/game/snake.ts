/**
 * Snake data structure and movement logic.
 *
 * The snake is represented as an ordered array of grid positions,
 * where index 0 is the head. All functions are pure — they return
 * new arrays instead of mutating in place.
 */

import { Direction, GameMode, Position } from './types';
import { GRID_WIDTH, GRID_HEIGHT, getGridCenter } from './grid';

// ─── Direction Vectors ───────────────────────────────────────────────────────

/** Maps each direction to its (dx, dy) movement vector. */
const DIRECTION_VECTORS: Record<Direction, Position> = {
  [Direction.UP]:    { x:  0, y: -1 },
  [Direction.DOWN]:  { x:  0, y:  1 },
  [Direction.LEFT]:  { x: -1, y:  0 },
  [Direction.RIGHT]: { x:  1, y:  0 },
};

/** Opposite direction lookup — used to prevent instant reversals. */
const OPPOSITE_DIRECTION: Record<Direction, Direction> = {
  [Direction.UP]:    Direction.DOWN,
  [Direction.DOWN]:  Direction.UP,
  [Direction.LEFT]:  Direction.RIGHT,
  [Direction.RIGHT]: Direction.LEFT,
};

// ─── Snake Creation ──────────────────────────────────────────────────────────

/**
 * Create a new snake at the center of the grid.
 * The snake starts 3 segments long, moving RIGHT.
 * Body trails behind the head to the left.
 */
export function createSnake(): Position[] {
  const center = getGridCenter();
  return [
    { x: center.x,     y: center.y },  // head
    { x: center.x - 1, y: center.y },  // body
    { x: center.x - 2, y: center.y },  // tail
  ];
}

// ─── Movement ────────────────────────────────────────────────────────────────

/**
 * Calculate the next head position given the current head, direction,
 * and game mode (for wall wrapping).
 */
export function getNextHead(
  head: Position,
  direction: Direction,
  mode: GameMode,
): Position {
  const delta = DIRECTION_VECTORS[direction];
  let newX = head.x + delta.x;
  let newY = head.y + delta.y;

  // In WRAP_AROUND mode, wrap coordinates around grid edges
  if (mode === GameMode.WRAP_AROUND) {
    if (newX < 0) newX = GRID_WIDTH - 1;
    else if (newX >= GRID_WIDTH) newX = 0;
    if (newY < 0) newY = GRID_HEIGHT - 1;
    else if (newY >= GRID_HEIGHT) newY = 0;
  }

  return { x: newX, y: newY };
}

/**
 * Move the snake one step in the given direction.
 *
 * @param snake  - Current snake segments (head first)
 * @param direction - Direction to move
 * @param grow  - If true, don't remove the tail (snake grows by 1)
 * @param mode  - Game mode (affects wrapping behavior)
 * @returns New snake array with updated positions
 */
export function moveSnake(
  snake: Position[],
  direction: Direction,
  grow: boolean,
  mode: GameMode,
): Position[] {
  const newHead = getNextHead(snake[0], direction, mode);

  // Prepend new head, optionally keep the tail
  const newSnake = [newHead, ...snake];
  if (!grow) {
    newSnake.pop(); // Remove tail — snake stays same length
  }

  return newSnake;
}

// ─── Direction Validation ────────────────────────────────────────────────────

/**
 * Check if a new direction is the exact opposite of the current one.
 * This prevents the snake from reversing into itself.
 */
export function isOppositeDirection(current: Direction, next: Direction): boolean {
  return OPPOSITE_DIRECTION[current] === next;
}

/**
 * Validate and resolve a direction change.
 * Returns the new direction if valid, or the current direction if the
 * requested change would be an instant reversal.
 */
export function resolveDirection(current: Direction, requested: Direction): Direction {
  if (isOppositeDirection(current, requested)) {
    return current; // Ignore the reversal
  }
  return requested;
}
