// Princess Studio: dress up an original princess, find gems in the garden, unlock new outfits
const PRINCESS = (() => {
  const { h, store, sfx } = U;
  const W = 300, H = 430, CX = 150;

  // ---------- colours ----------
  const mix = (hex, to, f) => { const a = U.hexToRgb(hex), b = U.hexToRgb(to); return U.rgbToHex(...a.map((v, i) => Math.round(v + (b[i] - v) * f))); };
  const dk = (hex, f) => mix(hex, '#000000', f), lt = (hex, f) => mix(hex, '#ffffff', f);
  const DRESS_COLORS = [
    ['Rose', '#d97a8a'], ['Blush', '#ebb2b8'], ['Coral', '#e2614f'], ['Berry', '#a8324a'], ['Apricot', '#f0a45d'], ['Mustard', '#e3b23c'],
    ['Butter', '#f2d98a'], ['Sage', '#93ad8c'], ['Mint', '#8fcfb9'], ['Teal', '#3f9a92'], ['Sky', '#8fbfe3'], ['Cornflower', '#6f8fd6'],
    ['Lilac', '#b597d8'], ['Plum', '#7d4a7e'], ['Slate', '#5b6475'], ['Chocolate', '#4a2e2a'], ['Cream', '#f4ead6'], ['Snow', '#fbf8f3']
  ];
  const HAIR_COLORS = [['Brown', '#7a5236'], ['Dark', '#47302a'], ['Black', '#24201f'], ['Auburn', '#9b4b2e'], ['Golden', '#d4a24c'], ['Blonde', '#ebd08f'], ['Pink', '#efa3bf'], ['Lilac', '#b8a2e0'], ['Blue', '#8fb7e4']];
  const SKIN_COLORS = [['1', '#f7dfcc'], ['2', '#f1cdb3'], ['3', '#e3b392'], ['4', '#c98f6b'], ['5', '#a26c4a'], ['6', '#6f4733']];
  const SPARKLE_COLORS = [['Gold', '#e2b44a'], ['Silver', '#c6ccd5'], ['Rose', '#eba0aa'], ['Pearl', '#f8f3ea'], ['Lilac', '#c5afee'], ['Mint', '#9fdcc8']];
  const RAINBOW = ['#f2a9a9', '#f5c99d', '#f2e09a', '#b9dca7', '#a8cde8', '#c7b5e6'];
  const INK = '#3a2b2b';

  const both = s => s + `<g transform="matrix(-1 0 0 1 ${W} 0)">${s}</g>`;
  const sparkle = (x, y, r, fill, cls) => `<path class="${cls || ''}" d="M${x} ${y - r}Q${x + r * .18} ${y - r * .18} ${x + r} ${y}Q${x + r * .18} ${y + r * .18} ${x} ${y + r}Q${x - r * .18} ${y + r * .18} ${x - r} ${y}Q${x - r * .18} ${y - r * .18} ${x} ${y - r}z" fill="${fill}"/>`;
  const star = (x, y, r, fill, extra) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1); } return `<path d="${d}z" fill="${fill}" stroke-linejoin="round" ${extra || ''}/>`; };
  const heart = (x, y, s, fill, extra) => `<path d="M${x} ${y + s * .9}C${x - s * 1.3} ${y} ${x - s * .9} ${y - s * 1.1} ${x} ${y - s * .35}C${x + s * .9} ${y - s * 1.1} ${x + s * 1.3} ${y} ${x} ${y + s * .9}z" fill="${fill}" ${extra || ''}/>`;
  const flower = (x, y, r, fill, mid) => { let p = ''; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; p += `<circle cx="${(x + Math.cos(a) * r * .62).toFixed(1)}" cy="${(y + Math.sin(a) * r * .62).toFixed(1)}" r="${(r * .5).toFixed(1)}" fill="${fill}"/>`; } return p + `<circle cx="${x}" cy="${y}" r="${(r * .36).toFixed(1)}" fill="${mid}"/>`; };
  // a scalloped hem from x1 to x2 at height y (drawn right to left so it closes a skirt path)
  const scallop = (x1, x2, y, n, depth) => { const w = (x2 - x1) / n; let d = ''; for (let i = n; i > 0; i--) { const a = x1 + i * w, b = a - w; d += `Q${(a + b) / 2} ${y + depth} ${b} ${y}`; } return d; };

  // ---------- body and face (storybook proportions) ----------
  const OL = (col, w) => `stroke="${dk(col, .32)}" stroke-width="${w || 1.4}" stroke-linejoin="round"`;
  const head = c => `
    <path d="M144 108h12v34h-12z" fill="${dk(c.s, .1)}"/>
    <path d="M118 84c0-24 14-38 32-38s32 14 32 38c0 23-14 38-32 38s-32-15-32-38z" fill="${c.s}" ${OL(c.s, 1.2)}/>
    ${both(`<ellipse cx="138" cy="90" rx="3.6" ry="4.6" fill="${INK}"/><circle cx="139.2" cy="88.4" r="1.3" fill="#fff"/><path d="M134 87l-3-2" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M132 80q6-3 11-1" stroke="${dk(c.h, .2)}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="131" cy="101" rx="6.5" ry="4.2" fill="#e8806f" opacity=".4"/>`)}
    <path d="M150 93q-2 5 1.5 6" stroke="${dk(c.s, .3)}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M145 107q5 4 10 0" stroke="#a8434a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  // left arm hangs down; right arm bends up to hold the wand at (206, 230)
  const arms = (c, sleeve) => {
    const col = sleeve || c.s, o = sleeve ? OL(sleeve) : '';
    return `<path d="M120 154Q110 196 104 232" stroke="${sleeve ? dk(sleeve, .32) : 'none'}" stroke-width="12.8" fill="none" stroke-linecap="round"/>
      <path d="M120 154Q110 196 104 232" stroke="${col}" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M180 154Q196 186 198 198Q204 216 206 226" stroke="${sleeve ? dk(sleeve, .32) : 'none'}" stroke-width="12.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M180 154Q196 186 198 198Q204 216 206 226" stroke="${col}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      ${sleeve ? `<path d="M98 226l13 4M200 220l12-2" stroke="${c.g}" stroke-width="4" stroke-linecap="round"/>` : ''}
      <circle cx="103" cy="238" r="6.2" fill="${c.s}" ${OL(c.s, 1)}/>`;
  };
  const legs = (c, col) => both(`<path d="M143 236v160" stroke="${dk(col || c.s, .25)}" stroke-width="10" stroke-linecap="round"/><path d="M143 236v160" stroke="${col || c.s}" stroke-width="7.6" stroke-linecap="round"/>`);

  // ---------- parts ----------
  // each draws with c = { d: dress, u: underskirt and sleeves, h: hair, s: skin, g: sparkle }
  const swirl = (x, y, col, s = 1) => `<path d="M${x} ${y}c${-6 * s} ${-2 * s} ${-6 * s} ${-9 * s} 0 ${-9 * s}c${4 * s} 0 ${5 * s} ${4 * s} ${2 * s} ${5 * s}M${x} ${y}c${6 * s} ${-2 * s} ${6 * s} ${-9 * s} 0 ${-9 * s}" stroke="${col}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  const BODICE = (c, col) => { const b = col || c.d; return `
    <path d="M128 140q22-7 44 0l-3 58q-19 6-38 0z" fill="${b}" ${OL(b)}/>
    <path d="M137 139q13 11 26 0" fill="${c.s}"/>
    <path d="M145 152l5 44 5-44" stroke="${c.g}" stroke-width="1.6" fill="none"/>
    <path d="M145 160h10M146 170h8M147 180h6" stroke="${c.g}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M130 194q20 6 40 0v6q-20 6-40 0z" fill="${dk(b, .25)}"/>`; };
  const PUFFS = b => both(`<path d="M110 152c-2-12 6-18 16-16l6 16c-6 8-18 8-22 0z" fill="${lt(b, .12)}" ${OL(b)}/>`);
  const AGOWN = 'M131 196q19 6 38 0c24 58 48 130 66 196q-85 16-170 0c18-66 42-138 66-196z';
  const BELL = 'M131 196q19 6 38 0c46 26 78 102 82 186q-101 24-202 0c4-84 36-160 82-186z';
  const PANEL = 'M143 200q7 2 14 0c8 62 18 130 24 194q-31 5-62 0c6-64 16-132 24-194z';
  const DRESS = {
    gown: { name: 'Storybook', cost: 0, draw: c => `
      <path d="${AGOWN}" fill="${c.d}" ${OL(c.d)}/>
      <path d="M169 196c24 58 48 130 66 196q-22 4-44 6c-2-70-10-140-22-202z" fill="${dk(c.d, .08)}"/>
      <path d="M150 200c-8 60-12 130-12 196M128 206c-18 56-32 120-40 184M172 206c18 56 32 120 40 184" stroke="${dk(c.d, .12)}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="${PANEL}" fill="${c.u}" ${OL(c.u)}/>
      ${swirl(132, 382, c.g)}${swirl(150, 384, c.g)}${swirl(168, 382, c.g)}${flower(150, 350, 5, c.g, lt(c.g, .5))}${flower(140, 312, 3.5, c.g, lt(c.g, .5))}${flower(160, 312, 3.5, c.g, lt(c.g, .5))}
      <path d="M65 392q85 16 170 0" stroke="${dk(c.d, .3)}" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${BODICE(c)}` },
    bell: { name: 'Ball Gown', cost: 0, draw: c => `
      <path d="${BELL}" fill="${c.d}" ${OL(c.d)}/>
      <path d="M169 196c46 26 78 102 82 186q-26 7-56 10c2-80-8-150-26-196z" fill="${dk(c.d, .08)}"/>
      <path d="M144 202q6 2 12 0c14 60 22 120 26 190q-32 6-64 0c4-70 12-130 26-190z" fill="${dk(c.u, .05)}" ${OL(c.u)}/>
      <path d="M49 380q101 24 202 0l2 10${scallop(47, 253, 390, 14, 9).slice(0)}z" fill="${dk(c.d, .45)}"/>
      ${[[92, 320], [208, 320], [116, 268], [184, 268]].map(([x, y]) => star(x, y, 9, lt(c.d, .55)) + `<circle cx="${x}" cy="${y}" r="3" fill="${c.d}"/>`).join('')}
      ${BODICE(c)}` },
    tutu: { name: 'Ballerina', cost: 0, short: true, bare: true, tights: c => lt(c.u, .3), draw: c => `
      <path d="M128 194q22 8 44 0 26 26 42 70${scallop(86, 214, 264, 9, 11)}q16-44 42-70z" fill="${lt(c.d, .3)}" ${OL(c.d, 1.2)}/>
      <path d="M130 194q20 8 40 0 18 22 30 62${scallop(100, 200, 256, 7, 9)}q12-40 30-62z" fill="${c.d}" ${OL(c.d, 1.2)}/>
      <path d="M122 222l-8 26M136 216l-4 30M150 214v32M164 216l4 30M178 222l8 26" stroke="${lt(c.d, .45)}" stroke-width="2" stroke-linecap="round"/>
      ${BODICE(c)}` },
    pleats: { name: 'Pleats', cost: 1, draw: c => {
      const n = 9, top = 198, bot = 392, xl = y => 131 - (y - top) / (bot - top) * 66, xr = y => 300 - xl(y);
      let s = '';
      for (let i = 0; i < n; i++) { const a0 = xl(top) + (xr(top) - xl(top)) * i / n, a1 = xl(top) + (xr(top) - xl(top)) * (i + 1) / n, b0 = xl(bot) + (xr(bot) - xl(bot)) * i / n, b1 = xl(bot) + (xr(bot) - xl(bot)) * (i + 1) / n;
        s += `<path d="M${a0} ${top}L${a1} ${top}L${b1} ${bot}Q${(b0 + b1) / 2} ${bot + 6} ${b0} ${bot}z" fill="${i % 2 ? c.u : c.d}"/>`; }
      return `<path d="M131 196q19 6 38 0l66 196q-85 14-170 0z" fill="${c.d}" ${OL(c.d)}/>${s}
        <path d="M65 392q85 14 170 0" stroke="${dk(c.d, .3)}" stroke-width="4" fill="none"/>
        ${[96, 122, 150, 178, 204].map(x => flower(x, 372, 4, c.g, '#fff')).join('')}${BODICE(c)}`; } },
    tiers: { name: 'Ruffles', cost: 2, draw: c => `
      <path d="M104 320h92q24 30 36 68${scallop(64, 236, 388, 9, 11)}q12-38 36-68z" fill="${dk(c.d, .06)}" ${OL(c.d)}/>
      <path d="M114 262h72q16 30 24 64${scallop(90, 210, 326, 8, 10)}q8-34 24-64z" fill="${c.d}" ${OL(c.d)}/>
      <path d="M131 196q19 6 38 0 14 30 20 68${scallop(111, 189, 264, 6, 9)}q6-38 20-68z" fill="${lt(c.d, .16)}" ${OL(c.d)}/>
      ${[[150, 300], [118, 352], [182, 352], [150, 362]].map(([x, y]) => flower(x, y, 4.5, c.u, c.g)).join('')}
      ${BODICE(c)}` },
    petal: { name: 'Fairy', cost: 2, short: true, bare: true, draw: c => `
      <path d="M131 196q19 6 38 0l38 82-20-8 2 38-24-28-15 40-15-40-24 28 2-38-20 8z" fill="${lt(c.d, .3)}" ${OL(c.d, 1.2)}/>
      <path d="M133 196q17 6 34 0l24 66-17-6-4 30-20-24-20 24-4-30-17 6z" fill="${c.d}" ${OL(c.d, 1.2)}/>
      ${sparkle(118, 282, 6, c.g)}${sparkle(184, 270, 5, c.g)}${sparkle(152, 300, 5, '#fff')}
      ${BODICE(c)}` },
    mermaid: { name: 'Mermaid', cost: 3, draw: c => `
      <path d="M131 196q19 6 38 0c10 40 8 84-2 118 22 24 48 52 60 78q-77 16-154 0c12-26 38-54 60-78-10-34-12-78-2-118z" fill="${c.d}" ${OL(c.d)}/>
      <path d="M133 314q17 8 34 0" stroke="${c.g}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      ${[222, 242, 262, 282].map((y, i) => [0, 1, 2].map(k => `<path d="M${136 + k * 10 + (i % 2) * 5} ${y}q5 7 10 0" stroke="${lt(c.d, .35)}" stroke-width="2" fill="none"/>`).join('')).join('')}
      <path d="M150 324v66M134 322l-36 66M166 322l36 66" stroke="${c.u}" stroke-width="5" stroke-linecap="round" opacity=".8"/>
      ${BODICE(c)}` },
    starry: { name: 'Star Gown', cost: 4, draw: c => `
      <path d="${BELL}" fill="${dk(c.d, .12)}" ${OL(c.d)}/>
      <path d="M131 196q19 6 38 0c30 22 52 66 62 116${scallop(69, 231, 312, 8, 16)}c10-50 32-94 62-116z" fill="${lt(c.d, .22)}" opacity=".92"/>
      ${[[90, 350], [118, 368], [150, 358], [182, 370], [210, 350], [114, 290], [186, 292], [150, 278], [136, 236], [164, 240]].map(([x, y], i) => star(x, y, i % 3 ? 5 : 7, i % 2 ? c.g : '#fff')).join('')}
      <path d="M49 380q101 24 202 0" stroke="${c.g}" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${BODICE(c)}` },
    rainbow: { name: 'Rainbow', cost: 5, bodice: '#f7f1ec', draw: c => {
      const top = 196, bot = 386, n = RAINBOW.length, xl = y => 131 - (y - top) / (bot - top) * 66, xr = y => 300 - xl(y);
      let s = '';
      RAINBOW.forEach((col, i) => { const a = top + (bot - top) * i / n, b = top + (bot - top) * (i + 1) / n + (i < n - 1 ? 1 : 0);
        s += i < n - 1 ? `<path d="M${xl(a)} ${a}L${xr(a)} ${a}L${xr(b)} ${b}L${xl(b)} ${b}z" fill="${col}"/>` : `<path d="M${xl(a)} ${a}L${xr(a)} ${a}L${xr(b)} ${b}q-85 16-170 0z" fill="${col}"/>`; });
      return `${s}<path d="M${xl(top)} ${top}L${xr(top)} ${top}L${xr(bot)} ${bot}q-85 16-170 0z" fill="none" ${OL('#c9b8c9')}/>
        <path d="M150 206v186M138 206l-22 182M162 206l22 182" stroke="#fff" stroke-width="2" opacity=".45" stroke-linecap="round"/>
        ${BODICE(c, '#f7f1ec')}`; } }
  };

  const HCAP = 'M114 92c-2-32 14-50 36-50s38 18 36 50c0 10-2 20-6 26h-60c-4-6-6-16-6-26z';
  const fringe = c => `<path d="M116 96c-4-34 12-52 34-52s38 18 34 52c-4-14-14-24-28-27-10 11-24 17-40 27z" fill="${c.h}" ${OL(c.h, 1.2)}/>
    <path d="M128 58q12-8 26-6" stroke="${lt(c.h, .22)}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const HAIR = {
    bob: { name: 'Bob', cost: 0,
      back: c => `<path d="M112 90c-2-34 16-50 38-50s40 16 38 50c2 16 4 30-2 40q-36 8-72 0c-6-10-4-24-2-40z" fill="${dk(c.h, .14)}" ${OL(c.h)}/>`,
      front: c => fringe(c) + both(`<path d="M117 90c-4 14-4 28 0 40 6 1 10-1 12-4-6-10-8-22-6-36z" fill="${c.h}"/>`) },
    long: { name: 'Long', cost: 0,
      back: c => `<path d="M112 90c-2-34 16-50 38-50s40 16 38 50c4 40 10 88 14 128q-52 14-104 0c4-40 10-88 14-128z" fill="${dk(c.h, .14)}" ${OL(c.h)}/>`,
      front: c => fringe(c) + both(`<path d="M117 90c-6 30-8 66-2 100 6 3 11 1 13-3-6-30-6-66-4-97z" fill="${c.h}"/><path d="M118 120q-2 30 1 60" stroke="${lt(c.h, .2)}" stroke-width="2" fill="none" stroke-linecap="round"/>`) },
    buns: { name: 'Updo', cost: 0,
      back: c => `<circle cx="150" cy="38" r="17" fill="${c.h}" ${OL(c.h)}/><path d="M140 34q10-10 20 0" stroke="${lt(c.h, .22)}" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="${HCAP}" fill="${dk(c.h, .14)}" ${OL(c.h)}/>`,
      front: c => `<path d="M116 96c-2-32 12-50 34-50s36 18 34 50c-6-14-18-28-34-30-16 2-28 16-34 30z" fill="${c.h}" ${OL(c.h, 1.2)}/>
        ${both(`<path d="M119 96q-6 12 0 24q3 6-1 10" stroke="${c.h}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="138" cy="30" r="3" fill="${c.g}"/>`)}` },
    pony: { name: 'Ponytail', cost: 1,
      back: c => `<path d="M176 56c34 6 42 60 30 130-6-30-14-66-32-96z" fill="${dk(c.h, .14)}" ${OL(c.h)}/><path d="${HCAP}" fill="${dk(c.h, .14)}" ${OL(c.h)}/>`,
      front: c => fringe(c) + `<path d="M168 50c6-6 18-4 22 4l-5 8c-5-5-12-7-18-5z" fill="${c.g}"/><path d="M186 64c20 14 24 56 18 92" stroke="${lt(c.h, .2)}" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    braid: { name: 'Braid', cost: 2,
      back: c => `<path d="${HCAP}" fill="${dk(c.h, .14)}" ${OL(c.h)}/>`,
      front: c => fringe(c) + [0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="${(i % 2 ? 121 : 117) + i}" cy="${124 + i * 18}" rx="10" ry="11" fill="${i % 2 ? c.h : dk(c.h, .08)}" ${OL(c.h, 1)}/>`).join('') +
        `<path d="M118 92c-3 12-2 24 0 32" stroke="${c.h}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M124 228l-6 16 14-4z" fill="${c.h}"/>${flower(122, 224, 7, c.g, '#fff')}` },
    curly: { name: 'Curly', cost: 2,
      back: c => [[112, 96, 22], [106, 122, 17], [188, 96, 22], [194, 122, 17], [126, 58, 20], [150, 48, 21], [174, 58, 20]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${dk(c.h, .14)}" ${OL(c.h)}/>`).join(''),
      front: c => [[124, 66, 14], [140, 56, 14], [158, 56, 14], [174, 66, 13], [118, 82, 10], [182, 82, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.h}"/><path d="M${x - r * .5} ${y - r * .2}q${r * .5} -${r * .6} ${r} 0" stroke="${lt(c.h, .22)}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`).join('') },
    waves: { name: 'Mermaid Waves', cost: 3,
      back: c => `<path d="M112 90c-2-34 16-50 38-50s40 16 38 50c6 36 20 64 14 100 10 26 4 50-6 66-12-16-8-32-16-48q-30 8-60 0c-8 16-4 32-16 48-10-16-16-40-6-66-6-36 8-64 14-100z" fill="${dk(c.h, .14)}" ${OL(c.h)}/>`,
      front: c => fringe(c) + both(`<path d="M117 90c-8 24-2 44-8 64 4 20 12 28 10 48 9-4 14-11 14-22-9-18-2-40-9-56 0-12 0-22 1-34z" fill="${c.h}"/>`) + flower(178, 64, 8, lt(c.d, .2), c.g) + flower(188, 76, 5, '#fff', c.g) }
  };

  const CROWN = {
    none: { name: 'None', cost: 0, draw: () => '' },
    tiara: { name: 'Tiara', cost: 0, draw: c => `
      <path d="M116 74q34-22 68 0l-3 6q-31-18-62 0z" fill="${c.g}"/>
      <path d="M127 70l5-12 6 9zM173 70l-5-12-6 9zM142 63l8-18 8 18z" fill="${c.g}"/>
      <circle cx="150" cy="60" r="5" fill="${lt(c.d, .1)}" stroke="#fff" stroke-width="1.5"/><circle cx="132" cy="62" r="2.6" fill="#fff"/><circle cx="168" cy="62" r="2.6" fill="#fff"/>` },
    bow: { name: 'Bow', cost: 0, draw: c => `
      <path d="M106 96q44-46 88 0" stroke="${c.d}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M180 62l-26-14v28zM180 62l26-14v28z" fill="${dk(c.d, .05)}" stroke="${dk(c.d, .1)}" stroke-width="3" stroke-linejoin="round" transform="translate(-2 6)"/>
      <circle cx="178" cy="68" r="7" fill="${lt(c.d, .2)}"/>` },
    flowers: { name: 'Flower Crown', cost: 1, draw: c => {
      let s = '';
      for (let i = 0; i <= 6; i++) { const x = 108 + i * 14, y = 66 + Math.pow((x - 150) / 44, 2) * 26; s += `<ellipse cx="${x + 6}" cy="${y + 4}" rx="6" ry="3" fill="#8fb38a" transform="rotate(30 ${x + 6} ${y + 4})"/>` + flower(x, y, 9, [lt(c.d, .15), '#fff', c.g][i % 3], i % 3 === 1 ? c.g : '#fff'); }
      return s; } },
    crown: { name: 'Crown', cost: 1, draw: c => `
      <path d="M122 72l-4-26 16 14 16-22 16 22 16-14-4 26q-28-8-56 0z" fill="${c.g}"/>
      <path d="M122 72q28-8 56 0v6q-28-8-56 0z" fill="${dk(c.g, .15)}"/>
      <circle cx="118" cy="45" r="4" fill="${c.g}"/><circle cx="150" cy="36" r="4.5" fill="${c.g}"/><circle cx="182" cy="45" r="4" fill="${c.g}"/>
      <circle cx="150" cy="64" r="5" fill="${c.d}"/><circle cx="134" cy="68" r="3" fill="#fff"/><circle cx="166" cy="68" r="3" fill="#fff"/>` },
    hearts: { name: 'Heart Tiara', cost: 2, draw: c => `
      <path d="M116 74q34-22 68 0l-3 6q-31-18-62 0z" fill="${c.g}"/>
      ${heart(150, 50, 12, c.d, `stroke="${c.g}" stroke-width="3"`)}${heart(128, 62, 6, c.g)}${heart(172, 62, 6, c.g)}
      <circle cx="146" cy="46" r="2.5" fill="#fff" opacity=".8"/>` },
    star: { name: 'Star Tiara', cost: 3, draw: c => `
      <path d="M116 74q34-22 68 0l-3 6q-31-18-62 0z" fill="${c.g}"/>
      <path d="M150 62v-10" stroke="${c.g}" stroke-width="4"/>
      ${star(150, 40, 15, c.g, `stroke="${dk(c.g, .1)}" stroke-width="2"`)}${star(150, 40, 7, '#fff')}
      ${sparkle(126, 54, 6, '#fff', 'pr-twinkle')}${sparkle(176, 50, 5, '#fff', 'pr-twinkle')}` },
    royal: { name: 'Royal Crown', cost: 4, draw: c => `
      <path d="M120 74c-2-14 4-30 30-34 26 4 32 20 30 34z" fill="${c.d}"/>
      <path d="M118 74l-6-36 18 16 8-24 12 18 12-18 8 24 18-16-6 36q-32-8-64 0z" fill="${c.g}"/>
      <path d="M118 74q32-8 64 0v8q-32-8-64 0z" fill="#fff" opacity=".9"/>
      ${[124, 136, 150, 164, 176].map(x => `<circle cx="${x}" cy="${76 - (x === 150 ? 2 : 0)}" r="1.8" fill="${INK}"/>`).join('')}
      <circle cx="112" cy="37" r="4" fill="#fff"/><circle cx="138" cy="29" r="4" fill="#fff"/><circle cx="162" cy="29" r="4" fill="#fff"/><circle cx="188" cy="37" r="4" fill="#fff"/>
      ${heart(150, 62, 6, lt(c.d, .3))}` }
  };

  const shoePair = s => both(s);
  const SHOES = {
    slippers: { name: 'Slippers', cost: 0, draw: c => shoePair(`<path d="M133 405c0-7 4-10 10-10s9 4 9 10z" fill="${dk(c.d, .15)}" ${OL(c.d, 1)}/><circle cx="142" cy="398" r="2.4" fill="${c.g}"/>`) },
    ballet: { name: 'Ballet', cost: 0, draw: c => shoePair(`<path d="M138 352l10 10M148 366l-10 10M138 380l10 8" stroke="${dk(c.u, .1)}" stroke-width="2" stroke-linecap="round"/><path d="M134 405c0-7 4-10 9-10s9 4 9 10z" fill="${lt(c.u, .1)}" ${OL(c.u, 1)}/>`) },
    boots: { name: 'Red Boots', cost: 1, draw: c => shoePair(`<path d="M137 346h12v50c5 1 8 4 8 9h-22z" fill="#b8473e" ${OL('#b8473e', 1.2)}/><path d="M136 346h14v6h-14z" fill="${c.g}"/>`) },
    heels: { name: 'Sparkle Heels', cost: 2, draw: c => shoePair(`<path d="M132 404c2-8 6-11 11-11 4 0 8 3 8 8l-2 4z" fill="${c.g}" ${OL(c.g, 1)}/><path d="M148 404l1 6" stroke="${dk(c.g, .25)}" stroke-width="3" stroke-linecap="round"/>${sparkle(140, 398, 3.5, '#fff')}`) },
    crystal: { name: 'Crystal', cost: 3, draw: c => shoePair(`<path d="M132 404c2-8 6-11 11-11 4 0 8 3 8 8l-2 4z" fill="#d8eef6" opacity=".9" stroke="#a9d3e3" stroke-width="1.4"/><path d="M148 404l1 6" stroke="#bfe3ef" stroke-width="3" stroke-linecap="round"/>${sparkle(139, 397, 4, '#fff', 'pr-twinkle')}`) }
  };

  const WAND_HAND = c => `<circle cx="206" cy="231" r="6.2" fill="${c.s}" ${OL(c.s, 1)}/>`;
  const MAGIC = {
    none: { name: 'None', cost: 0, draw: () => '' },
    star: { name: 'Star Wand', cost: 0, draw: c => `<path d="M197 244l20-74" stroke="${dk(c.g, .1)}" stroke-width="5" stroke-linecap="round"/>${star(219, 160, 17, c.g, `stroke="${lt(c.g, .4)}" stroke-width="2"`)}${sparkle(242, 146, 6, '#fff', 'pr-twinkle')}${sparkle(236, 182, 4, c.g, 'pr-twinkle')}` },
    heart: { name: 'Heart Wand', cost: 1, draw: c => `<path d="M197 244l20-74" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M199 236l16-60" stroke="${c.d}" stroke-width="5" stroke-dasharray="4 6"/>${heart(219, 160, 16, c.d, `stroke="${c.g}" stroke-width="3"`)}${sparkle(242, 150, 5, '#fff', 'pr-twinkle')}` },
    bouquet: { name: 'Flowers', cost: 1, draw: c => `<path d="M196 238l6-40M196 238l-4-38M196 238l14-34" stroke="#7da27a" stroke-width="3.5" stroke-linecap="round"/>${flower(202, 194, 11, lt(c.d, .15), c.g)}${flower(190, 198, 10, '#fff', c.g)}${flower(213, 204, 9, c.g, '#fff')}<path d="M184 228h24l-6 16h-12z" fill="${lt(c.d, .3)}"/>` },
    scepter: { name: 'Scepter', cost: 2, draw: c => `<path d="M197 250l18-82" stroke="${c.g}" stroke-width="6" stroke-linecap="round"/><path d="M210 186h14" stroke="${c.g}" stroke-width="5" stroke-linecap="round"/><circle cx="219" cy="160" r="13" fill="${lt(c.d, .15)}" stroke="${c.g}" stroke-width="3"/><circle cx="214" cy="155" r="4" fill="#fff" opacity=".8"/>${sparkle(240, 144, 5, '#fff', 'pr-twinkle')}` },
    rainbow: { name: 'Rainbow Wand', cost: 3, draw: c => `<path d="M197 244l20-74" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${RAINBOW.map((col, i) => `<path d="M${196 - i * 3} ${170 - i * 0}a${24 + i * 3} ${24 + i * 3} 0 0 1 ${48 + i * 6} 0" stroke="${col}" stroke-width="3.5" fill="none" transform="translate(${-3 + i * 0} 0)"/>`).reverse().join('')}${star(219, 168, 10, '#fff')}${sparkle(250, 150, 5, c.g, 'pr-twinkle')}` },
    balloon: { name: 'Balloon', cost: 1, draw: c => `<path d="M197 236q12-40 4-82" stroke="#9a9aa2" stroke-width="1.8" fill="none"/>${heart(202, 128, 26, c.d)}<path d="M196 116q-6 4-6 12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/><path d="M198 150l4 6 4-6z" fill="${dk(c.d, .1)}"/>` }
  };

  const BACK = {
    none: { name: 'None', cost: 0, draw: () => '' },
    cape: { name: 'Cape', cost: 1, abs: true, draw: c => `<path d="M126 142q24-10 48 0l66 252q-90 18-180 0z" fill="${dk(c.u, .12)}" ${OL(c.u)}/>${[[90, 300], [212, 300], [74, 360], [228, 362], [104, 240], [198, 242]].map(([x, y]) => flower(x, y, 6, lt(c.u, .35), c.g)).join('')}<path d="M126 142q24-10 48 0" stroke="${c.g}" stroke-width="5" stroke-linecap="round"/>` },
    bow: { name: 'Big Bow', cost: 1, draw: c => `<path d="M150 222l-62-36v68zM150 222l62-36v68z" fill="${lt(c.g, .2)}" stroke="${c.g}" stroke-width="3" stroke-linejoin="round"/><path d="M144 224l-28 110 18-6 14 14zM156 224l28 110-18-6-14 14z" fill="${c.g}"/>` },
    fairy: { name: 'Fairy Wings', cost: 2, draw: c => both(`<path d="M140 190C110 130 50 120 44 154c-6 30 40 46 96 40z" fill="#fff" opacity=".7" stroke="${lt(c.g, .3)}" stroke-width="3"/><path d="M140 204c-40 4-72 30-60 54 12 22 46 6 62-46z" fill="#fff" opacity=".7" stroke="${lt(c.g, .3)}" stroke-width="3"/><path d="M134 192C110 160 80 148 62 154" stroke="${lt(c.g, .3)}" stroke-width="2" fill="none"/>`) },
    butterfly: { name: 'Butterfly', cost: 3, draw: c => both(`<path d="M140 196C112 112 34 104 30 150c-4 38 50 56 110 46z" fill="${c.d}" stroke="${dk(c.d, .25)}" stroke-width="3"/><path d="M140 206c-46 0-86 26-74 60 10 26 56 14 74-50z" fill="${lt(c.d, .25)}" stroke="${dk(c.d, .25)}" stroke-width="3"/><circle cx="66" cy="150" r="12" fill="#fff" opacity=".85"/><circle cx="92" cy="170" r="6" fill="${c.g}"/><circle cx="92" cy="244" r="8" fill="#fff" opacity=".85"/>`) }
  };

  const PET = {
    none: { name: 'None', cost: 0, draw: () => '' },
    kitty: { name: 'Kitty', cost: 0, draw: c => `
      <path d="M86 400c14-4 22-18 16-34" stroke="#d9d4cf" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="392" rx="26" ry="20" fill="#eeeae4"/>
      <path d="M36 344l4-20 14 14zM84 344l-4-20-14 14z" fill="#e2ddd6"/><path d="M40 338l2-9 6 6zM80 338l-2-9-6 6z" fill="#f2b8bf"/>
      <circle cx="60" cy="352" r="24" fill="#eeeae4"/>
      <circle cx="51" cy="352" r="3.2" fill="${INK}"/><circle cx="69" cy="352" r="3.2" fill="${INK}"/><path d="M57 360l3 3 3-3z" fill="#e48f99"/>
      <path d="M40 358h-10M40 362l-9 3M80 358h10M80 362l9 3" stroke="#bdb6ae" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M48 368q12 4 24 0" stroke="${c.d}" stroke-width="5" stroke-linecap="round"/>${heart(60, 372, 4, c.g)}` },
    bunny: { name: 'Bunny', cost: 1, draw: c => `
      <ellipse cx="60" cy="394" rx="25" ry="19" fill="#fbf8f3" stroke="#e4dcd2" stroke-width="2"/><circle cx="84" cy="398" r="8" fill="#fff" stroke="#e4dcd2" stroke-width="2"/>
      <ellipse cx="48" cy="318" rx="8" ry="22" fill="#fbf8f3" stroke="#e4dcd2" stroke-width="2" transform="rotate(-10 48 318)"/><ellipse cx="72" cy="318" rx="8" ry="22" fill="#fbf8f3" stroke="#e4dcd2" stroke-width="2" transform="rotate(10 72 318)"/>
      <ellipse cx="48" cy="318" rx="4" ry="15" fill="#f4c2c8" transform="rotate(-10 48 318)"/><ellipse cx="72" cy="318" rx="4" ry="15" fill="#f4c2c8" transform="rotate(10 72 318)"/>
      <circle cx="60" cy="356" r="21" fill="#fbf8f3" stroke="#e4dcd2" stroke-width="2"/>
      <circle cx="52" cy="355" r="3" fill="${INK}"/><circle cx="68" cy="355" r="3" fill="${INK}"/><ellipse cx="60" cy="362" rx="3" ry="2.2" fill="#e48f99"/>
      <ellipse cx="47" cy="363" rx="4" ry="2.5" fill="#f3a6ae" opacity=".5"/><ellipse cx="73" cy="363" rx="4" ry="2.5" fill="#f3a6ae" opacity=".5"/>` },
    puppy: { name: 'Puppy', cost: 1, draw: c => `
      <path d="M84 388q14-10 10-24" stroke="#c99e72" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="392" rx="27" ry="20" fill="#dcb68a"/>
      <circle cx="60" cy="352" r="24" fill="#dcb68a"/>
      <ellipse cx="38" cy="352" rx="9" ry="17" fill="#a8774f" transform="rotate(14 38 352)"/><ellipse cx="82" cy="352" rx="9" ry="17" fill="#a8774f" transform="rotate(-14 82 352)"/>
      <ellipse cx="60" cy="364" rx="12" ry="9" fill="#f2e2cc"/>
      <circle cx="51" cy="349" r="3.2" fill="${INK}"/><circle cx="69" cy="349" r="3.2" fill="${INK}"/><ellipse cx="60" cy="360" rx="4.5" ry="3.2" fill="${INK}"/>
      <path d="M58 368q2 8 6 2" fill="#e48f99"/>
      <path d="M44 374q16 6 32 0" stroke="${c.d}" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="381" r="4" fill="${c.g}"/>` },
    bird: { name: 'Bluebird', cost: 2, view: '6 186 104 104', draw: c => `
      <g class="pr-flutter">
      <ellipse cx="58" cy="240" rx="18" ry="15" fill="#8fb7e4"/><path d="M40 236l-14-8 4 14z" fill="#6f9fd3"/>
      <path class="pr-wing" d="M56 236q-4-24 16-26-2 16-16 26z" fill="#6f9fd3"/>
      <ellipse cx="62" cy="246" rx="10" ry="7" fill="#f5e3c8"/>
      <circle cx="68" cy="234" r="2.6" fill="${INK}"/><path d="M75 238l8 2-8 3z" fill="#f0b429"/>
      </g>` },
    dragon: { name: 'Baby Dragon', cost: 3, draw: c => `
      <path d="M86 398q22 0 26-18l6 8" stroke="#86c6ae" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M42 368l-22-20 4 26zM78 368l22-20-4 26z" fill="#b3dbc9"/>
      <ellipse cx="60" cy="392" rx="25" ry="20" fill="#9fd3c0"/><ellipse cx="60" cy="396" rx="14" ry="13" fill="#f3e6c4"/>
      <circle cx="60" cy="352" r="23" fill="#9fd3c0"/>
      <path d="M48 332l-4-12 10 6zM72 332l4-12-10 6z" fill="#f3e6c4"/>
      <circle cx="51" cy="350" r="3.4" fill="${INK}"/><circle cx="69" cy="350" r="3.4" fill="${INK}"/><circle cx="52" cy="349" r="1.1" fill="#fff"/><circle cx="70" cy="349" r="1.1" fill="#fff"/>
      <path d="M53 362q7 5 14 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="44" cy="358" r="3.5" fill="#f3a6ae" opacity=".55"/><circle cx="76" cy="358" r="3.5" fill="#f3a6ae" opacity=".55"/>` },
    unicorn: { name: 'Unicorn', cost: 5, draw: c => `
      <path d="M22 376q-14 16-8 34" stroke="${RAINBOW[5]}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M22 376q-8 18 0 34" stroke="${RAINBOW[0]}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M34 396v18M52 398v16M72 398v16M86 396v18" stroke="#e9e1ea" stroke-width="9" stroke-linecap="round"/>
      <ellipse cx="60" cy="384" rx="38" ry="20" fill="#fbf8fb" stroke="#e6dde6" stroke-width="2"/>
      <path d="M78 378c0-22 4-34 16-42l10 18c-8 6-10 14-10 24z" fill="#fbf8fb"/>
      <path d="M90 330q20-6 26 10 2 12-8 16-12 2-24-8z" fill="#fbf8fb" stroke="#e6dde6" stroke-width="2"/>
      <path d="M100 330l8-24 2 26z" fill="${c.g}"/>
      <path d="M92 332c-10 4-14 14-12 26M86 340c-8 6-10 16-6 26M80 352c-6 6-6 14-2 22" stroke-width="6" stroke-linecap="round" fill="none" stroke="${RAINBOW[0]}"/>
      <path d="M96 330c-8 4-12 10-14 18" stroke="${RAINBOW[4]}" stroke-width="6" stroke-linecap="round" fill="none"/>
      <circle cx="104" cy="340" r="2.8" fill="${INK}"/><circle cx="110" cy="349" r="1.5" fill="#d3c6cf"/><ellipse cx="98" cy="348" rx="3.5" ry="2.3" fill="#f3a6ae" opacity=".6"/>` }
  };

  // ---------- places (stage backdrops) ----------
  const PLACE = {
    castle: { name: 'Castle', cost: 0, dark: false, draw: () => `
      <rect width="300" height="430" fill="#f3e4e2"/>
      ${[40, 150, 260].map(x => `<path d="M${x - 30} 260V120a30 30 0 0 1 60 0v140z" fill="#fbf2ef"/><path d="M${x - 22} 252V124a22 22 0 0 1 44 0v128z" fill="#dfe7ef"/><path d="M${x} 102v150M${x - 22} 176h44" stroke="#fbf2ef" stroke-width="4"/>`).join('')}
      <rect y="300" width="300" height="130" fill="#e7d1cf"/><path d="M150 300l-60 130h120z" fill="#d98a98" opacity=".55"/>
      <path d="M0 300h300" stroke="#dcc2bf" stroke-width="3"/>
      ${[[20, 40], [280, 60], [100, 30], [210, 24]].map(([x, y]) => sparkle(x, y, 6, '#fff', 'pr-twinkle')).join('')}` },
    garden: { name: 'Garden', cost: 0, dark: false, draw: () => `
      <rect width="300" height="430" fill="#e6efe4"/>
      <circle cx="240" cy="70" r="30" fill="#fbf1cf"/>
      <path d="M0 260q50-40 100 0t100 0 100 0v170H0z" fill="#bcd3b5"/>
      ${[20, 70, 120, 180, 230, 280].map((x, i) => `<circle cx="${x}" cy="${256 + (i % 2) * 6}" r="26" fill="#a9c5a2"/>`).join('')}
      <rect y="300" width="300" height="130" fill="#cfe0c8"/>
      ${[[30, 330, '#f2b8bf'], [80, 360, '#fff'], [250, 340, '#f0d58a'], [210, 380, '#f2b8bf'], [270, 400, '#fff'], [20, 410, '#f0d58a']].map(([x, y, col]) => flower(x, y, 8, col, '#f0b429')).join('')}
      <path d="M150 300l-50 130h100z" fill="#e9dcc4" opacity=".7"/>` },
    clouds: { name: 'Clouds', cost: 1, dark: false, draw: () => `
      <rect width="300" height="430" fill="#e6e2f3"/>
      ${RAINBOW.map((col, i) => `<path d="M${-20 + i * 9} 300a${170 - i * 9} ${170 - i * 9} 0 0 1 ${340 - i * 18} 0" stroke="${col}" stroke-width="9" fill="none" opacity=".7"/>`).join('')}
      ${[[30, 300], [80, 312], [150, 304], [220, 312], [270, 300]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="40" fill="#fff"/>`).join('')}
      <rect y="320" width="300" height="110" fill="#fff"/>
      ${[[40, 80], [120, 50], [250, 100]].map(([x, y]) => `<g fill="#fff" opacity=".9"><circle cx="${x}" cy="${y}" r="14"/><circle cx="${x + 16}" cy="${y - 6}" r="18"/><circle cx="${x + 34}" cy="${y}" r="13"/></g>`).join('')}` },
    night: { name: 'Starry Night', cost: 2, dark: true, draw: () => `
      <rect width="300" height="430" fill="#2f3654"/>
      <circle cx="232" cy="74" r="28" fill="#f6efd6"/><circle cx="246" cy="66" r="24" fill="#2f3654"/>
      ${[[30, 50], [80, 110], [130, 40], [170, 130], [40, 190], [270, 170], [110, 200], [200, 30], [260, 240], [20, 260]].map(([x, y], i) => sparkle(x, y, i % 3 ? 4 : 7, '#f6efd6', 'pr-twinkle')).join('')}
      <path d="M0 320q75-30 150 0t150 0v110H0z" fill="#3f4a70"/>
      <path d="M0 350q80-24 160 0t140 0v80H0z" fill="#4a557e"/>` },
    snow: { name: 'Snow Palace', cost: 2, dark: false, draw: () => `
      <rect width="300" height="430" fill="#e3eef5"/>
      <path d="M60 300V160l20-30 20 30v140zM200 300V160l20-30 20 30v140zM110 300V120l40-50 40 50v180z" fill="#f7fbfd"/>
      <path d="M140 300v-50a10 10 0 0 1 20 0v50z" fill="#c9deea"/>
      ${[[150, 90], [80, 150], [220, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y + 20}" r="5" fill="#c9deea"/>`).join('')}
      <rect y="300" width="300" height="130" fill="#fbfdff"/>
      ${[[30, 60], [270, 50], [40, 220], [260, 230], [100, 40], [200, 90]].map(([x, y]) => `<g stroke="#fff" stroke-width="2.5" stroke-linecap="round"><path d="M${x - 7} ${y}h14M${x} ${y - 7}v14M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10"/></g>`).join('')}` }
  };

  const CATS = [
    { id: 'dress', name: 'Dress', parts: DRESS, view: '36 124 228 292', icon: c => `<path d="M40 14q10 4 20 0l4 18q16 20 22 54-36 10-72 0 6-34 22-54z" fill="currentColor"/>` },
    { id: 'hair', name: 'Hair', parts: HAIR, view: '74 14 152 250', icon: () => `<path d="M22 56c-2-30 12-44 28-44s30 14 28 44c2 14 4 26 2 34-6 2-12 0-16-2 2-18 0-30-2-38-6 4-18 6-28 6-2 12-2 22 0 34-6 2-12 2-14-2-2-12 0-22 2-32z" fill="currentColor"/>` },
    { id: 'crown', name: 'Crown', parts: CROWN, view: '104 6 92 92', icon: () => `<path d="M14 72l-4-46 22 20 18-30 18 30 22-20-4 46z" fill="currentColor"/><rect x="14" y="76" width="72" height="10" rx="4" fill="currentColor"/>` },
    { id: 'shoes', name: 'Shoes', parts: SHOES, view: '114 350 72 64', preview: { dress: 'tutu' }, icon: () => `<path d="M10 70c4-16 20-24 34-22 10 2 14 12 26 14 12 2 20 6 20 16v6H10z" fill="currentColor"/>` },
    { id: 'magic', name: 'Magic', parts: MAGIC, view: '172 88 104 160', alone: (p, c) => `<g transform="translate(10 -8)">${p.draw(c)}</g>` + WAND_HAND(c), icon: () => `<path d="M24 86l30-40" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>${star(64, 30, 22, 'currentColor')}` },
    { id: 'back', name: 'Wings', parts: BACK, view: '10 70 280 300', icon: () => `<path d="M48 50C36 20 6 14 6 36c0 18 22 24 42 14zM52 50c12-30 42-36 42-14 0 18-22 24-42 14zM48 56C30 56 14 72 22 84c8 10 22 2 26-28zM52 56c18 0 34 16 26 28-8 10-22 2-26-28z" fill="currentColor"/>` },
    { id: 'pet', name: 'Pet', parts: PET, view: '-4 296 130 124', alone: (p, c) => p.draw(c), icon: () => `<circle cx="50" cy="56" r="28" fill="currentColor"/><path d="M24 44l2-32 20 18zM76 44l-2-32-20 18z" fill="currentColor"/>` },
    { id: 'place', name: 'Place', parts: PLACE, icon: () => `<path d="M8 88V44l14-14 14 14v-8l14-20 14 20v8l14-14 14 14v44z" fill="currentColor"/>` },
    { id: 'colors', name: 'Colors', icon: () => `<path d="M50 10C26 10 8 26 8 48s16 38 38 38c8 0 10-6 8-10-4-8 0-12 8-12h10c14 0 22-10 22-22 0-18-20-32-44-32z" fill="currentColor"/>` }
  ];
  const DEFAULT = { dress: 'gown', hair: 'bob', crown: 'tiara', shoes: 'slippers', magic: 'star', back: 'none', pet: 'kitty', place: 'castle', d: '#d97a8a', u: '#f4ead6', h: '#7a5236', s: '#f1cdb3', g: '#e2b44a' };
  const catOf = id => CATS.find(x => x.id === id);

  // ---------- the whole figure ----------
  function figure(s) {
    const c = { d: s.d, u: s.u || DEFAULT.u, h: s.h, s: s.s, g: s.g };
    const part = (cat, id) => { const p = catOf(cat).parts; return p[id] || p[DEFAULT[cat]]; };
    const dress = part('dress', s.dress), hair = part('hair', s.hair);
    return `
      <ellipse cx="${CX}" cy="410" rx="96" ry="10" fill="#000" opacity=".1"/>
      ${part('back', s.back).abs ? part('back', s.back).draw(c) : `<g transform="translate(0 -24)">${part('back', s.back).draw(c)}</g>`}
      ${hair.back(c)}
      ${dress.short ? legs(c, dress.tights && dress.tights(c)) : ''}
      ${part('shoes', s.shoes).draw(c)}
      ${dress.draw(c)}
      ${arms(c, dress.bare ? null : c.u)}
      ${PUFFS(dress.bodice || c.d)}
      ${head(c)}
      ${hair.front(c)}
      <g transform="translate(150 44) scale(.74) translate(-150 -70)">${part('crown', s.crown).draw(c)}</g>
      <g transform="translate(10 -8)">${part('magic', s.magic).draw(c)}</g>${WAND_HAND(c)}
      ${part('pet', s.pet).draw(c)}`;
  }
  const svg = (s, view, cls) => `<svg class="${cls || ''}" viewBox="${view || `0 0 ${W} ${H}`}" xmlns="http://www.w3.org/2000/svg">${figure(s)}</svg>`;
  const placeSvg = (id, cls) => `<svg class="${cls || ''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">${(PLACE[id] || PLACE.castle).draw()}</svg>`;

  // ---------- saved state ----------
  const key = () => 'princess:' + App.kid.id;
  function load() {
    const d = store.get(key(), null) || {};
    return { sel: Object.assign({}, DEFAULT, d.sel || {}), owned: d.owned || [], gems: d.gems == null ? 3 : d.gems, hunts: d.hunts || 0 };
  }
  const isOwned = (st, cat, id) => catOf(cat).parts[id].cost === 0 || st.owned.includes(cat + ':' + id);
  const gemIco = (n = 20) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}"><path d="M6 3h12l4 6-10 13L2 9z" fill="#ef9bb3" stroke="#c96585" stroke-width="1.4" stroke-linejoin="round"/><path d="M2 9h20M8 3l4 6 4-6M12 9v13" stroke="#c96585" stroke-width="1" fill="none" opacity=".6"/><path d="M7 5l-2 4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/></svg>`;

  // ---------- screen ----------
  function screen() {
    const st = load();
    const save = () => store.set(key(), st);
    let cat = 'dress';

    const placeWrap = h('div', { class: 'pr-place' });
    const figWrap = h('div', { class: 'pr-fig' });
    const stage = h('div', { class: 'pr-stage' }, placeWrap, figWrap);
    const gemsEl = h('div', { class: 'pr-gems' });
    const tabs = h('div', { class: 'pr-tabs' });
    const grid = h('div', { class: 'pr-grid' });
    const countEl = h('div', { class: 'pr-count' });

    function drawFig() { figWrap.innerHTML = svg(st.sel, null, 'pr-svg'); }
    function drawPlace() { placeWrap.innerHTML = placeSvg(st.sel.place); stage.classList.toggle('on-dark', PLACE[st.sel.place] && PLACE[st.sel.place].dark); }
    function drawGems() { gemsEl.innerHTML = gemIco(24) + '<b>' + st.gems + '</b>'; }
    function drawCount() {
      let have = 0, all = 0;
      CATS.forEach(c => { if (!c.parts) return; for (const id in c.parts) { if (id === 'none') continue; all++; if (isOwned(st, c.id, id)) have++; } });
      countEl.innerHTML = '';
      const pct = Math.round(have / all * 100);
      countEl.append(h('div', { class: 'pr-count-bar' }, h('i', { style: { width: pct + '%' } })), h('span', null, have + ' of ' + all + ' treasures'));
    }
    function drawTabs() {
      tabs.innerHTML = '';
      CATS.forEach(c => tabs.append(h('button', { class: 'pr-tab' + (c.id === cat ? ' sel' : ''), onclick: () => { sfx.tap(); cat = c.id; drawTabs(); drawGrid(); } },
        h('span', { class: 'pr-tab-ico', html: `<svg viewBox="0 0 100 100" width="30" height="30">${c.icon()}</svg>` }), h('span', null, c.name))));
    }
    function drawGrid() {
      grid.innerHTML = '';
      grid.classList.toggle('colors', cat === 'colors');
      grid.parentNode && (grid.parentNode.scrollTop = 0);
      if (cat === 'colors') return drawColors();
      const C = catOf(cat);
      for (const id in C.parts) {
        const p = C.parts[id], owned = isOwned(st, cat, id), on = st.sel[cat] === id;
        const preview = Object.assign({}, st.sel, C.preview || {}, { [cat]: id });
        const pc = { d: st.sel.d, u: st.sel.u, h: st.sel.h, s: st.sel.s, g: st.sel.g };
        const art = cat === 'place' ? placeSvg(id) : id === 'none' ? '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="22" fill="none" stroke="#c9c2b6" stroke-width="5"/><path d="M35 65l30-30" stroke="#c9c2b6" stroke-width="5" stroke-linecap="round"/></svg>' : C.alone ? `<svg viewBox="${p.view || C.view}" xmlns="http://www.w3.org/2000/svg">${C.alone(p, pc)}</svg>` : svg(preview, C.view);
        const card = h('button', { class: 'pr-opt' + (on ? ' sel' : '') + (owned ? '' : ' locked'), onclick: () => pick(id) },
          h('div', { class: 'pr-prev' + (cat === 'place' ? ' place' : ''), html: art }),
          h('div', { class: 'pr-oname' }, p.name),
          owned ? null : h('div', { class: 'pr-cost', html: gemIco(16) + p.cost }));
        grid.append(card);
      }
    }
    function drawColors() {
      const row = (label, list, field, cls) => {
        const r = h('div', { class: 'pr-sw-row' });
        list.forEach(([n, hex]) => r.append(h('button', { class: 'pr-sw ' + (cls || '') + (st.sel[field] === hex ? ' sel' : ''), 'aria-label': n, style: { background: hex }, onclick: () => { sfx.pop(); st.sel[field] = hex; save(); drawFig(); drawColors(); } })));
        return h('div', { class: 'pr-sw-group' }, h('div', { class: 'pr-sw-lbl' }, label), r);
      };
      grid.innerHTML = '';
      grid.append(row('Dress', DRESS_COLORS, 'd'), row('Underskirt and sleeves', DRESS_COLORS, 'u'), row('Hair', HAIR_COLORS, 'h'), row('Sparkle', SPARKLE_COLORS, 'g', 'shiny'), row('Skin', SKIN_COLORS, 's'));
    }
    async function pick(id) {
      const p = catOf(cat).parts[id];
      if (!isOwned(st, cat, id)) {
        if (st.gems < p.cost) {
          sfx.nope(); U.speak('Let\'s find more gems in the garden!'); U.toast('You need ' + p.cost + ' gems. Find some in the garden!');
          huntBtn.classList.remove('nudge'); void huntBtn.offsetWidth; huntBtn.classList.add('nudge'); return;
        }
        const i = await U.dialog('Get the ' + p.name + '?', 'It costs ' + p.cost + (p.cost === 1 ? ' gem.' : ' gems.') + ' You have ' + st.gems + '.', [{ label: 'Yes please!', primary: true }, { label: 'Not now' }]);
        if (i !== 0) return;
        st.gems -= p.cost; st.owned.push(cat + ':' + id); sfx.win(); U.speak('Ooh, so pretty!');
        figWrap.classList.remove('pr-pop'); void figWrap.offsetWidth; figWrap.classList.add('pr-pop'); burst(14);
      } else sfx.pop();
      st.sel[cat] = id; save();
      if (cat === 'place') drawPlace(); else drawFig();
      drawGrid(); drawGems(); drawCount();
    }
    function randomize() {
      sfx.pop();
      CATS.forEach(c => { if (!c.parts || c.id === 'place') return; const ids = Object.keys(c.parts).filter(id => isOwned(st, c.id, id)); st.sel[c.id] = ids[(Math.random() * ids.length) | 0]; });
      const pickC = l => l[(Math.random() * l.length) | 0][1];
      st.sel.d = pickC(DRESS_COLORS); do { st.sel.u = pickC(DRESS_COLORS); } while (st.sel.u === st.sel.d); st.sel.h = pickC(HAIR_COLORS); st.sel.g = pickC(SPARKLE_COLORS);
      save(); drawFig(); drawGrid();
    }
    // little sparkles that fly out of the princess
    function burst(n) {
      const r = stage.getBoundingClientRect();
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 120;
        const s = h('div', { class: 'pr-spark', html: `<svg viewBox="-10 -10 20 20" width="100%" height="100%">${sparkle(0, 0, 10, ['#fff', st.sel.g, lt(st.sel.d, .3)][i % 3])}</svg>`,
          style: { left: (r.width / 2) + 'px', top: (r.height * .45) + 'px', '--x': (Math.cos(a) * d) + 'px', '--y': (Math.sin(a) * d) + 'px', animationDelay: (Math.random() * .25) + 's' } });
        stage.append(s); setTimeout(() => s.remove(), 1400);
      }
    }
    let twirlT;
    function twirl() {
      sfx.win(); burst(18);
      figWrap.classList.remove('twirl'); void figWrap.offsetWidth; figWrap.classList.add('twirl');
      clearTimeout(twirlT); twirlT = setTimeout(() => figWrap.classList.remove('twirl'), 1300);
    }
    async function saveImage() {
      try {
        const size = 900;
        const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-65 0 430 430" width="${size}" height="${size}"><svg x="-65" y="0" width="430" height="430" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${(PLACE[st.sel.place] || PLACE.castle).draw()}</svg>${figure(st.sel)}</svg>`);
        const im = await U.loadImage(src);
        const cv = document.createElement('canvas'); cv.width = size; cv.height = size;
        cv.getContext('2d').drawImage(im, 0, 0, size, size);
        await U.art.add(App.kid.id, 'princess', cv.toDataURL('image/png'), 'My princess');
        sfx.ding(); U.toast('Saved to your gallery');
      } catch (e) { console.warn(e); U.toast('Could not save this one'); }
    }

    const huntBtn = h('button', { class: 'pill primary pr-hunt', html: gemIco(22) + '<span>Gem Garden</span>', onclick: () => { sfx.tap(); gemGarden(stage, st, () => { save(); drawGems(); }); } });
    huntBtn.addEventListener('animationend', () => huntBtn.classList.remove('nudge'));
    const tools = h('div', { class: 'pr-tools' },
      h('button', { class: 'pill', onclick: twirl }, 'Twirl'),
      h('button', { class: 'pill', onclick: randomize }, 'Surprise me'),
      h('button', { class: 'round-btn', 'aria-label': 'save', html: U.icon('save'), onclick: saveImage }));
    stage.append(tools);

    drawPlace(); drawFig(); drawGems(); drawTabs(); drawGrid(); drawCount();
    return h('div', { class: 'screen princess' },
      h('div', { class: 'topbar' }, U.ib('home', () => App.home()), h('h1', null, 'Princess'), gemsEl, huntBtn),
      h('div', { class: 'pr-wrap' }, stage,
        h('div', { class: 'pr-panel' }, tabs, h('div', { class: 'pr-grid-wrap' }, grid), countEl)));
  }

  // ---------- Gem Garden: tap the sparkly gems, nothing to lose ----------
  const GEM_COLS = [['#ef9bb3', '#c96585'], ['#a8cde8', '#6f9fc4'], ['#c7b5e6', '#9479c4'], ['#9fdcc8', '#5fae94'], ['#f2d78f', '#c9a240']];
  const gemSvg = ([f, s]) => `<svg viewBox="-4 -4 32 32" width="100%" height="100%"><path d="M6 3h12l4 6-10 13L2 9z" fill="${f}" stroke="${s}" stroke-width="1.4" stroke-linejoin="round"/><path d="M2 9h20M8 3l4 6 4-6M12 9v13" stroke="${s}" stroke-width="1" fill="none" opacity=".55"/><path d="M7 5l-2 4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>${sparkle(21, 1, 3.5, '#fff', 'pr-twinkle')}</svg>`;
  function gemGarden(stage, st, done) {
    const GOAL = 8;
    let found = 0, over = false, spawnT = null;
    const t0 = Date.now();
    const dots = h('div', { class: 'pr-gg-dots' }, Array.from({ length: GOAL }, () => h('i')));
    const field = h('div', { class: 'pr-field' });
    const ov = h('div', { class: 'pr-gg' },
      h('div', { class: 'pr-gg-bg', html: placeSvg('garden') }),
      h('div', { class: 'pr-gg-top' }, h('div', { class: 'pr-gg-lbl' }, 'Find the gems!'), dots, U.ib('close', () => end(false))),
      field);
    stage.append(ov); U.speak('Find the sparkly gems!');
    function spawn() {
      if (over) return;
      const alive = field.querySelectorAll('.pr-gem:not(.got)').length;
      if (alive < 3) {
        const r = field.getBoundingClientRect(), sz = Math.max(84, Math.min(120, r.width / 4.5));
        const g = h('button', { class: 'pr-gem', 'aria-label': 'gem', html: gemSvg(GEM_COLS[(Math.random() * GEM_COLS.length) | 0]),
          style: { width: sz + 'px', height: sz + 'px', left: (Math.random() * (r.width - sz)) + 'px', top: (Math.random() * (r.height - sz)) + 'px', '--r': ((Math.random() - .5) * 24) + 'deg' } });
        const life = setTimeout(() => { g.classList.add('gone'); setTimeout(() => g.remove(), 400); }, 4200);
        g.addEventListener('pointerdown', e => {
          e.preventDefault(); if (g.classList.contains('got') || over) return;
          clearTimeout(life); g.classList.add('got'); sfx.ding();
          dots.children[found].classList.add('on'); found++;
          setTimeout(() => g.remove(), 500);
          if (found >= GOAL) setTimeout(() => end(true), 450);
        });
        field.append(g);
      }
      spawnT = setTimeout(spawn, 900);
    }
    async function end(won) {
      if (over) return; over = true; clearTimeout(spawnT);
      ov.remove();
      if (!won) return;
      const secs = Math.round((Date.now() - t0) / 1000), fast = secs <= 25, earn = fast ? 4 : 3;
      st.gems += earn; st.hunts++; done();
      U.speak('You found them all!');
      await U.celebrate('You found them all!', '+' + earn + ' gems' + (fast ? ' · super speedy!' : ''), [{ label: 'Back to dress up', primary: true }]);
    }
    setTimeout(spawn, 400);
  }

  return { screen, figure, svg, DEFAULT };
})();
