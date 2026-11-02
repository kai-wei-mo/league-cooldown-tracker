# league-cooldown-tracker

Track summoner spells and champion ability cooldowns for all five lanes in a Summoner's Rift game.

![App demo](docs/demo.png)

## Usage

```bash
make
```

See [Makefile](Makefile) for more details.

### Features

- Five champions with lane icons (Top, Jungle, Mid, ADC, Support)
- Champion picker with champ icons and search by name
- Summoner spells; role defaults and ability to change spells
- Click a summoner icon to start cooldown; click again to cancel
- Summoner haste: Ionian Boots (+10), Cosmic Insight (+18), mid-only Crimson Lucidity (+20; replaces Ionian)
- Top lane quest checkbox: bonus Unleashed Teleport (390s) if no TP, or Unleashed CD −30s (300–210 by level) if TP was equipped
- QWER ability icons with effective cooldowns from champion level + Ability Haste
- Level and Ability Haste steppers (AH ±5) for quick in-game updates
- Ability items: Spear of Shojin (+25 basic ability haste), Malignance (+20 ult haste), Fiendhunter Bolts (+30 ult haste)
- Click ultimate to track its cooldown (basic abilities are display-only)
- Skill ranks follow baked popular full skill order per champ/role (from OP.GG)

### Refreshing game data

From `assets/scripts`:

```bash
./download_modifier_icons.sh
python3 download_ability_data.py
```

`download_ability_data.py` pulls Data Dragon ability cooldowns/icons and OP.GG skill-max orders.
