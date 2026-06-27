/**
 * Touch swipe controls hook.
 *
 * Detects swipe gestures on a target element and converts them
 * to game directions. Minimum swipe distance prevents accidental triggers.
 */

import { useEffect, useCallback, useRef } from 'react';
import { Direction } from '../game/types';
import { MIN_SWIPE_DISTANCE } from '../utils/constants';

interface UseSwipeControlsOptions {
  /** Element to listen for swipes on (typically the game container). */
  elementRef: React.RefObject<HTMLElement | null>;
  /** Callback when a swipe direction is detected. */
  onSwipe: (direction: Direction) => void;
  /** Whether swipe detection is active. */
  enabled: boolean;
}

/**
 * Hook that detects touch swipe gestures and maps them to directions.
 */
export function useSwipeControls({
  elementRef,
  onSwipe,
  enabled,
}: UseSwipeControlsOptions): void {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const onSwipeRef = useRef(onSwipe);

  useEffect(() => {
    onSwipeRef.current = onSwipe;
  }, [onSwipe]);

  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (!enabled) return;
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, [enabled]);

  const handleTouchEnd = useCallback((e: TouchEvent) => {
    if (!enabled || !touchStartRef.current) return;

    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    touchStartRef.current = null;

    // Check minimum swipe distance
    if (Math.max(absDx, absDy) < MIN_SWIPE_DISTANCE) return;

    // Determine direction based on dominant axis
    if (absDx > absDy) {
      onSwipeRef.current(dx > 0 ? Direction.RIGHT : Direction.LEFT);
    } else {
      onSwipeRef.current(dy > 0 ? Direction.DOWN : Direction.UP);
    }
  }, [enabled]);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || !enabled) return;

    element.addEventListener('touchstart', handleTouchStart, { passive: true });
    element.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  }, [elementRef, enabled, handleTouchStart, handleTouchEnd]);
}
