export type LaneId = "top" | "jungle" | "mid" | "adc" | "support";

export type SummonerSpellName = string;

export interface LaneConfig {
  id: LaneId;
  label: string;
  defaultChampionId: number;
  defaultSpell2: SummonerSpellName;
}

export interface ActiveCooldown {
  startedAt: number;
  durationSec: number;
  /** In-game clock when the spell is back up. */
  offCooldownGameTimeSec: number;
}

export interface RowState {
  championId: number;
  spell1: SummonerSpellName;
  spell2: SummonerSpellName;
  ionianBoots: boolean;
  cosmicInsight: boolean;
  cooldown1: ActiveCooldown | null;
  cooldown2: ActiveCooldown | null;
}

export type SummonerCooldowns = Record<string, number>;
