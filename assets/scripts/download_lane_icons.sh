#!/bin/bash

# Download lane/role icons from Community Dragon (client position selector).
# Source: plugins/rcp-fe-lol-clash/.../position-selector/positions/
# Docs: https://github.com/communitydragon/docs/blob/master/assets.md#other-assets

set -e

BASE_URL="https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-clash/global/default/assets/images/position-selector/positions"
OUTPUT_DIR="../lanes"

mkdir -p "$OUTPUT_DIR"

# source_filename:destination_filename (app lane id)
LANE_ICONS=(
    "icon-position-top.png:top.png"
    "icon-position-jungle.png:jungle.png"
    "icon-position-middle.png:mid.png"
    "icon-position-bottom.png:adc.png"
    "icon-position-utility.png:support.png"
)

echo "Downloading lane icons to $OUTPUT_DIR..."

for entry in "${LANE_ICONS[@]}"; do
    source_file="${entry%%:*}"
    dest_file="${entry##*:}"
    echo "  $source_file -> $dest_file"
    curl -s -f "$BASE_URL/$source_file" -o "$OUTPUT_DIR/$dest_file"
done

echo "Done. Files:"
ls -la "$OUTPUT_DIR"
