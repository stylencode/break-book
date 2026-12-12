"use client";
import { useCallback, useEffect, useState } from "react";

type State<T> = { for?: () => Promise<T>; data?: T; error?: string };

/**
 * Runs an async loader and gives back its data, error and a reload function.
 * When the loader changes (for example, a different move is opened), the old
 * data is dropped right away, and late answers from an old loader are ignored.
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({});
  const run = useCallback(() => {
    let current = true;
    load().then(
      (data) => current && setState({ for: load, data }),
      (e: unknown) => current && setState({ for: load, error: e instanceof Error ? e.message : String(e) }),
    );
    return () => {
      current = false;
    };
  }, [load]);
  useEffect(run, [run]);
  const fresh = state.for === load;
  return { data: fresh ? state.data : undefined, error: fresh ? state.error : undefined, loading: !fresh, reload: run };
}
