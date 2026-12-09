// Sticker canvas with crayons
const STICKERS = (() => {
  const { h, store, sfx } = U;
  const CATS = {
    '🐶 Animals': ['🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🐨', '🦁', '🐯', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🦄', '🐝', '🦋', '🐞', '🐢', '🐙', '🐠', '🐳', '🦖', '🦕', '🐴', '🦒', '🐘'],
    '🌸 Nature': ['🌸', '🌻', '🌷', '🌹', '🌼', '🌳', '🌲', '🌴', '🍄', '🌵', '🍀', '🍁', '🌈', '☀️', '🌙', '⭐', '🌟', '☁️', '❄️', '⛄', '🔥', '💧', '🪨', '🌊'],
    '🍓 Food': ['🍎', '🍓', '🍌', '🍇', '🍉', '🍒', '🍑', '🥕', '🌽', '🍕', '🍔', '🌮', '🍩', '🍪', '🧁', '🎂', '🍦', '🍭', '🍫', '🥞'],
    '🎈 Fun': ['🎈', '🎁', '🎉', '👑', '💎', '🚀', '🚗', '🚒', '🚂', '✈️', '⛵', '🏰', '🏠', '⚽', '🏀', '🎨', '🎸', '🧸', '🪁', '🛝', '🎠', '🦸', '🧚', '🧜'],
    '😀 Faces': ['😀', '😍', '🥰', '😎', '🤩', '😜', '🥳', '😴', '🤗', '😺', '👻', '👽', '🤖', '💖', '💜', '💙', '💚', '💛', '🧡', '✨']
  };
  const BGS = {
    plain(c, w, hh) { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, hh); },
    meadow(c, w, hh) {
      c.fillStyle = '#a7dcff'; c.fillRect(0, 0, w, hh);
      c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(w * .85, hh * .15, Math.min(w, hh) * .08, 0, 7); c.fill();
      c.fillStyle = '#7ed36f'; c.beginPath(); c.ellipse(w * .25, hh * 1.05, w * .6, hh * .45, 0, 0, 7); c.fill();
      c.fillStyle = '#5fbf55'; c.beginPath(); c.ellipse(w * .85, hh * 1.1, w * .6, hh * .45, 0, 0, 7); c.fill();
    },
    beach(c, w, hh) {
      c.fillStyle = '#9ad8ff'; c.fillRect(0, 0, w, hh);
      c.fillStyle = '#2f8fe0'; c.fillRect(0, hh * .5, w, hh * .25);
      c.fillStyle = '#f5dc9a'; c.beginPath(); c.moveTo(0, hh * .72); c.quadraticCurveTo(w * .5, hh * .64, w, hh * .74); c.lineTo(w, hh); c.lineTo(0, hh); c.fill();
      c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(w * .15, hh * .15, Math.min(w, hh) * .08, 0, 7); c.fill();
    },
    space(c, w, hh) {
      c.fillStyle = '#1c1546'; c.fillRect(0, 0, w, hh);
      const r = U.rng(7); c.fillStyle = '#fff';
      for (let i = 0; i < 160; i++) { c.globalAlpha = .4 + r() * .6; c.beginPath(); c.arc(r() * w, r() * hh, r() * 2.2 + .6, 0, 7); c.fill(); }
      c.globalAlpha = 1;
    },
    ocean(c, w, hh) {
      const g = c.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, '#5cc4ff'); g.addColorStop(1, '#1a64c8');
      c.fillStyle = g; c.fillRect(0, 0, w, hh);
      c.fillStyle = '#f2d48c'; c.beginPath(); c.ellipse(w / 2, hh * 1.05, w * .7, hh * .18, 0, 0, 7); c.fill();
    },
    snow(c, w, hh) {
      c.fillStyle = '#cfe7ff'; c.fillRect(0, 0, w, hh);
      c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(w * .3, hh * 1.02, w * .7, hh * .3, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(w * .9, hh * 1.05, w * .5, hh * .3, 0, 0, 7); c.fill();
      const r = U.rng(3); for (let i = 0; i < 70; i++) { c.beginPath(); c.arc(r() * w, r() * hh * .8, r() * 4 + 2, 0, 7); c.fill(); }
    }
  };
  const BG_ICONS = { plain: '⬜', meadow: '🌳', beach: '🏖️', space: '🌌', ocean: '🌊', snow: '⛄' };
  const INKS = ['#2b2350', '#ff4d4d', '#ff8a3d', '#ffd23f', '#22c55e', '#2fa7ff', '#7c5cff', '#ff6fae', '#8b5a2b', '#ffffff'];

  function screen() {
    const kid = App.kid, saveKey = 'stickers:' + kid.id;
    const saved = store.get(saveKey, null);
    let bg = saved?.bg || 'meadow', items = saved?.items || [], mode = 'stick', ink = INKS[1], cat = Object.keys(CATS)[0];
    const stage = h('div', { class: 'stk-stage' });
    const bgC = h('canvas'), drC = h('canvas'), layer = h('div', { class: 'stk-layer' }), trash = h('div', { class: 'trash', html: U.icon('trash', 36) });
    stage.append(bgC, drC, layer, trash);
    const tray = h('div', { class: 'tray' });
    const modeBtn = h('button', { class: 'pill', onclick: () => { mode = mode === 'stick' ? 'draw' : 'stick'; sfx.tap(); drawTray(); modeBtn.textContent = mode === 'stick' ? 'Draw' : 'Stickers'; } }, 'Draw');
    const root = h('div', { class: 'screen' },
      h('div', { class: 'topbar' }, U.ib('home', () => { persist(); App.home(); }), h('h1', null, 'Stickers'),
        modeBtn,
        U.ib('trash', clearAll),
        U.ib('save', saveArt)),
      h('div', { class: 'stk-wrap' }, stage, tray));

    let W = 0, H = 0, dpr = 1, drawData = saved?.draw || null;
    function sizeAll() {
      const r1 = U.fitCanvas(bgC); U.fitCanvas(drC); W = r1.w; H = r1.h; dpr = r1.dpr;
      const c = bgC.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); BGS[bg](c, W, H);
      if (drawData) { const im = new Image(); im.onload = () => { const d = drC.getContext('2d'); d.setTransform(1, 0, 0, 1, 0, 0); d.drawImage(im, 0, 0, drC.width, drC.height); }; im.src = drawData; }
    }
    function drawTray() {
      tray.innerHTML = '';
      if (mode === 'stick') {
        for (const k in CATS) tray.append(h('button', { class: 'tab' + (k === cat ? ' sel' : ''), onclick: () => { cat = k; drawTray(); } }, k));
        for (const e of CATS[cat]) tray.append(h('button', { onclick: () => addSticker(e) }, e));
      } else {
        for (const c of INKS) tray.append(h('button', { style: { background: c, border: c === ink ? '5px solid #2b2350' : '0' }, onclick: () => { ink = c; drawTray(); } }));
        for (const b in BGS) tray.append(h('button', { onclick: () => { bg = b; sizeAll(); persist(); } }, BG_ICONS[b]));
      }
    }
    function place(it) { it.el.style.transform = `translate(${it.x}px, ${it.y}px) translate(-50%,-50%) rotate(${it.r}rad) scale(${it.s})`; }
    function mk(it) {
      it.el = h('div', { class: 'sticker' }, it.e); layer.append(it.el); place(it);
      it.el.addEventListener('pointerdown', ev => grab(ev, it));
      return it;
    }
    function addSticker(e) {
      sfx.pop();
      const it = mk({ e, x: W / 2 + (Math.random() - .5) * W * .4, y: H / 2 + (Math.random() - .5) * H * .4, s: 1.2, r: 0 });
      items.push(it); it.el.animate([{ transform: it.el.style.transform + ' scale(.2)' }, { transform: it.el.style.transform }], { duration: 250, easing: 'ease-out' });
      persist();
    }
    // gestures
    let g = null; const ptrs = new Map();
    function grab(ev, it) {
      if (mode !== 'stick') return;
      ev.stopPropagation(); layer.setPointerCapture(ev.pointerId);
      ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (!g || g.it !== it) {
        items.forEach(o => o.el.classList.remove('active'));
        it.el.classList.add('active'); layer.append(it.el); items = items.filter(o => o !== it).concat(it);
        g = { it };
      }
      startGesture();
    }
    function startGesture() {
      const p = [...ptrs.values()], it = g.it;
      g.base = { x: it.x, y: it.y, s: it.s, r: it.r };
      g.p0 = p.map(q => ({ ...q }));
      if (p.length >= 2) { g.d0 = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); g.a0 = Math.atan2(p[1].y - p[0].y, p[1].x - p[0].x); g.c0 = { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 }; }
      trash.classList.add('show');
    }
    layer.addEventListener('pointerdown', ev => {
      if (mode === 'draw') return startDraw(ev);
      if (g && ptrs.size === 1) { layer.setPointerCapture(ev.pointerId); ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); startGesture(); return; }
      items.forEach(o => o.el.classList.remove('active')); g = null;
    });
    function overTrash(x, y) { const r = trash.getBoundingClientRect(); return x > r.left - 20 && x < r.right + 20 && y > r.top - 20 && y < r.bottom + 20; }
    layer.addEventListener('pointermove', ev => {
      if (mode === 'draw') return moveDraw(ev);
      if (!g || !ptrs.has(ev.pointerId)) return;
      ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      const p = [...ptrs.values()], it = g.it, b = g.base;
      if (p.length === 1 && g.p0.length === 1) { it.x = b.x + p[0].x - g.p0[0].x; it.y = b.y + p[0].y - g.p0[0].y; trash.classList.toggle('hot', overTrash(ev.clientX, ev.clientY)); }
      else if (p.length >= 2 && g.d0) {
        const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), a = Math.atan2(p[1].y - p[0].y, p[1].x - p[0].x), c = { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 };
        it.s = Math.max(0.4, Math.min(6, b.s * d / g.d0)); it.r = b.r + a - g.a0; it.x = b.x + c.x - g.c0.x; it.y = b.y + c.y - g.c0.y;
      }
      place(it);
    });
    const end = ev => {
      if (mode === 'draw') return endDraw(ev);
      if (!ptrs.has(ev.pointerId)) return;
      ptrs.delete(ev.pointerId);
      if (g && ptrs.size === 0) {
        if (overTrash(ev.clientX, ev.clientY)) { g.it.el.remove(); items = items.filter(o => o !== g.it); sfx.nope(); g = null; }
        trash.classList.remove('show', 'hot'); persist();
      } else if (g) startGesture();
    };
    layer.addEventListener('pointerup', end); layer.addEventListener('pointercancel', end);

    // drawing
    let last = null;
    function loc(ev) { const r = layer.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }
    function startDraw(ev) { layer.setPointerCapture(ev.pointerId); last = loc(ev); moveDraw(ev); }
    function moveDraw(ev) {
      if (!last) return;
      const c = drC.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.strokeStyle = ink; c.lineWidth = 12; c.lineCap = 'round'; c.lineJoin = 'round';
      const q = loc(ev); c.beginPath(); c.moveTo(last[0], last[1]); c.lineTo(q[0], q[1]); c.stroke();
      last = q;
    }
    function endDraw() { if (last) { last = null; drawData = drC.toDataURL(); persist(); } }

    function persist() { store.set(saveKey, { bg, items: items.map(({ e, x, y, s, r }) => ({ e, x, y, s, r })), draw: drawData }); }
    async function clearAll() {
      const i = await U.dialog('Start over?', 'This clears your stickers and drawing.', [{ label: 'Keep it' }, { label: 'Clear', primary: true }]);
      if (i !== 1) return;
      items.forEach(o => o.el.remove()); items = []; drawData = null;
      drC.getContext('2d').clearRect(0, 0, drC.width, drC.height); persist();
    }
    async function saveArt() {
      const k = 2, out = document.createElement('canvas'); out.width = W * k; out.height = H * k;
      const c = out.getContext('2d'); c.scale(k, k); BGS[bg](c, W, H);
      c.drawImage(drC, 0, 0, W, H);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const it of items) { c.save(); c.translate(it.x, it.y); c.rotate(it.r); c.scale(it.s, it.s); c.font = '80px system-ui'; c.fillText(it.e, 0, 4); c.restore(); }
      await U.art.add(kid.id, 'stickers', out.toDataURL('image/jpeg', 0.9), 'Sticker picture');
      sfx.win(); U.confetti(1200); U.toast('Saved to your gallery!');
    }
    drawTray();
    setTimeout(() => { sizeAll(); items = items.map(mk); }, 30);
    const ro = () => { if (!document.body.contains(stage)) return window.removeEventListener('resize', ro); sizeAll(); };
    window.addEventListener('resize', ro);
    return root;
  }
  return { screen };
})();
