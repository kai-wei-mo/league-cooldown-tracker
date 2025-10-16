/** Format seconds as in-game clock (e.g. 15:30, 65:04). */
export function formatGameTime(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const minutes = Math.floor(s / 60);
  const seconds = s % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/** Parse m:ss or mm:ss; returns null if invalid. */
export function parseGameTime(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const colon = trimmed.indexOf(":");
  if (colon >= 0) {
    const minPart = trimmed.slice(0, colon).trim();
    const secPart = trimmed.slice(colon + 1).trim();
    if (!minPart || !secPart) return null;
    const minutes = Number(minPart);
    const seconds = Number(secPart);
    if (
      !Number.isFinite(minutes) ||
      !Number.isFinite(seconds) ||
      minutes < 0 ||
      seconds < 0 ||
      seconds >= 60 ||
      !Number.isInteger(minutes) ||
      !Number.isInteger(seconds)
    ) {
      return null;
    }
    return minutes * 60 + seconds;
  }

  const onlySeconds = Number(trimmed);
  if (!Number.isFinite(onlySeconds) || onlySeconds < 0) return null;
  return Math.floor(onlySeconds);
}
