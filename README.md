# league-summoner-tracker

Tracking summoner spells for all five lanes in a Summoner's Rift game.

![App demo](demo.png)

## Web app

```bash
cd web
npm install
npm run dev
```

Open the URL shown in the terminal (default `http://localhost:5173`).

## Docker (production)

Build and run the static app behind nginx:

```bash
docker build -t league-summoner-tracker .
docker run --rm -p 8080:80 league-summoner-tracker
```

Open `http://localhost:8080`.

The image runs a multi-stage build: Node builds the Vite app (including assets from `assets/`), then nginx serves `web/dist`.

### Features

- Five champions with lane icons (Top, Jungle, Mid, ADC, Support)
- Champion picker with champ icons and search by name
- Summoner spells; role defaults and ability to change spells
- Click a summoner icon to start cooldown; click again to cancel
- Cooldowns reduced by Ionian Boots (+10) and Cosmic Insight (+18) summoner spell haste
