#!/usr/bin/env python3

from __future__ import annotations

import json
import math
import re
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ABILITIES_JSON = ROOT / "champion_abilities.json"
SKILL_ORDER_JSON = ROOT / "skill_max_order.json"
LEAGUE_PATCH_JSON = ROOT / "league_patch.json"
ABILITY_ICON_DIR = ROOT / "abilities"
ROLES = ("top", "jungle", "mid", "adc", "support")
UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)
SKILL_ORDER_RE = re.compile(
    r"\|\s*([QWE])\s*>\s*([QWE])\s*>\s*([QWE])\s*·\s*"
    r"((?:[QWER](?:\s+[QWER]){0,17}))\s*\|",
    re.IGNORECASE,
)
SKILL_MAX_FALLBACK_RE = re.compile(
    r"Skill max ([QWE])\s*>\s*([QWE])\s*>\s*([QWE])",
    re.IGNORECASE,
)
DEFAULT_MAX_ORDER = ["Q", "W", "E"]


def http_get(url: str, retries: int = 3) -> bytes | None:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                if resp.status == 404:
                    return None
                return resp.read()
        except urllib.error.HTTPError as exc:
            if exc.code == 404:
                return None
            if attempt + 1 == retries:
                print(f"  HTTP {exc.code} for {url}", file=sys.stderr)
                return None
            time.sleep(0.5 * (attempt + 1))
        except Exception as exc:
            if attempt + 1 == retries:
                print(f"  Error fetching {url}: {exc}", file=sys.stderr)
                return None
            time.sleep(0.5 * (attempt + 1))
    return None


def latest_ddragon_version() -> str:
    raw = http_get("https://ddragon.leagueoflegends.com/api/versions.json")
    if not raw:
        raise SystemExit("Failed to fetch Data Dragon versions")
    versions = json.loads(raw.decode())
    return versions[0]


def fetch_champion_index(version: str) -> dict:
    url = f"https://ddragon.leagueoflegends.com/cdn/{version}/data/en_US/champion.json"
    raw = http_get(url)
    if not raw:
        raise SystemExit("Failed to fetch champion index")
    return json.loads(raw.decode())["data"]


def fetch_champion_detail(version: str, champ_id: str) -> dict | None:
    url = (
        f"https://ddragon.leagueoflegends.com/cdn/{version}/data/en_US/champion/"
        f"{champ_id}.json"
    )
    raw = http_get(url)
    if not raw:
        return None
    return json.loads(raw.decode())["data"][champ_id]


def build_abilities(version: str, index: dict) -> dict:
    abilities: dict[str, dict] = {}
    ABILITY_ICON_DIR.mkdir(parents=True, exist_ok=True)
    keys = sorted(index.keys())
    print(f"Fetching {len(keys)} champion ability payloads ({version})...")

    def one(champ_id: str) -> tuple[str, dict | None]:
        return champ_id, fetch_champion_detail(version, champ_id)

    with ThreadPoolExecutor(max_workers=8) as pool:
        futures = [pool.submit(one, cid) for cid in keys]
        for fut in as_completed(futures):
            champ_id, detail = fut.result()
            if not detail:
                print(f"  skip {champ_id}: no detail")
                continue
            key_num = detail["key"]
            spells_out = []
            for slot, spell in zip(("Q", "W", "E", "R"), detail["spells"]):
                image_full = spell["image"]["full"]
                icon_url = (
                    f"https://ddragon.leagueoflegends.com/cdn/{version}/img/spell/"
                    f"{image_full}"
                )
                icon_path = ABILITY_ICON_DIR / image_full
                if not icon_path.exists():
                    icon_bytes = http_get(icon_url)
                    if icon_bytes:
                        icon_path.write_bytes(icon_bytes)
                spells_out.append(
                    {
                        "slot": slot,
                        "id": spell["id"],
                        "name": spell["name"],
                        "image": image_full,
                        "maxrank": spell["maxrank"],
                        "cooldown": spell["cooldown"],
                    }
                )
            abilities[key_num] = {
                "id": detail["id"],
                "name": detail["name"],
                "spells": spells_out,
            }
            print(f"  {detail['name']}")

    return abilities


