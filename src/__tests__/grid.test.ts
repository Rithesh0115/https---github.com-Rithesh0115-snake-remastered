/**
 * Tests for grid utility functions.
 */

import { describe, it, expect } from 'vitest';
import {
  positionToIndex,
  indexToPosition,
  isValidPosition,
  arePositionsEqual,
  getGridCenter,
  getTotalCells,
  GRID_WIDTH,
  GRID_HEIGHT,
} from '../game/grid';

describe('Grid Utilities', () => {
  describe('positionToIndex', () => {
    it('converts (0,0) to index 0', () => {
      expect(positionToIndex({ x: 0, y: 0 })).toBe(0);
    });

    it('converts (1,0) to index 1', () => {
      expect(positionToIndex({ x: 1, y: 0 })).toBe(1);
    });

    it('converts (0,1) to index equal to grid width', () => {
      expect(positionToIndex({ x: 0, y: 1 })).toBe(GRID_WIDTH);
    });

    it('converts last cell correctly', () => {
      expect(positionToIndex({ x: GRID_WIDTH - 1, y: GRID_HEIGHT - 1 }))
        .toBe(GRID_WIDTH * GRID_HEIGHT - 1);
    });
  });

  describe('indexToPosition', () => {
    it('converts index 0 to (0,0)', () => {
      expect(indexToPosition(0)).toEqual({ x: 0, y: 0 });
    });

    it('is inverse of positionToIndex', () => {
      const pos = { x: 5, y: 7 };
      expect(indexToPosition(positionToIndex(pos))).toEqual(pos);
    });
  });

  describe('isValidPosition', () => {
    it('returns true for position within bounds', () => {
      expect(isValidPosition({ x: 5, y: 5 })).toBe(true);
    });

    it('returns true for origin', () => {
      expect(isValidPosition({ x: 0, y: 0 })).toBe(true);
    });

    it('returns true for max corner', () => {
      expect(isValidPosition({ x: GRID_WIDTH - 1, y: GRID_HEIGHT - 1 })).toBe(true);
    });

    it('returns false for negative x', () => {
      expect(isValidPosition({ x: -1, y: 0 })).toBe(false);
    });

    it('returns false for negative y', () => {
      expect(isValidPosition({ x: 0, y: -1 })).toBe(false);
    });

    it('returns false for x out of bounds', () => {
      expect(isValidPosition({ x: GRID_WIDTH, y: 0 })).toBe(false);
    });

    it('returns false for y out of bounds', () => {
      expect(isValidPosition({ x: 0, y: GRID_HEIGHT })).toBe(false);
    });
  });

  describe('arePositionsEqual', () => {
    it('returns true for same position', () => {
      expect(arePositionsEqual({ x: 3, y: 4 }, { x: 3, y: 4 })).toBe(true);
    });

    it('returns false for different positions', () => {
      expect(arePositionsEqual({ x: 3, y: 4 }, { x: 3, y: 5 })).toBe(false);
    });
  });

  describe('getGridCenter', () => {
    it('returns the center of the grid', () => {
      const center = getGridCenter();
      expect(center.x).toBe(Math.floor(GRID_WIDTH / 2));
      expect(center.y).toBe(Math.floor(GRID_HEIGHT / 2));
    });
  });

  describe('getTotalCells', () => {
    it('returns the total number of cells', () => {
      expect(getTotalCells()).toBe(GRID_WIDTH * GRID_HEIGHT);
    });
  });
});
