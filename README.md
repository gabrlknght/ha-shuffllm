# LLM Deckbuilder for Home Assistant

Show your [LLM Deckbuilder](https://github.com/gabrlknght/llm-deckbuilder) rankings on a Home Assistant dashboard. The card draws the same images as the app's Share dialog: the Ranks board, a deck you pick, or one card. It updates within a second of any change in the app.

One install gives you both parts:

- **The integration** reads the app and adds sensors: the top model, plus the kept, dropped, to-review and total counts.
- **The card** (`custom:llm-deckbuilder-card`) draws the rankings from those sensors. The integration loads it on every dashboard, so there's no separate resource to add.

## What you need

- LLM Deckbuilder **v1.0 or later**, running where Home Assistant can reach it: the installed service (`--install-service`), `--serve`, or Docker.
- Home Assistant **2025.2** or later.

## Install

1. In Home Assistant, go to **Settings → Marketplace → Add from link** and enter `https://github.com/gabrlknght/ha-llm-deckbuilder`. On versions before 2026.11, add it as a custom repository in HACS (type: Integration). Restart when asked.
2. In LLM Deckbuilder, open **Share → Home Assistant**. It shows the app's address and makes a **read-only token**.
3. In Home Assistant, go to **Settings → Devices & services → Add integration → LLM Deckbuilder**, then paste the address and the token.
4. Add the card: edit a dashboard, choose **Add card → LLM Deckbuilder**, or paste the YAML that the Share dialog gives you.

The token can read your rankings and its change events, and nothing else. It can't edit, delete, import or sign in. The app keeps only a hash of it. Making a new token replaces the old one, and revoking it in the app makes Home Assistant ask for a new one. If the app's sign-in is off (`ACCESS_KEY=off`), leave the token empty.

## The card

```yaml
type: custom:llm-deckbuilder-card
entity: sensor.llm_deckbuilder_top_model
mode: board        # board | deck | card
size: square       # square | desktop (16:9) | phone (9:16)
theme: auto        # auto (follows Home Assistant) | dark | light
brand: small       # large | small | off
top: 5             # board: places shown
losers: false      # board: also the biggest losers
stats: true        # kept / dropped / to review
meta: true         # maker, server, quant, size
notes: false       # your notes on each card (may be private)
title: ""          # empty: the default title
picks:             # deck: up to 12 model names (empty: your top 6)
  - "Qwen3-30B-A3B"
card: ""           # card: a model name (empty: your top model)
open_app: true     # tapping the card opens LLM Deckbuilder
```

Text is drawn for a 1080-pixel image, so in a narrow column `square` is easier to read than `desktop`.

## How it stays current

The integration keeps the app's event stream (`/api/events`) open. After any change, the app sends the new scoreboard revision once things settle, and Home Assistant fetches `/api/scoreboard` straight away. If the stream drops (for example, the app restarts), the integration reconnects and catches up. It also polls every 5 minutes as a fallback. If the app is unreachable, the sensors go unavailable and the card shows the last rankings it drew, marked offline.

## Development

The card draws with the app's own `static/share-draw.js` and `makers.js`, so it can't drift from the Share dialog. After changing `card/card.js` or updating the app, rebuild the card and commit the result, because the Marketplace installs the repo as it is:

```bash
python3 scripts/build_card.py ../llm-deckbuilder     # path to the app's checkout
```

The integration's icon (`custom_components/llm_deckbuilder/brand/`, read by Home Assistant 2026.3+ and the Marketplace) is the app's own `static/logo.svg`, rendered to PNG. Remake it after changing the logo (needs Inkscape and Pillow):

```bash
python3 scripts/build_brand.py ../llm-deckbuilder
```

Tests run in Home Assistant's own test harness against a real app, reached over the LAN so that the token is required:

```bash
pip install pytest-homeassistant-custom-component home-assistant-frontend
HOST=0.0.0.0 PORT=9913 llm-deckbuilder &            # any v1 build
DECK_URL=http://<this machine's LAN IP>:9913 pytest
```

## License

GPL-3.0, like LLM Deckbuilder. Maker logos are from LobeHub Icons (MIT); the trademarks belong to their owners. Fonts are Inter and Orbitron (SIL OFL 1.1).
