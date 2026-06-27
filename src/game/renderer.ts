/**
 * Canvas renderer for the Nokia Snake game.
 *
 * Renders the game state onto an HTML5 Canvas with authentic
 * Nokia 3310 LCD aesthetics: monochrome pixels, subtle grid lines,
 * LCD scanline effect, and pixel-style text.
 */

import { GameState, GameStatus, LcdTheme, ThemeColors, Position } from './types';
import { GRID_WIDTH, GRID_HEIGHT, CELL_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT, PIXEL_GAP } from './grid';

// ─── Theme Color Definitions ─────────────────────────────────────────────────

const THEME_COLORS: Record<LcdTheme, ThemeColors> = {
  [LcdTheme.GREEN]: {
    background: '#9bbc0f',
    darkPixel: '#0f380f',
    lightPixel: '#8bac0f',
    shadow: '#306230',
  },
  [LcdTheme.AMBER]: {
    background: '#ffb000',
    darkPixel: '#4a2800',
    lightPixel: '#e6a000',
    shadow: '#7a4400',
  },
  [LcdTheme.GREY]: {
    background: '#c7c7c7',
    darkPixel: '#1a1a1a',
    lightPixel: '#b0b0b0',
    shadow: '#555555',
  },
};

/** Get theme colors for the current LCD theme. */
export function getThemeColors(theme: LcdTheme): ThemeColors {
  return THEME_COLORS[theme];
}

// ─── Pixel Drawing Helpers ───────────────────────────────────────────────────

/**
 * Draw a single "pixel block" (filled rectangle with gap).
 * This creates the distinctive LCD dot-matrix look.
 */
function drawPixelBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(
    x * CELL_SIZE + PIXEL_GAP,
    y * CELL_SIZE + PIXEL_GAP,
    CELL_SIZE - PIXEL_GAP * 2,
    CELL_SIZE - PIXEL_GAP * 2,
  );
}

/**
 * Draw pixel-style text character by character.
 * Uses a simple 3×5 pixel font for the classic LCD look.
 */
