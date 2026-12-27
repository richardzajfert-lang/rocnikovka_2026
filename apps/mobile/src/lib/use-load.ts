import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

export interface Loaded<T> {
  /** Null before the first success; the last data stay when a later load fails. */
  data: T | null;
  failed: boolean;
  /** Loading again because the user asked for it. */
  isRefreshing: boolean;
  refresh: () => void;
}

/**
 * Loads data for a screen every time it opens. Nothing is cached (ADR 0003), only the last data
 * stay on the screen until the new ones come. `load` must be the same function between renders.
 */
export function useLoad<T>(load: () => Promise<T>): Loaded<T> {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  /** Only the latest request may change the screen. */
  const latest = useRef(0);

  const run = useCallback(async () => {
    const request = ++latest.current;
    try {
      const result = await load();
      if (request !== latest.current) return;
      setData(result);
      setFailed(false);
    } catch (error) {
      if (request !== latest.current) return;
      console.warn(error);
      setFailed(true);
    }
    setIsRefreshing(false);
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      void run();
      return () => {
        latest.current++;
        setIsRefreshing(false);
      };
    }, [run]),
  );

  const refresh = useCallback(() => {
    setIsRefreshing(true);
    void run();
  }, [run]);

  return { data, failed, isRefreshing, refresh };
}
