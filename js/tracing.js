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
  const WORDS = {
    A: ['Apple', '🍎'], B: ['Ball', '⚽'], C: ['Cat', '🐱'], D: ['Dog', '🐶'], E: ['Elephant', '🐘'], F: ['Fish', '🐟'], G: ['Giraffe', '🦒'],
    H: ['Horse', '🐴'], I: ['Ice cream', '🍦'], J: ['Juice', '🧃'], K: ['Kite', '🪁'], L: ['Lion', '🦁'], M: ['Moon', '🌙'], N: ['Nest', '🪺'],
    O: ['Owl', '🦉'], P: ['Pig', '🐷'], Q: ['Queen', '👑'], R: ['Rainbow', '🌈'], S: ['Sun', '☀️'], T: ['Tiger', '🐯'], U: ['Umbrella', '☂️'],
    V: ['Violin', '🎻'], W: ['Whale', '🐳'], X: ['Fox', '🦊'], Y: ['Yo-yo', '🪀'], Z: ['Zebra', '🦓']
  };
  const INKS = ['#ff5f9e', '#7c5cff', '#2fa7ff', '#22c55e', '#ff8a3d', '#ffc400'];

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
    let set = startSet === 'abc' ? alpha : nameSet, idx = 0;
    const doneKey = 'traceDone:' + kid.id;
    let doneMap = store.get(doneKey, {});
    let ink = INKS[kid.id === 'addy' ? 0 : 2];
    const tol = kid.id === 'addy' ? 14 : 10;

    const row = h('div', { class: 'letters-row' });
    const stage = h('div', { class: 'trace-stage' });
    const canvas = h('canvas'); stage.append(canvas);
    const crayons = h('div', { class: 'crayons' });
    INKS.forEach(c => crayons.append(h('button', { class: 'crayon' + (c === ink ? ' sel' : ''), style: { background: c }, onclick: e => { ink = c; [...crayons.children].forEach(b => b.classList.remove('sel')); e.currentTarget.classList.add('sel'); sfx.tap(); draw(); } })));
    const setBtn = h('button', { class: 'pill', onclick: () => { set = set === alpha ? nameSet : alpha; idx = 0; setBtn.textContent = set === alpha ? kid.name : 'ABC'; sfx.tap(); load(); } }, 'ABC');
    const root = h('div', { class: 'screen' },
      h('div', { class: 'topbar' }, U.ib('home', () => App.home()), h('h1', null, 'Letters'), setBtn,
        U.ib('sound', () => sayLetter())),
      row, h('div', { class: 'trace-wrap' }, stage, crayons));

    let strokes, si, k, inkTrail, vw, vh, dpr, sc, ox, oy, finished, alive = true;

    function drawRow() {
      row.innerHTML = '';
      const small = set.length > 10;
      set.forEach((ch, i) => row.append(h('button', { class: 'lchip' + (small ? ' small' : '') + (i === idx ? ' cur' : '') + (doneMap[ch] ? ' done' : ''), onclick: () => { idx = i; sfx.tap(); load(); } }, ch)));
    }
    function load() {
      const ch = set[idx];
      strokes = L[ch].map(s => resample(s)); si = 0; k = 0; inkTrail = []; finished = false;
      drawRow(); draw();
      setTimeout(() => sayLetter(), 200);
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
      ctx.strokeStyle = '#e6e1f5'; ctx.lineWidth = 3; ctx.setLineDash([]);
      [0, 100].forEach(y => { ctx.beginPath(); ctx.moveTo(20, Y(y)); ctx.lineTo(vw - 20, Y(y)); ctx.stroke(); });
      ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.moveTo(20, Y(50)); ctx.lineTo(vw - 20, Y(50)); ctx.stroke(); ctx.setLineDash([]);
      // guide
      for (const s of strokes) { ctx.strokeStyle = '#eeeaf9'; ctx.lineWidth = 20 * sc; path(ctx, s, 1e9); ctx.stroke(); }
      ctx.setLineDash([2, 14 * sc / 3]); ctx.strokeStyle = '#b9b0dd'; ctx.lineWidth = 2.2 * sc;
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
        ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 9 * sc * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `900 ${10 * sc}px ui-rounded,system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(k === 0 ? String(si + 1) : '', X(p[0]), Y(p[1]) + sc * 0.5);
        if (q !== p) {
          const a = Math.atan2(q[1] - p[1], q[0] - p[0]), ax = X(p[0]) + Math.cos(a) * 17 * sc, ay = Y(p[1]) + Math.sin(a) * 17 * sc;
          ctx.fillStyle = '#22c55e'; ctx.beginPath();
          ctx.moveTo(ax + Math.cos(a) * 6 * sc, ay + Math.sin(a) * 6 * sc);
          ctx.lineTo(ax + Math.cos(a + 2.4) * 5 * sc, ay + Math.sin(a + 2.4) * 5 * sc);
          ctx.lineTo(ax + Math.cos(a - 2.4) * 5 * sc, ay + Math.sin(a - 2.4) * 5 * sc); ctx.fill();
        }
      }
      if (finished) {
        const [w, e] = WORDS[set[idx]];
        ctx.font = `${Math.min(vw, vh) * 0.16}px system-ui`; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
        ctx.fillText(e, vw - 20, 16);
        ctx.font = `900 ${Math.min(vw, vh) * 0.07}px ui-rounded,system-ui`; ctx.fillStyle = ink; ctx.textAlign = 'left';
        ctx.fillText(set[idx] + ' is for ' + w, 24, 22);
      }
    }
    (function loop() { if (!alive) return; if (!finished) draw(); requestAnimationFrame(loop); })();

    let down = false;
    function toLetter(e) { return [(e.offsetX - ox) / sc, (e.offsetY - oy) / sc]; }
    function advance(f) {
      if (finished || si >= strokes.length) return;
      const s = strokes[si]; let best = -1;
      for (let j = k; j < Math.min(s.length, k + 14); j++) if (Math.hypot(s[j][0] - f[0], s[j][1] - f[1]) < tol) best = j;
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
      U.speak(ch + '! ' + ch + ' is for ' + WORDS[ch][0]);
      drawRow();
      setTimeout(async () => {
        if (!alive) return;
        if (idx < set.length - 1) { idx++; load(); }
        else if (set === nameSet) {
          U.speak('You wrote ' + kid.name + '!');
          const i = await U.celebrate('You wrote ' + kid.name.toUpperCase() + '!', null, [{ label: 'Again!', primary: true }, { label: 'ABC' }]);
          if (i === 1) { set = alpha; setBtn.textContent = kid.name; }
          idx = 0; load();
        } else { idx = 0; load(); }
      }, 2200);
    }

    const ro = () => { if (!alive) return window.removeEventListener('resize', ro); layout(); draw(); };
    window.addEventListener('resize', ro);
    setTimeout(() => { layout(); load(); }, 30);
    root.addEventListener('ks-leave', () => { alive = false; });
    return root;
  }
  return { screen, L };
})();
