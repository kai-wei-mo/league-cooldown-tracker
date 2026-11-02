import { useMemo, type CSSProperties } from "react";
import type { AbilitySlot as AbilitySlotKey, ActiveCooldown } from "../types";
import {
  formatAbilityCooldown,
  formatCooldown,
  getCooldownProgress,
  getRemainingSec,
} from "../utils/cooldown";
import { formatGameTime } from "../utils/gameTime";

interface AbilitySlotProps {
  slot: AbilitySlotKey;
  name: string;
  imageSrc: string;
  rank: number;
  effectiveCooldownSec: number | null;
  trackable?: boolean;
  cooldown?: ActiveCooldown | null;
  now?: number;
  onToggleCooldown?: () => void;
}

export function AbilitySlotView({
  slot,
  name,
  imageSrc,
  rank,
  effectiveCooldownSec,
  trackable = false,
  cooldown = null,
  now = Date.now(),
  onToggleCooldown,
}: AbilitySlotProps) {
  const learned = rank > 0;
  const onCooldown =
    trackable && cooldown !== null && getRemainingSec(cooldown.startedAt, cooldown.durationSec, now) > 0;
  const remaining = onCooldown && cooldown
    ? getRemainingSec(cooldown.startedAt, cooldown.durationSec, now)
    : 0;
  const dialProgress =
    onCooldown && cooldown
      ? getCooldownProgress(cooldown.startedAt, cooldown.durationSec, now)
      : 0;
  const dialStyle = useMemo(
    () =>
      ({
        "--cd-revealed": `${(1 - dialProgress) * 360}deg`,
      }) as CSSProperties,
    [dialProgress],
  );

  const offCooldownDisplay =
    onCooldown && cooldown
      ? formatGameTime(cooldown.offCooldownGameTimeSec)
      : "";

  const cdLabel =
    effectiveCooldownSec === null
      ? "—"
      : `${formatAbilityCooldown(effectiveCooldownSec)}s`;

  const body = (
    <>
      <img src={imageSrc} alt={name} className="ability-img" />
      <span className="ability-key">{slot}</span>
      {rank > 0 ? <span className="ability-rank">{rank}</span> : null}
      {onCooldown ? (
        <>
          <div className="cooldown-dial" style={dialStyle} aria-hidden />
          <span className="cooldown-timer">{formatCooldown(remaining)}</span>
        </>
      ) : null}
    </>
  );

  return (
    <div className="ability-slot-group">
      {trackable ? (
        <button
          type="button"
          className={`ability-btn ${!learned ? "unlearned" : ""} ${onCooldown ? "on-cooldown" : ""}`}
          onClick={onToggleCooldown}
          disabled={!learned}
          title={
            !learned
              ? `${name} not learned`
              : onCooldown
                ? "Click to clear ultimate cooldown"
                : `Click to start ${name} cooldown (${cdLabel})`
          }
        >
          {body}
        </button>
      ) : (
        <div
          className={`ability-btn static ${!learned ? "unlearned" : ""}`}
          title={learned ? `${name} — ${cdLabel}` : `${name} not learned`}
        >
          {body}
        </div>
      )}
      <span className="ability-cd-label">{cdLabel}</span>
      {trackable ? (
        <input
          className="spell-off-time"
          type="text"
          readOnly
          value={offCooldownDisplay}
          placeholder="--:--"
          title="In-game time when ultimate is back up"
          aria-label={`${name} ready at`}
          tabIndex={-1}
        />
      ) : null}
    </div>
  );
}