const PIXEL_FONT: Record<string, number[][]> = {
  'S': [[1,1,1],[1,0,0],[1,1,1],[0,0,1],[1,1,1]],
  'N': [[1,0,1],[1,1,1],[1,1,1],[1,0,1],[1,0,1]],
  'A': [[0,1,0],[1,0,1],[1,1,1],[1,0,1],[1,0,1]],
  'K': [[1,0,1],[1,1,0],[1,0,0],[1,1,0],[1,0,1]],
  'E': [[1,1,1],[1,0,0],[1,1,0],[1,0,0],[1,1,1]],
  'P': [[1,1,0],[1,0,1],[1,1,0],[1,0,0],[1,0,0]],
  'R': [[1,1,0],[1,0,1],[1,1,0],[1,0,1],[1,0,1]],
  'T': [[1,1,1],[0,1,0],[0,1,0],[0,1,0],[0,1,0]],
  'O': [[0,1,0],[1,0,1],[1,0,1],[1,0,1],[0,1,0]],
  'G': [[1,1,1],[1,0,0],[1,0,1],[1,0,1],[1,1,1]],
  'M': [[1,0,1],[1,1,1],[1,1,1],[1,0,1],[1,0,1]],
  'V': [[1,0,1],[1,0,1],[1,0,1],[0,1,0],[0,1,0]],
  'C': [[1,1,1],[1,0,0],[1,0,0],[1,0,0],[1,1,1]],
  'L': [[1,0,0],[1,0,0],[1,0,0],[1,0,0],[1,1,1]],
  'D': [[1,1,0],[1,0,1],[1,0,1],[1,0,1],[1,1,0]],
  'I': [[1,1,1],[0,1,0],[0,1,0],[0,1,0],[1,1,1]],
  'U': [[1,0,1],[1,0,1],[1,0,1],[1,0,1],[1,1,1]],
  'H': [[1,0,1],[1,0,1],[1,1,1],[1,0,1],[1,0,1]],
  'W': [[1,0,1],[1,0,1],[1,1,1],[1,1,1],[1,0,1]],
  'F': [[1,1,1],[1,0,0],[1,1,0],[1,0,0],[1,0,0]],
  'Y': [[1,0,1],[1,0,1],[0,1,0],[0,1,0],[0,1,0]],
  'B': [[1,1,0],[1,0,1],[1,1,0],[1,0,1],[1,1,0]],
  'X': [[1,0,1],[1,0,1],[0,1,0],[1,0,1],[1,0,1]],
  'Z': [[1,1,1],[0,0,1],[0,1,0],[1,0,0],[1,1,1]],
  'J': [[0,0,1],[0,0,1],[0,0,1],[1,0,1],[1,1,1]],
  'Q': [[0,1,0],[1,0,1],[1,0,1],[1,1,1],[0,1,1]],
  '0': [[1,1,1],[1,0,1],[1,0,1],[1,0,1],[1,1,1]],
  '1': [[0,1,0],[1,1,0],[0,1,0],[0,1,0],[1,1,1]],
  '2': [[1,1,1],[0,0,1],[1,1,1],[1,0,0],[1,1,1]],
  '3': [[1,1,1],[0,0,1],[1,1,1],[0,0,1],[1,1,1]],
  '4': [[1,0,1],[1,0,1],[1,1,1],[0,0,1],[0,0,1]],
  '5': [[1,1,1],[1,0,0],[1,1,1],[0,0,1],[1,1,1]],
  '6': [[1,1,1],[1,0,0],[1,1,1],[1,0,1],[1,1,1]],
  '7': [[1,1,1],[0,0,1],[0,0,1],[0,0,1],[0,0,1]],
  '8': [[1,1,1],[1,0,1],[1,1,1],[1,0,1],[1,1,1]],
  '9': [[1,1,1],[1,0,1],[1,1,1],[0,0,1],[1,1,1]],
  ':': [[0],[1],[0],[1],[0]],
  ' ': [[0,0],[0,0],[0,0],[0,0],[0,0]],
  '-': [[0,0,0],[0,0,0],[1,1,1],[0,0,0],[0,0,0]],
  '>': [[1,0,0],[0,1,0],[0,0,1],[0,1,0],[1,0,0]],
  '.': [[0],[0],[0],[0],[1]],
  '!': [[1],[1],[1],[0],[1]],
};

/**
 * Draw a string of pixel text at a given position.
 *
 * @param ctx - Canvas context
 * @param text - Text to draw (uppercase only)
 * @param startX - X position in canvas pixels
 * @param startY - Y position in canvas pixels
 * @param color - Pixel color
 * @param scale - Pixel scale (default 1 = 1px per dot)
 */
export function drawPixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  startX: number,
  startY: number,
  color: string,
  scale: number = 1,
): void {
  let cursorX = startX;
  const upper = text.toUpperCase();

  for (const char of upper) {
    const glyph = PIXEL_FONT[char];
    if (!glyph) {
      cursorX += 4 * scale; // Unknown char — skip space
      continue;
    }

    ctx.fillStyle = color;
    for (let row = 0; row < glyph.length; row++) {
      for (let col = 0; col < glyph[row].length; col++) {
        if (glyph[row][col]) {
          ctx.fillRect(
            cursorX + col * scale,
            startY + row * scale,
            scale,
            scale,
          );
        }
      }
    }

    cursorX += (glyph[0].length + 1) * scale; // Advance cursor + 1px gap
  }
}

/**
 * Calculate the width of pixel text in canvas pixels.
 */
export function measurePixelText(text: string, scale: number = 1): number {
  const upper = text.toUpperCase();
  let width = 0;
  for (const char of upper) {
    const glyph = PIXEL_FONT[char];
    if (glyph) {
      width += (glyph[0].length + 1) * scale;
    } else {
      width += 4 * scale;
    }
  }
  return width - scale; // Remove trailing gap
}

// ─── Main Rendering Functions ────────────────────────────────────────────────

/**
 * Clear the canvas with the LCD background color.
 */
