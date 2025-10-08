#!/bin/bash

# Fetch summoner spell cooldowns from Community Dragon and write name -> CD JSON.

set -e

API_URL="https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/summoner-spells.json"
OUTPUT_FILE="../summoner_spell_cooldown.json"

echo "Fetching summoner spell data from Community Dragon..."

if ! curl -s -f "$API_URL" -o /tmp/summoner-spells.json; then
    echo "Error: Failed to fetch summoner spell data from $API_URL"
    exit 1
fi

echo "Building summoner spell cooldown map..."

# Prefer CLASSIC (Summoner's Rift) entries when a spell name appears more than once
# (e.g. Flash also has ARAM/CHERRY variants with different cooldowns).
jq '
  [.[]
    | select(.name != null and .name != "")
    | select(.name | test("^Placeholder") | not)
    | select(.gameModes | index("CLASSIC") or index("ARAM"))
  ]
  | group_by(.name)
  | map(
      ([.[] | select(.gameModes | index("CLASSIC"))][0] // .[0])
    )
  | map({(.name): .cooldown})
  | add
' /tmp/summoner-spells.json > "$OUTPUT_FILE"

rm -f /tmp/summoner-spells.json

echo "Summoner spell cooldown map written to $OUTPUT_FILE"
jq '.' "$OUTPUT_FILE"
