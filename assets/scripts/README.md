# assets/scripts

Refresh local game data used by the web app.

```bash
./download_summoner_spell_cooldowns.sh
./download_summoner_spell_icons.sh
./download_champion_icons.sh
./download_lane_icons.sh
./download_modifier_icons.sh
python3 download_ability_data.py
```

`download_ability_data.py` writes `champion_abilities.json`, `skill_max_order.json`, and ability icons under `assets/abilities/`.
