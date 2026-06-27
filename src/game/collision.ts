/**
 * Collision detection for the Nokia Snake game.
 *
 * All functions are pure predicates — they take positions and return booleans.
 */

import { GameMode, Position } from './types';
import { GRID_WIDTH, GRID_HEIGHT, isValidPosition, arePositionsEqual } from './grid';

// ─── Wall Collision ──────────────────────────────────────────────────────────

/**
 * Check if a position has collided with the grid boundary.
 *
 * In CLASSIC mode, going out of bounds is a collision.
 * In WRAP_AROUND mode, this never triggers because coordinates
 * are wrapped before reaching this check.
 */
export function checkWallCollision(
  position: Position,
  mode: GameMode,
): boolean {
  if (mode === GameMode.WRAP_AROUND) {
    return false; // Wrapping is handled in snake.ts getNextHead()
  }
  return !isValidPosition(position);
}

// ─── Self Collision ──────────────────────────────────────────────────────────

/**
 * Check if the snake's head overlaps any of its body segments.
 *
 * @param head - The snake's head position (index 0)
 * @param body - The rest of the snake (index 1+)
 */
export function checkSelfCollision(
  head: Position,
  body: Position[],
): boolean {
  return body.some(segment => arePositionsEqual(head, segment));
}

// ─── Food Collision ──────────────────────────────────────────────────────────

/**
 * Check if the snake's head is on the food position.
 */
export function checkFoodCollision(
  head: Position,
  food: Position,
): boolean {
  return arePositionsEqual(head, food);
}

// ─── Combined Collision Check ────────────────────────────────────────────────

/** Result of a full collision check. */
export interface CollisionResult {
  /** Snake hit a wall (CLASSIC mode only). */
  wall: boolean;
  /** Snake hit its own body. */
  self: boolean;
  /** Snake head is on food. */
  food: boolean;
  /** Any fatal collision occurred. */
  isDead: boolean;
}

/**
 * Perform all collision checks at once.
 *
 * @param head - New head position after movement
 * @param body - Snake body segments (excluding the new head)
 * @param food - Current food position
 * @param mode - Game mode (CLASSIC or WRAP_AROUND)
 */
export function checkAllCollisions(
  head: Position,
  body: Position[],
  food: Position,
  mode: GameMode,
): CollisionResult {
  const wall = checkWallCollision(head, mode);
  const self = checkSelfCollision(head, body);
  const foodHit = checkFoodCollision(head, food);

  return {
    wall,
    self,
    food: foodHit,
    isDead: wall || self,
  };
}
