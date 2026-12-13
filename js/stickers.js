// Sticker canvas with crayons
const STICKERS = (() => {
  const { h, store, sfx } = U;
  // Sticker topics: short labels, shown as tabs over a grid of stickers
  const CATS = {
    Animals: ['🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🐨', '🦁', '🐯', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🦉', '🦄', '🐴', '🦒', '🐘', '🦓', '🐢', '🦖', '🦕', '🐝', '🦋', '🐞', '🐌', '🐿️'],
    Sea: ['🐠', '🐟', '🐡', '🐬', '🐳', '🐋', '🦈', '🐙', '🦑', '🦀', '🦞', '🦐', '🐚', '🦭', '🐢', '🪸', '🧜', '⛵', '🚤', '🏄', '🏊', '🌊', '⛱️', '🪣', '🏐', '🕶️', '🩴'],
    Nature: ['🌸', '🌻', '🌷', '🌹', '🌼', '💐', '🌳', '🌲', '🌴', '🌵', '🍄', '🍀', '🍁', '🍂', '🌿', '🪨', '🌈', '☀️', '🌤️', '☁️', '🌧️', '⚡', '❄️', '⛄', '🔥', '💧'],
    Space: ['🚀', '🛸', '🪐', '🌍', '🌎', '🌙', '🌕', '⭐', '🌟', '💫', '☄️', '✨', '🛰️', '🔭', '👩‍🚀', '👨‍🚀', '👽', '👾', '🤖', '🌌'],
    Food: ['🍎', '🍓', '🍌', '🍇', '🍉', '🍒', '🍑', '🍍', '🥕', '🌽', '🥦', '🍕', '🍔', '🌭', '🌮', '🍟', '🥞', '🧇', '🥨', '🧀', '🥚', '🥛', '🧃', '🥤'],
    Treats: ['🍦', '🍨', '🍧', '🧁', '🍰', '🎂', '🍩', '🍪', '🍫', '🍬', '🍭', '🍮', '🍯', '🧋', '🥄', '🧑‍🍳'],
    Go: ['🚗', '🚕', '🚙', '🚌', '🚓', '🚑', '🚒', '🚜', '🏎️', '🚲', '🛴', '🛵', '🏍️', '🚂', '🚁', '✈️', '🚀', '⛵', '🚢', '🎈'],
    Play: ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🪁', '🛝', '🎠', '🎡', '🧸', '🪀', '🎨', '🎸', '🥁', '🎹', '🎮', '🧩', '🎁', '🎉', '🏰', '🏠', '⛺'],
    'Dress up': ['👑', '💎', '💍', '🎀', '👗', '👕', '👖', '👟', '👠', '🥿', '👜', '🎒', '🧢', '👒', '🎩', '🕶️', '🧦', '🧣', '🧤', '🛍️', '🛒', '🪞'],
    Faces: ['😀', '😂', '😍', '🥰', '😎', '🤩', '😜', '🥳', '😴', '🤗', '😮', '🤠', '🦸', '🧚', '🧙', '👻', '🎃', '😺', '💖', '💜', '💙', '💚', '💛', '🧡']
  };
  const CAT_ICON = { Animals: '🐶', Sea: '🐠', Nature: '🌸', Space: '🚀', Food: '🍓', Treats: '🍦', Go: '🚗', Play: '⚽', 'Dress up': '👑', Faces: '😀' };
  // Scenes, drawn flat in the app's calm palette
  const P = { coral: '#e8593a', mustard: '#f0b429', teal: '#2fa59a', blue: '#3d7fbf', ink: '#2f3445', mist: '#a9c4d4', rose: '#d98f7e', paper: '#f4f1ea' };
  const rr = (c, x, y, w, hh, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const sky = (c, w, hh, a, b) => { const g = c.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, hh); };
  const cloud = (c, x, y, s) => { c.fillStyle = '#fff'; rr(c, x, y + 20 * s, 150 * s, 40 * s, 20 * s); c.fill(); c.beginPath(); c.arc(x + 55 * s, y + 24 * s, 28 * s, 0, 7); c.arc(x + 96 * s, y + 20 * s, 34 * s, 0, 7); c.fill(); };
  const awning = (c, x, y, w, hh, col, n) => {
    const sw = w / n;
    for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#fff' : col; c.fillRect(x + i * sw, y, sw, hh); c.beginPath(); c.arc(x + i * sw + sw / 2, y + hh, sw / 2, 0, Math.PI); c.fill(); }
  };
  const SCENES = [
    { id: 'meadow', name: 'Meadow', cat: 'Nature', draw(c, w, hh) {
      const m = Math.min(w, hh);
      sky(c, w, hh, '#cfe3ee', '#eef3ef');
      c.fillStyle = P.mustard; c.beginPath(); c.arc(w * .84, hh * .17, m * .08, 0, 7); c.fill();
      cloud(c, w * .12, hh * .1, m / 700); cloud(c, w * .5, hh * .2, m / 1000);
      c.fillStyle = '#b9d7b0'; c.beginPath(); c.ellipse(w * .25, hh * 1.05, w * .6, hh * .42, 0, 0, 7); c.fill();
      c.fillStyle = '#8fc196'; c.beginPath(); c.ellipse(w * .85, hh * 1.1, w * .6, hh * .42, 0, 0, 7); c.fill();
    } },
    { id: 'beach', name: 'Beach', cat: 'Sea', draw(c, w, hh) {
      const m = Math.min(w, hh);
      sky(c, w, hh * .5, '#cde6f0', '#eef5f3');
      c.fillStyle = P.mustard; c.beginPath(); c.arc(w * .16, hh * .16, m * .08, 0, 7); c.fill();
      cloud(c, w * .55, hh * .08, m / 800);
      c.fillStyle = '#6fb6c9'; c.fillRect(0, hh * .46, w, hh * .2);
      c.fillStyle = P.teal; c.fillRect(0, hh * .46, w, hh * .04);
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = Math.max(2, m * .006); c.lineCap = 'round';
      for (let row = 0; row < 3; row++) for (let x = (row % 2) * 40; x < w; x += 110) { const y = hh * (.53 + row * .04); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 15, y - 8, x + 30, y); c.stroke(); }
      c.fillStyle = '#efdcb4'; c.beginPath(); c.moveTo(0, hh * .66); c.quadraticCurveTo(w * .5, hh * .58, w, hh * .68); c.lineTo(w, hh); c.lineTo(0, hh); c.fill();
      c.fillStyle = '#fff'; c.globalAlpha = .55; c.beginPath(); c.moveTo(0, hh * .66); c.quadraticCurveTo(w * .5, hh * .58, w, hh * .68); c.lineTo(w, hh * .695); c.quadraticCurveTo(w * .5, hh * .605, 0, hh * .675); c.fill(); c.globalAlpha = 1;
      // umbrella
      const ux = w * .8, uy = hh * .66, ur = m * .13;
      c.strokeStyle = P.ink; c.lineWidth = Math.max(3, m * .008); c.beginPath(); c.moveTo(ux, uy - ur * .9); c.lineTo(ux + ur * .1, uy + ur * .9); c.stroke();
      for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#fff' : P.coral; c.beginPath(); c.moveTo(ux, uy - ur * .9); c.arc(ux, uy - ur * .9, ur, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4); c.closePath(); c.fill(); }
      c.fillStyle = '#e2cb9e'; for (const [x, y] of [[.2, .82], [.45, .9], [.62, .78], [.3, .95]]) { c.beginPath(); c.ellipse(w * x, hh * y, m * .012, m * .006, 0, 0, 7); c.fill(); }
    } },
    { id: 'space', name: 'Space', cat: 'Space', draw(c, w, hh) {
      const m = Math.min(w, hh);
      sky(c, w, hh, '#1c2232', '#2f3445');
      const r = U.rng(7); c.fillStyle = '#fff';
      for (let i = 0; i < 140; i++) { c.globalAlpha = .3 + r() * .7; c.beginPath(); c.arc(r() * w, r() * hh, r() * 1.8 + .5, 0, 7); c.fill(); }
      c.globalAlpha = 1;
      // ringed planet
      const px = w * .78, py = hh * .3, pr = m * .12;
      c.strokeStyle = P.mustard; c.lineWidth = m * .018; c.beginPath(); c.ellipse(px, py, pr * 1.8, pr * .45, -.3, Math.PI, 2 * Math.PI); c.stroke();
      c.fillStyle = P.coral; c.beginPath(); c.arc(px, py, pr, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(px - pr * .2, py - pr * .2, pr * .7, pr * .25, -.3, 0, 7); c.fill();
      c.strokeStyle = P.mustard; c.beginPath(); c.ellipse(px, py, pr * 1.8, pr * .45, -.3, 0, Math.PI); c.stroke();
      // small blue planet and moon
      c.fillStyle = P.blue; c.beginPath(); c.arc(w * .15, hh * .22, m * .05, 0, 7); c.fill();
      c.fillStyle = P.teal; c.beginPath(); c.arc(w * .14, hh * .21, m * .022, 0, 7); c.fill();
      // moon ground
      c.fillStyle = '#d9d5cb'; c.beginPath(); c.ellipse(w * .5, hh * 1.12, w * .85, hh * .32, 0, 0, 7); c.fill();
      c.fillStyle = '#c4bfb3'; for (const [x, y, s] of [[.2, .9, .05], [.55, .86, .035], [.75, .95, .06], [.4, .97, .03]]) { c.beginPath(); c.ellipse(w * x, hh * y, m * s, m * s * .4, 0, 0, 7); c.fill(); }
    } },
    { id: 'icecream', name: 'Ice cream shop', cat: 'Treats', draw(c, w, hh) {
      const m = Math.min(w, hh);
      c.fillStyle = '#f7e6e1'; c.fillRect(0, 0, w, hh);
      c.fillStyle = '#f1d6cf'; for (let x = 0; x < w; x += m * .09) c.fillRect(x, 0, m * .045, hh * .62);
      awning(c, 0, 0, w, hh * .08, P.coral, Math.max(8, Math.round(w / (m * .09))));
      // menu board
      const bx = w * .3, by = hh * .16, bw = w * .4, bh = hh * .2;
      c.fillStyle = P.ink; rr(c, bx, by, bw, bh, m * .02); c.fill();
      c.fillStyle = P.paper; c.font = `700 ${m * .045}px ui-rounded, system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Ice Cream', bx + bw / 2, by + bh * .35);
      const dots = ['#f3b6a8', '#f6e3a4', '#b9dccf', '#c9b29c', '#f4f1ea'];
      dots.forEach((d, i) => { c.fillStyle = d; c.beginPath(); c.arc(bx + bw * (.18 + i * .16), by + bh * .72, m * .018, 0, 7); c.fill(); });
      // shelf with jars
      c.fillStyle = '#c9a98a'; c.fillRect(w * .06, hh * .44, w * .2, hh * .015); c.fillRect(w * .74, hh * .44, w * .2, hh * .015);
      [[.09, P.rose], [.15, P.mustard], [.21, P.teal], [.77, P.mist], [.83, P.coral], [.89, P.mustard]].forEach(([x, col]) => { c.fillStyle = 'rgba(255,255,255,.7)'; rr(c, w * x - m * .025, hh * .44 - m * .07, m * .05, m * .07, m * .01); c.fill(); c.fillStyle = col; c.fillRect(w * x - m * .02, hh * .44 - m * .035, m * .04, m * .03); });
      // counter
      c.fillStyle = '#bfe0d3'; c.fillRect(0, hh * .62, w, hh * .38);
      c.fillStyle = '#fff'; c.fillRect(0, hh * .6, w, hh * .035);
      c.fillStyle = '#a9d3c3'; for (let x = m * .02; x < w; x += m * .12) { rr(c, x, hh * .68, m * .09, hh * .26, m * .02); c.fill(); }
      // checker floor edge
      c.fillStyle = P.ink; c.globalAlpha = .08; c.fillRect(0, hh * .96, w, hh * .04); c.globalAlpha = 1;
    } },
    { id: 'mall', name: 'Shopping mall', cat: 'Dress up', draw(c, w, hh) {
      const m = Math.min(w, hh);
      c.fillStyle = '#eeebe4'; c.fillRect(0, 0, w, hh);
      // skylight
      c.fillStyle = '#d7e6ee'; c.fillRect(w * .1, 0, w * .8, hh * .07);
      c.strokeStyle = '#eeebe4'; c.lineWidth = m * .008; for (let x = w * .1; x <= w * .9; x += w * .1) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, hh * .07); c.stroke(); }
      // three shops
      const cols = [P.coral, P.teal, P.mustard], names = ['Toys', 'Shoes', 'Dresses'];
      const sw = w / 3;
      for (let i = 0; i < 3; i++) {
        const x = i * sw + sw * .06, ww = sw * .88, top = hh * .14;
        c.fillStyle = '#fff'; rr(c, x, top, ww, hh * .54, m * .015); c.fill();
        c.fillStyle = cols[i]; rr(c, x, top, ww, hh * .09, m * .015); c.fill();
        c.fillStyle = '#fff'; c.font = `700 ${m * .04}px ui-rounded, system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(names[i], x + ww / 2, top + hh * .047);
        awning(c, x, top + hh * .09, ww, hh * .04, cols[i], 6);
        c.fillStyle = '#dcebf1'; c.fillRect(x + ww * .08, top + hh * .17, ww * .52, hh * .3);
        c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.moveTo(x + ww * .15, top + hh * .47); c.lineTo(x + ww * .3, top + hh * .17); c.lineTo(x + ww * .38, top + hh * .17); c.lineTo(x + ww * .23, top + hh * .47); c.fill();
        c.fillStyle = '#c9b8a6'; c.fillRect(x + ww * .66, top + hh * .2, ww * .26, hh * .34);
        c.fillStyle = P.ink; c.beginPath(); c.arc(x + ww * .7, top + hh * .37, m * .006, 0, 7); c.fill();
      }
      // floor
      c.fillStyle = '#e2ddd3'; c.fillRect(0, hh * .68, w, hh * .32);
      c.strokeStyle = '#d4cec2'; c.lineWidth = 2;
      for (let x = -w; x < w * 2; x += m * .14) { c.beginPath(); c.moveTo(w / 2 + (x - w / 2) * .35, hh * .68); c.lineTo(x, hh); c.stroke(); }
      for (const y of [.74, .82, .92]) { c.beginPath(); c.moveTo(0, hh * y); c.lineTo(w, hh * y); c.stroke(); }
      // planters
      for (const x of [.04, .96]) { c.fillStyle = P.ink; c.globalAlpha = .85; rr(c, w * x - m * .04, hh * .6, m * .08, m * .09, m * .01); c.fill(); c.globalAlpha = 1; c.fillStyle = '#8fc196'; c.beginPath(); c.arc(w * x, hh * .58, m * .06, 0, 7); c.fill(); }
    } },
    { id: 'ocean', name: 'Under the sea', cat: 'Sea', draw(c, w, hh) {
      sky(c, w, hh, '#8fcbe0', '#3d7fbf');
      const r = U.rng(5); c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(r() * w, r() * hh * .8, r() * 6 + 2, 0, 7); c.fill(); }
      c.fillStyle = '#efdcb4'; c.beginPath(); c.ellipse(w / 2, hh * 1.05, w * .7, hh * .18, 0, 0, 7); c.fill();
      c.strokeStyle = P.teal; c.lineWidth = 8; c.lineCap = 'round'; for (const x of [.1, .14, .86, .9]) { c.beginPath(); c.moveTo(w * x, hh); c.quadraticCurveTo(w * x + 30, hh * .8, w * x, hh * .66); c.stroke(); }
    } },
    { id: 'snow', name: 'Snow day', cat: 'Nature', draw(c, w, hh) {
      sky(c, w, hh, '#d6e6f0', '#eef3f6');
      c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(w * .3, hh * 1.02, w * .7, hh * .3, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(w * .9, hh * 1.05, w * .5, hh * .3, 0, 0, 7); c.fill();
      const r = U.rng(3); for (let i = 0; i < 70; i++) { c.beginPath(); c.arc(r() * w, r() * hh * .8, r() * 4 + 2, 0, 7); c.fill(); }
    } },
    { id: 'plain', name: 'Blank', cat: null, draw(c, w, hh) { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, hh); } }
  ];
  const BGS = {}; SCENES.forEach(sc => { BGS[sc.id] = sc.draw; });
  const INKS = ['#2b2350', '#ff4d4d', '#ff8a3d', '#ffd23f', '#22c55e', '#2fa7ff', '#7c5cff', '#ff6fae', '#8b5a2b', '#ffffff'];

  function screen() {
    const kid = App.kid, saveKey = 'stickers:' + kid.id;
    const saved = store.get(saveKey, null);
    let bg = BGS[saved?.bg] ? saved.bg : 'meadow', items = saved?.items || [], mode = 'stick', ink = INKS[1];
    let cat = (SCENES.find(x => x.id === bg) || {}).cat || 'Animals';
    const stage = h('div', { class: 'stk-stage' });
    const bgC = h('canvas'), drC = h('canvas'), layer = h('div', { class: 'stk-layer' }), trash = h('div', { class: 'trash', html: U.icon('trash', 36) });
    stage.append(bgC, drC, layer, trash);
    // Bottom dock: a scene tile that opens a picture sheet, and a card of stickers sorted into topic tabs
    const thumbs = {};
    function thumb(sc) {
      if (thumbs[sc.id]) return thumbs[sc.id];
      let url = '';
      try {
        const t = document.createElement('canvas'); t.width = 360; t.height = 240;
        sc.draw(t.getContext('2d'), 360, 240); url = t.toDataURL('image/jpeg', 0.85);
        t.width = t.height = 0; // hand the memory back right away (older iPads have a small canvas budget)
      } catch (err) { console.warn('scene thumb', sc.id, err); }
      return (thumbs[sc.id] = url);
    }
    const sceneImg = h('img', { class: 'stk-scene-img', alt: '' });
    const sceneBtn = h('button', { class: 'stk-scene-btn', 'aria-label': 'Pick a scene', onclick: () => { sfx.tap(); pickScene(); } }, sceneImg, h('span', null, 'Scenes'));
    const tabs = h('div', { class: 'stk-tabs' }), grid = h('div', { class: 'stk-grid' });
    const card = h('div', { class: 'stk-card' }, tabs, grid);
    const tray = h('div', { class: 'stk-dock' }, sceneBtn, card);
    function showScene() { sceneImg.src = thumb(SCENES.find(x => x.id === bg)); }
    function setScene(id) {
      const sc = SCENES.find(x => x.id === id); if (!sc) return;
      bg = id; sfx.pop(); sizeAll(); persist(); showScene();
      if (sc.cat && mode === 'stick') { cat = sc.cat; drawTray(); }
    }
    function pickScene() {
      const shade = h('div', { class: 'sheet-bg', onclick: e => { if (e.target === shade) close(); } });
      const close = () => { shade.classList.add('out'); setTimeout(() => shade.remove(), 220); };
      const cards = h('div', { class: 'scene-grid' });
      for (const sc of SCENES) cards.append(h('button', { class: 'scene-card' + (sc.id === bg ? ' sel' : ''), onclick: () => { close(); setScene(sc.id); } },
        h('img', { src: thumb(sc), alt: '' }), h('span', null, sc.name)));
      shade.append(h('div', { class: 'sheet' }, h('div', { class: 'sheet-head' }, h('h2', null, 'Pick a scene'), U.ib('close', close)), h('div', { class: 'sheet-scroll' }, cards)));
      document.body.append(shade);
      root.addEventListener('ks-leave', () => shade.remove());
    }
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
      const keepLeft0 = tabs.scrollLeft; let keepLeft = keepLeft0;
      tabs.innerHTML = ''; grid.innerHTML = '';
      card.classList.toggle('inks', mode !== 'stick');
      if (mode === 'stick') {
        for (const k of Object.keys(CATS)) {
          const b = h('button', { class: 'stk-tab' + (k === cat ? ' sel' : ''), onclick: () => { cat = k; sfx.tap(); drawTray(); } }, h('i', null, CAT_ICON[k]), k);
          tabs.append(b);
        }
        for (const e of CATS[cat]) grid.append(h('button', { class: 'stk-emoji', onclick: () => addSticker(e) }, e));
        grid.scrollTop = 0;
        // keep the picked tab in view without moving the page (older Safari scrolls the whole page with scrollIntoView)
        const sel = tabs.querySelector('.sel');
        if (sel) { const l = sel.offsetLeft, r = l + sel.offsetWidth; if (l < keepLeft || r > keepLeft + tabs.clientWidth) keepLeft = Math.max(0, l - 24); }
        tabs.scrollLeft = keepLeft;
      } else {
        tabs.append(h('div', { class: 'stk-ink-lbl' }, 'Crayons'));
        for (const c of INKS) grid.append(h('button', { class: 'stk-ink' + (c === ink ? ' sel' : ''), style: { background: c }, 'aria-label': 'Crayon', onclick: () => { ink = c; sfx.tap(); drawTray(); } }));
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
      items.push(it); if (it.el.animate) it.el.animate([{ transform: it.el.style.transform + ' scale(.2)' }, { transform: it.el.style.transform }], { duration: 250, easing: 'ease-out' });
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
    drawTray(); showScene();
    setTimeout(() => { sizeAll(); items = items.map(mk); }, 30);
    root.addEventListener('ks-leave', () => { for (const c of [bgC, drC]) c.width = c.height = 0; });
    const ro = () => { if (!document.body.contains(stage)) return window.removeEventListener('resize', ro); sizeAll(); };
    window.addEventListener('resize', ro);
    return root;
  }
  return { screen };
})();
