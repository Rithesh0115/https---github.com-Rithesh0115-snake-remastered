/**
 * Typed localStorage hook for React.
 * Reads/writes JSON values with automatic serialization.
 */

import { useState, useCallback } from 'react';

/**
 * A React hook that syncs state with localStorage.
 *
 * @param key - localStorage key
 * @param defaultValue - Value to use if the key doesn't exist
 * @returns [value, setValue] tuple (like useState)
 */
export function useLocalStorage<T>(
  key: string,
  defaultValue: T,
): [T, (value: T | ((prev: T) => T)) => void] {
  // Initialize from localStorage
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item !== null ? (JSON.parse(item) as T) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  // Update both state and localStorage
  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const nextValue = value instanceof Function ? value(prev) : value;
        try {
          localStorage.setItem(key, JSON.stringify(nextValue));
        } catch {
          // Storage full — update state anyway
        }
        return nextValue;
      });
    },
    [key],
  );

  return [storedValue, setValue];
}
