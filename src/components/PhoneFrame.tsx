/**
 * PhoneFrame — Realistic Nokia 3310 phone body.
 *
 * Wraps the game screen with a phone chassis, "NOKIA" branding,
 * speaker grille, keypad buttons, and the D-pad.
 */

import React from 'react';
import { Direction, GameMode, Difficulty, LcdTheme, GameStatus } from '../game/types';

interface PhoneFrameProps {
  children: React.ReactNode;
  onDirection: (dir: Direction) => void;
  onEnter: () => void;
  onPause: () => void;
  onMenuToggle: () => void;
  gameStatus: GameStatus;
  mode: GameMode;
  difficulty: Difficulty;
  soundEnabled: boolean;
  theme: LcdTheme;
}

/**
 * Nokia 3310-style phone frame component.
 * Houses the screen and provides the physical-looking controls.
 */
export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  children,
  onDirection,
  onEnter,
  onPause,
  onMenuToggle,
  gameStatus,
}) => {
  return (
    <div className="phone-frame" role="application" aria-label="Nokia 3310 Snake Game">
      {/* Top speaker grille */}
      <div className="phone-earpiece" aria-hidden="true">
        <div className="earpiece-slot" />
        <div className="earpiece-slot" />
        <div className="earpiece-slot" />
        <div className="earpiece-slot" />
        <div className="earpiece-slot" />
        <div className="earpiece-slot" />
      </div>

      {/* Nokia branding */}
      <div className="phone-brand" aria-hidden="true">NOKIA</div>

      {/* Screen area */}
      <div className="phone-screen-bezel">
        <div className="phone-screen-inner">
          {children}
        </div>
      </div>

      {/* Soft keys (Menu / Select / Back) */}
      <div className="phone-softkeys">
        <button
          className="softkey softkey-left"
          onClick={onMenuToggle}
          aria-label="Menu"
          id="btn-menu"
        >
          Menu
        </button>
        <button
          className="softkey softkey-center"
          onClick={onEnter}
          aria-label={gameStatus === GameStatus.PLAYING ? 'Select' : 'Start'}
          id="btn-select"
        >
          {gameStatus === GameStatus.GAME_OVER ? '↺' : '●'}
        </button>
        <button
          className="softkey softkey-right"
          onClick={onPause}
          aria-label={gameStatus === GameStatus.PAUSED ? 'Resume' : 'Pause'}
          id="btn-pause"
        >
          {gameStatus === GameStatus.PAUSED ? 'Play' : 'Pause'}
        </button>
      </div>

      {/* D-Pad */}
      <div className="phone-dpad-area">
        <div className="dpad-container" role="group" aria-label="Directional controls">
          <button
            className="dpad-btn dpad-up"
            onClick={() => onDirection(Direction.UP)}
            onTouchStart={(e) => { e.preventDefault(); onDirection(Direction.UP); }}
            aria-label="Move up"
            id="dpad-up"
          >
            <span className="dpad-arrow">▲</span>
          </button>
          <div className="dpad-middle">
            <button
              className="dpad-btn dpad-left"
              onClick={() => onDirection(Direction.LEFT)}
              onTouchStart={(e) => { e.preventDefault(); onDirection(Direction.LEFT); }}
              aria-label="Move left"
              id="dpad-left"
            >
              <span className="dpad-arrow">◄</span>
            </button>
            <div className="dpad-center" aria-hidden="true">
              <button
                className="dpad-btn dpad-ok"
                onClick={onEnter}
                aria-label="OK"
                id="dpad-ok"
              >
                OK
              </button>
            </div>
            <button
              className="dpad-btn dpad-right"
              onClick={() => onDirection(Direction.RIGHT)}
              onTouchStart={(e) => { e.preventDefault(); onDirection(Direction.RIGHT); }}
              aria-label="Move right"
              id="dpad-right"
            >
              <span className="dpad-arrow">►</span>
            </button>
          </div>
          <button
            className="dpad-btn dpad-down"
            onClick={() => onDirection(Direction.DOWN)}
            onTouchStart={(e) => { e.preventDefault(); onDirection(Direction.DOWN); }}
            aria-label="Move down"
            id="dpad-down"
          >
            <span className="dpad-arrow">▼</span>
          </button>
        </div>
      </div>

      {/* Number keypad (decorative) */}
      <div className="phone-keypad" aria-hidden="true">
        <div className="keypad-row">
          <div className="keypad-btn">1</div>
          <div className="keypad-btn">2<span className="keypad-sub">ABC</span></div>
          <div className="keypad-btn">3<span className="keypad-sub">DEF</span></div>
        </div>
        <div className="keypad-row">
          <div className="keypad-btn">4<span className="keypad-sub">GHI</span></div>
          <div className="keypad-btn">5<span className="keypad-sub">JKL</span></div>
          <div className="keypad-btn">6<span className="keypad-sub">MNO</span></div>
        </div>
        <div className="keypad-row">
          <div className="keypad-btn">7<span className="keypad-sub">PQRS</span></div>
          <div className="keypad-btn">8<span className="keypad-sub">TUV</span></div>
          <div className="keypad-btn">9<span className="keypad-sub">WXYZ</span></div>
        </div>
        <div className="keypad-row">
          <div className="keypad-btn">*</div>
          <div className="keypad-btn">0<span className="keypad-sub">+</span></div>
          <div className="keypad-btn">#</div>
        </div>
      </div>

      {/* Bottom of phone */}
      <div className="phone-bottom" aria-hidden="true" />
    </div>
  );
};
