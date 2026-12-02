// ── ShuffLLM card ──
// Draws your Ranks board, a deck, one card or your Stats from the integration's "Top
// model" sensor, the same images as the app's Share dialog. It redraws when
// the deck changes (the sensor's revision), the theme flips or the language
// changes. Bundled by scripts/build_card.py with the app's share-draw.js and
// makers.js (as NS.ShareDraw and NS.makers) and the STRINGS they use.

const BASE = '/shuffllm_static/assets/';

// The last scoreboard per sensor, kept in this browser so the card can still
// draw it (marked offline) after a page reload while the app is unreachable.
// Only what drawing needs; storage can be off or full, so every use is guarded.
const SAVE_KEY = entity => `shuffllm-card:last:${entity}`;
function saveScoreboard(entity, a) {
  if (!entity) return;
  try {
    localStorage.setItem(SAVE_KEY(entity), JSON.stringify({ revision: a.revision, app_url: a.app_url, models: a.models, history: a.history, grading: a.grading }));
  } catch (e) { /* private mode or full: the in-memory copy still works */ }
}
function savedScoreboard(entity) {
  try {
    const a = entity && JSON.parse(localStorage.getItem(SAVE_KEY(entity)) || 'null');
    return a && Array.isArray(a.models) ? { state: 'unavailable', attributes: a } : null;
  } catch (e) { return null; }
}
const LANGS = Object.keys(STRINGS);
const MODES = ['board', 'tiers', 'deck', 'card', 'stats', 'trends'];
const SIZE_NAMES = ['auto', 'phone', 'square', 'desktop'];
// size: auto draws for the card's own width, with body text at TEXT_PX (or
// the browser's text size, if that's larger, up to TEXT_MAX)
const TEXT_PX = 14, TEXT_MAX = 16, DRAWN_TEXT = 24; // DRAWN_TEXT: body text in the drawing, in its own pixels
const THEMES = ['auto', 'dark', 'light', 'clear', 'neo'];
// Heading fields in the editor, and the drawing's text each one replaces
const HEADINGS = { winners_label: 'lb.winners', losers_label: 'lb.losers', rising_label: 'trends.rising', falling_label: 'trends.falling' };
const DEFAULTS = {
  mode: 'board', size: 'square', theme: 'auto', brand: 'small', top: 5, losers: false,
  meta: true, notes: false, stats: true, title: '', subtitle: '', winners_label: '', losers_label: '', rising_label: '', falling_label: '', picks: [], card: '', open_app: true, tabs: false, branding: true, insights: 3,
};
// Tab labels: the app's own view names
const SITE = 'https://harbinger-industries.net';
const TAB_LABEL = { board: 'view.board', tiers: 'view.tiers', deck: 'view.deck', card: 'share.titleCard', stats: 'view.stats', trends: 'view.trends' };

// ── Fonts: the app's own, added to the page once ──
// Same Latin subset as the app's fonts.css: other scripts fall back to
// system fonts there too.
const LATIN = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
let fontsLoading = null;
function fontsReady() {
  if (!fontsLoading) {
    const faces = [
      new FontFace('Inter', `url(${BASE}fonts/inter-var.woff2) format('woff2')`, { weight: '100 900', unicodeRange: LATIN }),
      new FontFace('Orbitron', `url(${BASE}fonts/orbitron-var.woff2) format('woff2')`, { weight: '400 900', unicodeRange: LATIN }),
      // Neo Skyline's font, at the same fixed 88% width as in the app
      new FontFace('Saira', `url(${BASE}fonts/saira-var.woff2) format('woff2')`, { weight: '100 900', stretch: '88%' }),
    ];
    fontsLoading = Promise.all(faces.map(f => f.load().then(ff => { document.fonts.add(ff); }).catch(() => {})));
  }
  return fontsLoading;
}

