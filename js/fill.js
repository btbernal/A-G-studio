// Tap to color for line drawings (coloring pages): pick any color, tap a space, it fills inside the lines
const FILL = (() => {
  const { h, store, sfx } = U;
  const S = 1000;
  const INKS = ['#e8593a', '#f28b6c', '#f0b429', '#f6d36b', '#2fa59a', '#7cc3a5', '#3d7fbf', '#8fb7e0', '#a9c4d4', '#6c5fa7', '#b7a6dc', '#d98f7e',
    '#f2b7c6', '#8a5a3c', '#c8a27a', '#e7d3b3', '#3e7d4f', '#9bbf6a', '#5f6b7a', '#2f3445', '#9aa0a6', '#d9d9d9', '#ffffff', '#111318'];

  // Is this image a black-and-white drawing?
  function isLineArt(im) {
    const n = 160, c = document.createElement('canvas'); c.width = c.height = n;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, n, n);
    const s = Math.min(n / im.naturalWidth, n / im.naturalHeight); x.drawImage(im, (n - im.naturalWidth * s) / 2, (n - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s);
    const d = x.getImageData(0, 0, n, n).data; let white = 0, dark = 0, gray = 0, color = 0;
    for (let i = 0; i < d.length; i += 4) {
      const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]), l = (d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 10;
      if (mx - mn > 40) color++; else if (l > 215) white++; else if (l < 100) dark++; else gray++;
    }
    const t = n * n;
    return color / t < 0.04 && white / t > 0.45 && dark / t > 0.015 && gray / t < 0.25;
  }
  // Fit the whole drawing on a white square, never cropping it
  async function containJpeg(url, size = 1000) {
    const im = await U.loadImage(url), c = document.createElement('canvas'); c.width = c.height = size;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, size, size);
    const s = Math.min(size * .96 / im.naturalWidth, size * .96 / im.naturalHeight), w = im.naturalWidth * s, hh = im.naturalHeight * s;
    x.imageSmoothingQuality = 'high'; x.drawImage(im, (size - w) / 2, (size - hh) / 2, w, hh);
    return c.toDataURL('image/jpeg', 0.9);
  }

  // Label the white spaces between lines
  const cache = new Map();
  async function analyse(src) {
    if (cache.has(src.id)) return cache.get(src.id);
    const im = await U.loadImage(src.dataUrl), c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, S, S); x.drawImage(im, 0, 0, S, S);
    const d = x.getImageData(0, 0, S, S).data, N = S * S, lum = new Uint8Array(N), lab = new Int32Array(N).fill(-1);
    for (let p = 0, i = 0; p < N; p++, i += 4) lum[p] = (d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 10;
    const stack = new Int32Array(N); let R = 0; const sizes = [];
    for (let p = 0; p < N; p++) {
      if (lab[p] !== -1 || lum[p] < 150) continue;
      let sp = 0, cnt = 0; stack[sp++] = p; lab[p] = R;
      while (sp) {
        const q = stack[--sp]; cnt++; const qx = q % S;
        if (qx > 0 && lab[q - 1] === -1 && lum[q - 1] >= 150) { lab[q - 1] = R; stack[sp++] = q - 1; }
        if (qx < S - 1 && lab[q + 1] === -1 && lum[q + 1] >= 150) { lab[q + 1] = R; stack[sp++] = q + 1; }
        if (q >= S && lab[q - S] === -1 && lum[q - S] >= 150) { lab[q - S] = R; stack[sp++] = q - S; }
        if (q < N - S && lab[q + S] === -1 && lum[q + S] >= 150) { lab[q + S] = R; stack[sp++] = q + S; }
      }
      sizes.push(cnt); R++;
    }
    // soft edge pixels (anti-aliased line edges) join the nearest space so colour reaches the line
    for (let pass = 0; pass < 3; pass++) for (let p = 0; p < N; p++) {
      if (lab[p] !== -1 || lum[p] < 60) continue;
      const qx = p % S, nb = [qx > 0 ? p - 1 : -1, qx < S - 1 ? p + 1 : -1, p - S, p + S];
      for (const q of nb) if (q >= 0 && q < N && lab[q] >= 0 && lum[q] >= 150) { lab[p] = lab[q]; break; }
    }
    const m = { lum, lab, R, sizes, base: d };
    cache.clear(); cache.set(src.id, m); return m;
  }

  function play(src) {
    const kid = App.kid, key = 'fill:' + kid.id + ':' + src.id;
    const stage = h('div', { class: 'cbn-stage' }), view = h('canvas'); stage.append(view);
    const loading = h('div', { class: 'loading' }, 'Getting your page ready…'); stage.append(loading);
    let m = null, fills = null, ink = store.get('fillInk:' + kid.id, 0), undo = [], alive = true;
    const off = document.createElement('canvas'); off.width = off.height = S;
    const octx = off.getContext('2d'); let img, d32;
    const rgb = INKS.map(U.hexToRgb);
    function pix(p) {
      const r = m.lab[p], l = m.lum[p] / 255;
      if (r < 0 || !fills[r]) { const i = p * 4; return (255 << 24) | (m.base[i + 2] << 16) | (m.base[i + 1] << 8) | m.base[i]; }
      const c = rgb[fills[r] - 1], k = Math.min(1, l * 1.04);
      return (255 << 24) | ((c[2] * k) << 16) | ((c[1] * k) << 8) | (c[0] * k);
    }
    function renderAll() { for (let p = 0; p < S * S; p++) d32[p] = pix(p); octx.putImageData(img, 0, 0); }
    function renderRegion(r) {
      let x0 = S, y0 = S, x1 = 0, y1 = 0;
      for (let p = 0; p < S * S; p++) if (m.lab[p] === r) { d32[p] = pix(p); const x = p % S, y = (p / S) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 >= x0) octx.putImageData(img, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    }
    // view: scale + offset, pinch and pan
    let vw = 0, vh = 0, dpr = 1, sc = 1, ox = 0, oy = 0;
    const minS = () => Math.min(vw, vh) / S * 0.96;
    function fit() { sc = minS(); ox = (vw - S * sc) / 2; oy = (vh - S * sc) / 2; draw(); }
    function clamp() { sc = Math.max(minS(), Math.min(minS() * 10, sc)); const w = S * sc; ox = w <= vw ? (vw - w) / 2 : Math.min(0, Math.max(vw - w, ox)); oy = w <= vh ? (vh - w) / 2 : Math.min(0, Math.max(vh - w, oy)); }
    let raf = 0;
    function draw() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; const c = view.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, vw, vh); c.imageSmoothingEnabled = sc < 2; c.drawImage(off, ox, oy, S * sc, S * sc); }); }
    function resize() { const r = stage.getBoundingClientRect(); if (!r.width) return; vw = r.width; vh = r.height; dpr = Math.min(2, devicePixelRatio || 1); view.width = vw * dpr; view.height = vh * dpr; fit(); }
    const pts = new Map(); let gest = null, moved = false, downT = 0;
    const at = e => U.local(e, view);
    let tapAt = null;
    view.addEventListener('pointerdown', e => {
      const [ex, ey] = at(e);
      view.setPointerCapture(e.pointerId); pts.set(e.pointerId, [ex, ey]);
      if (pts.size === 1) { moved = false; downT = Date.now(); tapAt = [ex, ey]; gest = { x: ex, y: ey, ox, oy }; }
      else if (pts.size === 2) { const [a, b] = [...pts.values()]; gest = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, sc, ox, oy }; moved = true; }
    });
    view.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [at(e)[0], at(e)[1]]);
      if (pts.size === 1 && gest && gest.x !== undefined) {
        const dx = at(e)[0] - gest.x, dy = at(e)[1] - gest.y; if (Math.hypot(dx, dy) > 10) moved = true;
        if (moved) { ox = gest.ox + dx; oy = gest.oy + dy; clamp(); draw(); }
      } else if (pts.size === 2 && gest && gest.d) {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
        const ns = Math.max(minS(), Math.min(minS() * 10, gest.sc * d / gest.d)), ix = (gest.cx - gest.ox) / gest.sc, iy = (gest.cy - gest.oy) / gest.sc;
        sc = ns; ox = cx - ix * ns; oy = cy - iy * ns; clamp(); draw();
      }
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId);
      if (pts.size === 0) { if (!moved && Date.now() - downT < 600 && tapAt) tap(tapAt[0], tapAt[1]); gest = null; }
      else if (pts.size === 1) { const [p] = [...pts.values()]; gest = { x: p[0], y: p[1], ox, oy }; }
    };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    view.addEventListener('wheel', e => { e.preventDefault(); const ns = Math.max(minS(), Math.min(minS() * 10, sc * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); const ix = (at(e)[0] - ox) / sc, iy = (at(e)[1] - oy) / sc; sc = ns; ox = at(e)[0] - ix * ns; oy = at(e)[1] - iy * ns; clamp(); draw(); }, { passive: false });

    function tap(x, y) {
      if (!m) return;
      const ix = Math.floor((x - ox) / sc), iy = Math.floor((y - oy) / sc); if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
      let r = m.lab[iy * S + ix];
      if (r < 0) { // tapped on a line: use the nearest space
        let best = 1e9; const rad = Math.max(2, Math.min(12, Math.round(12 / sc))); // about 12 screen px, whatever the zoom
        for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) { const qx = ix + dx, qy = iy + dy; if (qx < 0 || qy < 0 || qx >= S || qy >= S) continue; const q = m.lab[qy * S + qx]; if (q >= 0 && dx * dx + dy * dy < best) { best = dx * dx + dy * dy; r = q; } }
        if (r < 0) return;
      }
      const nv = ink + 1; if (fills[r] === nv) return;
      undo.push([r, fills[r]]); if (undo.length > 60) undo.shift();
      fills[r] = nv; renderRegion(r); draw(); sfx.pop ? sfx.pop() : sfx.tap(); save();
    }
    let st = 0;
    function save() { clearTimeout(st); st = setTimeout(() => { U.kv.set(key, Array.from(fills)); saveThumb(); }, 400); }
    function saveThumb() { try { const t = document.createElement('canvas'); t.width = t.height = 240; t.getContext('2d').drawImage(off, 0, 0, 240, 240); store.set('thumb:' + key, t.toDataURL('image/jpeg', .7)); } catch { } }

    const pal = h('div', { class: 'fill-pal' });
    function drawPal() {
      pal.innerHTML = '';
      INKS.forEach((c, i) => pal.append(h('button', { class: 'crayon' + (i === ink ? ' sel' : ''), style: { background: c }, onclick: () => { ink = i; store.set('fillInk:' + kid.id, i); sfx.tap(); drawPal(); } })));
    }
    drawPal();
    const bar = h('div', { class: 'topbar' },
      U.ib('back', () => { alive = false; saveThumb(); App.show(CBN.picker()); }),
      h('h1', null, src.title),
      U.ib('undo', () => { const u = undo.pop(); if (!u || !m) return; fills[u[0]] = u[1]; renderRegion(u[0]); draw(); save(); }),
      U.ib('fit', fit),
      U.ib('save', async () => { if (!m) return; await U.art.add(kid.id, 'color', off.toDataURL('image/jpeg', .9), src.title); U.toast('Saved to your gallery'); sfx.ding(); }));
    const el = h('div', { class: 'screen' }, bar, h('div', { class: 'fill-wrap' }, stage, pal));
    el.addEventListener('ks-leave', () => { alive = false; removeEventListener('resize', resize); });
    addEventListener('resize', resize);
    (async () => {
      m = await analyse(src); if (!alive) return;
      const saved = await U.kv.get(key);
      fills = new Uint8Array(m.R); if (saved && saved.length === m.R) fills.set(saved);
      img = octx.createImageData(S, S); d32 = new Uint32Array(img.data.buffer); renderAll();
      loading.remove(); requestAnimationFrame(resize);
    })();
    return el;
  }

  return { play, isLineArt, containJpeg, thumbKey: (kid, id) => 'thumb:fill:' + kid + ':' + id };
})();
