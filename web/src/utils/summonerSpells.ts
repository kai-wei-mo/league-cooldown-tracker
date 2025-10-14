import summonerSpellCooldown from "../../../assets/summoner_spell_cooldown.json";
import type { SummonerCooldowns } from "../types";

export const SUMMONER_SPELL_COOLDOWNS =
  summonerSpellCooldown as SummonerCooldowns;

/** All summoner spells from cooldown data, sorted alphabetically. */
export const SUMMONER_SPELL_NAMES = Object.keys(
  SUMMONER_SPELL_COOLDOWNS,
).sort((a, b) => a.localeCompare(b));

/** Filenames in assets/summoner-spells/ that differ from the spell name. */
const SPELL_ICON_OVERRIDES: Record<string, string> = {
  Mark: "snowball",
};

export function getSpellIconFile(spellName: string): string {
  return SPELL_ICON_OVERRIDES[spellName] ?? spellName.toLowerCase();
}

export function getSpellIconUrl(spellName: string): string {
  return `/summoner-spells/${getSpellIconFile(spellName)}.png`;
}
