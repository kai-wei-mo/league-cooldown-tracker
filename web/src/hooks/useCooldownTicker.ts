import { useEffect, useState } from "react";

/** Re-render every second while any summoner spell is on cooldown. */
export function useCooldownTicker(hasActiveCooldown: boolean): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!hasActiveCooldown) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [hasActiveCooldown]);

  return now;
}
