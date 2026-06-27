/**
 * Tests for collision detection.
 */

import { describe, it, expect } from 'vitest';
import {
  checkWallCollision,
  checkSelfCollision,
  checkFoodCollision,
  checkAllCollisions,
} from '../game/collision';
import { GameMode } from '../game/types';

describe('Collision Detection', () => {
  describe('checkWallCollision', () => {
    it('detects wall collision in CLASSIC mode (left)', () => {
      expect(checkWallCollision({ x: -1, y: 5 }, GameMode.CLASSIC)).toBe(true);
    });

    it('detects wall collision in CLASSIC mode (top)', () => {
      expect(checkWallCollision({ x: 5, y: -1 }, GameMode.CLASSIC)).toBe(true);
    });

    it('detects wall collision in CLASSIC mode (right)', () => {
      expect(checkWallCollision({ x: 20, y: 5 }, GameMode.CLASSIC)).toBe(true);
    });

    it('detects wall collision in CLASSIC mode (bottom)', () => {
      expect(checkWallCollision({ x: 5, y: 15 }, GameMode.CLASSIC)).toBe(true);
    });

    it('no collision for valid position in CLASSIC mode', () => {
      expect(checkWallCollision({ x: 10, y: 7 }, GameMode.CLASSIC)).toBe(false);
    });

    it('never collides in WRAP_AROUND mode', () => {
      expect(checkWallCollision({ x: -1, y: 5 }, GameMode.WRAP_AROUND)).toBe(false);
      expect(checkWallCollision({ x: 20, y: 5 }, GameMode.WRAP_AROUND)).toBe(false);
    });
  });

  describe('checkSelfCollision', () => {
    it('detects head overlapping body segment', () => {
      const head = { x: 10, y: 7 };
      const body = [
        { x: 9, y: 7 },
        { x: 10, y: 7 }, // Same as head!
        { x: 11, y: 7 },
      ];
      expect(checkSelfCollision(head, body)).toBe(true);
    });

    it('no collision when head is not on body', () => {
      const head = { x: 10, y: 7 };
      const body = [
        { x: 9, y: 7 },
        { x: 8, y: 7 },
        { x: 7, y: 7 },
      ];
      expect(checkSelfCollision(head, body)).toBe(false);
    });

    it('handles empty body', () => {
      expect(checkSelfCollision({ x: 10, y: 7 }, [])).toBe(false);
    });
  });

  describe('checkFoodCollision', () => {
    it('detects when head is on food', () => {
      expect(checkFoodCollision({ x: 5, y: 5 }, { x: 5, y: 5 })).toBe(true);
    });

    it('no collision when head is not on food', () => {
      expect(checkFoodCollision({ x: 5, y: 5 }, { x: 6, y: 5 })).toBe(false);
    });
  });

  describe('checkAllCollisions', () => {
    it('returns combined collision result', () => {
      const head = { x: 5, y: 5 };
      const body = [{ x: 4, y: 5 }];
      const food = { x: 5, y: 5 }; // On the head

      const result = checkAllCollisions(head, body, food, GameMode.CLASSIC);
      expect(result.wall).toBe(false);
      expect(result.self).toBe(false);
      expect(result.food).toBe(true);
      expect(result.isDead).toBe(false);
    });

    it('isDead is true when wall collision occurs', () => {
      const result = checkAllCollisions(
        { x: -1, y: 5 },
        [],
        { x: 10, y: 10 },
        GameMode.CLASSIC,
      );
      expect(result.isDead).toBe(true);
      expect(result.wall).toBe(true);
    });

    it('isDead is true when self collision occurs', () => {
      const head = { x: 5, y: 5 };
      const body = [{ x: 5, y: 5 }]; // Body on same position

      const result = checkAllCollisions(head, body, { x: 10, y: 10 }, GameMode.CLASSIC);
      expect(result.isDead).toBe(true);
      expect(result.self).toBe(true);
    });
  });
});
