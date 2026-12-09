// Free drawing with an optional picture to trace (dotted outline or faint picture)
const DRAW = (() => {
  const { h, store, sfx } = U;
  const D = 1000;
  const INKS = ['#1b1b2f', '#ffffff', '#e63946', '#ff8a3d', '#ffd23f', '#2bb673', '#1e88e5', '#7c5cff', '#ff6fae', '#8b5a2b', '#6b7280', '#0f766e'];
  const SIZES = [5, 12, 26];
  const STYLES = [['dots', 'Dotted lines'], ['faint', 'Faint picture'], ['off', 'No guide']];

  function screen(newSrc) {
    const kid = App.kid, gkey = 'drawGuide:' + kid.id, dkey = 'draw:' + kid.id;
    let guide = store.get(gkey, null); // { id, kind, style }
    if (newSrc) { guide = { id: newSrc.id, kind: newSrc.kind, style: (guide && guide.style !== 'off' && guide.style) || 'dots' }; store.set(gkey, guide); }
    let ink = INKS[kid.id === 'addy' ? 8 : 6], size = SIZES[1], erasing = false, alive = true;
    const gC = h('canvas', { width: D, height: D }), dC = h('canvas', { width: D, height: D });
    const board = h('div', { class: 'draw-board' }, gC, dC);
    const stage = h('div', { class: 'draw-stage' }, board);
    const tools = h('div', { class: 'draw-tools' });
    const styleRow = h('div', { class: 'diff' });
    const ctx = dC.getContext('2d'), undo = [];

    function drawTools() {
      tools.innerHTML = '';
      const colors = h('div', { class: 'swatches' });
      INKS.forEach(c => colors.append(h('button', { class: 'crayon' + (!erasing && c === ink ? ' sel' : ''), style: { background: c }, onclick: () => { ink = c; erasing = false; sfx.tap(); drawTools(); } })));
      const sizes = h('div', { class: 'sizes' });
      SIZES.forEach(s => sizes.append(h('button', { class: 'size' + (s === size ? ' sel' : ''), onclick: () => { size = s; sfx.tap(); drawTools(); } }, h('i', { style: { width: s + 6 + 'px', height: s + 6 + 'px' } }))));
      tools.append(colors, sizes, U.ib('eraser', () => { erasing = !erasing; sfx.tap(); drawTools(); }, erasing ? 'on' : ''));
    }
    function drawStyles() {
      styleRow.innerHTML = '';
      styleRow.append(h('button', { class: 'pill primary', onclick: () => App.show(CBN.picker({ choose: src => App.show(screen(src)) })) }, guide ? 'Change picture' : 'Pick a picture to trace'));
      if (guide) STYLES.forEach(([k, l]) => styleRow.append(h('button', { class: 'pill' + (guide.style === k ? ' sel' : ''), onclick: () => { guide.style = k; store.set(gkey, guide); sfx.tap(); drawStyles(); drawGuide(); } }, l)));
    }
    async function guideSrc() {
      if (!guide) return null;
      if (guide.kind === 'scene') { const sc = SCENES.byId(guide.id); return sc ? CBN.sceneSrc(sc) : null; }
      if (guide.kind === 'page') return CBN.pageSrc(guide.id.replace(/^page-/, ''));
      const p = await U.pics.get(guide.id); return p ? CBN.photoSrc(p) : null;
    }
    async function drawGuide() {
      const g = gC.getContext('2d'); g.clearRect(0, 0, D, D);
      const src = await guideSrc(); if (!src || guide.style === 'off' || !alive) return;
      if (src.lineart) { // a coloring page: show its own lines, faint or perforated
        const im = await U.loadImage(src.dataUrl), t = document.createElement('canvas'); t.width = t.height = D;
        const tc = t.getContext('2d'); tc.drawImage(im, 0, 0, D, D);
        const id = tc.getImageData(0, 0, D, D), dd = id.data;
        const dots = guide.style !== 'faint', lum = new Uint8Array(D * D);
        for (let p = 0, i = 0; p < D * D; p++, i += 4) lum[p] = (dd[i] * 3 + dd[i + 1] * 6 + dd[i + 2]) / 10;
        for (let p = 0, i = 0; p < D * D; p++, i += 4) { dd[i] = 0x78; dd[i + 1] = 0x7e; dd[i + 2] = 0x98; dd[i + 3] = lum[p] < 150 ? (dots ? 45 : 100) : 0; }
        tc.putImageData(id, 0, 0); if (alive) g.drawImage(t, 0, 0);
        if (dots) { // perforations: small dots stepping along the lines
          g.fillStyle = '#7a8099'; const step = 5;
          for (let y = 0; y < D; y += step) for (let x = (y / step) % 2 ? 2 : 0; x < D; x += step) if (lum[y * D + x] < 120) { g.beginPath(); g.arc(x, y, 1.5, 0, 6.283); g.fill(); }
        }
        return;

      }
      if (guide.style === 'faint') {
        g.globalAlpha = 0.3;
        g.drawImage(src.kind === 'scene' ? SCENES.render(src.scene, D) : await U.loadImage(src.dataUrl), 0, 0, D, D);
        g.globalAlpha = 1;
      } else {
        const m = await CBN.generate(src, src.kind === 'photo' ? 'medium' : 'easy'), S = m.S;
        const t = document.createElement('canvas'); t.width = t.height = S;
        const tc = t.getContext('2d'), im = tc.createImageData(S, S), d32 = new Uint32Array(im.data.buffer);
        const dot = (255 << 24) | (0x98 << 16) | (0x7e << 8) | 0x78;
        for (let p = 0; p < S * S; p++) if (m.other[p] >= 0) { const x = p % S, y = (p / S) | 0; if ((((x + y) / 5) | 0) % 2 === 0) d32[p] = dot; }
        tc.putImageData(im, 0, 0);
        if (alive) g.drawImage(t, 0, 0, D, D);
      }
    }

    // strokes
    let last = null, mid = null, saveT;
    const pos = e => { const r = dC.getBoundingClientRect(); return [(e.clientX - r.left) * D / r.width, (e.clientY - r.top) * D / r.height]; };
    dC.addEventListener('pointerdown', e => {
      dC.setPointerCapture(e.pointerId);
      if (undo.length >= 6) undo.shift();
      undo.push(ctx.getImageData(0, 0, D, D));
      last = mid = pos(e);
      ctx.globalCompositeOperation = erasing ? 'destination-out' : 'source-over';
      ctx.strokeStyle = ctx.fillStyle = ink; ctx.lineWidth = erasing ? size * 2.4 : size; ctx.lineCap = ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.arc(last[0], last[1], ctx.lineWidth / 2, 0, 7); ctx.fill();
    });
    dC.addEventListener('pointermove', e => {
      if (!last) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (const ev of (evs.length ? evs : [e])) {
        const p = pos(ev), m2 = [(last[0] + p[0]) / 2, (last[1] + p[1]) / 2];
        ctx.beginPath(); ctx.moveTo(mid[0], mid[1]); ctx.quadraticCurveTo(last[0], last[1], m2[0], m2[1]); ctx.stroke();
        last = p; mid = m2;
      }
    });
    const end = () => { if (!last) return; last = null; ctx.globalCompositeOperation = 'source-over'; clearTimeout(saveT); saveT = setTimeout(persist, 500); };
    dC.addEventListener('pointerup', end); dC.addEventListener('pointercancel', end);
    function persist() { U.kv.set(dkey, dC.toDataURL('image/png')); }

    async function saveArt() {
      const out = document.createElement('canvas'); out.width = out.height = D;
      const o = out.getContext('2d'); o.fillStyle = '#fff'; o.fillRect(0, 0, D, D); o.drawImage(dC, 0, 0);
      await U.art.add(kid.id, 'drawing', out.toDataURL('image/jpeg', 0.9), 'Drawing');
      sfx.win(); U.confetti(1200); U.toast('Saved to your gallery!');
    }
    async function clearAll() {
      if (await U.dialog('Start a new drawing?', 'This clears the page.', [{ label: 'Keep it' }, { label: 'Clear', primary: true }]) !== 1) return;
      undo.push(ctx.getImageData(0, 0, D, D)); ctx.clearRect(0, 0, D, D); persist();
    }
    const root = h('div', { class: 'screen' },
      h('div', { class: 'topbar' }, U.ib('home', () => App.home()), h('h1', null, 'Draw'),
        U.ib('undo', () => { const s = undo.pop(); if (s) { ctx.putImageData(s, 0, 0); persist(); sfx.tap(); } }),
        U.ib('trash', clearAll), U.ib('save', saveArt)),
      styleRow, h('div', { class: 'draw-wrap' }, stage, tools));
    root.addEventListener('ks-leave', () => { alive = false; });
    drawTools(); drawStyles(); drawGuide();
    U.kv.get(dkey).then(async d => { if (d && alive) { try { ctx.drawImage(await U.loadImage(d), 0, 0, D, D); } catch {} } });
    return root;
  }
  return { screen };
})();
