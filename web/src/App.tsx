import { useCallback, useEffect, useMemo, useState } from "react";
import championNameToId from "../../assets/champion_name_to_id.json";
import { GameClock } from "./components/GameClock";
import { LaneRow, createInitialRow } from "./components/LaneRow";
import { LANES } from "./constants";
import { useCooldownTicker } from "./hooks/useCooldownTicker";
import { useGameClock } from "./hooks/useGameClock";
import type { RowState } from "./types";
import { buildChampionList } from "./utils/champions";
import { SUMMONER_SPELL_COOLDOWNS } from "./utils/summonerSpells";

function App() {
  const champions = useMemo(
    () => buildChampionList(championNameToId as Record<string, number>),
    [],
  );

  const [rows, setRows] = useState<Record<string, RowState>>(() =>
    Object.fromEntries(LANES.map((lane) => [lane.id, createInitialRow(lane)])),
  );

  const hasActiveCooldown = useMemo(
    () =>
      Object.values(rows).some(
        (r) => r.cooldown1 !== null || r.cooldown2 !== null,
      ),
    [rows],
  );

  const { gameTimeSec, setGameTimeSec } = useGameClock();
  const now = useCooldownTicker(hasActiveCooldown);

  const resetNewGame = useCallback(() => {
    setGameTimeSec(0);
    setRows((prev) => {
      const next = { ...prev };
      for (const lane of LANES) {
        next[lane.id] = {
          ...prev[lane.id],
          ionianBoots: false,
          cosmicInsight: false,
          cooldown1: null,
          cooldown2: null,
        };
      }
      return next;
    });
  }, [setGameTimeSec]);

  useEffect(() => {
    if (!hasActiveCooldown) return;
    setRows((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const lane of LANES) {
        const row = prev[lane.id];
        const updated = { ...row };
        let rowChanged = false;
        for (const slot of ["cooldown1", "cooldown2"] as const) {
          const cd = row[slot];
          if (!cd) continue;
          const remaining =
            cd.durationSec - (now - cd.startedAt) / 1000;
          if (remaining <= 0) {
            updated[slot] = null;
            rowChanged = true;
          }
        }
        if (rowChanged) {
          next[lane.id] = updated;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [now, hasActiveCooldown]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-top">
          <h1>Summoner Tracker</h1>
          <div className="game-clock-bar">
            <GameClock gameTimeSec={gameTimeSec} onSetGameTime={setGameTimeSec} />
            <button
              type="button"
              className="new-game-btn"
              onClick={resetNewGame}
            >
              New Game
            </button>
          </div>
        </div>
        <p className="app-subtitle">
          Click a summoner to start its cooldown. Click again to clear. Use the
          corner icon to swap spells. Click game time to sync with the match.
        </p>
      </header>

      <main className="tracker">
        {LANES.map((lane) => (
          <LaneRow
            key={lane.id}
            lane={lane}
            row={rows[lane.id]}
            champions={champions}
            baseCooldowns={SUMMONER_SPELL_COOLDOWNS}
            gameTimeSec={gameTimeSec}
            now={now}
            onChange={(row) =>
              setRows((prev) => ({ ...prev, [lane.id]: row }))
            }
          />
        ))}
      </main>
    </div>
  );
}

export default App;
