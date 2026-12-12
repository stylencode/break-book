"use client";
import { useCallback, useEffect, useState } from "react";

/** Runs an async loader on mount and gives back its data, error and a reload function. */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  const run = useCallback(() => {
    load().then(
      (data) => setState({ data, loading: false }),
      (e: unknown) => setState({ error: e instanceof Error ? e.message : String(e), loading: false }),
    );
  }, [load]);
  useEffect(run, [run]);
  return { ...state, reload: run };
}
