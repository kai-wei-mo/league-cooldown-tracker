import { useEffect, useRef, useState } from "react";
import { formatGameTime, parseGameTime } from "../utils/gameTime";

interface GameClockProps {
  gameTimeSec: number;
  onSetGameTime: (sec: number) => void;
}

export function GameClock({ gameTimeSec, onSetGameTime }: GameClockProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const display = formatGameTime(gameTimeSec);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const startEditing = () => {
    setDraft(display);
    setEditing(true);
  };

  const commit = () => {
    const parsed = parseGameTime(draft);
    if (parsed !== null) onSetGameTime(parsed);
    setEditing(false);
  };

  const cancel = () => setEditing(false);

  return (
    <div className="game-clock">
      <span className="game-clock-label">Game time</span>
      {editing ? (
        <input
          ref={inputRef}
          className="game-clock-input"
          type="text"
          inputMode="numeric"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commit();
            } else if (e.key === "Escape") {
              e.preventDefault();
              cancel();
            }
          }}
          aria-label="Set in-game time (m:ss)"
          placeholder="m:ss"
        />
      ) : (
        <button
          type="button"
          className="game-clock-display"
          onClick={startEditing}
          title="Click to set game time"
        >
          {display}
        </button>
      )}
    </div>
  );
}
