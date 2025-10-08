#!/bin/bash

# Script to fetch League of Legends champion summary data (ID and names)

set -e

API_URL="https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-summary.json"
OUTPUT_FILE="champion_summary.json"
ID_TO_NAME_FILE="../champion_id_to_name.json"
NAME_TO_ID_FILE="../champion_name_to_id.json"

echo "Fetching from Community Dragon API..."

if ! curl -s -f "$API_URL" -o "$OUTPUT_FILE"; then
    echo "Error: Failed to fetch champion summary data from $API_URL"
    exit 1
fi

echo "Successfully downloaded $OUTPUT_FILE"

echo "Creating champion lookup tables..."

# Create ID -> Name mapping (e.g., {"1": "Annie", "2": "Olaf", ...})
jq 'map({(.id | tostring): .name}) | add' "$OUTPUT_FILE" > "$ID_TO_NAME_FILE"

# Create Name -> ID mapping (e.g., {"Annie": 1, "Olaf": 2, ...})
jq 'map({(.name): .id}) | add' "$OUTPUT_FILE" > "$NAME_TO_ID_FILE"

echo "Champion lookup tables created:"
echo "  - $ID_TO_NAME_FILE (champion_name[id] -> name)"
echo "  - $NAME_TO_ID_FILE (champion_id[name] -> id)"
