/**
 * App.tsx — Root component for the Nokia 3310 Snake Game.
 *
 * Orchestrates game state, input handling, audio, achievements,
 * and the game loop. Delegates rendering to GameScreen and
 * controls to PhoneFrame.
 */

import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import {
  GameState,
  GameStatus,
  GameMode,
  Difficulty,
  Direction,
  LcdTheme,
  MenuItem,
} from './game/types';
import { createInitialState, gameTick, getTickRate } from './game/engine';
import { getAIDirection } from './game/ai';
import { createReplayRecorder, createReplayPlayer } from './game/replay';
import { renderGame, renderStartScreen, renderGameOverScreen, renderStartupAnimation, getThemeColors, MenuOption } from './game/renderer';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './game/grid';
import { useInputHandler } from './hooks/useInputHandler';
import { useSwipeControls } from './hooks/useSwipeControls';
import { useAudio } from './hooks/useAudio';
import { useAchievements } from './hooks/useAchievements';
import {
  getHighScore,
  setHighScore,
  addLeaderboardEntry,
  getLeaderboard,
  saveLastReplay,
  getLastReplay,
  getSettings,
  saveSettings,
  getUnlockedAchievements,
} from './utils/storage';
import { STARTUP_DURATION_MS, ACHIEVEMENT_DEFINITIONS } from './utils/constants';
import { PhoneFrame } from './components/PhoneFrame';
import { GameScreen, GameScreenHandle } from './components/GameScreen';
import { AchievementToast } from './components/AchievementToast';
import { AccessibilityInfo } from './components/AccessibilityInfo';
import './App.css';

// ─── Menu Configuration ──────────────────────────────────────────────────────

const MAIN_MENU_ITEMS: MenuItem[] = [
  MenuItem.NEW_GAME,
  MenuItem.GAME_MODE,
  MenuItem.DIFFICULTY,
  MenuItem.SOUND,
  MenuItem.THEME,
  MenuItem.AI_MODE,
  MenuItem.REPLAY,
  MenuItem.LEADERBOARD,
  MenuItem.ACHIEVEMENTS,
];

function getMenuLabel(item: MenuItem): string {
  switch (item) {
    case MenuItem.NEW_GAME: return 'NEW GAME';
    case MenuItem.GAME_MODE: return 'MODE';
    case MenuItem.DIFFICULTY: return 'DIFFICULTY';
    case MenuItem.SOUND: return 'SOUND';
    case MenuItem.THEME: return 'THEME';
    case MenuItem.LEADERBOARD: return 'SCORES';
    case MenuItem.ACHIEVEMENTS: return 'AWARDS';
    case MenuItem.AI_MODE: return 'AI PLAY';
    case MenuItem.REPLAY: return 'REPLAY';
    default: return '';
  }
}

// ─── App Component ───────────────────────────────────────────────────────────

