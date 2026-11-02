import { useEffect, useState } from "react";

export function useCooldownTicker(hasActiveCooldown: boolean): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!hasActiveCooldown) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [hasActiveCooldown]);

  return now;
}
