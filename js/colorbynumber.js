// Color by number: picture generation, rendering, zoom/pan, painting
const CBN = (() => {
  const { h, store, sfx } = U;
  const S = 900, N = S * S;
  const LEVELS = {
    easy: { label: 'Easy', cell: 0, shades: 1, minComp: 900, minPiece: 0, k: 8, pmin: 2600, pcell: 0 },
    medium: { label: 'Medium', cell: 72, shades: 2, minComp: 500, minPiece: 260, k: 14, pmin: 700, pcell: 120 },
    hard: { label: 'Hard', cell: 44, shades: 3, minComp: 300, minPiece: 150, k: 22, pmin: 260, pcell: 74 },
    expert: { label: 'Expert', cell: 29, shades: 3, minComp: 200, minPiece: 90, k: 30, pmin: 120, pcell: 48 }
  };
  const cache = new Map();

  function hash(s) { let x = 2166136261; for (const c of s) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; }

  // Connected components where key[] equal (4-connectivity)
  function components(key) {
    const lab = new Int32Array(N).fill(-1), sizes = [];
    const stack = new Int32Array(N);
    let n = 0;
    for (let p = 0; p < N; p++) {
      if (lab[p] !== -1) continue;
      const k = key[p]; let sp = 0, cnt = 0;
      lab[p] = n; stack[sp++] = p;
      while (sp) {
        const q = stack[--sp]; cnt++;
        const x = q % S;
        if (x > 0 && lab[q - 1] === -1 && key[q - 1] === k) { lab[q - 1] = n; stack[sp++] = q - 1; }
        if (x < S - 1 && lab[q + 1] === -1 && key[q + 1] === k) { lab[q + 1] = n; stack[sp++] = q + 1; }
        if (q >= S && lab[q - S] === -1 && key[q - S] === k) { lab[q - S] = n; stack[sp++] = q - S; }
        if (q < N - S && lab[q + S] === -1 && key[q + S] === k) { lab[q + S] = n; stack[sp++] = q + S; }
      }
      sizes.push(cnt); n++;
    }
    return { lab, sizes, n };
  }

  // Absorb regions smaller than minArea into neighbours (prefer same group)
  function absorb(lab, sizes, minArea, group) {
    const settled = new Uint8Array(N);
    let pending = [];
    for (let p = 0; p < N; p++) if (sizes[lab[p]] >= minArea) settled[p] = 1; else pending.push(p);
    let relaxed = !group;
    while (pending.length) {
      const next = []; let progress = false;
      for (const p of pending) {
        const x = p % S; let got = -1;
        const nb = [x > 0 ? p - 1 : -1, x < S - 1 ? p + 1 : -1, p >= S ? p - S : -1, p < N - S ? p + S : -1];
        for (const q of nb) {
          if (q < 0 || !settled[q]) continue;
          if (!relaxed && group[lab[q]] !== group[lab[p]]) continue;
          got = q; break;
        }
        if (got >= 0) { lab[p] = lab[got]; settled[p] = 2; progress = true; } else next.push(p);
      }
      for (const p of pending) if (settled[p] === 2) settled[p] = 1;
      if (!progress) { if (relaxed) break; relaxed = true; }
      pending = next;
    }
  }

  function mix(rgb, t, to) { return rgb.map((v, i) => Math.round(v + (to[i] - v) * t)); }

  // Distance of every pixel to the nearest region edge (+ which region is across the edge)
  function edgeDist(label) {
    const other = new Int32Array(N).fill(-1), dist = new Float32Array(N);
    for (let p = 0; p < N; p++) {
      const x = p % S, l = label[p];
      let o = -1;
      if (x < S - 1 && label[p + 1] !== l) o = label[p + 1];
      else if (x > 0 && label[p - 1] !== l) o = label[p - 1];
      else if (p < N - S && label[p + S] !== l) o = label[p + S];
      else if (p >= S && label[p - S] !== l) o = label[p - S];
      other[p] = o;
      dist[p] = (o >= 0 || x === 0 || x === S - 1 || p < S || p >= N - S) ? 0 : 1e6;
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const p = y * S + x; let d = dist[p]; if (!d) continue;
      if (x > 0) d = Math.min(d, dist[p - 1] + 1); if (y > 0) d = Math.min(d, dist[p - S] + 1);
      if (x > 0 && y > 0) d = Math.min(d, dist[p - S - 1] + 1.414); if (x < S - 1 && y > 0) d = Math.min(d, dist[p - S + 1] + 1.414);
      dist[p] = d;
    }
    for (let y = S - 1; y >= 0; y--) for (let x = S - 1; x >= 0; x--) {
      const p = y * S + x; let d = dist[p]; if (!d) continue;
      if (x < S - 1) d = Math.min(d, dist[p + 1] + 1); if (y < S - 1) d = Math.min(d, dist[p + S] + 1);
      if (x < S - 1 && y < S - 1) d = Math.min(d, dist[p + S + 1] + 1.414); if (x > 0 && y < S - 1) d = Math.min(d, dist[p + S - 1] + 1.414);
      dist[p] = d;
    }
    return { other, dist };
  }

  // Turn a photo into a small palette (k-means) and a colour index per pixel
  async function quantPhoto(src, L) {
    const im = await U.loadImage(src.dataUrl);
    const Q = 300, sm = document.createElement('canvas'); sm.width = sm.height = Q;
    const sx = sm.getContext('2d'); sx.imageSmoothingQuality = 'high';
    const sc = Math.max(Q / im.naturalWidth, Q / im.naturalHeight);
    sx.drawImage(im, (Q - im.naturalWidth * sc) / 2, (Q - im.naturalHeight * sc) / 2, im.naturalWidth * sc, im.naturalHeight * sc);
    const sd = sx.getImageData(0, 0, Q, Q).data, n = Q * Q;
    const big = document.createElement('canvas'); big.width = big.height = S;
    const bx = big.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(sm, 0, 0, S, S);
    const px = bx.getImageData(0, 0, S, S).data;
    // init centroids on luminance quantiles
    let K = L.k;
    const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => (sd[a * 4] * 3 + sd[a * 4 + 1] * 6 + sd[a * 4 + 2]) - (sd[b * 4] * 3 + sd[b * 4 + 1] * 6 + sd[b * 4 + 2]));
    let cen = [];
    for (let k = 0; k < K; k++) { const i = order[Math.floor((k + 0.5) / K * n)] * 4; cen.push([sd[i], sd[i + 1], sd[i + 2]]); }
    const asg = new Uint8Array(n);
    for (let it = 0; it < 12; it++) {
      const sum = cen.map(() => [0, 0, 0, 0]);
      for (let i = 0, j = 0; i < n; i++, j += 4) {
        let best = 0, bd = 1e9;
        for (let k = 0; k < cen.length; k++) { const c = cen[k], d = (sd[j] - c[0]) ** 2 + (sd[j + 1] - c[1]) ** 2 + (sd[j + 2] - c[2]) ** 2; if (d < bd) { bd = d; best = k; } }
        asg[i] = best; const t = sum[best]; t[0] += sd[j]; t[1] += sd[j + 1]; t[2] += sd[j + 2]; t[3]++;
      }
      cen = sum.filter(t => t[3] > 0).map(t => [t[0] / t[3], t[1] / t[3], t[2] / t[3]]);
      // merge near-identical colours
      for (let a = 0; a < cen.length; a++) for (let b = cen.length - 1; b > a; b--) if ((cen[a][0] - cen[b][0]) ** 2 + (cen[a][1] - cen[b][1]) ** 2 + (cen[a][2] - cen[b][2]) ** 2 < 220) cen.splice(b, 1);
    }
    const pal = cen.map(c => c.map(Math.round));
    const col = new Int32Array(N);
    for (let p = 0, i = 0; p < N; p++, i += 4) {
      let best = 0, bd = 1e9;
      for (let c = 0; c < pal.length; c++) { const d = (px[i] - pal[c][0]) ** 2 + (px[i + 1] - pal[c][1]) ** 2 + (px[i + 2] - pal[c][2]) ** 2; if (d < bd) { bd = d; best = c; } }
      col[p] = best;
    }
    return { col, pal };
  }

  async function generate(src, levelKey) {
    const ck = src.id + ':' + levelKey;
    if (cache.has(ck)) return cache.get(ck);
    const L = LEVELS[levelKey], photo = src.kind === 'photo';
    let col, pal, cell = L.cell, shades = L.shades, minComp = L.minComp;
    if (photo) { ({ col, pal } = await quantPhoto(src, L)); cell = L.pcell; shades = 1; minComp = L.pmin; }
    else {
      const scene = src.scene;
      const px = SCENES.render(scene, S).getContext('2d').getImageData(0, 0, S, S).data;
      pal = scene.palette.map(U.hexToRgb);
      col = new Int32Array(N);
      for (let p = 0, i = 0; p < N; p++, i += 4) {
        let best = 0, bd = 1e9;
        for (let c = 0; c < pal.length; c++) { const d = (px[i] - pal[c][0]) ** 2 + (px[i + 1] - pal[c][1]) ** 2 + (px[i + 2] - pal[c][2]) ** 2; if (d < bd) { bd = d; best = c; } }
        col[p] = best;
      }
    }
    // shapes = connected colour areas, specks removed
    let cc = components(col);
    const compColor = new Int32Array(cc.n);
    for (let p = 0; p < N; p++) compColor[cc.lab[p]] = col[p];
    absorb(cc.lab, cc.sizes, minComp);
    if (photo) {
      // also remove slivers too thin to tap
      const ed = edgeDist(cc.lab), mx = new Float32Array(cc.n), cnt = new Int32Array(cc.n);
      for (let p = 0; p < N; p++) { const c = cc.lab[p]; cnt[c]++; if (ed.dist[p] > mx[c]) mx[c] = ed.dist[p]; }
      const sizes2 = Array.from(cnt, (v, c) => (mx[c] < 3.2 ? 0 : v));
      absorb(cc.lab, sizes2, 1);
    }
    const comp = cc.lab, nComp = cc.n;
    let lab, nReg, regComp;
    if (cell) {
      // 3. subdivide with jittered voronoi mosaic
      const gw = Math.ceil(S / cell) + 1, r = U.rng(hash(ck));
      const sx = new Float32Array(gw * gw), sy = new Float32Array(gw * gw);
      for (let gy = 0; gy < gw; gy++) for (let gx = 0; gx < gw; gx++) { sx[gy * gw + gx] = (gx + 0.1 + 0.8 * r()) * cell; sy[gy * gw + gx] = (gy + 0.1 + 0.8 * r()) * cell; }
      const key = new Int32Array(N);
      for (let y = 0; y < S; y++) {
        const gy = (y / cell) | 0;
        for (let x = 0; x < S; x++) {
          const gx = (x / cell) | 0; let best = 0, bd = 1e12;
          for (let j = Math.max(0, gy - 1); j <= Math.min(gw - 1, gy + 1); j++) for (let i = Math.max(0, gx - 1); i <= Math.min(gw - 1, gx + 1); i++) {
            const id = j * gw + i, d = (x - sx[id]) ** 2 + (y - sy[id]) ** 2; if (d < bd) { bd = d; best = id; }
          }
          const p = y * S + x; key[p] = comp[p] * gw * gw + best;
        }
      }
      const c2 = components(key);
      const grp = new Int32Array(c2.n);
      for (let p = 0; p < N; p++) grp[c2.lab[p]] = comp[p];
      absorb(c2.lab, c2.sizes, photo ? L.pmin : L.minPiece, grp);
      lab = c2.lab; regComp = grp; nReg = c2.n;
    } else {
      lab = comp; nReg = nComp; regComp = new Int32Array(nComp).map((_, i) => i);
    }
    // 4. compact ids, stats
    const remap = new Int32Array(nReg).fill(-1); let R = 0;
    for (let p = 0; p < N; p++) { const l = lab[p]; if (remap[l] === -1) remap[l] = R++; }
    const label = new Int32Array(N);
    const area = new Int32Array(R), sumx = new Float64Array(R), sumy = new Float64Array(R), rcomp = new Int32Array(R);
    const bx0 = new Int32Array(R).fill(S), by0 = new Int32Array(R).fill(S), bx1 = new Int32Array(R), by1 = new Int32Array(R);
    for (let p = 0; p < N; p++) {
      const r = remap[lab[p]]; label[p] = r; const x = p % S, y = (p / S) | 0;
      area[r]++; sumx[r] += x; sumy[r] += y; rcomp[r] = regComp[lab[p]];
      if (x < bx0[r]) bx0[r] = x; if (x > bx1[r]) bx1[r] = x; if (y < by0[r]) by0[r] = y; if (y > by1[r]) by1[r] = y;
    }
    // 5. shading per shape: light from top-left
    const cbx0 = new Float32Array(nComp).fill(S), cby0 = new Float32Array(nComp).fill(S), cbx1 = new Float32Array(nComp), cby1 = new Float32Array(nComp), cpieces = new Int32Array(nComp);
    for (let r = 0; r < R; r++) { const c = rcomp[r]; cpieces[c]++; cbx0[c] = Math.min(cbx0[c], bx0[r]); cby0[c] = Math.min(cby0[c], by0[r]); cbx1[c] = Math.max(cbx1[c], bx1[r]); cby1[c] = Math.max(cby1[c], by1[r]); }
    const colorKeys = new Map(); const regKey = new Int32Array(R);
    const sr = U.rng(hash(ck + 's'));
    for (let r = 0; r < R; r++) {
      const c = rcomp[r], base = compColor[c];
      let lvl = 0;
      if (shades > 1 && cpieces[c] >= 4) {
        const cx = sumx[r] / area[r], cy = sumy[r] / area[r];
        const t = ((cx - cbx0[c]) / Math.max(1, cbx1[c] - cbx0[c]) * 0.45 + (cy - cby0[c]) / Math.max(1, cby1[c] - cby0[c]) * 0.55) + (sr() - 0.5) * 0.25;
        lvl = Math.max(0, Math.min(shades - 1, Math.floor(t * shades)));
        if (shades === 2) lvl = lvl ? 2 : 1; // base + dark
      } else if (shades > 1) lvl = 1;
      const key = base * 4 + lvl; regKey[r] = key; colorKeys.set(key, true);
    }
    const keys = [...colorKeys.keys()].sort((a, b) => a - b);
    const colors = keys.map(k => {
      const rgb = pal[k >> 2], lv = k & 3;
      const m = shades === 1 ? rgb : lv === 0 ? mix(rgb, 0.28, [255, 255, 255]) : lv === 2 ? mix(rgb, 0.2, [20, 10, 40]) : rgb;
      return U.rgbToHex(...m);
    });
    const kIndex = new Map(keys.map((k, i) => [k, i]));
    const regColor = new Int32Array(R);
    for (let r = 0; r < R; r++) regColor[r] = kIndex.get(regKey[r]);
    const { other, dist } = edgeDist(label);
    const nx = new Float32Array(R), ny = new Float32Array(R), nd = new Float32Array(R);
    for (let p = 0; p < N; p++) { const r = label[p]; if (dist[p] > nd[r]) { nd[r] = dist[p]; nx[r] = p % S + 0.5; ny[r] = ((p / S) | 0) + 0.5; } }
    const m = { S, R, label, other, regColor, colors, nx, ny, nd, area, bx0, by0, bx1, by1 };
    m.colorTotals = colors.map(() => 0);
    for (let r = 0; r < R; r++) m.colorTotals[regColor[r]]++;
    if (cache.size >= 2) cache.delete(cache.keys().next().value);
    cache.set(ck, m);
    return m;
  }

  // ---------- Picker ----------
  function progressKey(kid, id, lvl) { return `cbn:${kid}:${id}:${lvl}`; }

  const sceneSrc = sc => ({ id: sc.id, kind: 'scene', scene: sc, title: sc.title });
  const photoSrc = p => ({ id: p.id, kind: 'photo', dataUrl: p.dataUrl, title: p.title, lineart: !!p.lineart });
  // Built-in coloring pages (original line art made with ElevenLabs), tap to color
  const PAGES = [['robot-1', 'Robot planet'], ['ranger-1', 'Space ranger'], ['robot-2', 'Robot explorer'], ['ranger-2', 'Star ranger'],
    ['robot-3', 'Robot and rocket'], ['ranger-3', 'Armor hero'], ['robot-4', 'Rover day'], ['ranger-4', 'Galaxy guard']];
  const pageSrc = id => { const pg = PAGES.find(x => x[0] === id); return pg ? { id: 'page-' + pg[0], kind: 'page', dataUrl: 'pages/' + pg[0] + '.png', title: pg[1], lineart: true } : null; };
  const LIB = [
    ['Space', ['The Earth seen from Apollo 17.jpg', 'Aldrin Apollo 11.jpg', 'Saturn during Equinox.jpg', 'Jupiter and its shrunken Great Red Spot.jpg', 'Bruce McCandless II during EVA in 1984.jpg', 'Space Shuttle Columbia launching.jpg', 'Pillars of creation 2014 HST WFC3-UVIS full-res denoised.jpg']],
    ['Animals', ['Walking tiger female.jpg', 'Bald Eagle Portrait.jpg', 'Lion waiting in Namibia.jpg', 'Red eyed tree frog edit2.jpg', 'Great white shark south africa.jpg', 'Monarch In May.jpg', 'Tyrannosaurus Rex Holotype.jpg']],
    ['Heroes & history', ['Washington Crossing the Delaware by Emanuel Leutze, MMA-NYC, 1851.jpg', 'David - Napoleon crossing the Alps - Malmaison2.jpg', 'Tsunami by hokusai 19th century.jpg', 'Van Gogh - Starry Night - Google Art Project.jpg']],
    ['Nature', ['Grand Canyon view from Pima Point 2010.jpg', 'Matterhorn from Domhütte - 2.jpg', 'Sunflower sky backdrop.jpg', 'Aurora borealis above Lyngenfjorden, 2012 March.jpg']]
  ];
  const API = 'https://commons.wikimedia.org/w/api.php?origin=*&format=json&action=query&prop=imageinfo&iiprop=url&iiurlwidth=';
  const libCache = {};
  async function commons(query, width) {
    const r = await fetch(API + width + query); const j = await r.json();
    return Object.values((j.query && j.query.pages) || {}).filter(p => p.imageinfo && /\.(jpe?g|png)$/i.test(p.title))
      .map(p => ({ file: p.title, title: p.title.replace(/^File:/, '').replace(/\.[a-z]+$/i, '').slice(0, 30), thumb: p.imageinfo[0].thumburl, idx: p.index || 0 })).sort((a, b) => a.idx - b.idx);
  }
  function gate() {
    return new Promise(res => {
      const a = 6 + ((Math.random() * 4) | 0), b = 12 + ((Math.random() * 6) | 0);
      const inp = h('input', { type: 'number', inputmode: 'numeric', class: 'field', placeholder: '?' });
      const bg = h('div', { class: 'dialog-bg' }, h('div', { class: 'dialog' }, h('h2', null, 'Grown-ups only'), h('div', null, `What is ${a} × ${b}?`), inp,
        h('div', { class: 'acts' }, h('button', { class: 'pill', onclick: () => { bg.remove(); res(false); } }, 'Cancel'),
          h('button', { class: 'pill primary', onclick: () => { const ok = +inp.value === a * b; bg.remove(); if (!ok) U.toast('Not quite'); res(ok); } }, 'OK'))));
      document.body.append(bg); inp.focus();
    });
  }
  function ask(title, placeholder) {
    return new Promise(res => {
      const inp = h('input', { type: 'text', class: 'field', placeholder });
      const done = v => { bg.remove(); res(v); };
      const bg = h('div', { class: 'dialog-bg' }, h('div', { class: 'dialog' }, h('h2', null, title), inp,
        h('div', { class: 'acts' }, h('button', { class: 'pill', onclick: () => done(null) }, 'Cancel'), h('button', { class: 'pill primary', onclick: () => done(inp.value.trim()) }, 'Search'))));
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') done(inp.value.trim()); });
      document.body.append(bg); inp.focus();
    });
  }

  // Shared picture chooser pieces (also used by the Draw screen)
  async function addUpload() {
    const url = await U.pickFile(); if (!url) return null;
    try {
      const all = await U.pics.list(), n = all.filter(p => !p.credit).length + 1;
      if (FILL.isLineArt(await U.loadImage(url))) return await U.pics.add('Coloring page ' + n, await FILL.containJpeg(url), '', { lineart: true });
      return await U.pics.add('My picture ' + n, await U.squareJpeg(url, 900));
    }
    catch { U.toast('Could not open that picture'); return null; }
  }
  async function addFromLibrary(item) {
    const all = await U.pics.list(); const have = all.find(p => p.credit === item.file); if (have) return have;
    U.toast('Getting picture…');
    try {
      const big = await commons('&titles=' + encodeURIComponent(item.file), 960);
      return await U.pics.add(item.title, await U.squareJpeg(big[0].thumb, 900, true), item.file);
    } catch { U.toast('Could not get that picture'); return null; }
  }

  function picker(opts) {
    const kid = App.kid, choose = opts && opts.choose; // choose: callback(src) instead of playing
    let lvl = store.get('cbnLevel:' + kid.id, kid.id === 'addy' ? 'easy' : 'hard');
    let tab = store.get('cbnTab:' + kid.id, 'scenes'), results = null;
    const grid = h('div', { class: 'pics' }), diff = h('div', { class: 'diff' }), tabs = h('div', { class: 'tabs' });
    const open = src => { sfx.tap(); choose ? choose(src) : App.show(src.lineart ? FILL.play(src) : play(src, lvl)); };
    function drawDiff() {
      diff.innerHTML = ''; if (choose) return;
      for (const k in LEVELS) diff.append(h('button', { class: 'pill' + (k === lvl ? ' sel' : ''), onclick: () => { lvl = k; store.set('cbnLevel:' + kid.id, k); sfx.tap(); drawDiff(); drawGrid(); } }, LEVELS[k].label));
    }
    function drawTabs() {
      tabs.innerHTML = '';
      [['scenes', 'Pictures'], ['mine', 'My pictures'], ['lib', 'Photo library']].forEach(([k, l]) => tabs.append(h('button', { class: 'tab' + (k === tab ? ' sel' : ''), onclick: () => { tab = k; store.set('cbnTab:' + kid.id, k); sfx.tap(); drawTabs(); drawGrid(); } }, l)));
    }
    function card(src, img, onDel) {
      const pk = progressKey(kid.id, src.id, lvl), prog = choose || src.lineart ? null : store.get(pk, null), thumb = choose ? null : store.get(src.lineart ? FILL.thumbKey(kid.id, src.id) : 'thumb:' + pk, null);
      if (thumb) img = h('img', { src: thumb });
      const pct = prog ? Math.round(100 * (prog.count || 0) / (prog.total || 1)) : 0;
      const c = h('button', { class: 'pic', onclick: () => open(src) }, img, h('div', { class: 'name' }, src.title),
        choose || src.lineart ? null : h('div', { class: 'bar' }, h('i', { style: { width: pct + '%' } })),
        prog && prog.done ? h('div', { class: 'badge' }, 'Done') : null);
      if (onDel) c.append(h('span', { class: 'del', html: U.icon('close', 18), onclick: e => { e.stopPropagation(); onDel(); } }));
      return c;
    }
    const note = t => h('div', { class: 'empty', style: { gridColumn: '1/-1' } }, t);
    const section = t => h('div', { class: 'section', style: { gridColumn: '1/-1' } }, t);
    let token = 0;
    async function drawGrid() {
      const my = ++token; grid.innerHTML = '';
      if (tab === 'scenes') {
        const pages = () => { grid.append(section('Coloring pages')); for (const [id] of PAGES) { const src = pageSrc(id); grid.append(card(src, h('img', { src: src.dataUrl, class: 'page', loading: 'lazy' }))); } };
        if (kid.id !== 'addy') pages();
        if (kid.id !== 'addy') grid.append(section('Color by number'));
        for (const sc of SCENES.list) {
          const img = SCENES.render(sc, 240);
          const c = img.getContext('2d'), d = c.getImageData(0, 0, 240, 240);
          for (let i = 0; i < d.data.length; i += 4) { const g = (d.data[i] * .3 + d.data[i + 1] * .59 + d.data[i + 2] * .11); const v = 255 - (255 - g) * .35; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; }
          c.putImageData(d, 0, 0);
          grid.append(card(sceneSrc(sc), img));
        }
        if (kid.id === 'addy') pages();
      } else if (tab === 'mine') {
        grid.append(h('button', { class: 'pic add', onclick: async () => { const p = await addUpload(); if (p) open(photoSrc(p)); } }, h('div', { class: 'addbox', html: U.icon('plus', 64) }), h('div', { class: 'name' }, 'Add a picture')));
        const all = await U.pics.list(); if (my !== token) return;
        for (const p of all) grid.append(card(photoSrc(p), h('img', { src: p.dataUrl, class: 'ghost' }), async () => {
          if (await U.dialog('Remove this picture?', null, [{ label: 'Keep it', primary: true }, { label: 'Remove' }]) === 1) { await U.pics.del(p.id); drawGrid(); }
        }));
        if (!all.length) grid.append(note('Add any photo or saved image from this iPad and it becomes a color by number. Black and white coloring pages become tap to color.'));
      } else {
        grid.append(h('button', { class: 'pic add', onclick: async () => { if (!(await gate())) return; const q = await ask('Search free pictures', 'tiger, castle, rocket…'); if (!q) return; results = { q, items: null }; drawGrid(); } }, h('div', { class: 'addbox', html: U.icon('search', 64) }), h('div', { class: 'name' }, 'Search (grown-ups)')));
        const pick = async it => { const p = await addFromLibrary(it); if (p) open(photoSrc(p)); };
        const tile = it => h('button', { class: 'pic', onclick: () => pick(it) }, h('img', { src: it.thumb, loading: 'lazy' }), h('div', { class: 'name' }, it.title));
        try {
          if (results) {
            if (!results.items) results.items = await commons('&generator=search&gsrnamespace=6&gsrlimit=30&gsrsearch=' + encodeURIComponent(results.q + ' filetype:bitmap'), 330);
            if (my !== token) return;
            grid.append(section('Results for “' + results.q + '”'));
            results.items.forEach(it => grid.append(tile(it)));
            if (!results.items.length) grid.append(note('Nothing found. Try another word.'));
          }
          for (const [name, files] of LIB) {
            if (!libCache[name]) libCache[name] = await commons('&titles=' + encodeURIComponent(files.map(f => 'File:' + f).join('|')), 330);
            if (my !== token) return;
            if (libCache[name].length) { grid.append(section(name)); libCache[name].forEach(it => grid.append(tile(it))); }
          }
          grid.append(note('Photos come from Wikimedia Commons, a free picture library.'));
        } catch { if (my === token) grid.append(note('The photo library needs the internet, and only works in the installed app.')); }
      }
    }
    drawDiff(); drawTabs(); drawGrid();
    return h('div', { class: 'screen' },
      h('div', { class: 'topbar' }, U.ib(choose ? 'back' : 'home', () => (choose ? choose(null) : App.home())), h('h1', null, choose ? 'Pick a picture' : 'Color by Number')),
      tabs, diff, h('div', { class: 'scroll' }, grid));
  }

  // ---------- Play ----------
  function play(src, lvl) {
    const kid = App.kid, scene = src;
    const pkey = progressKey(kid.id, src.id, lvl);
    const stage = h('div', { class: 'cbn-stage' });
    const canvas = h('canvas'); stage.append(canvas);
    const loading = h('div', { class: 'loading' }, h('div', { class: 'spinner' }), 'Getting your picture ready…');
    stage.append(loading);
    const chip = h('div', { class: 'progress-chip' }, '0%');
    const palette = h('div', { class: 'palette' });
    const tools = h('div', { class: 'cbn-tools' },
      U.ib('search', () => hint()), U.ib('fit', () => fit(true)));
    stage.append(chip, tools);
    let alive = true;
    const stageCol = getComputedStyle(document.documentElement).getPropertyValue('--stage').trim() || '#e9e6f3';
    const root = h('div', { class: 'screen' },
      h('div', { class: 'topbar' }, U.ib('back', () => leave()), h('h1', null, scene.title)),
      h('div', { class: 'cbn' }, stage, palette));
    root.addEventListener('ks-leave', () => { if (alive) saveThumb(); alive = false; });

    let m, base, bctx, img, d32, filled, sel = 0, colorFilled, col32, count = 0;
    let view = { s: 1, tx: 0, ty: 0 }, vw = 0, vh = 0, dpr = 1, raf = 0;
    const swatches = [];

    function css32(hex) { const [r, g, b] = U.hexToRgb(hex); return (255 << 24) | (b << 16) | (g << 8) | r; }
    const LINE = css32('#9a988f'), HI_A = css32('#d6d2c6'), HI_B = css32('#e3dfd4');
    let unf32;

    function pixel(p) {
      const r = m.label[p], o = m.other[p];
      if (o >= 0 && !(filled[r] && filled[o])) return LINE;
      if (filled[r]) return col32[m.regColor[r]];
      if (m.regColor[r] === sel) { const x = p % S, y = (p / S) | 0; return ((x >> 3) + (y >> 3)) & 1 ? HI_A : HI_B; }
      return unf32[m.regColor[r]];
    }
    function renderAll() { for (let p = 0; p < N; p++) d32[p] = pixel(p); bctx.putImageData(img, 0, 0); }
    function renderRegion(r) {
      const x0 = Math.max(0, m.bx0[r] - 1), y0 = Math.max(0, m.by0[r] - 1), x1 = Math.min(S - 1, m.bx1[r] + 1), y1 = Math.min(S - 1, m.by1[r] + 1);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const p = y * S + x; if (m.label[p] === r || m.other[p] === r) d32[p] = pixel(p); }
      bctx.putImageData(img, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    }

    function minScale() { return Math.min(vw, vh) / S * 0.96; }
    function maxScale() { return minScale() * (lvl === 'easy' ? 4 : lvl === 'medium' ? 8 : 14); }
    function clampView() {
      view.s = Math.max(minScale() * 0.9, Math.min(maxScale(), view.s));
      const w = S * view.s, mg = 80;
      view.tx = w < vw ? Math.max(Math.min(view.tx, vw - w + mg), -mg) : Math.min(mg, Math.max(vw - w - mg, view.tx));
      view.ty = w < vh ? Math.max(Math.min(view.ty, vh - w + mg), -mg) : Math.min(mg, Math.max(vh - w - mg, view.ty));
    }
    function fit(anim) {
      const s = minScale();
      const target = { s, tx: (vw - S * s) / 2, ty: (vh - S * s) / 2 };
      anim ? animateTo(target) : (Object.assign(view, target), draw());
    }
    function animateTo(t) {
      const from = { ...view }, t0 = performance.now();
      (function step(now) {
        const k = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - k, 3);
        view.s = from.s + (t.s - from.s) * e; view.tx = from.tx + (t.tx - from.tx) * e; view.ty = from.ty + (t.ty - from.ty) * e;
        drawNow(); if (k < 1 && alive) requestAnimationFrame(step);
      })(t0);
    }
    function draw() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; drawNow(); }); }
    function drawNow() {
      if (!m || !alive) return;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = stageCol; ctx.fillRect(0, 0, vw, vh);
      ctx.save(); ctx.translate(view.tx, view.ty); ctx.scale(view.s, view.s);
      ctx.imageSmoothingEnabled = view.s * dpr < 2.5;
      ctx.shadowColor = 'rgba(43,35,80,.18)'; ctx.shadowBlur = 16;
      ctx.drawImage(base, 0, 0); ctx.restore();
      // numbers
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const s = view.s;
      for (let r = 0; r < m.R; r++) {
        if (filled[r]) continue;
        const rad = m.nd[r] * s; if (rad < 5.5) continue;
        const x = m.nx[r] * s + view.tx, y = m.ny[r] * s + view.ty;
        if (x < -30 || y < -30 || x > vw + 30 || y > vh + 30) continue;
        const fs = Math.min(rad * 1.25, 46);
        const n = String(m.regColor[r] + 1);
        ctx.font = `800 ${n.length > 1 ? fs * 0.82 : fs}px ui-rounded, system-ui, sans-serif`;
        ctx.fillStyle = m.regColor[r] === sel ? '#2a2c38' : '#7c7a74';
        ctx.fillText(n, x, y + fs * 0.04);
      }
    }

    function regionAt(cx, cy) {
      const ix = Math.floor((cx - view.tx) / view.s), iy = Math.floor((cy - view.ty) / view.s);
      if (ix < 0 || iy < 0 || ix >= S || iy >= S) return -1;
      return m.label[iy * S + ix];
    }
    // A fingertip is wide: if the exact point is a border or another color, take the nearest
    // unfilled space of the selected color within about a fingertip's radius
    function fillableAt(cx, cy, rad = 24) {
      const ok = r => r >= 0 && !filled[r] && m.regColor[r] === sel;
      const r0 = regionAt(cx, cy); if (ok(r0)) return r0;
      let best = -1, bd = 1e9;
      for (let dy = -rad; dy <= rad; dy += 2) for (let dx = -rad; dx <= rad; dx += 2) {
        const d = dx * dx + dy * dy; if (d > rad * rad || d >= bd) continue;
        const r = regionAt(cx + dx, cy + dy); if (ok(r)) { best = r; bd = d; }
      }
      return best;
    }
    function fillRegion(r) {
      if (r < 0 || filled[r] || m.regColor[r] !== sel) return false;
      filled[r] = 1; count++; colorFilled[sel]++;
      renderRegion(r); sfx.pop(); updateSwatch(sel); chip.textContent = Math.floor(100 * count / m.R) + '%';
      save();
      if (colorFilled[sel] === m.colorTotals[sel]) {
        sfx.ding();
        if (count === m.R) setTimeout(done, 350);
        else { const nxt = nextColor(sel); if (nxt >= 0) setTimeout(() => select(nxt), 300); }
      }
      draw();
      return true;
    }
    function nextColor(from) { for (let i = 1; i <= m.colors.length; i++) { const c = (from + i) % m.colors.length; if (colorFilled[c] < m.colorTotals[c]) return c; } return -1; }

    let saveT;
    function save() {
      clearTimeout(saveT);
      saveT = setTimeout(() => {
        const list = []; for (let r = 0; r < m.R; r++) if (filled[r]) list.push(r);
        store.set(pkey, { filled: list, count, total: m.R, done: count === m.R });
      }, 300);
    }
    function saveThumb() {
      if (!m) return;
      const t = document.createElement('canvas'); t.width = t.height = 240;
      t.getContext('2d').drawImage(base, 0, 0, 240, 240);
      store.set('thumb:' + pkey, t.toDataURL('image/jpeg', 0.75));
    }
    async function done() {
      saveThumb();
      const list = []; for (let r = 0; r < m.R; r++) list.push(r);
      store.set(pkey, { filled: list, count, total: m.R, done: true });
      fit(true);
      await U.art.add(kid.id, 'color', base.toDataURL('image/png'), scene.title);
      U.speak('Amazing! You finished ' + scene.title + '!');
      const i = await U.celebrate('You did it!', scene.title + ' is saved in your gallery', [{ label: 'More pictures', primary: true }, { label: 'Look at it' }]);
      if (i === 0) App.show(picker());
    }
    function leave() { saveThumb(); alive = false; App.show(picker()); }

    function select(c) {
      sel = c; sfx.tap();
      swatches.forEach((s, i) => s.classList.toggle('sel', i === c));
      swatches[c].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      renderAll(); draw();
    }
    function updateSwatch(c) {
      const sw = swatches[c], fr = colorFilled[c] / m.colorTotals[c];
      sw.querySelector('circle.p').setAttribute('stroke-dasharray', `${fr * 213.6} 999`);
      sw.querySelector('circle.p').style.opacity = fr > 0 ? 1 : 0;
      sw.classList.toggle('done', fr >= 1);
    }
    function buildPalette() {
      palette.innerHTML = '';
      m.colors.forEach((hex, i) => {
        const [r, g, b] = U.hexToRgb(hex), light = r * .3 + g * .59 + b * .11 > 150;
        const sw = h('button', { class: 'sw', style: { background: hex, color: light ? '#2a2c38' : '#fff' }, onclick: () => select(i) }, String(i + 1));
        sw.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 72 72"><circle cx="36" cy="36" r="34" fill="none" stroke="rgba(42,44,56,.10)" stroke-width="4"/><circle class="p" cx="36" cy="36" r="34" fill="none" stroke="#2fa59a" stroke-width="4" stroke-linecap="round" stroke-dasharray="0 999"/></svg>`);
        swatches.push(sw); palette.append(sw);
      });
    }
    function hint() {
      if (!m) return;
      let best = -1;
      const cx = (vw / 2 - view.tx) / view.s, cy = (vh / 2 - view.ty) / view.s; let bd = 1e18;
      for (let r = 0; r < m.R; r++) if (!filled[r] && m.regColor[r] === sel) { const d = (m.nx[r] - cx) ** 2 + (m.ny[r] - cy) ** 2; if (d < bd) { bd = d; best = r; } }
      if (best < 0) return;
      const s = Math.max(view.s, Math.min(maxScale(), 16 / Math.max(1, m.nd[best])));
      const t = { s, tx: vw / 2 - m.nx[best] * s, ty: vh / 2 - m.ny[best] * s };
      animateTo(t); sfx.tap();
      // flash
      let k = 0; const iv = setInterval(() => { if (!alive) return clearInterval(iv); const was = sel; sel = k % 2 ? was : -1; renderRegion(best); sel = was; if (++k > 5) { clearInterval(iv); renderRegion(best); } draw(); }, 140);
    }

    // Pointer handling
    const pts = new Map(); let mode = null, start = null, pinch0 = null;
    const at = e => U.local(e, canvas);
    canvas.addEventListener('pointerdown', e => {
      if (!m) return;
      canvas.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: at(e)[0], y: at(e)[1] });
      if (pts.size === 1) {
        start = { x: at(e)[0], y: at(e)[1], t: performance.now(), tx: view.tx, ty: view.ty };
        const r = fillableAt(at(e)[0], at(e)[1]);
        if (r >= 0) { mode = 'paint'; fillRegion(r); }
        else mode = 'pan';
      } else if (pts.size === 2) {
        mode = 'pinch';
        const [a, b] = [...pts.values()];
        pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, ...view };
      }
    });
    canvas.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: at(e)[0], y: at(e)[1] });
      if (mode === 'paint') fillRegion(fillableAt(at(e)[0], at(e)[1], 6));
      else if (mode === 'pan' && pts.size === 1) { view.tx = start.tx + at(e)[0] - start.x; view.ty = start.ty + at(e)[1] - start.y; clampView(); draw(); }
      else if (mode === 'pinch' && pts.size >= 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
        const s = Math.max(minScale() * 0.9, Math.min(maxScale(), pinch0.s * d / pinch0.d));
        const ix = (pinch0.cx - pinch0.tx) / pinch0.s, iy = (pinch0.cy - pinch0.ty) / pinch0.s;
        view.s = s; view.tx = cx - ix * s; view.ty = cy - iy * s; clampView(); draw();
      }
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (mode === 'pan' && pts.size === 0 && start && performance.now() - start.t < 350 && Math.hypot(at(e)[0] - start.x, at(e)[1] - start.y) < 12) {
        const r = regionAt(at(e)[0], at(e)[1]);
        if (r >= 0 && !filled[r]) {
          sfx.nope();
          const sw = swatches[m.regColor[r]];
          sw.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(0)' }], { duration: 400, iterations: 2 });
          sw.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      }
      if (pts.size === 0) mode = null;
      else if (pts.size === 1) { const p = [...pts.values()][0]; mode = 'pan'; start = { x: p.x, y: p.y, t: 0, tx: view.tx, ty: view.ty }; }
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', e => {
      e.preventDefault(); if (!m) return;
      const s = Math.max(minScale() * 0.9, Math.min(maxScale(), view.s * Math.exp(-e.deltaY * 0.002)));
      const ix = (at(e)[0] - view.tx) / view.s, iy = (at(e)[1] - view.ty) / view.s;
      view.s = s; view.tx = at(e)[0] - ix * s; view.ty = at(e)[1] - iy * s; clampView(); draw();
    }, { passive: false });

    function resize() {
      if (!alive) return window.removeEventListener('resize', resize);
      const r = U.fitCanvas(canvas); vw = r.w; vh = r.h; dpr = r.dpr;
      if (m) { clampView(); drawNow(); }
    }
    window.addEventListener('resize', resize);

    setTimeout(() => {
      resize();
      setTimeout(async () => {
        try { m = await generate(src, lvl); } catch (e) { console.error(e); U.toast('Could not open that picture'); return App.show(picker()); }
        if (!alive) return;
        base = document.createElement('canvas'); base.width = base.height = S;
        bctx = base.getContext('2d'); img = bctx.createImageData(S, S); d32 = new Uint32Array(img.data.buffer);
        col32 = m.colors.map(css32);
        unf32 = m.colors.map(hex => { const [r, g, b] = U.hexToRgb(hex); const v = Math.round(255 - (255 - (r * .3 + g * .59 + b * .11)) * 0.14); return (255 << 24) | (v << 16) | (v << 8) | v; });
        filled = new Uint8Array(m.R); colorFilled = m.colors.map(() => 0);
        const prog = store.get(pkey, null);
        if (prog && prog.total === m.R) for (const r of prog.filled) if (!filled[r]) { filled[r] = 1; count++; colorFilled[m.regColor[r]]++; }
        buildPalette();
        m.colors.forEach((_, i) => updateSwatch(i));
        chip.textContent = Math.floor(100 * count / m.R) + '%';
        const first = nextColor(m.colors.length - 1);
        sel = first < 0 ? 0 : first;
        swatches[sel].classList.add('sel');
        renderAll(); fit(false);
        loading.remove();
      }, 30);
    }, 30);
    return root;
  }

  return { picker, play, generate, LEVELS, sceneSrc, photoSrc, pageSrc, PAGES, S };
})();
