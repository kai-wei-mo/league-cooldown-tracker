import leaguePatch from "../../../assets/league_patch.json";

export function getLeaguePatchLabel(): string {
  const version = leaguePatch.ddragonVersion ?? "";
  const parts = version.split(".");
  if (parts.length >= 2) return `${parts[0]}.${parts[1]}`;
  return version || "unknown";
}
