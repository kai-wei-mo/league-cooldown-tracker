import summonerSpellCooldown from "../../../assets/summoner_spell_cooldown.json";
import { UNLEASHED_TELEPORT_SPELL } from "../constants";
import type { SummonerCooldowns } from "../types";

export const SUMMONER_SPELL_COOLDOWNS =
  summonerSpellCooldown as SummonerCooldowns;

export const SUMMONER_SPELL_NAMES = Object.keys(
  SUMMONER_SPELL_COOLDOWNS,
).sort((a, b) => a.localeCompare(b));

const SPELL_ICON_OVERRIDES: Record<string, string> = {
  Mark: "snowball",
  [UNLEASHED_TELEPORT_SPELL]: "unleashed_teleport",
};

export function getSpellIconFile(spellName: string): string {
  return (
    SPELL_ICON_OVERRIDES[spellName] ??
    spellName.toLowerCase().replace(/\s+/g, "_")
  );
}

export function getSpellIconUrl(spellName: string): string {
  return `/summoner-spells/${getSpellIconFile(spellName)}.png`;
}