function clearScreen(ctx: CanvasRenderingContext2D, colors: ThemeColors): void {
  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

/**
 * Draw subtle grid lines for the LCD dot-matrix effect.
 */
function drawGrid(ctx: CanvasRenderingContext2D, colors: ThemeColors): void {
  ctx.fillStyle = colors.lightPixel;
  for (let x = 0; x < GRID_WIDTH; x++) {
    for (let y = 0; y < GRID_HEIGHT; y++) {
      ctx.globalAlpha = 0.15;
      ctx.fillRect(
        x * CELL_SIZE + PIXEL_GAP,
        y * CELL_SIZE + PIXEL_GAP,
        CELL_SIZE - PIXEL_GAP * 2,
        CELL_SIZE - PIXEL_GAP * 2,
      );
    }
  }
  ctx.globalAlpha = 1;
}

/**
 * Draw the snake on the canvas.
 * Head is slightly different from body for visual distinction.
 */
function drawSnake(
  ctx: CanvasRenderingContext2D,
  snake: Position[],
  colors: ThemeColors,
): void {
  for (let i = 0; i < snake.length; i++) {
    const segment = snake[i];
    const isHead = i === 0;

    if (isHead) {
      // Head: fully filled dark block
      ctx.fillStyle = colors.darkPixel;
      ctx.fillRect(
        segment.x * CELL_SIZE,
        segment.y * CELL_SIZE,
        CELL_SIZE,
        CELL_SIZE,
      );
    } else {
      // Body: pixel block with gap
      drawPixelBlock(ctx, segment.x, segment.y, colors.darkPixel);
    }
  }
}

/**
 * Draw the food item (small blinking square).
 */
function drawFood(
  ctx: CanvasRenderingContext2D,
  food: Position,
  colors: ThemeColors,
  tickCount: number,
): void {
  // Blink effect: visible 80% of the time
  const blinkCycle = tickCount % 10;
  if (blinkCycle >= 8) return;

  // Draw food as a slightly smaller filled block
  const inset = 1;
  ctx.fillStyle = colors.darkPixel;
  ctx.fillRect(
    food.x * CELL_SIZE + inset,
    food.y * CELL_SIZE + inset,
    CELL_SIZE - inset * 2,
    CELL_SIZE - inset * 2,
  );
}

/**
 * Draw LCD scanline overlay effect.
 * Creates horizontal lines that simulate the LCD refresh pattern.
 */
function drawScanlines(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
  for (let y = 0; y < CANVAS_HEIGHT; y += 2) {
    ctx.fillRect(0, y, CANVAS_WIDTH, 1);
  }
}

/**
 * Draw the score/level HUD at the top of the screen.
 */
function drawHUD(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  colors: ThemeColors,
): void {
  // We'll draw the HUD info in the top area
  // Score on the left, Level on the right
  const scoreText = `${state.score}`;
  const levelText = `L${state.level}`;

  drawPixelText(ctx, scoreText, 2, 1, colors.darkPixel, 1);

  const levelWidth = measurePixelText(levelText, 1);
  drawPixelText(ctx, levelText, CANVAS_WIDTH - levelWidth - 2, 1, colors.darkPixel, 1);
}

// ─── Screen Overlays ─────────────────────────────────────────────────────────

/**
 * Render the start/title screen.
 */
export function renderStartScreen(
  ctx: CanvasRenderingContext2D,
  theme: LcdTheme,
  tickCount: number,
): void {
  const colors = getThemeColors(theme);
  clearScreen(ctx, colors);
  drawGrid(ctx, colors);

  // Title: "SNAKE" in large pixel text
  const titleScale = 3;
  const titleWidth = measurePixelText('SNAKE', titleScale);
  const titleX = Math.floor((CANVAS_WIDTH - titleWidth) / 2);
  drawPixelText(ctx, 'SNAKE', titleX, 20, colors.darkPixel, titleScale);

  // Decorative snake icon below title
  const iconY = 45;
  const iconSegments = [
    { x: 7, y: iconY }, { x: 8, y: iconY }, { x: 9, y: iconY },
    { x: 10, y: iconY }, { x: 10, y: iconY + CELL_SIZE },
    { x: 10, y: iconY + CELL_SIZE * 2 },
    { x: 11, y: iconY + CELL_SIZE * 2 },
    { x: 12, y: iconY + CELL_SIZE * 2 },
  ];
  ctx.fillStyle = colors.darkPixel;
  for (const seg of iconSegments) {
    ctx.fillRect(seg.x * CELL_SIZE / 2 + 20, seg.y + 10, 4, 4);
  }

  // "PRESS ENTER" blinking text
  if (tickCount % 20 < 14) {
    const promptText = 'PRESS ENTER';
    const promptWidth = measurePixelText(promptText, 1);
    const promptX = Math.floor((CANVAS_WIDTH - promptWidth) / 2);
    drawPixelText(ctx, promptText, promptX, 90, colors.darkPixel, 1);
  }

  // "TO START" text
  if (tickCount % 20 < 14) {
    const subText = 'TO START';
    const subWidth = measurePixelText(subText, 1);
    const subX = Math.floor((CANVAS_WIDTH - subWidth) / 2);
    drawPixelText(ctx, subText, subX, 100, colors.darkPixel, 1);
  }

  drawScanlines(ctx);
}

/**
 * Render the pause overlay on top of the game.
 */
export function renderPauseOverlay(
  ctx: CanvasRenderingContext2D,
  colors: ThemeColors,
  tickCount: number,
): void {
  // Semi-transparent background
  ctx.fillStyle = colors.background;
  ctx.globalAlpha = 0.7;
  ctx.fillRect(0, 40, CANVAS_WIDTH, 40);
  ctx.globalAlpha = 1;

  // "PAUSED" blinking text
  if (tickCount % 16 < 10) {
    const text = 'PAUSED';
    const textWidth = measurePixelText(text, 2);
    const x = Math.floor((CANVAS_WIDTH - textWidth) / 2);
    drawPixelText(ctx, text, x, 50, colors.darkPixel, 2);
  }
}

/**
 * Render the game over screen.
 */
export function renderGameOverScreen(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  colors: ThemeColors,
  tickCount: number,
): void {
  clearScreen(ctx, colors);
  drawGrid(ctx, colors);

  // "GAME OVER" title
  const titleScale = 2;
  const titleText = 'GAME OVER';
  const titleWidth = measurePixelText(titleText, titleScale);
  const titleX = Math.floor((CANVAS_WIDTH - titleWidth) / 2);
  drawPixelText(ctx, titleText, titleX, 15, colors.darkPixel, titleScale);

  // Score
  const scoreText = `SCORE:${state.score}`;
  const scoreWidth = measurePixelText(scoreText, 1);
  const scoreX = Math.floor((CANVAS_WIDTH - scoreWidth) / 2);
  drawPixelText(ctx, scoreText, scoreX, 40, colors.darkPixel, 1);

  // High score
  const hiText = `BEST:${state.highScore}`;
  const hiWidth = measurePixelText(hiText, 1);
  const hiX = Math.floor((CANVAS_WIDTH - hiWidth) / 2);
  drawPixelText(ctx, hiText, hiX, 52, colors.darkPixel, 1);

  // Level
  const lvlText = `LEVEL:${state.level}`;
  const lvlWidth = measurePixelText(lvlText, 1);
  const lvlX = Math.floor((CANVAS_WIDTH - lvlWidth) / 2);
  drawPixelText(ctx, lvlText, lvlX, 64, colors.darkPixel, 1);

  // "PRESS ENTER" prompt
  if (tickCount % 20 < 14) {
    const promptText = 'PRESS ENTER';
    const promptWidth = measurePixelText(promptText, 1);
    const promptX = Math.floor((CANVAS_WIDTH - promptWidth) / 2);
    drawPixelText(ctx, promptText, promptX, 85, colors.darkPixel, 1);
  }

  if (tickCount % 20 < 14) {
    const restartText = 'TO RESTART';
    const restartWidth = measurePixelText(restartText, 1);
    const restartX = Math.floor((CANVAS_WIDTH - restartWidth) / 2);
    drawPixelText(ctx, restartText, restartX, 95, colors.darkPixel, 1);
  }

  drawScanlines(ctx);
}

// ─── Menu Rendering ──────────────────────────────────────────────────────────

/** Menu option definition for the settings menu. */
export interface MenuOption {
  label: string;
  value?: string;
}

/**
 * Render a Nokia-style menu list.
 */
export function renderMenu(
  ctx: CanvasRenderingContext2D,
  title: string,
  options: MenuOption[],
  selectedIndex: number,
  colors: ThemeColors,
): void {
  clearScreen(ctx, colors);

  // Title bar
  ctx.fillStyle = colors.darkPixel;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 9);
  drawPixelText(ctx, title, 2, 2, colors.background, 1);

  // Menu items
  const startY = 14;
  const itemHeight = 12;

  for (let i = 0; i < options.length; i++) {
    const y = startY + i * itemHeight;
    const isSelected = i === selectedIndex;

    // Highlight selected item
    if (isSelected) {
      ctx.fillStyle = colors.darkPixel;
      ctx.fillRect(0, y - 1, CANVAS_WIDTH, itemHeight);
      drawPixelText(ctx, `>${options[i].label}`, 2, y + 1, colors.background, 1);
      if (options[i].value) {
        const valWidth = measurePixelText(options[i].value!, 1);
        drawPixelText(
          ctx, options[i].value!, CANVAS_WIDTH - valWidth - 2, y + 1, colors.background, 1
        );
      }
    } else {
      drawPixelText(ctx, ` ${options[i].label}`, 2, y + 1, colors.darkPixel, 1);
      if (options[i].value) {
        const valWidth = measurePixelText(options[i].value!, 1);
        drawPixelText(
          ctx, options[i].value!, CANVAS_WIDTH - valWidth - 2, y + 1, colors.darkPixel, 1
        );
      }
    }
  }

  drawScanlines(ctx);
}

