import { useCallback, useEffect, useMemo, useState } from "react";
import championNameToId from "../../assets/champion_name_to_id.json";
import { GameClock } from "./components/GameClock";
import { GitHubIcon } from "./components/GitHubIcon";
import { LaneRow, createInitialRow } from "./components/LaneRow";
import { APP_VERSION, GITHUB_REPO_URL, LANES, MIN_CHAMPION_LEVEL } from "./constants";
import { useCooldownTicker } from "./hooks/useCooldownTicker";
import { useGameClock } from "./hooks/useGameClock";
import type { RowState } from "./types";
import { buildChampionList } from "./utils/champions";
import { getLeaguePatchLabel } from "./utils/leaguePatch";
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
        (r) =>
          r.cooldown1 !== null ||
          r.cooldown2 !== null ||
          r.cooldown3 !== null ||
          r.ultCooldown !== null,
      ),
    [rows],
  );

  const { gameTimeSec, setGameTimeSec } = useGameClock();
  const now = useCooldownTicker(hasActiveCooldown);
  const leaguePatch = useMemo(() => getLeaguePatchLabel(), []);

  const resetNewGame = useCallback(() => {
    setGameTimeSec(0);
    setRows((prev) => {
      const next = { ...prev };
      for (const lane of LANES) {
        next[lane.id] = {
          ...prev[lane.id],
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
        for (const slot of [
          "cooldown1",
          "cooldown2",
          "cooldown3",
          "ultCooldown",
        ] as const) {
          const cd = row[slot];
          if (!cd) continue;
          const remaining = cd.durationSec - (now - cd.startedAt) / 1000;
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
          <div className="app-title-block">
            <h1>Cooldown Tracker</h1>
            <div className="app-meta">
              <span>Patch {leaguePatch}</span>
              <span className="app-meta-sep" aria-hidden="true">
                ·
              </span>
              <span className="app-meta-version">
                <span>{APP_VERSION}</span>
                <a
                  className="app-meta-github"
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open GitHub repository"
                  title="GitHub"
                >
                  <GitHubIcon />
                </a>
              </span>
            </div>
          </div>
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
