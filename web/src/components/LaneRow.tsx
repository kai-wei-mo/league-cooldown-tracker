import { DEFAULT_SPELL1 } from "../constants";
import type { ChampionOption } from "../utils/champions";
import {
  getEffectiveCooldownSec,
  getRemainingSec,
} from "../utils/cooldown";
import type { LaneConfig, RowState, SummonerCooldowns } from "../types";
import { ChampionPicker } from "./ChampionPicker";
import { LaneIcon } from "./LaneIcon";
import { SummonerSpellSlot } from "./SummonerSpellSlot";

interface LaneRowProps {
  lane: LaneConfig;
  row: RowState;
  champions: ChampionOption[];
  baseCooldowns: SummonerCooldowns;
  gameTimeSec: number;
  now: number;
  onChange: (row: RowState) => void;
}

export function LaneRow({
  lane,
  row,
  champions,
  baseCooldowns,
  gameTimeSec,
  now,
  onChange,
}: LaneRowProps) {
  const patch = (partial: Partial<RowState>) => onChange({ ...row, ...partial });

  const changeSpell = (slot: 1 | 2, newSpell: string) => {
    const otherSpell = slot === 1 ? row.spell2 : row.spell1;
    if (newSpell === otherSpell) {
      patch({
        spell1: row.spell2,
        spell2: row.spell1,
        cooldown1: row.cooldown2,
        cooldown2: row.cooldown1,
      });
      return;
    }
    if (slot === 1) {
      patch({ spell1: newSpell, cooldown1: null });
    } else {
      patch({ spell2: newSpell, cooldown2: null });
    }
  };

  const calcDuration = (spellName: string) =>
    getEffectiveCooldownSec(
      spellName,
      baseCooldowns,
      row.ionianBoots,
      row.cosmicInsight,
    );

  const toggleCooldown = (slot: "cooldown1" | "cooldown2", spell: string) => {
    const active = row[slot];
    if (active && getRemainingSec(active.startedAt, active.durationSec, now) > 0) {
      patch({ [slot]: null });
      return;
    }
    const durationSec = calcDuration(spell);
    patch({
      [slot]: {
        startedAt: Date.now(),
        durationSec,
        offCooldownGameTimeSec: Math.floor(gameTimeSec + durationSec),
      },
    });
  };

  return (
    <div className="lane-row">
      <LaneIcon lane={lane.id} title={lane.label} />

      <ChampionPicker
        championId={row.championId}
        champions={champions}
        onChange={(championId) => patch({ championId })}
      />

      <div className="summoners">
        <SummonerSpellSlot
          spell={row.spell1}
          cooldown={row.cooldown1}
          now={now}
          onSpellChange={(spell) => changeSpell(1, spell)}
          onToggleCooldown={() => toggleCooldown("cooldown1", row.spell1)}
        />
        <SummonerSpellSlot
          spell={row.spell2}
          cooldown={row.cooldown2}
          now={now}
          onSpellChange={(spell) => changeSpell(2, spell)}
          onToggleCooldown={() => toggleCooldown("cooldown2", row.spell2)}
        />
      </div>

      <div className="row-checks">
        <label className="check-label" title="Ionian Boots of Lucidity (+10 ability haste)">
          <input
            type="checkbox"
            checked={row.ionianBoots}
            onChange={(e) => patch({ ionianBoots: e.target.checked })}
          />
          <img
            className="check-icon"
            src="/modifiers/ionian_boots.png"
            alt=""
            aria-hidden="true"
          />
          Ionian Boots
        </label>
        <label className="check-label" title="Cosmic Insight (+18 summoner spell haste)">
          <input
            type="checkbox"
            checked={row.cosmicInsight}
            onChange={(e) => patch({ cosmicInsight: e.target.checked })}
          />
          <img
            className="check-icon"
            src="/modifiers/cosmic_insight.png"
            alt=""
            aria-hidden="true"
          />
          Cosmic Insight
        </label>
      </div>
    </div>
  );
}

export function createInitialRow(lane: LaneConfig): RowState {
  return {
    championId: lane.defaultChampionId,
    spell1: DEFAULT_SPELL1,
    spell2: lane.defaultSpell2,
    ionianBoots: false,
    cosmicInsight: false,
    cooldown1: null,
    cooldown2: null,
  };
}
