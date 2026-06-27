/**
 * Food spawning logic for the Nokia Snake game.
 *
 * Food is placed randomly on the grid in a cell not occupied by the snake.
 * A seeded PRNG is used so replays can be deterministic.
 */

import { Position } from './types';
import { GRID_WIDTH, GRID_HEIGHT, positionToIndex } from './grid';

// ─── Seeded Random Number Generator ──────────────────────────────────────────

/**
 * Simple mulberry32 PRNG — fast, deterministic, good distribution.
 * Returns a function that produces random numbers in [0, 1).
 */
export function createRNG(seed: number): () => number {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Generate a random seed for a new game. */
export function generateSeed(): number {
  return Math.floor(Math.random() * 2147483647);
}

// ─── Food Spawning ───────────────────────────────────────────────────────────

/**
 * Spawn food at a random position not occupied by the snake.
 *
 * Strategy: Build a set of occupied cells, then pick randomly from
 * the remaining free cells. This guarantees O(n) time and always
 * finds a valid position (unless the snake fills the entire grid).
 *
 * @param snake - Current snake positions
 * @param random - Seeded RNG function (for deterministic replay)
 * @returns A valid food position, or null if the grid is full
 */
export function spawnFood(
  snake: Position[],
  random: () => number,
): Position | null {
  // Build set of occupied cell indices for O(1) lookup
  const occupied = new Set<number>();
  for (const segment of snake) {
    occupied.add(positionToIndex(segment));
  }

  // Collect all free cells
  const freeCells: Position[] = [];
  for (let y = 0; y < GRID_HEIGHT; y++) {
    for (let x = 0; x < GRID_WIDTH; x++) {
      const index = y * GRID_WIDTH + x;
      if (!occupied.has(index)) {
        freeCells.push({ x, y });
      }
    }
  }

  // No free cells — snake has won!
  if (freeCells.length === 0) {
    return null;
  }

  // Pick a random free cell
  const randomIndex = Math.floor(random() * freeCells.length);
  return freeCells[randomIndex];
}