// ── Translations, the same lookup as the app's i18n.js ──
function pickLang(code) {
  code = String(code || 'en');
  if (STRINGS[code]) return code;
  const base = code.split('-')[0].toLowerCase();
  return LANGS.find(l => l.toLowerCase() === base || l.split('-')[0] === base) || 'en';
}
// The dashboard's language where there's no hass object (the editor form is
// static): Home Assistant's own element, then the page's lang attribute.
function pageLang() {
  const ha = document.querySelector('home-assistant');
  const h = ha && ha.hass;
  return pickLang((h && ((h.locale && h.locale.language) || h.language)) || document.documentElement.lang || navigator.language);
}
function translator(lang) {
  const dict = STRINGS[lang] || {}, fallback = STRINGS.en;
  return (key, vars) => {
    let s = dict[key] !== undefined ? dict[key] : fallback[key];
    if (s === undefined) return key;
    if (s && typeof s === 'object') {
      const n = vars && typeof vars.n === 'number' ? vars.n : 0;
      let form = 'other';
      try { form = new Intl.PluralRules(lang).select(n); } catch (e) {}
      s = s[form] ?? s.other ?? Object.values(s)[0];
    }
    if (typeof s !== 'string') return '';
    return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m)) : s;
  };
}

// ── The clear theme: the dashboard's own colours ──
// No background of its own, so the card's (or the theme's) shows through.
// Text, dim text and lines come from Home Assistant's theme variables; rows
// and tiles are the text colour, faint. Places 1-3, kept, dropped and the
// card art keep their colours.
let probe = null;
function rgba(css) { // any CSS colour to [r, g, b, a 0-1], or null
  if (!css) return null;
  probe = probe || document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = '#010203'; probe.fillStyle = css; // an invalid colour leaves the marker
  if (probe.fillStyle === '#010203' && css.replace(/\s/g, '') !== '#010203') return null;
  probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2], d[3] / 255];
}
const hex = c => '#' + c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const alpha = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mix = (a, b, t) => a.slice(0, 3).map((v, i) => v + (b[i] - v) * t);
function luminance(c) {
  const [r, g, b] = c.slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

function clearPalette(el, dark) {
  const css = getComputedStyle(el), v = n => css.getPropertyValue(n).trim();
  const base = NS.ShareDraw.PALETTES[dark ? 'dark' : 'light'];
  const text = rgba(v('--primary-text-color')) || rgba(base.text);
  // What the text sits on: the card's background, else the page's. A
  // see-through card shows the page, so lay it over that.
  const page = rgba(v('--primary-background-color')) || rgba(base.bg);
  let bg = rgba(v('--ha-card-background')) || rgba(v('--card-background-color')) || page;
  if (bg[3] < 1) bg = [...mix(page, bg, bg[3]), 1];
  let dim = rgba(v('--secondary-text-color')) || rgba(base.dim);
  // Dim text must still read: move it toward the main text until it does
  for (let t = 0.1; contrast(dim, bg) < 4.5 && t <= 1; t += 0.1) dim = mix(dim, text, t);
  const line = rgba(v('--divider-color'));
  const onDark = luminance(bg) < 0.4;
  return {
    ...base, clear: true,
    text: hex(text), dim: hex(dim), accent: hex(text), mark: hex(text),
    surface: alpha(text, 0.05), surface2: alpha(text, 0.09),
    border: line ? alpha(line, Math.max(line[3], 0.12)) : alpha(text, 0.14),
    // Rank tiles: faint on dark; solid on light, where gold and silver digits need a dark tile
    flap: onDark ? alpha(text, 0.10) : alpha(text, 0.9), starOff: alpha(text, 0.22),
    badge: onDark ? 'badges/made-by-harbinger-white.svg' : 'badges/made-by-harbinger-black.svg',
    shadow: alpha([0, 0, 0], onDark ? 0.35 : 0.12),
  };
}

// Picks and the single card may be names (easier to write) or card ids.
function findModel(models, ref) {
  if (ref === '' || ref == null) return null;
  const s = String(ref).trim();
  return models.find(m => String(m.id) === s) || models.find(m => m.name === s)
    || models.find(m => m.name.toLowerCase() === s.toLowerCase()) || null;
}

class ShuffllmCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._drawn = '';
    this._busy = null;
    this._again = false;
  }

  setConfig(config) {
    // No entity yet (the card picker's preview before the integration is set
    // up): say what to choose instead of failing.
    if (!config) throw new Error(translator(pageLang())('ha.msg.choose'));
    if (config.mode && !MODES.includes(config.mode)) throw new Error(`mode must be one of: ${MODES.join(', ')}`);
    if (config.theme === 'neo-skyline') config = { ...config, theme: 'neo' };
    if (config.theme && !THEMES.includes(config.theme)) throw new Error(`theme must be one of: ${THEMES.join(', ')}`);
    if (config.size && !SIZE_NAMES.includes(config.size)) throw new Error(`size must be one of: ${SIZE_NAMES.join(', ')}`);
    this._config = { ...DEFAULTS, ...config };
    // Branding is a switch: branding true (the small Harbinger mark) or false.
    // The older brand key still works (small/large on, off/ha off) when
    // branding isn't set.
    const b = config.brand;
    const on = typeof config.branding === 'boolean' ? config.branding : b === undefined ? true : !(b === false || b === 'off' || b === 'ha');
    this._config.brand = on ? 'small' : 'off';
    this._tab = null; // tabs: the one picked here, until the card is set up again
    this._drawn = '';
    if (!this.shadowRoot.firstChild) this._build();
    if (this._hass) this._update();
  }

  connectedCallback() { // the clear theme reads colours, which needs the card on the page
    if (this._config && this._hass && this._clear()) this._update();
  }

  // Theme auto ("Follow Home Assistant") looks like a built-in card: the
  // dashboard's colours, ha-card's own header, Lovelace padding.
  _native() { return this._config.theme === 'auto'; }
  _clear() { return this._config.theme === 'clear' || this._native(); }

  set hass(hass) {
    this._hass = hass;
    if (this._config) this._update();
  }

  _build() {
    this.shadowRoot.innerHTML = `
      <style>
        ha-card { overflow: hidden; }
        .wrap { display: block; line-height: 0; }
        a.wrap { cursor: pointer; }
        canvas { width: 100%; height: auto; display: block; }
        .art { position: relative; }
        .subtitle { margin: -12px 16px 12px; color: var(--secondary-text-color); font-size: 14px; line-height: 20px; }
        a.mark { position: absolute; border-radius: 4px; }
        a.mark:focus-visible { outline: 2px solid var(--primary-text-color); outline-offset: 2px; }
        .msg { display: flex; gap: 14px; align-items: center; padding: 16px; line-height: 1.5; color: var(--secondary-text-color); }
        .msg img { width: 48px; height: 48px; flex: none; }
        .msg strong { color: var(--primary-text-color); }
        .tabbar { display: flex; justify-content: center; padding: 12px 12px 4px; background: var(--tab-bg); }
        ha-card.bare .tabbar { padding-top: 0; }
        .tabs { display: inline-flex; gap: 2px; padding: 3px; border-radius: 999px; border: 1px solid var(--tab-line); background: var(--tab-track); }
        .tabs button { font: 600 12.5px/1 var(--ha-font-family-body, var(--paper-font-body1_-_font-family, sans-serif)); letter-spacing: 0.02em;
          min-width: 76px; padding: 7px 16px; border-radius: 999px; border: 0; background: transparent; color: var(--tab-dim); cursor: pointer; transition: background .15s, color .15s; }
        .tabs button:hover { color: var(--tab-text); }
        .tabs button[aria-selected="true"] { background: var(--tab-text); color: var(--tab-on); cursor: default; }
        .tabs button:focus-visible { outline: 2px solid var(--tab-text); outline-offset: 2px; }
        /* Offline: its own centred row at the top, above the tabs, in the card's colours */
        .status { display: flex; justify-content: center; padding: 12px 12px 6px; background: var(--tab-bg); }
        ha-card.bare .status { padding-top: 0; }
        .status + .tabbar { padding-top: 6px; }
        .status span { display: inline-flex; align-items: center; gap: 8px; padding: 5px 14px 5px 11px; border-radius: 999px;
          font: 500 12.5px/1.2 var(--ha-font-family-body, var(--paper-font-body1_-_font-family, sans-serif));
          color: var(--tab-dim); background: var(--tab-track); border: 1px solid var(--tab-line); }
        .status span::before { content: ''; width: 7px; height: 7px; border-radius: 50%; flex: none; background: var(--warning-color, #f59e0b); }
      </style>
      <ha-card><div class="body" style="position:relative"></div></ha-card>`;
    this._card = this.shadowRoot.querySelector('ha-card');
    // Fit to the card: redraw when its width changes (in steps, so a resize doesn't redraw every pixel)
    this._ro = new ResizeObserver(entries => {
      const w = Math.round(entries[0].contentRect.width / 8) * 8;
      if (w && w !== this._width) { this._width = w; if (this._config && this._config.size === 'auto' && this._hass) this._update(); }
    });
    this._ro.observe(this._card);
    this._body = this.shadowRoot.querySelector('.body');
  }

  _state() {
    return this._hass && this._hass.states[this._config.entity];
  }

  _update() {
    let st = this._state();
    // Unavailable (the app is off or unreachable): Home Assistant drops the
    // attributes, so keep drawing the last scoreboard, marked offline. It's
    // also kept in this browser, so a page reload during an outage still has it.
    const down = st && (st.state === 'unavailable' || st.state === 'unknown') && !Array.isArray(st.attributes.models);
    if (down && !this._last) this._last = savedScoreboard(this._config.entity);
    if (down && this._last) st = { state: 'unavailable', attributes: this._last.attributes };
    if (st && Array.isArray(st.attributes.models) && st.state !== 'unavailable') {
      if (!this._last || this._last.attributes.revision !== st.attributes.revision) saveScoreboard(this._config.entity, st.attributes);
      this._last = st;
    }
    const lang = pickLang((this._hass.locale && this._hass.locale.language) || this._hass.language);
    if (!st || !Array.isArray(st.attributes.models)) {
      this._drawn = '';
      const t = translator(lang);
      this._body.innerHTML = `<div class="msg"><img src="${BASE}logo.svg" alt=""><div><strong>ShuffLLM</strong><br>${
        (down ? t('ha.msg.down') : st ? t('ha.msg.noBoard') : !this._config.entity ? t('ha.msg.add')
          : t('ha.msg.notFound', { entity: String(this._config.entity) })).replace(/[<>&]/g, '')}</div></div>`;
      return;
    }
    const th = this._config.theme, haDark = !!(this._hass.themes && this._hass.themes.darkMode);
    const dark = th === 'auto' || th === 'clear' ? haDark : th === 'dark';
    // The clear theme follows the dashboard's colours, so they're part of what was drawn
    if (this._clear() && !this.isConnected) return; // drawn from connectedCallback
    const palette = this._clear() ? clearPalette(this._card, dark) : null;
    const fit = this._fit();
    if (this._config.size === 'auto' && !fit) return; // drawn once the card has a width
    const key = [st.attributes.revision, this._mode(), JSON.stringify(fit), dark, lang, st.state === 'unavailable', JSON.stringify(this._config), JSON.stringify(palette), this._native() ? this._width : ''].join('|');
    if (key === this._drawn) return;
    this._drawn = key;
    this._draw(st, th === 'neo' ? 'neo' : dark ? 'dark' : 'light', lang, palette);
  }

  // size: auto: the drawing's width, so its text shows at a readable size here
  _fit() {
    if (this._config.size !== 'auto' || !this._width) return null;
    const base = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; // the browser's text size
    const px = Math.min(TEXT_MAX, Math.max(TEXT_PX, TEXT_PX * base / 16));
    return { width: Math.round(this._width * DRAWN_TEXT / px) };
  }

  // With tabs: this card's own view and Stats (Ranks and Stats if it's set to Stats)
  _tabs() { const m = this._config.mode; return [m === 'stats' || m === 'trends' ? 'board' : m, 'stats', 'trends']; }
  _mode() { return this._config.tabs && this._tab ? this._tab : this._config.mode; }

  // The palette's colours for the rows above the image (tabs, offline status)
  _rowColours(el, P, clear) {
    const lightText = luminance(rgba(P.text) || [0, 0, 0]) > 0.5;
    const css = { '--tab-bg': clear ? 'transparent' : P.bg, '--tab-text': P.text, '--tab-dim': P.dim, '--tab-line': P.border,
      '--tab-track': P.surface, '--tab-on': lightText ? '#14181f' : '#ffffff' };
    Object.entries(css).forEach(([k, v]) => el.style.setProperty(k, v));
  }

  _status(P, clear, t) {
    const row = document.createElement('div'), pill = document.createElement('span');
    row.className = 'status'; row.setAttribute('role', 'status');
    pill.textContent = t('ha.msg.offline');
    row.appendChild(pill);
    this._rowColours(row, P, clear);
    return row;
  }

  _tabBar(t, P, clear) {
    const outer = document.createElement('div'), bar = document.createElement('div');
    outer.className = 'tabbar'; bar.className = 'tabs'; bar.setAttribute('role', 'tablist'); outer.appendChild(bar);
    // The picked tab is filled with the text colour, so its label takes the opposite
    this._rowColours(outer, P, clear);
    for (const m of this._tabs()) {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = t(TAB_LABEL[m]);
      b.setAttribute('aria-selected', String(m === this._mode()));
      b.addEventListener('click', () => { if (m !== this._mode()) { this._tab = m; this._update(); } });
      bar.appendChild(b);
    }
    return outer;
  }

  // The state to draw: the live one, or the last known while unavailable
  _drawable() {
    const st = this._state();
    if (st && Array.isArray(st.attributes.models)) return st;
    return this._last ? { state: 'unavailable', attributes: this._last.attributes } : null;
  }

  async _draw(st, theme, lang, palette) {
    if (this._busy) { this._again = true; return; }
    this._busy = (async () => {
      do {
        this._again = false;
        await this._drawOnce(this._drawable() || st, theme, lang, palette);
      } while (this._again);
    })();
    try { await this._busy; } finally { this._busy = null; }
  }

  async _drawOnce(st, theme, lang, palette) {
    const cfg = this._config, models = st.attributes.models, mode = this._mode(), tr = translator(lang);
    // Your own headings, if you wrote any
    const own = Object.fromEntries(Object.entries(HEADINGS).map(([field, key]) => [key, String(cfg[field] || '').trim()]));
    const t = (key, vars) => own[key] || tr(key, vars);
    const R = NS.ShareDraw.renderer({
      models: () => models, history: () => (st.attributes.history && st.attributes.history.days ? st.attributes.history : null), t, lang: () => lang, makers: NS.makers,
      theme: () => theme, asset: p => BASE + p, fontsReady, neoCity: NS.neoCity,
      grading: () => st.attributes.grading || null, // stars, tiers or both, and the row colours: as in the app
    });
    const opts = {
      mode, size: cfg.size, fit: this._fit(), theme, palette, brand: cfg.brand === 'off' ? 'off' : 'mark',
      bare: this._native(), padPx: 16, shownWidth: this._width, top: Math.max(1, Math.min(20, +cfg.top || 5)),
      losers: !!cfg.losers, meta: !!cfg.meta, notes: !!cfg.notes, stats: !!cfg.stats, title: cfg.title || '', subtitle: cfg.subtitle || '', insights: +cfg.insights === 5 ? 5 : 3,
      picks: (Array.isArray(cfg.picks) ? cfg.picks : String(cfg.picks || '').split(',')).map(p => findModel(models, p)).filter(Boolean).map(m => m.id),
      card: (findModel(models, cfg.card) || {}).id ?? null,
    };
    const canvas = document.createElement('canvas');
    const res = await R.drawImage(canvas, opts);
    const url = st.attributes.app_url;
    const wrap = document.createElement(cfg.open_app && url ? 'a' : 'div');
    wrap.className = 'wrap';
    if (wrap.tagName === 'A') { wrap.href = url; wrap.target = '_blank'; wrap.rel = 'noopener noreferrer'; wrap.title = 'Open ShuffLLM'; }
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', R.buildText({ ...opts, brand: 'off' }, 'plain'));
    wrap.appendChild(canvas);
    // The mark links to Harbinger Industries: a link laid over it, beside the
    // app link rather than inside it.
    const art = document.createElement('div');
    art.className = 'art'; art.appendChild(wrap);
    if (res && res.mark) {
      const m = document.createElement('a'), r = res.mark;
      m.className = 'mark'; m.href = SITE; m.target = '_blank'; m.rel = 'noopener noreferrer';
      m.title = m.ariaLabel = 'Harbinger Industries';
      Object.assign(m.style, { left: `${r.x * 100}%`, top: `${r.y * 100}%`, width: `${r.w * 100}%`, height: `${r.h * 100}%` });
      art.appendChild(m);
    }
    // Home Assistant default: the card's own header (ha-card draws it, as on
    // built-in cards), and the subtitle under it only when one is set.
    const bare = this._native(), sub = (cfg.subtitle || '').trim();
    this._card.classList.toggle('bare', bare);
    this._card.header = bare ? (cfg.title || '').trim() || R.defaultTitle(opts) : '';
    const subEl = [];
    if (bare && sub && sub !== '-') {
      const d = document.createElement('div');
      d.className = 'subtitle';
      d.textContent = sub.replace(/\{date\}/g, new Date().toLocaleDateString(lang, { year: 'numeric', month: 'long' }));
      subEl.push(d);
    }
    const P = palette || NS.ShareDraw.PALETTES[theme];
    this._body.replaceChildren(...subEl, ...(st.state === 'unavailable' ? [this._status(P, !!palette, t)] : []),
      ...(cfg.tabs ? [this._tabBar(t, P, !!palette)] : []), art);
  }

  getCardSize() {
    const size = (this._config && this._config.size) || DEFAULTS.size;
    if (size === 'auto') return 8;
    const [w, h] = NS.ShareDraw.SIZES[size];
    return Math.max(3, Math.round((h / w) * 8));
  }

  getGridOptions() { // sections view: full width by default, its height follows the image
    return { columns: 12, min_columns: 6, rows: 'auto' };
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass.states).find(id => id.startsWith('sensor.') && Array.isArray(hass.states[id].attributes.models) && hass.states[id].attributes.app_url);
    return { entity: entity || '', mode: 'board', size: 'auto', theme: 'clear', tabs: true, top: 3 };
  }

  // The visual editor
  static getConfigForm() {
    const t = translator(pageLang());
    const opt = (v, key) => ({ value: v, label: key.startsWith('ha.') ? t(key) : key });
    // Home Assistant shows a field's default when the config leaves it out, so
    // switches that are on by default don't look off.
    const withDefaults = items => items.map(it => (it.schema ? { ...it, schema: withDefaults(it.schema) }
      : it.name in DEFAULTS && typeof DEFAULTS[it.name] !== 'object' && DEFAULTS[it.name] !== '' ? { ...it, default: DEFAULTS[it.name] } : it));
    return {
      schema: withDefaults([
        { name: 'entity', required: true, selector: { entity: { filter: { integration: 'shuffllm', domain: 'sensor' } } } },
        { type: 'grid', name: '', schema: [
          { name: 'mode', selector: { select: { mode: 'dropdown', options: MODES.map(v => opt(v, 'ha.opt.' + v)) } } },
          { name: 'size', selector: { select: { mode: 'dropdown', options: ['auto', 'square', 'desktop', 'phone'].map(v => opt(v, 'ha.size.' + v)) } } },
          { name: 'theme', selector: { select: { mode: 'dropdown', options: [...['auto', 'clear', 'dark', 'light'].map(v => opt(v, 'ha.theme.' + v)), opt('neo', 'Neo Skyline')] } } },
        ] },
        { name: 'title', selector: { text: {} } },
        { name: 'subtitle', selector: { text: {} } },
        { type: 'expandable', name: 'headings', icon: 'mdi:format-title', flatten: true, schema: [
          { type: 'grid', name: '', schema: [ // Ranks
            { name: 'winners_label', selector: { text: { prefix: '▲' } } },
            { name: 'losers_label', selector: { text: { prefix: '▼' } } },
          ] },
          { type: 'grid', name: '', schema: [ // Trends
            { name: 'rising_label', selector: { text: { prefix: '▲' } } },
            { name: 'falling_label', selector: { text: { prefix: '▼' } } },
          ] },
        ] },
        { type: 'grid', name: '', schema: [
          { name: 'top', selector: { number: { min: 1, max: 20, mode: 'box' } } },
          { name: 'insights', selector: { number: { min: 3, max: 5, step: 2, mode: 'box' } } },
        ] },
        { type: 'grid', name: '', schema: [
          { name: 'losers', selector: { boolean: {} } },
          { name: 'stats', selector: { boolean: {} } },
          { name: 'meta', selector: { boolean: {} } },
          { name: 'notes', selector: { boolean: {} } },
          { name: 'open_app', selector: { boolean: {} } },
          { name: 'tabs', selector: { boolean: {} } },
          { name: 'branding', selector: { boolean: {} } },
        ] },
        { name: 'picks', selector: { text: { multiple: true } } },
        { name: 'card', selector: { text: {} } },
      ]),
      // Every field has a label; four have a line of help under them
      // A heading field's label is the heading it replaces, in your language
      computeLabel: s => (HEADINGS[s.name] ? t(HEADINGS[s.name]) : s.name ? t('ha.label.' + s.name) : undefined),
      computeHelper: s => (['subtitle', 'picks', 'card', 'tabs'].includes(s.name) ? t('ha.help.' + s.name) : undefined),
    };
  }
}

if (!customElements.get('shuffllm-card')) {
  customElements.define('shuffllm-card', ShuffllmCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: 'shuffllm-card',
    name: 'ShuffLLM',
    description: translator(pageLang())('ha.desc'),
    preview: true,
    documentationURL: 'https://github.com/gabrlknght/ha-shuffllm',
  });
}
