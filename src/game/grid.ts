/**
 * Grid constants and coordinate helpers for the Nokia Snake game.
 *
 * The game grid is 20 cells wide × 15 cells tall, matching the
 * approximate proportions of the Nokia 3310 display. Each cell is
 * rendered as an 8×8 pixel block on the canvas, giving us a
 * 160×120 logical resolution that is CSS-scaled to fill the phone screen.
 */

import { Position } from './types';

// ─── Grid Dimensions ─────────────────────────────────────────────────────────

/** Number of cells horizontally. */
export const GRID_WIDTH = 20;

/** Number of cells vertically. */
export const GRID_HEIGHT = 15;

/** Size of each cell in canvas pixels. */
export const CELL_SIZE = 8;

/** Total canvas width in pixels. */
export const CANVAS_WIDTH = GRID_WIDTH * CELL_SIZE; // 160

/** Total canvas height in pixels. */
export const CANVAS_HEIGHT = GRID_HEIGHT * CELL_SIZE; // 120

/** Gap between pixel blocks (gives that classic LCD look). */
export const PIXEL_GAP = 1;

// ─── Coordinate Helpers ──────────────────────────────────────────────────────

/**
 * Convert a grid position to a flat array index.
 * Useful for O(1) lookups in collision sets.
 */
export function positionToIndex(pos: Position): number {
  return pos.y * GRID_WIDTH + pos.x;
}

/**
 * Convert a flat index back to a grid position.
 */
export function indexToPosition(index: number): Position {
  return {
    x: index % GRID_WIDTH,
    y: Math.floor(index / GRID_WIDTH),
  };
}

/**
 * Check if a position is within grid bounds.
 */
export function isValidPosition(pos: Position): boolean {
  return pos.x >= 0 && pos.x < GRID_WIDTH && pos.y >= 0 && pos.y < GRID_HEIGHT;
}

/**
 * Check if two positions occupy the same cell.
 */
export function arePositionsEqual(a: Position, b: Position): boolean {
  return a.x === b.x && a.y === b.y;
}

/**
 * Get the center of the grid (used for initial snake placement).
 */
export function getGridCenter(): Position {
  return {
    x: Math.floor(GRID_WIDTH / 2),
    y: Math.floor(GRID_HEIGHT / 2),
  };
}

/**
 * Get total number of cells in the grid.
 */
export function getTotalCells(): number {
  return GRID_WIDTH * GRID_HEIGHT;
}
