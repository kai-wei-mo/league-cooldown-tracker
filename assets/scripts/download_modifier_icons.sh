#!/bin/bash

# Download icons for cooldown modifiers (Ionian Boots, Cosmic Insight rune).
# Item/rune paths from plugins/rcp-be-lol-game-data/global/default/v1/

set -e

OUTPUT_DIR="../modifiers"

mkdir -p "$OUTPUT_DIR"

IONIAN_URL="https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/assets/items/icons2d/3158_class_t2_ionianbootsoflucidity.png"
COSMIC_URL="https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perk-images/styles/inspiration/cosmicinsight/cosmicinsight.png"

echo "Downloading modifier icons to $OUTPUT_DIR..."

curl -s -f "$IONIAN_URL" -o "$OUTPUT_DIR/ionian_boots.png"
echo "  ionian_boots.png (item 3158)"

curl -s -f "$COSMIC_URL" -o "$OUTPUT_DIR/cosmic_insight.png"
echo "  cosmic_insight.png (rune Cosmic Insight)"

echo "Done."
ls -la "$OUTPUT_DIR"
