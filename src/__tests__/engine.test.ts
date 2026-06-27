/**
 * Tests for the core game engine (state transitions, scoring, speed).
 */

import { describe, it, expect } from 'vitest';
import { createInitialState, gameTick, getTickRate } from '../game/engine';
import { Direction, GameMode, Difficulty, GameStatus } from '../game/types';

describe('Game Engine', () => {
  describe('createInitialState', () => {
    it('creates a valid initial state', () => {
      const state = createInitialState(GameMode.CLASSIC, Difficulty.NORMAL, 0);
      expect(state.snake).toHaveLength(3);
      expect(state.direction).toBe(Direction.RIGHT);
      expect(state.score).toBe(0);
      expect(state.level).toBe(1);
      expect(state.foodEaten).toBe(0);
      expect(state.status).toBe(GameStatus.PLAYING);
      expect(state.mode).toBe(GameMode.CLASSIC);
      expect(state.difficulty).toBe(Difficulty.NORMAL);
    });

    it('preserves high score', () => {
      const state = createInitialState(GameMode.CLASSIC, Difficulty.NORMAL, 500);
      expect(state.highScore).toBe(500);
    });

    it('uses deterministic RNG with provided seed', () => {
      const state1 = createInitialState(GameMode.CLASSIC, Difficulty.NORMAL, 0, 42);
      const state2 = createInitialState(GameMode.CLASSIC, Difficulty.NORMAL, 0, 42);
      expect(state1.food).toEqual(state2.food);
    });
  });

  describe('gameTick', () => {
    it('moves snake forward each tick', () => {
      const state = createInitialState(GameMode.CLASSIC, Difficulty.NORMAL, 0, 42);
      const headBefore = state.snake[0];

      const [nextState] = gameTick(state, null);
      const headAfter = nextState.snake[0];

      // Moving right, x should increase by 1
      expect(headAfter.x).toBe(headBefore.x + 1);
      expect(headAfter.y).toBe(headBefore.y);
    });

    it('changes direction on input', () => {
      const state = createInitialState(GameMode.CLASSIC, Difficulty.NORMAL, 0, 42);
      const [nextState] = gameTick(state, Direction.DOWN);
      expect(nextState.direction).toBe(Direction.DOWN);
    });

    it('ignores opposite direction (prevents reversal)', () => {
      const state = createInitialState(GameMode.CLASSIC, Difficulty.NORMAL, 0, 42);
      // Starting direction is RIGHT, so LEFT should be ignored
      const [nextState] = gameTick(state, Direction.LEFT);
      expect(nextState.direction).toBe(Direction.RIGHT);
    });

    it('increments tick count', () => {
      const state = createInitialState(GameMode.CLASSIC, Difficulty.NORMAL, 0, 42);
      const [nextState] = gameTick(state, null);
      expect(nextState.tickCount).toBe(state.tickCount + 1);
    });

    it('does not tick when status is not PLAYING', () => {
      const state = createInitialState(GameMode.CLASSIC, Difficulty.NORMAL, 0, 42);
      const pausedState = { ...state, status: GameStatus.PAUSED };
      const [nextState, events] = gameTick(pausedState, Direction.DOWN);
      // State should be unchanged
      expect(nextState.snake).toEqual(pausedState.snake);
      expect(events.ate).toBe(false);
      expect(events.died).toBe(false);
    });

    it('detects wall collision in CLASSIC mode', () => {
      const state = createInitialState(GameMode.CLASSIC, Difficulty.NORMAL, 0, 42);
      // Move snake to the right edge
      let current = state;
      for (let i = 0; i < 20; i++) {
        const [next] = gameTick(current, null);
        current = next;
        if (current.status === GameStatus.GAME_OVER) break;
      }
      // Snake should eventually hit the wall
      expect(current.status).toBe(GameStatus.GAME_OVER);
    });

    it('scores points when eating food', () => {
      const state = createInitialState(GameMode.CLASSIC, Difficulty.NORMAL, 0, 42);
      // Find the food and navigate the snake towards it
      // Manually place food directly in front of the snake
      const modifiedState = {
        ...state,
        food: { x: state.snake[0].x + 1, y: state.snake[0].y },
      };

      const [nextState, events] = gameTick(modifiedState, null);
      expect(events.ate).toBe(true);
      expect(nextState.score).toBeGreaterThan(0);
      expect(nextState.foodEaten).toBe(1);
      expect(nextState.snake.length).toBe(state.snake.length + 1);
    });

    it('levels up every 5 food items', () => {
      let state = createInitialState(GameMode.CLASSIC, Difficulty.NORMAL, 0, 42);
      // Simulate eating 5 food items
      state = { ...state, foodEaten: 4, level: 1 };
      const modifiedState = {
        ...state,
        food: { x: state.snake[0].x + 1, y: state.snake[0].y },
      };

      const [nextState, events] = gameTick(modifiedState, null);
      expect(events.ate).toBe(true);
      expect(events.levelUp).toBe(true);
      expect(nextState.level).toBe(2);
    });

    it('updates high score when beating it', () => {
      const state = createInitialState(GameMode.CLASSIC, Difficulty.NORMAL, 50, 42);
      const modifiedState = {
        ...state,
        score: 60, // Above high score
        food: { x: state.snake[0].x + 1, y: state.snake[0].y },
      };

      const [nextState] = gameTick(modifiedState, null);
      expect(nextState.highScore).toBeGreaterThanOrEqual(60);
    });
  });

  describe('getTickRate', () => {
    it('returns correct starting rate for EASY', () => {
      expect(getTickRate(1, Difficulty.EASY)).toBe(250);
    });

    it('returns correct starting rate for NORMAL', () => {
      expect(getTickRate(1, Difficulty.NORMAL)).toBe(200);
    });

    it('returns correct starting rate for HARD', () => {
      expect(getTickRate(1, Difficulty.HARD)).toBe(150);
    });

    it('decreases rate with level', () => {
      const rate1 = getTickRate(1, Difficulty.NORMAL);
      const rate5 = getTickRate(5, Difficulty.NORMAL);
      expect(rate5).toBeLessThan(rate1);
    });

    it('never goes below minimum', () => {
      const rate = getTickRate(100, Difficulty.HARD);
      expect(rate).toBeGreaterThanOrEqual(50);
    });

    it('EASY minimum is 100ms', () => {
      expect(getTickRate(100, Difficulty.EASY)).toBe(100);
    });

    it('NORMAL minimum is 80ms', () => {
      expect(getTickRate(100, Difficulty.NORMAL)).toBe(80);
    });
  });
});
