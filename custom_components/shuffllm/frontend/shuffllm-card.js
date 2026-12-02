// ShuffLLM card for Home Assistant. Built by scripts/build_card.py
// from card/card.js and ShuffLLM v0.9.0-rc.1-19-gba535d5 (static/makers.js,
// static/neo-city.js, static/share-draw.js, static/i18n). GPL-3.0.
// Don't edit: rebuild.
(function () {
const NS = {};
(function (window) {
// ── Model makers ──
// Who made a model, recognised from its name (qwen3:8b → Qwen), so cards can
// show the maker's logo and Stats can break the deck down by maker. A card can
// name its maker itself (edit sheet), or say it has none.
// Logos: static/makers, from LobeHub Icons (MIT), except Thinking Machines (its own
// wordmark, which LobeHub doesn't have yet); trademarks of their owners.
// Order matters: the first match wins, so fine-tune families come before the
// base models they're built on (Hermes before Llama, DeepSeek's distills
// before Qwen and Llama).
(function () {
  const MAKERS = [
    { id: 'hermes', name: 'Nous Research', logo: 'nousresearch', re: /hermes|nous-|nousresearch/ },
    { id: 'deepseek', name: 'DeepSeek', logo: 'deepseek', re: /deepseek/ },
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
    { id: 'thinkingmachines', name: 'Thinking Machines', logo: 'thinkingmachines', re: /inkling/ },
    // Frontier labs last, so a local fine-tune that names them (Qwen3-…-Claude-Opus-Distill,
    // …-GPT-5-Distill) still goes to the base model's maker. gpt4all isn't OpenAI.
    { id: 'openai', name: 'OpenAI', logo: 'openai', re: /gpt-?oss|chatgpt|openai|(^|[^a-z])gpt-\d/ },
    { id: 'anthropic', name: 'Anthropic Claude', logo: 'claude', re: /claude|anthropic/ },
    { id: 'gemini', name: 'Google Gemini', logo: 'gemini', re: /gemini/ },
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
// ── Neo Skyline's city ──
// neoCity() returns the city as SVG markup. The app's background (neo.js)
// and the share images and Home Assistant card (share-draw.js, through
// env.neoCity) draw the same city. No DOM in here, only strings.
(function (root) {
  // ── The skyline, drawn from a fixed seed so it is the same city every time.
  // Two SVGs on the same 2400×520 grid, both full width and cropped from the
  // middle on narrow screens: .neo-skyline holds everything that stays still
  // (with its blur filters, so it is painted once), .neo-traffic the few
  // things that move on Full effects (searchlights, beacons, flying cars).
  function neoCity({ still = false } = {}) {
    let seed = 0x5bd1e995;
    const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const R = (a, b) => a + rnd() * (b - a), I = (a, b) => Math.floor(R(a, b + 1)), pick = a => a[Math.floor(rnd() * a.length)];
    const f = n => Math.round(n * 10) / 10;
    const W = 2400, H = 520;
    const NEON = ['#3ef0ff', '#ff3ea5', '#ffb238', '#a78bfa', '#ff3ea5', '#3ef0ff', '#38f2b0', '#ff7a1a'];
    let defs = '';
    // Window grids: a few tiles with their own scatter of lit rooms
    const WARM = ['#ffb24d', '#ffd08a', '#ff9a3c'], COOL = ['#3ef0ff', '#9fdcff', '#c9d6ff'], PINK = ['#ff6fbf', '#ffb24d', '#c9d6ff'];
    // [colours, share lit, cell width, cell height, window width, window height]
    const tiles = [[WARM, 0.34, 9, 12, 5, 6], [COOL, 0.3, 7, 10, 3, 5], [WARM, 0.22, 14, 9, 10, 4], [PINK, 0.28, 6, 14, 2, 9],
      [COOL, 0.4, 9, 12, 5, 6], [WARM, 0.45, 5, 7, 3, 3], [COOL, 0.25, 16, 10, 12, 5], [WARM, 0.3, 6, 16, 3, 11]];
    tiles.forEach(([cols, p, cw, ch, ww, wh], k) => {
      const tw = cw * 8, th = ch * 8;
      let cells = '';
      for (let y = 0; y < th; y += ch) {
        const floorLit = rnd() < 0.12; // now and then a whole floor is on
        for (let x = 0; x < tw; x += cw) {
          const on = floorLit ? rnd() < 0.85 : rnd() < p;
          const wx = x + (cw - ww) / 2, wy = y + (ch - wh) / 2;
          cells += on
            ? `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="${pick(cols)}" opacity="${f(R(0.3, 0.85))}"/>`
            : rnd() < 0.6 ? `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="#1a2546" opacity=".5"/>` : '';
        }
      }
      defs += `<pattern id="neoW${k}" width="${tw}" height="${th}" patternUnits="userSpaceOnUse">${cells}</pattern>`;
    });
    // Far windows: small and faint
    let farCells = '';
    for (let y = 0; y < 60; y += 6) for (let x = 0; x < 60; x += 5) if (rnd() < 0.3) farCells += `<rect x="${x + 1}" y="${y + 2}" width="2" height="2" fill="${pick(['#7fb8ff', '#ffb24d', '#c9a8ff'])}" opacity="${f(R(0.3, 0.8))}"/>`;
    defs += `<pattern id="neoWf" width="60" height="60" patternUnits="userSpaceOnUse">${farCells}</pattern>`;
    defs += `<pattern id="neoScanP" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" opacity=".35"/></pattern>`;
    defs += `<linearGradient id="neoFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2350"/><stop offset="1" stop-color="#0d1430"/></linearGradient>`;
    defs += `<linearGradient id="neoMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101834"/><stop offset="1" stop-color="#070a16"/></linearGradient>`;
    defs += `<linearGradient id="neoNear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a16"/><stop offset="1" stop-color="#020308"/></linearGradient>`;
    defs += `<linearGradient id="neoHorizon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7b3cff" stop-opacity="0"/><stop offset=".35" stop-color="#ff3ea5" stop-opacity=".22"/><stop offset=".7" stop-color="#ff5a3c" stop-opacity=".32"/><stop offset="1" stop-color="#ffb238" stop-opacity=".22"/></linearGradient>`;
    defs += `<linearGradient id="neoFog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8aa6ff" stop-opacity="0"/><stop offset=".5" stop-color="#8aa6ff" stop-opacity=".15"/><stop offset="1" stop-color="#8aa6ff" stop-opacity="0"/></linearGradient>`;
    defs += `<linearGradient id="neoStreet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a1a" stop-opacity="0"/><stop offset="1" stop-color="#ff9a3c" stop-opacity=".3"/></linearGradient>`;
    defs += `<linearGradient id="neoAdA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff3ea5"/><stop offset="1" stop-color="#7b3cff"/></linearGradient>`;
    defs += `<linearGradient id="neoAdB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3ef0ff"/><stop offset="1" stop-color="#2b5bff"/></linearGradient>`;
    defs += `<linearGradient id="neoAdC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb238"/><stop offset="1" stop-color="#ff3e6c"/></linearGradient>`;
    // Bloom: the light itself plus a wide soft halo
    defs += `<filter id="neoGlow" x="-400%" y="-60%" width="900%" height="220%"><feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="a"/><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="a"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    defs += `<filter id="neoGlowWide" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    defs += `<filter id="neoHaze"><feGaussianBlur stdDeviation="1.4"/></filter>`;
    const beamG = `<linearGradient id="neoBeam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#cfefff" stop-opacity=".2"/><stop offset=".6" stop-color="#9fd8ff" stop-opacity=".06"/><stop offset="1" stop-color="#9fd8ff" stop-opacity="0"/></linearGradient>`;

    // A neon sign: a dark box with a lit outline and glyph-like bars inside
    const sign = (x, y, w, h, c, vertical) => {
      let g = `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="#05070f" stroke="${c}" stroke-width="1.4" rx="1"/>`;
      if (vertical) {
        for (let yy = y + 5; yy < y + h - 7; yy += R(9, 13)) {
          const bw = w - 5, bx = x + 2.5;
          const r = (rx, ry, rw, rh) => `<rect x="${f(bx + rx * bw)}" y="${f(yy + ry)}" width="${f(rw * bw || 1.6)}" height="${f(rh || 1.6)}" fill="${c}"/>`;
          g += pick([
            () => r(0, 0, 1) + r(0.42, 0, 0, 6),                       // T
            () => r(0, 0, 0, 6) + r(0, 3, 1) + r(0.84, 0, 0, 6),       // H
            () => r(0, 0, 1) + r(0, 0, 0, 6) + r(0, 5, 1) + r(0.84, 0, 0, 6), // box
            () => r(0, 0, 0.6) + r(0.5, 0, 0, 6) + r(0.2, 5, 0.8),    // hook
            () => r(0, 2, 1) + r(0.3, 0, 0, 7) + r(0.7, 0, 0, 7),      // gate
          ])();
        }
      } else {
        for (let xx = x + 4; xx < x + w - 6; xx += R(6, 9)) g += `<rect x="${f(xx)}" y="${f(y + 3)}" width="${f(R(2, 4.5))}" height="${f(h - 6)}" fill="${c}" opacity="${f(R(0.6, 1))}"/>`;
      }
      return `<g class="neo-sign" filter="url(#neoGlow)">${g}</g>`;
    };

    // ── Far: a dense, hazy wall of towers and two huge distant blocks
    let far = '';
    for (const [cx, w, h] of [[R(300, 500), 260, 430], [R(1500, 1750), 300, 470], [R(2050, 2200), 200, 380]]) {
      const x = cx - w / 2, top = H - h;
      far += `<path d="M${f(x)} ${H}V${f(top + 70)}L${f(x + w * 0.18)} ${f(top + 30)}H${f(x + w * 0.32)}V${top}H${f(x + w * 0.68)}V${f(top + 30)}H${f(x + w * 0.82)}L${f(x + w)} ${f(top + 70)}V${H}Z" fill="#0d1534" opacity=".8"/>`;
      for (let yy = top + 50; yy < H - 20; yy += R(26, 40)) far += `<rect x="${f(x + 12)}" y="${f(yy)}" width="${f(w - 24)}" height="1.5" fill="${pick(['#ff3ea5', '#3ef0ff', '#ffb238'])}" opacity=".25"/>`;
      far += `<rect x="${f(x + 10)}" y="${f(top + 40)}" width="${f(w - 20)}" height="${f(h - 40)}" fill="url(#neoWf)" opacity=".7"/>`;
    }
    for (let x = -30; x < W + 30;) {
      const w = R(22, 64), h = R(90, 300);
      far += `<rect x="${f(x)}" y="${f(H - h)}" width="${f(w)}" height="${f(h)}" fill="url(#neoFar)"/>`;
      if (rnd() < 0.25) far += `<rect x="${f(x + w / 2 - 1)}" y="${f(H - h - R(14, 40))}" width="2" height="40" fill="#121a3c"/>`;
      far += `<rect x="${f(x + 3)}" y="${f(H - h + 6)}" width="${f(w - 6)}" height="${f(h - 6)}" fill="url(#neoWf)" opacity=".55"/>`;
      x += w + R(-6, 4);
    }

    // ── Mid: the main skyline, with setbacks, crowns, antennas, windows, signs
    let mid = '', midLights = '', antennas = [];
    let ads = '';
    let adCount = 0;
    for (let x = -20; x < W + 20;) {
      const w = R(48, 132), h = R(150, 380), top = H - h;
      mid += `<rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(h)}" fill="url(#neoMid)"/>`;
      mid += `<rect x="${f(x + 4)}" y="${f(top + 10)}" width="${f(w - 8)}" height="${f(h - 10)}" fill="url(#neoW${I(0, 7)})" opacity=".85"/>`;
      let crown = top;
      const kind = rnd();
      if (kind < 0.35) { // setback tower
        const w2 = w * R(0.45, 0.75), h2 = R(30, 90), x2 = x + (w - w2) / 2;
        mid += `<rect x="${f(x2)}" y="${f(top - h2)}" width="${f(w2)}" height="${f(h2)}" fill="#0c1228"/>`;
        mid += `<rect x="${f(x2 + 3)}" y="${f(top - h2 + 8)}" width="${f(w2 - 6)}" height="${f(h2 - 8)}" fill="url(#neoW${I(0, 7)})" opacity=".8"/>`;
        crown = top - h2;
        if (rnd() < 0.5) midLights += `<rect x="${f(x2)}" y="${f(crown)}" width="${f(w2)}" height="2" fill="${pick(NEON)}" filter="url(#neoGlow)" opacity=".9"/>`;
        if (rnd() < 0.6) antennas.push([x2 + w2 / 2, crown, R(24, 70)]);
      } else if (kind < 0.5) { // slanted crown
        const up = R(26, 60), left = rnd() < 0.5;
        mid += `<path d="M${f(x)} ${f(top)}L${f(left ? x : x + w)} ${f(top - up)}L${f(left ? x + w * 0.35 : x + w * 0.65)} ${f(top - up)}L${f(x + w)} ${f(top)}Z" fill="#0c1228"/>`;
        midLights += `<path d="M${f(left ? x : x + w)} ${f(top - up)}L${f(x + (left ? w : 0))} ${f(top)}" stroke="${pick(NEON)}" stroke-width="1.6" filter="url(#neoGlow)" opacity=".8"/>`;
        crown = top - up;
      } else if (kind < 0.7) { // flat roof with a lit band and a mast
        midLights += `<rect x="${f(x + 2)}" y="${f(top + 3)}" width="${f(w - 4)}" height="1.6" fill="${pick(NEON)}" filter="url(#neoGlow)" opacity=".75"/>`;
        if (rnd() < 0.7) antennas.push([x + R(0.2, 0.8) * w, top, R(18, 55)]);
      } else if (rnd() < 0.5) {
        antennas.push([x + w * 0.3, top, R(14, 40)]); antennas.push([x + w * 0.7, top, R(24, 60)]);
      }
      // signs hung on the building
      if (rnd() < 0.55 && h > 190) {
        const sw = R(8, 12), sh = R(48, 120), left = rnd() < 0.5;
        mid += sign(left ? x - sw * 0.4 : x + w - sw * 0.6, top + R(20, 60), sw, sh, pick(NEON), true);
      }
      if (rnd() < 0.3 && w > 70) mid += sign(x + R(6, w - 70), top + R(40, Math.max(50, h - 80)), R(40, 64), R(11, 15), pick(NEON), false);
      // billboards: a few big lit panels
      if (adCount < 6 && w > 80 && h > 210 && rnd() < 0.6) {
        adCount++;
        const aw = R(w * 0.7, w * 0.95), ah = R(46, 86), ax = x + (w - aw) / 2, ay = top + R(30, h - ah - 70);
        const g = pick(['A', 'B', 'C']);
        ads += `<g class="neo-sign" filter="url(#neoGlowWide)"><rect x="${f(ax)}" y="${f(ay)}" width="${f(aw)}" height="${f(ah)}" fill="url(#neoAd${g})" opacity=".5"/>`;
        // something to read from a distance: a big shape and a few text lines
        const sx = ax + aw * 0.22, sy = ay + ah / 2, r = ah * 0.28, ink = 'fill="none" stroke="#fff" stroke-width="2" opacity=".7"';
        ads += pick([
          () => `<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(r)}" ${ink}/><circle cx="${f(sx)}" cy="${f(sy)}" r="${f(r * 0.45)}" ${ink}/>`,
          () => `<path d="M${f(sx)} ${f(sy - r)}L${f(sx + r)} ${f(sy + r)}H${f(sx - r)}Z" ${ink}/>`,
          () => `<path d="M${f(sx - r)} ${f(sy - r)}L${f(sx)} ${f(sy)}L${f(sx - r)} ${f(sy + r)}M${f(sx)} ${f(sy - r)}L${f(sx + r)} ${f(sy)}L${f(sx)} ${f(sy + r)}" ${ink}/>`,
          () => `<rect x="${f(sx - r)}" y="${f(sy - r)}" width="${f(r * 2)}" height="${f(r * 2)}" transform="rotate(45 ${f(sx)} ${f(sy)})" ${ink}/>`,
          () => `<path d="M${f(sx - r)} ${f(sy + r)}V${f(sy)}M${f(sx - r / 3)} ${f(sy + r)}V${f(sy - r / 2)}M${f(sx + r / 3)} ${f(sy + r)}V${f(sy - r)}M${f(sx + r)} ${f(sy + r)}V${f(sy - r / 3)}" ${ink}/>`,
        ])();
        for (let l = 0; l < 3; l++) ads += `<rect x="${f(ax + aw * 0.45)}" y="${f(ay + ah * (0.28 + l * 0.2))}" width="${f(aw * R(0.25, 0.45))}" height="${l ? 2 : 4}" fill="#fff" opacity="${l ? 0.45 : 0.75}"/>`;
        ads += `<rect x="${f(ax)}" y="${f(ay)}" width="${f(aw)}" height="${f(ah)}" fill="url(#neoScanP)"/><rect x="${f(ax)}" y="${f(ay)}" width="${f(aw)}" height="${f(ah)}" fill="none" stroke="#fff" stroke-opacity=".25"/></g>`;
      }
      x += w + R(-4, 10);
    }
    let masts = '';
    for (const [ax, ay, ah] of antennas) masts += `<path d="M${f(ax)} ${f(ay)}V${f(ay - ah)}" stroke="#1a2444" stroke-width="2"/><path d="M${f(ax - 5)} ${f(ay - ah * 0.55)}H${f(ax + 5)}" stroke="#1a2444" stroke-width="1.4"/>`;

    // ── Skyway: an elevated road across the city, its lamps and the traffic on it
    const skyY = 418;
    let skyway = `<rect x="0" y="${skyY}" width="${W}" height="9" fill="#05070f"/><rect x="0" y="${skyY}" width="${W}" height="1.4" fill="#3ef0ff" opacity=".55" filter="url(#neoGlow)"/>`;
    for (let x = 30; x < W; x += 180) skyway += `<rect x="${x}" y="${skyY + 9}" width="10" height="${H - skyY}" fill="#04060c"/>`;
    for (let x = 10; x < W; x += 36) skyway += `<circle cx="${x}" cy="${skyY - 3}" r="1.5" fill="#ffcf7a" filter="url(#neoGlow)"/>`;

    // ── Near: big dark towers framing the view, rim-lit, with large signs
    let near = '';
    const nearSpots = [[-30, 130], [690, 70], [1640, 80], [2300, 130]];
    for (const [x, w] of nearSpots) {
      const h = R(260, 400), top = H - h, rim = pick(['#3ef0ff', '#ff3ea5', '#a78bfa']);
      near += `<rect x="${f(x)}" y="${f(top)}" width="${w}" height="${f(h)}" fill="url(#neoNear)"/>`;
      near += `<rect x="${f(x + 6)}" y="${f(top + 14)}" width="${w - 12}" height="${f(h - 14)}" fill="url(#neoW${I(0, 7)})" opacity=".5"/>`;
      near += `<rect x="${f(rnd() < 0.5 ? x : x + w - 1.5)}" y="${f(top)}" width="1.5" height="${f(h)}" fill="${rim}" opacity=".55" filter="url(#neoGlow)"/>`;
      if (rnd() < 0.8) near += sign(x + (rnd() < 0.5 ? 6 : w - 22), top + R(30, 90), R(13, 17), R(110, 190), pick(NEON), true);
      if (rnd() < 0.5) { const ah = R(30, 70); antennas.push([x + w * 0.5, top, ah]); near += `<path d="M${f(x + w * 0.5)} ${f(top)}V${f(top - ah)}" stroke="#0d1226" stroke-width="3"/>`; }
    }

    // ── Moving parts (second SVG)
    let beams = '';
    for (const bx of [R(260, 420), R(980, 1160), R(1880, 2060)]) {
      const lean = R(-140, 140), dur = R(14, 24).toFixed(1), del = (-R(0, 20)).toFixed(1);
      beams += `<path class="neo-beam" style="--d:${dur}s;--dl:${del}s" d="M${f(bx - 5)} ${H - 40}L${f(bx + 5)} ${H - 40}L${f(bx + lean + 45)} -20L${f(bx + lean - 45)} -20Z" fill="url(#neoBeam)"/>`;
    }
    let beacons = '';
    for (const [ax, ay, ah] of antennas) beacons += `<circle class="neo-beacon" style="--dl:${(-R(0, 3)).toFixed(2)}s" cx="${f(ax)}" cy="${f(ay - ah)}" r="2.2" fill="#ff3b4d"/>`;
    let cars = '';
    for (let i = 0; i < 9; i++) {
      const y = f(pick([150, 175, 205, 240, 270]) + R(-6, 6)), dir = rnd() < 0.5 ? 1 : -1;
      const head = dir > 0 ? '#e9f6ff' : '#ff4a5e';
      const trail = dir > 0 ? `<rect x="-34" y="-0.6" width="34" height="1.2" fill="url(#neoTrailR)"/>` : `<rect x="0" y="-0.6" width="34" height="1.2" fill="url(#neoTrailL)"/>`;
      cars += `<g class="neo-car ${dir > 0 ? 'neo-car-r' : 'neo-car-l'}" style="--d:${R(22, 48).toFixed(1)}s;--dl:${(-R(0, 48)).toFixed(1)}s"><g transform="translate(0 ${y})">${trail}<rect x="-3" y="-1.4" width="6" height="2.8" rx="1.2" fill="${head}"/><circle r="5" fill="${head}" opacity=".18"/></g></g>`;
    }
    const skywayCars = Array.from({ length: 7 }, () => {
      const dir = rnd() < 0.5 ? 1 : -1;
      return `<g class="neo-car ${dir > 0 ? 'neo-car-r' : 'neo-car-l'}" style="--d:${R(16, 30).toFixed(1)}s;--dl:${(-R(0, 30)).toFixed(1)}s"><rect x="-2.5" y="${skyY + (dir > 0 ? 2.5 : 5)}" width="5" height="1.6" fill="${dir > 0 ? '#fff3d6' : '#ff4a5e'}"/></g>`;
    }).join('');
    const trails = `<linearGradient id="neoTrailR"><stop offset="0" stop-color="#bfe6ff" stop-opacity="0"/><stop offset="1" stop-color="#bfe6ff" stop-opacity=".55"/></linearGradient><linearGradient id="neoTrailL"><stop offset="0" stop-color="#ff4a5e" stop-opacity=".55"/><stop offset="1" stop-color="#ff4a5e" stop-opacity="0"/></linearGradient>`;

    // Light pollution: coloured glow hanging over the busiest blocks
    defs += `<radialGradient id="neoSmogP"><stop offset="0" stop-color="#ff3ea5" stop-opacity=".35"/><stop offset="1" stop-color="#ff3ea5" stop-opacity="0"/></radialGradient><radialGradient id="neoSmogC"><stop offset="0" stop-color="#3ef0ff" stop-opacity=".22"/><stop offset="1" stop-color="#3ef0ff" stop-opacity="0"/></radialGradient><radialGradient id="neoSmogA"><stop offset="0" stop-color="#ff9a3c" stop-opacity=".3"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>`;
    let smog = '';
    for (let x = R(0, 200); x < W; x += R(220, 380)) smog += `<ellipse cx="${f(x)}" cy="${f(R(250, 360))}" rx="${f(R(160, 300))}" ry="${f(R(70, 130))}" fill="url(#neoSmog${pick(['P', 'C', 'A', 'P'])})"/>`;
    // ── The sky above it (third SVG, the whole window): stars, some twinkling,
    // and blips crossing: slow satellites, blinking drones, the odd fast flyer.
    // Drawn after everything else so the city's seed sequence is unchanged.
    const SW = 2400, SH = 1350;
    let stars = '';
    for (let i = 0; i < 170; i++) {
      const y = Math.pow(rnd(), 1.6) * SH * 0.62, big = rnd() < 0.12;
      const tw = rnd() < 0.35 ? ` class="neo-twinkle" style="--d:${R(2.5, 6).toFixed(1)}s;--dl:${(-R(0, 6)).toFixed(1)}s"` : '';
      stars += `<circle${tw} cx="${f(R(0, SW))}" cy="${f(y)}" r="${big ? f(R(1.3, 1.9)) : f(R(0.5, 1.1))}" fill="${pick(['#ffffff', '#cfe6ff', '#ffe2c4', '#e4d4ff'])}" opacity="${f(big ? R(0.6, 0.9) : R(0.25, 0.6))}"/>`;
    }
    let blips = '';
    for (let i = 0; i < 7; i++) {
      const kind = i < 2 ? 'sat' : i < 6 ? 'drone' : 'fast';
      const y0 = R(40, SH * 0.5), dy = kind === 'fast' ? R(-160, 160) : R(-60, 60), dir = rnd() < 0.5 ? 1 : -1;
      const d = kind === 'sat' ? R(70, 110) : kind === 'drone' ? R(40, 75) : R(9, 14);
      const total = kind === 'fast' ? d * 5 : d; // fast ones cross in the first fifth, then the sky stays clear
      const col = kind === 'drone' ? pick(['#ff3b4d', '#38f2b0', '#3ef0ff', '#ffb238']) : kind === 'fast' ? '#e9f6ff' : '#dfe9ff';
      const body = kind === 'fast'
        ? `<rect x="${dir > 0 ? -40 : 0}" y="-0.7" width="40" height="1.4" fill="url(#neoStreak${dir > 0 ? 'R' : 'L'})"/><circle r="1.8" fill="${col}"/>`
        : kind === 'drone' ? `<circle class="neo-blink" style="--dl:${(-R(0, 2)).toFixed(2)}s" r="1.9" fill="${col}"/><circle r="6" fill="${col}" opacity=".15"/>`
        : `<circle r="1.1" fill="${col}" opacity=".8"/>`;
      blips += `<g class="neo-blip${kind === 'fast' ? ' neo-blip-fast' : ''}" style="--d:${total.toFixed(1)}s;--dl:${(-R(0, total)).toFixed(1)}s;--x0:${dir > 0 ? -60 : SW + 60}px;--x1:${dir > 0 ? SW + 60 : -60}px;--y0:${f(y0)}px;--y1:${f(y0 + dy)}px">${body}</g>`;
    }
    const streaks = `<linearGradient id="neoStreakR"><stop offset="0" stop-color="#bfe6ff" stop-opacity="0"/><stop offset="1" stop-color="#bfe6ff" stop-opacity=".7"/></linearGradient><linearGradient id="neoStreakL"><stop offset="0" stop-color="#bfe6ff" stop-opacity=".7"/><stop offset="1" stop-color="#bfe6ff" stop-opacity="0"/></linearGradient>`;
    const skySvg = `<svg xmlns="http://www.w3.org/2000/svg" class="neo-stars" viewBox="0 0 ${SW} ${SH}" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false"><defs>${streaks}</defs>${stars}${blips}</svg>`;
    const box = `xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"`;
    return {
      W, H,
      skyline: `<svg class="neo-skyline" ${box}><defs>${defs}</defs>
  <rect x="0" y="${H * 0.2}" width="${W}" height="${H * 0.8}" fill="url(#neoHorizon)"/>${smog}
  <g filter="url(#neoHaze)" opacity=".85">${far}</g>
  <rect x="0" y="${H * 0.45}" width="${W}" height="${H * 0.4}" fill="url(#neoFog)"/>
  <g>${mid}${masts}</g>${midLights}${ads}
  <rect x="0" y="${H * 0.62}" width="${W}" height="${H * 0.3}" fill="url(#neoFog)"/>
  ${skyway}<g>${near}</g>
  <rect x="0" y="${H - 70}" width="${W}" height="70" fill="url(#neoStreet)"/>
  </svg>`,
      // still: for a picture, without the cars (they only make sense moving)
      traffic: `<svg class="neo-traffic" ${box}><defs>${beamG}${trails}</defs>${beams}${still ? '' : cars + skywayCars}${beacons}</svg>`,
      sky: skySvg,
    };
  }
  if (typeof module === 'object' && module.exports) module.exports = neoCity;
  else root.neoCity = neoCity;
})(typeof window !== 'undefined' ? window : globalThis);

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
// opts.palette, when given, replaces the theme's colours (the Home Assistant
// card's clear theme builds one from the dashboard's). With `clear: true`
// in it, the background is left transparent.
//   asset(path)   URL of a bundled file (logo.svg, badges/…, makers/…)
//   fontsReady()  resolves once Inter and Orbitron can be drawn with
//   makers        makers.js
//   history()     optional: the scoreboard's "history" (Stats draws its
//                 history panels from it; without it, only the numbers)
//   neoCity()     optional: neo-city.js. Neo Skyline pictures then get the
//                 app's city along the bottom; without it, only the haze
//   frontier(m)   optional: true for a Frontier (cloud) card, which gets the
//                 Frontier look; without it, the app's own rule (reach, then
//                 a hand-added Claude, GPT or Gemini card)
//   grading()     optional: the deck's grading ({grading, blend, row_colors},
//                 as /api/settings and the scoreboard give it); without it, stars
(function (root) {
  const REPO = 'github.com/gabrlknght/shuffllm';
  const REPO_URL = 'https://' + REPO;
  const MAKER = 'harbinger-industries.net';
  const SIZES = { phone: [1080, 1920], square: [1080, 1080], desktop: [1920, 1080] };
  const MAX_PICKS = 12;
  // Neo Skyline's city as two pictures (buildings; searchlights and beacons),
  // made once per page from neo-city.js: the Home Assistant card makes a new
  // renderer on every redraw. SVG from a data: URL keeps the canvas exportable.
  let cityCache;
  function cityPictures(neoCity) {
    if (!cityCache) {
      const c = neoCity({ still: true });
      const load = svg => new Promise(res => {
        const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null);
        i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${c.W}" height="${c.H}" `));
      });
      cityCache = Promise.all([load(c.skyline), load(c.traffic)]).then(([town, lights]) => town ? { town, lights, W: c.W, H: c.H } : null);
    }
    return cityCache;
  }
  const HASHTAGS = '#LocalLLM #homelab';
  const SITE = 'shuffllm.app'; // the short address social posts end with
  const HI_MARK = 'M227.483,59.584L300.175,228.405L351.417,255.416L337.117,197.024L436.424,195.038L436.821,254.224L484.885,227.61L505.541,116.784L537.716,115.593L498.788,255.416L553.605,228.802L625.503,60.776L444.368,59.584L439.602,137.44L319.242,138.235L298.189,59.981L227.483,59.584Z';
  const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji"';
  const INTER = `"Inter",system-ui,sans-serif,${EMOJI}`;
  const SAIRA = `"Saira","Inter",system-ui,sans-serif,${EMOJI}`;
  let SANS = INTER; // Saira while drawing a palette that asks for it (Neo Skyline)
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
    // Neo Skyline: a futuristic neon city at night
    neo: {
      bg: '#04060c', glow: 'rgba(62,240,255,0.14)', surface: '#0b1020', surface2: '#111829', border: 'rgba(120,200,255,0.24)',
      text: '#e8ecf6', dim: '#8f9ab3', accent: '#3ef0ff', green: '#38f2b0', red: '#ff3b4d', gold: '#ffb238',
      starOff: '#39425a', flap: '#0a0e1a', flapText: '#e8ecf6', ghost: 'rgba(62,240,255,0.045)', shadow: 'rgba(0,0,0,0.6)',
      art: { general: ['#0b1222', '#060912'], coder: ['#071a16', '#060912'], reasoning: ['#1a1208', '#060912'], chat: ['#140b22', '#060912'], creative: ['#1f0a16', '#060912'], kept: ['#06261c', '#0b3a2a'], dropped: ['#2a0b10', '#3d0f16'] },
      badge: 'badges/made-by-harbinger-white.svg', mark: '#3ef0ff',
      logo: 'logo-neo.svg', sans: true, neon: true,
    },
  };
  const PODIUM = ['#fbbf24', '#d6dde8', '#e09a5b'];

  // ── Grading: stars, tiers (S–F) or both, on one 0–50 points scale ──
  // The same rules as grading.go: stars give 10 each; a tier gives
  // step × 50 ÷ 7 (F = 1 … S = 7); with both set, `blend`% comes from the
  // tier. Keeping adds 50. No grade at all is 0, so F still beats unrated.
  const TIERS = ['S', 'A', 'B', 'C', 'D', 'E', 'F'];
  // The standard rank colours: the same everywhere a grade shows, whatever
  // colours someone gives their own Tiers rows
  const TIER_COLORS = { S: '#ff6b81', A: '#ff9f43', B: '#ffd43b', C: '#5fd38a', D: '#4dabf7', E: '#9b87f5', F: '#8a94a3' };
  const STAR_ROW_TIER = { 5: 'S', 4: 'A', 3: 'B', 2: 'C', 1: 'F' }; // a 5★–1★ row's default colour
  const DEFAULT_GRADING = { grading: 'stars', blend: 50, row_colors: {} };
  const tierStep = t => { const i = TIERS.indexOf(t); return i < 0 ? 0 : 7 - i; };
  const tierPoints = t => tierStep(t) * 50 / 7;
  const half = x => Math.round(x * 2) / 2;
  const tierFromPoints = p => (p > 0 ? TIERS[7 - Math.max(1, Math.min(7, Math.round(p * 7 / 50)))] : '');
  const gradingOf = g => (g && ['stars', 'tiers', 'both'].includes(g.grading) ? g : DEFAULT_GRADING);
  // What a card shows and scores under a grading: points (0–50), the stars
  // and the tier to show, and whether each of those is the card's own or a
  // translation of the other (a 4★ card shows as ≈A).
  function gradeOf(m, g) {
    g = gradingOf(g);
    const rating = m.rating || 0, tier = tierStep(m.tier) ? m.tier : '';
    const stars = rating * 10;
    let points;
    if (g.grading === 'tiers') points = tierPoints(tier);
    else if (g.grading === 'both' && tier && rating) { const w = (g.blend == null ? 50 : g.blend) / 100; points = w * tierPoints(tier) + (1 - w) * stars; }
    else if (g.grading === 'both' && tier) points = tierPoints(tier);
    else points = stars;
    const showStars = g.grading === 'tiers' ? half(points / 10) : rating || (g.grading === 'both' ? half(points / 10) : 0);
    const ownStars = g.grading !== 'tiers' && rating > 0;
    const showTier = g.grading === 'stars' ? tierFromPoints(points) : tier || tierFromPoints(points);
    const ownTier = g.grading !== 'stars' && !!tier;
    return { points, stars: showStars, ownStars, tier: showTier, ownTier };
  }
  // Ties on Ranks: the order of the card's Tiers row (placed cards first), then the name
  const ladderCmp = (a, b) => { const x = a.ladder_pos || 0, y = b.ladder_pos || 0; return x === y ? 0 : !x ? 1 : !y ? -1 : x - y; };
  const scoreWith = (m, g) => Math.round(gradeOf(m, g).points + (m.approved ? 50 : 0));
  // ── Contrast (WCAG 2.x) ──
  // Text on a coloured row is chosen by measured contrast, not by guessing
  // from brightness: dark ink or light ink, whichever contrasts more with
  // the real background (the row colour mixed into the surface).
  const INK_DARK = '#10141b', INK_LIGHT = '#f8f9fa';
  const rgbOf = hex => { const h = String(hex).replace('#', ''); const n = parseInt(h.length === 3 ? h.replace(/./g, x => x + x) : h, 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hexOf = rgb => '#' + rgb.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  // a% of colour a over b (like CSS color-mix(in srgb, a a%, b))
  const mix = (a, b, pct) => { const x = rgbOf(a), y = rgbOf(b), k = pct / 100; return hexOf(x.map((v, i) => v * k + y[i] * (1 - k))); };
  const luminance = hex => { const [r, g, b] = rgbOf(hex).map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const contrast = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const bestInk = bg => (contrast(INK_DARK, bg) >= contrast(INK_LIGHT, bg) ? INK_DARK : INK_LIGHT);
  // A tinted Tiers row: the row colour mixed into the surface, a% at the left
  // fading to b% at the right. A light row colour (dark ink ≥ 7:1 on it: yellow,
  // orange, green, lime, sky blue, gold, white) keeps its names in black: on a
  // dark surface its tint is made strong enough that black text clears 4.5:1
  // across the whole row. Other colours keep the soft tint and whichever ink
  // contrasts more. at(fx) is the colour at fx (0 left … 1 right).
  function rowTint(c, surface, a = 32, b = 10) {
    let light = contrast(INK_DARK, c) >= 7, lo = b;
    if (light) {
      lo = 0; while (lo < 100 && contrast(INK_DARK, mix(c, surface, lo)) < 5) lo++;
      if (lo >= 100) light = false;
    }
    const L = light ? Math.max(lo, b) : b, A = light ? Math.min(100, Math.max(a, L + 10)) : a;
    const at = fx => mix(c, surface, A - (A - L) * fx);
    return { a: A, b: L, light, at, ink: light ? INK_DARK : bestInk(at(0)) };
  }
  // A Tiers row's colour: the person's own, or the rank colour
  function rowColor(g, set, row) {
    const own = ((gradingOf(g).row_colors || {})[set] || {})[row];
    return own || TIER_COLORS[set === 'stars' ? STAR_ROW_TIER[row] : row] || TIER_COLORS.F;
  }

  // Post buttons. {text} is URL-encoded; limit is the site's post length.

  const api = {
    SIZES, MAX_PICKS, REPO, REPO_URL, PALETTES,
    TIERS, TIER_COLORS, STAR_ROW_TIER, gradeOf, scoreWith, rowColor, tierStep, tierPoints, ladderCmp,
    mix, contrast, bestInk, rowTint, INK_DARK, INK_LIGHT,
    // Each renderer has its own options; set them before drawing.
    renderer(env) {
      const makers = env.makers, t = env.t;
      let opts = {}, models = [];
      const CATEGORIES = ['general', 'coder', 'reasoning', 'chat', 'creative'];
      const safeCat = c => (CATEGORIES.includes(c) ? c : 'general');
      const categoryIcon = cat => ({ coder: '💻', reasoning: '🧠', chat: '💬', creative: '🎨' })[cat] || '🤖';
      const grading = () => (env.grading ? env.grading() : null);
      const scoreOf = m => scoreWith(m, grading()); // same as the page's and the API's
      const gradeFor = m => gradeOf(m, grading());
      const use = o => { opts = o; models = env.models() || []; };
      const ranked = (kept) => models.filter(m => m.approved === kept)
        .sort((a, b) => kept ? scoreOf(b) - scoreOf(a) || ladderCmp(a, b) || a.name.localeCompare(b.name) : scoreOf(a) - scoreOf(b) || ladderCmp(b, a) || a.name.localeCompare(b.name));
      const byId = id => models.find(m => m.id === id);
      const emojiOf = m => m.emoji || categoryIcon(m.category);
      const starText = n => '★'.repeat(n || 0) + '☆'.repeat(5 - (n || 0));
      const makerName = m => (makers.makerOf(m) || {}).name || '';
      // Frontier (cloud) cards: the page passes its own rule; without one (the
      // Home Assistant card) this is the same rule as isFrontier in index.html.
      // The scoreboard says "imported" where the page has seed_key/model_path.
      const CLOUD = new Set(['anthropic', 'openai', 'gemini']);
      const autoFrontier = m => {
        if (m.imported || m.seed_key || m.model_path || /gpt-?oss/i.test(m.name)) return false;
        if (/^(Ollama|FastFlowLM|LM Studio|llama\.?cpp|vLLM|Jan|local)\b/i.test(m.provider || '')) return false;
        const mk = makers.makerOf(m);
        return !!mk && CLOUD.has(mk.id);
      };
      const frontierOf = m => (env.frontier ? !!env.frontier(m) : m.reach === 'frontier' || (m.reach !== 'local' && autoFrontier(m)));
      const FRONTIER_HUES = ['#7dd3fc', '#a78bfa', '#f0abfc', '#fcd34d', '#5eead4', '#7dd3fc'];
      // The Frontier edge: the same sky-violet-pink-gold-teal sweep as the app's cards
      function frontierStroke(c, cx, cy) {
        const g = c.createConicGradient ? c.createConicGradient(-Math.PI / 2, cx, cy) : null;
        if (!g) return '#a78bfa';
        FRONTIER_HUES.forEach((h, i) => g.addColorStop(i / (FRONTIER_HUES.length - 1), h));
        return g;
      }
      // The runtime without the machine: "Ollama @ finance-server" → "Ollama".
      // Shared pictures and text get posted publicly; a network's machine
      // names and addresses stay out of them.
      const providerOf = m => String(m.provider || '').replace(/\s@\s.*$/, '');
      const metaOf = m => [makerName(m), providerOf(m), m.quant, m.size_gb ? m.size_gb.toFixed(1) + ' GB' : ''].filter(Boolean);
      const statusOf = m => m.approved === true ? t('sb.kept') : m.approved === false ? t('sb.dropped') : t('filter.unseen');
      const theme = () => (PALETTES[opts.theme] ? opts.theme : env.theme());
      const palette = () => opts.palette || PALETTES[theme()];

      function defaultTitle() {
        if (opts.mode === 'board') return t('share.titleBoard');
        if (opts.mode === 'tiers') return t('share.titleTiers');
        if (opts.mode === 'card') return t('share.titleCard'); // the card itself shows the name
        if (opts.mode === 'stats') return t('share.titleStats');
        if (opts.mode === 'trends') return t('share.titleTrends');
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
        const P = palette();
        SANS = P.sans ? SAIRA : INTER; // set before anything is measured
        const body = P.sans ? 'Saira' : 'Inter';
        const fonts = ['700 40px Orbitron', '900 40px Orbitron', `400 40px ${body}`, `600 40px ${body}`, `700 40px ${body}`];
        await env.fontsReady();
        await Promise.all(fonts.map(f => document.fonts.load(f).catch(() => {})));
        const [logo, badge] = await Promise.all([loadImg(env.asset(P.logo || 'logo.svg')), loadImg(env.asset(P.badge))]);
        // Maker logos for the cards that show one; Stats shows every maker's
        const ids = [...new Set((opts.mode === 'stats' || opts.mode === 'trends' ? models.map(m => makers.makerOf(m)).filter(Boolean).map(mk => mk.id)
          : models.filter(makers.showsLogo).map(m => makers.makerOf(m).id)))];
        const imgs = await Promise.all(ids.map(id => loadImg(env.asset(makers.logoURL(makers.byId[id])))));
        makerImgs = Object.fromEntries(ids.map((id, i) => [id, imgs[i]]));
        return { logo, badge, city: P.neon ? await cityImgs() : null };
      }
      const cityImgs = () => env.neoCity ? cityPictures(env.neoCity) : Promise.resolve(null);
      let makerImgs = {};
      const makerImg = m => makers.showsLogo(m) ? makerImgs[makers.makerOf(m).id] || null : null;
      // A maker's logo on a white disc, as on the cards in the app
      function logoDisc(c, cx, cy, r, img, frontier) {
        if (frontier) { // a glow and a pale ring, as on Frontier cards
          c.save();
          c.shadowColor = 'rgba(125,211,252,0.7)'; c.shadowBlur = r * 0.6;
          c.beginPath(); c.arc(cx, cy, r * 1.09, 0, Math.PI * 2); c.fillStyle = 'rgba(224,231,255,0.55)'; c.fill();
          c.restore();
        }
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
      // A word too wide for a line of its own (a long model name) starts that
      // last line, so it's cut with an ellipsis instead of running off.
      function wrap(c, text, max, lines) {
        const words = String(text).split(/\s+/).filter(Boolean), out = [];
        let line = '';
        for (let i = 0; i < words.length; i++) {
          const test = line ? line + ' ' + words[i] : words[i];
          if (c.measureText(test).width <= max) { line = test; continue; }
          if (line) { out.push(line); line = words[i]; }
          if (out.length === lines - 1 || c.measureText(words[i]).width > max) { line = words.slice(i).join(' '); break; }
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

      function drawBackground(c, W, H, P, u, city) {
        if (P.clear) return opts.bare ? undefined : drawFoil(c, W, u);
        c.fillStyle = P.bg; c.fillRect(0, 0, W, H);
        const g = c.createRadialGradient(W * 0.5, -H * 0.1, 0, W * 0.5, -H * 0.1, Math.max(W, H) * 0.9);
        g.addColorStop(0, P.glow); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        if (P.neon) { // magenta and cyan haze up top, sodium light from below
          for (const [x, y, r, col] of [[0.12, 0.06, 0.6, 'rgba(255,62,165,0.16)'], [0.88, 0.16, 0.55, 'rgba(62,240,255,0.12)'], [0.5, 1.05, 0.7, 'rgba(255,150,40,0.16)']]) {
            const h = c.createRadialGradient(W * x, H * y, 0, W * x, H * y, Math.max(W, H) * r);
            h.addColorStop(0, col); h.addColorStop(1, 'rgba(0,0,0,0)');
            c.fillStyle = h; c.fillRect(0, 0, W, H);
          }
          drawNight(c, W, H, u, city);
          if (!opts.bare) drawFoil(c, W, u);
          return;
        }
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
        if (!opts.bare) drawFoil(c, W, u);
      }
      // Neo Skyline: stars, soft floating lights, and the city along the bottom,
      // all faint so the content stays the thing to look at. Seeded, so the
      // same size of picture always gets the same sky.
      function drawNight(c, W, H, u, city) {
        let seed = 1201;
        const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        c.save();
        // stars, thicker toward the top
        const n = Math.round(W * H / 9000);
        for (let i = 0; i < n; i++) {
          const x = rnd() * W, y = Math.pow(rnd(), 1.7) * H * 0.7, big = rnd() < 0.1;
          c.globalAlpha = big ? 0.45 + rnd() * 0.35 : 0.15 + rnd() * 0.3;
          c.fillStyle = ['#ffffff', '#cfe6ff', '#ffe2c4', '#e4d4ff'][Math.floor(rnd() * 4)];
          c.beginPath(); c.arc(x, y, (big ? 1.6 + rnd() * 1.2 : 0.6 + rnd() * 0.9) * u, 0, Math.PI * 2); c.fill();
        }
        // floating lights: out-of-focus neon, like rain-blurred signs far off
        const cols = ['62,240,255', '255,62,165', '255,178,56', '167,139,250'];
        for (let i = 0; i < Math.round(W * H / 90000); i++) {
          const x = rnd() * W, y = H * (0.15 + rnd() * 0.75), r = (14 + rnd() * 46) * u, col = cols[Math.floor(rnd() * cols.length)];
          const g = c.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, `rgba(${col},${(0.05 + rnd() * 0.08).toFixed(3)})`); g.addColorStop(0.6, `rgba(${col},0.025)`); g.addColorStop(1, `rgba(${col},0)`);
          c.globalAlpha = 1; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
        }
        c.restore();
        if (!city) return;
        // the city: bottom quarter (a little more on tall pictures), fading in from the top
        const ch = Math.round(Math.min(H * 0.3, Math.max(H * 0.22, W * 0.34)));
        const off = document.createElement('canvas'); off.width = W; off.height = ch;
        const o = off.getContext('2d');
        const k = Math.max(W / city.W, ch / city.H), dw = city.W * k, dh = city.H * k;
        o.drawImage(city.town, (W - dw) / 2, ch - dh, dw, dh);
        if (city.lights) { o.globalAlpha = 0.7; o.drawImage(city.lights, (W - dw) / 2, ch - dh, dw, dh); o.globalAlpha = 1; }
        o.globalCompositeOperation = 'destination-in';
        const fade = o.createLinearGradient(0, 0, 0, ch);
        fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(0.4, 'rgba(0,0,0,1)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
        o.fillStyle = fade; o.fillRect(0, 0, W, ch);
        c.save(); c.globalAlpha = 0.42; c.drawImage(off, 0, H - ch); c.restore();
      }
      function drawFoil(c, W, u) {
        const foil = c.createLinearGradient(0, 0, W, 0);
        foil.addColorStop(0, '#4cc9f0'); foil.addColorStop(0.5, '#7aa2ff'); foil.addColorStop(1, '#f28fd0');
        c.fillStyle = foil; c.fillRect(0, 0, W, 10 * u);
      }

      // Header: logo, title, subtitle. Returns the y below it.
      // opts.bare (the HA card's "Home Assistant default"): no header (the card
      // shows Home Assistant's own), no foil, and opts.padPx of padding, given in
      // displayed pixels against opts.shownWidth, like a Lovelace card's 16px.
      function padFor(W, u) { return opts.bare && opts.padPx && opts.shownWidth ? opts.padPx * W / opts.shownWidth : 64 * u; }
      function headHeight(u) { return opts.bare ? 4 * u : 204 * u; }
      function drawHeader(c, W, P, u, pad, img) {
        if (opts.bare) return headHeight(u);
        const y = pad + 10 * u, logo = 96 * u;
        let x = pad;
        if (img.logo && opts.brand !== 'off') { c.drawImage(img.logo, x, y, logo, logo); x += logo + 26 * u; } // Branding off: no logo by the title either
        const max = W - x - pad;
        c.fillStyle = P.text; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
        const date = new Date().toLocaleDateString(env.lang(), { year: 'numeric', month: 'long' });
        // opts.subtitle: empty for the month and year, "-" for none, else the
        // owner's own words ({date} in them is the month and year)
        const sub = (opts.subtitle || '').trim();
        const line = !sub ? date : sub === '-' ? '' : sub.replace(/\{date\}/g, date);
        sized(c, 700, DISPLAY, Math.round(58 * u), title(), max, Math.round(30 * u));
        c.fillText(fit(c, title(), max), x, y + (line ? 54 : 68) * u); // alone, it centres on the logo
        if (line) {
          c.font = `500 ${Math.round(28 * u)}px ${SANS}`; c.fillStyle = P.dim;
          c.fillText(fit(c, line, max), x, y + 94 * u);
        }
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
          const lab = fit(c, label, cw - nw - 80 * u);
          if (lab === label || lab.length > 4) c.fillText(lab, cx + 66 * u + nw, y + h / 2 + 1 * u); // too narrow for the word: dot and number only
        });
        return y + h + 30 * u;
      }

      // Branding along the bottom. Returns its height (0 when off).
      function brandHeight(u) { return opts.brand === 'large' ? 170 * u : opts.brand === 'small' ? 76 * u : opts.brand === 'mark' ? 64 * u : 0; }
      function drawBrand(c, W, H, P, u, pad, img) {
        if (opts.brand === 'off') return;
        if (opts.brand === 'mark') { // the HA card: only the Harbinger mark, centred, in the theme's dim colour
          const mh = 26 * u, mw = mh * 2, x = (W - mw) / 2, y = H - 40 * u - mh / 2;
          drawMark(c, x, y, mh, P.dim);
          return { x: x / W, y: y / H, w: mw / W, h: mh / H };
        }
        c.textBaseline = 'middle';
        if (opts.brand === 'small') {
          const y = H - 46 * u;
          c.font = `500 ${Math.round(24 * u)}px ${SANS}`;
          const txt = `${t('share.madeWith')} · ${REPO}`;
          const mh = 26 * u, room = W - pad * 2 - mh * 2 - 14 * u;
          if (c.measureText(txt).width > room) sized(c, 500, SANS, Math.round(24 * u), txt, room, Math.round(12 * u)); // narrow: smaller
          const tw = c.measureText(txt).width, total = mh * 2 + 14 * u + tw;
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
        c.fillText(fit(c, 'ShuffLLM', max), x, cy - 34 * u - gap);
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
        const cols = opts.fit ? fitBoardCols(box.w) : sections.length > 1 && box.w > box.h * 1.3 ? 2 : 1;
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
              if (opts.fit && colW < FIT_NARROW) drawRowNarrow(c, x, y, colW, rowH, m, i + 1, win, P);
              else drawRow(c, x, y, colW, rowH, m, i + 1, win, P, u, beside);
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
        const badgeH = Math.min(h * 0.8, 96 * k), badgeW = badgeH * 38 / 44;
        const scoreW = tiered() ? badgeW : Math.max(c.measureText('100').width, (c.font = ptsFont(k), c.measureText(t('share.pts')).width));
        const text = 18 * k + 2 * tw + tw * 0.12 + 22 * k + 76 * k;
        const right = w - 18 * k - scoreW - 18 * k;
        c.font = `400 ${Math.round(30 * k)}px ${SANS}`;
        const starW = c.measureText('★★★★★').width + 20 * k;
        return { k, th, tw, scoreW, text, right, starW, badgeH, badgeW };
      }
      // Tiers or both: board rows end in a rank badge, cards get a grade stamp
      const tiered = () => ['tiers', 'both'].includes((grading() || {}).grading);
      const starsShown = m => ((grading() || {}).grading === 'tiers' ? -1 : Math.round(gradeFor(m).stars)); // -1: no stars at all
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
        if (rowLogo) logoDisc(c, cx - 46 * k, y + h / 2, 27 * k, rowLogo, frontierOf(m));
        else c.fillText(emojiOf(m), cx - 46 * k, y + h / 2 + 2 * k);
        c.textAlign = 'center'; c.fillStyle = P.dim;
        const sx = x + w - 18 * k - g.scoreW / 2;
        if (tiered()) rankBadge(c, sx - g.badgeW / 2, y + (h - g.badgeH) / 2, g.badgeW, g.badgeH, m, P);
        else {
          c.font = scoreFont(k); c.fillText(String(scoreOf(m)), sx, y + h / 2 - 8 * k);
          c.font = ptsFont(k); c.fillText(t('share.pts'), sx, y + h / 2 + 17 * k);
        }
        const sn = starsShown(m);
        const right = x + g.right, starSize = Math.round(30 * k), starW = g.starW;
        const max = besideStars ? right - starW - cx : right - cx;
        if (besideStars && sn >= 0) stars(c, right, y + h / 2, starSize, sn, P, 'right');
        const meta = opts.meta ? metaOf(m).join(' · ') : '';
        const twoLines = meta || !besideStars;
        c.textAlign = 'left'; c.fillStyle = P.text; c.font = `700 ${Math.round(34 * k)}px ${SANS}`;
        c.fillText(fit(c, m.name, max), cx, y + h / 2 - (twoLines ? 16 * k : 0));
        if (twoLines) {
          let mx = cx;
          if (!besideStars && sn >= 0) mx += stars(c, cx, y + h / 2 + 22 * k, Math.round(24 * k), sn, P) + 14 * k;
          if (meta) {
            c.fillStyle = P.dim; c.font = `500 ${Math.round(23 * k)}px ${SANS}`; c.textAlign = 'left';
            c.fillText(fit(c, meta, (besideStars ? right - starW : right) - mx), mx, y + h / 2 + 22 * k); // never under the stars
          }
        }
      }

      // A board row for narrow columns (fit only): rank, mark and the whole
      // width for the name on top; stars, details and score under it.
      function drawRowNarrow(c, x, y, w, h, m, place, win, P) {
        rr(c, x, y, w, h, 14); c.fillStyle = P.surface; c.fill();
        c.strokeStyle = win && place <= 3 ? PODIUM[place - 1] + '88' : P.border; c.lineWidth = 2; c.stroke();
        const color = win ? (place <= 3 ? PODIUM[place - 1] : P.green) : P.red, th = 46, tw = 32, top = y + 16, cy = top + th / 2;
        const fw = flaps(c, x + 16, top, String(place).padStart(2, '0'), tw, th, color, P);
        const mx = x + 16 + fw + 14 + 21, logo = makerImg(m);
        if (logo) logoDisc(c, mx, cy, 21, logo, frontierOf(m));
        else { c.font = `400 36px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = P.text; c.fillText(emojiOf(m), mx, cy + 2); }
        const nx = mx + 21 + 14, right = x + w - 16;
        c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = P.text;
        sized(c, 700, SANS, 30, m.name, right - nx, 24);
        c.fillText(fit(c, m.name, right - nx), nx, cy + 1);
        const ly = y + h - 28;
        c.font = `700 22px ${SANS}`; c.textAlign = 'right'; c.fillStyle = P.dim;
        const score = tiered() ? `${gradeFor(m).tier || '–'} · ${scoreOf(m)}` : `${scoreOf(m)} ${t('share.pts')}`; c.fillText(score, right, ly);
        const sw = c.measureText(score).width;
        let lx = x + 16 + (starsShown(m) >= 0 ? stars(c, x + 16, ly, 22, starsShown(m), P) + 14 : 0);
        const meta = opts.meta ? metaOf(m).join(' · ') : '';
        if (meta) { c.fillStyle = P.dim; c.font = `500 20px ${SANS}`; c.textAlign = 'left'; c.fillText(fit(c, meta, right - sw - 14 - lx), lx, ly); }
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
        const frontier = frontierOf(m), lcy = y + artH / 2 + 2 * k, lr = artH * 0.3;
        if (frontier) {
          // a darker panel, a glow behind the logo and a circuit grid, instead of the stripes and the emoji
          c.fillStyle = 'rgba(8,12,32,0.35)'; c.fillRect(x, y, w, artH);
          const glow = c.createRadialGradient(x + w / 2, lcy, 0, x + w / 2, lcy, artH * 0.7);
          glow.addColorStop(0, 'rgba(125,211,252,0.30)'); glow.addColorStop(1, 'rgba(125,211,252,0)');
          c.fillStyle = glow; c.fillRect(x, y, w, artH);
          c.strokeStyle = 'rgba(186,230,253,0.10)'; c.lineWidth = 1.2 * k;
          const step = 22 * k;
          for (let gx = x + (w / 2) % step; gx < x + w; gx += step) { c.beginPath(); c.moveTo(gx, y); c.lineTo(gx, y + artH); c.stroke(); }
          for (let gy = y + step; gy < y + artH; gy += step) { c.beginPath(); c.moveTo(x, gy); c.lineTo(x + w, gy); c.stroke(); }
        } else {
          c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 2 * k;
          for (let d = -artH; d < w; d += 18 * k) { c.beginPath(); c.moveTo(x + d, y + artH); c.lineTo(x + d + artH, y); c.stroke(); }
        }
        c.textAlign = 'center'; c.textBaseline = 'middle';
        if (!frontier) {
          c.globalAlpha = 0.22; c.font = `400 ${Math.round(34 * k)}px ${SANS}`; c.fillStyle = '#fff';
          c.fillText(emojiOf(m), x + w - 30 * k, y + artH - 28 * k);
        }
        c.globalAlpha = 1; c.font = `400 ${Math.round(artH * 0.46)}px ${SANS}`;
        const artLogo = makerImg(m);
        if (artLogo) logoDisc(c, x + w / 2, lcy, lr, artLogo, frontier);
        else c.fillText(emojiOf(m), x + w / 2, y + artH / 2 + 4 * k);
        if (frontier) { // the FRONTIER chip, centred between the logo and the bottom of the art
          const label = t('card.frontier').toUpperCase(), cy = (lcy + lr + y + artH) / 2;
          c.font = `700 ${Math.round(11 * k)}px ${DISPLAY}`;
          if ('letterSpacing' in c) c.letterSpacing = `${(1.6 * k).toFixed(1)}px`;
          const cw = c.measureText(label).width + 18 * k, ch = 20 * k;
          rr(c, x + w / 2 - cw / 2, cy - ch / 2, cw, ch, ch / 2);
          c.fillStyle = 'rgba(10,14,34,0.6)'; c.fill();
          c.strokeStyle = 'rgba(165,180,252,0.7)'; c.lineWidth = 1.2 * k; c.stroke();
          c.fillStyle = '#e0e7ff'; c.textAlign = 'center'; c.fillText(label, x + w / 2, cy + 0.5 * k);
          if ('letterSpacing' in c) c.letterSpacing = '0px';
        }
        if (m.approved !== null && m.approved !== undefined) {
          const kept = m.approved === true, label = (kept ? '✓ ' : '✕ ') + statusOf(m).toUpperCase();
          c.font = `700 ${Math.round(15 * k)}px ${SANS}`;
          const lw = c.measureText(label).width + 22 * k;
          rr(c, x + 12 * k, y + 12 * k, lw, 30 * k, 15 * k); c.fillStyle = kept ? '#047857' : '#b91c1c'; c.fill();
          c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(label, x + 23 * k, y + 28 * k);
        }
        if (tiered()) { // the grade stamp: the rank badge, top right of the art
          const sh = Math.min(artH * 0.42, 74 * k), sw = sh * 38 / 44;
          rankBadge(c, x + w - 12 * k - sw, y + 12 * k, sw, sh, m, P, true);
        }
        // body
        const bx = x + 18 * k, bw = w - 36 * k;
        let by = y + artH + 30 * k;
        c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = P.text; c.font = `700 ${Math.round(24 * k)}px ${SANS}`;
        const nameLines = wrap(c, m.name, bw, 2);
        nameLines.forEach(l => { c.fillText(l, bx, by); by += 30 * k; });
        if (opts.meta) {
          c.fillStyle = P.dim; c.font = `500 ${Math.round(16 * k)}px ${SANS}`;
          c.fillText(fit(c, [makerName(m), providerOf(m) || t('card.local')].filter(Boolean).join(' · '), bw), bx, by); by += 30 * k;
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
        if (starsShown(m) >= 0) { stars(c, bx, by, Math.round(24 * k), starsShown(m), P); by += 34 * k; }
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
        rr(c, x, y, w, h, r);
        if (frontierOf(m)) { c.strokeStyle = frontierStroke(c, x + w / 2, y + h / 2); c.lineWidth = 3 * k; }
        else { c.strokeStyle = P.border; c.lineWidth = 2 * k; }
        c.stroke();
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
        if (starsShown(m) >= 0) { stars(c, x, y + 20 * u, Math.round(44 * u), starsShown(m), P); y += 80 * u; }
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

      // ── Tiers ──
      // A rank badge: the Tiers view's notched tab, tier letter over the score.
      // Fixed rank colours; a translated grade (from stars) fades its fill, never its text.
      function rankBadge(c, x, y, w, h, m, P, lift) {
        const g = gradeFor(m), col = g.tier ? TIER_COLORS[g.tier] : TIER_COLORS.F, light = theme() === 'light';
        const path = () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h * 0.89); c.lineTo(x + w / 2, y + h); c.lineTo(x, y + h * 0.89); c.closePath(); };
        c.save();
        if (!g.tier) c.globalAlpha = 0.6;
        const surf = P.surface, derived = g.tier && !g.ownTier;
        // an opaque base in the badge's own shape (with a soft shadow when it sits on art)
        c.save(); if (lift) { c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = h * 0.14; c.shadowOffsetY = h * 0.04; }
        path(); c.fillStyle = surf; c.fill(); c.restore();
        path(); c.fillStyle = col + (derived ? '38' : '73'); c.fill(); // the rim: 22% / 45%
        const i = Math.max(1.5, w * 0.04);
        c.save(); c.translate(x + w / 2, y + h / 2); c.scale((w - 2 * i) / w, (h - 2 * i) / h); c.translate(-x - w / 2, -y - h / 2);
        const gr = c.createLinearGradient(x, y, x + w * 0.2, y + h);
        gr.addColorStop(0, mix(col, surf, 38)); gr.addColorStop(1, mix(col, surf, 22));
        path(); c.globalAlpha *= derived ? 0.45 : 1; c.fillStyle = gr; c.fill();
        c.restore();
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = mix(col, P.text, light ? 40 : 55); c.font = `900 ${Math.round(h * 0.41)}px ${DISPLAY}`;
        c.fillText(g.tier || '–', x + w / 2, y + h * 0.33);
        c.fillStyle = col + '80'; c.fillRect(x + w / 2 - w * 0.32, y + h * 0.56, w * 0.64, Math.max(1, h * 0.022));
        c.fillStyle = P.text; c.font = `900 ${Math.round(h * 0.24)}px ${DISPLAY}`;
        c.fillText(String(scoreOf(m)), x + w / 2, y + h * 0.72);
        c.restore();
      }
      const tierSetOf = () => ((grading() || {}).grading === 'tiers' || (grading() || {}).grading === 'both' ? 'tiers' : 'stars');
      // The Tiers view's rows, top to bottom, each with its cards in ladder order
      function tierRowsData() {
        const set = tierSetOf(), names = set === 'stars' ? ['5', '4', '3', '2', '1'] : TIERS;
        const rowOf = m => (set === 'stars' ? (m.rating > 0 ? String(m.rating) : '') : (tierStep(m.tier) ? m.tier : ''));
        const rows = names.map(r => {
          const own = ((grading() || {}).row_colors || {})[set] || {};
          return { r, set, own: !!own[r], color: rowColor(grading(), set, r), list: models.filter(m => rowOf(m) === r).sort((a, b) => ladderCmp(a, b) || scoreOf(b) - scoreOf(a) || a.name.localeCompare(b.name)) };
        });
        return { set, rows, loose: models.filter(m => !rowOf(m)).length };
      }
      // How the chips fit. Three layouts, tried in order: names under the logos
      // (tall rows), names beside them (short rows, e.g. square pictures), logos
      // only. Each takes the biggest logo for which every row's cards fit its
      // height, wrapping onto more lines; chips widen into free room for long names.
      function tierChipFit(c, rows, cellW, rowH, u) {
        const pad = 10 * u, room = cellW - 2 * pad, lineGap = 6 * u;
        const most = per => Math.max(1, ...rows.map(r => Math.min(per, r.list.length)));
        const longest = fs => { c.font = `600 ${Math.round(fs)}px ${SANS}`; return Math.max(0, ...rows.flatMap(r => r.list.map(m => c.measureText(m.name).width))); };
        const fits = (ch, per) => { const lines = Math.max(1, ...rows.map(r => Math.ceil(r.list.length / per))); return lines * ch + (lines - 1) * lineGap + 2 * pad <= rowH; };
        const layouts = [
          { kind: 'under', min: 60 * u, max: Math.min(rowH * 0.62, 104 * u) }, // below this, names under logos get too small to read
          { kind: 'side', min: 30 * u, max: Math.min(rowH - 2 * pad, 64 * u) },
          { kind: 'logos', min: 26 * u, max: Math.min(rowH - 2 * pad, 104 * u) },
        ];
        for (const L of layouts) {
          for (let d = L.max; d >= L.min; d -= 2 * u) {
            const fs = L.kind === 'under' ? Math.max(17 * u, d * 0.27) : L.kind === 'side' ? Math.max(16 * u, Math.min(d * 0.46, 26 * u)) : 0;
            const gap = L.kind === 'logos' ? 10 * u : L.kind === 'side' ? 14 * u : 8 * u;
            const minW = L.kind === 'under' ? Math.max(d * 1.6, 70 * u) : L.kind === 'side' ? d + 10 * u + 80 * u : d;
            const ch = L.kind === 'under' ? d + fs * 1.55 : d;
            let per = Math.max(1, Math.floor((room + gap) / (minW + gap)));
            if (!fits(ch, per)) continue;
            let cw = minW;
            if (L.kind !== 'logos') { // widen into the free room, up to the longest name
              const share = (room + gap) / most(per) - gap, text = longest(fs) + 6 * u;
              cw = Math.max(minW, Math.min(share, L.kind === 'side' ? d + 10 * u + text : text, 340 * u));
              per = Math.max(1, Math.floor((room + gap) / (cw + gap)));
            }
            return { kind: L.kind, d, fs, cw, ch, gap, pad, per, names: L.kind !== 'logos' };
          }
        }
        const d = 26 * u; // too many: one line each, the rest counted
        return { kind: 'logos', d, fs: 0, cw: d, ch: d, gap: 8 * u, pad, per: Math.max(1, Math.floor((room + 8 * u) / (d + 8 * u))), names: false, clip: true };
      }
      function tierLabel(c, x, y, w, h, row, P, u) {
        const col = row.color, txt = row.set === 'stars' ? row.r + '★' : row.r;
        const size = Math.round(Math.min(h * 0.5, w * (row.set === 'stars' ? 0.38 : 0.52)));
        c.save();
        c.textAlign = 'center'; c.textBaseline = 'middle';
        const neonOK = P.neon && contrast(col, P.bg) >= 3; // a neon outline needs a colour that shows on the night
        if (neonOK) { // Neo Skyline: a neon sign in the row's colour, on an opaque dark plate
          rr(c, x, y, w, h, 14 * u); c.fillStyle = P.bg; c.fill();
          c.fillStyle = col + '1f'; c.fill();
          c.shadowColor = col; c.shadowBlur = 18 * u;
          c.strokeStyle = col; c.lineWidth = 3.5 * u; c.stroke();
          c.font = `italic 800 ${Math.round(size * 1.12)}px ${SANS}`; c.fillStyle = col;
          c.fillText(txt, x + w / 2, y + h / 2 + 2 * u);
        } else {
          rr(c, x, y, w, h, 14 * u); c.fillStyle = col; c.fill();
          c.strokeStyle = (P.text.length === 7 ? P.text : '#ffffff') + '24'; c.lineWidth = 1.5 * u; c.stroke(); // an edge for near-black or near-white rows
          c.font = `900 ${size}px ${DISPLAY}`; c.fillStyle = bestInk(col);
          c.fillText(txt, x + w / 2, y + h / 2 + 2 * u);
        }
        c.restore();
      }
      // The tier list: one row per tier (5★–1★ when the deck grades in stars),
      // in the person's row colours. Names under the logos get dark or light ink by
      // WCAG contrast with the tint right behind them.
      function drawTierList(c, box, P, u) {
        const data = tierRowsData(), rows = data.rows, n = rows.length;
        const noteH = data.loose ? 44 * u : 0, gap = 12 * u;
        let bottom = box.y + box.h - noteH;
        // Neo Skyline: the rows end above the dense part of the city, so the F row
        // never sits on the buildings (they fade in over their top 40%)
        if (P.neon && box.H && !opts.fit) bottom = Math.min(bottom, box.H - Math.round(Math.min(box.H * 0.3, Math.max(box.H * 0.22, box.W * 0.34))) * 0.72 - noteH);
        const rowH = opts.fit ? TIER_FIT_ROW * u : Math.min((n <= 5 ? 250 : 190) * u, (bottom - box.y - gap * (n - 1)) / n); // fitted: the height fitBody planned. Five star rows may grow taller than seven tier rows
        const lw = Math.max(84 * u, Math.min(rowH * 0.95, 150 * u)), cx0 = box.x + lw + 14 * u, cellW = box.x + box.w - cx0;
        const f = tierChipFit(c, rows, cellW, rowH, u);
        let shown = 0;
        rows.forEach((row, i) => {
          const y = box.y + i * (rowH + gap), col = row.color;
          tierLabel(c, box.x, y, lw, rowH, row, P, u);
          // the cells: opaque, tinted when the row has its own colour (fading left to right)
          rr(c, cx0, y, cellW, rowH, 14 * u);
          c.fillStyle = P.surface; c.fill();
          const tint = row.own ? rowTint(col, P.surface) : null;
          const tintAt = fx => (tint ? tint.at(fx) : P.surface); // fx: 0 at the left edge, 1 at the right
          const inkAt = fx => (tint && tint.light ? INK_DARK : bestInk(tintAt(fx))); // light rows: names in black
          if (row.own) {
            const g = c.createLinearGradient(cx0, 0, cx0 + cellW, 0);
            g.addColorStop(0, tintAt(0)); g.addColorStop(1, tintAt(1));
            c.fillStyle = g; c.fill();
            if (P.neon) { c.save(); c.shadowColor = col; c.shadowBlur = 14 * u; c.strokeStyle = col + 'aa'; c.lineWidth = 2 * u; c.stroke(); c.restore(); }
            else { c.strokeStyle = contrast(col, P.surface) < 1.4 ? P.border : col + '8c'; c.lineWidth = 2 * u; c.stroke(); } // white rows on white keep an edge
          } else { c.strokeStyle = P.border; c.lineWidth = 2 * u; c.stroke(); }
          const per = f.per, lines = f.clip ? 1 : Math.max(1, Math.ceil(row.list.length / per));
          const blockH = lines * f.ch + (lines - 1) * 6 * u, top = y + (rowH - blockH) / 2;
          const list = f.clip ? row.list.slice(0, per - (row.list.length > per ? 1 : 0)) : row.list;
          list.forEach((m, j) => {
            const li = Math.floor(j / per), x = cx0 + f.pad + (j % per) * (f.cw + f.gap), mx = f.kind === 'side' ? x + f.d / 2 : x + f.cw / 2, my = top + li * (f.ch + 6 * u) + f.d / 2;
            const logo = makerImg(m);
            if (logo) logoDisc(c, mx, my, f.d / 2, logo, frontierOf(m));
            else {
              c.beginPath(); c.arc(mx, my, f.d / 2, 0, Math.PI * 2); c.fillStyle = P.surface2; c.fill();
              c.font = `400 ${Math.round(f.d * 0.56)}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = P.text; c.fillText(emojiOf(m), mx, my + f.d * 0.04);
            }
            if (f.kind === 'side') {
              const nx = x + f.d + 10 * u;
              c.font = `600 ${Math.round(f.fs)}px ${SANS}`; c.textAlign = 'left'; c.textBaseline = 'middle';
              c.fillStyle = row.own ? inkAt((nx - cx0) / cellW) : P.text;
              c.fillText(fit(c, m.name, f.cw - f.d - 10 * u), nx, my + 1 * u);
            } else if (f.names) {
              c.font = `600 ${Math.round(f.fs)}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle';
              c.fillStyle = row.own ? inkAt((mx - cx0) / cellW) : P.text;
              c.fillText(fit(c, m.name, f.cw - 2 * u), mx, my + f.d / 2 + f.fs * 0.85);
            }
            shown++;
          });
          if (f.clip && row.list.length > list.length) {
            const x = cx0 + f.pad + list.length * (f.cw + f.gap) + f.cw / 2;
            c.font = `700 ${Math.round(f.d * 0.42)}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillStyle = row.own ? inkAt((x - cx0) / cellW) : P.text;
            c.fillText('+' + (row.list.length - list.length), x, top + f.d / 2);
          }
          if (!row.list.length) {
            c.font = `500 ${Math.round(Math.min(22 * u, rowH * 0.3))}px ${SANS}`; c.textAlign = 'left'; c.textBaseline = 'middle';
            c.fillStyle = row.own ? inkAt(0.05) : P.dim;
            c.globalAlpha = row.own ? 0.8 : 1; c.fillText('—', cx0 + 20 * u, y + rowH / 2); c.globalAlpha = 1;
          }
        });
        if (data.loose) {
          const y = box.y + n * rowH + (n - 1) * gap + noteH / 2 + 6 * u;
          c.font = `500 ${Math.round(22 * u)}px ${SANS}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = P.dim;
          if (P.neon) { c.save(); c.shadowColor = P.bg; c.shadowBlur = 8 * u; }
          c.fillText(fit(c, t(data.set === 'stars' ? 'share.tiersUnrated' : 'share.tiersLoose', { n: data.loose }), box.w), box.x, y);
          if (P.neon) c.restore();
        }
        const wanted = rows.reduce((a, r) => a + r.list.length, 0);
        return { shown, wanted };
      }
      const TIER_FIT_ROW = 112; // a tier row's height when the picture is as tall as its content (HA)

      // ── Stats: the app's 📊 view, laid out for the image's shape ──
      // History comes from env.history() (the scoreboard's "history"); without
      // it, only the numbers that the cards themselves give are drawn.
      const hist = () => (env.history && env.history()) || null;
      const makerRows = () => {
        const rows = new Map();
        for (const m of models) {
          const mk = makers.makerOf(m), key = mk ? mk.id : '';
          if (!rows.has(key)) rows.set(key, { mk, kept: 0, dropped: 0, unseen: 0, n: 0 });
          const r = rows.get(key);
          r.n++;
          if (m.approved === true) r.kept++; else if (m.approved === false) r.dropped++; else r.unseen++;
        }
        return [...rows.values()].sort((a, b) => (!a.mk) - (!b.mk) || b.n - a.n || b.kept - a.kept);
      };
      // Monday-start weeks, local time: the last 12 at most, 4 at least
      function statsWeeks(h) {
        const weekStart = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
        const day = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
        const now = weekStart(new Date()), first = h.first ? weekStart(day(h.first)) : now;
        const n = Math.min(12, Math.max(4, Math.round((now - first) / (7 * 86400000)) + 1));
        const weeks = Array.from({ length: n }, (_, i) => { const d = new Date(now); d.setDate(d.getDate() - 7 * (n - 1 - i)); return { d, added: 0, kept: 0, dropped: 0 }; });
        for (const e of h.days || []) {
          const w = weeks.find(w => w.d.getTime() === weekStart(day(e.date)).getTime());
          if (w) { w.added += e.added || 0; w.kept += e.kept || 0; w.dropped += e.dropped || 0; }
        }
        return weeks;
      }
      function panel(c, b, P, u, titleKey) { // a panel with its title; returns the box under the title
        rr(c, b.x, b.y, b.w, b.h, 18 * u); c.fillStyle = P.surface; c.fill();
        c.strokeStyle = P.border; c.lineWidth = 2 * u; c.stroke();
        const ip = 26 * u;
        c.fillStyle = P.text; c.textAlign = 'left'; c.textBaseline = 'middle';
        sized(c, 700, DISPLAY, Math.round(30 * u), t(titleKey), b.w - ip * 2, Math.round(20 * u));
        c.fillText(fit(c, t(titleKey), b.w - ip * 2), b.x + ip, b.y + ip + 16 * u);
        return { x: b.x + ip, y: b.y + ip + 52 * u, w: b.w - ip * 2, h: b.h - ip * 2 - 52 * u };
      }
      function mark(c, cx, cy, r, m) { // a card's maker logo, or its emoji
        const img = m && m.id != null ? makerImg(m) : null;
        if (img) return logoDisc(c, cx, cy, r, img);
        c.font = `400 ${Math.round(r * 1.7)}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = P0().text;
        c.fillText(m && m.id != null ? emojiOf(m) : '🃏', cx, cy + r * 0.08);
      }
      const P0 = () => palette();

      function drawTiles(c, b, P, u, cols) {
        const h = hist(), kept = models.filter(m => m.approved === true).length, dropped = models.filter(m => m.approved === false).length;
        const tiles = [[models.length, 'stats.cards', P.text], [kept, 'stats.kept', P.green], [dropped, 'stats.dropped', P.red],
          [models.length - kept - dropped, 'stats.unseen', P.gold]];
        if (h) tiles.push([h.flips || 0, 'stats.flips', P.text]);
        tiles.push([new Set(models.map(m => (makers.makerOf(m) || {}).id).filter(Boolean)).size, 'stats.makers', P.text]);
        const rows = Math.ceil(tiles.length / cols), gap = 16 * u;
        const tw = (b.w - gap * (cols - 1)) / cols, th = (b.h - gap * (rows - 1)) / rows;
        tiles.forEach(([n, key, color], i) => {
          const r = Math.floor(i / cols), inRow = Math.min(cols, tiles.length - r * cols);
          const left = b.x + (b.w - (inRow * tw + (inRow - 1) * gap)) / 2;
          const x = left + (i % cols) * (tw + gap), y = b.y + r * (th + gap);
          rr(c, x, y, tw, th, 16 * u); c.fillStyle = P.surface; c.fill(); c.strokeStyle = P.border; c.lineWidth = 2 * u; c.stroke();
          c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color;
          c.font = `700 ${Math.round(Math.min(th * 0.42, 64 * u))}px ${DISPLAY}`; c.fillText(String(n), x + tw / 2, y + th * 0.42);
          c.fillStyle = P.dim;
          sized(c, 600, SANS, Math.round(Math.min(th * 0.17, 24 * u)), t(key), tw - 20 * u, Math.round(16 * u));
          c.fillText(fit(c, t(key), tw - 20 * u), x + tw / 2, y + th * 0.78);
        });
      }

      function drawMakers(c, b, P, u) {
        const box = panel(c, b, P, u, 'stats.byMaker'), list = makerRows();
        if (!list.length) return;
        const max = Math.max(...list.map(r => r.n)), rowH = 66 * u, gap = 12 * u;
        const fitRows = Math.max(1, Math.floor((box.h + gap) / (rowH + gap)));
        let shown = list;
        if (list.length > fitRows) { // the rest as one "Other" row
          const rest = list.slice(fitRows - 1).reduce((a, r) => ({ mk: null, kept: a.kept + r.kept, dropped: a.dropped + r.dropped, unseen: a.unseen + r.unseen, n: a.n + r.n }), { mk: null, kept: 0, dropped: 0, unseen: 0, n: 0 });
          shown = [...list.slice(0, fitRows - 1), rest];
        }
        const bmax = Math.max(max, ...shown.map(r => r.n));
        shown.forEach((r, i) => {
          const y = box.y + i * (rowH + gap), rad = 15 * u;
          const logo = r.mk && makerImgs[r.mk.id];
          if (logo) logoDisc(c, box.x + rad, y + 18 * u, rad, logo);
          else { c.font = `400 ${Math.round(24 * u)}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = P.text; c.fillText('🃏', box.x + rad, y + 19 * u); }
          c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = P.dim; c.font = `600 ${Math.round(22 * u)}px ${SANS}`;
          const count = t('stats.keptOf', { k: r.kept, n: r.n }); c.fillText(count, box.x + box.w, y + 18 * u);
          const cw = c.measureText(count).width;
          c.textAlign = 'left'; c.fillStyle = P.text; c.font = `700 ${Math.round(25 * u)}px ${SANS}`;
          c.fillText(fit(c, r.mk ? r.mk.name : t('stats.other'), box.w - rad * 2 - 14 * u - cw - 16 * u), box.x + rad * 2 + 14 * u, y + 18 * u);
          const by = y + 42 * u, bh = 14 * u;
          rr(c, box.x, by, box.w, bh, bh / 2); c.fillStyle = P.surface2; c.fill();
          c.save(); rr(c, box.x, by, box.w * r.n / bmax, bh, bh / 2); c.clip();
          let x = box.x;
          [[r.kept, P.green], [r.dropped, P.red], [r.unseen, P.gold]].forEach(([n, col]) => {
            const w = box.w * n / bmax; c.fillStyle = col; c.fillRect(x, by, w, bh); x += w;
          });
          c.restore();
        });
      }

      function drawTime(c, b, P, u) {
        const box = panel(c, b, P, u, 'stats.time'), h = hist();
        if (!h) return;
        const weeks = statsWeeks(h), n = weeks.length, legendH = 40 * u, labelH = 36 * u;
        const base = box.y + box.h - legendH - labelH, top = box.y + 30 * u, slot = box.w / n;
        const max = Math.max(1, ...weeks.flatMap(w => [w.added, w.kept, w.dropped]));
        const bw = Math.min(26 * u, (slot - 10 * u) / 3 - 3 * u), cols = [P.accent, P.green, P.red];
        c.fillStyle = P.border; c.fillRect(box.x, base, box.w, 2 * u);
        c.font = `600 ${Math.round(20 * u)}px ${SANS}`;
        const label = w => w.d.toLocaleDateString(env.lang(), { month: 'short', day: 'numeric' });
        const every = Math.max(1, Math.ceil((c.measureText(label(weeks[0])).width + 16 * u) / slot));
        weeks.forEach((w, i) => {
          const x0 = box.x + i * slot + (slot - (3 * bw + 6 * u)) / 2;
          [w.added, w.kept, w.dropped].forEach((v, j) => {
            if (!v) return;
            const bh = Math.max(3 * u, v / max * (base - top)), x = x0 + j * (bw + 3 * u);
            rr(c, x, base - bh, bw, bh, Math.min(4 * u, bw / 3)); c.fillStyle = cols[j]; c.fill();
            if (bw >= 14 * u) { c.fillStyle = P.dim; c.font = `600 ${Math.round(17 * u)}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillText(String(v), x + bw / 2, base - bh - 4 * u); }
          });
          if ((n - 1 - i) % every === 0) {
            c.fillStyle = P.dim; c.font = `600 ${Math.round(20 * u)}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText(label(w), box.x + (i + 0.5) * slot, base + labelH / 2 + 4 * u);
          }
        });
        legend(c, box.x, box.y + box.h - legendH / 2, [[P.accent, 'stats.added'], [P.green, 'stats.kept'], [P.red, 'stats.dropped']], P, u);
      }
      function legend(c, x, y, items, P, u) {
        c.font = `600 ${Math.round(20 * u)}px ${SANS}`; c.textAlign = 'left'; c.textBaseline = 'middle';
        items.forEach(([col, key]) => {
          rr(c, x, y - 8 * u, 16 * u, 16 * u, 4 * u); c.fillStyle = col; c.fill();
          c.fillStyle = P.dim; c.fillText(t(key), x + 24 * u, y + 1 * u); x += 24 * u + c.measureText(t(key)).width + 26 * u;
        });
      }

      // Rows of cards (changes of mind, recent activity): mark, name, a line under it, and a right-hand note
      function cardRows(c, box, P, u, rows, empty) {
        if (!rows.length) {
          c.fillStyle = P.dim; c.font = `500 ${Math.round(22 * u)}px ${SANS}`; c.textAlign = 'left'; c.textBaseline = 'top';
          wrap(c, t(empty), box.w, 3).forEach((l, i) => c.fillText(l, box.x, box.y + i * 30 * u));
          return;
        }
        const rowH = 66 * u, gap = 10 * u, fitN = Math.max(1, Math.floor((box.h + gap) / (rowH + gap)));
        rows.slice(0, fitN).forEach((r, i) => {
          const y = box.y + i * (rowH + gap), cy = y + rowH / 2;
          rr(c, box.x, y, box.w, rowH, 12 * u); c.fillStyle = P.surface2; c.fill();
          mark(c, box.x + 36 * u, cy, 20 * u, r.m);
          // Narrow rows: the note moves under the name, so the name keeps the width
          const narrow = box.w < 520 * u, tx = box.x + 70 * u, right = box.x + box.w - 18 * u, sy = cy + 16 * u;
          c.textAlign = 'right'; c.textBaseline = 'middle'; c.font = `700 ${Math.round((narrow ? 18 : 20) * u)}px ${SANS}`; c.fillStyle = r.noteColor;
          const note = r.note ? fit(c, r.note, (right - tx) * (narrow ? 0.55 : 0.42)) : '', nw = note ? c.measureText(note).width : 0;
          if (note) c.fillText(note, right, narrow ? sy : cy);
          const max = right - tx - (nw && !narrow ? nw + 16 * u : 0), subMax = right - tx - (nw ? nw + 12 * u : 0);
          c.textAlign = 'left'; c.fillStyle = P.text; c.font = `700 ${Math.round(24 * u)}px ${SANS}`;
          c.fillText(fit(c, r.name, max), tx, cy - 13 * u);
          c.fillStyle = P.dim; c.font = `500 ${Math.round(19 * u)}px ${SANS}`;
          c.fillText(fit(c, r.sub, narrow ? subMax : max), tx, sy);
        });
      }
      const statusNote = (m, P) => m && m.approved === true ? [t('badge.kept'), P.green] : m && m.approved === false ? [t('badge.dropped'), P.red] : m && m.id != null ? [t('badge.new'), P.dim] : ['', P.dim];
      function drawMind(c, b, P, u) {
        const box = panel(c, b, P, u, 'stats.mind'), h = hist();
        if (!h) return;
        cardRows(c, box, P, u, (h.mind || []).map(r => {
          const m = byId(r.id) || { name: r.name }, [note, noteColor] = statusNote(m, P);
          const tally = `✓${r.kept} ✕${r.dropped}`;
          return { m, name: m.name, sub: box.w < 520 * u ? `⇄ ${r.flips} · ${tally}` : `${t('rec.flips', { n: r.flips })} · ${tally}`, note, noteColor };
        }), 'stats.mindNone');
      }
      const REC = { added: 'rec.ev.added', kept: 'rec.ev.kept', dropped: 'rec.ev.dropped', cleared: 'rec.ev.cleared', deleted: 'rec.ev.deleted' };
      function recText(e) {
        const stars = n => n > 0 ? '★'.repeat(n) : '☆';
        if (e.kind === 'added') return t(e.detail === 'import' ? 'rec.ev.imported' : 'rec.ev.added');
        if (e.kind === 'rated') {
          const to = Number(String(e.detail).split('>')[1]);
          return t('rec.ev.ratedFirst', { to: stars(to) }); // the new rating only: rows are narrow
        }
        if (e.kind === 'tiered') {
          const to = String(e.detail).split('>')[1];
          return to ? t('rec.ev.tieredFirst', { to }) : t('rec.ev.untiered');
        }
        return t(REC[e.kind] || 'rec.ev.added');
      }
      function drawRecent(c, b, P, u) {
        const box = panel(c, b, P, u, 'stats.recent'), h = hist();
        if (!h) return;
        const when = at => { const d = new Date(at); return d.toLocaleDateString(env.lang(), { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString(env.lang(), { hour: '2-digit', minute: '2-digit' }); };
        const col = { kept: P.green, dropped: P.red, rated: P.gold, tiered: P.gold };
        cardRows(c, box, P, u, (h.recent || []).map(e => {
          const m = byId(e.model_id) || { name: e.name };
          return { m, name: m.name, sub: when(e.at), note: recText(e), noteColor: col[e.kind] || P.dim };
        }), 'stats.recentNone');
      }

      // ── Trends: the last 30 days as a few plain sentences, green for what
      // rose and red for what fell. From the scoreboard's history.trends,
      // which the app works out from the battle record with plain rules.
      // trendInsights() gives { rising, falling }, each [{ text, name, m }];
      // the app's Stats view lists the same sentences.
      const trendsOf = () => { const h = hist(); return h && h.trends && Array.isArray(h.trends.items) ? h.trends : null; };
      const shortDay = d => { const [y, mo, da] = String(d || '').split('-').map(Number); return y ? new Date(y, mo - 1, da).toLocaleDateString(env.lang(), { month: 'short', day: 'numeric' }) : ''; };
      const insightCount = () => (+opts.insights === 5 ? 5 : 3);
      function trendInsights() {
        const tr = trendsOf(), rising = [], falling = [];
        if (!tr) return { rising, falling, quiet: t('trends.none') };
        const card = it => byId(it.id) || { name: it.name };
        const stars = d => String(d || '').split('>').map(n => `${n}★`);
        const say = (list, key, it, vars = {}) => {
          const m = card(it), name = vars.name || m.name;
          list.push({ text: t(key, { name, from: it.from, to: it.to, n: it.flips, date: shortDay(it.date), ...vars }), name, m });
        };
        // Maker of the month: the most cards kept in the window, at least two
        const tally = new Map();
        for (const id of tr.kept_ids || []) { const m = byId(id), mk = m && makers.makerOf(m); if (mk) { const r = tally.get(mk.id) || { mk, m, n: 0 }; r.n++; tally.set(mk.id, r); } }
        const top = [...tally.values()].sort((a, b) => b.n - a.n)[0];
        let maker = top && top.n >= 2 ? { text: t('trends.s.maker', { name: top.mk.name, n: top.n }), name: top.mk.name, m: top.m } : null;
        // A tier change reads like a re-rating: "re-rated it D → S"
        const grade = it => it.why === 'tiered' ? String(it.detail || '').split('>').map(x => x || '–') : stars(it.detail);
        for (let it of tr.items) {
          const [a, b] = grade(it);
          if (it.why === 'tiered') it = { ...it, why: 'rated' };
          switch (it.kind) {
            case 'held': say(rising, 'trends.s.held', it); if (maker) { rising.push(maker); maker = null; } break;
            case 'new': say(rising, 'trends.s.new', it); break;
            case 'up': say(rising, it.why === 'rated' ? 'trends.s.upRated' : it.why === 'kept' ? 'trends.s.upKept' : 'trends.s.upPassed', it, { a, b }); break;
            case 'entered': say(rising, it.why === 'rated' ? 'trends.s.backRated' : 'trends.s.backKept', it, { a, b }); break;
            case 'down': say(falling, it.why === 'rated' ? 'trends.s.downRated' : 'trends.s.downPassed', it, { a, b }); break;
            case 'dropped': say(falling, it.from ? 'trends.s.droppedFrom' : 'trends.s.dropped', it); break;
            case 'mind': say(falling, 'trends.s.mind', it); break;
          }
        }
        if (maker) rising.splice(rising.length ? 1 : 0, 0, maker);
        const n = insightCount();
        return { rising: rising.slice(0, n), falling: falling.slice(0, n),
          quiet: rising.length + falling.length ? '' : tr.last ? t('trends.quiet', { date: shortDay(tr.last) }) : t('trends.none') };
      }
      const alpha = (hex, a) => { const h = String(hex).replace('#', ''); if (h.length !== 6) return hex; const n = parseInt(h, 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
      // A sentence with its model's name in bold, wrapped to w. Returns lines of [text, bold] runs.
      function richLines(c, text, name, w, size) {
        const reg = `500 ${size}px ${SANS}`, bold = `700 ${size}px ${SANS}`;
        const at = name ? text.indexOf(name) : -1;
        const runs = at < 0 ? [[text, false]] : [[text.slice(0, at), false], [name, true], [text.slice(at + name.length), false]];
        const words = [];
        runs.forEach(([s, b]) => s.split(/(\s+)/).forEach(p => { if (p) words.push([p, b]); }));
        const lines = [[]]; let lw = 0;
        for (let [p, b] of words) {
          c.font = b ? bold : reg; let pw = c.measureText(p).width;
          if (pw > w && p.trim()) { p = fit(c, p, w); pw = c.measureText(p).width; } // a long model name: cut, not run off
          if (lw + pw > w && lw > 0 && p.trim()) { lines.push([]); lw = 0; }
          if (!lines[lines.length - 1].length && !p.trim()) continue;
          lines[lines.length - 1].push([p, b]); lw += pw;
        }
        return lines;
      }
      // One insight: a tinted block with a bar in the tone's colour, the maker logo, and the sentence
      const tweetH = (c, it, w, size) => Math.max(richLines(c, it.text, it.name, w - size * 3.4, size).length * size * 1.4 + size * 1.3, size * 3.1);
      function drawTweet(c, x, y, w, it, tone, P, size) {
        const lines = richLines(c, it.text, it.name, w - size * 3.4, size), h = tweetH(c, it, w, size), r = size * 0.5;
        rr(c, x, y, w, h, r); c.fillStyle = alpha(tone, 0.10); c.fill();
        c.save(); rr(c, x, y, w, h, r); c.clip(); c.fillStyle = tone; c.fillRect(x, y, size * 0.22, h); c.restore();
        mark(c, x + size * 1.55, y + size * 1.55, size * 0.72, it.m);
        c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = P.text;
        lines.forEach((runs, i) => {
          let lx = x + size * 2.75; const ly = y + size * 0.65 + size * 1.05 + i * size * 1.4;
          runs.forEach(([p, b]) => { c.font = `${b ? 700 : 500} ${size}px ${SANS}`; c.fillText(p, lx, ly); lx += c.measureText(p).width; });
        });
        return h;
      }
      // A side: its heading (▲ Rising / ▼ Falling) and its sentences. Returns the height used.
      function trendSide(c, x, y, w, list, up, P, size, draw) {
        const tone = up ? P.green : P.red, head = size * 1.9, gap = size * 0.6;
        if (draw) {
          c.fillStyle = tone; c.textAlign = 'left'; c.textBaseline = 'middle';
          c.font = `700 ${Math.round(size * 1.05)}px ${DISPLAY}`; c.fillText(`${up ? '▲' : '▼'} ${t(up ? 'trends.rising' : 'trends.falling')}`, x, y + head / 2 - size * 0.2);
        }
        let h = head;
        list.forEach(it => { h += (draw ? drawTweet(c, x, y + h, w, it, tone, P, size) : tweetH(c, it, w, size)) + gap; });
        return h - gap;
      }
      // Lay out both sides in a box at a text size: side by side when wide, else stacked.
      function trendLayout(c, b, size, P, draw) {
        const ins = trendInsights(), gap = size * 1.4, sides = [[ins.rising, true], [ins.falling, false]].filter(([l]) => l.length);
        if (!sides.length) {
          if (draw) { c.fillStyle = P.dim; c.font = `500 ${size}px ${SANS}`; c.textAlign = 'left'; c.textBaseline = 'top'; wrap(c, ins.quiet, b.w, 4).forEach((l, i) => c.fillText(l, b.x, b.y + i * size * 1.4)); }
          return size * 2.8;
        }
        if (b.w >= size * 34 && sides.length === 2) {
          const cw = (b.w - gap) / 2;
          return Math.max(...sides.map(([l, up], i) => trendSide(c, b.x + i * (cw + gap), b.y, cw, l, up, P, size, draw)));
        }
        let y = 0;
        sides.forEach(([l, up]) => { y += trendSide(c, b.x, b.y + y, b.w, l, up, P, size, draw) + gap; });
        return y - gap;
      }
      const measureCtx = () => document.createElement('canvas').getContext('2d');
      function drawTrendsView(c, box, P, u) {
        // The largest text that fits, from 34 down to 20 (in image units)
        let size = 20 * u;
        for (let s = 34; s >= 20; s -= 2) { if (trendLayout(c, box, s * u, P, false) <= box.h) { size = s * u; break; } }
        trendLayout(c, box, size, P, true);
        const ins = trendInsights();
        return { shown: ins.rising.length + ins.falling.length, wanted: ins.rising.length + ins.falling.length };
      }
      // Trends, fitted: text at 26 (about 15 px on a dashboard), as tall as the sentences need
      function trendsFit(w, d) {
        const P = d ? d.P : palette(), c = d ? d.c : measureCtx();
        return trendLayout(c, { x: d ? d.x : 0, y: d ? d.y : 0, w }, 26, P, !!d);
      }

      function drawStatsView(c, box, P, u) {
        const gap = 24 * u, { x, y, w, h } = box, has = !!hist();
        const split = (b, f) => [{ ...b, h: b.h * f - gap / 2 }, { ...b, y: b.y + b.h * f + gap / 2, h: b.h * (1 - f) - gap / 2 }];
        const cols = (b, fs) => { let cx = b.x; const tw = b.w - gap * (fs.length - 1); return fs.map(f => { const r = { ...b, x: cx, w: tw * f }; cx += tw * f + gap; return r; }); };
        if (w > h * 1.3 && w >= 1400 * u) { // wide: numbers across the top, then makers | over time and changes of mind | recent
          const tilesH = 150 * u, rest = { x, y: y + tilesH + gap, w, h: h - tilesH - gap };
          drawTiles(c, { x, y, w, h: tilesH }, P, u, 6);
          if (!has) return drawMakers(c, rest, P, u);
          const [a, mid, r] = cols(rest, [0.3, 0.4, 0.3]);
          drawMakers(c, a, P, u);
          if (mid.h < 560 * u) drawTime(c, mid, P, u); // short (large branding): the chart needs the height more
          else { const [tm, mm] = split(mid, 0.5); drawTime(c, tm, P, u); drawMind(c, mm, P, u); }
          drawRecent(c, r, P, u);
        } else if (h > w * 1.3) { // tall: everything, stacked
          const tilesH = 230 * u, rest = { x, y: y + tilesH + gap, w, h: h - tilesH - gap };
          drawTiles(c, { x, y, w, h: tilesH }, P, u, 3);
          if (!has) return drawMakers(c, rest, P, u);
          const [mk, r1] = split(rest, 0.3), [tm, r2] = split(r1, 0.36), [mm, rc] = split(r2, 0.46);
          drawMakers(c, mk, P, u); drawTime(c, tm, P, u); drawMind(c, mm, P, u); drawRecent(c, rc, P, u);
        } else { // square: numbers, makers | over time
          const tilesH = 260 * u, rest = { x, y: y + tilesH + gap, w, h: h - tilesH - gap };
          drawTiles(c, { x, y, w, h: tilesH }, P, u, 3);
          if (!has) return drawMakers(c, rest, P, u);
          const [mk, tm] = cols(rest, [0.46, 0.54]);
          drawMakers(c, mk, P, u); drawTime(c, tm, P, u);
        }
        return { shown: models.length, wanted: models.length };
      }

      // ── Fit: opts.fit = { width } draws at that width with text at its
      // design size (u = 1), and as tall as the content needs, so narrow
      // places (a dashboard column) get a re-flowed layout instead of a
      // shrunken one. The Home Assistant card uses it.
      const FIT_NARROW = 560, fitRow = w => (w < FIT_NARROW ? 128 : 112); // board rows
      const fitBoardCols = w => (opts.losers && w >= 1200 ? 2 : 1);
      function fitDeck(w, n) {
        const gap = 28, cols = Math.max(1, Math.min(n, Math.floor((w + gap) / (400 + gap))));
        const cw = Math.min((w - gap * (cols - 1)) / cols, 560);
        return { ch: cw / 0.7, rows: Math.ceil(n / cols) };
      }
      const ownNumbers = () => opts.mode === 'stats' || opts.mode === 'trends' || opts.mode === 'tiers'; // no Kept/Dropped strip on these
      function fitBody(w) { // the content's height at width w
        if (opts.mode === 'stats') return statsFit(w, null);
        if (opts.mode === 'trends') return trendsFit(w, null);
        if (opts.mode === 'card') return w >= 1100 ? 640 : Math.min(w, 560) / 0.7;
        if (opts.mode === 'tiers') { // Neo Skyline: room at the bottom, so the city sits under the rows, not behind the F row
          const d = tierRowsData(), n = d.rows.length;
          return n * TIER_FIT_ROW + (n - 1) * 12 + (d.loose ? 44 : 0) + (palette().neon ? Math.round(w * 0.22) : 0);
        }
        if (opts.mode === 'board') {
          const secs = [ranked(true).slice(0, opts.top)];
          if (opts.losers) secs.push(ranked(false).slice(0, opts.top));
          const cols = fitBoardCols(w), row = fitRow(cols === 2 ? (w - 36) / 2 : w);
          const sec = l => 64 + Math.max(1, l.length) * (row + 14) - 14;
          return cols === 2 ? Math.max(...secs.map(sec)) : secs.reduce((a, l) => a + sec(l), 0) + (secs.length - 1) * 26;
        }
        const g = fitDeck(w, picks().length);
        return g.rows * g.ch + (g.rows - 1) * 28;
      }
      // Stats, fitted: the numbers, then the panels two to a row (one when narrow),
      // each as tall as its rows. With `d` ({c, x, y, P}) it draws; it always returns the height.
      function statsFit(w, d) {
        const h = hist(), gap = 24, perRow = w >= 1000 ? 2 : 1;
        const tileCols = w >= 1400 ? 6 : w >= 760 ? 3 : 2, tileRows = Math.ceil((h ? 6 : 5) / tileCols);
        const tilesH = tileRows * 130 + (tileRows - 1) * 16, head = 104; // a panel's padding and title
        const rows = n => (n ? n * 76 - 10 : 90);
        const need = {
          makers: head + Math.min(makerRows().length, 8) * 78 - 12, time: 380,
          mind: head + rows(h && h.mind ? h.mind.length : 0), recent: head + rows(h && h.recent ? h.recent.length : 0),
        };
        const panels = h ? [['makers', drawMakers], ['time', drawTime], ['mind', drawMind], ['recent', drawRecent]] : [['makers', drawMakers]];
        if (d) drawTiles(d.c, { x: d.x, y: d.y, w, h: tilesH }, d.P, 1, tileCols);
        let y = tilesH + gap;
        for (let i = 0; i < panels.length; i += perRow) {
          const row = panels.slice(i, i + perRow), rh = Math.max(...row.map(([k]) => need[k]));
          const pw = (w - gap * (row.length - 1)) / row.length;
          if (d) row.forEach(([, draw], j) => draw(d.c, { x: d.x + j * (pw + gap), y: d.y + y, w: pw, h: rh }, d.P, 1));
          y += rh + gap;
        }
        return y - gap;
      }

      // Draw the whole image on `canvas` at full size.
      async function drawImage(canvas) {
        const img = await ready();
        let W, H, u;
        if (opts.fit) { // as tall as the content: header, the stats row, the content, branding
          u = 1; W = Math.max(480, Math.round(opts.fit.width));
          const head = headHeight(1) + (opts.stats && !ownNumbers() ? 94 : 0), p = padFor(W, 1);
          H = Math.ceil(head + fitBody(W - 2 * p) + p + brandHeight(1) + (opts.brand === 'large' ? 10 : 0));
        } else {
          [W, H] = SIZES[opts.size] || SIZES.phone;
          u = Math.min(W, H) / 1080;
        }
        canvas.width = W; canvas.height = H;
        const c = canvas.getContext('2d');
        const P = palette(), pad = padFor(W, u);
        drawBackground(c, W, H, P, u, img.city);
        let y = drawHeader(c, W, P, u, pad, img);
        if (opts.stats && !ownNumbers()) y = drawStats(c, pad, y, W - pad * 2, P, u); // Stats and Trends have their own numbers
        const box = { x: pad, y, w: W - pad * 2, h: H - y - pad - brandHeight(u), W, H };
        if (opts.brand === 'large') box.h -= 10 * u;
        const res = opts.mode === 'trends' ? (opts.fit ? (trendsFit(box.w, { c, x: box.x, y: box.y, P }), { shown: 1, wanted: 1 }) : drawTrendsView(c, box, P, u))
          : opts.mode === 'stats' && opts.fit ? (statsFit(box.w, { c, x: box.x, y: box.y, P }), { shown: models.length, wanted: models.length })
          : opts.mode === 'stats' ? drawStatsView(c, box, P, u) || { shown: models.length, wanted: models.length }
          : opts.mode === 'board' ? drawBoard(c, box, P, u)
          : opts.mode === 'tiers' ? drawTierList(c, box, P, u)
          : opts.mode === 'card' ? drawSingle(c, box, P, u)
          : drawDeck(c, box, P, u, picks());
        const mark = drawBrand(c, W, H, P, u, pad, img);
        return mark ? { ...res, mark } : res;
      }

      // ── Text ──
      function buildText(format) {
        const md = format === 'markdown', lines = [];
        const head = s => lines.push(md ? `## ${s}` : s);
        const row = (m, place) => {
          const meta = opts.meta ? metaOf(m).join(' · ') : '';
          const name = md ? `**${m.name}**` : m.name;
          const gm = (grading() || {}).grading, g = gradeFor(m);
          const grade = gm === 'tiers' ? (g.tier || '–') : gm === 'both' ? `${g.tier || '–'} · ${starText(Math.round(g.stars))}` : starText(m.rating);
          return `${place ? place + '. ' : md ? '- ' : '• '}${emojiOf(m)} ${name}${meta ? ' · ' + meta : ''} · ${grade}${m.approved != null ? ' · ' + scoreOf(m) : ''}`;
        };
        const note = m => { if (opts.notes && m.notes) lines.push(md ? `   > ${m.notes}` : `   “${m.notes}”`); };
        lines.push(md ? `# ${dated()}` : `${opts.mode === 'board' ? '🏆' : opts.mode === 'tiers' ? '🪜' : opts.mode === 'stats' ? '📊' : opts.mode === 'trends' ? '📈' : '🃏'} ${dated()}`, '');
        if (opts.mode === 'trends') {
          const ins = trendInsights(), bullet = md ? '- ' : '• ';
          lines.push(t('trends.window'), '');
          [[ins.rising, 'trends.rising', '▲'], [ins.falling, 'trends.falling', '▼']].forEach(([list, key, sym]) => {
            if (!list.length) return;
            head(`${sym} ${t(key)}`);
            list.forEach(it => lines.push(bullet + (md ? it.text.replace(it.name, `**${it.name}**`) : it.text)));
            lines.push('');
          });
          if (ins.quiet) lines.push(ins.quiet);
          while (lines[lines.length - 1] === '') lines.pop();
        } else if (opts.mode === 'stats') {
          const s = deckStats(), h = hist();
          const nums = [[models.length, 'stats.cards'], [s.kept, 'stats.kept'], [s.dropped, 'stats.dropped'], [s.left, 'stats.unseen']];
          if (h) nums.push([h.flips || 0, 'stats.flips']);
          lines.push(nums.map(([n, k]) => `${t(k)} ${n}`).join(' · '), '');
          head(t('stats.byMaker'));
          makerRows().slice(0, 8).forEach(r => lines.push(`${md ? '- ' : '• '}${r.mk ? r.mk.name : t('stats.other')}: ${t('stats.keptOf', { k: r.kept, n: r.n })}`));
          if (h && h.mind && h.mind.length) {
            lines.push(''); head(t('stats.mind'));
            h.mind.slice(0, 3).forEach((r, i) => lines.push(`${i + 1}. ${(byId(r.id) || r).name} · ${t('rec.flips', { n: r.flips })}`));
          }
        } else if (opts.mode === 'tiers') {
          const d = tierRowsData();
          d.rows.forEach(r => lines.push(`${md ? '**' : ''}${d.set === 'stars' ? r.r + '★' : r.r}${md ? '**' : ''} · ${r.list.map(m => m.name).join(', ') || '—'}`));
          if (d.loose) lines.push('', t(d.set === 'stars' ? 'share.tiersUnrated' : 'share.tiersLoose', { n: d.loose }));
        } else if (opts.mode === 'board') {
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
        if (opts.stats && !ownNumbers()) {
          const s = deckStats();
          lines.push('', `${t('sb.kept')} ${s.kept} · ${t('sb.dropped')} ${s.dropped} · ${t('sb.left')} ${s.left}`);
        }
        if (opts.brand !== 'off') lines.push('', md ? `${t('share.madeWith')}: [${REPO}](${REPO_URL})` : `${t('share.madeWith')}: ${REPO_URL}`);
        return lines.join('\n');
      }

      // The title with the day it's shared: "My LLM rankings · December 1, 2026"
      function dated() {
        return `${title()} · ${new Date().toLocaleDateString(env.lang(), { year: 'numeric', month: 'long', day: 'numeric' })}`;
      }

      // A post ends with a quiet credit and the tags; with branding off, just
      // the tags, without #ShuffLLM
      function postTail() {
        return opts.brand === 'off' ? [HASHTAGS] : [`${t('share.madeWith')} · ${SITE}`, `#ShuffLLM ${HASHTAGS}`];
      }

      // A short post for social sites: title, the top three, credit, tags.
      function postText(limit) {
        if (opts.mode === 'trends') { // the sentences, rising first
          const ins = trendInsights(), body = [...ins.rising.map(i => `▲ ${i.text}`), ...ins.falling.map(i => `▼ ${i.text}`)];
          const tail = postTail();
          for (let n = Math.min(4, body.length); n >= 0; n--) { const text = [dated(), '', ...body.slice(0, n), '', ...tail].join('\n'); if ([...text].length <= limit) return text; }
          return dated().slice(0, limit);
        }
        if (opts.mode === 'stats') { // the numbers and the most-kept maker
          const s = deckStats(), best = makerRows().filter(r => r.mk && r.kept).sort((a, b) => b.kept - a.kept)[0];
          const body = [`${t('stats.cards')} ${models.length} · ${t('stats.kept')} ${s.kept} · ${t('stats.dropped')} ${s.dropped}`];
          if (best) body.push(t('stats.top', { name: best.mk.name, k: best.kept, n: best.n }));
          const tail = postTail();
          for (let n = body.length; n >= 0; n--) { const text = [dated(), '', ...body.slice(0, n), '', ...tail].join('\n'); if ([...text].length <= limit) return text; }
          return dated().slice(0, limit);
        }
        if (opts.mode === 'tiers') { // the top rows, as many as fit
          const d = tierRowsData(), body = d.rows.filter(r => r.list.length).map(r => `${d.set === 'stars' ? r.r + '★' : r.r}: ${r.list.map(m => m.name).join(', ')}`);
          const tail = postTail();
          for (let n = body.length; n >= 0; n--) { const text = [dated(), '', ...body.slice(0, n), '', ...tail].join('\n'); if ([...text].length <= limit) return text; }
          return dated().slice(0, limit);
        }
        const list = opts.mode === 'board' ? ranked(true).slice(0, opts.top) : opts.mode === 'card' ? [cardModel()].filter(Boolean) : picks();
        const tail = postTail();
        for (let n = Math.min(3, list.length); n >= 0; n--) {
          const body = list.slice(0, n).map((m, i) => `${list.length > 1 ? i + 1 + '. ' : ''}${emojiOf(m)} ${m.name} ${'★'.repeat(m.rating || 0)}`.trim());
          const text = [dated(), '', ...body, '', ...tail].join('\n');
          if ([...text].length <= limit) return text;
        }
        return [dated(), '', ...tail].join('\n').slice(0, limit);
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
        trendInsights: o => { use(o); return trendInsights(); },
        emojiOf: m => emojiOf(m),
        scoreOf,
      };
    },
  };
  root.ShareDraw = api;
})(typeof window !== 'undefined' ? window : globalThis);

})(NS);
const STRINGS = {"en":{"badge.dropped":"✕ DROPPED","badge.kept":"✓ KEPT","badge.new":"⏳ NEW","brand.tagline":"Your local LLMs, rated and tidy.","card.frontier":"Frontier","card.local":"local","cat.chat":"Chat","cat.coder":"Coder","cat.creative":"Creative","cat.general":"General","cat.reasoning":"Reasoning","filter.unseen":"New","lb.emptyLosers":"Drop a model and it will show up here.","lb.emptyWinners":"Keep a model and it will show up here.","lb.filtered":"Filtered by your search.","lb.losers":"Losers","lb.note":"Score: 50 for a keep, plus 10 per star. Unreviewed models aren't ranked.","lb.noteBoth":"Score: 50 for a keep, plus 10 per star or the tier's points (S 50 … F 7), blended when a card has both. Unreviewed models aren't ranked.","lb.noteTiers":"Score: 50 for a keep, plus the tier's points (S 50 … F 7). Unreviewed models aren't ranked.","lb.row":"Place {place}: {name}, {stars}, {score} points. Open details","lb.top":"top {n}","lb.winners":"Winners","rec.ev.added":"Added","rec.ev.cleared":"Back to new","rec.ev.deleted":"Deleted","rec.ev.dropped":"Dropped","rec.ev.imported":"Added by Import","rec.ev.kept":"Kept","rec.ev.ratedFirst":"Rated {to}","rec.ev.tieredFirst":"Graded {to}","rec.ev.untiered":"Tier cleared","rec.flips":"Changes of mind: {n}","sb.dropped":"Dropped","sb.kept":"Kept","sb.left":"New","share.madeWith":"Made with ShuffLLM","share.pts":"pts","share.rankLine":"{status} · #{place} of {n} · {score} points","share.tiersLoose":"+{n} not in a tier yet","share.tiersUnrated":"+{n} not rated yet","share.titleBoard":"My LLM Rankings","share.titleCard":"My Pick","share.titleDeck":"My LLM Deck","share.titleStats":"My LLM Stats","share.titleTiers":"My LLM Tier List","share.titleTrends":"My LLM Trends","stats.added":"Added","stats.byMaker":"By Maker","stats.cards":"Cards","stats.dropped":"Dropped","stats.flips":"Changes of mind","stats.kept":"Kept","stats.keptOf":"{k} of {n} kept","stats.makers":"Makers","stats.mind":"Flip-Flops","stats.mindNone":"You haven't changed your mind on a card yet. Keep one you dropped, or drop one you kept, and it shows up here.","stats.other":"Other","stats.recent":"Recent Activity","stats.recentNone":"Nothing yet.","stats.time":"Over Time","stats.top":"Most kept: {name}, {k} of {n}","stats.unseen":"New","trends.falling":"Falling","trends.none":"Trends show up once your deck has some history.","trends.quiet":"Nothing has moved since {date}.","trends.rising":"Rising","trends.s.backKept":"{name} made your board at #{to} when you kept it on {date}.","trends.s.backRated":"{name} made your board at #{to} after you re-rated it {a} → {b} on {date}.","trends.s.downPassed":"{name} slipped from #{from} to #{to} as newer favourites moved ahead.","trends.s.downRated":"{name} fell from #{from} to #{to} after you re-rated it {a} → {b} on {date}.","trends.s.dropped":"You dropped {name} on {date}.","trends.s.droppedFrom":"You dropped {name} on {date}. It was #{from}.","trends.s.held":"{name} held #1 for all 30 days.","trends.s.maker":"{name} is your maker of the month, with {n} kept.","trends.s.mind":"You changed your mind on {name} {n} times.","trends.s.new":"{name} is new this month and went straight in at #{to}.","trends.s.upKept":"{name} climbed from #{from} to #{to} after you kept it on {date}.","trends.s.upPassed":"{name} climbed from #{from} to #{to} as the cards above it fell away.","trends.s.upRated":"{name} climbed from #{from} to #{to} after you re-rated it {a} → {b} on {date}.","trends.window":"Last 30 Days","view.board":"Ranks","view.deck":"Deck","view.stats":"Stats","view.tiers":"Tiers","view.trends":"Trends","ha.opt.board":"Ranks board","ha.opt.tiers":"Tier list","ha.opt.deck":"A deck you pick","ha.opt.card":"One card","ha.opt.stats":"Stats","ha.opt.trends":"Trends (last 30 days)","ha.size.auto":"Fit to the card (readable text)","ha.size.square":"Square","ha.size.desktop":"Wide (16:9)","ha.size.phone":"Tall (9:16)","ha.theme.auto":"Follow Home Assistant (like a built-in card)","ha.theme.clear":"Clear (dashboard colours, ShuffLLM header)","ha.theme.dark":"Dark","ha.theme.light":"Light","ha.label.entity":"Top model sensor","ha.label.mode":"Show","ha.label.size":"Shape","ha.label.theme":"Theme","ha.label.branding":"Branding: a small mark","ha.label.title":"Title (empty for the default)","ha.label.subtitle":"Subtitle (empty for the default)","ha.label.headings":"Your own headings (empty keeps the default)","ha.label.top":"Places on the board","ha.label.insights":"Trends: insights per side (3 or 5)","ha.label.losers":"Also the bottom (dropped)","ha.label.stats":"Kept / dropped / new","ha.label.meta":"Maker, server, quant, size","ha.label.notes":"Your notes","ha.label.open_app":"Tap opens the app","ha.label.tabs":"Tabs: Stats and Trends","ha.label.picks":"Deck: model names (up to 12)","ha.label.card":"One card: model name","ha.help.subtitle":"Default: the month and year. Your own words replace it ({date} in them is the month and year), or - for no subtitle.","ha.help.picks":"Empty: your top 6 kept models.","ha.help.card":"Empty: your top model.","ha.help.tabs":"Tabs above the image: this view, Stats and Trends (Ranks first if Show is Stats or Trends).","ha.msg.down":"Can’t reach ShuffLLM right now. Your rankings show here as soon as it’s back.","ha.msg.noBoard":"This entity has no scoreboard. Choose the integration’s “Top model” sensor.","ha.msg.add":"Add the ShuffLLM integration, then choose its “Top model” sensor.","ha.msg.notFound":"Entity not found: {entity}","ha.msg.offline":"Offline · showing the last update","ha.msg.choose":"Choose the ShuffLLM “Top model” sensor as the entity.","ha.desc":"Your model rankings and stats: the Ranks board, a deck, one card or Stats, as in the app’s Share dialog."},"es":{"badge.dropped":"✕ DESCARTADO","badge.kept":"✓ CONSERVADO","badge.new":"⏳ NUEVO","brand.tagline":"Tus LLM locales, valorados y en orden.","card.frontier":"Frontier","card.local":"local","cat.chat":"Chat","cat.coder":"Código","cat.creative":"Creativo","cat.general":"General","cat.reasoning":"Razonamiento","filter.unseen":"Nuevos","lb.emptyLosers":"Descarta un modelo y aparecerá aquí.","lb.emptyWinners":"Conserva un modelo y aparecerá aquí.","lb.filtered":"Filtrado por tu búsqueda.","lb.losers":"Perdedores","lb.note":"Puntuación: 50 por conservar, más 10 por estrella. Los modelos sin revisar no se clasifican.","lb.noteBoth":"Puntuación: 50 por conservar, más 10 por estrella o los puntos del nivel (S 50 … F 7), combinados si una carta tiene ambos. Los modelos sin revisar no se clasifican.","lb.noteTiers":"Puntuación: 50 por conservar, más los puntos del nivel (S 50 … F 7). Los modelos sin revisar no se clasifican.","lb.row":"Puesto {place}: {name}, {stars}, {score} puntos. Abrir detalles","lb.top":"top {n}","lb.winners":"Ganadores","rec.ev.added":"Añadida","rec.ev.cleared":"De vuelta a nuevo","rec.ev.deleted":"Eliminada","rec.ev.dropped":"Descartada","rec.ev.imported":"Añadida al importar","rec.ev.kept":"Conservada","rec.ev.ratedFirst":"Valorada {to}","rec.ev.tieredFirst":"Nivel {to}","rec.ev.untiered":"Nivel quitado","rec.flips":"Cambios de opinión: {n}","sb.dropped":"Descartados","sb.kept":"Conservados","sb.left":"Nuevos","share.madeWith":"Hecho con ShuffLLM","share.pts":"pts","share.rankLine":"{status} · n.º {place} de {n} · {score} puntos","share.tiersLoose":"+{n} sin nivel todavía","share.tiersUnrated":"+{n} sin valorar todavía","share.titleBoard":"Mi clasificación de LLM","share.titleCard":"Mi elección","share.titleDeck":"Mi baraja de LLM","share.titleStats":"Mis estadísticas de LLM","share.titleTiers":"Mis niveles de LLM","share.titleTrends":"Mis tendencias de LLM","stats.added":"Añadidas","stats.byMaker":"Por creador","stats.cards":"Cartas","stats.dropped":"Descartadas","stats.flips":"Cambios de opinión","stats.kept":"Conservadas","stats.keptOf":"{k} de {n} conservadas","stats.makers":"Creadores","stats.mind":"Idas y venidas","stats.mindNone":"Aún no has cambiado de opinión con ninguna carta. Conserva una que descartaste, o descarta una que conservaste, y aparecerá aquí.","stats.other":"Otros","stats.recent":"Actividad reciente","stats.recentNone":"Nada todavía.","stats.time":"A lo largo del tiempo","stats.top":"Más conservado: {name}, {k} de {n}","stats.unseen":"Nuevas","trends.falling":"Bajando","trends.none":"Las tendencias aparecen cuando tu mazo tiene algo de historial.","trends.quiet":"Nada ha cambiado desde el {date}.","trends.rising":"Subiendo","trends.s.backKept":"{name} entró en tu clasificación en el #{to} al conservarlo el {date}.","trends.s.backRated":"{name} entró en tu clasificación en el #{to} tras revalorarlo {a} → {b} el {date}.","trends.s.downPassed":"{name} bajó del #{from} al #{to} porque favoritos más nuevos lo adelantaron.","trends.s.downRated":"{name} cayó del #{from} al #{to} tras revalorarlo {a} → {b} el {date}.","trends.s.dropped":"Descartaste {name} el {date}.","trends.s.droppedFrom":"Descartaste {name} el {date}. Era el #{from}.","trends.s.held":"{name} fue tu n.º 1 los 30 días.","trends.s.maker":"{name} es tu fabricante del mes, con {n} conservados.","trends.s.mind":"Cambiaste de opinión sobre {name} {n} veces.","trends.s.new":"{name} es nuevo este mes y entró directo en el #{to}.","trends.s.upKept":"{name} subió del #{from} al #{to} tras conservarlo el {date}.","trends.s.upPassed":"{name} subió del #{from} al #{to} porque las cartas de arriba cayeron.","trends.s.upRated":"{name} subió del #{from} al #{to} tras revalorarlo {a} → {b} el {date}.","trends.window":"Últimos 30 días","view.board":"Clasificación","view.deck":"Baraja","view.stats":"Estadísticas","view.tiers":"Niveles","view.trends":"Tendencias","ha.opt.board":"Clasificación","ha.opt.tiers":"Lista de niveles","ha.opt.deck":"Una baraja a tu elección","ha.opt.card":"Una carta","ha.opt.stats":"Estadísticas","ha.opt.trends":"Tendencias (últimos 30 días)","ha.size.auto":"Ajustar a la tarjeta (texto legible)","ha.size.square":"Cuadrado","ha.size.desktop":"Ancho (16:9)","ha.size.phone":"Alto (9:16)","ha.theme.auto":"Seguir a Home Assistant (como una tarjeta integrada)","ha.theme.clear":"Transparente (colores del panel, cabecera de ShuffLLM)","ha.theme.dark":"Oscuro","ha.theme.light":"Claro","ha.label.entity":"Sensor «Mejor modelo»","ha.label.mode":"Mostrar","ha.label.size":"Forma","ha.label.theme":"Tema","ha.label.branding":"Marca: un sello pequeño","ha.label.title":"Título (vacío para el predeterminado)","ha.label.subtitle":"Subtítulo (vacío para el predeterminado)","ha.label.headings":"Tus propios encabezados (vacío mantiene el predeterminado)","ha.label.top":"Puestos en la clasificación","ha.label.insights":"Tendencias: ideas por lado (3 o 5)","ha.label.losers":"También los últimos (descartados)","ha.label.stats":"Conservados / descartados / nuevos","ha.label.meta":"Creador, servidor, cuantización, tamaño","ha.label.notes":"Tus notas","ha.label.open_app":"Al tocar se abre la app","ha.label.tabs":"Pestañas: Estadísticas y Tendencias","ha.label.picks":"Baraja: nombres de modelos (hasta 12)","ha.label.card":"Una carta: nombre del modelo","ha.help.subtitle":"Predeterminado: el mes y el año. Tu propio texto lo sustituye ({date} en él es el mes y el año), o - para no poner subtítulo.","ha.help.picks":"Vacío: tus 6 mejores modelos conservados.","ha.help.card":"Vacío: tu mejor modelo.","ha.help.tabs":"Pestañas sobre la imagen: esta vista, Estadísticas y Tendencias (primero la Clasificación si se muestran Estadísticas o Tendencias).","ha.msg.down":"Ahora mismo no se puede conectar con ShuffLLM. Tu clasificación aparecerá aquí en cuanto vuelva.","ha.msg.noBoard":"Esta entidad no tiene clasificación. Elige el sensor «Mejor modelo» de la integración.","ha.msg.add":"Añade la integración de ShuffLLM y elige su sensor «Mejor modelo».","ha.msg.notFound":"No se encontró la entidad: {entity}","ha.msg.offline":"Sin conexión · última actualización","ha.msg.choose":"Elige como entidad el sensor «Mejor modelo» de ShuffLLM.","ha.desc":"La clasificación y las estadísticas de tus modelos: la clasificación, una baraja, una carta o las estadísticas, como en el diálogo Compartir de la app."},"fr":{"badge.dropped":"✕ ÉCARTÉ","badge.kept":"✓ GARDÉ","badge.new":"⏳ NOUVEAU","brand.tagline":"Vos LLM locaux, notés et bien rangés.","card.frontier":"Frontier","card.local":"local","cat.chat":"Discussion","cat.coder":"Code","cat.creative":"Créatif","cat.general":"Général","cat.reasoning":"Raisonnement","filter.unseen":"Nouveaux","lb.emptyLosers":"Écartez un modèle et il apparaîtra ici.","lb.emptyWinners":"Gardez un modèle et il apparaîtra ici.","lb.filtered":"Filtré par votre recherche.","lb.losers":"Perdants","lb.note":"Score : 50 pour un modèle gardé, plus 10 par étoile. Les modèles non examinés ne sont pas classés.","lb.noteBoth":"Score : 50 pour un modèle gardé, plus 10 par étoile ou les points du niveau (S 50 … F 7), mélangés quand une carte a les deux. Les modèles non examinés ne sont pas classés.","lb.noteTiers":"Score : 50 pour un modèle gardé, plus les points du niveau (S 50 … F 7). Les modèles non examinés ne sont pas classés.","lb.row":"Place {place} : {name}, {stars}, {score} points. Ouvrir les détails","lb.top":"top {n}","lb.winners":"Gagnants","rec.ev.added":"Ajoutée","rec.ev.cleared":"Redevenue nouvelle","rec.ev.deleted":"Supprimée","rec.ev.dropped":"Écartée","rec.ev.imported":"Ajoutée par l'import","rec.ev.kept":"Gardée","rec.ev.ratedFirst":"Notée {to}","rec.ev.tieredFirst":"Classée {to}","rec.ev.untiered":"Niveau retiré","rec.flips":"Changements d'avis : {n}","sb.dropped":"Écartés","sb.kept":"Gardés","sb.left":"Nouveaux","share.madeWith":"Créé avec ShuffLLM","share.pts":"pts","share.rankLine":"{status} · n° {place} sur {n} · {score} points","share.tiersLoose":"+{n} pas encore dans un niveau","share.tiersUnrated":"+{n} pas encore notés","share.titleBoard":"Mon classement de LLM","share.titleCard":"Mon choix","share.titleDeck":"Mon deck de LLM","share.titleStats":"Mes statistiques de LLM","share.titleTiers":"Mes niveaux de LLM","share.titleTrends":"Mes tendances LLM","stats.added":"Ajoutées","stats.byMaker":"Par créateur","stats.cards":"Cartes","stats.dropped":"Écartées","stats.flips":"Changements d'avis","stats.kept":"Gardées","stats.keptOf":"{k} sur {n} gardées","stats.makers":"Créateurs","stats.mind":"Volte-face","stats.mindNone":"Tu n'as encore changé d'avis sur aucune carte. Garde une carte écartée, ou écarte une carte gardée, et elle apparaîtra ici.","stats.other":"Autres","stats.recent":"Activité récente","stats.recentNone":"Rien pour l'instant.","stats.time":"Au fil du temps","stats.top":"Le plus gardé : {name}, {k} sur {n}","stats.unseen":"Nouvelles","trends.falling":"En baisse","trends.none":"Les tendances apparaissent quand votre deck a un peu d'historique.","trends.quiet":"Rien n'a bougé depuis le {date}.","trends.rising":"En hausse","trends.s.backKept":"{name} entre au classement n° {to}, gardé le {date}.","trends.s.backRated":"{name} entre au classement n° {to} après votre réévaluation {a} → {b} le {date}.","trends.s.downPassed":"{name} glisse du n° {from} au n° {to}, dépassé par de nouveaux favoris.","trends.s.downRated":"{name} recule du n° {from} au n° {to} après votre réévaluation {a} → {b} le {date}.","trends.s.dropped":"Vous avez écarté {name} le {date}.","trends.s.droppedFrom":"Vous avez écarté {name} le {date}. Il était n° {from}.","trends.s.held":"{name} est resté n° 1 pendant les 30 jours.","trends.s.maker":"{name} est votre fabricant du mois, avec {n} gardés.","trends.s.mind":"Vous avez changé d'avis sur {name} {n} fois.","trends.s.new":"{name} est nouveau ce mois-ci et entre directement n° {to}.","trends.s.upKept":"{name} passe du n° {from} au n° {to} après l'avoir gardé le {date}.","trends.s.upPassed":"{name} passe du n° {from} au n° {to} car les cartes au-dessus ont reculé.","trends.s.upRated":"{name} passe du n° {from} au n° {to} après votre réévaluation {a} → {b} le {date}.","trends.window":"30 derniers jours","view.board":"Classement","view.deck":"Paquet","view.stats":"Statistiques","view.tiers":"Niveaux","view.trends":"Tendances","ha.opt.board":"Classement","ha.opt.tiers":"Classement par niveaux","ha.opt.deck":"Un paquet au choix","ha.opt.card":"Une carte","ha.opt.stats":"Statistiques","ha.opt.trends":"Tendances (30 derniers jours)","ha.size.auto":"Adapter à la carte (texte lisible)","ha.size.square":"Carré","ha.size.desktop":"Large (16:9)","ha.size.phone":"Haut (9:16)","ha.theme.auto":"Suivre Home Assistant (comme une carte intégrée)","ha.theme.clear":"Transparent (couleurs du tableau de bord, en-tête ShuffLLM)","ha.theme.dark":"Sombre","ha.theme.light":"Clair","ha.label.entity":"Capteur « Meilleur modèle »","ha.label.mode":"Afficher","ha.label.size":"Format","ha.label.theme":"Thème","ha.label.branding":"Marque : un petit logo","ha.label.title":"Titre (vide pour celui par défaut)","ha.label.subtitle":"Sous-titre (vide pour celui par défaut)","ha.label.headings":"Vos propres titres (vide garde celui par défaut)","ha.label.top":"Places au classement","ha.label.insights":"Tendances : points par côté (3 ou 5)","ha.label.losers":"Aussi les derniers (écartés)","ha.label.stats":"Gardés / écartés / nouveaux","ha.label.meta":"Créateur, serveur, quantification, taille","ha.label.notes":"Vos notes","ha.label.open_app":"Toucher ouvre l'app","ha.label.tabs":"Onglets : Statistiques et Tendances","ha.label.picks":"Paquet : noms des modèles (12 au plus)","ha.label.card":"Une carte : nom du modèle","ha.help.subtitle":"Par défaut : le mois et l'année. Votre propre texte les remplace ({date} y désigne le mois et l'année), ou - pour aucun sous-titre.","ha.help.picks":"Vide : vos 6 meilleurs modèles gardés.","ha.help.card":"Vide : votre meilleur modèle.","ha.help.tabs":"Onglets au-dessus de l'image : cette vue, Statistiques et Tendances (le Classement d'abord si l'affichage est Statistiques ou Tendances).","ha.msg.down":"ShuffLLM est injoignable pour le moment. Votre classement s'affichera ici dès son retour.","ha.msg.noBoard":"Cette entité n'a pas de classement. Choisissez le capteur « Meilleur modèle » de l'intégration.","ha.msg.add":"Ajoutez l'intégration ShuffLLM, puis choisissez son capteur « Meilleur modèle ».","ha.msg.notFound":"Entité introuvable : {entity}","ha.msg.offline":"Hors ligne · dernière mise à jour","ha.msg.choose":"Choisissez le capteur ShuffLLM « Meilleur modèle » comme entité.","ha.desc":"Le classement et les statistiques de vos modèles : le classement, un paquet, une carte ou les statistiques, comme dans la fenêtre Partager de l'app."},"de":{"badge.dropped":"✕ AUSSORTIERT","badge.kept":"✓ BEHALTEN","badge.new":"⏳ NEU","brand.tagline":"Deine lokalen LLMs – bewertet und aufgeräumt.","card.frontier":"Frontier","card.local":"lokal","cat.chat":"Chat","cat.coder":"Code","cat.creative":"Kreativ","cat.general":"Allgemein","cat.reasoning":"Logik","filter.unseen":"Neu","lb.emptyLosers":"Sortiere ein Modell aus, dann erscheint es hier.","lb.emptyWinners":"Behalte ein Modell, dann erscheint es hier.","lb.filtered":"Nach deiner Suche gefiltert.","lb.losers":"Verlierer","lb.note":"Punkte: 50 fürs Behalten, plus 10 pro Stern. Nicht bewertete Modelle erscheinen nicht.","lb.noteBoth":"Punkte: 50 fürs Behalten, plus 10 pro Stern oder die Punkte des Tiers (S 50 … F 7), gemischt, wenn eine Karte beides hat. Nicht bewertete Modelle erscheinen nicht.","lb.noteTiers":"Punkte: 50 fürs Behalten, plus die Punkte des Tiers (S 50 … F 7). Nicht bewertete Modelle erscheinen nicht.","lb.row":"Platz {place}: {name}, {stars}, {score} Punkte. Details öffnen","lb.top":"Top {n}","lb.winners":"Gewinner","rec.ev.added":"Hinzugefügt","rec.ev.cleared":"Wieder neu","rec.ev.deleted":"Gelöscht","rec.ev.dropped":"Aussortiert","rec.ev.imported":"Per Import hinzugefügt","rec.ev.kept":"Behalten","rec.ev.ratedFirst":"Bewertet {to}","rec.ev.tieredFirst":"Eingestuft {to}","rec.ev.untiered":"Tier entfernt","rec.flips":"Meinungswechsel: {n}","sb.dropped":"Aussortiert","sb.kept":"Behalten","sb.left":"Neu","share.madeWith":"Erstellt mit ShuffLLM","share.pts":"Pkt.","share.rankLine":"{status} · Platz {place} von {n} · {score} Punkte","share.tiersLoose":"+{n} noch in keinem Tier","share.tiersUnrated":"+{n} noch nicht bewertet","share.titleBoard":"Meine LLM-Bestenliste","share.titleCard":"Meine Wahl","share.titleDeck":"Mein LLM-Deck","share.titleStats":"Meine LLM-Statistik","share.titleTiers":"Meine LLM-Tier-Liste","share.titleTrends":"Meine LLM-Trends","stats.added":"Hinzugefügt","stats.byMaker":"Nach Hersteller","stats.cards":"Karten","stats.dropped":"Aussortiert","stats.flips":"Meinungswechsel","stats.kept":"Behalten","stats.keptOf":"{k} von {n} behalten","stats.makers":"Hersteller","stats.mind":"Hin und Her","stats.mindNone":"Du hast dich bei noch keiner Karte umentschieden. Behalte eine aussortierte oder sortiere eine behaltene aus, dann erscheint sie hier.","stats.other":"Andere","stats.recent":"Letzte Aktivität","stats.recentNone":"Noch nichts.","stats.time":"Im Lauf der Zeit","stats.top":"Am meisten behalten: {name}, {k} von {n}","stats.unseen":"Neu","trends.falling":"Im Abwind","trends.none":"Trends erscheinen, sobald dein Deck etwas Verlauf hat.","trends.quiet":"Seit dem {date} hat sich nichts bewegt.","trends.rising":"Im Aufwind","trends.s.backKept":"{name} ist jetzt auf #{to}, behalten am {date}.","trends.s.backRated":"{name} ist jetzt auf #{to}, nachdem du es am {date} neu bewertet hast ({a} → {b}).","trends.s.downPassed":"{name} rutschte von #{from} auf #{to}, weil neuere Favoriten vorbeizogen.","trends.s.downRated":"{name} fiel von #{from} auf #{to}, nachdem du es am {date} neu bewertet hast ({a} → {b}).","trends.s.dropped":"Du hast {name} am {date} aussortiert.","trends.s.droppedFrom":"Du hast {name} am {date} aussortiert. Es war #{from}.","trends.s.held":"{name} war alle 30 Tage deine Nr. 1.","trends.s.maker":"{name} ist dein Hersteller des Monats, mit {n} behaltenen Modellen.","trends.s.mind":"Du hast dich bei {name} {n}-mal umentschieden.","trends.s.new":"{name} ist diesen Monat neu und stieg direkt auf #{to} ein.","trends.s.upKept":"{name} stieg von #{from} auf #{to}, nachdem du es am {date} behalten hast.","trends.s.upPassed":"{name} stieg von #{from} auf #{to}, weil Karten darüber zurückfielen.","trends.s.upRated":"{name} stieg von #{from} auf #{to}, nachdem du es am {date} neu bewertet hast ({a} → {b}).","trends.window":"Letzte 30 Tage","view.board":"Bestenliste","view.deck":"Stapel","view.stats":"Statistik","view.tiers":"Tiers","view.trends":"Trends","ha.opt.board":"Bestenliste","ha.opt.tiers":"Tier-Liste","ha.opt.deck":"Ein Stapel nach Wahl","ha.opt.card":"Eine Karte","ha.opt.stats":"Statistik","ha.opt.trends":"Trends (letzte 30 Tage)","ha.size.auto":"An die Karte anpassen (lesbarer Text)","ha.size.square":"Quadrat","ha.size.desktop":"Breit (16:9)","ha.size.phone":"Hoch (9:16)","ha.theme.auto":"Wie Home Assistant (wie eine eingebaute Karte)","ha.theme.clear":"Transparent (Dashboard-Farben, ShuffLLM-Kopfzeile)","ha.theme.dark":"Dunkel","ha.theme.light":"Hell","ha.label.entity":"Sensor „Top-Modell“","ha.label.mode":"Anzeigen","ha.label.size":"Format","ha.label.theme":"Design","ha.label.branding":"Branding: ein kleines Zeichen","ha.label.title":"Titel (leer für den Standard)","ha.label.subtitle":"Untertitel (leer für den Standard)","ha.label.headings":"Eigene Überschriften (leer behält den Standard)","ha.label.top":"Plätze in der Bestenliste","ha.label.insights":"Trends: Einträge pro Seite (3 oder 5)","ha.label.losers":"Auch die Schlusslichter (aussortiert)","ha.label.stats":"Behalten / Aussortiert / Neu","ha.label.meta":"Hersteller, Server, Quantisierung, Größe","ha.label.notes":"Deine Notizen","ha.label.open_app":"Antippen öffnet die App","ha.label.tabs":"Tabs: Statistik und Trends","ha.label.picks":"Stapel: Modellnamen (bis zu 12)","ha.label.card":"Eine Karte: Modellname","ha.help.subtitle":"Standard: Monat und Jahr. Eigener Text ersetzt sie ({date} darin steht für Monat und Jahr), - für keinen Untertitel.","ha.help.picks":"Leer: deine 6 besten behaltenen Modelle.","ha.help.card":"Leer: dein bestes Modell.","ha.help.tabs":"Tabs über dem Bild: diese Ansicht, Statistik und Trends (zuerst die Bestenliste, wenn Statistik oder Trends angezeigt werden).","ha.msg.down":"ShuffLLM ist gerade nicht erreichbar. Deine Bestenliste erscheint hier, sobald es wieder da ist.","ha.msg.noBoard":"Diese Entität hat keine Bestenliste. Wähle den Sensor „Top-Modell“ der Integration.","ha.msg.add":"Füge die ShuffLLM-Integration hinzu und wähle dann ihren Sensor „Top-Modell“.","ha.msg.notFound":"Entität nicht gefunden: {entity}","ha.msg.offline":"Offline · letzter Stand","ha.msg.choose":"Wähle den ShuffLLM-Sensor „Top-Modell“ als Entität.","ha.desc":"Deine Modell-Bestenliste und Statistik: die Bestenliste, ein Stapel, eine Karte oder die Statistik, wie im Teilen-Dialog der App."},"pt-BR":{"badge.dropped":"✕ DESCARTADO","badge.kept":"✓ MANTIDO","badge.new":"⏳ NOVO","brand.tagline":"Seus LLMs locais, avaliados e organizados.","card.frontier":"Frontier","card.local":"local","cat.chat":"Chat","cat.coder":"Código","cat.creative":"Criativo","cat.general":"Geral","cat.reasoning":"Raciocínio","filter.unseen":"Novos","lb.emptyLosers":"Descarte um modelo e ele aparecerá aqui.","lb.emptyWinners":"Mantenha um modelo e ele aparecerá aqui.","lb.filtered":"Filtrado pela sua busca.","lb.losers":"Perdedores","lb.note":"Pontuação: 50 por manter, mais 10 por estrela. Modelos não revisados não entram no ranking.","lb.noteBoth":"Pontuação: 50 por manter, mais 10 por estrela ou os pontos do tier (S 50 … F 7), combinados quando um card tem os dois. Modelos não revisados não entram no ranking.","lb.noteTiers":"Pontuação: 50 por manter, mais os pontos do tier (S 50 … F 7). Modelos não revisados não entram no ranking.","lb.row":"Posição {place}: {name}, {stars}, {score} pontos. Abrir detalhes","lb.top":"top {n}","lb.winners":"Vencedores","rec.ev.added":"Adicionada","rec.ev.cleared":"De volta a nova","rec.ev.deleted":"Excluída","rec.ev.dropped":"Descartada","rec.ev.imported":"Adicionada pelo Importar","rec.ev.kept":"Mantida","rec.ev.ratedFirst":"Avaliada {to}","rec.ev.tieredFirst":"Tier {to}","rec.ev.untiered":"Tier removido","rec.flips":"Mudanças de ideia: {n}","sb.dropped":"Descartados","sb.kept":"Mantidos","sb.left":"Novos","share.madeWith":"Feito com ShuffLLM","share.pts":"pts","share.rankLine":"{status} · nº {place} de {n} · {score} pontos","share.tiersLoose":"+{n} ainda sem tier","share.tiersUnrated":"+{n} ainda sem avaliação","share.titleBoard":"Meu ranking de LLMs","share.titleCard":"Minha escolha","share.titleDeck":"Meu baralho de LLMs","share.titleStats":"Minhas estatísticas de LLMs","share.titleTiers":"Minha tier list de LLMs","share.titleTrends":"Minhas tendências de LLMs","stats.added":"Adicionadas","stats.byMaker":"Por criador","stats.cards":"Cartas","stats.dropped":"Descartadas","stats.flips":"Mudanças de ideia","stats.kept":"Mantidas","stats.keptOf":"{k} de {n} mantidas","stats.makers":"Criadores","stats.mind":"Vaivém","stats.mindNone":"Você ainda não mudou de ideia sobre nenhuma carta. Mantenha uma que descartou, ou descarte uma que manteve, e ela aparece aqui.","stats.other":"Outros","stats.recent":"Atividade recente","stats.recentNone":"Nada ainda.","stats.time":"Ao longo do tempo","stats.top":"Mais mantido: {name}, {k} de {n}","stats.unseen":"Novas","trends.falling":"Em baixa","trends.none":"As tendências aparecem quando seu deck tiver algum histórico.","trends.quiet":"Nada mudou desde {date}.","trends.rising":"Em alta","trends.s.backKept":"{name} entrou na sua classificação no #{to} ao ser mantido em {date}.","trends.s.backRated":"{name} entrou na sua classificação no #{to} depois que você o reavaliou {a} → {b} em {date}.","trends.s.downPassed":"{name} escorregou do #{from} para o #{to} porque favoritos mais novos passaram à frente.","trends.s.downRated":"{name} caiu do #{from} para o #{to} depois que você o reavaliou {a} → {b} em {date}.","trends.s.dropped":"Você descartou {name} em {date}.","trends.s.droppedFrom":"Você descartou {name} em {date}. Era o #{from}.","trends.s.held":"{name} foi seu nº 1 durante os 30 dias.","trends.s.maker":"{name} é o fabricante do mês, com {n} mantidos.","trends.s.mind":"Você mudou de ideia sobre {name} {n} vezes.","trends.s.new":"{name} é novo neste mês e entrou direto no #{to}.","trends.s.upKept":"{name} subiu do #{from} para o #{to} depois que você o manteve em {date}.","trends.s.upPassed":"{name} subiu do #{from} para o #{to} porque os cartões acima caíram.","trends.s.upRated":"{name} subiu do #{from} para o #{to} depois que você o reavaliou {a} → {b} em {date}.","trends.window":"Últimos 30 dias","view.board":"Ranking","view.deck":"Baralho","view.stats":"Estatísticas","view.tiers":"Tiers","view.trends":"Tendências","ha.opt.board":"Ranking","ha.opt.tiers":"Lista de tiers","ha.opt.deck":"Um baralho à sua escolha","ha.opt.card":"Uma carta","ha.opt.stats":"Estatísticas","ha.opt.trends":"Tendências (últimos 30 dias)","ha.size.auto":"Ajustar ao cartão (texto legível)","ha.size.square":"Quadrado","ha.size.desktop":"Largo (16:9)","ha.size.phone":"Alto (9:16)","ha.theme.auto":"Seguir o Home Assistant (como um cartão nativo)","ha.theme.clear":"Transparente (cores do painel, cabeçalho do ShuffLLM)","ha.theme.dark":"Escuro","ha.theme.light":"Claro","ha.label.entity":"Sensor \"Melhor modelo\"","ha.label.mode":"Mostrar","ha.label.size":"Formato","ha.label.theme":"Tema","ha.label.branding":"Marca: um selo pequeno","ha.label.title":"Título (vazio para o padrão)","ha.label.subtitle":"Subtítulo (vazio para o padrão)","ha.label.headings":"Seus próprios títulos (vazio mantém o padrão)","ha.label.top":"Posições no ranking","ha.label.insights":"Tendências: destaques por lado (3 ou 5)","ha.label.losers":"Também os últimos (descartados)","ha.label.stats":"Mantidos / descartados / novos","ha.label.meta":"Criador, servidor, quantização, tamanho","ha.label.notes":"Suas notas","ha.label.open_app":"Tocar abre o app","ha.label.tabs":"Abas: Estatísticas e Tendências","ha.label.picks":"Baralho: nomes dos modelos (até 12)","ha.label.card":"Uma carta: nome do modelo","ha.help.subtitle":"Padrão: o mês e o ano. Seu próprio texto substitui ({date} nele é o mês e o ano), ou - para nenhum subtítulo.","ha.help.picks":"Vazio: seus 6 melhores modelos mantidos.","ha.help.card":"Vazio: seu melhor modelo.","ha.help.tabs":"Abas acima da imagem: esta visão, Estatísticas e Tendências (o Ranking primeiro se Mostrar for Estatísticas ou Tendências).","ha.msg.down":"Não foi possível acessar o ShuffLLM agora. Seu ranking aparece aqui assim que ele voltar.","ha.msg.noBoard":"Esta entidade não tem ranking. Escolha o sensor \"Melhor modelo\" da integração.","ha.msg.add":"Adicione a integração do ShuffLLM e escolha o sensor \"Melhor modelo\" dela.","ha.msg.notFound":"Entidade não encontrada: {entity}","ha.msg.offline":"Offline · mostrando a última atualização","ha.msg.choose":"Escolha o sensor \"Melhor modelo\" do ShuffLLM como entidade.","ha.desc":"O ranking e as estatísticas dos seus modelos: o ranking, um baralho, uma carta ou as estatísticas, como na janela Compartilhar do app."},"ja":{"badge.dropped":"✕ ドロップ","badge.kept":"✓ キープ","badge.new":"⏳ 新規","brand.tagline":"ローカル LLM を、評価して、すっきり整理。","card.frontier":"フロンティア","card.local":"ローカル","cat.chat":"チャット","cat.coder":"コード","cat.creative":"クリエイティブ","cat.general":"汎用","cat.reasoning":"推論","filter.unseen":"新規","lb.emptyLosers":"モデルをドロップするとここに表示されます。","lb.emptyWinners":"モデルをキープするとここに表示されます。","lb.filtered":"検索で絞り込み中。","lb.losers":"敗者","lb.note":"スコア：キープで 50、星 1 つごとに 10。未評価のモデルはランク外です。","lb.noteBoth":"スコア：キープで 50、加えて星 1 つごとに 10 またはティアのポイント（S 50 … F 7）。両方あるカードは混ぜて計算。未評価のモデルはランク外です。","lb.noteTiers":"スコア：キープで 50、加えてティアのポイント（S 50 … F 7）。未評価のモデルはランク外です。","lb.row":"{place} 位：{name}、{stars}、{score} 点。詳細を開く","lb.top":"上位 {n}","lb.winners":"勝者","rec.ev.added":"追加","rec.ev.cleared":"新規に戻した","rec.ev.deleted":"削除","rec.ev.dropped":"ドロップ","rec.ev.imported":"インポートで追加","rec.ev.kept":"キープ","rec.ev.ratedFirst":"評価 {to}","rec.ev.tieredFirst":"格付け {to}","rec.ev.untiered":"ティアを解除","rec.flips":"考えを変えた回数：{n}","sb.dropped":"ドロップ","sb.kept":"キープ","sb.left":"新規","share.madeWith":"ShuffLLM で作成","share.pts":"点","share.rankLine":"{status} · {n} 件中 {place} 位 · {score} 点","share.tiersLoose":"+{n} 件はまだティアなし","share.tiersUnrated":"+{n} 件はまだ未評価","share.titleBoard":"私の LLM ランキング","share.titleCard":"私のイチオシ","share.titleDeck":"私の LLM デッキ","share.titleStats":"私の LLM 統計","share.titleTiers":"私の LLM ティア表","share.titleTrends":"私の LLM トレンド","stats.added":"追加","stats.byMaker":"開発元別","stats.cards":"カード","stats.dropped":"ドロップ","stats.flips":"考えを変えた回数","stats.kept":"キープ","stats.keptOf":"{n} 枚中 {k} 枚をキープ","stats.makers":"開発元","stats.mind":"心変わり","stats.mindNone":"まだ考えを変えたカードはありません。ドロップしたカードをキープするか、キープしたカードをドロップすると、ここに表示されます。","stats.other":"その他","stats.recent":"最近のアクティビティ","stats.recentNone":"まだありません。","stats.time":"推移","stats.top":"最もキープ：{name}（{n} 枚中 {k} 枚）","stats.unseen":"新規","trends.falling":"下降","trends.none":"デッキに履歴がたまるとトレンドが表示されます。","trends.quiet":"{date} から変化はありません。","trends.rising":"上昇","trends.s.backKept":"{name} は {date} にキープしてランキング {to} 位に入りました。","trends.s.backRated":"{name} は {date} に {a} → {b} と再評価してランキング {to} 位に入りました。","trends.s.downPassed":"新しいお気に入りに抜かれ、{name} は {from} 位から {to} 位に下がりました。","trends.s.downRated":"{name} は {date} に {a} → {b} と再評価して {from} 位から {to} 位に下がりました。","trends.s.dropped":"{date} に {name} をドロップしました。","trends.s.droppedFrom":"{date} に {name} をドロップしました。以前は {from} 位でした。","trends.s.held":"{name} は 30 日間ずっと 1 位でした。","trends.s.maker":"今月のメーカーは {name}。{n} 件キープしました。","trends.s.mind":"{name} について {n} 回考えを変えました。","trends.s.new":"{name} は今月の新顔で、いきなり {to} 位に入りました。","trends.s.upKept":"{name} は {date} にキープして {from} 位から {to} 位に上がりました。","trends.s.upPassed":"上のカードが下がり、{name} は {from} 位から {to} 位に上がりました。","trends.s.upRated":"{name} は {date} に {a} → {b} と再評価して {from} 位から {to} 位に上がりました。","trends.window":"過去 30 日","view.board":"ランキング","view.deck":"デッキ","view.stats":"統計","view.tiers":"ティア","view.trends":"トレンド","ha.opt.board":"ランキング","ha.opt.tiers":"ティア表","ha.opt.deck":"選んだデッキ","ha.opt.card":"カード 1 枚","ha.opt.stats":"統計","ha.opt.trends":"トレンド（過去 30 日）","ha.size.auto":"カードに合わせる（読みやすい文字）","ha.size.square":"正方形","ha.size.desktop":"横長（16:9）","ha.size.phone":"縦長（9:16）","ha.theme.auto":"Home Assistant に合わせる（標準カードと同じ）","ha.theme.clear":"透明（ダッシュボードの色、ShuffLLM のヘッダー）","ha.theme.dark":"ダーク","ha.theme.light":"ライト","ha.label.entity":"「トップモデル」センサー","ha.label.mode":"表示","ha.label.size":"形","ha.label.theme":"テーマ","ha.label.branding":"ブランド表示：小さなマーク","ha.label.title":"タイトル（空欄で既定）","ha.label.subtitle":"サブタイトル（空欄で既定）","ha.label.headings":"独自の見出し（空欄で既定のまま）","ha.label.top":"ランキングの表示順位数","ha.label.insights":"トレンド：各側の件数（3 または 5）","ha.label.losers":"下位も表示（ドロップ）","ha.label.stats":"キープ / ドロップ / 新規","ha.label.meta":"開発元・サーバー・量子化・サイズ","ha.label.notes":"あなたのメモ","ha.label.open_app":"タップでアプリを開く","ha.label.tabs":"タブ：統計とトレンド","ha.label.picks":"デッキ：モデル名（最大 12）","ha.label.card":"カード 1 枚：モデル名","ha.help.subtitle":"既定：年月。自分の言葉に置き換えられます（{date} は年月になります）。- でサブタイトルなし。","ha.help.picks":"空欄：キープした上位 6 モデル。","ha.help.card":"空欄：あなたのトップモデル。","ha.help.tabs":"画像の上のタブ：この表示、統計、トレンド（表示が統計かトレンドならランキングが先頭）。","ha.msg.down":"今は ShuffLLM に接続できません。戻りしだい、ここにランキングが表示されます。","ha.msg.noBoard":"このエンティティにはランキングがありません。統合の「トップモデル」センサーを選んでください。","ha.msg.add":"ShuffLLM 統合を追加してから、その「トップモデル」センサーを選んでください。","ha.msg.notFound":"エンティティが見つかりません：{entity}","ha.msg.offline":"オフライン · 最後の更新を表示中","ha.msg.choose":"エンティティに ShuffLLM の「トップモデル」センサーを選んでください。","ha.desc":"モデルのランキングと統計：ランキング、デッキ、カード 1 枚、統計を、アプリの共有ダイアログと同じように表示します。"},"zh-CN":{"badge.dropped":"✕ 淘汰","badge.kept":"✓ 保留","badge.new":"⏳ 新","brand.tagline":"你的本地 LLM，评好分，理清楚。","card.frontier":"前沿","card.local":"本地","cat.chat":"聊天","cat.coder":"编程","cat.creative":"创意","cat.general":"通用","cat.reasoning":"推理","filter.unseen":"新","lb.emptyLosers":"淘汰一个模型后会显示在这里。","lb.emptyWinners":"保留一个模型后会显示在这里。","lb.filtered":"已按搜索筛选。","lb.losers":"输家","lb.note":"得分：保留得 50 分，每颗星加 10 分。未评估的模型不参与排名。","lb.noteBoth":"得分：保留得 50 分，加上每颗星 10 分或等级分（S 50 … F 7），两者都有时按比例混合。未评估的模型不参与排名。","lb.noteTiers":"得分：保留得 50 分，加上等级分（S 50 … F 7）。未评估的模型不参与排名。","lb.row":"第 {place} 名：{name}，{stars}，{score} 分。打开详情","lb.top":"前 {n}","lb.winners":"赢家","rec.ev.added":"已添加","rec.ev.cleared":"改回新","rec.ev.deleted":"已删除","rec.ev.dropped":"淘汰","rec.ev.imported":"通过导入添加","rec.ev.kept":"保留","rec.ev.ratedFirst":"评分 {to}","rec.ev.tieredFirst":"定级 {to}","rec.ev.untiered":"已清除等级","rec.flips":"改变主意次数：{n}","sb.dropped":"淘汰","sb.kept":"保留","sb.left":"新","share.madeWith":"由 ShuffLLM 制作","share.pts":"分","share.rankLine":"{status} · 第 {place} 名（共 {n} 个）· {score} 分","share.tiersLoose":"+{n} 个尚未定级","share.tiersUnrated":"+{n} 个尚未评分","share.titleBoard":"我的 LLM 排行榜","share.titleCard":"我的推荐","share.titleDeck":"我的 LLM 卡组","share.titleStats":"我的 LLM 统计","share.titleTiers":"我的 LLM 等级榜","share.titleTrends":"我的 LLM 趋势","stats.added":"添加","stats.byMaker":"按厂商","stats.cards":"卡片","stats.dropped":"淘汰","stats.flips":"改变主意","stats.kept":"保留","stats.keptOf":"{n} 张中保留 {k} 张","stats.makers":"厂商","stats.mind":"反复横跳","stats.mindNone":"你还没有对任何卡片改变过主意。保留一张淘汰过的卡片，或淘汰一张保留过的卡片，它就会出现在这里。","stats.other":"其他","stats.recent":"最近动态","stats.recentNone":"暂无内容。","stats.time":"随时间变化","stats.top":"保留最多：{name}，{n} 张中保留 {k} 张","stats.unseen":"新","trends.falling":"下降","trends.none":"卡组有了一些历史记录后就会显示趋势。","trends.quiet":"自 {date} 以来没有变化。","trends.rising":"上升","trends.s.backKept":"你在 {date} 保留了 {name}，它进入排行榜第 {to} 名。","trends.s.backRated":"你在 {date} 把 {name} 重新评为 {a} → {b}，它进入排行榜第 {to} 名。","trends.s.downPassed":"更新的心头好超过了 {name}，它从第 {from} 名降到第 {to} 名。","trends.s.downRated":"你在 {date} 把 {name} 重新评为 {a} → {b}，它从第 {from} 名降到第 {to} 名。","trends.s.dropped":"你在 {date} 淘汰了 {name}。","trends.s.droppedFrom":"你在 {date} 淘汰了 {name}，它之前是第 {from} 名。","trends.s.held":"{name} 30 天来一直是第 1 名。","trends.s.maker":"{name} 是本月厂商，保留了 {n} 个。","trends.s.mind":"你对 {name} 改变了 {n} 次主意。","trends.s.new":"{name} 是本月新加入的，直接排到第 {to} 名。","trends.s.upKept":"你在 {date} 保留了 {name}，它从第 {from} 名升到第 {to} 名。","trends.s.upPassed":"前面的卡片下滑，{name} 从第 {from} 名升到第 {to} 名。","trends.s.upRated":"你在 {date} 把 {name} 重新评为 {a} → {b}，它从第 {from} 名升到第 {to} 名。","trends.window":"最近 30 天","view.board":"排行榜","view.deck":"牌组","view.stats":"统计","view.tiers":"等级","view.trends":"趋势","ha.opt.board":"排行榜","ha.opt.tiers":"等级榜","ha.opt.deck":"自选牌组","ha.opt.card":"单张卡片","ha.opt.stats":"统计","ha.opt.trends":"趋势（最近 30 天）","ha.size.auto":"适应卡片（文字清晰）","ha.size.square":"方形","ha.size.desktop":"宽屏（16:9）","ha.size.phone":"竖屏（9:16）","ha.theme.auto":"跟随 Home Assistant（与内置卡片一致）","ha.theme.clear":"透明（仪表盘配色，ShuffLLM 标题栏）","ha.theme.dark":"深色","ha.theme.light":"浅色","ha.label.entity":"“最佳模型”传感器","ha.label.mode":"显示","ha.label.size":"形状","ha.label.theme":"主题","ha.label.branding":"品牌标识：小标记","ha.label.title":"标题（留空使用默认）","ha.label.subtitle":"副标题（留空使用默认）","ha.label.headings":"自定义标题（留空保留默认）","ha.label.top":"排行榜名次数","ha.label.insights":"趋势：每侧条数（3 或 5）","ha.label.losers":"同时显示末位（淘汰）","ha.label.stats":"保留 / 淘汰 / 新","ha.label.meta":"开发方、服务器、量化、大小","ha.label.notes":"你的备注","ha.label.open_app":"点按打开应用","ha.label.tabs":"标签页：统计和趋势","ha.label.picks":"牌组：模型名称（最多 12 个）","ha.label.card":"单张卡片：模型名称","ha.help.subtitle":"默认：年月。可改成你自己的文字（其中的 {date} 表示年月），写 - 则不显示副标题。","ha.help.picks":"留空：你保留的前 6 个模型。","ha.help.card":"留空：你的最佳模型。","ha.help.tabs":"图片上方的标签页：当前视图、统计和趋势（若显示统计或趋势，则排行榜排在最前）。","ha.msg.down":"暂时无法连接 ShuffLLM。恢复后，你的排行榜会显示在这里。","ha.msg.noBoard":"此实体没有排行榜。请选择该集成的“最佳模型”传感器。","ha.msg.add":"请添加 ShuffLLM 集成，然后选择它的“最佳模型”传感器。","ha.msg.notFound":"未找到实体：{entity}","ha.msg.offline":"离线 · 显示最后一次更新","ha.msg.choose":"请选择 ShuffLLM 的“最佳模型”传感器作为实体。","ha.desc":"你的模型排行榜和统计：排行榜、牌组、单张卡片或统计，与应用的分享对话框一致。"}};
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

})();
