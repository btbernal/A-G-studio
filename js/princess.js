// Princess Studio: dress up an original princess, find gems in the garden, unlock new outfits
const PRINCESS = (() => {
  const { h, store, sfx } = U;
  const W = 300, H = 430, CX = 150;

  // ---------- colours ----------
  const mix = (hex, to, f) => { const a = U.hexToRgb(hex), b = U.hexToRgb(to); return U.rgbToHex(...a.map((v, i) => Math.round(v + (b[i] - v) * f))); };
  const dk = (hex, f) => mix(hex, '#000000', f), lt = (hex, f) => mix(hex, '#ffffff', f);
  const DRESS_COLORS = [
    ['Blush', '#eaa9b8'], ['Rose', '#d9697f'], ['Peach', '#f1b48f'], ['Butter', '#f0d58a'], ['Mint', '#9fd3c0'], ['Sage', '#a7bd94'],
    ['Sky', '#9cc6e4'], ['Lilac', '#b9a0d9'], ['Lavender', '#d6c9ee'], ['Plum', '#8a5a8c'], ['Navy', '#4a557e'], ['Snow', '#f4f0e8']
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

  // ---------- body and face ----------
  const head = c => `
    <rect x="141" y="146" width="18" height="24" rx="6" fill="${dk(c.s, .1)}"/>
    <path d="M104 108C104 78 124 64 150 64s46 14 46 44c0 31-20 50-46 50s-46-19-46-50z" fill="${c.s}"/>
    ${both(`<ellipse cx="132" cy="117" rx="5.6" ry="7" fill="${INK}"/><circle cx="133.8" cy="114.4" r="2.1" fill="#fff"/><path d="M125 111l-4-3M126.5 108.5l-2.5-4" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="121" cy="132" rx="8" ry="5.5" fill="#f08c8c" opacity=".32"/><path d="M125 101q7-4 14-1" stroke="${dk(c.h, .1)}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>`)}
    <path d="M148 125q2 2 4 0" stroke="${dk(c.s, .25)}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M141 135q9 8 18 0" stroke="#b5525a" stroke-width="3" fill="#fff" stroke-linecap="round" stroke-linejoin="round"/>`;
  const arms = c => both(`<path d="M124 176Q110 204 105 234" stroke="${c.s}" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="104" cy="238" r="8.5" fill="${c.s}"/>`);
  const legs = (c, col) => both(`<path d="M136 270v122" stroke="${col || c.s}" stroke-width="14" stroke-linecap="round"/>`);

  // ---------- parts ----------
  // each draws with c = { d: dress, h: hair, s: skin, g: sparkle }
  const BODICE = (c, col) => `
    <path d="M124 166q13-5 26 3 13-8 26-3l4 14q-7 22-8 44-22 7-44 0-1-22-8-44z" fill="${col || c.d}"/>
    <path d="M130 168q10-3 20 4 10-7 20-4" stroke="${lt(col || c.d, .35)}" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${both(`<ellipse cx="121" cy="175" rx="15" ry="12" fill="${lt(col || c.d, .18)}"/><path d="M110 178q11 6 22 0" stroke="${dk(col || c.d, .1)}" stroke-width="2" fill="none" opacity=".6"/>`)}`;
  const SASH = c => `<path d="M128 216q22 7 44 0v9q-22 7-44 0z" fill="${c.g}"/>${heart(150, 220, 6, lt(c.g, .25))}`;
  const GOWN_PATH = 'M130 218q20 8 40 0c36 42 66 108 72 170q-92 26-184 0c6-62 36-128 72-170z';
  const DRESS = {
    gown: { name: 'Ball Gown', cost: 0, draw: c => `
      <path d="${GOWN_PATH}" fill="${c.d}"/>
      <path d="M170 218c36 42 66 108 72 170q-20 6-42 9c4-60-6-120-30-179z" fill="${dk(c.d, .07)}"/>
      <path d="M150 228q-3 90 0 182M138 226q-24 80-38 178M162 226q24 80 38 178" stroke="${lt(c.d, .3)}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M62 384q88 24 176 0" stroke="${c.g}" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${BODICE(c)}${SASH(c)}` },
    tutu: { name: 'Ballerina', cost: 0, short: true, tights: c => lt(c.d, .55), draw: c => `
      <path d="M126 214q24 8 48 0 26 26 44 66${scallop(82, 218, 280, 9, 12)}q18-40 44-66z" fill="${lt(c.d, .28)}"/>
      <path d="M128 214q22 8 44 0 18 22 32 56${scallop(96, 204, 270, 7, 10)}q14-34 32-56z" fill="${c.d}"/>
      <path d="M118 244l-6 20M134 238l-3 24M150 236v26M166 238l3 24M182 244l6 20" stroke="${lt(c.d, .5)}" stroke-width="2.5" stroke-linecap="round"/>
      ${BODICE(c)}${SASH(c)}` },
    tiers: { name: 'Ruffles', cost: 2, draw: c => `
      <path d="M100 322h100q24 30 34 66${scallop(62, 238, 388, 9, 12)}q12-36 32-66z" fill="${dk(c.d, .05)}"/>
      <path d="M112 270h76q14 26 22 56${scallop(86, 214, 330, 8, 11)}q8-30 22-56z" fill="${c.d}"/>
      <path d="M130 218q20 8 40 0 14 24 20 54${scallop(106, 194, 276, 6, 10)}q6-30 20-54z" fill="${lt(c.d, .18)}"/>
      <path d="M70 384${scallop(70, 230, 384, 9, 8).replace(/^Q/, 'M230 384Q')}" stroke="${c.g}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      ${both(`<circle cx="122" cy="300" r="4" fill="${c.g}"/><circle cx="104" cy="356" r="4" fill="${c.g}"/>`)}<circle cx="150" cy="356" r="4" fill="${c.g}"/>
      ${BODICE(c)}${SASH(c)}` },
    petal: { name: 'Fairy', cost: 2, short: true, draw: c => `
      <path d="M130 218q20 8 40 0l42 78-22-8 2 40-26-30-16 44-16-44-26 30 2-40-22 8z" fill="${lt(c.d, .3)}"/>
      <path d="M132 218q18 7 36 0l26 66-18-6-4 32-22-26-22 26-4-32-18 6z" fill="${c.d}"/>
      <path d="M150 230v70M140 228l-14 50M160 228l14 50" stroke="${lt(c.d, .45)}" stroke-width="2.5" stroke-linecap="round"/>
      ${sparkle(118, 300, 6, c.g)}${sparkle(184, 286, 5, c.g)}${sparkle(152, 318, 5, '#fff')}
      ${BODICE(c)}${SASH(c)}` },
    mermaid: { name: 'Mermaid', cost: 3, draw: c => `
      <path d="M130 218q20 8 40 0c10 40 8 80-2 116 20 22 46 42 58 58q-76 22-152 0c12-16 38-36 58-58-10-36-12-76-2-116z" fill="${c.d}"/>
      <path d="M132 334q18 8 36 0" stroke="${c.g}" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${[244, 266, 288, 310].map((y, i) => [0, 1, 2].map(k => `<path d="M${136 + k * 10 + (i % 2) * 5} ${y}q5 7 10 0" stroke="${lt(c.d, .35)}" stroke-width="2.2" fill="none"/>`).join('')).join('')}
      <path d="M150 344v46M132 342l-30 44M168 342l30 44" stroke="${dk(c.d, .12)}" stroke-width="2.5" stroke-linecap="round"/>
      ${BODICE(c)}${SASH(c)}` },
    starry: { name: 'Star Gown', cost: 4, draw: c => `
      <path d="${GOWN_PATH}" fill="${dk(c.d, .08)}"/>
      <path d="M130 218q20 8 40 0c26 30 46 72 56 116${scallop(74, 226, 334, 7, 18)}c10-44 30-86 56-116z" fill="${lt(c.d, .2)}" opacity=".9"/>
      ${[[96, 362], [122, 376], [150, 366], [178, 378], [206, 360], [114, 300], [186, 302], [150, 290], [134, 254], [168, 258]].map(([x, y], i) => star(x, y, i % 3 ? 5 : 7, i % 2 ? c.g : '#fff')).join('')}
      <path d="M62 384q88 24 176 0" stroke="${c.g}" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${BODICE(c)}${SASH(c)}` },
    rainbow: { name: 'Rainbow', cost: 5, draw: c => {
      const top = 218, bot = 386, n = RAINBOW.length, xl = y => 130 - (y - top) / (bot - top) * 70, xr = y => 300 - xl(y);
      let s = '';
      RAINBOW.forEach((col, i) => { const a = top + (bot - top) * i / n, b = top + (bot - top) * (i + 1) / n + (i < n - 1 ? 1 : 0);
        s += i < n - 1 ? `<path d="M${xl(a)} ${a}L${xr(a)} ${a}L${xr(b)} ${b}L${xl(b)} ${b}z" fill="${col}"/>` : `<path d="M${xl(a)} ${a}L${xr(a)} ${a}L${xr(b)} ${b}q-90 22-180 0z" fill="${col}"/>`; });
      return `<path d="M130 218q20 8 40 0z" fill="${RAINBOW[0]}"/>${s}
        <path d="M150 228v176M136 228l-26 172M164 228l26 172" stroke="#fff" stroke-width="2.5" opacity=".45" stroke-linecap="round"/>
        ${BODICE(c, '#f7f1ec')}${SASH(c)}`; } }
  };

  const HAIR = {
    bob: { name: 'Bob', cost: 0,
      back: c => `<path d="M98 106c-2-40 24-54 52-54s54 14 52 54c2 28 4 54-2 68q-50 10-100 0c-6-14-4-40-2-68z" fill="${dk(c.h, .12)}"/>`,
      front: c => `<path d="M100 114c-2-44 22-60 50-60s52 16 50 60c-4-12-10-20-20-22q-30 8-60 0c-10 2-16 10-20 22z" fill="${c.h}"/>
        ${both(`<path d="M101 108c-4 24-4 50 0 66 8 2 14 0 18-4-8-18-10-40-8-60z" fill="${c.h}"/>`)}
        <path d="M118 68q16-10 34-8" stroke="${lt(c.h, .25)}" stroke-width="4" fill="none" stroke-linecap="round"/>` },
    long: { name: 'Long', cost: 0,
      back: c => `<path d="M100 104c-2-38 22-52 50-52s52 14 50 52c2 46 8 96 12 132q-62 18-124 0c4-36 10-86 12-132z" fill="${dk(c.h, .12)}"/>`,
      front: c => `<path d="M100 112c-2-42 22-58 50-58s52 16 50 58c-4-16-14-28-28-34-12 14-38 22-60 24-6 2-10 6-12 10z" fill="${c.h}"/>
        ${both(`<path d="M101 106c-6 30-6 74 2 104 8 4 14 2 18-2-10-30-12-66-8-98z" fill="${c.h}"/>`)}
        <path d="M120 68q16-10 34-8" stroke="${lt(c.h, .25)}" stroke-width="4" fill="none" stroke-linecap="round"/>` },
    buns: { name: 'Buns', cost: 0,
      back: c => both(`<circle cx="108" cy="68" r="21" fill="${c.h}"/><path d="M98 62q10-8 20 2" stroke="${lt(c.h, .25)}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`) + `<path d="M100 108c-2-38 22-54 50-54s52 16 50 54c0 16-2 30-6 40h-88c-4-10-6-24-6-40z" fill="${dk(c.h, .12)}"/>`,
      front: c => `<path d="M100 114c-2-44 22-60 50-60s52 16 50 60c-4-12-10-20-20-22q-30 8-60 0c-10 2-16 10-20 22z" fill="${c.h}"/>
        ${both(`<path d="M101 108c-3 16-2 30 2 40 6 0 10-2 12-6-6-12-8-24-6-38z" fill="${c.h}"/>`)}
        ${both(`<circle cx="118" cy="62" r="5" fill="${c.g}"/>`)}` },
    pony: { name: 'Ponytail', cost: 1,
      back: c => `<path d="M178 64c40 6 50 64 34 140-4-34-14-70-34-102z" fill="${dk(c.h, .12)}"/><path d="M100 108c-2-38 22-54 50-54s52 16 50 54c0 16-2 30-6 40h-88c-4-10-6-24-6-40z" fill="${dk(c.h, .12)}"/>`,
      front: c => `<path d="M100 114c-2-44 22-60 50-60s52 16 50 60c-6-18-20-30-38-34-16 14-38 20-54 22-4 4-6 8-8 12z" fill="${c.h}"/>
        ${both(`<path d="M101 108c-3 16-2 30 2 40 6 0 10-2 12-6-6-12-8-24-6-38z" fill="${c.h}"/>`)}
        <path d="M168 58c8-6 22-4 26 4l-6 10c-6-6-14-8-22-6z" fill="${c.g}"/>
        <path d="M184 70c24 14 28 60 22 100" stroke="${lt(c.h, .2)}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>` },
    braid: { name: 'Braid', cost: 2,
      back: c => `<path d="M100 108c-2-38 22-54 50-54s52 16 50 54c0 16-2 30-6 40h-88c-4-10-6-24-6-40z" fill="${dk(c.h, .12)}"/>`,
      front: c => `<path d="M100 114c-2-44 22-60 50-60s52 16 50 60c-6-18-22-30-42-32-14 12-34 20-52 22-2 2-4 6-6 10z" fill="${c.h}"/>
        ${[0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="${(i % 2 ? 112 : 104) + i * 1.5}" cy="${150 + i * 20}" rx="13" ry="13" fill="${i % 2 ? c.h : dk(c.h, .08)}"/>`).join('')}
        <path d="M100 112c-2 14 0 28 4 38" stroke="${c.h}" stroke-width="12" fill="none" stroke-linecap="round"/>
        <path d="M105 266l-6 18 18-4z" fill="${c.h}"/>${flower(110, 262, 9, c.g, '#fff')}
        <path d="M200 108c3 16 2 30-2 40-6 0-10-2-12-6 6-12 8-24 6-38z" fill="${c.h}"/>` },
    curly: { name: 'Curly', cost: 2,
      back: c => { const pts = [[104, 84], [96, 112], [98, 140], [104, 166], [116, 186], [196, 84], [204, 112], [202, 140], [196, 166], [184, 186], [120, 62], [150, 52], [180, 62]]; return pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="22" fill="${dk(c.h, .12)}"/>`).join(''); },
      front: c => [[112, 82, 18], [132, 68, 19], [152, 64, 19], [172, 70, 18], [190, 86, 17], [102, 106, 13], [198, 106, 13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.h}"/><path d="M${x - r * .5} ${y - r * .2}q${r * .5} -${r * .6} ${r} 0" stroke="${lt(c.h, .25)}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('') },
    waves: { name: 'Mermaid Waves', cost: 3,
      back: c => `<path d="M100 104c-2-38 22-52 50-52s52 14 50 52c6 40 22 70 16 110 10 28 4 54-6 70-14-18-8-36-18-52q-42 8-84 0c-10 16-4 34-18 52-10-16-16-42-6-70-6-40 10-70 16-110z" fill="${dk(c.h, .12)}"/>`,
      front: c => `<path d="M100 112c-2-42 22-58 50-58s52 16 50 58c-4-16-14-28-28-34-12 14-38 22-60 24-6 2-10 6-12 10z" fill="${c.h}"/>
        ${both(`<path d="M101 106c-8 26-2 48-8 70 4 22 14 30 12 52 10-4 16-12 16-24-10-20-2-44-10-62 0-12 0-24 2-36z" fill="${c.h}"/>`)}
        ${flower(184, 84, 11, lt(c.d, .2), c.g)}${flower(196, 100, 7, '#fff', c.g)}` }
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
    slippers: { name: 'Slippers', cost: 0, draw: c => shoePair(`<path d="M124 398c0-8 6-12 12-12s12 4 12 12v8h-24z" fill="${c.d}"/><ellipse cx="136" cy="406" rx="14" ry="6" fill="${dk(c.d, .15)}"/>${flower(136, 394, 5, '#fff', c.g)}`) },
    ballet: { name: 'Ballet', cost: 0, draw: c => shoePair(`<path d="M129 372l14 12M143 372l-14 12" stroke="${lt(c.d, .2)}" stroke-width="2.5" stroke-linecap="round"/><path d="M125 400c0-8 5-12 11-12s11 4 11 12v6h-22z" fill="${lt(c.d, .35)}"/><ellipse cx="136" cy="406" rx="13" ry="5.5" fill="${lt(c.d, .1)}"/>`) },
    boots: { name: 'Boots', cost: 1, draw: c => shoePair(`<path d="M127 354h18v40c6 2 10 6 10 12h-30z" fill="${dk(c.d, .25)}"/><path d="M126 354h20v8h-20z" fill="#fff"/><path d="M127 404h28" stroke="${dk(c.d, .45)}" stroke-width="4" stroke-linecap="round"/>`) },
    heels: { name: 'Sparkle Heels', cost: 2, draw: c => shoePair(`<path d="M124 402c2-10 8-14 14-14 6 0 10 4 10 10l-2 8h-22z" fill="${c.g}"/><path d="M144 404l2 8" stroke="${dk(c.g, .2)}" stroke-width="4" stroke-linecap="round"/>${sparkle(133, 396, 4, '#fff')}`) },
    crystal: { name: 'Crystal', cost: 3, draw: c => shoePair(`<path d="M124 402c2-10 8-14 14-14 6 0 10 4 10 10l-2 8h-22z" fill="#d8eef6" opacity=".9" stroke="#fff" stroke-width="2"/><path d="M144 404l2 8" stroke="#bfe3ef" stroke-width="4" stroke-linecap="round"/>${sparkle(131, 395, 5, '#fff', 'pr-twinkle')}`) }
  };

  const WAND_HAND = c => `<circle cx="196" cy="238" r="8.5" fill="${c.s}"/>`;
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
    cape: { name: 'Cape', cost: 1, draw: c => `<path d="M124 166q26-10 52 0l56 222q-82 22-164 0z" fill="${dk(c.d, .22)}"/><path d="M124 166q26-10 52 0" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>` },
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
    { id: 'dress', name: 'Dress', parts: DRESS, view: '40 150 220 272', icon: c => `<path d="M40 14q10 4 20 0l4 18q16 20 22 54-36 10-72 0 6-34 22-54z" fill="currentColor"/>` },
    { id: 'hair', name: 'Hair', parts: HAIR, view: '76 30 148 250', icon: () => `<path d="M22 56c-2-30 12-44 28-44s30 14 28 44c2 14 4 26 2 34-6 2-12 0-16-2 2-18 0-30-2-38-6 4-18 6-28 6-2 12-2 22 0 34-6 2-12 2-14-2-2-12 0-22 2-32z" fill="currentColor"/>` },
    { id: 'crown', name: 'Crown', parts: CROWN, view: '96 22 108 82', icon: () => `<path d="M14 72l-4-46 22 20 18-30 18 30 22-20-4 46z" fill="currentColor"/><rect x="14" y="76" width="72" height="10" rx="4" fill="currentColor"/>` },
    { id: 'shoes', name: 'Shoes', parts: SHOES, view: '108 342 84 78', preview: { dress: 'tutu' }, icon: () => `<path d="M10 70c4-16 20-24 34-22 10 2 14 12 26 14 12 2 20 6 20 16v6H10z" fill="currentColor"/>` },
    { id: 'magic', name: 'Magic', parts: MAGIC, view: '162 96 104 160', alone: (p, c) => p.draw(c) + WAND_HAND(c), icon: () => `<path d="M24 86l30-40" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>${star(64, 30, 22, 'currentColor')}` },
    { id: 'back', name: 'Wings', parts: BACK, view: '20 110 260 260', icon: () => `<path d="M48 50C36 20 6 14 6 36c0 18 22 24 42 14zM52 50c12-30 42-36 42-14 0 18-22 24-42 14zM48 56C30 56 14 72 22 84c8 10 22 2 26-28zM52 56c18 0 34 16 26 28-8 10-22 2-26-28z" fill="currentColor"/>` },
    { id: 'pet', name: 'Pet', parts: PET, view: '-4 296 130 124', alone: (p, c) => p.draw(c), icon: () => `<circle cx="50" cy="56" r="28" fill="currentColor"/><path d="M24 44l2-32 20 18zM76 44l-2-32-20 18z" fill="currentColor"/>` },
    { id: 'place', name: 'Place', parts: PLACE, icon: () => `<path d="M8 88V44l14-14 14 14v-8l14-20 14 20v8l14-14 14 14v44z" fill="currentColor"/>` },
    { id: 'colors', name: 'Colors', icon: () => `<path d="M50 10C26 10 8 26 8 48s16 38 38 38c8 0 10-6 8-10-4-8 0-12 8-12h10c14 0 22-10 22-22 0-18-20-32-44-32z" fill="currentColor"/>` }
  ];
  const DEFAULT = { dress: 'gown', hair: 'bob', crown: 'tiara', shoes: 'slippers', magic: 'star', back: 'none', pet: 'kitty', place: 'castle', d: '#eaa9b8', h: '#7a5236', s: '#f1cdb3', g: '#e2b44a' };
  const catOf = id => CATS.find(x => x.id === id);

  // ---------- the whole figure ----------
  function figure(s) {
    const c = { d: s.d, h: s.h, s: s.s, g: s.g };
    const part = (cat, id) => { const p = catOf(cat).parts; return p[id] || p[DEFAULT[cat]]; };
    const dress = part('dress', s.dress), hair = part('hair', s.hair);
    return `
      <ellipse cx="${CX}" cy="410" rx="96" ry="10" fill="#000" opacity=".1"/>
      ${part('back', s.back).draw(c)}
      ${hair.back(c)}
      ${dress.short ? legs(c, dress.tights && dress.tights(c)) : ''}
      ${part('shoes', s.shoes).draw(c)}
      ${dress.draw(c)}
      ${arms(c)}
      ${head(c)}
      ${hair.front(c)}
      ${part('crown', s.crown).draw(c)}
      ${part('magic', s.magic).draw(c)}${WAND_HAND(c)}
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
        const pc = { d: st.sel.d, h: st.sel.h, s: st.sel.s, g: st.sel.g };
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
      grid.append(row('Dress', DRESS_COLORS, 'd'), row('Hair', HAIR_COLORS, 'h'), row('Sparkle', SPARKLE_COLORS, 'g', 'shiny'), row('Skin', SKIN_COLORS, 's'));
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
      st.sel.d = pickC(DRESS_COLORS); st.sel.h = pickC(HAIR_COLORS); st.sel.g = pickC(SPARKLE_COLORS);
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
