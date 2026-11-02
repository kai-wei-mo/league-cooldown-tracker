export type LaneId = "top" | "jungle" | "mid" | "adc" | "support";

export type SummonerSpellName = string;

export type AbilitySlot = "Q" | "W" | "E" | "R";

export interface LaneConfig {
  id: LaneId;
  label: string;
  defaultChampionId: number;
  defaultSpell2: SummonerSpellName;
}

export interface ActiveCooldown {
  startedAt: number;
  durationSec: number;
  offCooldownGameTimeSec: number;
}

export interface RowState {
  championId: number;
  spell1: SummonerSpellName;
  spell2: SummonerSpellName;
  ionianBoots: boolean;
  crimsonLucidity: boolean;
  cosmicInsight: boolean;
  cooldown1: ActiveCooldown | null;
  cooldown2: ActiveCooldown | null;
  cooldown3: ActiveCooldown | null;
  topQuestComplete: boolean;
  championLevel: number;
  abilityHaste: number;
  shojin: boolean;
  malignance: boolean;
  fiendhunterBolts: boolean;
  ultCooldown: ActiveCooldown | null;
}

export type SummonerCooldowns = Record<string, number>;

export interface ChampionSpellData {
  slot: AbilitySlot;
  id: string;
  name: string;
  image: string;
  maxrank: number;
  cooldown: number[];
}

export interface ChampionAbilityData {
  id: string;
  name: string;
  spells: ChampionSpellData[];
}