const App: React.FC = () => {
  // ─── Settings State ──────────────────────────────────────────────
  const savedSettings = useMemo(() => getSettings(), []);
  const [mode, setMode] = useState<GameMode>(savedSettings?.mode ?? GameMode.CLASSIC);
  const [difficulty, setDifficulty] = useState<Difficulty>(savedSettings?.difficulty ?? Difficulty.NORMAL);
  const [soundEnabled, setSoundEnabled] = useState(savedSettings?.soundEnabled ?? true);
  const [theme, setTheme] = useState<LcdTheme>(savedSettings?.theme ?? LcdTheme.GREEN);
  const [aiEnabled, setAiEnabled] = useState(savedSettings?.aiEnabled ?? false);

  // ─── Game State ──────────────────────────────────────────────────
  const [gameState, setGameState] = useState<GameState>(() => ({
    snake: [{ x: 10, y: 7 }],
    direction: Direction.RIGHT,
    nextDirection: Direction.RIGHT,
    food: { x: 15, y: 7 },
    score: 0,
    highScore: getHighScore(),
    level: 1,
    foodEaten: 0,
    status: GameStatus.STARTUP,
    mode,
    difficulty,
    aiEnabled,
    soundEnabled,
    theme,
    tickCount: 0,
  }));

  // Internal engine state (with RNG) — kept in ref for performance
  const engineStateRef = useRef<ReturnType<typeof createInitialState> | null>(null);
  const directionQueueRef = useRef<Direction[]>([]);
  const replayRecorderRef = useRef<ReturnType<typeof createReplayRecorder> | null>(null);
  const replayPlayerRef = useRef<ReturnType<typeof createReplayPlayer> | null>(null);

  // ─── Screen state ────────────────────────────────────────────────
  const [menuIndex, setMenuIndex] = useState(0);
  const [showingSubmenu, setShowingSubmenu] = useState<string | null>(null);
  const [submenuIndex, setSubmenuIndex] = useState(0);
  const [startupProgress, setStartupProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const gameScreenRef = useRef<GameScreenHandle>(null);

  // ─── Hooks ───────────────────────────────────────────────────────
  const audio = useAudio(soundEnabled);
  const { activeToast, dismissToast, checkAchievements } = useAchievements();

  // ─── Canvas Rendering ────────────────────────────────────────────
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Get canvas context helper
  const getCtx = useCallback((): CanvasRenderingContext2D | null => {
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.imageSmoothingEnabled = false;
    return ctx;
  }, []);

  // ─── Startup Animation ──────────────────────────────────────────
  useEffect(() => {
    if (gameState.status !== GameStatus.STARTUP) return;

    audio.initAudio();
    const startTime = Date.now();

    // Play startup sound after a brief delay
    const soundTimeout = setTimeout(() => {
      audio.playStartup();
    }, 500);

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / STARTUP_DURATION_MS, 1);
      setStartupProgress(progress);

      // Render startup animation
      const ctx = getCtx();
      if (ctx) {
        renderStartupAnimation(ctx, theme, progress);
      }

      if (progress >= 1) {
        clearInterval(interval);
        // Transition to start screen
        setGameState(prev => ({ ...prev, status: GameStatus.MENU }));
        setStartupProgress(0);
      }
    }, 1000 / 30); // 30 FPS for startup animation

    return () => {
      clearInterval(interval);
      clearTimeout(soundTimeout);
    };
  }, [gameState.status === GameStatus.STARTUP]);

  // ─── Menu Rendering ─────────────────────────────────────────────
  useEffect(() => {
    if (gameState.status !== GameStatus.MENU) return;

    const renderMenuFrame = () => {
      const ctx = getCtx();
      if (!ctx) return;

      const colors = getThemeColors(theme);
      let options: MenuOption[];
      let title: string;
      let selectedIdx: number;

      if (showingSubmenu === 'leaderboard') {
        title = 'LEADERBOARD';
        const board = getLeaderboard();
        options = board.length > 0
          ? board.map((e, i) => ({ label: `${i + 1}.${e.score}`, value: `L${e.level}` }))
          : [{ label: 'NO SCORES YET' }];
        selectedIdx = 0;
      } else if (showingSubmenu === 'achievements') {
        title = 'ACHIEVEMENTS';
        const unlocked = getUnlockedAchievements();
        options = ACHIEVEMENT_DEFINITIONS.map(a => ({
          label: `${a.icon}${a.name}`,
          value: unlocked[a.id] ? 'YES' : 'NO',
        }));
        selectedIdx = submenuIndex;
      } else if (showingSubmenu === 'mode') {
        title = 'GAME MODE';
        options = [
          { label: 'CLASSIC', value: mode === GameMode.CLASSIC ? '<' : '' },
          { label: 'WRAP AROUND', value: mode === GameMode.WRAP_AROUND ? '<' : '' },
        ];
        selectedIdx = submenuIndex;
      } else if (showingSubmenu === 'difficulty') {
        title = 'DIFFICULTY';
        options = [
          { label: 'EASY', value: difficulty === Difficulty.EASY ? '<' : '' },
          { label: 'NORMAL', value: difficulty === Difficulty.NORMAL ? '<' : '' },
          { label: 'HARD', value: difficulty === Difficulty.HARD ? '<' : '' },
        ];
        selectedIdx = submenuIndex;
      } else if (showingSubmenu === 'theme') {
        title = 'LCD THEME';
        options = [
          { label: 'GREEN', value: theme === LcdTheme.GREEN ? '<' : '' },
          { label: 'AMBER', value: theme === LcdTheme.AMBER ? '<' : '' },
          { label: 'GREY', value: theme === LcdTheme.GREY ? '<' : '' },
        ];
        selectedIdx = submenuIndex;
      } else {
        // Main menu
        title = 'SNAKE';
        options = MAIN_MENU_ITEMS.map(item => {
          let value = '';
          switch (item) {
            case MenuItem.GAME_MODE:
              value = mode === GameMode.CLASSIC ? 'CLS' : 'WRP';
              break;
            case MenuItem.DIFFICULTY:
              value = difficulty === Difficulty.EASY ? 'EZ' :
                      difficulty === Difficulty.NORMAL ? 'NRM' : 'HRD';
              break;
            case MenuItem.SOUND:
              value = soundEnabled ? 'ON' : 'OFF';
              break;
            case MenuItem.THEME:
              value = theme === LcdTheme.GREEN ? 'GRN' :
                      theme === LcdTheme.AMBER ? 'AMB' : 'GRY';
              break;
            case MenuItem.AI_MODE:
              value = aiEnabled ? 'ON' : 'OFF';
              break;
          }
          return { label: getMenuLabel(item), value };
        });
        selectedIdx = menuIndex;
      }

      // Import and call renderMenu
      import('./game/renderer').then(({ renderMenu: rm }) => {
        rm(ctx, title, options, selectedIdx, colors);
      });
    };

    renderMenuFrame();
  }, [gameState.status, menuIndex, showingSubmenu, submenuIndex, mode, difficulty, soundEnabled, theme, aiEnabled]);

  // ─── Game Over & Start Screen Rendering ──────────────────────────
  useEffect(() => {
    if (gameState.status !== GameStatus.GAME_OVER &&
        gameState.status !== GameStatus.MENU) return;

    if (gameState.status === GameStatus.GAME_OVER) {
      const tickInterval = setInterval(() => {
        setGameState(prev => ({ ...prev, tickCount: prev.tickCount + 1 }));
        const ctx = getCtx();
        if (ctx) {
          const colors = getThemeColors(theme);
          renderGameOverScreen(ctx, gameState, colors, gameState.tickCount);
        }
      }, 100);
      return () => clearInterval(tickInterval);
    }
  }, [gameState.status, gameState.tickCount]);

  // ─── Save Settings ──────────────────────────────────────────────
  useEffect(() => {
    saveSettings({ mode, difficulty, soundEnabled, theme, aiEnabled });
  }, [mode, difficulty, soundEnabled, theme, aiEnabled]);

  // ─── Start New Game ─────────────────────────────────────────────
  const startNewGame = useCallback(() => {
    const highScore = getHighScore();
    const newState = createInitialState(mode, difficulty, highScore);
    engineStateRef.current = newState;
    directionQueueRef.current = [];

    // Set up replay recorder
    replayRecorderRef.current = createReplayRecorder(mode, difficulty, newState._seed);
    replayPlayerRef.current = null;

    setGameState({
      snake: newState.snake,
      direction: newState.direction,
      nextDirection: newState.nextDirection,
      food: newState.food,
      score: newState.score,
      highScore: newState.highScore,
      level: newState.level,
      foodEaten: newState.foodEaten,
      status: newState.status,
      mode: newState.mode,
      difficulty: newState.difficulty,
      aiEnabled,
      soundEnabled,
      theme,
      tickCount: 0,
    });

    audio.initAudio();
  }, [mode, difficulty, aiEnabled, soundEnabled, theme, audio]);

  // ─── Start Replay ──────────────────────────────────────────────
  const startReplay = useCallback(() => {
    const replayData = getLastReplay();
    if (!replayData) return;

    const highScore = getHighScore();
    const newState = createInitialState(replayData.mode, replayData.difficulty, highScore, replayData.seed);
    engineStateRef.current = newState;
    directionQueueRef.current = [];
    replayRecorderRef.current = null;
    replayPlayerRef.current = createReplayPlayer(replayData);

    setGameState({
      snake: newState.snake,
      direction: newState.direction,
      nextDirection: newState.nextDirection,
      food: newState.food,
      score: newState.score,
      highScore: newState.highScore,
      level: newState.level,
      foodEaten: newState.foodEaten,
      status: GameStatus.REPLAYING,
      mode: newState.mode,
      difficulty: newState.difficulty,
      aiEnabled: false,
      soundEnabled,
      theme,
      tickCount: 0,
    });
  }, [soundEnabled, theme]);

  // ─── Game Tick ──────────────────────────────────────────────────
  const performTick = useCallback(() => {
    if (!engineStateRef.current) return;
    const engine = engineStateRef.current;

    // Get direction input
    let inputDir: Direction | null = null;

    if (gameState.status === GameStatus.REPLAYING && replayPlayerRef.current) {
      // Replay mode: get direction from replay data
      inputDir = replayPlayerRef.current.getDirectionAtTick(engine.tickCount);
      if (replayPlayerRef.current.isFinished) {
        setGameState(prev => ({ ...prev, status: GameStatus.GAME_OVER }));
        return;
      }
    } else if (aiEnabled && gameState.status === GameStatus.PLAYING) {
      // AI mode: compute direction
      inputDir = getAIDirection(engine);
    } else {
      // Human input: dequeue from direction buffer
      inputDir = directionQueueRef.current.shift() ?? null;
    }

    // Record replay frame
    if (replayRecorderRef.current && inputDir) {
      replayRecorderRef.current.record(engine.tickCount, inputDir);
    }

    // Advance game state
    const [nextEngine, events] = gameTick(engine, inputDir);
    engineStateRef.current = nextEngine;

    // Play sounds
    if (events.ate) audio.playEat();
    if (events.levelUp) audio.playLevelUp();
    if (events.died) {
      audio.playDie();

      // Save high score
      setHighScore(nextEngine.score);

      // Save leaderboard entry
      addLeaderboardEntry({
        score: nextEngine.score,
        level: nextEngine.level,
        mode: nextEngine.mode,
        difficulty: nextEngine.difficulty,
        foodEaten: nextEngine.foodEaten,
        date: new Date().toISOString(),
      });

      // Save replay
      if (replayRecorderRef.current) {
        const replayData = replayRecorderRef.current.finalize(nextEngine.score);
        saveLastReplay(replayData);
      }
    }

    // Update React state
    setGameState(prev => ({
      ...prev,
      snake: nextEngine.snake,
      direction: nextEngine.direction,
      nextDirection: nextEngine.nextDirection,
      food: nextEngine.food,
      score: nextEngine.score,
      highScore: nextEngine.highScore,
      level: nextEngine.level,
      foodEaten: nextEngine.foodEaten,
      status: nextEngine.status,
      tickCount: nextEngine.tickCount,
    }));

    // Check achievements on game over
    if (events.died) {
      checkAchievements(nextEngine);
    }
  }, [gameState.status, aiEnabled, audio, checkAchievements]);

  // ─── Game Loop ─────────────────────────────────────────────────
  const isPlaying = gameState.status === GameStatus.PLAYING ||
                    gameState.status === GameStatus.REPLAYING;

  useEffect(() => {
    if (!isPlaying) return;

    const tickRate = getTickRate(gameState.level, gameState.difficulty);

    const tickInterval = setInterval(() => {
      performTick();
    }, tickRate);

    return () => clearInterval(tickInterval);
  }, [isPlaying, gameState.level, gameState.difficulty, performTick]);

  // ─── Render Loop (60 FPS) ──────────────────────────────────────
  useEffect(() => {
    if (!isPlaying) return;

    let rafId: number;
    const renderLoop = () => {
      const ctx = getCtx();
      if (ctx && engineStateRef.current) {
        renderGame(ctx, {
          ...gameState,
          snake: engineStateRef.current.snake,
          food: engineStateRef.current.food,
          score: engineStateRef.current.score,
          level: engineStateRef.current.level,
          tickCount: engineStateRef.current.tickCount,
        });
      }
      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, gameState.theme, getCtx]);

  // ─── Input Handling ────────────────────────────────────────────
  const handleDirection = useCallback((dir: Direction) => {
    if (gameState.status === GameStatus.PLAYING) {
      // Buffer up to 2 directions ahead
      if (directionQueueRef.current.length < 2) {
        directionQueueRef.current.push(dir);
      }
    } else if (gameState.status === GameStatus.MENU) {
      if (showingSubmenu) {
        // Navigate submenus
        if (dir === Direction.UP) {
          setSubmenuIndex(prev => Math.max(0, prev - 1));
          audio.playMenuSelect();
        } else if (dir === Direction.DOWN) {
          setSubmenuIndex(prev => prev + 1); // Will be clamped in render
          audio.playMenuSelect();
        }
      } else {
        // Navigate main menu
        if (dir === Direction.UP) {
          setMenuIndex(prev => Math.max(0, prev - 1));
          audio.playMenuSelect();
        } else if (dir === Direction.DOWN) {
          setMenuIndex(prev => Math.min(MAIN_MENU_ITEMS.length - 1, prev + 1));
          audio.playMenuSelect();
        }
      }
    }
  }, [gameState.status, showingSubmenu, audio]);

  const handleEnter = useCallback(() => {
    audio.initAudio();

    switch (gameState.status) {
      case GameStatus.STARTUP:
        setGameState(prev => ({ ...prev, status: GameStatus.MENU }));
        break;

      case GameStatus.MENU:
        if (showingSubmenu) {
          // Handle submenu selection
          if (showingSubmenu === 'mode') {
            const modes = [GameMode.CLASSIC, GameMode.WRAP_AROUND];
            setMode(modes[submenuIndex] ?? GameMode.CLASSIC);
            audio.playMenuSelect();
          } else if (showingSubmenu === 'difficulty') {
            const diffs = [Difficulty.EASY, Difficulty.NORMAL, Difficulty.HARD];
            setDifficulty(diffs[submenuIndex] ?? Difficulty.NORMAL);
            audio.playMenuSelect();
          } else if (showingSubmenu === 'theme') {
            const themes = [LcdTheme.GREEN, LcdTheme.AMBER, LcdTheme.GREY];
            setTheme(themes[submenuIndex] ?? LcdTheme.GREEN);
            audio.playMenuSelect();
          }
          setShowingSubmenu(null);
          setSubmenuIndex(0);
        } else {
          // Handle main menu selection
          const selectedItem = MAIN_MENU_ITEMS[menuIndex];
          audio.playMenuSelect();

          switch (selectedItem) {
            case MenuItem.NEW_GAME:
              startNewGame();
              break;
            case MenuItem.GAME_MODE:
              setShowingSubmenu('mode');
              setSubmenuIndex(mode === GameMode.CLASSIC ? 0 : 1);
              break;
            case MenuItem.DIFFICULTY:
              setShowingSubmenu('difficulty');
              setSubmenuIndex(
                difficulty === Difficulty.EASY ? 0 :
                difficulty === Difficulty.NORMAL ? 1 : 2
              );
              break;
            case MenuItem.SOUND:
              setSoundEnabled(prev => !prev);
              break;
            case MenuItem.THEME:
              setShowingSubmenu('theme');
              setSubmenuIndex(
                theme === LcdTheme.GREEN ? 0 :
                theme === LcdTheme.AMBER ? 1 : 2
              );
              break;
            case MenuItem.AI_MODE:
              setAiEnabled(prev => !prev);
              break;
            case MenuItem.REPLAY:
              startReplay();
              break;
            case MenuItem.LEADERBOARD:
              setShowingSubmenu('leaderboard');
              break;
            case MenuItem.ACHIEVEMENTS:
              setShowingSubmenu('achievements');
              break;
          }
        }
        break;

      case GameStatus.GAME_OVER:
        startNewGame();
        break;
    }
  }, [gameState.status, menuIndex, showingSubmenu, submenuIndex, mode, difficulty, theme, startNewGame, startReplay, audio]);

  const handlePause = useCallback(() => {
    if (gameState.status === GameStatus.PLAYING) {
      setGameState(prev => ({ ...prev, status: GameStatus.PAUSED }));
      // Render pause overlay immediately
      const ctx = getCtx();
      if (ctx) {
        const colors = getThemeColors(theme);
        renderGame(ctx, { ...gameState, status: GameStatus.PAUSED });
      }
    } else if (gameState.status === GameStatus.PAUSED) {
      setGameState(prev => ({ ...prev, status: GameStatus.PLAYING }));
    }
  }, [gameState.status, theme, getCtx]);

  const handleEscape = useCallback(() => {
    if (showingSubmenu) {
      setShowingSubmenu(null);
      setSubmenuIndex(0);
      audio.playMenuSelect();
    } else if (gameState.status === GameStatus.PLAYING) {
      handlePause();
    } else if (gameState.status === GameStatus.PAUSED) {
      handlePause();
    } else if (gameState.status === GameStatus.REPLAYING) {
      setGameState(prev => ({ ...prev, status: GameStatus.MENU }));
    }
  }, [gameState.status, showingSubmenu, handlePause, audio]);

  const handleMenuToggle = useCallback(() => {
    if (gameState.status === GameStatus.PLAYING) {
      handlePause();
    } else if (gameState.status === GameStatus.PAUSED ||
               gameState.status === GameStatus.GAME_OVER ||
               gameState.status === GameStatus.REPLAYING) {
      setGameState(prev => ({ ...prev, status: GameStatus.MENU }));
      setShowingSubmenu(null);
      setMenuIndex(0);
    }
  }, [gameState.status, handlePause]);

  // ─── Keyboard + Gamepad Input ──────────────────────────────────
  useInputHandler(
    {
      onDirection: handleDirection,
      onEnter: handleEnter,
      onPause: handlePause,
      onEscape: handleEscape,
    },
    true,
  );

  // ─── Touch Swipe Controls ─────────────────────────────────────
  useSwipeControls({
    elementRef: containerRef,
    onSwipe: handleDirection,
    enabled: gameState.status === GameStatus.PLAYING,
  });

  // ─── CSS Theme Variables ───────────────────────────────────────
  const themeColors = getThemeColors(theme);
  const themeStyle = {
    '--lcd-bg': themeColors.background,
    '--lcd-dark': themeColors.darkPixel,
    '--lcd-light': themeColors.lightPixel,
    '--lcd-shadow': themeColors.shadow,
  } as React.CSSProperties;

  // ─── Render ────────────────────────────────────────────────────
  return (
    <div className="app" style={themeStyle} ref={containerRef}>
      <h1 className="sr-only">Nokia 3310 Snake Game</h1>

      <PhoneFrame
        onDirection={handleDirection}
        onEnter={handleEnter}
        onPause={handlePause}
        onMenuToggle={handleMenuToggle}
        gameStatus={gameState.status}
        mode={mode}
        difficulty={difficulty}
        soundEnabled={soundEnabled}
        theme={theme}
      >
        <GameScreen
          ref={gameScreenRef}
          gameState={gameState}
          startupProgress={startupProgress}
        />
      </PhoneFrame>

      {/* Status bar below phone */}
      <div className="status-bar" aria-hidden="true">
        <span className="status-item">
          {gameState.status === GameStatus.PLAYING ? '🎮 Playing' :
           gameState.status === GameStatus.PAUSED ? '⏸ Paused' :
           gameState.status === GameStatus.GAME_OVER ? '💀 Game Over' :
           gameState.status === GameStatus.REPLAYING ? '📼 Replay' :
           '🐍 Snake'}
        </span>
        {gameState.status === GameStatus.PLAYING && (
          <>
            <span className="status-item">Score: {gameState.score}</span>
            <span className="status-item">Level: {gameState.level}</span>
            <span className="status-item">Best: {gameState.highScore}</span>
          </>
        )}
      </div>

      {/* Controls hint */}
      <div className="controls-hint" aria-hidden="true">
        <span>↑↓←→ / WASD: Move</span>
        <span>Space: Pause</span>
        <span>Enter: Start/Select</span>
        <span>Esc: Back</span>
      </div>

      {/* Achievement toast */}
      <AchievementToast
        achievement={activeToast}
        onDismiss={dismissToast}
      />

      {/* Accessibility info */}
      <AccessibilityInfo gameState={gameState} />
    </div>
  );
};

export default App;