def complete_skill_order(partial: list[str], max_order: list[str]) -> list[str]:
    order = [s.upper() for s in partial if s.upper() in {"Q", "W", "E", "R"}]
    ranks = {"Q": 0, "W": 0, "E": 0, "R": 0}
    for skill in order:
        ranks[skill] += 1

    priority = [s for s in max_order if s in {"Q", "W", "E"}]
    for skill in ("Q", "W", "E"):
        if skill not in priority:
            priority.append(skill)

    while len(order) < 18:
        lv = len(order) + 1
        if lv in (6, 11, 16) and ranks["R"] < 3:
            order.append("R")
            ranks["R"] += 1
            continue
        max_basic = min(5, math.ceil(lv / 2))
        placed = False
        for skill in priority:
            if ranks[skill] < max_basic:
                order.append(skill)
                ranks[skill] += 1
                placed = True
                break
        if not placed:
            for skill in ("Q", "W", "E"):
                if ranks[skill] < max_basic:
                    order.append(skill)
                    ranks[skill] += 1
                    placed = True
                    break
        if not placed:
            break
    return order


def synthesize_order(max_order: list[str]) -> list[str]:
    return complete_skill_order([], max_order)


def fetch_skill_order(slug: str, role: str) -> list[str] | None:
    url = f"https://op.gg/lol/champions/{slug}/build/{role}.md"
    raw = http_get(url, retries=2)
    if not raw:
        return None
    text = raw.decode("utf-8", errors="replace")
    match = SKILL_ORDER_RE.search(text)
    if match:
        max_order = [match.group(1).upper(), match.group(2).upper(), match.group(3).upper()]
        partial = [s.upper() for s in match.group(4).split()]
        return complete_skill_order(partial, max_order)
    fallback = SKILL_MAX_FALLBACK_RE.search(text)
    if fallback:
        max_order = [
            fallback.group(1).upper(),
            fallback.group(2).upper(),
            fallback.group(3).upper(),
        ]
        return synthesize_order(max_order)
    return None


def build_skill_orders(abilities: dict) -> dict:
    print("Fetching popular skill orders from OP.GG...")
    result: dict[str, dict[str, list[str]]] = {}
    jobs: list[tuple[str, str, str]] = []
    for key_num, entry in abilities.items():
        slug = entry["id"].lower()
        for role in ROLES:
            jobs.append((key_num, slug, role))

    done = 0

    def one(job: tuple[str, str, str]) -> tuple[str, str, list[str] | None]:
        key_num, slug, role = job
        return key_num, role, fetch_skill_order(slug, role)

    with ThreadPoolExecutor(max_workers=6) as pool:
        futures = [pool.submit(one, job) for job in jobs]
        for fut in as_completed(futures):
            key_num, role, order = fut.result()
            result.setdefault(key_num, {})
            if order:
                result[key_num][role] = order
            done += 1
            if done % 50 == 0 or done == len(jobs):
                print(f"  {done}/{len(jobs)}")

    default_order = synthesize_order(DEFAULT_MAX_ORDER)
    for key_num, roles in result.items():
        if not roles:
            for role in ROLES:
                roles[role] = list(default_order)
            continue
        fallback = next(iter(roles.values()))
        for role in ROLES:
            if role not in roles:
                roles[role] = list(fallback)

    return result


def write_league_patch(version: str) -> None:
    LEAGUE_PATCH_JSON.write_text(
        json.dumps({"ddragonVersion": version}, indent=2) + "\n"
    )
    print(f"Wrote {LEAGUE_PATCH_JSON} ({version})")


def main() -> None:
    skills_only = "--skills-only" in sys.argv
    version = latest_ddragon_version()
    print(f"Data Dragon version: {version}")
    write_league_patch(version)

    if skills_only and ABILITIES_JSON.exists():
        abilities = json.loads(ABILITIES_JSON.read_text())
        print(f"Using existing {ABILITIES_JSON.name} ({len(abilities)} champs)")
    else:
        index = fetch_champion_index(version)
        abilities = build_abilities(version, index)
        ABILITIES_JSON.write_text(json.dumps(abilities, indent=2, sort_keys=True) + "\n")
        print(f"Wrote {ABILITIES_JSON}")

    skill_orders = build_skill_orders(abilities)
    SKILL_ORDER_JSON.write_text(json.dumps(skill_orders, indent=2, sort_keys=True) + "\n")
    print(f"Wrote {SKILL_ORDER_JSON}")
    print("Done.")


if __name__ == "__main__":
    main()
