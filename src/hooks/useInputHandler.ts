/**
 * Input handler hook for keyboard, gamepad, and D-pad controls.
 *
 * Merges all input sources into a single direction queue.
 * Prevents buffering more than 2 moves ahead to keep controls responsive.
 */

import { useEffect, useCallback, useRef } from 'react';
import { Direction } from '../game/types';
import { MAX_INPUT_BUFFER } from '../utils/constants';

/** Actions that can be triggered by input. */
export interface InputActions {
  onDirection: (dir: Direction) => void;
  onEnter: () => void;
  onPause: () => void;
  onEscape: () => void;
}

/**
 * Maps keyboard keys to game directions.
 */
const KEY_DIRECTION_MAP: Record<string, Direction> = {
  ArrowUp: Direction.UP,
  ArrowDown: Direction.DOWN,
  ArrowLeft: Direction.LEFT,
  ArrowRight: Direction.RIGHT,
  w: Direction.UP,
  W: Direction.UP,
  a: Direction.LEFT,
  A: Direction.LEFT,
  s: Direction.DOWN,
  S: Direction.DOWN,
  d: Direction.RIGHT,
  D: Direction.RIGHT,
};

/**
 * Hook that listens for keyboard input and gamepad polling.
 *
 * @param actions - Callbacks for each input type
 * @param enabled - Whether to listen for input
 */
export function useInputHandler(
  actions: InputActions,
  enabled: boolean = true,
): void {
  const actionsRef = useRef(actions);
  const inputBufferRef = useRef<Direction[]>([]);
  const gamepadRafRef = useRef<number>(0);
  const lastGamepadDirRef = useRef<Direction | null>(null);

  useEffect(() => {
    actionsRef.current = actions;
  }, [actions]);

  // ─── Keyboard Handler ──────────────────────────────────────────────

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!enabled) return;

    // Direction keys
    const direction = KEY_DIRECTION_MAP[e.key];
    if (direction) {
      e.preventDefault();
      if (inputBufferRef.current.length < MAX_INPUT_BUFFER) {
        inputBufferRef.current.push(direction);
        actionsRef.current.onDirection(direction);
      }
      return;
    }

    // Action keys
    switch (e.key) {
      case 'Enter':
        e.preventDefault();
        actionsRef.current.onEnter();
        break;
      case ' ':
        e.preventDefault();
        actionsRef.current.onPause();
        break;
      case 'Escape':
        e.preventDefault();
        actionsRef.current.onEscape();
        break;
    }
  }, [enabled]);

  // ─── Gamepad Polling ───────────────────────────────────────────────

  const pollGamepad = useCallback(() => {
    if (!enabled) return;

    const gamepads = navigator.getGamepads?.();
    if (!gamepads) return;

    for (const gamepad of gamepads) {
      if (!gamepad) continue;

      // D-pad buttons (standard mapping)
      let dir: Direction | null = null;

      if (gamepad.buttons[12]?.pressed) dir = Direction.UP;
      else if (gamepad.buttons[13]?.pressed) dir = Direction.DOWN;
      else if (gamepad.buttons[14]?.pressed) dir = Direction.LEFT;
      else if (gamepad.buttons[15]?.pressed) dir = Direction.RIGHT;

      // Left stick
      if (!dir) {
        const threshold = 0.5;
        if (gamepad.axes[1] < -threshold) dir = Direction.UP;
        else if (gamepad.axes[1] > threshold) dir = Direction.DOWN;
        else if (gamepad.axes[0] < -threshold) dir = Direction.LEFT;
        else if (gamepad.axes[0] > threshold) dir = Direction.RIGHT;
      }

      // Only fire on direction change to prevent spamming
      if (dir && dir !== lastGamepadDirRef.current) {
        lastGamepadDirRef.current = dir;
        actionsRef.current.onDirection(dir);
      } else if (!dir) {
        lastGamepadDirRef.current = null;
      }

      // A button = Enter, B button = Pause
      if (gamepad.buttons[0]?.pressed) {
        actionsRef.current.onEnter();
      }
      if (gamepad.buttons[1]?.pressed) {
        actionsRef.current.onPause();
      }

      break; // Only use first connected gamepad
    }

    gamepadRafRef.current = requestAnimationFrame(pollGamepad);
  }, [enabled]);

  // ─── Effect Setup ──────────────────────────────────────────────────

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener('keydown', handleKeyDown);

    // Start gamepad polling
    gamepadRafRef.current = requestAnimationFrame(pollGamepad);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      cancelAnimationFrame(gamepadRafRef.current);
    };
  }, [enabled, handleKeyDown, pollGamepad]);

  // Clear input buffer periodically
  useEffect(() => {
    const interval = setInterval(() => {
      inputBufferRef.current = [];
    }, 100);
    return () => clearInterval(interval);
  }, []);
}

/**
 * Consume a direction from the D-pad component.
 * This is called directly from the DPad's onClick/onTouch handlers.
 */
export function emitDirection(
  actions: InputActions,
  direction: Direction,
): void {
  actions.onDirection(direction);
}
