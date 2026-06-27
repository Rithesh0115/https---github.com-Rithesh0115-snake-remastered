/**
 * GameScreen — The canvas-based game display.
 *
 * Manages the HTML5 Canvas and delegates rendering to the renderer module.
 * Handles screen state transitions (start, playing, paused, game over, menu).
 */

import React, { useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { GameState, GameStatus, LcdTheme } from '../game/types';
import {
  renderGame,
  renderStartScreen,
  renderGameOverScreen,
  renderStartupAnimation,
  renderMenu,
  getThemeColors,
  MenuOption,
} from '../game/renderer';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../game/grid';

interface GameScreenProps {
  gameState: GameState;
  menuOptions?: MenuOption[];
  menuTitle?: string;
  menuSelectedIndex?: number;
  startupProgress?: number;
}

export interface GameScreenHandle {
  getCanvas: () => HTMLCanvasElement | null;
}

/**
 * The main game display canvas component.
 * Renders at the logical resolution (160×120) and is CSS-scaled.
 */
export const GameScreen = forwardRef<GameScreenHandle, GameScreenProps>(
  ({ gameState, menuOptions, menuTitle, menuSelectedIndex, startupProgress }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animTickRef = useRef(0);

    useImperativeHandle(ref, () => ({
      getCanvas: () => canvasRef.current,
    }));

    // Animate tick counter for blinking effects on non-playing screens
    useEffect(() => {
      const interval = setInterval(() => {
        animTickRef.current += 1;
        // Force re-render for blinking animations
        renderFrame();
      }, 100);
      return () => clearInterval(interval);
    });

    const renderFrame = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Disable image smoothing for crisp pixels
      ctx.imageSmoothingEnabled = false;

      const colors = getThemeColors(gameState.theme);

      switch (gameState.status) {
        case GameStatus.STARTUP:
          renderStartupAnimation(ctx, gameState.theme, startupProgress ?? 0);
          break;

        case GameStatus.MENU:
          if (menuOptions && menuTitle != null && menuSelectedIndex != null) {
            renderMenu(ctx, menuTitle, menuOptions, menuSelectedIndex, colors);
          }
          break;

        case GameStatus.PLAYING:
        case GameStatus.PAUSED:
        case GameStatus.REPLAYING:
          renderGame(ctx, gameState);
          break;

        case GameStatus.GAME_OVER:
          renderGameOverScreen(ctx, gameState, colors, animTickRef.current);
          break;

        default:
          renderStartScreen(ctx, gameState.theme, animTickRef.current);
      }
    }, [gameState, menuOptions, menuTitle, menuSelectedIndex, startupProgress]);

    // Render on state change
    useEffect(() => {
      renderFrame();
    }, [renderFrame]);

    return (
      <div className="game-screen-container">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="game-canvas"
          aria-label="Snake game display"
          role="img"
          id="game-canvas"
        />
        {/* LCD overlay effects */}
        <div className="lcd-overlay" aria-hidden="true" />
        <div className="lcd-scanlines" aria-hidden="true" />
      </div>
    );
  }
);

GameScreen.displayName = 'GameScreen';
