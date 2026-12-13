// App shell: profiles, home, navigation
const App = (() => {
  const { h, store, sfx } = U;
  const KIDS = [
    { id: 'addy', name: 'Addy', color: '#e8593a', tiles: ['color', 'princess', 'letters', 'memory', 'stickers', 'draw', 'gallery'] },
    { id: 'greyson', name: 'Greyson', color: '#3d7fbf', tiles: ['color', 'armor', 'draw', 'math', 'memory', 'letters', 'stickers', 'gallery'] }
  ];
  const ART = {
    color: '<path d="M50 16C28 16 12 30 12 49s14 33 33 33c7 0 9-5 7-9-3-6 1-11 8-11h8c12 0 20-8 20-19 0-16-17-27-38-27z" fill="#fff"/><circle cx="31" cy="44" r="7" fill="#e8593a"/><circle cx="46" cy="32" r="7" fill="#f0b429"/><circle cx="65" cy="35" r="7" fill="#2fa59a"/><circle cx="32" cy="62" r="7" fill="#3d7fbf"/>',
    letters: '<text x="50" y="74" font-size="76" font-weight="900" text-anchor="middle" fill="#fff" font-family="ui-rounded,system-ui">A</text><path d="M18 88h64" stroke="#fff" stroke-width="5" stroke-dasharray="2 11" stroke-linecap="round"/>',
    math: '<rect x="12" y="14" width="34" height="34" rx="10" fill="#fff"/><rect x="54" y="14" width="34" height="34" rx="10" fill="#fff" opacity=".7"/><rect x="12" y="56" width="34" height="34" rx="10" fill="#fff" opacity=".7"/><rect x="54" y="56" width="34" height="34" rx="10" fill="#fff"/><g stroke="currentColor" stroke-width="6" stroke-linecap="round"><path d="M21 31h16M29 23v16M63 31h16M22 66l14 14M36 66L22 80M63 68h16M63 78h16"/></g>',
    memory: '<rect x="14" y="24" width="40" height="54" rx="9" fill="#fff" opacity=".6" transform="rotate(-10 34 51)"/><rect x="44" y="22" width="40" height="54" rx="9" fill="#fff" transform="rotate(8 64 49)"/><path d="M64 36l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="currentColor" transform="rotate(8 64 49)"/>',
    stickers: '<path d="M50 10l11 24 26 3-19 18 5 26-23-13-23 13 5-26L13 37l26-3z" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"/><path d="M50 22l8 17 18 2-13 12 3 18-16-9-16 9 3-18-13-12 18-2z" fill="currentColor" opacity=".55"/>',
    draw: '<path d="M14 80c10-16 18 6 28-8s14 2 22-8" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/><path d="M62 18l20 20-34 34-24 6 6-24z" fill="#fff"/><path d="M30 54l16 16-22 8z" fill="currentColor" opacity=".6"/>',
    armor: '<path d="M22 50c0-24 12-36 28-36s28 12 28 36l-2 16c-2 10-12 16-26 16s-24-6-26-16z" fill="#fff"/><path d="M30 44h40v10H57v16H43V54H30z" fill="currentColor"/><path d="M34 47h11" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>',
    princess: '<path d="M20 70l-6-48 22 20 14-28 14 28 22-20-6 48z" fill="#fff"/><rect x="20" y="74" width="60" height="12" rx="5" fill="#fff"/><circle cx="50" cy="56" r="8" fill="currentColor"/><circle cx="30" cy="62" r="4" fill="currentColor" opacity=".6"/><circle cx="70" cy="62" r="4" fill="currentColor" opacity=".6"/>',
    gallery: '<rect x="12" y="18" width="76" height="62" rx="10" fill="#fff"/><circle cx="34" cy="38" r="8" fill="#f0b429"/><path d="M18 74l22-24 14 14 10-10 20 20z" fill="currentColor" opacity=".7"/>'
  };
  const TILES = {
    color: { lbl: 'Color by Number', sub: 'Tap the numbers', bg: '#e8593a', go: () => CBN.picker() },
    letters: { lbl: 'Letters', sub: k => 'Trace ' + k.name.toUpperCase(), bg: '#3d7fbf', go: () => TRACE.screen() },
    math: { lbl: 'Math', sub: 'Add, subtract and more', bg: '#2fa59a', go: () => MATHS.menu() },
    memory: { lbl: 'Memory', sub: 'Find the pairs', bg: '#f0b429', go: () => MEMORY.screen() },
    stickers: { lbl: 'Stickers', sub: 'Make a scene', bg: '#a9c4d4', go: () => STICKERS.screen() },
    armor: { lbl: 'Armor Lab', sub: 'Suit up your hero', bg: '#4d5a6b', go: () => ARMOR.screen() },
    princess: { lbl: 'Princess', sub: 'Dress up and twirl', bg: '#d98a9a', go: () => PRINCESS.screen() },
    draw: { lbl: 'Draw', sub: 'Trace or draw your own', bg: '#2f3445', go: () => DRAW.screen() },
    gallery: { lbl: 'My Gallery', sub: 'Saved pictures', bg: '#d98f7e', go: () => GALLERY.screen() }
  };
  const art = (k, size) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}">${ART[k]}</svg>`;
  const app = document.getElementById('app');
  let current = null;
  const A = {
    kid: null,
    show(el) {
      const old = current;
      if (old) old.dispatchEvent(new Event('ks-leave'));
      app.innerHTML = ''; app.append(el); current = el;
      // Older iPads cap total canvas memory and only free it when a canvas shrinks, so empty the old screen's canvases
      if (old) setTimeout(() => old.querySelectorAll('canvas').forEach(c => { c.width = c.height = 0; }), 1500);
    },
    home() { sfx.tap(); if (A.kid) LOOKS.setSection(A.kid.id, 'home'); A.show(home()); },
    profiles() { A.show(profiles()); }
  };
  const setKid = k => { A.kid = k; document.documentElement.dataset.kid = k ? k.id : ''; document.documentElement.style.setProperty('--kid', k ? k.color : '#2f3445'); if (k) LOOKS.setSection(k.id, 'home'); };
  const standalone = window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;

  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function profiles() {
    store.del('lastKid'); setKid(null); LOOKS.applyTheme('paper');
    let bgId = LOOKS.loginBg();
    const bgWrap = h('div', { class: 'login-bg' }, LOOKS.bgEl(bgId));
    const time = h('div', { class: 'clock' }), date = h('div', { class: 'date' });
    const tick = () => { const d = new Date(); let hr = d.getHours() % 12 || 12; time.textContent = hr + ':' + String(d.getMinutes()).padStart(2, '0'); date.textContent = DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate(); };
    tick(); const timer = setInterval(tick, 10000);
    const hello = () => { const hr = new Date().getHours(); return hr < 12 ? 'Good morning!' : hr < 17 ? 'Good afternoon!' : 'Good evening!'; };
    const el = h('div', { class: 'screen login' + (LOOKS.isDark(bgId) ? ' on-dark' : '') });
    const cards = KIDS.map(k => {
      const card = h('button', { class: 'login-card ' + k.id, onclick: () => {
        if (el.classList.contains('going')) return;
        sfx.ding(); card.classList.add('picked'); el.classList.add('going'); U.speak('Hi ' + k.name + '!', k.id);
        setTimeout(() => { setKid(k); store.set('lastKid', k.id); A.show(home()); }, 650);
      } }, h('div', { class: 'face', html: LOOKS.avatar(k.id) }), h('div', { class: 'pname' }, k.name), h('div', { class: 'hint' }, 'Tap to start'));
      return card;
    });
    const banner = !standalone ? h('div', { class: 'install' }, 'Grown-ups: in Safari tap Share, then “Add to Home Screen” to install Kid Studio as an app.') : null;
    el.append(bgWrap,
      h('div', { class: 'login-top' },
        h('div', { class: 'brand', html: `<svg viewBox="0 0 100 100" width="26" height="26"><path d="M50 12C27 12 10 27 10 47s15 35 35 35c7 0 10-5 7-10-3-6 1-11 8-11h9c12 0 21-8 21-20 0-17-18-29-40-29z" fill="currentColor"/><circle cx="31" cy="44" r="7" fill="#e8593a"/><circle cx="47" cy="30" r="7" fill="#f0b429"/><circle cx="66" cy="34" r="7" fill="#2fa59a"/></svg><span>Kid Studio</span>` }),
        h('button', { class: 'glass-btn', html: U.icon('image', 22), onclick: () => LOOKS.pickLoginBg(id => { bgId = id; bgWrap.innerHTML = ''; bgWrap.append(LOOKS.bgEl(id)); el.classList.toggle('on-dark', LOOKS.isDark(id)); }) })),
      h('div', { class: 'login-mid' }, time, date, h('div', { class: 'hello' }, hello() + ' Who’s playing?'), h('div', { class: 'row' }, cards)),
      banner);
    el.addEventListener('ks-leave', () => clearInterval(timer));
    return el;
  }
  function home() {
    const k = A.kid;
    const muteBtn = U.ib(store.get('muted', false) ? 'mute' : 'sound', () => { const m = !store.get('muted', false); store.set('muted', m); muteBtn.innerHTML = U.icon(m ? 'mute' : 'sound'); if (!m) sfx.ding(); });
    return h('div', { class: 'screen' },
      h('div', { class: 'topbar' },
        h('button', { class: 'me-av', html: LOOKS.avatar(k.id), onclick: () => { sfx.tap(); A.profiles(); } }),
        h('h1', null, 'Hi ' + k.name + '!'),
        h('button', { class: 'round-btn', html: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3C7 3 3 6.6 3 11.2S6.4 19 10.6 19c1.6 0 2.2-1.1 1.6-2.2-.7-1.4.2-2.6 1.8-2.6h2.2c2.8 0 4.8-1.9 4.8-4.5C21 5.8 17 3 12 3z"/><circle cx="7.5" cy="10.5" r="1.2" fill="currentColor"/><circle cx="11" cy="7" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8" r="1.2" fill="currentColor"/></svg>', onclick: () => LOOKS.pickTheme(k.id) }),
        muteBtn),
      h('div', { class: 'scroll' }, h('div', { class: 'tiles' }, k.tiles.map(id => {
        const t = TILES[id];
        return h('button', { class: 'tile', style: { color: t.bg }, onclick: () => { sfx.tap(); LOOKS.setSection(k.id, id); A.show(t.go()); } },
          h('div', { class: 'ico', html: `<span style="color:${t.bg};line-height:0">${art(id, 78)}</span>` }), h('div', { class: 'txt' }, h('div', { class: 'lbl' }, t.lbl), h('div', { class: 'sub' }, typeof t.sub === 'function' ? t.sub(k) : t.sub)));
      }))));
  }

  const last = KIDS.find(k => k.id === store.get('lastKid'));
  if (last) { setKid(last); A.show(home()); } else A.show(profiles());

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  document.addEventListener('gesturestart', e => e.preventDefault());
  return A;
})();
