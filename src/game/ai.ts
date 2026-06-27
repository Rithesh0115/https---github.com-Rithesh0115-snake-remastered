/**
 * AI autoplay module for the Nokia Snake game.
 *
 * Uses a greedy BFS pathfinding approach to navigate toward food
 * while avoiding collisions. Falls back to survival mode when
 * no direct path to food exists.
 */

import { Direction, GameMode, GameState, Position } from './types';
import { GRID_WIDTH, GRID_HEIGHT, arePositionsEqual, positionToIndex, isValidPosition } from './grid';
import { getNextHead } from './snake';

// ─── Direction Helpers ───────────────────────────────────────────────────────

const ALL_DIRECTIONS: Direction[] = [
  Direction.UP,
  Direction.DOWN,
  Direction.LEFT,
  Direction.RIGHT,
];

/**
 * Get the opposite direction.
 */
function oppositeDirection(dir: Direction): Direction {
  switch (dir) {
    case Direction.UP: return Direction.DOWN;
    case Direction.DOWN: return Direction.UP;
    case Direction.LEFT: return Direction.RIGHT;
    case Direction.RIGHT: return Direction.LEFT;
  }
}

// ─── BFS Pathfinding ─────────────────────────────────────────────────────────

/**
 * Find the shortest path from head to food using BFS.
 * Returns the first direction to take, or null if no path exists.
 */
function bfsPathToFood(
  head: Position,
  food: Position,
  snakeSet: Set<number>,
  mode: GameMode,
  currentDirection: Direction,
): Direction | null {
  interface BfsNode {
    pos: Position;
    firstDir: Direction;
  }

  const visited = new Set<number>();
  visited.add(positionToIndex(head));

  const queue: BfsNode[] = [];

  // Enqueue all valid neighbor directions (exclude opposite of current)
  for (const dir of ALL_DIRECTIONS) {
    if (dir === oppositeDirection(currentDirection)) continue;

    const next = getNextHead(head, dir, mode);

    // Check bounds in classic mode
    if (mode === GameMode.CLASSIC && !isValidPosition(next)) continue;

    const idx = positionToIndex(next);
    if (snakeSet.has(idx) || visited.has(idx)) continue;

    // Found food immediately!
    if (arePositionsEqual(next, food)) {
      return dir;
    }

    visited.add(idx);
    queue.push({ pos: next, firstDir: dir });
  }

  // BFS expansion
  while (queue.length > 0) {
    const node = queue.shift()!;

    for (const dir of ALL_DIRECTIONS) {
      const next = getNextHead(node.pos, dir, mode);

      if (mode === GameMode.CLASSIC && !isValidPosition(next)) continue;

      const idx = positionToIndex(next);
      if (snakeSet.has(idx) || visited.has(idx)) continue;

      if (arePositionsEqual(next, food)) {
        return node.firstDir;
      }

      visited.add(idx);
      queue.push({ pos: next, firstDir: node.firstDir });

      // Limit search depth to prevent hanging
      if (visited.size > GRID_WIDTH * GRID_HEIGHT) {
        break;
      }
    }
  }

  return null; // No path found
}

// ─── Survival Mode ───────────────────────────────────────────────────────────

/**
 * When no path to food exists, pick the safest direction
 * (the one with the most reachable free cells).
 */
function survivalDirection(
  head: Position,
  snakeSet: Set<number>,
  mode: GameMode,
  currentDirection: Direction,
): Direction {
  let bestDir = currentDirection;
  let bestSpace = -1;

  for (const dir of ALL_DIRECTIONS) {
    if (dir === oppositeDirection(currentDirection)) continue;

    const next = getNextHead(head, dir, mode);

    if (mode === GameMode.CLASSIC && !isValidPosition(next)) continue;

    const idx = positionToIndex(next);
    if (snakeSet.has(idx)) continue;

    // Count reachable cells from this direction (flood fill)
    const space = countReachable(next, snakeSet, mode);
    if (space > bestSpace) {
      bestSpace = space;
      bestDir = dir;
    }
  }

  return bestDir;
}

/**
 * Count how many cells are reachable via flood fill from a position.
 * Limited to prevent excessive computation.
 */
function countReachable(
  start: Position,
  snakeSet: Set<number>,
  mode: GameMode,
): number {
  const visited = new Set<number>();
  const stack: Position[] = [start];
  const limit = 100; // Don't count more than 100 cells

  while (stack.length > 0 && visited.size < limit) {
    const pos = stack.pop()!;
    const idx = positionToIndex(pos);

    if (visited.has(idx) || snakeSet.has(idx)) continue;
    if (mode === GameMode.CLASSIC && !isValidPosition(pos)) continue;

    visited.add(idx);

    for (const dir of ALL_DIRECTIONS) {
      const next = getNextHead(pos, dir, mode);
      if (!visited.has(positionToIndex(next))) {
        stack.push(next);
      }
    }
  }

  return visited.size;
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Compute the next direction for the AI to move.
 *
 * Strategy:
 * 1. Try BFS to find shortest path to food
 * 2. If no path, use survival mode (maximize free space)
 *
 * @param state - Current game state
 * @returns The direction the AI should move
 */
export function getAIDirection(state: GameState): Direction {
  // Build a set of snake body positions for O(1) lookup
  // Exclude the tail tip since it will move away
  const snakeSet = new Set<number>();
  for (let i = 1; i < state.snake.length - 1; i++) {
    snakeSet.add(positionToIndex(state.snake[i]));
  }

  const head = state.snake[0];

  // Try BFS pathfinding to food
  const pathDir = bfsPathToFood(
    head,
    state.food,
    snakeSet,
    state.mode,
    state.direction,
  );

  if (pathDir !== null) {
    return pathDir;
  }

  // No path to food — survival mode
  return survivalDirection(head, snakeSet, state.mode, state.direction);
}
