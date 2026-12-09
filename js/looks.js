// Looks: kid avatars, animated login backgrounds, page themes, and the pickers for them
const LOOKS = (() => {
  const { h, store, sfx } = U;
  let uid = 0;

  // ---------- Avatars (drawn, gently animated) ----------
  const AV = {
    addy: { bg: '#f6dcd2', body: id => `
      <path d="M56 98C52 52 78 36 100 36c24 0 50 16 45 62 2 22 5 42 9 58-14 8-26 2-30-10H76c-4 12-16 18-30 10 4-16 8-36 10-58z" fill="#5b3a29"/>
      <path d="M34 212c2-42 30-62 66-62s64 20 66 62z" fill="#7d2f3f"/>
      <g fill="#93404f"><circle cx="56" cy="162" r="11"/><circle cx="69" cy="155" r="10"/><circle cx="131" cy="155" r="10"/><circle cx="144" cy="162" r="11"/></g>
      <rect x="89" y="126" width="22" height="28" rx="9" fill="#e3ab86"/>
      <path d="M84 151q16 11 32 0" stroke="#5f2230" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="61" cy="102" r="8" fill="#e9b48f"/><circle cx="139" cy="102" r="8" fill="#e9b48f"/>
      <ellipse cx="100" cy="98" rx="39" ry="42" fill="#efc29f"/>
      <path d="M60 92c-2-34 22-48 44-46 24 2 40 18 37 46-7-12-19-22-35-26-10 10-28 18-46 26z" fill="#5b3a29"/>
      <path d="M94 54c12-4 24 0 32 8" stroke="#77533c" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g stroke="#5b3a29" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M77 88q7-4 14-1"/><path d="M109 87q7-3 14 1"/></g>
      <g class="eyes"><ellipse cx="84" cy="100" rx="5.5" ry="7" fill="#2a2c38"/><ellipse cx="116" cy="100" rx="5.5" ry="7" fill="#2a2c38"/><circle cx="86" cy="97.5" r="1.8" fill="#fff"/><circle cx="118" cy="97.5" r="1.8" fill="#fff"/></g>
      <path d="M98 106q2 2 4 0" stroke="#d39a78" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <circle cx="73" cy="114" r="7" fill="#ef8f7d" opacity=".45"/><circle cx="127" cy="114" r="7" fill="#ef8f7d" opacity=".45"/>
      <path d="M85 113q15 20 30 0-15 4-30 0z" fill="#7a2b36"/><ellipse cx="100" cy="124.5" rx="6" ry="2.6" fill="#e2747a"/>
      <path d="M88 114.5q12 3.5 24 0l-1 3.5q-11 3-22 0z" fill="#fff"/>` },
    greyson: { bg: '#d9e5ef', body: id => `
      <path d="M30 212c2-44 32-64 70-64s68 20 70 64z" fill="#3f9a5b"/>
      <rect x="89" y="124" width="22" height="28" rx="9" fill="#dca37f"/>
      <path d="M86 148q14 10 28 0" stroke="#2f7a46" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="70" y="160" width="60" height="12" rx="3" fill="#2f3445"/>
      <rect x="36" y="160" width="30" height="36" rx="14" fill="#47a865"/><rect x="134" y="160" width="30" height="36" rx="14" fill="#47a865"/>
      <rect x="46" y="170" width="108" height="22" rx="11" fill="#e3ad88"/><rect x="54" y="184" width="94" height="20" rx="10" fill="#d9a07c"/>
      <circle cx="61" cy="102" r="8" fill="#e3ad88"/><circle cx="139" cy="102" r="8" fill="#e3ad88"/>
      <ellipse cx="100" cy="99" rx="39" ry="41" fill="#ebb994"/>
      <g class="tuft"><path d="M84 52l5-22 11 16zM97 47l13-19 4 20zM110 52l15-13-3 18z" fill="#6a4630"/></g>
      <path d="M60 94c-4-34 18-50 42-50 26 0 44 16 39 50-5-14-15-22-29-22-8-6-24-6-34 2-8 4-14 12-18 20z" fill="#6a4630"/>
      <g stroke="#6a4630" stroke-width="2.8" fill="none" stroke-linecap="round"><path d="M76 87q8-5 15-1"/><path d="M109 85q8-3 15 2"/></g>
      <g class="eyes"><ellipse cx="84" cy="100" rx="5" ry="6.2" fill="#2a2c38"/><ellipse cx="116" cy="100" rx="5" ry="6.2" fill="#2a2c38"/><circle cx="86" cy="97.6" r="1.7" fill="#fff"/><circle cx="118" cy="97.6" r="1.7" fill="#fff"/></g>
      <path d="M98 106q2 2 4 0" stroke="#c98d6c" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <circle cx="73" cy="114" r="6.5" fill="#e88f78" opacity=".3"/><circle cx="127" cy="114" r="6.5" fill="#e88f78" opacity=".3"/>
      <path d="M83 114q18 18 36-2-18 7-36 2z" fill="#6b2a2f"/>
      <path d="M86 115q7 3 12 3v3q-6 0-11-3zM103 118q7-1 13-4.5l-1 3.5q-5 3.5-12 4z" fill="#fff"/>` }
  };
  // ElevenLabs-made portraits (avatars/<id>.webp); the drawn SVG is the fallback
  const PHOTO = { addy: 'avatars/addy.webp', greyson: 'avatars/greyson.webp' };
  function drawn(id) {
    const a = AV[id]; if (!a) return '';
    const c = 'avc' + (++uid);
    return `<svg class="av av-${id}" viewBox="14 22 172 172"><defs><clipPath id="${c}"><circle cx="100" cy="108" r="86"/></clipPath></defs><g clip-path="url(#${c})"><rect width="200" height="200" fill="${a.bg}"/><g class="bob">${a.body()}</g></g></svg>`;
  }
  function avatar(id) {
    if (!PHOTO[id]) return drawn(id);
    return `<div class="av av-${id} av-img" style="background:${AV[id].bg}"><img class="bob" src="${PHOTO[id]}" alt="" draggable="false" onerror="this.parentNode.outerHTML=LOOKS.drawn('${id}')"></div>`;
  }

  // ---------- Animated login backgrounds ----------
  const P = { coral: '#e8593a', mustard: '#f0b429', teal: '#2fa59a', blue: '#3d7fbf', ink: '#2f3445', mist: '#a9c4d4', rose: '#d98f7e', paper: '#f4f1ea' };
  const PAL = [P.coral, P.mustard, P.teal, P.blue, P.mist, P.rose];
  const an = (name, dur, delay, ease = 'ease-in-out', extra = '') => `style="animation:${name} ${dur}s ${ease} ${delay}s infinite;${extra}"`;
  const W = 1200, H = 900;
  const svg = (inner, bg) => `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="${bg}"/>${inner}</svg>`;
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="0" y="20" width="160" height="44" rx="22" fill="#fff"/><circle cx="58" cy="26" r="30" fill="#fff"/><circle cx="102" cy="22" r="36" fill="#fff"/></g>`;
  function wave(y, amp, per, fill) {
    let d = `M0 ${y}`;
    for (let x = 0; x < W * 2; x += per) d += ` q${per / 4} ${-amp} ${per / 2} 0 t${per / 2} 0`;
    return `<path d="${d} V${H} H0Z" fill="${fill}"/>`;
  }
  const BGS = [
    { id: 'blobs', name: 'Soft blobs', make: r => {
      // ids must be unique per copy: Safari keeps pointing at the first copy (e.g. in the picker) and paints black once it is gone
      let defs = '', g = ''; const u = 'bl' + (++uid) + '-';
      [[P.coral, 260, 220, 340], [P.mustard, 920, 180, 300], [P.teal, 1000, 720, 360], [P.blue, 200, 760, 330], [P.mist, 640, 460, 280]].forEach(([c, x, y, rad], i) => {
        defs += `<radialGradient id="${u}${i}"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
        g += `<circle cx="${x}" cy="${y}" r="${rad}" fill="url(#${u}${i})" ${an('ks-float', 16 + i * 4, -i * 3, 'ease-in-out', `--dx:${r() * 160 - 80}px;--dy:${r() * 140 - 70}px`)}/>`;
      });
      return svg(`<defs>${defs}</defs>${g}`, P.paper);
    } },
    { id: 'hills', name: 'Rolling hills', make: () => svg(`
      <circle cx="930" cy="250" r="84" fill="${P.mustard}" ${an('ks-breathe', 6, 0, 'ease-in-out', 'transform-box:fill-box;transform-origin:center')}/>
      <g ${an('ks-slide', 70, -20, 'linear', `--sx:${W + 400}px`)}><g transform="translate(-400 0)">${cloud(80, 120, 1)}${cloud(620, 200, .7)}</g></g>
      <g ${an('ks-slide', 95, -60, 'linear', `--sx:${W + 400}px`)}><g transform="translate(-400 0)">${cloud(300, 60, .8)}</g></g>
      <path d="M0 640C220 520 420 540 640 620S1040 560 1200 600V900H0z" fill="${P.mist}"/>
      <path d="M0 720C260 620 520 650 760 720S1080 690 1200 700V900H0z" fill="${P.teal}" opacity=".55"/>
      <path d="M0 800C300 720 600 760 860 800S1120 790 1200 780V900H0z" fill="${P.teal}"/>`, '#f3efe6') },
    { id: 'confetti', name: 'Floating shapes', make: r => {
      let g = '';
      for (let i = 0; i < 22; i++) {
        const x = r() * W, y = r() * H, c = PAL[i % PAL.length], s = 26 + r() * 40, k = i % 5;
        const shape = k === 0 ? `<circle r="${s / 2}" fill="${c}"/>` : k === 1 ? `<path d="M0 ${-s / 2}L${s / 2} ${s / 2}H${-s / 2}z" fill="${c}"/>` : k === 2 ? `<path d="M${-s / 2} 0a${s / 2} ${s / 2} 0 0 1 ${s} 0z" fill="${c}"/>` : k === 3 ? `<path d="M${-s / 2} 0q${s / 4} ${-s / 3} ${s / 2} 0t${s / 2} 0" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/>` : `<rect x="${-s / 2.6}" y="${-s / 2.6}" width="${s / 1.3}" height="${s / 1.3}" rx="${s / 6}" fill="${c}"/>`;
        g += `<g transform="translate(${x | 0} ${y | 0})"><g ${an('ks-float', 9 + r() * 10, -r() * 10, 'ease-in-out', `--dx:${r() * 40 - 20}px;--dy:${-30 - r() * 40}px;--rot:${r() * 120 - 60}deg`)}>${shape}</g></g>`;
      }
      return svg(g, P.paper);
    } },
    { id: 'night', name: 'Starry night', dark: true, make: r => {
      let s = ''; const ng = 'ng' + (++uid);
      for (let i = 0; i < 70; i++) s += `<circle cx="${(r() * W) | 0}" cy="${(r() * H * .8) | 0}" r="${(1 + r() * 2.4).toFixed(1)}" fill="#fff" ${an('ks-twinkle', 2 + r() * 4, -r() * 5)}/>`;
      return svg(`<defs><linearGradient id="${ng}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2232"/><stop offset="1" stop-color="#2f3445"/></linearGradient></defs>
        <rect width="${W}" height="${H}" fill="url(#${ng})"/>${s}
        <g transform="translate(960 210)"><circle r="74" fill="#f4f1ea"/><circle cx="-22" cy="-16" r="12" fill="#e4dfd3"/><circle cx="20" cy="22" r="17" fill="#e4dfd3"/><circle cx="28" cy="-28" r="8" fill="#e4dfd3"/></g>
        <g transform="translate(230 640)"><g ${an('ks-float', 14, 0, 'ease-in-out', '--dx:20px;--dy:-24px;--rot:8deg')}><circle r="56" fill="${P.coral}"/><ellipse rx="98" ry="22" fill="none" stroke="${P.mustard}" stroke-width="9" transform="rotate(-18)"/></g></g>
        <g transform="translate(1100 80)"><path d="M0 0h-120" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8" ${an('ks-shoot', 9, 2, 'linear')}/></g>
        <path d="M0 820C300 780 520 800 760 830S1100 820 1200 810V900H0z" fill="#161a26"/>`, '#1c2232');
    } },
    { id: 'ocean', name: 'Ocean waves', make: () => svg(`
      <circle cx="300" cy="260" r="90" fill="${P.mustard}" opacity=".9"/>
      <g ${an('ks-slide', 80, -30, 'linear', `--sx:${W + 400}px`)}><g transform="translate(-400 0)">${cloud(700, 140, .8)}</g></g>
      <g ${an('ks-slide', 22, 0, 'linear', `--sx:-${W}px`)}>${wave(560, 26, 300, P.mist)}</g>
      <g ${an('ks-slide', 16, -4, 'linear', `--sx:-${W}px`)}>${wave(630, 30, 400, '#7aa7cf')}</g>
      <g ${an('ks-slide', 12, -2, 'linear', `--sx:-${W}px`)}>${wave(710, 34, 300, P.blue)}</g>
      <g ${an('ks-slide', 9, -5, 'linear', `--sx:-${W}px`)}>${wave(800, 26, 400, '#2f6aa3')}</g>`, '#e9eef1') },
    { id: 'garden', name: 'Garden', make: r => {
      let f = '';
      for (let i = 0; i < 15; i++) {
        const x = 40 + i * 80 + r() * 30, hgt = 160 + r() * 200, c = PAL[i % 4 === 3 ? 5 : i % 4], pr = 18 + r() * 10;
        let petals = ''; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; petals += `<circle cx="${(Math.cos(a) * pr).toFixed(1)}" cy="${(Math.sin(a) * pr).toFixed(1)}" r="${pr * .75}" fill="${c}"/>`; }
        f += `<g transform="translate(${x | 0} ${H})"><g ${an('ks-sway', 3 + r() * 3, -r() * 3, 'ease-in-out', `transform-origin:0 0;--a:${2 + r() * 4}deg`)}><path d="M0 0C-8 ${-hgt / 3} 8 ${-hgt * .66} 0 ${-hgt}" stroke="${P.teal}" stroke-width="7" fill="none"/><ellipse cx="14" cy="${-hgt / 2.6}" rx="18" ry="8" fill="${P.teal}" transform="rotate(-30 14 ${-hgt / 2.6})"/><g transform="translate(0 ${-hgt})">${petals}<circle r="${pr * .6}" fill="${i % 2 ? P.paper : P.mustard}"/></g></g></g>`;
      }
      return svg(`<g ${an('ks-slide', 80, -10, 'linear', `--sx:${W + 400}px`)}><g transform="translate(-400 0)">${cloud(200, 110, .9)}${cloud(760, 60, .6)}</g></g>${f}<rect y="${H - 40}" width="${W}" height="40" fill="#e3dccb"/>`, '#f6f0e4');
    } },
    { id: 'bubbles', name: 'Bubbles', make: r => {
      let b = '';
      for (let i = 0; i < 26; i++) {
        const x = r() * W, s = 18 + r() * 60, c = PAL[i % PAL.length];
        b += `<g transform="translate(${x | 0} ${H + 80})"><g ${an('ks-rise', 14 + r() * 16, -r() * 30, 'linear', `--rise:-${H + 200}px`)}><circle r="${s | 0}" fill="${c}" opacity=".28"/><circle r="${s | 0}" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/><circle cx="${-s * .35}" cy="${-s * .35}" r="${s * .18}" fill="#fff" opacity=".8"/></g></g>`;
      }
      return svg(b, '#e4eef6');
    } },
    { id: 'sunrise', name: 'Rainbow sunrise', make: () => {
      let rays = ''; for (let i = 0; i < 18; i++) rays += `<path d="M0 0L-60 -900L60 -900Z" fill="${P.mustard}" opacity=".12" transform="rotate(${i * 20})"/>`;
      const bands = [P.coral, P.mustard, P.teal, P.blue].map((c, i) => `<circle r="${520 - i * 90}" fill="${c}"/>`).join('');
      return svg(`<g transform="translate(600 900)"><g ${an('ks-spin', 120, 0, 'linear')}>${rays}</g><g ${an('ks-breathe', 5, 0, 'ease-in-out', 'transform-origin:0 0')}>${bands}<circle r="160" fill="${P.paper}"/></g></g>`, P.paper);
    } },
    { id: 'shapes', name: 'Turning shapes', make: r => {
      let g = ''; const T = 200;
      for (let y = 0; y < H / T + 1; y++) for (let x = 0; x < W / T; x++) {
        const c = PAL[(x * 3 + y * 5) % PAL.length], k = (x * 7 + y * 3) % 4, half = T / 2;
        const sh = k === 0 ? `<path d="M${-half} ${half}V${-half}A${T} ${T} 0 0 1 ${half} ${half}Z" fill="${c}"/>` : k === 1 ? `<circle r="${half * .8}" fill="${c}"/>` : k === 2 ? `<path d="M${-half} ${half}A${half} ${half} 0 0 1 ${half} ${half}Z" fill="${c}"/>` : `<rect x="${-half * .7}" y="${-half * .7}" width="${half * 1.4}" height="${half * 1.4}" rx="${half * .3}" fill="${c}"/>`;
        const spin = (x + y) % 3 === 0 ? an('ks-turn', 12, -((x * 5 + y * 2) % 12), 'ease-in-out') : '';
        g += `<g transform="translate(${x * T + half} ${y * T + half})"><g ${spin}>${sh}</g></g>`;
      }
      return svg(`<g opacity=".42">${g}</g>`, '#f1ece2');
    } },
    { id: 'balloons', name: 'Balloons', make: r => {
      let b = '';
      for (let i = 0; i < 12; i++) {
        const x = 60 + r() * (W - 120), c = PAL[i % PAL.length], s = .8 + r() * .5;
        b += `<g transform="translate(${x | 0} ${H + 140}) scale(${s.toFixed(2)})"><g ${an('ks-rise', 22 + r() * 14, -r() * 36, 'linear', `--rise:-${H + 400}px`)}><g ${an('ks-sway', 4 + r() * 2, -r() * 4, 'ease-in-out', 'transform-origin:0 60px;--a:5deg')}><ellipse rx="42" ry="52" fill="${c}"/><ellipse cx="-14" cy="-20" rx="9" ry="14" fill="#fff" opacity=".35"/><path d="M-6 52h12l-6 8z" fill="${c}"/><path d="M0 60c10 20-10 40 0 70" stroke="${P.ink}" stroke-width="2" fill="none" opacity=".5"/></g></g></g>`;
      }
      return svg(`<g ${an('ks-slide', 90, -30, 'linear', `--sx:${W + 400}px`)}><g transform="translate(-400 0)">${cloud(100, 140, 1)}${cloud(700, 320, .7)}</g></g>${b}`, '#f3efe6');
    } }
  ];
  function bgEl(id, still) {
    const b = BGS.find(x => x.id === id) || BGS[0];
    let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return h('div', { class: 'ks-bg' + (still ? ' still' : ''), html: b.make(r) });
  }
  const FAVS = ['blobs', 'hills', 'night', 'ocean', 'garden'];
  let lastShuffle = null;
  const loginChoice = () => store.get('loginBg2', 'shuffle');
  const loginBg = () => {
    const c = loginChoice(); if (c !== 'shuffle') return c;
    const opts = FAVS.filter(x => x !== lastShuffle); lastShuffle = opts[Math.floor(Math.random() * opts.length)]; return lastShuffle;
  };
  const isDark = id => !!(BGS.find(x => x.id === id) || {}).dark;

  // ---------- Page themes ----------
  const dots = c => `radial-gradient(${c} 1.6px, transparent 1.8px) 0 0/22px 22px`;
  const THEMES = [
    { id: 'paper', name: 'Paper', bg: '#f4f1ea' },
    { id: 'cream', name: 'Cream', bg: '#f8f3e7' },
    { id: 'sand', name: 'Sand', bg: '#efe6d6' },
    { id: 'stone', name: 'Stone', bg: '#ecebe7' },
    { id: 'fog', name: 'Fog', bg: '#e9edf0' },
    { id: 'sky', name: 'Sky', bg: '#e3edf6' },
    { id: 'sage', name: 'Sage', bg: '#e4ece2' },
    { id: 'mint', name: 'Mint', bg: '#e0eee8' },
    { id: 'blush', name: 'Blush', bg: '#f6e8e3' },
    { id: 'peach', name: 'Peach', bg: '#f9e6d8' },
    { id: 'butter', name: 'Butter', bg: '#f8efd3' },
    { id: 'lilac', name: 'Lilac', bg: '#ebe8f3' },
    { id: 'dots', name: 'Dots', bg: '#f4f1ea', pat: dots('#ddd6c6') },
    { id: 'grid', name: 'Graph paper', bg: '#f3f4f1', pat: 'linear-gradient(#dfe5e8 1px, transparent 1px) 0 0/28px 28px, linear-gradient(90deg, #dfe5e8 1px, transparent 1px) 0 0/28px 28px' },
    { id: 'stripes', name: 'Stripes', bg: '#f6efe2', pat: 'repeating-linear-gradient(135deg, #efe5d2 0 18px, transparent 18px 36px)' },
    { id: 'confetti', name: 'Sprinkles', bg: '#f4f1ea', pat: `radial-gradient(${P.coral}55 2.5px, transparent 3px) 0 0/60px 60px, radial-gradient(${P.teal}55 2.5px, transparent 3px) 20px 30px/60px 60px, radial-gradient(${P.mustard}66 2.5px, transparent 3px) 40px 10px/60px 60px` },
    { id: 'dusk', name: 'Dusk', bg: '#2a2f3d', dark: true },
    { id: 'night', name: 'Night', bg: '#1b1f2a', dark: true, pat: dots('#2c3242') }
  ];
  function shade(hex, f) { const [r, g, b] = U.hexToRgb(hex); return U.rgbToHex(...[r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v * f))))); }
  function applyTheme(id) {
    const t = THEMES.find(x => x.id === id) || THEMES[0], s = document.documentElement.style;
    s.setProperty('--bg', t.bg);
    s.setProperty('--stage', t.dark ? shade(t.bg, .78) : shade(t.bg, .955));
    s.setProperty('--line', t.dark ? shade(t.bg, 1.45) : shade(t.bg, .91));
    s.setProperty('--card', t.dark ? shade(t.bg, 1.3) : '#ffffff');
    s.setProperty('--ink', t.dark ? '#f1efe9' : '#2a2c38');
    s.setProperty('--muted', t.dark ? '#a3a6b3' : '#8a8b94');
    s.setProperty('--pattern', t.pat || 'none');
    document.documentElement.classList.toggle('dark', !!t.dark);
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t.bg;
  }
  const SECTION = { home: 'paper', color: 'sky', draw: 'dots', math: 'grid', memory: 'butter', letters: 'lilac', stickers: 'peach', gallery: 'sage' };
  let section = 'home';
  const themeOf = kid => store.get('theme2:' + kid, 'auto');
  const themeFor = kid => { const t = themeOf(kid); return t === 'auto' ? SECTION[section] || 'paper' : t; };
  function setSection(kid, sec) { section = sec; applyTheme(themeFor(kid)); }

  // ---------- Bottom sheet picker ----------
  function sheet(title, items, cur, onPick) {
    const bg = h('div', { class: 'sheet-bg', onclick: e => { if (e.target === bg) close(); } });
    const close = () => { bg.classList.add('out'); setTimeout(() => bg.remove(), 220); };
    const grid = h('div', { class: 'sheet-grid' });
    items.forEach(it => {
      const b = h('button', { class: 'opt' + (it.id === cur ? ' sel' : ''), onclick: () => { sfx.tap(); cur = it.id; grid.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === b)); onPick(it.id); } },
        it.preview, h('div', { class: 'oname' }, it.name));
      grid.append(b);
    });
    bg.append(h('div', { class: 'sheet' }, h('div', { class: 'sheet-head' }, h('h2', null, title), U.ib('close', close)), h('div', { class: 'sheet-scroll' }, grid)));
    document.body.append(bg);
  }
  function pickLoginBg(onChange) {
    const shuffle = { id: 'shuffle', name: 'Shuffle favorites', preview: h('div', { class: 'prev mix' }, ...FAVS.slice(0, 4).map(f => bgEl(f, true))) };
    sheet('Sign-in background', [shuffle, ...BGS.map(b => ({ id: b.id, name: b.name, preview: h('div', { class: 'prev' }, bgEl(b.id, true)) }))], loginChoice(), id => { store.set('loginBg2', id); onChange(id === 'shuffle' ? loginBg() : id); });
  }
  function pickTheme(kid) {
    const auto = { id: 'auto', name: 'Different per page', preview: h('div', { class: 'prev mix' }, ...['sky', 'grid', 'butter', 'peach'].map(id => { const t = THEMES.find(x => x.id === id); return h('div', { style: { background: (t.pat ? t.pat + ', ' : '') + t.bg } }); })) };
    sheet('Page color', [auto, ...THEMES.map(t => ({ id: t.id, name: t.name, preview: h('div', { class: 'prev', style: { background: (t.pat ? t.pat + ', ' : '') + t.bg } }, h('i', { style: { background: t.dark ? shade(t.bg, 1.3) : '#fff' } })) }))], themeOf(kid), id => { store.set('theme2:' + kid, id); applyTheme(themeFor(kid)); });
  }

  return { avatar, drawn, bgEl, BGS, THEMES, loginBg, isDark, applyTheme, themeOf, themeFor, setSection, pickLoginBg, pickTheme };
})();
