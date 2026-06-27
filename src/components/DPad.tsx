/**
 * DPad component — on-screen directional pad for mobile controls.
 *
 * Renders a cross-shaped D-pad with touch-friendly hit areas.
 * Provides visual press feedback and fires direction callbacks.
 */

import React, { useCallback, useState } from 'react';
import { Direction } from '../game/types';

interface DPadProps {
  onDirection: (direction: Direction) => void;
  disabled?: boolean;
}

/**
 * Cross-shaped directional pad component.
 * Each direction button has a minimum 44px touch target.
 */
export const DPad: React.FC<DPadProps> = ({ onDirection, disabled = false }) => {
  const [pressed, setPressed] = useState<Direction | null>(null);

  const handlePress = useCallback(
    (dir: Direction) => {
      if (disabled) return;
      setPressed(dir);
      onDirection(dir);
      // Clear visual feedback after brief delay
      setTimeout(() => setPressed(null), 100);
    },
    [onDirection, disabled],
  );

  const handleTouchStart = useCallback(
    (dir: Direction) => (e: React.TouchEvent) => {
      e.preventDefault(); // Prevent double-fire on mobile
      handlePress(dir);
    },
    [handlePress],
  );

  return (
    <div className="dpad-container" role="group" aria-label="Directional pad">
      {/* UP button */}
      <button
        className={`dpad-btn dpad-up ${pressed === Direction.UP ? 'dpad-pressed' : ''}`}
        onClick={() => handlePress(Direction.UP)}
        onTouchStart={handleTouchStart(Direction.UP)}
        disabled={disabled}
        aria-label="Move up"
        id="dpad-up"
      >
        <span className="dpad-arrow">▲</span>
      </button>

      {/* Middle row: LEFT, CENTER, RIGHT */}
      <div className="dpad-middle">
        <button
          className={`dpad-btn dpad-left ${pressed === Direction.LEFT ? 'dpad-pressed' : ''}`}
          onClick={() => handlePress(Direction.LEFT)}
          onTouchStart={handleTouchStart(Direction.LEFT)}
          disabled={disabled}
          aria-label="Move left"
          id="dpad-left"
        >
          <span className="dpad-arrow">◄</span>
        </button>

        <div className="dpad-center" aria-hidden="true">
          <div className="dpad-center-dot" />
        </div>

        <button
          className={`dpad-btn dpad-right ${pressed === Direction.RIGHT ? 'dpad-pressed' : ''}`}
          onClick={() => handlePress(Direction.RIGHT)}
          onTouchStart={handleTouchStart(Direction.RIGHT)}
          disabled={disabled}
          aria-label="Move right"
          id="dpad-right"
        >
          <span className="dpad-arrow">►</span>
        </button>
      </div>

      {/* DOWN button */}
      <button
        className={`dpad-btn dpad-down ${pressed === Direction.DOWN ? 'dpad-pressed' : ''}`}
        onClick={() => handlePress(Direction.DOWN)}
        onTouchStart={handleTouchStart(Direction.DOWN)}
        disabled={disabled}
        aria-label="Move down"
        id="dpad-down"
      >
        <span className="dpad-arrow">▼</span>
      </button>
    </div>
  );
};
