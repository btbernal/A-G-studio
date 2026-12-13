// Letter tracing
const TRACE = (() => {
  const { h, store, sfx } = U;
  function arc(cx, cy, r, a0, a1, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return out;
  }
  const L = {
    A: [[[50, 5], [15, 95]], [[50, 5], [85, 95]], [[29, 62], [71, 62]]],
    B: [[[22, 5], [22, 95]], [[22, 5], [55, 5], ...arc(55, 27.5, 22.5, -90, 90), [22, 50]], [[22, 50], [58, 50], ...arc(58, 72.5, 22.5, -90, 90), [22, 95]]],
    C: [arc(54, 50, 44, -40, -320, 40)],
    D: [[[22, 5], [22, 95]], [[22, 5], [40, 5], ...arc(40, 50, 45, -90, 90, 32), [22, 95]]],
    E: [[[24, 5], [24, 95]], [[24, 5], [78, 5]], [[24, 50], [70, 50]], [[24, 95], [78, 95]]],
    F: [[[24, 5], [24, 95]], [[24, 5], [78, 5]], [[24, 50], [70, 50]]],
    G: [arc(52, 50, 44, -40, -360, 40), [[58, 50], [96, 50]]],
    H: [[[20, 5], [20, 95]], [[80, 5], [80, 95]], [[20, 50], [80, 50]]],
    I: [[[50, 5], [50, 95]], [[30, 5], [70, 5]], [[30, 95], [70, 95]]],
    J: [[[68, 5], [68, 68], ...arc(45, 68, 23, 0, 180)], [[45, 5], [88, 5]]],
    K: [[[22, 5], [22, 95]], [[78, 5], [22, 58]], [[38, 43], [80, 95]]],
    L: [[[24, 5], [24, 95], [78, 95]]],
    M: [[[15, 95], [15, 5], [50, 62], [85, 5], [85, 95]]],
    N: [[[20, 95], [20, 5], [80, 95], [80, 5]]],
    O: [arc(50, 50, 44, -90, -450, 44)],
    P: [[[22, 5], [22, 95]], [[22, 5], [55, 5], ...arc(55, 27.5, 22.5, -90, 90), [22, 50]]],
    Q: [arc(50, 50, 44, -90, -450, 44), [[58, 66], [88, 98]]],
    R: [[[22, 5], [22, 95]], [[22, 5], [55, 5], ...arc(55, 27.5, 22.5, -90, 90), [22, 50]], [[46, 50], [80, 95]]],
    S: [[...arc(50, 27.5, 22.5, -25, -270, 20), ...arc(50, 72.5, 22.5, -90, 155, 22)]],
    T: [[[15, 5], [85, 5]], [[50, 5], [50, 95]]],
    U: [[[20, 5], [20, 62], ...arc(50, 62, 30, 180, 0), [80, 5]]],
    V: [[[15, 5], [50, 95], [85, 5]]],
    W: [[[8, 5], [29, 95], [50, 35], [71, 95], [92, 5]]],
    X: [[[20, 5], [80, 95]], [[80, 5], [20, 95]]],
    Y: [[[18, 5], [50, 50]], [[82, 5], [50, 50], [50, 95]]],
    Z: [[[20, 5], [80, 5], [20, 95], [80, 95]]]
  };

  // Lowercase: ascender line 6, middle (x-height) 42, baseline 78, descender 100
  const LS = (pts) => pts.map(([x, y]) => [50 + (x - 50) * 0.62, 42 + (y - 5) * 0.4]); // squash S into the x-height
  Object.assign(L, {
    a: [arc(48, 60, 18, 0, -360, 36), [[66, 42], [66, 78]]],
    b: [[[32, 6], [32, 78]], arc(50, 60, 18, 180, 540, 36)],
    c: [arc(51, 60, 18, -35, -325, 30)],
    d: [arc(48, 60, 18, 0, -360, 36), [[66, 6], [66, 78]]],
    e: [[[33, 60], [67, 60], ...arc(50, 60, 17, 0, -310, 30)]],
    f: [[...arc(62, 18, 12, -20, -180, 12), [50, 78]], [[38, 42], [66, 42]]],
    g: [arc(48, 60, 18, 0, -360, 36), [[66, 42], [66, 88], ...arc(53, 88, 13, 0, 170, 14)]],
    h: [[[32, 6], [32, 78]], [[32, 60], ...arc(50, 60, 18, 180, 360, 16), [68, 78]]],
    i: [[[50, 42], [50, 78]], [[50, 23], [50, 27]]],
    j: [[[56, 42], [56, 88], ...arc(44, 88, 12, 0, 170, 12)], [[56, 23], [56, 27]]],
    k: [[[32, 6], [32, 78]], [[64, 42], [32, 64]], [[43, 57], [66, 78]]],
    l: [[[50, 6], [50, 78]]],
    m: [[[24, 42], [24, 78]], [[24, 56], ...arc(36, 56, 12, 180, 360, 12), [48, 78]], [[48, 56], ...arc(60, 56, 12, 180, 360, 12), [72, 78]]],
    n: [[[32, 42], [32, 78]], [[32, 60], ...arc(50, 60, 18, 180, 360, 16), [68, 78]]],
    o: [arc(50, 60, 18, -90, -450, 40)],
    p: [[[32, 42], [32, 100]], arc(50, 60, 18, 180, 540, 36)],
    q: [arc(50, 60, 18, 0, -360, 36), [[68, 42], [68, 100]]],
    r: [[[36, 42], [36, 78]], [[36, 58], ...arc(52, 58, 16, 180, 310, 12)]],
    s: [LS([...arc(50, 27.5, 22.5, -25, -270, 20), ...arc(50, 72.5, 22.5, -90, 155, 22)])],
    t: [[[48, 16], [48, 68], ...arc(58, 68, 10, 180, 40, 10)], [[36, 42], [62, 42]]],
    u: [[[32, 42], [32, 60], ...arc(50, 60, 18, 180, 0, 16)], [[68, 42], [68, 78]]],
    v: [[[30, 42], [50, 78], [70, 42]]],
    w: [[[20, 42], [33, 78], [50, 50], [67, 78], [80, 42]]],
    x: [[[32, 42], [68, 78]], [[68, 42], [32, 78]]],
    y: [[[32, 42], [50, 78]], [[68, 42], [42, 100]]],
    z: [[[32, 42], [68, 42], [32, 78], [68, 78]]]
  });
  const isLower = ch => ch !== ch.toUpperCase();
  const FAMILY = ['Momma', 'Ashley', 'Daddy', 'Brian', 'Bubba', 'Greyson', 'Little sister', 'Addy', 'Big sister', 'Alissa'];
  const WORDS = {
    A: ['Apple', '🍎'], B: ['Ball', '⚽'], C: ['Cat', '🐱'], D: ['Dog', '🐶'], E: ['Elephant', '🐘'], F: ['Fish', '🐟'], G: ['Giraffe', '🦒'],
    H: ['Horse', '🐴'], I: ['Ice cream', '🍦'], J: ['Juice', '🧃'], K: ['Kite', '🪁'], L: ['Lion', '🦁'], M: ['Moon', '🌙'], N: ['Nest', '🪺'],
    O: ['Owl', '🦉'], P: ['Pig', '🐷'], Q: ['Queen', '👑'], R: ['Rainbow', '🌈'], S: ['Sun', '☀️'], T: ['Tiger', '🐯'], U: ['Umbrella', '☂️'],
    V: ['Violin', '🎻'], W: ['Whale', '🐳'], X: ['Fox', '🦊'], Y: ['Yo-yo', '🪀'], Z: ['Zebra', '🦓']
  };
  const INKS = ['#e8593a', '#f0b429', '#2fa59a', '#3d7fbf', '#2f3445', '#d98f7e'];

  function resample(stroke, step = 1.5) {
    const out = [stroke[0]];
    for (let i = 1; i < stroke.length; i++) {
      const [x0, y0] = stroke[i - 1], [x1, y1] = stroke[i], d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(d / step));
      for (let j = 1; j <= n; j++) out.push([x0 + (x1 - x0) * j / n, y0 + (y1 - y0) * j / n]);
    }
    return out;
  }

  function screen(startSet) {
    const kid = App.kid;
    const nameSet = kid.name.toUpperCase().replace(/[^A-Z]/g, '').split('');
    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const lower = 'abcdefghijklmnopqrstuvwxyz'.split('');
    let set = startSet === 'abc' ? alpha : nameSet, idx = 0;
    // the button names the set it switches to: name -> ABC -> abc -> name
    const nextSet = () => set === nameSet ? alpha : set === alpha ? lower : nameSet;
    const setLabel = () => { const n = nextSet(); return n === alpha ? 'ABC' : n === lower ? 'abc' : kid.name; };
    let word = null; // a family word or custom word being traced, e.g. 'Momma'
    const lettersOf = w => w.replace(/[^A-Za-z]/g, '').split('');
    function startWord(w) { word = w; set = lettersOf(w); idx = 0; resetWord(); setBtn.textContent = kid.name; load(true); U.speak("Let's write " + w + '!'); }
    function pickWord() {
      const custom = store.get('traceWords', []);
      const bg = h('div', { class: 'sheet-bg', onclick: e => { if (e.target === bg) close(); } });
      const close = () => { bg.classList.add('out'); setTimeout(() => bg.remove(), 220); };
      const grid = h('div', { class: 'word-grid' });
      const chip = (w, mine) => h('div', { class: 'word-chip' },
        h('button', { class: 'pill', onclick: () => { sfx.tap(); close(); startWord(w); } }, w),
        mine ? h('button', { class: 'word-x', 'aria-label': 'Remove', onclick: () => { store.set('traceWords', store.get('traceWords', []).filter(x => x !== w)); sfx.tap(); close(); pickWord(); } }, '×') : null);
      FAMILY.forEach(w => grid.append(chip(w, false)));
      custom.forEach(w => grid.append(chip(w, true)));
      const input = h('input', { class: 'word-in', type: 'text', placeholder: 'Type a word', maxlength: 14, autocapitalize: 'words', autocomplete: 'off', spellcheck: 'false' });
      const add = () => { const w = input.value.trim().replace(/[^A-Za-z ]/g, '').replace(/\s+/g, ' '); if (!lettersOf(w).length) return; const list = store.get('traceWords', []).filter(x => x.toLowerCase() !== w.toLowerCase()); list.push(w); store.set('traceWords', list); close(); startWord(w); };
      input.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
      bg.append(h('div', { class: 'sheet' }, h('div', { class: 'sheet-head' }, h('h2', null, 'Pick a word'), U.ib('close', close)),
        h('div', { class: 'sheet-scroll' }, grid, h('div', { class: 'word-add' }, h('div', { class: 'word-lbl' }, 'Grown-ups: add a word'), h('div', { class: 'word-row' }, input, h('button', { class: 'pill primary', onclick: add }, 'Add'))))));
      document.body.append(bg);
    }
    const doneKey = 'traceDone:' + kid.id;
    let doneMap = store.get(doneKey, {});
    let ink = INKS[kid.id === 'addy' ? 0 : 2];
    const tol = kid.id === 'addy' ? 14 : 10;

    const row = h('div', { class: 'letters-row' });
    const stage = h('div', { class: 'trace-stage' });
    const canvas = h('canvas'); stage.append(canvas);
    const crayons = h('div', { class: 'crayons' });
    INKS.forEach(c => crayons.append(h('button', { class: 'crayon' + (c === ink ? ' sel' : ''), style: { background: c }, onclick: e => { ink = c; [...crayons.children].forEach(b => b.classList.remove('sel')); e.currentTarget.classList.add('sel'); sfx.tap(); draw(); } })));
    const setBtn = h('button', { class: 'pill', onclick: () => { set = word ? nameSet : nextSet(); word = null; idx = 0; resetWord(); setBtn.textContent = setLabel(); sfx.tap(); load(); } }, '');
    const wordBtn = h('button', { class: 'pill', onclick: () => { sfx.tap(); pickWord(); } }, 'Words');
    setBtn.textContent = setLabel();
    const root = h('div', { class: 'screen' },
      h('div', { class: 'topbar' }, U.ib('home', () => App.home()), h('h1', null, 'Letters'), wordBtn, setBtn,
        U.ib('sound', () => sayLetter())),
      row, h('div', { class: 'trace-wrap' }, stage, crayons));

    let strokes, si, k, inkTrail, vw, vh, dpr, sc, ox, oy, finished, alive = true;
    // letters of the current name or word written this time round, and the pending move to the next letter
    let written = new Set(), nextTimer = 0;
    const resetWord = () => { written = new Set(); };

    function drawRow() {
      row.innerHTML = '';
      const small = set.length > 10;
      set.forEach((ch, i) => row.append(h('button', { class: 'lchip' + (small ? ' small' : '') + (i === idx ? ' cur' : '') + (doneMap[ch] ? ' done' : ''), onclick: () => { if (i === idx && finished) return; idx = i; sfx.tap(); load(); } }, ch)));
    }
    function load(quiet) {
      clearTimeout(nextTimer); nextTimer = 0;
      const ch = set[idx];
      strokes = L[ch].map(s => resample(s)); si = 0; k = 0; inkTrail = []; finished = false;
      drawRow(); draw();
      if (!quiet) setTimeout(() => sayLetter(), 200);
    }
    function sayLetter() { const ch = set[idx]; U.speak(ch); }
    function layout() {
      const r = U.fitCanvas(canvas); vw = r.w; vh = r.h; dpr = r.dpr;
      sc = Math.min(vw, vh) * 0.78 / 100; ox = (vw - 100 * sc) / 2; oy = (vh - 100 * sc) / 2;
    }
    const X = x => ox + x * sc, Y = y => oy + y * sc;
    function path(ctx, pts, upto) { ctx.beginPath(); ctx.moveTo(X(pts[0][0]), Y(pts[0][1])); for (let i = 1; i <= Math.min(upto, pts.length - 1); i++) ctx.lineTo(X(pts[i][0]), Y(pts[i][1])); }
    function draw() {
      if (!alive || !strokes) return;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, vw, vh);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // paper lines
      ctx.strokeStyle = '#e8e4da'; ctx.lineWidth = 3; ctx.setLineDash([]);
      const low = isLower(set[idx]), solid = low ? [6, 78] : [0, 100], mid = low ? 42 : 50;
      solid.forEach(y => { ctx.beginPath(); ctx.moveTo(20, Y(y)); ctx.lineTo(vw - 20, Y(y)); ctx.stroke(); });
      if (low) { ctx.globalAlpha = .45; ctx.beginPath(); ctx.moveTo(20, Y(100)); ctx.lineTo(vw - 20, Y(100)); ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.moveTo(20, Y(mid)); ctx.lineTo(vw - 20, Y(mid)); ctx.stroke(); ctx.setLineDash([]);
      // guide
      for (const s of strokes) { ctx.strokeStyle = '#efece4'; ctx.lineWidth = 20 * sc; path(ctx, s, 1e9); ctx.stroke(); }
      ctx.setLineDash([2, 14 * sc / 3]); ctx.strokeStyle = '#b8b4a8'; ctx.lineWidth = 2.2 * sc;
      for (const s of strokes) { path(ctx, s, 1e9); ctx.stroke(); }
      ctx.setLineDash([]);
      // done strokes + current progress
      ctx.strokeStyle = ink; ctx.lineWidth = 15 * sc;
      for (let i = 0; i < si && i < strokes.length; i++) { path(ctx, strokes[i], 1e9); ctx.stroke(); }
      if (si < strokes.length && k > 0) { path(ctx, strokes[si], k); ctx.stroke(); }
      // start dot + arrow for current stroke
      if (si < strokes.length && !finished) {
        const s = strokes[si], p = s[Math.min(k, s.length - 1)];
        const q = s[Math.min(k + 8, s.length - 1)];
        const t = performance.now() / 300, pulse = 1 + Math.sin(t) * 0.12;
        ctx.fillStyle = '#2fa59a'; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 9 * sc * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `700 ${10 * sc}px ui-rounded,system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(k === 0 ? String(si + 1) : '', X(p[0]), Y(p[1]) + sc * 0.5);
        if (q !== p) {
          const a = Math.atan2(q[1] - p[1], q[0] - p[0]), ax = X(p[0]) + Math.cos(a) * 17 * sc, ay = Y(p[1]) + Math.sin(a) * 17 * sc;
          ctx.fillStyle = '#2fa59a'; ctx.beginPath();
          ctx.moveTo(ax + Math.cos(a) * 6 * sc, ay + Math.sin(a) * 6 * sc);
          ctx.lineTo(ax + Math.cos(a + 2.4) * 5 * sc, ay + Math.sin(a + 2.4) * 5 * sc);
          ctx.lineTo(ax + Math.cos(a - 2.4) * 5 * sc, ay + Math.sin(a - 2.4) * 5 * sc); ctx.fill();
        }
      }
      if (finished) {
        const [w, e] = WORDS[set[idx].toUpperCase()];
        ctx.font = `${Math.min(vw, vh) * 0.16}px system-ui`; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
        ctx.fillText(e, vw - 20, 16);
        ctx.font = `900 ${Math.min(vw, vh) * 0.07}px ui-rounded,system-ui`; ctx.fillStyle = ink; ctx.textAlign = 'left';
        ctx.fillText(set[idx] + ' is for ' + w, 24, 22);
      }
    }
    (function loop() { if (!alive) return; if (!finished) draw(); requestAnimationFrame(loop); })();

    let down = false;
    function toLetter(e) { const [x, y] = U.local(e, canvas); return [(x - ox) / sc, (y - oy) / sc]; }
    function advance(f) {
      if (finished || si >= strokes.length) return;
      const s = strokes[si]; let best = -1;
      for (let j = k; j < Math.min(s.length, k + 9); j++) if (Math.hypot(s[j][0] - f[0], s[j][1] - f[1]) < tol) best = j;
      if (best >= 0) {
        k = best + 1;
        if (k >= s.length - 2) {
          si++; k = 0; sfx.ding(); down = false;
          if (si >= strokes.length) complete();
        }
      }
    }
    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture(e.pointerId);
      if (finished) return;
      const f = toLetter(e), s = strokes[si];
      if (s && Math.hypot(s[k][0] - f[0], s[k][1] - f[1]) < tol * 1.6) { down = true; advance(f); }
      else sfx.nope();
    });
    canvas.addEventListener('pointermove', e => { if (down) advance(toLetter(e)); });
    canvas.addEventListener('pointerup', () => { down = false; });
    canvas.addEventListener('pointercancel', () => { down = false; });

    function complete() {
      finished = true; draw();
      const ch = set[idx];
      doneMap[ch] = (doneMap[ch] || 0) + 1; store.set(doneKey, doneMap);
      U.confetti(1400); sfx.win();
      if (word || set === nameSet) U.speak(ch); else U.speak(ch + '! ' + ch + ' is for ' + WORDS[ch.toUpperCase()][0]);
      drawRow();
      written.add(idx);
      const at = idx, atSet = set;
      nextTimer = setTimeout(async () => {
        nextTimer = 0;
        // the child may have tapped another letter while the cheer played: then stay where they went
        if (!alive || idx !== at || set !== atSet) return;
        const spelling = word || set === nameSet;
        if (!spelling) { idx = (idx + 1) % set.length; load(); return; }
        // the word is done only when every letter in it has been written
        const left = set.map((_, i) => i).filter(i => !written.has(i));
        if (left.length) { const nx = left.find(i => i > idx); idx = nx === undefined ? left[0] : nx; load(); return; }
        const w = word || kid.name;
        U.speak('You wrote ' + w + '!');
        const i = await U.celebrate('You wrote ' + (word ? w : w.toUpperCase()) + '!', null, [{ label: 'Again!', primary: true }, { label: 'More words' }]);
        if (!alive) return;
        idx = 0; resetWord();
        if (i === 1) { load(true); pickWord(); } else { load(true); if (word) U.speak("Let's write " + word + '!'); }
      }, 2200);
    }

    const ro = () => { if (!alive) return window.removeEventListener('resize', ro); layout(); draw(); };
    window.addEventListener('resize', ro);
    setTimeout(() => { layout(); load(); }, 30);
    root.addEventListener('ks-leave', () => { alive = false; clearTimeout(nextTimer); });
    return root;
  }
  return { screen, L };
})();
