/**
 * Tests for snake movement and direction logic.
 */

import { describe, it, expect } from 'vitest';
import {
  createSnake,
  moveSnake,
  getNextHead,
  isOppositeDirection,
  resolveDirection,
} from '../game/snake';
import { Direction, GameMode } from '../game/types';
import { GRID_WIDTH, GRID_HEIGHT, getGridCenter } from '../game/grid';

describe('Snake', () => {
  describe('createSnake', () => {
    it('creates a snake with 3 segments', () => {
      const snake = createSnake();
      expect(snake).toHaveLength(3);
    });

    it('head is at grid center', () => {
      const snake = createSnake();
      const center = getGridCenter();
      expect(snake[0]).toEqual(center);
    });

    it('body trails to the left of head', () => {
      const snake = createSnake();
      expect(snake[1].x).toBe(snake[0].x - 1);
      expect(snake[1].y).toBe(snake[0].y);
      expect(snake[2].x).toBe(snake[0].x - 2);
      expect(snake[2].y).toBe(snake[0].y);
    });
  });

  describe('getNextHead', () => {
    const head = { x: 10, y: 7 };

    it('moves up correctly', () => {
      expect(getNextHead(head, Direction.UP, GameMode.CLASSIC))
        .toEqual({ x: 10, y: 6 });
    });

    it('moves down correctly', () => {
      expect(getNextHead(head, Direction.DOWN, GameMode.CLASSIC))
        .toEqual({ x: 10, y: 8 });
    });

    it('moves left correctly', () => {
      expect(getNextHead(head, Direction.LEFT, GameMode.CLASSIC))
        .toEqual({ x: 9, y: 7 });
    });

    it('moves right correctly', () => {
      expect(getNextHead(head, Direction.RIGHT, GameMode.CLASSIC))
        .toEqual({ x: 11, y: 7 });
    });

    it('wraps around left edge in WRAP_AROUND mode', () => {
      const edgeHead = { x: 0, y: 7 };
      expect(getNextHead(edgeHead, Direction.LEFT, GameMode.WRAP_AROUND))
        .toEqual({ x: GRID_WIDTH - 1, y: 7 });
    });

    it('wraps around right edge in WRAP_AROUND mode', () => {
      const edgeHead = { x: GRID_WIDTH - 1, y: 7 };
      expect(getNextHead(edgeHead, Direction.RIGHT, GameMode.WRAP_AROUND))
        .toEqual({ x: 0, y: 7 });
    });

    it('wraps around top edge in WRAP_AROUND mode', () => {
      const edgeHead = { x: 10, y: 0 };
      expect(getNextHead(edgeHead, Direction.UP, GameMode.WRAP_AROUND))
        .toEqual({ x: 10, y: GRID_HEIGHT - 1 });
    });

    it('wraps around bottom edge in WRAP_AROUND mode', () => {
      const edgeHead = { x: 10, y: GRID_HEIGHT - 1 };
      expect(getNextHead(edgeHead, Direction.DOWN, GameMode.WRAP_AROUND))
        .toEqual({ x: 10, y: 0 });
    });

    it('does NOT wrap in CLASSIC mode', () => {
      const edgeHead = { x: 0, y: 0 };
      const result = getNextHead(edgeHead, Direction.LEFT, GameMode.CLASSIC);
      expect(result.x).toBe(-1); // Out of bounds
    });
  });

  describe('moveSnake', () => {
    it('moves snake forward without growing', () => {
      const snake = [
        { x: 10, y: 7 },
        { x: 9, y: 7 },
        { x: 8, y: 7 },
      ];
      const moved = moveSnake(snake, Direction.RIGHT, false, GameMode.CLASSIC);
      expect(moved).toHaveLength(3);
      expect(moved[0]).toEqual({ x: 11, y: 7 }); // New head
      expect(moved[1]).toEqual({ x: 10, y: 7 }); // Old head
      expect(moved[2]).toEqual({ x: 9, y: 7 });  // Old body (tail removed)
    });

    it('grows snake when eating', () => {
      const snake = [
        { x: 10, y: 7 },
        { x: 9, y: 7 },
        { x: 8, y: 7 },
      ];
      const moved = moveSnake(snake, Direction.RIGHT, true, GameMode.CLASSIC);
      expect(moved).toHaveLength(4); // Grew by 1
      expect(moved[0]).toEqual({ x: 11, y: 7 }); // New head
    });
  });

  describe('isOppositeDirection', () => {
    it('UP and DOWN are opposite', () => {
      expect(isOppositeDirection(Direction.UP, Direction.DOWN)).toBe(true);
    });

    it('LEFT and RIGHT are opposite', () => {
      expect(isOppositeDirection(Direction.LEFT, Direction.RIGHT)).toBe(true);
    });

    it('UP and LEFT are NOT opposite', () => {
      expect(isOppositeDirection(Direction.UP, Direction.LEFT)).toBe(false);
    });

    it('same direction is NOT opposite', () => {
      expect(isOppositeDirection(Direction.UP, Direction.UP)).toBe(false);
    });
  });

  describe('resolveDirection', () => {
    it('allows perpendicular direction change', () => {
      expect(resolveDirection(Direction.RIGHT, Direction.UP)).toBe(Direction.UP);
    });

    it('blocks opposite direction (reversal)', () => {
      expect(resolveDirection(Direction.RIGHT, Direction.LEFT)).toBe(Direction.RIGHT);
    });

    it('allows same direction', () => {
      expect(resolveDirection(Direction.UP, Direction.UP)).toBe(Direction.UP);
    });
  });
});
