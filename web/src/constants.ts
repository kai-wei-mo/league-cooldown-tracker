import type { LaneConfig } from "./types";

export const LANES: LaneConfig[] = [
  { id: "top", label: "Top", defaultChampionId: 86, defaultSpell2: "Teleport" },
  { id: "jungle", label: "Jungle", defaultChampionId: 64, defaultSpell2: "Smite" },
  { id: "mid", label: "Mid", defaultChampionId: 103, defaultSpell2: "Ignite" },
  { id: "adc", label: "ADC", defaultChampionId: 22, defaultSpell2: "Barrier" },
  { id: "support", label: "Support", defaultChampionId: 412, defaultSpell2: "Heal" },
];

export const DEFAULT_SPELL1 = "Flash";

export const IONIAN_BOOTS_HASTE = 10;
export const CRIMSON_LUCIDITY_HASTE = 20;
export const COSMIC_INSIGHT_HASTE = 18;

export const TELEPORT_BASE_COOLDOWN = 300;
export const UNLEASHED_TELEPORT_GAME_TIME_SEC = 10 * 60;
export const UNLEASHED_TELEPORT_CD_MAX = 330;
export const UNLEASHED_TELEPORT_CD_MIN = 240;
export const TOP_QUEST_UNLEASHED_TELEPORT_CD_REDUCTION = 30;
export const TOP_QUEST_BONUS_TELEPORT_COOLDOWN = 390;
export const UNLEASHED_TELEPORT_SPELL = "Unleashed Teleport";
export const TELEPORT_SPELL = "Teleport";

export const SHOJIN_BASIC_HASTE = 25;
export const MALIGNANCE_ULT_HASTE = 20;
export const FIENDHUNTER_ULT_HASTE = 30;

export const MIN_CHAMPION_LEVEL = 1;
export const MAX_CHAMPION_LEVEL = 18;
export const ABILITY_HASTE_STEP = 5;
export const MAX_ABILITY_HASTE = 500;

export const DEFAULT_SKILL_MAX_ORDER = ["Q", "W", "E"] as const;

export const GITHUB_REPO_URL =
  "https://github.com/kai-wei-mo/league-summoner-tracker";

export const APP_VERSION = __APP_VERSION__;
