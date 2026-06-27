/**
 * Tests for food spawning logic.
 */

import { describe, it, expect } from 'vitest';
import { spawnFood, createRNG, generateSeed } from '../game/food';
import { GRID_WIDTH, GRID_HEIGHT, positionToIndex } from '../game/grid';

describe('Food', () => {
  describe('createRNG', () => {
    it('returns a function', () => {
      const rng = createRNG(42);
      expect(typeof rng).toBe('function');
    });

    it('produces values between 0 and 1', () => {
      const rng = createRNG(42);
      for (let i = 0; i < 100; i++) {
        const val = rng();
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(1);
      }
    });

    it('is deterministic with same seed', () => {
      const rng1 = createRNG(12345);
      const rng2 = createRNG(12345);
      for (let i = 0; i < 10; i++) {
        expect(rng1()).toBe(rng2());
      }
    });

    it('produces different sequences with different seeds', () => {
      const rng1 = createRNG(1);
      const rng2 = createRNG(2);
      const vals1 = Array.from({ length: 5 }, () => rng1());
      const vals2 = Array.from({ length: 5 }, () => rng2());
      expect(vals1).not.toEqual(vals2);
    });
  });

  describe('generateSeed', () => {
    it('returns a number', () => {
      expect(typeof generateSeed()).toBe('number');
    });

    it('returns a positive integer', () => {
      const seed = generateSeed();
      expect(seed).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(seed)).toBe(true);
    });
  });

  describe('spawnFood', () => {
    it('spawns food within grid bounds', () => {
      const snake = [{ x: 10, y: 7 }, { x: 9, y: 7 }, { x: 8, y: 7 }];
      const rng = createRNG(42);
      const food = spawnFood(snake, rng);

      expect(food).not.toBeNull();
      expect(food!.x).toBeGreaterThanOrEqual(0);
      expect(food!.x).toBeLessThan(GRID_WIDTH);
      expect(food!.y).toBeGreaterThanOrEqual(0);
      expect(food!.y).toBeLessThan(GRID_HEIGHT);
    });

    it('does not spawn food on the snake body', () => {
      const snake = [
        { x: 10, y: 7 },
        { x: 9, y: 7 },
        { x: 8, y: 7 },
      ];
      const snakeIndices = new Set(snake.map(positionToIndex));
      const rng = createRNG(42);

      // Test multiple spawns
      for (let i = 0; i < 50; i++) {
        const food = spawnFood(snake, rng);
        expect(food).not.toBeNull();
        expect(snakeIndices.has(positionToIndex(food!))).toBe(false);
      }
    });

    it('returns null when grid is completely full', () => {
      // Create a snake that fills the entire grid
      const snake = [];
      for (let y = 0; y < GRID_HEIGHT; y++) {
        for (let x = 0; x < GRID_WIDTH; x++) {
          snake.push({ x, y });
        }
      }
      const rng = createRNG(42);
      const food = spawnFood(snake, rng);
      expect(food).toBeNull();
    });

    it('always finds a position when there is at least one free cell', () => {
      // Fill all but one cell
      const snake = [];
      for (let y = 0; y < GRID_HEIGHT; y++) {
        for (let x = 0; x < GRID_WIDTH; x++) {
          if (x === 0 && y === 0) continue; // Leave one cell free
          snake.push({ x, y });
        }
      }
      const rng = createRNG(42);
      const food = spawnFood(snake, rng);
      expect(food).toEqual({ x: 0, y: 0 });
    });
  });
});
