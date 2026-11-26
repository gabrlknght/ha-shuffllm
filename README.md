# LLM Deckbuilder for Home Assistant

Show your [LLM Deckbuilder](https://github.com/gabrlknght/llm-deckbuilder) rankings, stats and trends on a Home Assistant dashboard. The card draws the same images as the app's Share dialog: the Ranks board, a deck you pick, one card, your Stats, or your Trends, with optional tabs to switch between your view, Stats and Trends. It updates within a second of any change in the app.

![A Home Assistant dashboard in the dark theme with three LLM Deckbuilder cards drawn like built-in cards, each with Ranks, Stats and Trends tabs: My LLM rankings, My LLM stats with tiles, makers and a chart, and My LLM trends with the last 30 days' changes](https://raw.githubusercontent.com/gabrlknght/ha-llm-deckbuilder/main/images/ha-dashboard-dark.png)

One install gives you both parts:

- **The integration** reads the app and adds sensors: the top model, plus the kept, dropped, new (not yet kept or dropped) and total counts.
- **The card** (`custom:llm-deckbuilder-card`) draws the rankings and stats from those sensors. The integration loads it on every dashboard, so there's no separate resource to add.

## What you need

- LLM Deckbuilder **v1.0 or later**, running where Home Assistant can reach it: the installed service (`--install-service`), `--serve`, or Docker.
- Home Assistant **2025.2** or later.

## Install

1. In Home Assistant, go to **Settings → Marketplace → Add from link** and enter `https://github.com/gabrlknght/ha-llm-deckbuilder`. On versions before 2026.11, add it as a custom repository in HACS (type: Integration). Restart when asked.
2. In LLM Deckbuilder, open **Share → Home Assistant**. It shows the app's address and makes a **read-only token**.
3. In Home Assistant, go to **Settings → Devices & services → Add integration → LLM Deckbuilder**, then paste the address and the token.
4. Add the card: edit a dashboard, choose **Add card → LLM Deckbuilder**, or paste the YAML that the Share dialog gives you.

After an update, restart Home Assistant and hard-refresh the dashboard (Ctrl+Shift+R, or Cmd+Shift+R on a Mac) so the browser loads the new card. In the companion app, clear its frontend cache from the app settings.

The token can read your rankings and its change events, and nothing else. It can't edit, delete, import or sign in. The app keeps only a hash of it. Making a new token replaces the old one, and revoking it in the app makes Home Assistant ask for a new one. If the app's sign-in is off (`ACCESS_KEY=off`), leave the token empty.

## The card

Left on **Follow Home Assistant**, the card looks like a built-in one: Home Assistant's own header, your theme's colours, light or dark, and standard card padding. The rank cards, stats and charts keep their colours.

![The same dashboard in Home Assistant's light theme](https://raw.githubusercontent.com/gabrlknght/ha-llm-deckbuilder/main/images/ha-dashboard-light.png)

For the Deckbuilder look, pick **Clear** (its header on your dashboard's colours), **Dark** or **Light**:

![Three cards in the Deckbuilder look: Ranks in Clear, a deck in Dark, and one card in Light](https://raw.githubusercontent.com/gabrlknght/ha-llm-deckbuilder/main/images/ha-themes.png)

Every option is in the card editor, with a live preview:

<p align="center"><img src="https://raw.githubusercontent.com/gabrlknght/ha-llm-deckbuilder/main/images/ha-editor.png" width="560" alt="The card editor: the sensor, what to show, shape, theme, title, subtitle, places on the board, and switches for the bottom of the board, totals, details, notes, tap to open the app, the Stats and Trends tabs, and branding, with a live preview"></p>

Or in YAML:

```yaml
type: custom:llm-deckbuilder-card
entity: sensor.llm_deckbuilder_top_model
mode: board        # board | deck | card | stats | trends
size: square       # auto (fit to the card) | square | desktop (16:9) | phone (9:16)
theme: auto        # auto (like a built-in card) | clear | dark | light
branding: true     # the small Harbinger mark at the bottom; false hides it
top: 5             # board: places shown
insights: 3        # trends: sentences per side, 3 or 5
losers: false      # board: also the biggest losers
stats: true        # kept / dropped / new
meta: true         # maker, server, quant, size
notes: false       # your notes on each card (may be private)
title: ""          # empty: the default title
subtitle: ""       # empty: "Rated by hand on my own hardware · month"; {date} is the month, "-" hides it
picks:             # deck: up to 12 model names (empty: your top 6)
  - "Qwen3-30B-A3B"
card: ""           # card: a model name (empty: your top model)
open_app: true     # tapping the card opens LLM Deckbuilder
tabs: false        # tabs above the image: this view, Stats and Trends (Ranks first when mode is stats or trends)
```

`size: auto` lays the card out for its own width instead of shrinking a fixed picture: body text shows at about 14 px (more if your browser's text size is larger, up to 16 px), narrow columns get one-column layouts and two-line rows, and the card grows as tall as its content. The fixed shapes draw a 1080-pixel image, so in a narrow column their text is small.

`mode: trends` sums up the last 30 days in a few plain sentences: a green **Rising** list (your #1 holding, the maker of the month, newcomers, climbers and why they climbed) and a red **Falling** list (cards that slipped and why, drops, and cards you keep changing your mind on). `insights` sets 3 or 5 per side. It's worked out from your own keeps, drops and ratings with plain rules, no AI involved, and it's the same list as the Trends panel in the app's Stats view.

`theme: auto` makes the card look like a built-in one: Home Assistant's own card header for the title (a subtitle line only if you set one), your dashboard's colours, light or dark, and 16 px padding. The rows and Stats panels are the same in every theme. `dark` and `light` draw the Deckbuilder look on its own background.

`branding: true` puts only the small Harbinger mark at the bottom, in the theme's secondary colour; it links to harbinger-industries.net. `false` leaves it out. The older `brand:` setting still works when `branding` isn't set (`small` or `large` for on, `off` for off).

`theme: clear` keeps the Deckbuilder header and draws no background of its own, so the card takes on your dashboard: its card background (see-through themes too), text, secondary text and divider colours. Places 1–3 keep gold, silver and bronze, kept stays green and dropped red. If your theme's secondary text is too faint to read on its card background, the card darkens or lightens it until it is.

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
