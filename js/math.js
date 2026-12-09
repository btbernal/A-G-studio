// Math practice: adding, subtracting, missing numbers, times tables, skip counting
const MATHS = (() => {
  const { h, store, sfx } = U;
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[R(0, a.length - 1)];
  const MODES = [
    { id: 'add', name: 'Adding', sign: '+', color: '#2bb673', levels: ['Up to 20', 'Up to 100', 'Carrying tens', 'Hundreds'],
      gen(l) {
        let a, b;
        if (l === 0) { a = R(2, 12); b = R(1, 20 - a > 9 ? 9 : 20 - a); }
        else if (l === 1) { a = R(11, 80); b = R(2, 9); if (a % 10 + b > 9) b = 9 - a % 10 || 1; if (Math.random() < .4) b += 10 * R(1, Math.max(1, Math.floor((99 - a - b) / 10))); }
        else if (l === 2) { do { a = R(15, 79); b = R(13, 99 - a); } while (a % 10 + b % 10 < 10 || a + b > 100); }
        else { a = R(120, 650); b = R(25, 300); }
        return { q: [a, '+', b, '=', null], a: a + b };
      } },
    { id: 'sub', name: 'Subtracting', sign: '−', color: '#1e88e5', levels: ['Up to 20', 'Up to 100', 'Borrowing tens', 'Hundreds'],
      gen(l) {
        let a, b;
        if (l === 0) { a = R(5, 20); b = R(1, Math.min(9, a - 1)); }
        else if (l === 1) { a = R(25, 99); b = R(1, a % 10 || 1); if (Math.random() < .4) b += 10 * R(1, Math.floor(a / 10) - 1); }
        else if (l === 2) { do { a = R(31, 99); b = R(12, a - 5); } while (a % 10 >= b % 10); }
        else { a = R(200, 900); b = R(30, a - 50); }
        return { q: [a, '−', b, '=', null], a: a - b };
      } },
    { id: 'miss', name: 'Missing number', sign: '?', color: '#7c5cff', levels: ['Up to 20', 'Up to 50', 'Up to 100'],
      gen(l) {
        const max = [20, 50, 100][l], c = R(8, max), a = R(1, c - 1);
        return Math.random() < .5 ? { q: [a, '+', null, '=', c], a: c - a } : { q: [c, '−', null, '=', a], a: c - a };
      } },
    { id: 'times', name: 'Times tables', sign: '×', color: '#ff8a3d', levels: ['2s, 5s and 10s', '3s and 4s', '6s to 9s'],
      gen(l) { const a = pick([[2, 5, 10], [3, 4], [6, 7, 8, 9]][l]), b = R(1, 10); return Math.random() < .5 ? { q: [a, '×', b, '=', null], a: a * b } : { q: [b, '×', a, '=', null], a: a * b }; } },
    { id: 'skip', name: 'Skip counting', sign: '…', color: '#e63946', levels: ['By 2, 5 and 10', 'By 3 and 4', 'Counting back'],
      gen(l) {
        const step = pick([[2, 5, 10], [3, 4], [2, 5, 10, 3]][l]), start = step * R(0, 6) + (l === 2 ? step * 8 : 0), d = l === 2 ? -step : step;
        const seq = [0, 1, 2, 3, 4].map(i => start + d * i), hole = R(2, 4), ans = seq[hole];
        seq[hole] = null; return { q: seq, a: ans, seq: true };
      } }
  ];
  const key = (kid, m) => `math:${kid}:${m}`;

  function menu() {
    const kid = App.kid;
    const grid = h('div', { class: 'math-menu' });
    for (const m of MODES) {
      const st = store.get(key(kid.id, m.id), { level: 0, stars: 0 });
      grid.append(h('button', { class: 'math-card', style: { background: m.color }, onclick: () => { sfx.tap(); App.show(play(m)); } },
        h('div', { class: 'sign' }, m.sign), h('div', { class: 'lbl' }, m.name),
        h('div', { class: 'sub' }, `Level ${st.level + 1}: ${m.levels[st.level]}`),
        h('div', { class: 'stars', html: U.icon('star', 20) + ' ' + st.stars })));
    }
    return h('div', { class: 'screen' }, h('div', { class: 'topbar' }, U.ib('home', () => App.home()), h('h1', null, 'Math')), h('div', { class: 'scroll' }, grid));
  }

  function play(m) {
    const kid = App.kid, st = store.get(key(kid.id, m.id), { level: 0, stars: 0 });
    const TOTAL = 10; let n = 0, right = 0, tries = 0, cur = null, typed = '', busy = false, seen = new Set();
    const eq = h('div', { class: 'eq' }), dots = h('div', { class: 'dots' }), msg = h('div', { class: 'math-msg' });
    const pad = h('div', { class: 'pad' });
    const lvlRow = h('div', { class: 'diff' });
    function drawLevels() {
      lvlRow.innerHTML = '';
      m.levels.forEach((l, i) => lvlRow.append(h('button', { class: 'pill' + (i === st.level ? ' sel' : ''), onclick: () => { st.level = i; store.set(key(kid.id, m.id), st); n = 0; right = 0; sfx.tap(); drawLevels(); next(); } }, l)));
    }
    function drawEq(state) {
      eq.innerHTML = ''; eq.className = 'eq' + (cur.seq ? ' seq' : '') + (state ? ' ' + state : '');
      cur.q.forEach((t, i) => {
        if (t === null) eq.append(h('span', { class: 'box' }, typed || '?'));
        else eq.append(h('span', { class: typeof t === 'number' ? 'num' : 'op' }, String(t)));
        if (cur.seq && i < cur.q.length - 1) eq.append(h('span', { class: 'op' }, ','));
      });
    }
    function drawDots() { dots.innerHTML = ''; for (let i = 0; i < TOTAL; i++) dots.append(h('i', { class: i < n ? 'done' : i === n ? 'cur' : '' })); }
    function next() {
      if (n >= TOTAL) return finish();
      let q, guard = 0; do { q = m.gen(st.level); } while (seen.has(q.q.join()) && ++guard < 20);
      seen.add(q.q.join()); cur = q; typed = ''; tries = 0; busy = false; msg.textContent = '';
      drawEq(); drawDots();
    }
    function press(k) {
      if (busy) return;
      if (k === 'del') typed = typed.slice(0, -1);
      else if (k === 'go') return check();
      else if (typed.length < 4) typed += k;
      sfx.tap(); drawEq();
    }
    function check() {
      if (!typed) return;
      if (+typed === cur.a) {
        busy = true; if (tries === 0) right++; sfx.ding(); drawEq('good'); msg.textContent = pick(['Yes!', 'Nice!', 'You got it!', 'Great job!', 'Boom!']);
        n++; setTimeout(next, 750);
      } else {
        tries++; sfx.nope(); drawEq('bad');
        if (tries >= 2) { busy = true; typed = String(cur.a); msg.textContent = 'The answer is ' + cur.a; setTimeout(() => { drawEq(); }, 350); n++; setTimeout(next, 2000); }
        else { msg.textContent = 'Try again'; setTimeout(() => { typed = ''; drawEq(); }, 450); }
      }
    }
    async function finish() {
      const stars = right >= 9 ? 3 : right >= 7 ? 2 : right >= 4 ? 1 : 0;
      st.stars += stars;
      const up = right >= 9 && st.level < m.levels.length - 1;
      if (up) st.level++;
      store.set(key(kid.id, m.id), st);
      U.speak(right >= 9 ? 'Awesome work!' : 'Good practice!');
      const i = await U.celebrate(`${right} out of ${TOTAL}`, (stars ? '★'.repeat(stars) + ' ' : '') + (up ? 'Level up: ' + m.levels[st.level] : right >= 7 ? 'So close to the next level!' : 'Keep practicing!'), [{ label: 'Play again', primary: true }, { label: 'Done' }]);
      if (i === 0) { n = 0; right = 0; seen = new Set(); drawLevels(); next(); } else App.show(menu());
    }
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'go'].forEach(k => pad.append(h('button', { class: 'key' + (k === 'go' ? ' go' : ''), html: k === 'del' ? U.icon('back', 30) : k === 'go' ? U.icon('check', 34) : k, onclick: () => press(k) })));
    drawLevels(); next();
    return h('div', { class: 'screen', style: { '--mc': m.color } },
      h('div', { class: 'topbar' }, U.ib('back', () => App.show(menu())), h('h1', null, m.name), dots),
      lvlRow, h('div', { class: 'math-play' }, h('div', { class: 'math-left' }, eq, msg), pad));
  }
  return { menu };
})();
