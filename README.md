<p align="center"><img src="images/header.svg" width="460" alt="The ShuffLLM logo and the Home Assistant logo, side by side"></p>

<h1 align="center">ShuffLLM for Home Assistant</h1>

<p align="center">
  <a href="https://github.com/gabrlknght/ha-shuffllm/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/gabrlknght/ha-shuffllm?label=release&color=5b9cff"></a>
  <img alt="Home Assistant 2025.2+" src="https://img.shields.io/badge/Home%20Assistant-2025.2%2B-18bcf2">
  <img alt="Installs from the Home Assistant Marketplace" src="https://img.shields.io/badge/installs%20from-Marketplace-18bcf2">
  <a href="LICENSE"><img alt="License: GPL v3" src="https://img.shields.io/badge/license-GPLv3-5b9cff"></a>
  <img alt="Local push: no cloud" src="https://img.shields.io/badge/iot%20class-local%20push-34d399">
  <img alt="7 languages" src="https://img.shields.io/badge/languages-7-8a96a8">
</p>

<p align="center">
  <a href="https://ko-fi.com/sevendaysin"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Support ShuffLLM on Ko-fi"></a>
</p>

Put your [ShuffLLM](https://github.com/gabrlknght/shuffllm) rankings, stats and trends on a Home Assistant dashboard. The card draws with the same code as the app's Share dialog, so what's on your dashboard matches what you'd share.

![A Home Assistant dashboard in the dark theme with three ShuffLLM cards drawn like built-in cards, each with Ranks, Stats and Trends tabs: My LLM rankings, My LLM stats with tiles, makers and a chart, and My LLM trends with the last 30 days' changes](images/ha-dashboard-dark.png)

- **Live.** The card redraws within a second of any keep, drop or rating in the app.
- **Looks native.** Left on Follow Home Assistant, it uses Home Assistant's own card header and your theme's colours, light or dark.
- **Six views.** The Ranks board, your tier list, a deck you pick, one card, Stats, or Trends. Optional tabs switch between your view, Stats and Trends.
- **Any column.** `size: auto` lays it out for the card's width, or pick square, 16:9 or 9:16.
- **Read-only.** Home Assistant gets a token that can read your rankings and nothing else.
- **Sensors too.** The top model and your kept, dropped and new counts, ready for automations.

One install gives you both parts:

- **The integration** reads the app and adds sensors: the top model, plus the kept, dropped, new (not yet kept or dropped) and total counts.
- **The card** (`custom:shuffllm-card`) draws the rankings and stats from those sensors. The integration loads it on every dashboard, so there's no separate resource to add.

## What you need

- ShuffLLM **0.9 or later**, running where Home Assistant can reach it: the installed service (`--install-service`), `--serve`, or Docker.
- Home Assistant **2025.2** or later.

## Install

1. In Home Assistant, go to **Settings → Marketplace → Add from link** and enter `https://github.com/gabrlknght/ha-shuffllm`. On versions before 2026.11, add it as a custom repository in HACS (type: Integration). Restart when asked.
2. In ShuffLLM, open **Share → Home Assistant**. It shows the app's address and makes a **read-only token**.
3. In Home Assistant, go to **Settings → Devices & services → Add integration → ShuffLLM**, then paste the address and the token.
4. Add the card: edit a dashboard, choose **Add card → ShuffLLM**, or paste the YAML that the Share dialog gives you.

After an update, restart Home Assistant and hard-refresh the dashboard (Ctrl+Shift+R, or Cmd+Shift+R on a Mac) so the browser loads the new card. In the companion app, clear its frontend cache from the app settings.

The token can read your rankings and its change events, and nothing else. It can't edit, delete, import or sign in. The app keeps only a hash of it. Making a new token replaces the old one, and revoking it in the app makes Home Assistant ask for a new one. If the app's sign-in is off (`ACCESS_KEY=off`), leave the token empty.

## The card

Left on **Follow Home Assistant**, the card looks like a built-in one: Home Assistant's own header, your theme's colours, light or dark, and standard card padding. The rank cards, stats and charts keep their colours.

![The same dashboard in Home Assistant's light theme](images/ha-dashboard-light.png)

For the ShuffLLM look, pick **Clear**, **Dark**, **Light** or **Neo Skyline** (`neo`), the app's neon night theme:

![Three cards in the ShuffLLM look: Ranks in Clear, a deck in Neo Skyline, and one card in Light](images/ha-themes.png)

**Clear** keeps the ShuffLLM header and draws no background of its own, so the card takes on your dashboard: its card background (see-through themes too), text and divider colours. Places 1 to 3 keep gold, silver and bronze, kept stays green and dropped red. If your theme's secondary text is too faint to read on its card background, the card darkens or lightens it until it is. **Dark** and **Light** draw the ShuffLLM look on its own background.

The card, its editor and the integration's setup follow your Home Assistant language: English, Deutsch, Español, Français, 日本語, Português (Brasil) or 简体中文, the same languages as the app. Any other language shows English.

The views are the same images as the app's Share dialog, in any of the fixed shapes:

<table>
  <tr>
    <td width="28%" align="center"><img src="images/share-board-phone.png" alt="A phone-shaped image: the Ranks board with the best winners and biggest losers, deck totals and ShuffLLM branding"><br><sub><code>mode: board</code> · <code>size: phone</code></sub></td>
    <td width="36%" align="center"><img src="images/share-deck-square.png" alt="A square image in the light theme: six kept models laid out as trading cards"><br><sub><code>mode: deck</code> · <code>size: square</code> · <code>theme: light</code></sub></td>
    <td width="36%" align="center"><img src="images/share-card-desktop.png" alt="A 16:9 image: one card with its rank, score, details and note beside it"><br><sub><code>mode: card</code> · <code>size: desktop</code></sub></td>
  </tr>
  <tr>
    <td width="28%" align="center"><img src="images/share-tiers-phone.png" alt="A phone-shaped tier list in Neo Skyline: neon S to F labels, each card's logo and name in its row, rows S, A and C tinted in their own colours, the city along the bottom"><br><sub><code>mode: tiers</code> · <code>size: phone</code> · <code>theme: neo</code></sub></td>
    <td width="72%" colspan="2"></td>
  </tr>
</table>

Every option is in the card editor, with a live preview:

<p align="center"><img src="images/ha-editor.png" width="560" alt="The card editor: the sensor, what to show, shape, theme, title, subtitle, a folded section for your own headings, places on the board, and switches for the bottom of the board, totals, details, notes, tap to open the app, the Stats and Trends tabs, and branding, with a live preview"></p>

Or in YAML:

```yaml
type: custom:shuffllm-card
entity: sensor.shuffllm_top_model
mode: board        # board | tiers | deck | card | stats | trends
size: square       # auto (fit to the card) | square | desktop (16:9) | phone (9:16)
theme: auto        # auto (like a built-in card) | clear | dark | light | neo
branding: true     # the small Harbinger mark at the bottom; false hides it
top: 5             # board: places shown
insights: 3        # trends: sentences per side, 3 or 5
losers: false      # board: also the losers
stats: true        # kept / dropped / new
meta: true         # maker, server, quant, size
notes: false       # your notes on each card (may be private)
title: ""          # empty: the default title
subtitle: ""       # empty: the month and year; {date} is the month and year, "-" hides it
winners_label: "" # board: your own heading for the winners (empty: "Winners")
losers_label: ""  # board: your own heading for the losers (empty: "Losers")
rising_label: ""  # trends: your own heading for the rising list (empty: "Rising")
falling_label: "" # trends: your own heading for the falling list (empty: "Falling")
picks:             # deck: up to 12 model names (empty: your top 6)
  - "Qwen3-30B-A3B"
card: ""           # card: a model name (empty: your top model)
open_app: true     # tapping the card opens ShuffLLM
tabs: false        # tabs above the image: this view, Stats and Trends (Ranks first when mode is stats or trends)
```

`size: auto` lays the card out for its own width instead of shrinking a fixed picture: body text shows at about 14 px (more if your browser's text size is larger, up to 16 px), narrow columns get one-column layouts and two-line rows, and the card grows as tall as its content. The fixed shapes draw a 1080-pixel image, so in a narrow column their text is small.

`mode: tiers` draws the app's Tiers view: rows S to F (5★ to 1★ if your deck grades in stars) in the row colours you picked in the app, each card's logo and name in its row, in ladder order. Model names on a coloured row are dark or light, whichever reads better on that colour. When your deck grades in tiers or both, Ranks rows end in the card's rank badge and `mode: card` stamps it on the card. The grading and row colours come from the app (ShuffLLM 0.9 or later), so there's nothing to set here.

`mode: trends` sums up the last 30 days in a few plain sentences: a green **Rising** list (your #1 holding, the maker of the month, newcomers, climbers and why they climbed) and a red **Falling** list (cards that slipped and why, drops, and cards you keep changing your mind on). `insights` sets 3 or 5 per side. It's worked out from your own keeps, drops and ratings with plain rules, no AI involved, and it's the same list as the Trends panel in the app's Stats view.

`branding: true` puts only the small Harbinger mark at the bottom, in the theme's secondary colour; it links to harbinger-industries.net. `false` leaves it out. The older `brand:` setting still works when `branding` isn't set (`small` or `large` for on, `off` for off).

## How it stays current

The integration keeps the app's event stream (`/api/events`) open. After any change, the app sends the new scoreboard revision once things settle, and Home Assistant fetches `/api/scoreboard` straight away. It also polls every 5 minutes as a fallback.

If the stream drops, the integration checks the app at once. When the app can't be reached, the sensors go unavailable within a second or two, and the card keeps showing your last rankings with an **Offline** row above them. The card also saves that last scoreboard in your browser, so it's still there after a page reload. The integration tries to reconnect every few seconds (never more than 10 apart), and the card is back within a second of the app returning, with the same token: nothing to set up again.

## Privacy

- The integration talks only to your ShuffLLM, at the address you give it. Nothing goes to the internet: no cloud service, no account, no telemetry. The card's fonts and logos are bundled.
- Home Assistant holds your scoreboard in the Top model sensor, so anyone who can see that sensor can see your cards, including your notes on them. The card shows notes only with `notes: true`. Home Assistant's history database skips the card list: it keeps the counts and a few details of the top model, not your deck.
- Each browser that shows the card keeps the last scoreboard in its local storage, so it can still draw it while the app is offline. Clearing the site's data removes it.
- The token is read-only. Revoke it in the app (Share → Home Assistant) and Home Assistant can't read your deck any more.

## Troubleshooting

- **"Couldn't reach ShuffLLM"** when adding the integration. The app has to listen on your network: run it as the installed service, with `--serve`, or in Docker with its port published. Use the address Share → Home Assistant shows, with the computer's network IP, not `localhost` or `127.0.0.1`. Those point at Home Assistant itself. A port goes after the address with a colon (`http://192.168.1.20:9876`); an `https://` address without one uses 443. The Home Assistant log (Settings → System → Logs) says what went wrong.
- **"The server's HTTPS certificate isn't trusted"** with an `https://` address behind a reverse proxy (Caddy, Traefik, nginx). The certificate is self-signed or from your own CA, such as Caddy's local one, and Home Assistant doesn't trust it. If it's your own server, turn off **Verify the server's certificate** when adding the integration (or in Reconfigure). The connection stays encrypted; Home Assistant just doesn't check who signed the certificate.
- **The card isn't in the card picker, or looks out of date.** Restart Home Assistant, then hard-refresh the dashboard (Ctrl+Shift+R, or Cmd+Shift+R on a Mac). In the companion app, clear its frontend cache.
- **The card says Offline.** Home Assistant can't reach the app right now, so the card shows your last rankings. When the app is back, the card catches up within seconds by itself.
- **Home Assistant asks for a new token.** The token was revoked or replaced in the app. Make a new one in Share → Home Assistant and paste it in. Your dashboards and settings stay as they are.
- **"Too many wrong tokens."** The app blocks an address for a minute after repeated wrong tokens. Wait a minute, then try again.
- **The app moved to a new address.** Go to Settings → Devices & services → ShuffLLM → ⋮ → Reconfigure, and enter the new address.

Something else? [Open an issue](https://github.com/gabrlknght/ha-shuffllm/issues) with your Home Assistant and ShuffLLM versions.

## Development

The card draws with the app's own `static/share-draw.js` and `makers.js`, so it can't drift from the Share dialog. After changing `card/card.js` or updating the app, rebuild the card and commit the result, because the Marketplace installs the repo as it is:

```bash
python3 scripts/build_card.py ../shuffllm     # path to the app's checkout
```

The card's own words (editor labels, help, messages) are in `card/i18n.json`, one block per language. The build stops if a language is missing a string. The integration's setup and sensor names are in `custom_components/shuffllm/translations/` (Home Assistant calls Simplified Chinese `zh-Hans`).

The integration's icon (`custom_components/shuffllm/brand/`, read by Home Assistant 2026.3+ and the Marketplace) is the app's own `static/logo.svg`, rendered to PNG. Remake it after changing the logo (needs Inkscape and Pillow):

```bash
python3 scripts/build_brand.py ../shuffllm
```

Tests run in Home Assistant's own test harness against a real app, reached over the LAN so that the token is required:

```bash
pip install pytest-homeassistant-custom-component home-assistant-frontend
HOST=0.0.0.0 PORT=9913 shuffllm &            # any 0.9 build
DECK_URL=http://<this machine's LAN IP>:9913 DECK_BIN=$(which shuffllm) pytest
```

With `DECK_BIN` set, one test also stops and restarts its own copy of the app, to check that the sensors go offline and come back by themselves.

## License

[GPL-3.0-only](LICENSE), like ShuffLLM. You can use, study, change and share it. If you distribute it or a modified version, include the source and keep it under GPLv3.

**No warranty, no liability.** ShuffLLM for Home Assistant is free, open-source software, provided as is, without warranty of any kind. You download and use it at your own risk: its author, Avik Nandy, and Harbinger Industries are not liable for any damage or loss that results. The GPLv3 license has the full terms.

The Harbinger Industries name and logo aren't covered by the license. Maker logos are from LobeHub Icons (MIT), except Thinking Machines Lab's wordmark; they're trademarks of their owners, shown only to say who made each model. The bundled Inter and Orbitron fonts use the SIL Open Font License 1.1.

The Home Assistant logo in the header (`images/header.svg`) is a trademark of the Open Home Foundation. The drawing comes from [Simple Icons](https://simpleicons.org/) (CC0 1.0), traced from Home Assistant's [own logo files](https://github.com/home-assistant/assets); its use is covered by Home Assistant's [brand guidelines](https://design.home-assistant.io/#brand/logo). It's there only to show what this integration works with. This project isn't made or endorsed by Home Assistant or the Open Home Foundation.

---

<p align="center">
  <a href="https://ko-fi.com/sevendaysin"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Support ShuffLLM on Ko-fi"></a>
</p>

<p align="center">
  <a href="https://harbinger-industries.net"><img src="custom_components/shuffllm/frontend/assets/badges/made-by-harbinger-black.svg" height="40" alt="Made by Harbinger"></a><br>
  <sub>© 2026 Harbinger Industries · Licensed under GPLv3</sub>
</p>
