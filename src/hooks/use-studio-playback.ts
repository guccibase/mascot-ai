import { useCallback, useState, useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const readPreference = () => window.matchMedia?.(query).matches ?? false;
const serverPreference = () => false;

export function useStudioPlayback() {
  const [override, setOverride] = useState<boolean | null>(null);
  const subscribe = useCallback((notify: () => void) => {
    const media = window.matchMedia?.(query);
    const onChange = (event: MediaQueryListEvent) => {
      // Turning reduced motion on always pauses. Turning it off preserves
      // the current playback choice until the visitor presses play.
      setOverride((current) => event.matches || (current ?? true));
      notify();
    };
    media?.addEventListener?.("change", onChange);
    return () => media?.removeEventListener?.("change", onChange);
  }, []);
  const reduced = useSyncExternalStore(subscribe, readPreference, serverPreference);
  const paused = override ?? reduced;
  return [paused, () => setOverride(!paused)] as const;
}