// ─── Main Game Render ────────────────────────────────────────────────────────

/**
 * Render the active game state to the canvas.
 * Called every animation frame (60 FPS).
 */
export function renderGame(
  ctx: CanvasRenderingContext2D,
  state: GameState,
): void {
  const colors = getThemeColors(state.theme);

  // Clear and draw background
  clearScreen(ctx, colors);
  drawGrid(ctx, colors);

  // Draw game elements
  drawFood(ctx, state.food, colors, state.tickCount);
  drawSnake(ctx, state.snake, colors);

  // Draw HUD
  drawHUD(ctx, state, colors);

  // Pause overlay
  if (state.status === GameStatus.PAUSED) {
    renderPauseOverlay(ctx, colors, state.tickCount);
  }

  // LCD scanline effect
  drawScanlines(ctx);
}

// ─── Nokia Startup Animation ─────────────────────────────────────────────────

/**
 * Render the Nokia startup animation frame.
 *
 * @param progress - Animation progress from 0 to 1
 */
export function renderStartupAnimation(
  ctx: CanvasRenderingContext2D,
  theme: LcdTheme,
  progress: number,
): void {
  const colors = getThemeColors(theme);
  clearScreen(ctx, colors);

  if (progress < 0.3) {
    // Phase 1: Screen blank
    return;
  }

  if (progress < 0.8) {
    // Phase 2: "NOKIA" text fades in
    const textProgress = (progress - 0.3) / 0.5;
    const alpha = Math.min(textProgress * 2, 1);

    ctx.globalAlpha = alpha;
    const text = 'NOKIA';
    const scale = 3;
    const textWidth = measurePixelText(text, scale);
    const x = Math.floor((CANVAS_WIDTH - textWidth) / 2);
    const y = Math.floor((CANVAS_HEIGHT - 15) / 2);
    drawPixelText(ctx, text, x, y, colors.darkPixel, scale);
    ctx.globalAlpha = 1;
  } else {
    // Phase 3: "NOKIA" fully visible then transition
    const text = 'NOKIA';
    const scale = 3;
    const textWidth = measurePixelText(text, scale);
    const x = Math.floor((CANVAS_WIDTH - textWidth) / 2);
    const y = Math.floor((CANVAS_HEIGHT - 15) / 2);
    drawPixelText(ctx, text, x, y, colors.darkPixel, scale);
  }

  drawScanlines(ctx);
}
