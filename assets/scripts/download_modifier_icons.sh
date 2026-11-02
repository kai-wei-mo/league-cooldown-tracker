#!/bin/bash

set -e

OUTPUT_DIR="../modifiers"
BASE="https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default"

mkdir -p "$OUTPUT_DIR"

echo "Downloading modifier icons to $OUTPUT_DIR..."

curl -s -f "$BASE/assets/items/icons2d/3158_class_t2_ionianbootsoflucidity.png" \
  -o "$OUTPUT_DIR/ionian_boots.png"
echo "  ionian_boots.png"

curl -s -f "$BASE/assets/items/icons2d/boots_tier3_ionianboots_64.png" \
  -o "$OUTPUT_DIR/crimson_lucidity.png"
echo "  crimson_lucidity.png"

curl -s -f "$BASE/v1/perk-images/styles/inspiration/cosmicinsight/cosmicinsight.png" \
  -o "$OUTPUT_DIR/cosmic_insight.png"
echo "  cosmic_insight.png"

curl -s -f "$BASE/assets/items/icons2d/3161_fighter_t3_spearofshojin.png" \
  -o "$OUTPUT_DIR/spear_of_shojin.png"
echo "  spear_of_shojin.png"

curl -s -f "$BASE/assets/items/icons2d/3118_malignance.png" \
  -o "$OUTPUT_DIR/malignance.png"
echo "  malignance.png"

curl -s -f "$BASE/assets/items/icons2d/2512_adcallin.png" \
  -o "$OUTPUT_DIR/fiendhunter_bolts.png"
echo "  fiendhunter_bolts.png"

echo "Done."
ls -la "$OUTPUT_DIR"
