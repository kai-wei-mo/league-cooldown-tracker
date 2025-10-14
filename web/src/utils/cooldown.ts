import {
  COSMIC_INSIGHT_HASTE,
  IONIAN_BOOTS_HASTE,
} from "../constants";
import type { SummonerCooldowns } from "../types";

export function getSummonerSpellHaste(
  ionianBoots: boolean,
  cosmicInsight: boolean,
): number {
  let haste = 0;
  if (ionianBoots) haste += IONIAN_BOOTS_HASTE;
  if (cosmicInsight) haste += COSMIC_INSIGHT_HASTE;
  return haste;
}

export function getEffectiveCooldownSec(
  spellName: string,
  baseCooldowns: SummonerCooldowns,
  ionianBoots: boolean,
  cosmicInsight: boolean,
): number {
  const base = baseCooldowns[spellName] ?? 300;
  const haste = getSummonerSpellHaste(ionianBoots, cosmicInsight);
  if (haste <= 0) return base;
  return Math.floor((base * 100) / (100 + haste));
}

export function formatCooldown(seconds: number): string {
  const clamped = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}

export function getRemainingSec(
  startedAt: number,
  durationSec: number,
  now = Date.now(),
): number {
  const elapsed = (now - startedAt) / 1000;
  return Math.max(0, durationSec - elapsed);
}

/** 1 when cooldown just started, 0 when finished. */
export function getCooldownProgress(
  startedAt: number,
  durationSec: number,
  now = Date.now(),
): number {
  if (durationSec <= 0) return 0;
  const remaining = getRemainingSec(startedAt, durationSec, now);
  return Math.min(1, Math.max(0, remaining / durationSec));
}
