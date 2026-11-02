import {
  COSMIC_INSIGHT_HASTE,
  CRIMSON_LUCIDITY_HASTE,
  FIENDHUNTER_ULT_HASTE,
  IONIAN_BOOTS_HASTE,
  MALIGNANCE_ULT_HASTE,
  SHOJIN_BASIC_HASTE,
  TELEPORT_BASE_COOLDOWN,
  TELEPORT_SPELL,
  TOP_QUEST_BONUS_TELEPORT_COOLDOWN,
  TOP_QUEST_UNLEASHED_TELEPORT_CD_REDUCTION,
  UNLEASHED_TELEPORT_CD_MAX,
  UNLEASHED_TELEPORT_CD_MIN,
  UNLEASHED_TELEPORT_GAME_TIME_SEC,
  UNLEASHED_TELEPORT_SPELL,
} from "../constants";
import type { AbilitySlot, SummonerCooldowns } from "../types";

export function getSummonerSpellHaste(
  ionianBoots: boolean,
  cosmicInsight: boolean,
  crimsonLucidity = false,
): number {
  let haste = 0;
  if (crimsonLucidity) haste += CRIMSON_LUCIDITY_HASTE;
  else if (ionianBoots) haste += IONIAN_BOOTS_HASTE;
  if (cosmicInsight) haste += COSMIC_INSIGHT_HASTE;
  return haste;
}

export function applyHaste(baseCooldownSec: number, haste: number): number {
  if (baseCooldownSec <= 0) return 0;
  if (haste <= 0) return baseCooldownSec;
  return (baseCooldownSec * 100) / (100 + haste);
}

function scaleByChampionLevel(
  maxCd: number,
  minCd: number,
  championLevel: number,
): number {
  const level = Math.max(1, Math.min(18, Math.floor(championLevel)));
  return maxCd - ((maxCd - minCd) * (level - 1)) / 17;
}

export function isTeleportSpell(spellName: string): boolean {
  return spellName === TELEPORT_SPELL || spellName === UNLEASHED_TELEPORT_SPELL;
}

export function isUnleashedTeleportActive(
  gameTimeSec: number,
  isBonusSlot: boolean,
  topQuestComplete = false,
): boolean {
  if (isBonusSlot || topQuestComplete) return true;
  return gameTimeSec >= UNLEASHED_TELEPORT_GAME_TIME_SEC;
}

export function getTeleportBaseCooldownSec(options: {
  championLevel: number;
  gameTimeSec: number;
  topQuestComplete: boolean;
  isBonusSlot?: boolean;
}): number {
  const {
    championLevel,
    gameTimeSec,
    topQuestComplete,
    isBonusSlot = false,
  } = options;

  if (isBonusSlot) {
    return TOP_QUEST_BONUS_TELEPORT_COOLDOWN;
  }

  if (
    gameTimeSec < UNLEASHED_TELEPORT_GAME_TIME_SEC &&
    !topQuestComplete
  ) {
    return TELEPORT_BASE_COOLDOWN;
  }

  const unleashed = scaleByChampionLevel(
    UNLEASHED_TELEPORT_CD_MAX,
    UNLEASHED_TELEPORT_CD_MIN,
    championLevel,
  );
  return topQuestComplete
    ? unleashed - TOP_QUEST_UNLEASHED_TELEPORT_CD_REDUCTION
    : unleashed;
}

export function getEffectiveCooldownSec(
  spellName: string,
  baseCooldowns: SummonerCooldowns,
  ionianBoots: boolean,
  cosmicInsight: boolean,
  options?: {
    championLevel?: number;
    gameTimeSec?: number;
    topQuestComplete?: boolean;
    isBonusSlot?: boolean;
    crimsonLucidity?: boolean;
  },
): number {
  const haste = getSummonerSpellHaste(
    ionianBoots,
    cosmicInsight,
    options?.crimsonLucidity ?? false,
  );
  let base: number;

  if (isTeleportSpell(spellName) || options?.isBonusSlot) {
    base = getTeleportBaseCooldownSec({
      championLevel: options?.championLevel ?? 1,
      gameTimeSec: options?.gameTimeSec ?? 0,
      topQuestComplete: options?.topQuestComplete ?? false,
      isBonusSlot: options?.isBonusSlot ?? false,
    });
  } else {
    base = baseCooldowns[spellName] ?? 300;
  }

  return Math.floor(applyHaste(base, haste));
}

export function getBasicAbilityHaste(
  abilityHaste: number,
  shojin: boolean,
): number {
  return abilityHaste + (shojin ? SHOJIN_BASIC_HASTE : 0);
}

export function getUltimateHaste(
  abilityHaste: number,
  malignance: boolean,
  fiendhunterBolts: boolean,
): number {
  let haste = abilityHaste;
  if (malignance) haste += MALIGNANCE_ULT_HASTE;
  if (fiendhunterBolts) haste += FIENDHUNTER_ULT_HASTE;
  return haste;
}

export function getAbilityHasteForSlot(
  slot: AbilitySlot,
  abilityHaste: number,
  shojin: boolean,
  malignance: boolean,
  fiendhunterBolts: boolean,
): number {
  if (slot === "R") {
    return getUltimateHaste(abilityHaste, malignance, fiendhunterBolts);
  }
  return getBasicAbilityHaste(abilityHaste, shojin);
}

export function formatCooldown(seconds: number): string {
  const clamped = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}

export function formatAbilityCooldown(seconds: number): string {
  if (seconds <= 0) return "—";
  const rounded = Math.round(seconds * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
}

export function getRemainingSec(
  startedAt: number,
  durationSec: number,
  now = Date.now(),
): number {
  const elapsed = (now - startedAt) / 1000;
  return Math.max(0, durationSec - elapsed);
}

export function getCooldownProgress(
  startedAt: number,
  durationSec: number,
  now = Date.now(),
): number {
  if (durationSec <= 0) return 0;
  const remaining = getRemainingSec(startedAt, durationSec, now);
  return Math.min(1, Math.max(0, remaining / durationSec));
}
