import { useCallback, useEffect, useState } from "react";

export interface GameClockState {
  /** Current in-game time in seconds (advances in real time). */
  gameTimeSec: number;
  setGameTimeSec: (sec: number) => void;
}

export function useGameClock(): GameClockState {
  const [anchorSec, setAnchorSec] = useState(0);
  const [syncedAt, setSyncedAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);

  const gameTimeSec = anchorSec + (now - syncedAt) / 1000;

  const setGameTimeSec = useCallback((sec: number) => {
    setAnchorSec(Math.max(0, sec));
    setSyncedAt(Date.now());
  }, []);

  return { gameTimeSec, setGameTimeSec };
}
