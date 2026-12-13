// Armor Lab: suit up an original armored hero, earn bolts in training, unlock new parts
const ARMOR = (() => {
  const { h, store, sfx } = U;
  // Realistic renders: every part is a transparent layer cut from a 3D render of the same original
  // mannequin (armor/*.webp, see armor/README.md). Layers are painted onto canvases and tinted at runtime.
  const M = {"w":624,"h":576,"parts":{"arms-glow":{"x":160,"y":185,"w":294,"h":143,"glow":1},"arms-guard":{"x":163,"y":137,"w":287,"h":190},"arms-power":{"x":153,"y":122,"w":303,"h":205},"arms-rockets":{"x":166,"y":183,"w":287,"h":120,"glow":1},"arms-shield":{"x":162,"y":102,"w":328,"h":244,"glow":1},"chest-core":{"x":251,"y":86,"w":117,"h":180,"glow":1},"chest-heavy":{"x":240,"y":70,"w":134,"h":195},"chest-plate":{"x":251,"y":86,"w":117,"h":192},"chest-vest":{"x":248,"y":84,"w":122,"h":166},"gear-cape":{"x":159,"y":77,"w":291,"h":473},"gear-jetpack":{"x":229,"y":50,"w":156,"h":197},"gear-radio":{"x":249,"y":7,"w":121,"h":133,"glow":1},"gear-wings":{"x":0,"y":46,"w":624,"h":220,"glow":1},"helmet-comet":{"x":273,"y":5,"w":69,"h":88,"glow":1},"helmet-fox":{"x":274,"y":3,"w":68,"h":101,"glow":1},"helmet-owl":{"x":274,"y":3,"w":72,"h":98,"glow":1},"helmet-raptor":{"x":276,"y":2,"w":62,"h":108,"glow":1},"helmet-titan":{"x":266,"y":5,"w":85,"h":101,"glow":1},"helmet-vanguard":{"x":275,"y":5,"w":68,"h":100,"glow":1},"legs-heavy":{"x":206,"y":238,"w":207,"h":320},"legs-jet":{"x":214,"y":238,"w":188,"h":313,"glow":1},"legs-runner":{"x":215,"y":238,"w":185,"h":307,"glow":1},"legs-trooper":{"x":214,"y":238,"w":192,"h":315},"shoulders-big":{"x":203,"y":73,"w":210,"h":97},"shoulders-block":{"x":203,"y":75,"w":211,"h":82},"shoulders-fin":{"x":212,"y":70,"w":190,"h":86,"glow":1},"shoulders-round":{"x":216,"y":90,"w":184,"h":60}},"base":1};
  const W = M.w, H = M.h, CX = W / 2;

  // ---------- colours ----------
  const mix = (hex, to, f) => { const a = U.hexToRgb(hex), b = U.hexToRgb(to); return U.rgbToHex(...a.map((v, i) => Math.round(v + (b[i] - v) * f))); };
  const dk = (hex, f) => mix(hex, '#000000', f), lt = (hex, f) => mix(hex, '#ffffff', f);
  const ARMOR_COLORS = [
    ['Navy Steel', '#3f5170'], ['Gunmetal', '#5d6370'], ['Steel', '#8794a1'], ['Slate', '#4d5a6b'], ['Snow', '#e7e5df'], ['Sand', '#c8b48f'], ['Navy', '#33506f'], ['Sky', '#6ea8c9'],
    ['Forest', '#5c7257'], ['Rust', '#b3573f'], ['Orange', '#d97f3d'], ['Gold', '#c9a240'], ['Plum', '#6f5c97'], ['Night', '#34373f']
  ];
  const VISOR_COLORS = [['Teal', '#3fd6cc'], ['Amber', '#ffb938'], ['Ruby', '#ff5d5d'], ['Ice', '#a6e1ff'], ['Lime', '#a8e65c'], ['Violet', '#b993ff'], ['Silver', '#e3e8ee'], ['Pink', '#ff8fc4']];

  // ---------- parts ----------
  // Helmet, chest and legs take the armor colour; shoulders, arms and gear take the trim colour.
  const HELMET = {
    vanguard: { name: 'Vanguard', cost: 0 }, owl: { name: 'Owl', cost: 0 }, raptor: { name: 'Raptor', cost: 2 },
    fox: { name: 'Fox', cost: 2 }, titan: { name: 'Titan', cost: 3 }, comet: { name: 'Comet', cost: 3 }
  };
  const CHEST = { plate: { name: 'Plate', cost: 0 }, vest: { name: 'Tactical Vest', cost: 0 }, core: { name: 'Power Core', cost: 2 }, heavy: { name: 'Heavy', cost: 3 } };
  const SHOULDERS = { round: { name: 'Round', cost: 0 }, block: { name: 'Hazard Block', cost: 1 }, fin: { name: 'Fin', cost: 2 }, big: { name: 'Big', cost: 2 } };
  const ARMS = {
    guard: { name: 'Guard', cost: 0 }, glow: { name: 'Glow', cost: 1 }, power: { name: 'Power Fists', cost: 2 },
    rockets: { name: 'Arm Rockets', cost: 3 }, shield: { name: 'Energy Shield', cost: 3 }
  };
  const LEGS = { trooper: { name: 'Trooper', cost: 0 }, runner: { name: 'Runner', cost: 0 }, heavy: { name: 'Heavy', cost: 2 }, jet: { name: 'Jet Boots', cost: 3 } };
  const GEAR = { none: { name: 'None', cost: 0 }, radio: { name: 'Radio Pack', cost: 0 }, cape: { name: 'Cape', cost: 2 }, jetpack: { name: 'Jetpack', cost: 3 }, wings: { name: 'Wings', cost: 4 } };
  // Badges are plain numbers and simple shapes on our own shield, no logos.
  const num = n => c => `<path d="M20 2l16 6v12c0 9-7 15-16 18C11 35 4 29 4 20V8z" fill="${dk(c.t, .55)}" stroke="${lt(c.t, .25)}" stroke-width="2"/>
    <text x="20" y="${n.length > 2 ? 26 : 27}" text-anchor="middle" font-size="${n.length > 2 ? 14 : 17}" font-weight="900" letter-spacing="-.5" font-family="Avenir Next Condensed, Arial Narrow, Avenir Next, Helvetica, Arial, sans-serif" fill="${c.v}">${n}</text>`;
  const BADGE = {
    none: { name: 'None', cost: 0, svg: () => '' },
    star: { name: 'Star', cost: 0, svg: c => `<path transform="translate(20 21) scale(1.5)" d="M0-11l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L0 5.5l-6.5 3.4 1.3-7.2-5.3-5.1 7.3-1z" fill="${lt(c.t, .2)}" stroke="${dk(c.t, .5)}" stroke-width="1.2"/>` },
    n117: { name: '117', cost: 2, svg: num('117') },
    n110: { name: '110', cost: 2, svg: num('110') },
    n007: { name: '007', cost: 2, svg: num('007') },
    bolt: { name: 'Bolt', cost: 1, svg: c => `<path transform="translate(20 20) scale(1.5)" d="M3-12L-7 2h6l-3 11L8-2H2z" fill="${c.v}" stroke="${dk(c.v, .5)}" stroke-width="1.2" stroke-linejoin="round"/>` },
    paw: { name: 'Paw', cost: 1, svg: c => `<g transform="translate(20 21) scale(1.5)" fill="${lt(c.t, .2)}"><ellipse cx="0" cy="4" rx="6" ry="5"/><circle cx="-7" cy="-3" r="2.6"/><circle cx="-2.5" cy="-7.5" r="2.6"/><circle cx="2.5" cy="-7.5" r="2.6"/><circle cx="7" cy="-3" r="2.6"/></g>` },
    planet: { name: 'Planet', cost: 2, svg: c => `<g transform="translate(20 20) scale(1.5)"><circle r="7" fill="${c.v}"/><ellipse rx="12" ry="4" fill="none" stroke="${lt(c.t, .2)}" stroke-width="2.5" transform="rotate(-20)"/></g>` },
    letter: { name: 'G', cost: 2, svg: c => `<circle cx="20" cy="20" r="16" fill="${dk(c.t, .55)}" stroke="${lt(c.t, .25)}" stroke-width="2"/><text x="20" y="27.5" text-anchor="middle" font-size="21" font-weight="900" font-family="Avenir Next, Helvetica, Arial, sans-serif" fill="${c.v}">${(App.kid && App.kid.name[0]) || 'G'}</text>` }
  };
  const BADGE_AT = { x: 322, y: 104, s: 34 };   // on the hero's left chest

  // view boxes (in layer pixels) for the part cards
  const CATS = [
    { id: 'helmet', name: 'Helmet', parts: HELMET, view: [252, 0, 112, 112] },
    { id: 'chest', name: 'Chest', parts: CHEST, view: [212, 60, 200, 230] },
    { id: 'shoulders', name: 'Shoulders', parts: SHOULDERS, view: [182, 40, 260, 180] },
    { id: 'arms', name: 'Arms', parts: ARMS, view: [140, 90, 344, 270] },
    { id: 'legs', name: 'Legs', parts: LEGS, view: [180, 230, 264, 340] },
    { id: 'gear', name: 'Gear', parts: GEAR, view: [0, 0, 624, 576] },
    { id: 'badge', name: 'Badge', parts: BADGE, view: [296, 84, 84, 84] },
    { id: 'colors', name: 'Colors' }
  ];
  const DEFAULT = { helmet: 'vanguard', chest: 'plate', shoulders: 'round', arms: 'guard', legs: 'trooper', gear: 'none', badge: 'star', a: '#3f5170', t: '#5d6370', v: '#3fd6cc' };
  // parts from the earlier drawn version map to their closest new part
  const RENAME = { 'helmet:scout': 'helmet:vanguard', 'helmet:ridge': 'helmet:raptor', 'shoulders:light': 'shoulders:round', 'arms:blaster': 'arms:rockets', 'badge:shield': 'badge:n117' };

  // ---------- image loading and tinting ----------
  const imgs = {};
  const img = src => imgs[src] || (imgs[src] = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }));
  const layerImg = n => img('armor/' + n + '.webp');
  const mk = (w, hh) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; return c; };
  let blendOK = null;
  const canBlend = () => { if (blendOK == null) { const g = mk(1, 1).getContext('2d'); g.globalCompositeOperation = 'color'; blendOK = g.globalCompositeOperation === 'color'; } return blendOK; };
  const tints = {};
  // light steel layer -> coloured metal: take the hue of the colour, keep the render's light and shade, then deepen it
  async function tinted(n, col) {
    const k = n + col;
    if (tints[k]) return tints[k];
    const im = await layerImg(n); if (!im) return null;
    const c = mk(im.width, im.height), g = c.getContext('2d');
    g.drawImage(im, 0, 0);
    if (canBlend()) {
      g.globalCompositeOperation = 'color'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = 'multiply'; g.globalAlpha = .55; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1;
    } else { g.globalAlpha = .45; g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; }
    g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0);
    return (tints[k] = c);
  }
  async function glowOf(n, col) {
    const k = n + '~' + col;
    if (tints[k]) return tints[k];
    const im = await img('armor/' + n + '-glow.webp'); if (!im) return null;
    const c = mk(im.width + 24, im.height + 24), g = c.getContext('2d');
    const s = mk(im.width, im.height), q = s.getContext('2d');
    q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, s.width, s.height);
    g.shadowColor = col; g.shadowBlur = 14; g.drawImage(s, 12, 12); g.shadowBlur = 0;
    g.globalCompositeOperation = 'lighter'; g.drawImage(s, 12, 12); g.globalAlpha = .6; g.drawImage(im, 12, 12);
    return (tints[k] = c);
  }
  async function badgeImg(s) {
    const b = BADGE[s.badge] || BADGE.none, inner = b.svg(s);
    if (!inner) return null;
    const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="120" height="120">${inner}</svg>`);
    return img(src);
  }
  const colOf = cat => (cat === 'helmet' || cat === 'chest' || cat === 'legs') ? 'a' : 't';

  // Paint the hero. Three canvases so the parts can move on their own: back (gear, sways or flaps), body, glow (pulses).
  let tokN = 0;
  async function paint(s, cv, view) {
    const tok = ++tokN; cv[0]._tok = tok;
    const jobs = [['gear', 0], ['legs', 1], ['chest', 1], ['arms', 1], ['shoulders', 1], ['helmet', 1]];
    const base = await layerImg('base');
    const layers = await Promise.all(jobs.map(async ([cat, k]) => {
      const n = cat + '-' + s[cat]; if (!M.parts[n]) return null;
      return { n, k, cat, im: await tinted(n, s[colOf(cat)]), gl: M.parts[n].glow ? await glowOf(n, s.v) : null };
    }));
    const bdg = await badgeImg(s);
    if (cv[0]._tok !== tok) return;          // a newer paint started on these canvases
    const [vx, vy, vw] = view || [0, 0, W, H];
    const ctxs = cv.map(c => { if (!c) return null; const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const k = c.width / vw; g.setTransform(k, 0, 0, k, -vx * k, -vy * k); return g; });
    const back = ctxs[0], body = ctxs[1] || back, glow = ctxs[2] || body;
    const at = (g, im, n, pad) => { const p = M.parts[n]; g.drawImage(im, p.x - (pad || 0), p.y - (pad || 0)); };
    if (base) body.drawImage(base, 0, 0);
    layers.forEach(L => { if (L && L.im) at(L.k ? body : back, L.im, L.n); });
    if (bdg) body.drawImage(bdg, BADGE_AT.x, BADGE_AT.y, BADGE_AT.s, BADGE_AT.s);
    layers.forEach(L => { if (L && L.gl) at(L.k ? glow : back, L.gl, L.n, 12); });
  }
  // a small still picture of the hero (part cards)
  function thumb(s, view) {
    const c = mk(240, 240), v = view || [0, 0, W, H];
    // keep the view square and centred
    const side = Math.max(v[2], v[3]), sq = [v[0] - (side - v[2]) / 2, v[1] - (side - v[3]) / 2, side, side];
    paint(s, [c], sq);
    return c;
  }

  const rocketSvg = s => `<svg viewBox="0 0 20 60" width="100%" height="100%"><path d="M10 0c5 6 6 14 6 22v20H4V22C4 14 5 6 10 0z" fill="${lt(s.t, .35)}" stroke="#1d2027" stroke-width="1.5"/><path d="M4 30l-4 14h4zM16 30l4 14h-4z" fill="${dk(s.t, .2)}"/><rect x="4" y="16" width="12" height="4" fill="${s.v}"/><path class="ar-rflame" d="M5 42h10l-5 18z" fill="${s.v}"/></svg>`;

  // ---------- saved state ----------
  const key = () => 'armor:' + App.kid.id;
  function load() {
    const d = store.get(key(), null) || {};
    const sel = Object.assign({}, DEFAULT, d.sel || {});
    CATS.forEach(c => { if (!c.parts) return; const r = RENAME[c.id + ':' + sel[c.id]]; if (r) sel[c.id] = r.split(':')[1]; if (!c.parts[sel[c.id]]) sel[c.id] = DEFAULT[c.id]; });
    const owned = [...new Set((d.owned || []).map(o => RENAME[o] || o))];
    return {
      sel, owned, bolts: d.bolts == null ? 2 : d.bolts, missions: d.missions || 0,
      xp: d.xp || 0, medals: d.medals || [], tried: d.tried || [],
      stats: Object.assign({ drones: 0, math: 0, code: 0, boss: 0 }, d.stats || {}),
      daily: Object.assign({ last: '', streak: 0, best: 0 }, d.daily || {})
    };
  }
  const isOwned = (st, cat, id) => CATS.find(x => x.id === cat).parts[id].cost === 0 || st.owned.includes(cat + ':' + id);
  const boltIco = (n = 20) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}"><path d="M14 2L4 14h7l-2 8 10-12h-7z" fill="#f0b429" stroke="#b9841a" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

  // ---------- ranks, medals, daily bonus ----------
  const RANKS = [['Recruit', 0], ['Cadet', 80], ['Trooper', 200], ['Sergeant', 380], ['Lieutenant', 620], ['Captain', 920], ['Major', 1300], ['Commander', 1800], ['Legend', 2500]];
  const rankOf = xp => { let i = 0; RANKS.forEach((r, k) => { if (xp >= r[1]) i = k; }); return i; };
  const allParts = () => CATS.filter(c => c.parts).reduce((n, c) => n + Object.keys(c.parts).length, 0);
  const ownedCount = st => CATS.filter(c => c.parts).reduce((n, c) => n + Object.keys(c.parts).filter(id => isOwned(st, c.id, id)).length, 0);
  const MEDALS = [
    { id: 'first', name: 'First Mission', ico: '★', test: st => st.missions >= 1 },
    { id: 'zap50', name: 'Zap 50 drones', ico: '⚡', test: st => st.stats.drones >= 50 },
    { id: 'zap200', name: 'Zap 200 drones', ico: '⚡', test: st => st.stats.drones >= 200 },
    { id: 'math25', name: 'Solve 25 power sums', ico: '+', test: st => st.stats.math >= 25 },
    { id: 'math100', name: 'Solve 100 power sums', ico: '×', test: st => st.stats.math >= 100 },
    { id: 'code6', name: 'Crack a 6 light code', ico: '◆', test: st => st.stats.code >= 6 },
    { id: 'boss1', name: 'Beat the Boss Drone', ico: '♛', test: st => st.stats.boss >= 1 },
    { id: 'boss5', name: 'Beat 5 Boss Drones', ico: '♛', test: st => st.stats.boss >= 5 },
    { id: 'helmets', name: 'Try every helmet', ico: '◉', test: st => Object.keys(HELMET).every(id => st.tried.includes('helmet:' + id)) },
    { id: 'parts20', name: 'Own 20 parts', ico: '▣', test: st => ownedCount(st) >= 20 },
    { id: 'allparts', name: 'Own every part', ico: '▣', test: st => ownedCount(st) >= allParts() },
    { id: 'streak3', name: '3 day streak', ico: '☀', test: st => st.daily.best >= 3 },
    { id: 'streak7', name: '7 day streak', ico: '☀', test: st => st.daily.best >= 7 },
    { id: 'captain', name: 'Reach Captain', ico: '✦', test: st => rankOf(st.xp) >= 5 },
    { id: 'legend', name: 'Reach Legend', ico: '✦', test: st => rankOf(st.xp) >= RANKS.length - 1 }
  ];
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const yesterday = () => { const d = new Date(Date.now() - 864e5); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  // ---------- missions ----------
  const MISSIONS = [
    { id: 'drones', name: 'Drone Zap', sub: 'Zap 10 practice drones', xp: 30, bolts: 3, rank: 0, run: dronesMission },
    { id: 'math', name: 'Power Math', sub: 'Solve sums to charge your suit', xp: 40, bolts: 4, rank: 0, run: mathMission },
    { id: 'code', name: 'Code Breaker', sub: 'Copy the light pattern', xp: 40, bolts: 4, rank: 1, run: codeMission },
    { id: 'boss', name: 'Boss Drone', sub: 'Take down the giant drone', xp: 70, bolts: 7, rank: 2, run: bossMission }
  ];
  const MISSION_ART = {
    drones: '<circle cx="30" cy="32" r="13" fill="#5a6170"/><circle cx="30" cy="32" r="6" fill="#3fd6cc"/><path d="M6 20h16M38 20h16" stroke="#c9ced6" stroke-width="4" stroke-linecap="round"/>',
    math: '<rect x="8" y="10" width="44" height="40" rx="9" fill="#3f5170"/><path d="M20 30h20M30 20v20" stroke="#f0b429" stroke-width="6" stroke-linecap="round"/>',
    code: '<g fill="#3fd6cc"><rect x="8" y="8" width="20" height="20" rx="5"/><rect x="32" y="8" width="20" height="20" rx="5" opacity=".4"/><rect x="8" y="32" width="20" height="20" rx="5" opacity=".4"/><rect x="32" y="32" width="20" height="20" rx="5"/></g>',
    boss: '<path d="M8 30c0-14 10-22 22-22s22 8 22 22-10 22-22 22S8 44 8 30z" fill="#4a3f5c"/><circle cx="30" cy="30" r="10" fill="#1d1f25"/><circle cx="30" cy="30" r="6" fill="#ff5d5d"/><path d="M14 12l-6-6M46 12l6-6" stroke="#c9ced6" stroke-width="4" stroke-linecap="round"/>'
  };

  // ---------- screen ----------
  function screen() {
    const st = load();
    const save = () => store.set(key(), st);
    let cat = 'helmet';

    const figWrap = h('div', { class: 'ar-fig' });
    const stage = h('div', { class: 'ar-stage' }, h('div', { class: 'ar-floor' }), figWrap);
    const boltsEl = h('div', { class: 'ar-bolts' });
    const rankEl = h('button', { class: 'ar-rank', onclick: () => { sfx.tap(); medalWall(); } });
    const tabs = h('div', { class: 'ar-tabs' });
    const grid = h('div', { class: 'ar-grid' });
    const countEl = h('div', { class: 'ar-count' });

    const cvs = ['ar-back', 'ar-body', 'ar-glowc'].map(c => h('canvas', { class: c, width: W, height: H }));
    const fx = h('div', { class: 'ar-fx' }), fxBack = h('div', { class: 'ar-fx' });
    figWrap.append(cvs[0], fxBack, cvs[1], cvs[2], fx);
    // anchor points (layer pixels) for flames and rockets
    const pct = (x, y) => ({ left: (x / W * 100) + '%', top: (y / H * 100) + '%' });
    const FX = { jetpack: [[246, 244], [369, 244]], jet: [[243, 514], [371, 514]], rockets: [[178, 214, -1], [436, 214, 1]] };
    function drawFx() {
      fx.innerHTML = fxBack.innerHTML = '';
      [fx, fxBack].forEach(f => f.style.setProperty('--v', st.sel.v));
      (FX[st.sel.gear] || []).forEach(([x, y]) => fxBack.append(h('div', { class: 'ar-jet', style: pct(x, y) })));
      (FX[st.sel.legs] || []).forEach(([x, y]) => fx.append(h('div', { class: 'ar-jet', style: pct(x, y) })));
      if (st.sel.arms === 'rockets') FX.rockets.forEach(([x, y, d]) => fx.append(h('div', { class: 'ar-rocket ' + (d < 0 ? 'l' : 'r'), style: pct(x, y), html: rocketSvg(st.sel) })));
      rocketBtn.style.display = st.sel.arms === 'rockets' ? '' : 'none';
    }
    function drawFig() {
      figWrap.className = 'ar-fig g-' + st.sel.gear;
      paint(st.sel, cvs); drawFx();
    }
    function drawBolts() { boltsEl.innerHTML = boltIco(22) + '<b>' + st.bolts + '</b>'; }
    function drawRank() {
      const i = rankOf(st.xp), cur = RANKS[i], next = RANKS[i + 1];
      const pct = next ? Math.round((st.xp - cur[1]) / (next[1] - cur[1]) * 100) : 100;
      rankEl.innerHTML = `<span class="ar-rank-n">${cur[0]}</span><span class="ar-xp"><i style="width:${pct}%"></i></span>`;
    }
    function drawCount() { countEl.textContent = ownedCount(st) + ' of ' + allParts() + ' parts · ' + st.medals.length + ' of ' + MEDALS.length + ' medals'; }
    function drawTabs() {
      tabs.innerHTML = '';
      CATS.forEach(c => tabs.append(h('button', { class: 'ar-tab' + (c.id === cat ? ' sel' : ''), onclick: () => { sfx.tap(); cat = c.id; drawTabs(); drawGrid(); } }, c.name)));
    }
    function drawGrid() {
      grid.innerHTML = '';
      grid.classList.toggle('colors', cat === 'colors');
      grid.parentNode && (grid.parentNode.scrollTop = 0);
      if (cat === 'colors') return drawColors();
      const C = CATS.find(x => x.id === cat);
      for (const id in C.parts) {
        const p = C.parts[id], owned = isOwned(st, cat, id), on = st.sel[cat] === id;
        const preview = Object.assign({}, st.sel, { [cat]: id });
        grid.append(h('button', { class: 'ar-opt' + (on ? ' sel' : '') + (owned ? '' : ' locked'), onclick: () => pick(id) },
          h('div', { class: 'ar-prev' }, thumb(preview, C.view)),
          h('div', { class: 'ar-oname' }, p.name),
          owned ? null : h('div', { class: 'ar-cost', html: boltIco(16) + p.cost })));
      }
    }
    function drawColors() {
      const row = (label, list, field) => {
        const r = h('div', { class: 'ar-sw-row' });
        list.forEach(([n, hex]) => r.append(h('button', { class: 'ar-sw' + (st.sel[field] === hex ? ' sel' : ''), 'aria-label': n, style: { background: hex }, onclick: () => { sfx.pop(); st.sel[field] = hex; save(); drawFig(); drawColors(); } })));
        return h('div', { class: 'ar-sw-group' }, h('div', { class: 'ar-sw-lbl' }, label), r);
      };
      grid.innerHTML = '';
      grid.append(row('Armor', ARMOR_COLORS, 'a'), row('Trim', ARMOR_COLORS, 't'), row('Visor and lights', VISOR_COLORS, 'v'));
    }
    function snap() { figWrap.classList.remove('ar-flash'); void figWrap.offsetWidth; figWrap.classList.add('ar-flash'); }
    async function pick(id) {
      const p = CATS.find(x => x.id === cat).parts[id];
      if (!isOwned(st, cat, id)) {
        if (st.bolts < p.cost) { sfx.nope(); U.toast('You need ' + p.cost + ' bolts. Go on a mission!'); missionBtn.classList.remove('nudge'); void missionBtn.offsetWidth; missionBtn.classList.add('nudge'); return; }
        const i = await U.dialog('Unlock ' + p.name + '?', 'It costs ' + p.cost + (p.cost === 1 ? ' bolt.' : ' bolts.') + ' You have ' + st.bolts + '.', [{ label: 'Unlock it!', primary: true }, { label: 'Not now' }]);
        if (i !== 0) return;
        st.bolts -= p.cost; st.owned.push(cat + ':' + id); sfx.win(); U.speak('Upgrade unlocked!');
      } else sfx.pop();
      st.sel[cat] = id; if (!st.tried.includes(cat + ':' + id)) st.tried.push(cat + ':' + id);
      save(); drawFig(); snap(); drawGrid(); drawBolts(); drawCount();
      checkMedals();
    }
    function randomize() {
      sfx.pop();
      CATS.forEach(c => { if (!c.parts) return; const ids = Object.keys(c.parts).filter(id => isOwned(st, c.id, id)); st.sel[c.id] = ids[(Math.random() * ids.length) | 0]; });
      const pickC = l => l[(Math.random() * l.length) | 0][1];
      st.sel.a = pickC(ARMOR_COLORS); do { st.sel.t = pickC(ARMOR_COLORS); } while (st.sel.t === st.sel.a); st.sel.v = pickC(VISOR_COLORS);
      save(); drawFig(); snap(); drawGrid();
    }
    let powerT;
    function fireRockets() {
      sfx.pop(); setTimeout(() => sfx.win(), 380);
      figWrap.classList.remove('firing'); void figWrap.offsetWidth; figWrap.classList.add('firing');
      clearTimeout(fireT); fireT = setTimeout(() => figWrap.classList.remove('firing'), 2400);
    }
    let fireT;
    function powerUp() {
      sfx.win(); U.speak('Power up!');
      if (st.sel.arms === 'rockets') setTimeout(fireRockets, 500);
      stage.classList.add('powered'); clearTimeout(powerT); powerT = setTimeout(() => stage.classList.remove('powered'), 2600);
    }
    async function saveImage() {
      try {
        const size = 900, out = mk(size, size), x = out.getContext('2d');
        const bg = x.createRadialGradient(size / 2, size * .36, 20, size / 2, size * .4, size * .7);
        bg.addColorStop(0, '#3b4352'); bg.addColorStop(.55, '#262a33'); bg.addColorStop(1, '#16181d');
        x.fillStyle = bg; x.fillRect(0, 0, size, size);
        const layers = [mk(W, H), mk(W, H), mk(W, H)];
        await paint(st.sel, layers);
        const k = size / W, hh = H * k, top = (size - hh) / 2;
        layers.forEach(c => x.drawImage(c, 0, top, size, hh));
        const cv = out;
        await U.art.add(App.kid.id, 'armor', cv.toDataURL('image/png'), 'My armor');
        sfx.ding(); U.toast('Saved to your gallery');
      } catch (e) { console.warn(e); U.toast('Could not save this one'); }
    }

    // medals: award any newly earned, 2 bolts each
    function checkMedals() {
      const fresh = MEDALS.filter(m => !st.medals.includes(m.id) && m.test(st));
      if (!fresh.length) return [];
      fresh.forEach(m => { st.medals.push(m.id); st.bolts += 2; });
      save(); drawBolts(); drawCount();
      if (fresh.length) setTimeout(() => { sfx.ding(); U.toast('Medal: ' + fresh.map(m => m.name).join(', ') + ' (+' + fresh.length * 2 + ' bolts)'); }, 400);
      return fresh;
    }
    function medalWall() {
      const bg = h('div', { class: 'sheet-bg', onclick: e => { if (e.target === bg) close(); } });
      const close = () => { bg.classList.add('out'); setTimeout(() => bg.remove(), 220); };
      const i = rankOf(st.xp), next = RANKS[i + 1];
      const head = h('div', { class: 'ar-rankcard' },
        h('img', { src: 'avatars/armor-hero.webp', alt: '' }),
        h('div', null,
          h('div', { class: 'ar-rc-rank' }, RANKS[i][0]),
          h('div', { class: 'ar-rc-sub' }, st.xp + ' XP' + (next ? ' · ' + (next[1] - st.xp) + ' more to ' + next[0] : ' · top rank!')),
          h('div', { class: 'ar-rc-sub' }, 'Daily streak: ' + st.daily.streak + (st.daily.streak === 1 ? ' day' : ' days') + ' · ' + st.missions + ' missions')));
      const wall = h('div', { class: 'ar-medals' }, MEDALS.map(m => h('div', { class: 'ar-medal' + (st.medals.includes(m.id) ? ' got' : '') }, h('div', { class: 'ar-medal-ico' }, m.ico), h('div', { class: 'ar-medal-n' }, m.name))));
      bg.append(h('div', { class: 'sheet' }, h('div', { class: 'sheet-head' }, h('h2', null, 'Rank and medals'), U.ib('close', close)), h('div', { class: 'sheet-scroll' }, head, wall)));
      document.body.append(bg);
    }
    function missionPicker() {
      const bg = h('div', { class: 'sheet-bg', onclick: e => { if (e.target === bg) close(); } });
      const close = () => { bg.classList.add('out'); setTimeout(() => bg.remove(), 220); };
      const r = rankOf(st.xp), bonus = st.daily.last !== today();
      const list = h('div', { class: 'ar-missions' }, MISSIONS.map(m => {
        const locked = r < m.rank;
        return h('button', { class: 'ar-mission' + (locked ? ' locked' : ''), onclick: () => {
          if (locked) { sfx.nope(); U.toast('Reach ' + RANKS[m.rank][0] + ' to unlock ' + m.name); return; }
          sfx.tap(); bg.remove(); m.run(stage, st, res => finish(m, res));
        } },
          h('div', { class: 'ar-m-art', html: `<svg viewBox="0 0 60 60" width="56" height="56">${MISSION_ART[m.id]}</svg>` }),
          h('div', { class: 'ar-m-txt' }, h('div', { class: 'ar-m-n' }, m.name), h('div', { class: 'ar-m-s' }, locked ? 'Unlocks at ' + RANKS[m.rank][0] : m.sub)),
          h('div', { class: 'ar-m-rw', html: locked ? U.icon('lock', 22) : `+${m.xp} XP<br>${boltIco(14)} ${bonus ? m.bolts * 2 : m.bolts}` }));
      }));
      bg.append(h('div', { class: 'sheet' }, h('div', { class: 'sheet-head' }, h('h2', null, bonus ? 'Missions · daily bonus: double bolts!' : 'Missions'), U.ib('close', close)), h('div', { class: 'sheet-scroll' }, list)));
      document.body.append(bg);
    }
    async function finish(m, res) {
      if (!res || !res.won) return;
      const before = rankOf(st.xp);
      const t = today(), first = st.daily.last !== t;
      if (first) { st.daily.streak = st.daily.last === yesterday() ? st.daily.streak + 1 : 1; st.daily.last = t; st.daily.best = Math.max(st.daily.best, st.daily.streak); }
      const bolts = (m.bolts + (res.bonus || 0)) * (first ? 2 : 1), xp = m.xp + (res.bonus ? 10 : 0);
      st.bolts += bolts; st.xp += xp; st.missions++;
      save(); drawBolts(); drawRank();
      U.speak('Mission complete!');
      await U.celebrate('Mission complete!', `+${xp} XP · +${bolts} bolts` + (first ? ' · daily bonus!' : '') + (res.note ? ' · ' + res.note : ''), [{ label: 'Back to the lab', primary: true }]);
      const after = rankOf(st.xp);
      if (after > before) await rankUp(after);
      checkMedals();
    }
    async function rankUp(i) {
      st.bolts += 5; save(); drawBolts(); drawRank();
      U.speak('Rank up! You are now ' + RANKS[i][0] + '!');
      const unlocked = MISSIONS.filter(m => m.rank === i).map(m => m.name);
      const card = h('div', { class: 'ar-rankup' },
        h('div', { class: 'ar-ru-card' },
          h('img', { src: 'avatars/armor-hero.webp', alt: '' }),
          h('div', { class: 'ar-ru-txt' }, h('div', { class: 'ar-ru-k' }, 'Rank up!'), h('div', { class: 'ar-ru-r' }, RANKS[i][0]),
            h('div', { class: 'ar-ru-s' }, '+5 bolts' + (unlocked.length ? ' · new mission: ' + unlocked.join(', ') : '')),
            h('button', { class: 'pill primary', onclick: () => card.remove() }, 'Awesome!'))));
      sfx.win(); U.confetti(); document.body.append(card);
    }

    const rocketBtn = h('button', { class: 'pill', onclick: () => fireRockets() }, 'Rockets!');
    const missionBtn = h('button', { class: 'pill primary ar-train', html: boltIco(20) + '<span>Missions</span>', onclick: () => { sfx.tap(); missionPicker(); } });
    missionBtn.addEventListener('animationend', () => missionBtn.classList.remove('nudge'));
    stage.append(h('div', { class: 'ar-tools' },
      h('button', { class: 'pill', onclick: powerUp }, 'Power up'),
      rocketBtn,
      h('button', { class: 'pill', onclick: randomize }, 'Surprise me'),
      h('button', { class: 'round-btn', 'aria-label': 'save', html: U.icon('save'), onclick: saveImage })));

    drawFig(); drawBolts(); drawRank(); drawTabs(); drawGrid(); drawCount();
    return h('div', { class: 'screen armor' },
      h('div', { class: 'topbar' }, U.ib('home', () => App.home()), h('h1', null, 'Armor Lab'), rankEl, boltsEl, missionBtn),
      h('div', { class: 'ar-wrap' }, stage,
        h('div', { class: 'ar-panel' }, tabs, h('div', { class: 'ar-grid-wrap' }, grid), countEl)));
  }

  // ---------- mission shell: an overlay on the stage with a title, a progress bar and a quit button ----------
  function shell(stage, title) {
    const bar = h('i'), label = h('div', { class: 'ar-tr-lbl' }, title);
    const field = h('div', { class: 'ar-field' });
    const ov = h('div', { class: 'ar-train-ov' }, h('div', { class: 'ar-tr-top' }, label, h('div', { class: 'ar-tr-bar' }, bar), U.ib('close', () => ov.quit && ov.quit())), field);
    stage.append(ov);
    return { ov, field, label, set: f => { bar.style.width = Math.min(100, f * 100) + '%'; } };
  }

  function droneSvg(v, eye) {
    return `<svg viewBox="0 0 60 60" width="100%" height="100%"><path d="M6 22h14M40 22h14" stroke="#c9ced6" stroke-width="4" stroke-linecap="round"/><ellipse cx="13" cy="18" rx="10" ry="3" fill="#e6e9ee" class="ar-rotor"/><ellipse cx="47" cy="18" rx="10" ry="3" fill="#e6e9ee" class="ar-rotor"/><path d="M14 30c0-10 7-16 16-16s16 6 16 16-7 16-16 16-16-6-16-16z" fill="${eye ? '#4a3f5c' : '#5a6170'}"/><circle cx="30" cy="30" r="8" fill="#20232a"/><circle cx="30" cy="30" r="5" fill="${eye || v}"/><circle cx="28" cy="28" r="1.6" fill="#fff"/></svg>`;
  }

  // Drone Zap: tap 10 drones as they pop up
  function dronesMission(stage, st, done) {
    const GOAL = 10, t0 = Date.now(), S = shell(stage, 'Zap the practice drones!');
    let hits = 0, over = false, spawnT = null;
    U.speak('Zap ' + GOAL + ' drones!');
    function spawn() {
      if (over) return;
      if (S.field.querySelectorAll('.ar-drone:not(.zap)').length < 3) {
        const r = S.field.getBoundingClientRect(), sz = Math.max(70, Math.min(110, r.width / 5));
        const d = h('button', { class: 'ar-drone', html: droneSvg(st.sel.v), style: { width: sz + 'px', height: sz + 'px', left: (Math.random() * (r.width - sz)) + 'px', top: (Math.random() * (r.height - sz)) + 'px', '--dx': ((Math.random() - .5) * 80) + 'px', '--dy': ((Math.random() - .5) * 60) + 'px' } });
        const life = setTimeout(() => { d.classList.add('gone'); setTimeout(() => d.remove(), 300); }, 2600 - Math.min(hits, 8) * 80);
        d.addEventListener('pointerdown', e => {
          e.preventDefault(); if (d.classList.contains('zap') || over) return;
          clearTimeout(life); d.classList.add('zap'); sfx.pop(); hits++; st.stats.drones++;
          S.set(hits / GOAL); S.label.textContent = hits + ' of ' + GOAL + ' drones';
          setTimeout(() => d.remove(), 350);
          if (hits >= GOAL) end(true);
        });
        S.field.append(d);
      }
      spawnT = setTimeout(spawn, 650);
    }
    function end(won) {
      if (over) return; over = true; clearTimeout(spawnT); S.ov.remove();
      const secs = Math.round((Date.now() - t0) / 1000);
      done({ won, bonus: won && secs <= 20 ? 1 : 0, note: secs + ' seconds' + (secs <= 20 ? ', speed bonus' : '') });
    }
    S.ov.quit = () => end(false);
    setTimeout(spawn, 500);
  }

  // Power Math: 6 sums at Greyson's level (adding and taking away within 20, some within 50 later)
  function mathMission(stage, st, done) {
    const GOAL = 6, S = shell(stage, 'Charge your suit: solve the sums!');
    let n = 0, over = false;
    const hard = rankOf(st.xp) >= 3;
    const box = h('div', { class: 'ar-math' }); S.field.append(box);
    U.speak('Solve the sums to charge your suit!');
    function next() {
      const add = Math.random() < .55, max = hard ? 50 : 20;
      let a = 2 + ((Math.random() * (max - 4)) | 0), b = 1 + ((Math.random() * (add ? max - a : a - 1)) | 0);
      if (!add && b > a) [a, b] = [b, a];
      const ans = add ? a + b : a - b;
      const opts = new Set([ans]); while (opts.size < 3) { const o = ans + ((Math.random() * 9) | 0) - 4; if (o >= 0 && o !== ans) opts.add(o); }
      box.innerHTML = '';
      box.append(h('div', { class: 'ar-q' }, `${a} ${add ? '+' : '−'} ${b} = ?`),
        h('div', { class: 'ar-ans' }, [...opts].sort(() => Math.random() - .5).map(o => h('button', { class: 'ar-ab', onclick: e => {
          if (over) return;
          if (o === ans) { sfx.ding(); n++; st.stats.math++; S.set(n / GOAL); S.label.textContent = 'Charge ' + Math.round(n / GOAL * 100) + '%'; e.currentTarget.classList.add('ok'); setTimeout(() => n >= GOAL ? end(true) : next(), 450); }
          else { sfx.nope(); e.currentTarget.classList.add('no'); }
        } }, String(o)))));
    }
    function end(won) { if (over) return; over = true; S.ov.remove(); done({ won }); }
    S.ov.quit = () => end(false);
    next();
  }

  // Code Breaker: watch the lights, then tap them back in order; reach a 5 light code
  function codeMission(stage, st, done) {
    const GOAL = 5, S = shell(stage, 'Watch the code...');
    const COLS = ['#3fd6cc', '#ffb938', '#ff5d5d', '#b993ff'];
    const pads = COLS.map((c, i) => h('button', { class: 'ar-pad', style: { '--c': c }, onpointerdown: e => { e.preventDefault(); press(i); } }));
    const box = h('div', { class: 'ar-pads' }, pads); S.field.append(box);
    let seq = [], pos = 0, listening = false, over = false, best = 0;
    const flash = (i, ms = 380) => { pads[i].classList.add('lit'); tone(i); setTimeout(() => pads[i].classList.remove('lit'), ms); };
    const tone = i => { [sfx.tap, sfx.pop, sfx.flip, sfx.ding][i](); };
    function round() {
      seq.push((Math.random() * 4) | 0); pos = 0; listening = false;
      S.label.textContent = 'Watch the code...';
      seq.forEach((p, k) => setTimeout(() => !over && flash(p), 700 + k * 620));
      setTimeout(() => { if (over) return; listening = true; S.label.textContent = 'Your turn! ' + seq.length + (seq.length === 1 ? ' light' : ' lights'); }, 700 + seq.length * 620);
    }
    function press(i) {
      if (!listening || over) return;
      flash(i, 220);
      if (i !== seq[pos]) { listening = false; sfx.nope(); S.label.textContent = 'Oops! Watch again...'; pos = 0; seq.forEach((p, k) => setTimeout(() => !over && flash(p), 900 + k * 620)); setTimeout(() => { if (!over) { listening = true; S.label.textContent = 'Your turn! ' + seq.length + (seq.length === 1 ? ' light' : ' lights'); } }, 900 + seq.length * 620); return; }
      pos++;
      if (pos === seq.length) {
        best = seq.length; st.stats.code = Math.max(st.stats.code, best); S.set(best / GOAL);
        listening = false;
        if (best >= GOAL) { // keep going for a longer code if he wants: one extra round for the 6 light medal
          if (best >= GOAL + 1) return end(true);
          S.label.textContent = 'Code cracked! Bonus round...'; setTimeout(() => !over && round(), 900);
          setTimeout(() => {}, 0); return;
        }
        setTimeout(() => !over && round(), 700);
      }
    }
    function end(won) { if (over) return; over = true; S.ov.remove(); done({ won: won || best >= GOAL, bonus: best > GOAL ? 1 : 0, note: best + ' light code' }); }
    S.ov.quit = () => end(false);
    round();
  }

  // Boss Drone: a big drone dodges around; tap it 20 times while it has its shield down
  function bossMission(stage, st, done) {
    const HP = 20, S = shell(stage, 'Boss Drone!');
    let hp = HP, over = false;
    const boss = h('button', { class: 'ar-boss', html: droneSvg(st.sel.v, '#ff5d5d') });
    S.field.append(boss);
    U.speak('Boss drone! Tap it to knock out its armor!');
    function move() {
      if (over) return;
      const r = S.field.getBoundingClientRect(), sz = boss.offsetWidth || 160;
      boss.style.left = (Math.random() * Math.max(0, r.width - sz)) + 'px';
      boss.style.top = (Math.random() * Math.max(0, r.height - sz)) + 'px';
      setTimeout(move, 900 - (HP - hp) * 20);
    }
    boss.addEventListener('pointerdown', e => {
      e.preventDefault(); if (over) return;
      hp--; sfx.pop(); S.set((HP - hp) / HP); S.label.textContent = 'Boss armor ' + Math.round(hp / HP * 100) + '%';
      boss.classList.remove('hit'); void boss.offsetWidth; boss.classList.add('hit');
      if (hp <= 0) { st.stats.boss++; boss.classList.add('zap'); setTimeout(() => end(true), 500); }
    });
    function end(won) { if (over) return; over = true; S.ov.remove(); done({ won }); }
    S.ov.quit = () => end(false);
    setTimeout(move, 400);
  }

  return { screen, paint, thumb, DEFAULT, RANKS };
})();
