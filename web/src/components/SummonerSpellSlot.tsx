import { useMemo, useRef, useState, type CSSProperties } from "react";
import type { ActiveCooldown, SummonerSpellName } from "../types";
import {
  formatCooldown,
  getCooldownProgress,
  getRemainingSec,
} from "../utils/cooldown";
import { formatGameTime } from "../utils/gameTime";
import {
  getSpellIconUrl,
  SUMMONER_SPELL_NAMES,
} from "../utils/summonerSpells";
import { SearchablePicker, type PickerOption } from "./SearchablePicker";

interface SummonerSpellSlotProps {
  spell: SummonerSpellName;
  cooldown: ActiveCooldown | null;
  now: number;
  onSpellChange: (spell: SummonerSpellName) => void;
  onToggleCooldown: () => void;
}

export function SummonerSpellSlot({
  spell,
  cooldown,
  now,
  onSpellChange,
  onToggleCooldown,
}: SummonerSpellSlotProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);

  const spellOptions: PickerOption[] = useMemo(
    () =>
      SUMMONER_SPELL_NAMES.map((name) => ({
        id: name,
        label: name,
        imageSrc: getSpellIconUrl(name),
      })),
    [],
  );

  const onCooldown = cooldown !== null;
  const remaining = onCooldown
    ? getRemainingSec(cooldown.startedAt, cooldown.durationSec, now)
    : 0;
  const showOverlay = onCooldown && remaining > 0;
  const dialProgress = onCooldown
    ? getCooldownProgress(cooldown.startedAt, cooldown.durationSec, now)
    : 0;
  const revealedAngleDeg = (1 - dialProgress) * 360;
  const dialStyle = {
    "--cd-revealed": `${revealedAngleDeg}deg`,
  } as CSSProperties;

  const offCooldownDisplay =
    showOverlay && cooldown
      ? formatGameTime(cooldown.offCooldownGameTimeSec)
      : "";

  return (
    <div className="summoner-slot-group">
    <div className="summoner-slot" ref={anchorRef}>
      <button
        type="button"
        className={`summoner-btn ${showOverlay ? "on-cooldown" : ""}`}
        onClick={onToggleCooldown}
        title={showOverlay ? "Click to clear cooldown" : "Click to start cooldown"}
      >
        <img src={getSpellIconUrl(spell)} alt={spell} className="summoner-img" />
        {showOverlay ? (
          <>
            <div className="cooldown-dial" style={dialStyle} aria-hidden />
            <span className="cooldown-timer">{formatCooldown(remaining)}</span>
          </>
        ) : null}
      </button>
      <button
        type="button"
        className="summoner-swap-btn"
        onClick={(e) => {
          e.stopPropagation();
          setPickerOpen(true);
        }}
        title="Change summoner spell"
        aria-label={`Change ${spell}`}
      >
        ↻
      </button>
      <SearchablePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        options={spellOptions}
        onSelect={(id) => onSpellChange(id)}
        title="Summoner spell"
        anchorRef={anchorRef}
      />
    </div>
      <input
        className="spell-off-time"
        type="text"
        readOnly
        value={offCooldownDisplay}
        placeholder="--:--"
        title="In-game time when spell is back up"
        aria-label={`${spell} ready at`}
        tabIndex={-1}
      />
    </div>
  );
}
