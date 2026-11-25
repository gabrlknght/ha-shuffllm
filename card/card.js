// ── LLM Deckbuilder card ──
// Draws your Ranks board, a deck or one card from the integration's "Top
// model" sensor, the same images as the app's Share dialog. It redraws when
// the deck changes (the sensor's revision), the theme flips or the language
// changes. Bundled by scripts/build_card.py with the app's share-draw.js and
// makers.js (as NS.ShareDraw and NS.makers) and the STRINGS they use.

const BASE = '/llm_deckbuilder_static/assets/';
const LANGS = Object.keys(STRINGS);
const MODES = ['board', 'deck', 'card'];
const SIZE_NAMES = ['phone', 'square', 'desktop'];
const DEFAULTS = {
  mode: 'board', size: 'square', theme: 'auto', brand: 'small', top: 5, losers: false,
  meta: true, notes: false, stats: true, title: '', picks: [], card: '', open_app: true,
};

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

// Picks and the single card may be names (easier to write) or card ids.
function findModel(models, ref) {
  if (ref === '' || ref == null) return null;
  const s = String(ref).trim();
  return models.find(m => String(m.id) === s) || models.find(m => m.name === s)
    || models.find(m => m.name.toLowerCase() === s.toLowerCase()) || null;
}

class LlmDeckbuilderCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._drawn = '';
    this._busy = null;
    this._again = false;
  }

  setConfig(config) {
    if (!config || !config.entity) throw new Error('Choose the LLM Deckbuilder "Top model" sensor as the entity.');
    if (config.mode && !MODES.includes(config.mode)) throw new Error(`mode must be one of: ${MODES.join(', ')}`);
    if (config.size && !SIZE_NAMES.includes(config.size)) throw new Error(`size must be one of: ${SIZE_NAMES.join(', ')}`);
    this._config = { ...DEFAULTS, ...config };
    this._drawn = '';
    if (!this.shadowRoot.firstChild) this._build();
    if (this._hass) this._update();
  }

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
        .msg { padding: 16px; line-height: 1.5; color: var(--secondary-text-color); }
        .msg strong { color: var(--primary-text-color); }
        .stale { position: absolute; top: 8px; right: 8px; padding: 2px 8px; border-radius: 10px; font: 500 12px/1.6 var(--paper-font-body1_-_font-family, sans-serif); background: var(--warning-color, #f59e0b); color: #000; }
      </style>
      <ha-card><div class="body" style="position:relative"></div></ha-card>`;
    this._body = this.shadowRoot.querySelector('.body');
  }

  _state() {
    return this._hass && this._hass.states[this._config.entity];
  }

  _update() {
    let st = this._state();
    // Unavailable (the app is off or unreachable): Home Assistant drops the
    // attributes, so keep drawing the last scoreboard, marked offline.
    if (st && st.state === 'unavailable' && !Array.isArray(st.attributes.models) && this._last) {
      st = { state: 'unavailable', attributes: this._last.attributes };
    }
    if (st && Array.isArray(st.attributes.models) && st.state !== 'unavailable') this._last = st;
    if (!st || !Array.isArray(st.attributes.models)) {
      this._drawn = '';
      this._body.innerHTML = `<div class="msg"><strong>LLM Deckbuilder</strong><br>${
        st ? 'This entity has no scoreboard. Choose the integration’s “Top model” sensor.'
          : `Entity not found: ${String(this._config.entity).replace(/[<>&]/g, '')}`}</div>`;
      return;
    }
    const dark = this._config.theme === 'auto' ? !!(this._hass.themes && this._hass.themes.darkMode) : this._config.theme === 'dark';
    const lang = pickLang((this._hass.locale && this._hass.locale.language) || this._hass.language);
    const key = [st.attributes.revision, dark, lang, st.state === 'unavailable', JSON.stringify(this._config)].join('|');
    if (key === this._drawn) return;
    this._drawn = key;
    this._draw(st, dark ? 'dark' : 'light', lang);
  }

  // The state to draw: the live one, or the last known while unavailable
  _drawable() {
    const st = this._state();
    if (st && Array.isArray(st.attributes.models)) return st;
    return this._last ? { state: 'unavailable', attributes: this._last.attributes } : null;
  }

  async _draw(st, theme, lang) {
    if (this._busy) { this._again = true; return; }
    this._busy = (async () => {
      do {
        this._again = false;
        await this._drawOnce(this._drawable() || st, theme, lang);
      } while (this._again);
    })();
    try { await this._busy; } finally { this._busy = null; }
  }

  async _drawOnce(st, theme, lang) {
    const cfg = this._config, models = st.attributes.models;
    const R = NS.ShareDraw.renderer({
      models: () => models, t: translator(lang), lang: () => lang, makers: NS.makers,
      theme: () => theme, asset: p => BASE + p, fontsReady,
    });
    const opts = {
      mode: cfg.mode, size: cfg.size, theme, brand: cfg.brand, top: Math.max(1, Math.min(20, +cfg.top || 5)),
      losers: !!cfg.losers, meta: !!cfg.meta, notes: !!cfg.notes, stats: !!cfg.stats, title: cfg.title || '',
      picks: (Array.isArray(cfg.picks) ? cfg.picks : String(cfg.picks || '').split(',')).map(p => findModel(models, p)).filter(Boolean).map(m => m.id),
      card: (findModel(models, cfg.card) || {}).id ?? null,
    };
    const canvas = document.createElement('canvas');
    await R.drawImage(canvas, opts);
    const url = st.attributes.app_url;
    const wrap = document.createElement(cfg.open_app && url ? 'a' : 'div');
    wrap.className = 'wrap';
    if (wrap.tagName === 'A') { wrap.href = url; wrap.target = '_blank'; wrap.rel = 'noopener noreferrer'; wrap.title = 'Open LLM Deckbuilder'; }
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', R.buildText(opts, 'plain'));
    wrap.appendChild(canvas);
    this._body.replaceChildren(wrap);
    if (st.state === 'unavailable') {
      const b = document.createElement('span');
      b.className = 'stale'; b.textContent = 'Offline: last known';
      this._body.appendChild(b);
    }
  }

  getCardSize() {
    const [w, h] = NS.ShareDraw.SIZES[(this._config && this._config.size) || DEFAULTS.size];
    return Math.max(3, Math.round((h / w) * 8));
  }

  getGridOptions() { // sections view: full width by default, its height follows the image
    return { columns: 12, min_columns: 6, rows: 'auto' };
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass.states).find(id => id.startsWith('sensor.') && Array.isArray(hass.states[id].attributes.models) && hass.states[id].attributes.app_url);
    return { entity: entity || '', mode: 'board', size: 'square' };
  }

  // The visual editor
  static getConfigForm() {
    const opt = (v, label) => ({ value: v, label });
    return {
      schema: [
        { name: 'entity', required: true, selector: { entity: { filter: { integration: 'llm_deckbuilder', domain: 'sensor' } } } },
        { type: 'grid', name: '', schema: [
          { name: 'mode', selector: { select: { mode: 'dropdown', options: [opt('board', 'Ranks board'), opt('deck', 'A deck you pick'), opt('card', 'One card')] } } },
          { name: 'size', selector: { select: { mode: 'dropdown', options: [opt('square', 'Square'), opt('desktop', 'Wide (16:9)'), opt('phone', 'Tall (9:16)')] } } },
          { name: 'theme', selector: { select: { mode: 'dropdown', options: [opt('auto', 'Follow Home Assistant'), opt('dark', 'Dark'), opt('light', 'Light')] } } },
          { name: 'brand', selector: { select: { mode: 'dropdown', options: [opt('large', 'Large'), opt('small', 'Small'), opt('off', 'Off')] } } },
        ] },
        { name: 'title', selector: { text: {} } },
        { name: 'top', selector: { number: { min: 1, max: 20, mode: 'box' } } },
        { type: 'grid', name: '', schema: [
          { name: 'losers', selector: { boolean: {} } },
          { name: 'stats', selector: { boolean: {} } },
          { name: 'meta', selector: { boolean: {} } },
          { name: 'notes', selector: { boolean: {} } },
          { name: 'open_app', selector: { boolean: {} } },
        ] },
        { name: 'picks', selector: { text: { multiple: true } } },
        { name: 'card', selector: { text: {} } },
      ],
      computeLabel: s => ({
        entity: 'Top model sensor', mode: 'Show', size: 'Shape', theme: 'Theme', brand: 'Branding',
        title: 'Title (empty for the default)', top: 'Places on the board', losers: 'Also the bottom (dropped)',
        stats: 'Kept / dropped / to review', meta: 'Maker, server, quant, size', notes: 'Your notes',
        open_app: 'Tap opens the app', picks: 'Deck: model names (up to 12)', card: 'One card: model name',
      })[s.name],
      computeHelper: s => ({
        picks: 'Empty: your top 6 kept models.', card: 'Empty: your top model.',
      })[s.name],
    };
  }
}

if (!customElements.get('llm-deckbuilder-card')) {
  customElements.define('llm-deckbuilder-card', LlmDeckbuilderCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: 'llm-deckbuilder-card',
    name: 'LLM Deckbuilder',
    description: 'Your model rankings: the Ranks board, a deck or one card, as in the app’s Share dialog.',
    preview: false,
    documentationURL: 'https://github.com/gabrlknght/ha-llm-deckbuilder',
  });
}
