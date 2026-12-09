// Memory match game
const MEMORY = (() => {
  const { h, store, sfx } = U;
  const THEMES = {
    animals: ['🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐸', '🐵', '🐧', '🦄', '🐙', '🦋'],
    food: ['🍎', '🍌', '🍓', '🍇', '🍉', '🍒', '🍩', '🍪', '🧁', '🍕', '🌮', '🥕', '🍦', '🥨', '🍋'],
    things: ['🚗', '🚀', '⚽', '🎈', '🎸', '🪁', '🧸', '🚂', '⛵', '🎁', '🌈', '⭐', '🌻', '🔔', '🧩']
  };
  const SIZES = { small: { pairs: 4, cols: 4 }, medium: { pairs: 6, cols: 4 }, big: { pairs: 8, cols: 4 }, huge: { pairs: 12, cols: 6 } };

  function screen() {
    const kid = App.kid;
    let size = store.get('memSize:' + kid.id, kid.id === 'addy' ? 'medium' : 'huge');
    let theme = store.get('memTheme:' + kid.id, 'animals');
    const grid = h('div', { class: 'mem-grid' });
    const info = h('div', { style: { fontWeight: 800, fontSize: '20px', color: 'var(--muted)' } });
    const opts = h('div', { class: 'diff' });
    function drawOpts() {
      opts.innerHTML = '';
      for (const s in SIZES) opts.append(h('button', { class: 'pill' + (s === size ? ' sel' : ''), onclick: () => { size = s; store.set('memSize:' + kid.id, s); drawOpts(); deal(); } }, SIZES[s].pairs * 2 + ' cards'));
      for (const t in THEMES) opts.append(h('button', { class: 'pill' + (t === theme ? ' sel' : ''), onclick: () => { theme = t; store.set('memTheme:' + kid.id, t); drawOpts(); deal(); } }, THEMES[t][0]));
    }
    let open = [], lock = false, moves = 0, matched = 0, pairs = 0, streak = 0, praiseN = 0;
    const PRAISE = ['Great job, ' + kid.name + '!', 'Three in a row!', 'What a super memory!'];
    function layout() {
      const cfg = SIZES[size], n = cfg.pairs * 2, cols = cfg.cols, rows = Math.ceil(n / cols);
      const r = grid.getBoundingClientRect();
      const cell = Math.max(60, Math.min((r.width - (cols - 1) * 14) / cols, (r.height - (rows - 1) * 14) / rows, 190));
      grid.style.gridTemplateColumns = `repeat(${cols}, ${cell}px)`;
      grid.style.gridAutoRows = cell + 'px';
      [...grid.children].forEach(c => c.querySelector('.f').style.fontSize = cell * 0.55 + 'px');
    }
    function deal() {
      const cfg = SIZES[size]; pairs = cfg.pairs; open = []; lock = false; moves = 0; matched = 0; streak = 0;
      const pool = [...THEMES[theme]].sort(() => Math.random() - .5).slice(0, pairs);
      const deck = [...pool, ...pool].sort(() => Math.random() - .5);
      grid.innerHTML = '';
      deck.forEach(em => {
        const card = h('button', { class: 'card' }, h('div', { class: 'b' }), h('div', { class: 'f' }, em));
        card.dataset.em = em;
        card.onclick = () => flip(card);
        grid.append(card);
      });
      info.textContent = 'Find the matches!';
      requestAnimationFrame(layout);
    }
    function flip(card) {
      if (lock || card.classList.contains('up')) return;
      card.classList.add('up'); sfx.flip(); open.push(card);
      if (open.length === 2) {
        moves++; lock = true;
        const [a, b] = open;
        if (a.dataset.em === b.dataset.em) {
          setTimeout(() => {
            a.classList.add('matched'); b.classList.add('matched'); sfx.ding(); matched++; open = []; lock = false;
            info.textContent = `${matched} of ${pairs} matches`;
            streak++;
            if (matched === pairs) finish();
            else if (streak % 3 === 0) U.speak(PRAISE[praiseN++ % PRAISE.length]); // praise every 3 matches in a row
          }, 350);
        } else {
          streak = 0;
          setTimeout(() => { a.classList.remove('up'); b.classList.remove('up'); open = []; lock = false; }, 900);
        }
      }
    }
    async function finish() {
      const bestKey = `memBest:${kid.id}:${size}`, best = store.get(bestKey, null);
      const isBest = best == null || moves < best; if (isBest) store.set(bestKey, moves);
      U.speak('Great job, ' + kid.name + '! You found them all!');
      await U.celebrate('You found them all!', `${moves} tries` + (isBest ? ' · new best!' : ` · best is ${best}`), [{ label: 'Play again', primary: true }]);
      deal();
    }
    const ro = () => { if (!document.body.contains(grid)) return window.removeEventListener('resize', ro); layout(); };
    window.addEventListener('resize', ro);
    drawOpts();
    const root = h('div', { class: 'screen' },
      h('div', { class: 'topbar' }, U.ib('home', () => App.home()), h('h1', null, 'Memory'), info),
      opts, grid);
    setTimeout(deal, 30);
    return root;
  }
  return { screen };
})();
