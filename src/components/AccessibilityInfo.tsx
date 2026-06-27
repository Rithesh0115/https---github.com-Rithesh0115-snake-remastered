/**
 * AccessibilityInfo — ARIA live region for screen reader announcements.
 * Announces score changes, game state, and important events.
 */

import React from 'react';
import { GameState, GameStatus } from '../game/types';

interface AccessibilityInfoProps {
  gameState: GameState;
}

export const AccessibilityInfo: React.FC<AccessibilityInfoProps> = ({ gameState }) => {
  const getStatusText = (): string => {
    switch (gameState.status) {
      case GameStatus.STARTUP:
        return 'Nokia Snake game loading';
      case GameStatus.MENU:
        return 'Main menu. Use arrow keys to navigate, Enter to select.';
      case GameStatus.PLAYING:
        return `Playing. Score: ${gameState.score}. Level: ${gameState.level}. Press Space to pause.`;
      case GameStatus.PAUSED:
        return 'Game paused. Press Space to resume.';
      case GameStatus.GAME_OVER:
        return `Game over. Final score: ${gameState.score}. Level: ${gameState.level}. Press Enter to restart.`;
      case GameStatus.REPLAYING:
        return 'Watching replay.';
      default:
        return '';
    }
  };

  return (
    <div className="sr-only" aria-live="polite" aria-atomic="true" role="status">
      {getStatusText()}
    </div>
  );
};
