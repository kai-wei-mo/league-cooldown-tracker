import {
  ABILITY_HASTE_STEP,
  DEFAULT_SPELL1,
  MAX_ABILITY_HASTE,
  MAX_CHAMPION_LEVEL,
  MIN_CHAMPION_LEVEL,
  UNLEASHED_TELEPORT_SPELL,
} from "../constants";
import type { ChampionOption } from "../utils/champions";
import {
  getAbilityHasteForSlot,
  getEffectiveCooldownSec,
  getRemainingSec,
  applyHaste,
  isTeleportSpell,
  isUnleashedTeleportActive,
} from "../utils/cooldown";
import {
  getAbilityIconUrl,
  getAbilityRanks,
  getBaseCooldownAtRank,
  getChampionAbilities,
  getSkillOrder,
} from "../utils/abilities";
import type { LaneConfig, RowState, SummonerCooldowns } from "../types";
import { AbilitySlotView } from "./AbilitySlot";
import { ChampionPicker } from "./ChampionPicker";
import { LaneIcon } from "./LaneIcon";
import { Stepper } from "./Stepper";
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

function hasEquippedTeleport(row: RowState): boolean {
  return isTeleportSpell(row.spell1) || isTeleportSpell(row.spell2);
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
  const isTop = lane.id === "top";
  const equippedTeleport = hasEquippedTeleport(row);
  const showBonusTeleport =
    isTop && row.topQuestComplete && !equippedTeleport;
  const topQuestComplete = isTop && row.topQuestComplete;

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
    const nextSpell1 = slot === 1 ? newSpell : row.spell1;
    const nextSpell2 = slot === 2 ? newSpell : row.spell2;
    const stillNeedsBonus =
      isTop &&
      row.topQuestComplete &&
      !isTeleportSpell(nextSpell1) &&
      !isTeleportSpell(nextSpell2);
    if (slot === 1) {
      patch({
        spell1: newSpell,
        cooldown1: null,
        cooldown3: stillNeedsBonus ? row.cooldown3 : null,
      });
    } else {
      patch({
        spell2: newSpell,
        cooldown2: null,
        cooldown3: stillNeedsBonus ? row.cooldown3 : null,
      });
    }
  };

  const calcDuration = (spellName: string, isBonusSlot = false) =>
    getEffectiveCooldownSec(
      spellName,
      baseCooldowns,
      row.ionianBoots,
      row.cosmicInsight,
      {
        championLevel: row.championLevel,
        gameTimeSec,
        topQuestComplete,
        isBonusSlot,
        crimsonLucidity: row.crimsonLucidity,
      },
    );

  const toggleCooldown = (
    slot: "cooldown1" | "cooldown2" | "cooldown3",
    spell: string,
    isBonusSlot = false,
  ) => {
    const active = row[slot];
    if (active && getRemainingSec(active.startedAt, active.durationSec, now) > 0) {
      patch({ [slot]: null });
      return;
    }
    const durationSec = calcDuration(spell, isBonusSlot);
    patch({
      [slot]: {
        startedAt: Date.now(),
        durationSec,
        offCooldownGameTimeSec: Math.floor(gameTimeSec + durationSec),
      },
    });
  };

  const displayNameForSpell = (spell: string) => {
    if (
      isTeleportSpell(spell) &&
      isUnleashedTeleportActive(gameTimeSec, false, topQuestComplete)
    ) {
      return UNLEASHED_TELEPORT_SPELL;
    }
    return spell;
  };

  const abilities = getChampionAbilities(row.championId);
  const skillOrder = getSkillOrder(row.championId, lane.id);
  const ranks = getAbilityRanks(row.championLevel, skillOrder);

  const abilityCooldown = (slot: "Q" | "W" | "E" | "R"): number | null => {
    const spell = abilities?.spells.find((s) => s.slot === slot);
    if (!spell) return null;
    const base = getBaseCooldownAtRank(spell.cooldown, ranks[slot]);
    if (base === null) return null;
    const haste = getAbilityHasteForSlot(
      slot,
      row.abilityHaste,
      row.shojin,
      row.malignance,
      row.fiendhunterBolts,
    );
    return applyHaste(base, haste);
  };

  const toggleUltCooldown = () => {
    const active = row.ultCooldown;
    if (active && getRemainingSec(active.startedAt, active.durationSec, now) > 0) {
      patch({ ultCooldown: null });
      return;
    }
    const duration = abilityCooldown("R");
    if (duration === null) return;
    patch({
      ultCooldown: {
        startedAt: Date.now(),
        durationSec: duration,
        offCooldownGameTimeSec: Math.floor(gameTimeSec + duration),
      },
    });
  };

  return (
    <div className="lane-row">
      <LaneIcon lane={lane.id} title={lane.label} />

      <ChampionPicker
        championId={row.championId}
        champions={champions}
        onChange={(championId) =>
          patch({ championId, ultCooldown: null })
        }
      />

      <div className="lane-section summoner-section">
        <span className="section-label">Summoners</span>
        <div className="summoners">
          <SummonerSpellSlot
            spell={row.spell1}
            displaySpell={displayNameForSpell(row.spell1)}
            cooldown={row.cooldown1}
            now={now}
            onSpellChange={(spell) => changeSpell(1, spell)}
            onToggleCooldown={() => toggleCooldown("cooldown1", row.spell1)}
          />
          <SummonerSpellSlot
            spell={row.spell2}
            displaySpell={displayNameForSpell(row.spell2)}
            cooldown={row.cooldown2}
            now={now}
            onSpellChange={(spell) => changeSpell(2, spell)}
            onToggleCooldown={() => toggleCooldown("cooldown2", row.spell2)}
          />
          {showBonusTeleport ? (
            <SummonerSpellSlot
              spell={UNLEASHED_TELEPORT_SPELL}
              displaySpell={UNLEASHED_TELEPORT_SPELL}
              cooldown={row.cooldown3}
              now={now}
              swapDisabled
              onToggleCooldown={() =>
                toggleCooldown("cooldown3", UNLEASHED_TELEPORT_SPELL, true)
              }
            />
          ) : (
            <div
              className="summoner-slot-group summoner-slot-placeholder"
              aria-hidden="true"
            >
              <div className="summoner-slot">
                <div className="summoner-btn" />
              </div>
              <input className="spell-off-time" tabIndex={-1} readOnly />
            </div>
          )}
        </div>
        <div className="row-checks">
          <label
            className="check-label"
            title="Ionian Boots of Lucidity (+10 summoner spell haste)"
          >
            <input
              type="checkbox"
              checked={row.ionianBoots}
              onChange={(e) =>
                patch({
                  ionianBoots: e.target.checked,
                  crimsonLucidity: e.target.checked
                    ? false
                    : row.crimsonLucidity,
                })
              }
            />
            <img
              className="check-icon"
              src="/modifiers/ionian_boots.png"
              alt=""
              aria-hidden="true"
            />
            <span className="check-label-text">Ionian</span>
          </label>
          <label
            className="check-label"
            title="Cosmic Insight (+18 summoner spell haste)"
          >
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
            <span className="check-label-text">Cosmic</span>
          </label>
          {isTop ? (
            <label
              className="check-label"
              title={
                equippedTeleport
                  ? "Top lane quest complete: Unleashed Teleport CD −30s (300–210 by level)"
                  : "Top lane quest complete: gain bonus Unleashed Teleport (390s CD)"
              }
            >
              <input
                type="checkbox"
                checked={row.topQuestComplete}
                onChange={(e) => {
                  const complete = e.target.checked;
                  patch({
                    topQuestComplete: complete,
                    cooldown3:
                      complete && !hasEquippedTeleport(row)
                        ? row.cooldown3
                        : null,
                  });
                }}
              />
              <span className="check-label-text">Quest</span>
            </label>
          ) : (
            <span className="check-label check-label-spacer" aria-hidden="true" />
          )}
          {lane.id === "mid" ? (
            <label
              className="check-label"
              title="Crimson Lucidity (+20 summoner spell haste; mid quest Ionian upgrade)"
            >
              <input
                type="checkbox"
                checked={row.crimsonLucidity}
                onChange={(e) =>
                  patch({
                    crimsonLucidity: e.target.checked,
                    ionianBoots: e.target.checked ? false : row.ionianBoots,
                  })
                }
              />
              <img
                className="check-icon"
                src="/modifiers/crimson_lucidity.png"
                alt=""
                aria-hidden="true"
              />
              <span className="check-label-text">Crimson</span>
            </label>
          ) : (
            <span className="check-label check-label-spacer" aria-hidden="true" />
          )}
        </div>
      </div>

      <div className="lane-section ability-section">
        <span className="section-label">Abilities</span>
        <div className="abilities">
          {(["Q", "W", "E", "R"] as const).map((slot) => {
            const spell = abilities?.spells.find((s) => s.slot === slot);
            if (!spell) {
              return (
                <div key={slot} className="ability-slot-group">
                  <div className="ability-btn unlearned static">
                    <span className="ability-key">{slot}</span>
                  </div>
                  <span className="ability-cd-label">—</span>
                </div>
              );
            }
            return (
              <AbilitySlotView
                key={slot}
                slot={slot}
                name={spell.name}
                imageSrc={getAbilityIconUrl(spell.image)}
                rank={ranks[slot]}
                effectiveCooldownSec={abilityCooldown(slot)}
                trackable={slot === "R"}
                cooldown={slot === "R" ? row.ultCooldown : null}
                now={now}
                onToggleCooldown={slot === "R" ? toggleUltCooldown : undefined}
              />
            );
          })}
        </div>
        <div className="ability-controls">
          <Stepper
            label="Lv"
            value={row.championLevel}
            step={1}
            min={MIN_CHAMPION_LEVEL}
            max={MAX_CHAMPION_LEVEL}
            onChange={(championLevel) => patch({ championLevel })}
            title="Champion level"
          />
          <Stepper
            label="AH"
            value={row.abilityHaste}
            step={ABILITY_HASTE_STEP}
            min={0}
            max={MAX_ABILITY_HASTE}
            onChange={(abilityHaste) => patch({ abilityHaste })}
            title="Ability Haste (scoreboard value)"
          />
          <div className="row-checks ability-checks">
            <label
              className="check-label"
              title="Spear of Shojin (+25 basic ability haste)"
            >
              <input
                type="checkbox"
                checked={row.shojin}
                onChange={(e) => patch({ shojin: e.target.checked })}
              />
              <img
                className="check-icon"
                src="/modifiers/spear_of_shojin.png"
                alt=""
                aria-hidden="true"
              />
              Shojin
            </label>
            <label
              className="check-label"
              title="Malignance (+20 ultimate haste)"
            >
              <input
                type="checkbox"
                checked={row.malignance}
                onChange={(e) => patch({ malignance: e.target.checked })}
              />
              <img
                className="check-icon"
                src="/modifiers/malignance.png"
                alt=""
                aria-hidden="true"
              />
              Malignance
            </label>
            <label
              className="check-label"
              title="Fiendhunter Bolts (+30 ultimate haste)"
            >
              <input
                type="checkbox"
                checked={row.fiendhunterBolts}
                onChange={(e) => patch({ fiendhunterBolts: e.target.checked })}
              />
              <img
                className="check-icon"
                src="/modifiers/fiendhunter_bolts.png"
                alt=""
                aria-hidden="true"
              />
              Fiendbolts
            </label>
          </div>
        </div>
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
    crimsonLucidity: false,
    cosmicInsight: false,
    cooldown1: null,
    cooldown2: null,
    cooldown3: null,
    topQuestComplete: false,
    championLevel: MIN_CHAMPION_LEVEL,
    abilityHaste: 0,
    shojin: false,
    malignance: false,
    fiendhunterBolts: false,
    ultCooldown: null,
  };
}
