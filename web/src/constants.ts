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
export const COSMIC_INSIGHT_HASTE = 18;
