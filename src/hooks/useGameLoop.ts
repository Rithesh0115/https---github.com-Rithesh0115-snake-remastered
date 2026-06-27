/**
 * Game loop hook using requestAnimationFrame.
 *
 * Provides a 60 FPS rendering loop with a separate fixed-timestep
 * accumulator for game logic ticks. This decouples render rate from
 * game speed, ensuring consistent gameplay at any frame rate.
 */

import { useRef, useCallback, useEffect } from 'react';

interface UseGameLoopOptions {
  /** Called every animation frame for rendering (60 FPS). */
  onRender: (timestamp: number) => void;
  /** Called at a fixed interval for game logic ticks. */
  onTick: () => void;
  /** Interval between game ticks in milliseconds. */
  tickRate: number;
  /** Whether the loop should be running. */
  isRunning: boolean;
}

/**
 * React hook that manages the game loop.
 *
 * Separates rendering (RAF, ~60 FPS) from game logic (fixed timestep).
 * The tickRate can change dynamically (e.g., when leveling up).
 */
export function useGameLoop({
  onRender,
  onTick,
  tickRate,
  isRunning,
}: UseGameLoopOptions): void {
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const accumulatorRef = useRef<number>(0);
  const tickRateRef = useRef(tickRate);
  const onRenderRef = useRef(onRender);
  const onTickRef = useRef(onTick);

  // Keep refs up to date
  useEffect(() => {
    tickRateRef.current = tickRate;
  }, [tickRate]);

  useEffect(() => {
    onRenderRef.current = onRender;
  }, [onRender]);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  const loop = useCallback((timestamp: number) => {
    if (lastTimeRef.current === 0) {
      lastTimeRef.current = timestamp;
    }

    const deltaTime = timestamp - lastTimeRef.current;
    lastTimeRef.current = timestamp;

    // Accumulate time for fixed-step game ticks
    // Cap delta to prevent spiral of death after tab switch
    accumulatorRef.current += Math.min(deltaTime, 200);

    // Process game ticks at fixed intervals
    while (accumulatorRef.current >= tickRateRef.current) {
      onTickRef.current();
      accumulatorRef.current -= tickRateRef.current;
    }

    // Render every frame
    onRenderRef.current(timestamp);

    // Schedule next frame
    rafRef.current = requestAnimationFrame(loop);
  }, []);

  useEffect(() => {
    if (isRunning) {
      lastTimeRef.current = 0;
      accumulatorRef.current = 0;
      rafRef.current = requestAnimationFrame(loop);
    }

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isRunning, loop]);
}
