// LLM Deckbuilder card for Home Assistant. Built by scripts/build_card.py
// from card/card.js and LLM Deckbuilder v1.0.0-rc16-7-ge1d593d (static/makers.js,
// static/share-draw.js, static/i18n). GPL-3.0. Don't edit: rebuild.
(function () {
const NS = {};
(function (window) {
// ── Model makers ──
// Who made a model, recognised from its name (qwen3:8b → Qwen), so cards can
// show the maker's logo and Stats can break the deck down by maker. A card can
// name its maker itself (edit sheet), or say it has none.
// Logos: static/makers, from LobeHub Icons (MIT); trademarks of their owners.
// Order matters: the first match wins, so fine-tune families come before the
// base models they're built on (Hermes before Llama, DeepSeek's distills
// before Qwen and Llama).
(function () {
  const MAKERS = [
    { id: 'hermes', name: 'Nous Research', logo: 'nousresearch', re: /hermes|nous-|nousresearch/ },
    { id: 'deepseek', name: 'DeepSeek', logo: 'deepseek', re: /deepseek/ },
    { id: 'openai', name: 'OpenAI', logo: 'openai', re: /gpt-?oss/ },
    { id: 'qwen', name: 'Qwen', logo: 'qwen', re: /qwen|qwq|qwopus/ },
    { id: 'gemma', name: 'Gemma', logo: 'gemma', re: /gemma/ },
    { id: 'meta', name: 'Meta Llama', logo: 'meta', re: /(^|[^a-z])(code)?llama(?!\.cpp)|llama-?\d/ },
    { id: 'mistral', name: 'Mistral AI', logo: 'mistral', re: /mistral|mixtral|codestral|devstral|magistral|ministral|pixtral|voxtral|mathstral/ },
    { id: 'liquid', name: 'Liquid AI', logo: 'liquid', re: /(^|[^a-z])lfm|liquid/ },
    { id: 'microsoft', name: 'Microsoft Phi', logo: 'microsoft', re: /(^|[^a-z])phi-?\d|(^|[^a-z])phi([^a-z]|$)|orca/ },
    { id: 'ibm', name: 'IBM Granite', logo: 'ibm', re: /granite/ },
    { id: 'zhipu', name: 'Z.ai GLM', logo: 'zhipu', re: /(^|[^a-z])glm|chatglm|codegeex/ },
    { id: 'kimi', name: 'Moonshot Kimi', logo: 'kimi', re: /kimi|moonlight/ },
    { id: 'nvidia', name: 'NVIDIA Nemotron', logo: 'nvidia', re: /nemotron|nvidia/ },
    { id: 'cohere', name: 'Cohere', logo: 'cohere', re: /command-?r|command-?a|(^|[^a-z])aya|c4ai|cohere/ },
    { id: 'ai2', name: 'Ai2 OLMo', logo: 'ai2', re: /olmo|tulu|molmo/ },
    { id: 'minimax', name: 'MiniMax', logo: 'minimax', re: /minimax/ },
    { id: 'huggingface', name: 'Hugging Face', logo: 'huggingface', re: /smollm|smolvlm|zephyr/ },
    { id: 'yi', name: '01.AI Yi', logo: 'yi', re: /(^|[^a-z])yi[-:_ ]/ },
    { id: 'internlm', name: 'InternLM', logo: 'internlm', re: /internlm|internvl/ },
    { id: 'hunyuan', name: 'Tencent Hunyuan', logo: 'hunyuan', re: /hunyuan/ },
    { id: 'baidu', name: 'Baidu ERNIE', logo: 'baidu', re: /ernie/ },
    { id: 'bytedance', name: 'ByteDance Seed', logo: 'bytedance', re: /seed-?(oss|coder)|bytedance|doubao/ },
    { id: 'stepfun', name: 'StepFun', logo: 'stepfun', re: /stepfun|(^|[^a-z])step-?\d/ },
    { id: 'tii', name: 'TII Falcon', logo: 'tii', re: /falcon/ },
    { id: 'xai', name: 'xAI Grok', logo: 'xai', re: /grok/ },
  ];
  const byId = Object.fromEntries(MAKERS.map(m => [m.id, m]));

  // The part of a name that says what the model is: hf.co/unsloth/Qwen3-8B-GGUF → qwen3-8b-gguf
  const modelPart = name => String(name || '').toLowerCase().split('/').pop();

  function detectMaker(name) {
    const s = modelPart(name);
    const hit = MAKERS.find(m => m.re.test(s));
    return hit ? hit.id : '';
  }

  // The maker to show for a card: its own choice, else the one its name suggests.
  function makerOf(card) {
    if (!card) return null;
    if (card.maker === 'none') return null;
    if (card.maker && byId[card.maker]) return byId[card.maker];
    const id = detectMaker(card.name);
    return id ? byId[id] : null;
  }

  const logoURL = mk => `makers/${mk.logo}.svg`;
  // The logo is the card's art unless the card asks for its emoji.
  const showsLogo = card => !!makerOf(card) && card.art !== 'emoji';

  window.makers = { list: MAKERS, byId, detectMaker, makerOf, logoURL, showsLogo };
})();

})(NS);
(function (window) {
// ── Share drawing ──
// Draws the Ranks board, a deck or one card as an image, and the same as
// text. Used by the Share dialog (share.js) and by the Home Assistant card,
// which bundles this file: keep it free of the app page's globals. All it
// needs comes in through `env`:
//   models()      the cards, as /api/models or /api/scoreboard gives them
//   t(key, vars)  translations (the i18n/*.json keys)
//   lang()        language code for dates
//   theme()       'dark' or 'light' when opts.theme doesn't say
//   asset(path)   URL of a bundled file (logo.svg, badges/…, makers/…)
//   fontsReady()  resolves once Inter and Orbitron can be drawn with
//   makers        makers.js
(function (root) {
  const REPO = 'github.com/gabrlknght/llm-deckbuilder';
  const REPO_URL = 'https://' + REPO;
  const MAKER = 'harbinger-industries.net';
  const SIZES = { phone: [1080, 1920], square: [1080, 1080], desktop: [1920, 1080] };
  const MAX_PICKS = 12;
  const HASHTAGS = '#LocalLLM #homelab';
  const HI_MARK = 'M227.483,59.584L300.175,228.405L351.417,255.416L337.117,197.024L436.424,195.038L436.821,254.224L484.885,227.61L505.541,116.784L537.716,115.593L498.788,255.416L553.605,228.802L625.503,60.776L444.368,59.584L439.602,137.44L319.242,138.235L298.189,59.981L227.483,59.584Z';
  const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji"';
  const SANS = `"Inter",system-ui,sans-serif,${EMOJI}`;
  const DISPLAY = `"Orbitron","Inter",sans-serif,${EMOJI}`;

  const PALETTES = {
    dark: {
      bg: '#10141b', glow: 'rgba(91,156,255,0.16)', surface: '#161c25', surface2: '#1f2733', border: '#2b3442',
      text: '#e6ebf2', dim: '#8a96a8', accent: '#5b9cff', green: '#34d399', red: '#f87171', gold: '#fbbf24',
      starOff: '#4a5363', flap: '#0b0f15', flapText: '#e6ebf2', ghost: 'rgba(255,255,255,0.035)', shadow: 'rgba(0,0,0,0.5)',
      art: { general: ['#1a1a3e', '#2d1b69'], coder: ['#0f2b1a', '#1b4332'], reasoning: ['#2b1a0f', '#694a1b'], chat: ['#1a0f2b', '#4a1b69'], creative: ['#2b0f1a', '#691b4a'], kept: ['#064e3b', '#047857'], dropped: ['#7f1d1d', '#b91c1c'] },
      badge: 'badges/made-by-harbinger-white.svg', mark: '#ffffff',
    },
    light: {
      bg: '#eef1f5', glow: 'rgba(31,111,224,0.12)', surface: '#ffffff', surface2: '#f3f5f8', border: '#d6dce4',
      text: '#18202b', dim: '#5b6678', accent: '#1f6fe0', green: '#0a7f56', red: '#c53030', gold: '#b7791f',
      starOff: '#c4cbd6', flap: '#18202b', flapText: '#f3f5f8', ghost: 'rgba(24,32,43,0.05)', shadow: 'rgba(24,32,43,0.16)',
      art: { general: ['#dde4ff', '#b7c4fb'], coder: ['#d3f5e1', '#93e2b4'], reasoning: ['#fdf0cf', '#f5cf74'], chat: ['#ece0ff', '#c9b3f7'], creative: ['#fde0ef', '#f4a9cf'], kept: ['#c6f3dd', '#6fd6a6'], dropped: ['#fdd5d5', '#f08f8f'] },
      badge: 'badges/made-by-harbinger-black.svg', mark: '#1D4ED8',
    },
  };
  const PODIUM = ['#fbbf24', '#d6dde8', '#e09a5b'];

  // Post buttons. {text} is URL-encoded; limit is the site's post length.

  const api = {
    SIZES, MAX_PICKS, REPO, REPO_URL, PALETTES,
    // Each renderer has its own options; set them before drawing.
    renderer(env) {
      const makers = env.makers, t = env.t;
      let opts = {}, models = [];
      const CATEGORIES = ['general', 'coder', 'reasoning', 'chat', 'creative'];
      const safeCat = c => (CATEGORIES.includes(c) ? c : 'general');
      const categoryIcon = cat => ({ coder: '💻', reasoning: '🧠', chat: '💬', creative: '🎨' })[cat] || '🤖';
      const scoreOf = m => (m.approved ? 50 : 0) + (m.rating || 0) * 10; // same as the page's and the API's
      const use = o => { opts = o; models = env.models() || []; };
      const ranked = (kept) => models.filter(m => m.approved === kept)
        .sort((a, b) => kept ? scoreOf(b) - scoreOf(a) || a.name.localeCompare(b.name) : scoreOf(a) - scoreOf(b) || a.name.localeCompare(b.name));
      const byId = id => models.find(m => m.id === id);
      const emojiOf = m => m.emoji || categoryIcon(m.category);
      const starText = n => '★'.repeat(n || 0) + '☆'.repeat(5 - (n || 0));
      const makerName = m => (makers.makerOf(m) || {}).name || '';
      const metaOf = m => [makerName(m), m.provider, m.quant, m.size_gb ? m.size_gb.toFixed(1) + ' GB' : ''].filter(Boolean);
      const statusOf = m => m.approved === true ? t('sb.kept') : m.approved === false ? t('sb.dropped') : t('filter.unseen');
      const theme = () => (PALETTES[opts.theme] ? opts.theme : env.theme());

      function defaultTitle() {
        if (opts.mode === 'board') return t('share.titleBoard');
        if (opts.mode === 'card') return t('share.titleCard'); // the card itself shows the name
        return t('share.titleDeck');
      }
      const title = () => (opts.title || '').trim() || defaultTitle();

      function picks() {
        let list = opts.picks.map(byId).filter(Boolean);
        if (!list.length) list = ranked(true).slice(0, 6);
        if (!list.length) list = models.slice(0, 6);
        return list.slice(0, MAX_PICKS);
      }
      function cardModel() {
        return byId(opts.card) || ranked(true)[0] || models[0];
      }
      function deckStats() {
        const kept = models.filter(m => m.approved === true).length, dropped = models.filter(m => m.approved === false).length;
        return { kept, dropped, left: models.length - kept - dropped };
      }

      // ── Images used in the drawing (same-origin, so the canvas stays exportable) ──
      const imgCache = {};
      function loadImg(src) {
        if (!imgCache[src]) imgCache[src] = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
        return imgCache[src];
      }
      async function ready() {
        const fonts = ['700 40px Orbitron', '900 40px Orbitron', '400 40px Inter', '600 40px Inter', '700 40px Inter'];
        await env.fontsReady();
        await Promise.all(fonts.map(f => document.fonts.load(f).catch(() => {})));
        const P = PALETTES[theme()];
        const [logo, badge] = await Promise.all([loadImg(env.asset('logo.svg')), loadImg(env.asset(P.badge))]);
        // Maker logos for the cards that show one
        const ids = [...new Set(models.filter(makers.showsLogo).map(m => makers.makerOf(m).id))];
        const imgs = await Promise.all(ids.map(id => loadImg(env.asset(makers.logoURL(makers.byId[id])))));
        makerImgs = Object.fromEntries(ids.map((id, i) => [id, imgs[i]]));
        return { logo, badge };
      }
      let makerImgs = {};
      const makerImg = m => makers.showsLogo(m) ? makerImgs[makers.makerOf(m).id] || null : null;
      // A maker's logo on a white disc, as on the cards in the app
      function logoDisc(c, cx, cy, r, img) {
        c.save();
        c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = r * 0.35; c.shadowOffsetY = r * 0.12;
        c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
        c.restore();
        const s = r * 1.24;
        c.drawImage(img, cx - s / 2, cy - s / 2, s, s);
      }

      // ── Drawing helpers ──
      function rr(c, x, y, w, h, r) {
        r = Math.min(r, w / 2, h / 2);
        c.beginPath();
        c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
      }
      // One line if it fits; else two, breaking after a sentence if one ends on
      // the first line, otherwise at the last space that fits (the rest is fitted)
      function wrap2(c, text, max) {
        if (c.measureText(text).width <= max) return [text];
        const words = text.split(' ');
        let best = 0, sentence = 0;
        for (let i = 1; i < words.length; i++) {
          if (c.measureText(words.slice(0, i).join(' ')).width > max) break;
          best = i; if (/[.。!?！？]$/.test(words[i - 1])) sentence = i;
        }
        const cut = sentence || best;
        if (!cut) return [fit(c, text, max)];
        return [words.slice(0, cut).join(' '), fit(c, words.slice(cut).join(' '), max)];
      }
      function fit(c, text, max) {
        text = String(text);
        if (c.measureText(text).width <= max) return text;
        let lo = 0, hi = text.length;
        while (lo < hi) { const mid = (lo + hi + 1) >> 1; c.measureText(text.slice(0, mid) + '…').width <= max ? lo = mid : hi = mid - 1; }
        return text.slice(0, lo).trimEnd() + '…';
      }
      // Word-wrap into at most `lines` lines; the last one gets an ellipsis.
      function wrap(c, text, max, lines) {
        const words = String(text).split(/\s+/).filter(Boolean), out = [];
        let line = '';
        for (let i = 0; i < words.length; i++) {
          const test = line ? line + ' ' + words[i] : words[i];
          if (c.measureText(test).width <= max || !line) { line = test; continue; }
          out.push(line); line = words[i];
          if (out.length === lines - 1) { line = words.slice(i).join(' '); break; }
        }
        if (line) out.push(line);
        return out.slice(0, lines).map((l, i, a) => i === a.length - 1 ? fit(c, l, max) : l);
      }
      // Shrink a font size until the text fits.
      function sized(c, weight, family, size, text, max, min) {
        while (size > min) { c.font = `${weight} ${size}px ${family}`; if (c.measureText(text).width <= max) break; size -= 2; }
        c.font = `${weight} ${size}px ${family}`;
        return size;
      }
      function drawMark(c, x, y, h, color) { // Harbinger Industries mark, 2:1
        c.save(); c.translate(x, y); c.scale(h / 200, h / 200); c.translate(-225.5, -57.5);
        c.fillStyle = color; c.fill(new Path2D(HI_MARK)); c.restore();
      }
      function stars(c, x, y, size, n, P, align) {
        c.font = `400 ${size}px ${SANS}`; c.textBaseline = 'middle';
        const on = '★'.repeat(n || 0), off = '★'.repeat(5 - (n || 0));
        let w = c.measureText(on + off).width;
        if (align === 'right') x -= w;
        c.textAlign = 'left';
        c.fillStyle = P.gold; c.fillText(on, x, y);
        c.fillStyle = P.starOff; c.fillText(off, x + c.measureText(on).width, y);
        return w;
      }
      // Split-flap tiles, like the in-app leaderboard
      function flaps(c, x, y, text, tw, th, color, P) {
        [...text].forEach((ch, i) => {
          const tx = x + i * (tw + tw * 0.12);
          rr(c, tx, y, tw, th, tw * 0.18); c.fillStyle = P.flap; c.fill();
          c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(tx, y + th / 2 - 0.5, tw, 1);
          c.font = `700 ${th * 0.62}px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillStyle = color; c.fillText(ch, tx + tw / 2, y + th / 2 + th * 0.03);
        });
        return text.length * tw + (text.length - 1) * tw * 0.12;
      }

      function drawBackground(c, W, H, P, u) {
        c.fillStyle = P.bg; c.fillRect(0, 0, W, H);
        const g = c.createRadialGradient(W * 0.5, -H * 0.1, 0, W * 0.5, -H * 0.1, Math.max(W, H) * 0.9);
        g.addColorStop(0, P.glow); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        // faint tilted card outlines, like the app's background grid
        c.save(); c.strokeStyle = P.ghost; c.lineWidth = 2 * u;
        const cw = 120 * u, ch = 168 * u, gap = 46 * u;
        for (let yy = -ch, row = 0; yy < H + ch; yy += ch + gap, row++) {
          for (let xx = -cw + (row % 2) * (cw + gap) / 2; xx < W + cw; xx += cw + gap) {
            c.save(); c.translate(xx + cw / 2, yy + ch / 2); c.rotate(((row * 7 + Math.round(xx)) % 5 - 2) * 0.04);
            rr(c, -cw / 2, -ch / 2, cw, ch, 10 * u); c.stroke(); c.restore();
          }
        }
        c.restore();
        const foil = c.createLinearGradient(0, 0, W, 0);
        foil.addColorStop(0, '#4cc9f0'); foil.addColorStop(0.5, '#7aa2ff'); foil.addColorStop(1, '#f28fd0');
        c.fillStyle = foil; c.fillRect(0, 0, W, 10 * u);
      }

      // Header: logo, title, subtitle. Returns the y below it.
      function drawHeader(c, W, P, u, pad, img) {
        const y = pad + 10 * u, logo = 96 * u;
        let x = pad;
        if (img.logo) { c.drawImage(img.logo, x, y, logo, logo); x += logo + 26 * u; }
        const max = W - x - pad;
        c.fillStyle = P.text; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
        sized(c, 700, DISPLAY, Math.round(58 * u), title(), max, Math.round(30 * u));
        c.fillText(fit(c, title(), max), x, y + 54 * u);
        c.font = `500 ${Math.round(28 * u)}px ${SANS}`; c.fillStyle = P.dim;
        const date = new Date().toLocaleDateString(env.lang(), { year: 'numeric', month: 'long' });
        c.fillText(fit(c, t('share.imgSub', { date }), max), x, y + 94 * u);
        return y + logo + 34 * u;
      }

      function drawStats(c, x, y, w, P, u) {
        const s = deckStats();
        const items = [[t('sb.kept'), s.kept, P.green], [t('sb.dropped'), s.dropped, P.red], [t('sb.left'), s.left, P.dim]];
        const h = 64 * u, gap = 16 * u, cw = (w - gap * 2) / 3;
        items.forEach(([label, n, color], i) => {
          const cx = x + i * (cw + gap);
          rr(c, cx, y, cw, h, 12 * u); c.fillStyle = P.surface; c.fill();
          c.strokeStyle = P.border; c.lineWidth = 2 * u; c.stroke();
          c.fillStyle = color; c.beginPath(); c.arc(cx + 30 * u, y + h / 2, 9 * u, 0, Math.PI * 2); c.fill();
          c.font = `700 ${Math.round(34 * u)}px ${DISPLAY}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = P.text;
          const num = String(n); c.fillText(num, cx + 52 * u, y + h / 2 + 2 * u);
          const nw = c.measureText(num).width;
          c.font = `500 ${Math.round(24 * u)}px ${SANS}`; c.fillStyle = P.dim;
          c.fillText(fit(c, label, cw - nw - 80 * u), cx + 66 * u + nw, y + h / 2 + 1 * u);
        });
        return y + h + 30 * u;
      }

      // Branding along the bottom. Returns its height (0 when off).
      function brandHeight(u) { return opts.brand === 'large' ? 170 * u : opts.brand === 'small' ? 76 * u : 0; }
      function drawBrand(c, W, H, P, u, pad, img) {
        if (opts.brand === 'off') return;
        c.textBaseline = 'middle';
        if (opts.brand === 'small') {
          const y = H - 46 * u;
          c.font = `500 ${Math.round(24 * u)}px ${SANS}`;
          const txt = `${t('share.madeWith')} · ${REPO}`;
          const tw = c.measureText(txt).width, mh = 26 * u, total = mh * 2 + 14 * u + tw;
          let x = (W - total) / 2;
          drawMark(c, x, y - mh / 2, mh, P.mark);
          c.fillStyle = P.dim; c.textAlign = 'left'; c.fillText(txt, x + mh * 2 + 14 * u, y);
          return;
        }
        const top = H - 170 * u;
        c.fillStyle = P.border; c.fillRect(pad, top, W - pad * 2, 2 * u);
        const cy = top + 88 * u, logo = 84 * u;
        let x = pad;
        if (img.logo) { c.drawImage(img.logo, x, cy - logo / 2, logo, logo); x += logo + 22 * u; }
        const badgeH = 58 * u, badgeW = img.badge ? badgeH * (img.badge.naturalWidth / img.badge.naturalHeight || 3.6) : 0;
        const right = W - pad - badgeW - 24 * u, max = right - x;
        c.textAlign = 'left';
        // The tagline takes two lines when one is too narrow: name and link move apart to make room
        c.font = `500 ${Math.round(22 * u)}px ${SANS}`;
        const tag = wrap2(c, t('brand.tagline'), max), gap = tag.length > 1 ? 14 * u : 0;
        c.fillStyle = P.text; c.font = `900 ${Math.round(34 * u)}px ${DISPLAY}`;
        c.fillText(fit(c, 'LLM Deckbuilder', max), x, cy - 34 * u - gap);
        c.fillStyle = P.dim; c.font = `500 ${Math.round(22 * u)}px ${SANS}`;
        tag.forEach((line, i) => c.fillText(line, x, cy + 2 * u - gap + i * 28 * u));
        c.fillStyle = P.accent; c.font = `600 ${Math.round(22 * u)}px ${SANS}`;
        c.fillText(fit(c, REPO, max), x, cy + 34 * u + gap);
        if (img.badge) {
          c.drawImage(img.badge, W - pad - badgeW, cy - badgeH / 2 - 10 * u, badgeW, badgeH);
          c.fillStyle = P.dim; c.font = `500 ${Math.round(19 * u)}px ${SANS}`; c.textAlign = 'right';
          c.fillText(MAKER, W - pad, cy + badgeH / 2 + 12 * u);
        }
      }

      // ── Leaderboard ──
      function drawBoard(c, box, P, u) {
        const sections = [{ kind: 'winners', list: ranked(true).slice(0, opts.top) }];
        if (opts.losers) sections.push({ kind: 'losers', list: ranked(false).slice(0, opts.top) });
        const cols = sections.length > 1 && box.w > box.h * 1.3 ? 2 : 1;
        const colGap = 36 * u, colW = (box.w - colGap * (cols - 1)) / cols;
        const headH = 64 * u, gap = 14 * u, secGap = 26 * u;
        // rows per column, then the biggest row height that fits
        const perCol = cols === 2 ? sections.map(s => [s]) : [sections];
        let rowH = 150 * u;
        perCol.forEach(secs => {
          const n = secs.reduce((a, s) => a + Math.max(1, s.list.length), 0);
          const avail = box.h - secs.length * headH - (secs.length - 1) * secGap - (n - 1) * gap;
          rowH = Math.min(rowH, avail / n);
        });
        rowH = Math.max(rowH, 30 * u); // rows shrink so every place you asked for fits
        let shown = 0, wanted = 0;
        perCol.forEach((secs, ci) => {
          let y = box.y;
          const x = box.x + ci * (colW + colGap);
          secs.forEach((s, si) => {
            if (si) y += secGap;
            const win = s.kind === 'winners';
            c.textAlign = 'left'; c.textBaseline = 'middle';
            c.fillStyle = win ? P.green : P.red; c.font = `700 ${Math.round(26 * u)}px ${SANS}`;
            c.fillText(win ? '▲' : '▼', x + 4 * u, y + headH / 2 - 6 * u);
            c.fillStyle = P.text; c.font = `700 ${Math.round(32 * u)}px ${DISPLAY}`;
            c.fillText(t(win ? 'lb.winners' : 'lb.losers'), x + 44 * u, y + headH / 2 - 6 * u);
            y += headH;
            wanted += s.list.length;
            if (!s.list.length) {
              c.fillStyle = P.dim; c.font = `500 ${Math.round(26 * u)}px ${SANS}`;
              c.fillText(t(win ? 'lb.emptyWinners' : 'lb.emptyLosers'), x + 8 * u, y + Math.min(rowH, 80 * u) / 2);
              y += Math.min(rowH, 80 * u) + gap;
              return;
            }
            const beside = starsBeside(c, secs.flatMap(z => z.list), colW, rowH);
            s.list.forEach((m, i) => {
              if (y + rowH > box.y + box.h + 1) return;
              shown++;
              drawRow(c, x, y, colW, rowH, m, i + 1, win, P, u, beside);
              y += rowH + gap;
            });
          });
        });
        return { shown, wanted };
      }

      // Row geometry, relative to the row's left edge. k scales with row height.
      // The score is small and quiet: the rank's flaps are the number that counts.
      function rowGeom(c, w, h) {
        const k = Math.min(h / 120, w / 620), th = Math.min(68 * k, h * 0.62), tw = th * 0.7; // narrow columns: smaller text, whole names
        c.font = scoreFont(k);
        const scoreW = Math.max(c.measureText('100').width, (c.font = ptsFont(k), c.measureText(t('share.pts')).width));
        const text = 18 * k + 2 * tw + tw * 0.12 + 22 * k + 76 * k;
        const right = w - 18 * k - scoreW - 18 * k;
        c.font = `400 ${Math.round(30 * k)}px ${SANS}`;
        const starW = c.measureText('★★★★★').width + 20 * k;
        return { k, th, tw, scoreW, text, right, starW };
      }
      const scoreFont = k => `700 ${Math.round(30 * k)}px ${SANS}`;
      const ptsFont = k => `600 ${Math.round(16 * k)}px ${SANS}`;
      // Stars go beside the names only if every name in the column fits.
      function starsBeside(c, list, w, h) {
        const g = rowGeom(c, w, h);
        c.font = `700 ${Math.round(34 * g.k)}px ${SANS}`;
        return list.every(m => c.measureText(m.name).width <= g.right - g.starW - g.text);
      }

      function drawRow(c, x, y, w, h, m, place, win, P, u, besideStars) {
        rr(c, x, y, w, h, 14 * u); c.fillStyle = P.surface; c.fill();
        c.strokeStyle = win && place <= 3 ? PODIUM[place - 1] + '88' : P.border; c.lineWidth = 2 * u; c.stroke();
        const g = rowGeom(c, w, h), k = g.k, th = g.th, tw = g.tw;
        const color = win ? (place <= 3 ? PODIUM[place - 1] : P.green) : P.red;
        flaps(c, x + 18 * k, y + (h - th) / 2, String(place).padStart(2, '0'), tw, th, color, P);
        const cx = x + g.text;
        c.font = `400 ${Math.round(52 * k)}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = P.text;
        const rowLogo = makerImg(m);
        if (rowLogo) logoDisc(c, cx - 46 * k, y + h / 2, 27 * k, rowLogo);
        else c.fillText(emojiOf(m), cx - 46 * k, y + h / 2 + 2 * k);
        c.textAlign = 'center'; c.fillStyle = P.dim;
        const sx = x + w - 18 * k - g.scoreW / 2;
        c.font = scoreFont(k); c.fillText(String(scoreOf(m)), sx, y + h / 2 - 8 * k);
        c.font = ptsFont(k); c.fillText(t('share.pts'), sx, y + h / 2 + 17 * k);
        const right = x + g.right, starSize = Math.round(30 * k), starW = g.starW;
        const max = besideStars ? right - starW - cx : right - cx;
        if (besideStars) stars(c, right, y + h / 2, starSize, m.rating, P, 'right');
        const meta = opts.meta ? metaOf(m).join(' · ') : '';
        const twoLines = meta || !besideStars;
        c.textAlign = 'left'; c.fillStyle = P.text; c.font = `700 ${Math.round(34 * k)}px ${SANS}`;
        c.fillText(fit(c, m.name, max), cx, y + h / 2 - (twoLines ? 16 * k : 0));
        if (twoLines) {
          let mx = cx;
          if (!besideStars) mx += stars(c, cx, y + h / 2 + 22 * k, Math.round(24 * k), m.rating, P) + 14 * k;
          if (meta) {
            c.fillStyle = P.dim; c.font = `500 ${Math.round(23 * k)}px ${SANS}`; c.textAlign = 'left';
            c.fillText(fit(c, meta, (besideStars ? right - starW : right) - mx), mx, y + h / 2 + 22 * k); // never under the stars
          }
        }
      }

      // ── Trading cards ──
      function drawCard(c, x, y, w, h, m, P, u, big) {
        const k = w / 300, r = 16 * k;
        c.save();
        c.shadowColor = P.shadow; c.shadowBlur = 30 * k; c.shadowOffsetY = 10 * k;
        rr(c, x, y, w, h, r); c.fillStyle = P.surface; c.fill();
        c.restore();
        c.save(); rr(c, x, y, w, h, r); c.clip();
        // art
        const artH = h * 0.44;
        const [a, b] = P.art[m.approved === true ? 'kept' : m.approved === false ? 'dropped' : safeCat(m.category)];
        const g = c.createLinearGradient(x, y, x + w, y + artH);
        g.addColorStop(0, a); g.addColorStop(1, b);
        c.fillStyle = g; c.fillRect(x, y, w, artH);
        c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 2 * k;
        for (let d = -artH; d < w; d += 18 * k) { c.beginPath(); c.moveTo(x + d, y + artH); c.lineTo(x + d + artH, y); c.stroke(); }
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.globalAlpha = 0.22; c.font = `400 ${Math.round(34 * k)}px ${SANS}`; c.fillStyle = '#fff';
        c.fillText(emojiOf(m), x + w - 30 * k, y + artH - 28 * k);
        c.globalAlpha = 1; c.font = `400 ${Math.round(artH * 0.46)}px ${SANS}`;
        const artLogo = makerImg(m);
        if (artLogo) logoDisc(c, x + w / 2, y + artH / 2 + 2 * k, artH * 0.3, artLogo);
        else c.fillText(emojiOf(m), x + w / 2, y + artH / 2 + 4 * k);
        if (m.approved !== null && m.approved !== undefined) {
          const kept = m.approved === true, label = (kept ? '✓ ' : '✕ ') + statusOf(m).toUpperCase();
          c.font = `700 ${Math.round(15 * k)}px ${SANS}`;
          const lw = c.measureText(label).width + 22 * k;
          rr(c, x + 12 * k, y + 12 * k, lw, 30 * k, 15 * k); c.fillStyle = kept ? '#047857' : '#b91c1c'; c.fill();
          c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(label, x + 23 * k, y + 28 * k);
        }
        // body
        const bx = x + 18 * k, bw = w - 36 * k;
        let by = y + artH + 30 * k;
        c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = P.text; c.font = `700 ${Math.round(24 * k)}px ${SANS}`;
        const nameLines = wrap(c, m.name, bw, 2);
        nameLines.forEach(l => { c.fillText(l, bx, by); by += 30 * k; });
        if (opts.meta) {
          c.fillStyle = P.dim; c.font = `500 ${Math.round(16 * k)}px ${SANS}`;
          c.fillText(fit(c, [makerName(m), m.provider || t('card.local')].filter(Boolean).join(' · '), bw), bx, by); by += 30 * k;
          let px = bx;
          [m.quant, m.size_gb ? m.size_gb.toFixed(1) + 'G' : ''].filter(Boolean).forEach(tag => {
            c.font = `600 ${Math.round(15 * k)}px ${SANS}`;
            const tw = c.measureText(tag).width + 18 * k;
            if (px + tw > bx + bw) return;
            rr(c, px, by - 13 * k, tw, 26 * k, 6 * k); c.fillStyle = P.surface2; c.fill();
            c.strokeStyle = P.border; c.lineWidth = 1.5 * k; c.stroke();
            c.fillStyle = P.text; c.fillText(tag, px + 9 * k, by + 1 * k); px += tw + 8 * k;
          });
          if (m.quant || m.size_gb) by += 36 * k;
        }
        stars(c, bx, by, Math.round(24 * k), m.rating, P); by += 34 * k;
        if (opts.notes && m.notes) {
          c.fillStyle = P.dim; c.font = `italic 400 ${Math.round(16 * k)}px ${SANS}`;
          const room = Math.max(1, Math.floor((y + h - 44 * k - by) / (22 * k)));
          wrap(c, `“${m.notes}”`, bw, Math.min(room, big ? 8 : 4)).forEach(l => { c.fillText(l, bx, by); by += 22 * k; });
        }
        // footer
        const fy = y + h - 22 * k;
        c.fillStyle = P.border; c.fillRect(x, fy - 20 * k, w, 1.5 * k);
        c.font = `600 ${Math.round(14 * k)}px ${SANS}`; c.fillStyle = P.dim; c.textAlign = 'left';
        c.fillText(t('cat.' + safeCat(m.category)).toUpperCase(), bx, fy);
        if (m.approved !== null && m.approved !== undefined) {
          c.textAlign = 'right'; c.fillStyle = P.text; c.font = `700 ${Math.round(15 * k)}px ${DISPLAY}`;
          c.fillText(String(scoreOf(m)), x + w - 18 * k, fy);
        }
        c.restore();
        rr(c, x, y, w, h, r); c.strokeStyle = P.border; c.lineWidth = 2 * k; c.stroke();
      }

      function drawDeck(c, box, P, u, list) {
        const n = list.length, ratio = 0.7, gap = 28 * u;
        let best = { w: 0, cols: 1 };
        for (let cols = 1; cols <= n; cols++) {
          const rows = Math.ceil(n / cols);
          const w = Math.min((box.w - gap * (cols - 1)) / cols, ((box.h - gap * (rows - 1)) / rows) * ratio);
          if (w > best.w) best = { w, cols };
        }
        const cw = Math.min(best.w, 560 * u), ch = cw / ratio, cols = best.cols, rows = Math.ceil(n / cols);
        const top = box.y + (box.h - (rows * ch + (rows - 1) * gap)) / 2;
        list.forEach((m, i) => {
          const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols);
          const left = box.x + (box.w - (inRow * cw + (inRow - 1) * gap)) / 2;
          drawCard(c, left + (i % cols) * (cw + gap), top + row * (ch + gap), cw, ch, m, P, u, n === 1);
        });
        return { shown: n, wanted: n };
      }

      // One card: on wide images, the card with its details beside it.
      function drawSingle(c, box, P, u) {
        const m = cardModel();
        if (!m) return { shown: 0, wanted: 0 };
        if (box.w < box.h * 1.25) return drawDeck(c, box, P, u, [m]);
        const ch = box.h, cw = ch * 0.7;
        drawCard(c, box.x, box.y, cw, ch, m, P, u, true);
        const x = box.x + cw + 64 * u, w = box.x + box.w - x;
        let y = box.y + 40 * u;
        c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = P.text;
        sized(c, 700, DISPLAY, Math.round(54 * u), m.name, w, Math.round(30 * u));
        wrap(c, m.name, w, 2).forEach(l => { c.fillText(l, x, y + 40 * u); y += 64 * u; });
        y += 20 * u;
        stars(c, x, y + 20 * u, Math.round(44 * u), m.rating, P); y += 80 * u;
        c.textBaseline = 'middle';
        const facts = [];
        if (m.approved !== null && m.approved !== undefined) {
          const list = ranked(m.approved), place = list.findIndex(x => x.id === m.id) + 1;
          facts.push(t('share.rankLine', { status: statusOf(m), place, n: list.length, score: scoreOf(m) }));
        }
        if (opts.meta) facts.push(...metaOf(m));
        c.font = `500 ${Math.round(28 * u)}px ${SANS}`; c.fillStyle = P.dim;
        facts.forEach(f => { c.fillText(fit(c, f, w), x, y); y += 44 * u; });
        if (opts.notes && m.notes) {
          y += 24 * u;
          c.fillStyle = P.text; c.font = `italic 400 ${Math.round(32 * u)}px ${SANS}`;
          wrap(c, `“${m.notes}”`, w, Math.max(1, Math.floor((box.y + box.h - y) / (46 * u)))).forEach(l => { c.fillText(l, x, y); y += 46 * u; });
        }
        return { shown: 1, wanted: 1 };
      }

      // Draw the whole image on `canvas` at full size.
      async function drawImage(canvas) {
        const img = await ready();
        const [W, H] = SIZES[opts.size] || SIZES.phone;
        canvas.width = W; canvas.height = H;
        const c = canvas.getContext('2d');
        const P = PALETTES[theme()], u = Math.min(W, H) / 1080, pad = 64 * u;
        drawBackground(c, W, H, P, u);
        let y = drawHeader(c, W, P, u, pad, img);
        if (opts.stats) y = drawStats(c, pad, y, W - pad * 2, P, u);
        const box = { x: pad, y, w: W - pad * 2, h: H - y - pad - brandHeight(u) };
        if (opts.brand === 'large') box.h -= 10 * u;
        const res = opts.mode === 'board' ? drawBoard(c, box, P, u)
          : opts.mode === 'card' ? drawSingle(c, box, P, u)
          : drawDeck(c, box, P, u, picks());
        drawBrand(c, W, H, P, u, pad, img);
        return res;
      }

      // ── Text ──
      function buildText(format) {
        const md = format === 'markdown', lines = [];
        const head = s => lines.push(md ? `## ${s}` : s);
        const row = (m, place) => {
          const meta = opts.meta ? metaOf(m).join(' · ') : '';
          const name = md ? `**${m.name}**` : m.name;
          return `${place ? place + '. ' : md ? '- ' : '• '}${emojiOf(m)} ${name}${meta ? ' · ' + meta : ''} · ${starText(m.rating)}${m.approved != null ? ' · ' + scoreOf(m) : ''}`;
        };
        const note = m => { if (opts.notes && m.notes) lines.push(md ? `   > ${m.notes}` : `   “${m.notes}”`); };
        lines.push(md ? `# ${title()}` : `${opts.mode === 'board' ? '🏆' : '🃏'} ${title()}`, '');
        if (opts.mode === 'board') {
          const sections = [['lb.winners', ranked(true)]];
          if (opts.losers) sections.push(['lb.losers', ranked(false)]);
          sections.forEach(([key, list], i) => {
            if (i) lines.push('');
            head(`${key === 'lb.winners' ? '▲' : '▼'} ${t(key)}`);
            list.slice(0, opts.top).forEach((m, j) => { lines.push(row(m, j + 1)); note(m); });
            if (!list.length) lines.push(t(key === 'lb.winners' ? 'lb.emptyWinners' : 'lb.emptyLosers'));
          });
        } else {
          const list = opts.mode === 'card' ? [cardModel()].filter(Boolean) : picks();
          list.forEach(m => { lines.push(row(m) + ` · ${statusOf(m)}`); note(m); });
        }
        if (opts.stats) {
          const s = deckStats();
          lines.push('', `${t('sb.kept')} ${s.kept} · ${t('sb.dropped')} ${s.dropped} · ${t('sb.left')} ${s.left}`);
        }
        if (opts.brand !== 'off') lines.push('', md ? `${t('share.madeWith')}: [${REPO}](${REPO_URL})` : `${t('share.madeWith')}: ${REPO_URL}`);
        return lines.join('\n');
      }

      // A short post for social sites: title, the top three, tags, link.
      function postText(limit) {
        const list = opts.mode === 'board' ? ranked(true).slice(0, opts.top) : opts.mode === 'card' ? [cardModel()].filter(Boolean) : picks();
        const tail = [HASHTAGS];
        if (opts.brand !== 'off') tail.push(`${t('share.madeWith')} ${REPO_URL}`);
        for (let n = Math.min(3, list.length); n >= 0; n--) {
          const body = list.slice(0, n).map((m, i) => `${list.length > 1 ? i + 1 + '. ' : ''}${emojiOf(m)} ${m.name} ${'★'.repeat(m.rating || 0)}`.trim());
          const text = [title(), '', ...body, '', ...tail].join('\n');
          if ([...text].length <= limit) return text;
        }
        return [title(), '', ...tail].join('\n').slice(0, limit);
      }

      return {
        drawImage: (canvas, o) => { use(o); return drawImage(canvas); },
        buildText: (o, format) => { use(o); return buildText(format); },
        postText: (o, limit) => { use(o); return postText(limit); },
        title: o => { use(o); return title(); },
        defaultTitle: o => { use(o); return defaultTitle(); },
        picks: o => { use(o); return picks(); },
        cardModel: o => { use(o); return cardModel(); },
        ranked: (o, kept) => { use(o); return ranked(kept); },
        emojiOf: m => emojiOf(m),
        scoreOf,
      };
    },
  };
  root.ShareDraw = api;
})(typeof window !== 'undefined' ? window : globalThis);

})(NS);
const STRINGS = {"en":{"brand.tagline":"Rate your LLMs like trading cards. Keep your best, clear out the rest.","card.local":"local","cat.chat":"Chat","cat.coder":"Coder","cat.creative":"Creative","cat.general":"General","cat.reasoning":"Reasoning","filter.unseen":"Unseen","lb.emptyLosers":"Drop a model and it will show up here.","lb.emptyWinners":"Keep a model and it will show up here.","lb.filtered":"Filtered by your search.","lb.losers":"Biggest losers","lb.note":"Score: 50 for a keep, plus 10 per star. Unreviewed models aren't ranked.","lb.row":"Place {place}: {name}, {stars}, {score} points. Open details","lb.top":"top {n}","lb.winners":"Best winners","sb.dropped":"Dropped","sb.kept":"Kept","sb.left":"To review","share.imgSub":"Rated by hand on my own hardware · {date}","share.madeWith":"Made with LLM Deckbuilder","share.pts":"pts","share.rankLine":"{status} · #{place} of {n} · {score} points","share.titleBoard":"My LLM rankings","share.titleCard":"My pick","share.titleDeck":"My LLM deck"},"es":{"brand.tagline":"Valora tus LLM como cartas coleccionables. Quédate con tus mejores y despeja el resto.","card.local":"local","cat.chat":"Chat","cat.coder":"Código","cat.creative":"Creativo","cat.general":"General","cat.reasoning":"Razonamiento","filter.unseen":"Sin revisar","lb.emptyLosers":"Descarta un modelo y aparecerá aquí.","lb.emptyWinners":"Conserva un modelo y aparecerá aquí.","lb.filtered":"Filtrado por tu búsqueda.","lb.losers":"Mayores perdedores","lb.note":"Puntuación: 50 por conservar, más 10 por estrella. Los modelos sin revisar no se clasifican.","lb.row":"Puesto {place}: {name}, {stars}, {score} puntos. Abrir detalles","lb.top":"top {n}","lb.winners":"Mejores ganadores","sb.dropped":"Descartados","sb.kept":"Conservados","sb.left":"Por revisar","share.imgSub":"Valorados a mano en mi propio hardware · {date}","share.madeWith":"Hecho con LLM Deckbuilder","share.pts":"pts","share.rankLine":"{status} · n.º {place} de {n} · {score} puntos","share.titleBoard":"Mi clasificación de LLM","share.titleCard":"Mi elección","share.titleDeck":"Mi baraja de LLM"},"fr":{"brand.tagline":"Notez vos LLM comme des cartes à collectionner. Gardez vos meilleurs, faites le tri du reste.","card.local":"local","cat.chat":"Discussion","cat.coder":"Code","cat.creative":"Créatif","cat.general":"Général","cat.reasoning":"Raisonnement","filter.unseen":"Non examinés","lb.emptyLosers":"Écartez un modèle et il apparaîtra ici.","lb.emptyWinners":"Gardez un modèle et il apparaîtra ici.","lb.filtered":"Filtré par votre recherche.","lb.losers":"Plus grands perdants","lb.note":"Score : 50 pour un modèle gardé, plus 10 par étoile. Les modèles non examinés ne sont pas classés.","lb.row":"Place {place} : {name}, {stars}, {score} points. Ouvrir les détails","lb.top":"top {n}","lb.winners":"Meilleurs gagnants","sb.dropped":"Écartés","sb.kept":"Gardés","sb.left":"À examiner","share.imgSub":"Notés à la main sur mon propre matériel · {date}","share.madeWith":"Créé avec LLM Deckbuilder","share.pts":"pts","share.rankLine":"{status} · n° {place} sur {n} · {score} points","share.titleBoard":"Mon classement de LLM","share.titleCard":"Mon choix","share.titleDeck":"Mon deck de LLM"},"de":{"brand.tagline":"Bewerte deine LLMs wie Sammelkarten. Behalte deine besten, räum den Rest weg.","card.local":"lokal","cat.chat":"Chat","cat.coder":"Code","cat.creative":"Kreativ","cat.general":"Allgemein","cat.reasoning":"Logik","filter.unseen":"Neu","lb.emptyLosers":"Sortiere ein Modell aus, dann erscheint es hier.","lb.emptyWinners":"Behalte ein Modell, dann erscheint es hier.","lb.filtered":"Nach deiner Suche gefiltert.","lb.losers":"Größte Verlierer","lb.note":"Punkte: 50 fürs Behalten, plus 10 pro Stern. Nicht bewertete Modelle erscheinen nicht.","lb.row":"Platz {place}: {name}, {stars}, {score} Punkte. Details öffnen","lb.top":"Top {n}","lb.winners":"Größte Gewinner","sb.dropped":"Aussortiert","sb.kept":"Behalten","sb.left":"Offen","share.imgSub":"Von Hand bewertet auf meiner eigenen Hardware · {date}","share.madeWith":"Erstellt mit LLM Deckbuilder","share.pts":"Pkt.","share.rankLine":"{status} · Platz {place} von {n} · {score} Punkte","share.titleBoard":"Meine LLM-Bestenliste","share.titleCard":"Meine Wahl","share.titleDeck":"Mein LLM-Deck"},"pt-BR":{"brand.tagline":"Avalie seus LLMs como cartas colecionáveis. Fique com os melhores e limpe o resto.","card.local":"local","cat.chat":"Chat","cat.coder":"Código","cat.creative":"Criativo","cat.general":"Geral","cat.reasoning":"Raciocínio","filter.unseen":"Não vistos","lb.emptyLosers":"Descarte um modelo e ele aparecerá aqui.","lb.emptyWinners":"Mantenha um modelo e ele aparecerá aqui.","lb.filtered":"Filtrado pela sua busca.","lb.losers":"Maiores perdedores","lb.note":"Pontuação: 50 por manter, mais 10 por estrela. Modelos não revisados não entram no ranking.","lb.row":"Posição {place}: {name}, {stars}, {score} pontos. Abrir detalhes","lb.top":"top {n}","lb.winners":"Maiores vencedores","sb.dropped":"Descartados","sb.kept":"Mantidos","sb.left":"A revisar","share.imgSub":"Avaliados à mão no meu próprio hardware · {date}","share.madeWith":"Feito com LLM Deckbuilder","share.pts":"pts","share.rankLine":"{status} · nº {place} de {n} · {score} pontos","share.titleBoard":"Meu ranking de LLMs","share.titleCard":"Minha escolha","share.titleDeck":"Meu baralho de LLMs"},"ja":{"brand.tagline":"LLM をトレカのように評価しよう。ベストを残して、残りは片付けよう。","card.local":"ローカル","cat.chat":"チャット","cat.coder":"コード","cat.creative":"クリエイティブ","cat.general":"汎用","cat.reasoning":"推論","filter.unseen":"未評価","lb.emptyLosers":"モデルをドロップするとここに表示されます。","lb.emptyWinners":"モデルをキープするとここに表示されます。","lb.filtered":"検索で絞り込み中。","lb.losers":"ワースト","lb.note":"スコア：キープで 50、星 1 つごとに 10。未評価のモデルはランク外です。","lb.row":"{place} 位：{name}、{stars}、{score} 点。詳細を開く","lb.top":"上位 {n}","lb.winners":"ベスト","sb.dropped":"ドロップ","sb.kept":"キープ","sb.left":"未評価","share.imgSub":"自分のハードウェアで手作業で評価 · {date}","share.madeWith":"LLM Deckbuilder で作成","share.pts":"点","share.rankLine":"{status} · {n} 件中 {place} 位 · {score} 点","share.titleBoard":"私の LLM ランキング","share.titleCard":"私のイチオシ","share.titleDeck":"私の LLM デッキ"},"zh-CN":{"brand.tagline":"像集换卡牌一样给你的 LLM 打分。留下最好的，清掉其余的。","card.local":"本地","cat.chat":"聊天","cat.coder":"编程","cat.creative":"创意","cat.general":"通用","cat.reasoning":"推理","filter.unseen":"未评估","lb.emptyLosers":"淘汰一个模型后会显示在这里。","lb.emptyWinners":"保留一个模型后会显示在这里。","lb.filtered":"已按搜索筛选。","lb.losers":"最大输家","lb.note":"得分：保留得 50 分，每颗星加 10 分。未评估的模型不参与排名。","lb.row":"第 {place} 名：{name}，{stars}，{score} 分。打开详情","lb.top":"前 {n}","lb.winners":"最佳赢家","sb.dropped":"淘汰","sb.kept":"保留","sb.left":"待评估","share.imgSub":"在我自己的硬件上亲手评分 · {date}","share.madeWith":"由 LLM Deckbuilder 制作","share.pts":"分","share.rankLine":"{status} · 第 {place} 名（共 {n} 个）· {score} 分","share.titleBoard":"我的 LLM 排行榜","share.titleCard":"我的推荐","share.titleDeck":"我的 LLM 卡组"}};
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

})();
