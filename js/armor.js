// Armor Lab: suit up an original armored hero, earn bolts in training, unlock new parts
const ARMOR = (() => {
  const { h, store, sfx } = U;
  const W = 300, H = 430, CX = 150;

  // ---------- colours ----------
  const mix = (hex, to, f) => { const a = U.hexToRgb(hex), b = U.hexToRgb(to); return U.rgbToHex(...a.map((v, i) => Math.round(v + (b[i] - v) * f))); };
  const dk = (hex, f) => mix(hex, '#000000', f), lt = (hex, f) => mix(hex, '#ffffff', f);
  const ARMOR_COLORS = [
    ['Navy Steel', '#3f5170'], ['Gunmetal', '#5d6370'], ['Steel', '#8794a1'], ['Slate', '#4d5a6b'], ['Snow', '#e7e5df'], ['Sand', '#c8b48f'], ['Navy', '#33506f'], ['Sky', '#6ea8c9'],
    ['Forest', '#5c7257'], ['Rust', '#b3573f'], ['Orange', '#d97f3d'], ['Gold', '#c9a240'], ['Plum', '#6f5c97'], ['Night', '#34373f']
  ];
  const VISOR_COLORS = [['Teal', '#3fd6cc'], ['Amber', '#ffb938'], ['Ruby', '#ff5d5d'], ['Ice', '#a6e1ff'], ['Lime', '#a8e65c'], ['Violet', '#b993ff'], ['Silver', '#e3e8ee'], ['Pink', '#ff8fc4']];
  const SUIT = '#262a32';

  // ---------- mirror helper: parts are drawn on the left side and copied to the right ----------
  const both = s => s + `<g transform="matrix(-1 0 0 1 ${W} 0)">${s}</g>`;
  const glow = (d, c, extra) => `<path class="ar-glow" d="${d}" fill="${c}" ${extra || ''}/>`;

  // ---------- parts ----------
  // each part: draw(c) where c = { a: armor, t: trim, v: visor }
  const HELMET = {
    scout: { name: 'Scout', cost: 0, draw: c => `
      <path d="M112 84C112 52 128 36 150 36s38 16 38 48l-2 20c-2 12-14 18-36 18s-34-6-36-18z" fill="${c.a}"/>
      <path d="M122 62c6-12 16-18 28-18" stroke="${lt(c.a, .35)}" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${both(`<path d="M113 90l18 5 4 24c-11-2-19-8-21-16z" fill="${c.t}"/>`)}
      <path d="M124 72h52a3 3 0 013 3v9a3 3 0 01-3 3h-15v20a3 3 0 01-3 3h-16a3 3 0 01-3-3V87h-15a3 3 0 01-3-3v-9a3 3 0 013-3z" fill="${dk(c.a, .5)}"/>
      ${glow('M127 75h46v9h-16v20h-14V84h-16z', c.v)}
      <path d="M131 78h14" stroke="#fff" stroke-width="2.5" opacity=".6" stroke-linecap="round"/>` },
    owl: { name: 'Owl', cost: 0, draw: c => `
      <path d="M110 80c0-30 18-46 40-46s40 16 40 46c0 24-14 42-40 42s-40-18-40-42z" fill="${c.a}"/>
      <path d="M116 64q34-12 68 0l-2 9q-32-10-64 0z" fill="${c.t}"/>
      ${both(`<circle cx="133" cy="89" r="14" fill="${dk(c.a, .5)}"/>${glow('M133 79a10 10 0 110 20 10 10 0 010-20z', c.v)}<circle cx="129" cy="85" r="3" fill="#fff" opacity=".7"/>`)}
      <rect x="139" y="105" width="22" height="11" rx="3" fill="${dk(c.a, .35)}"/>
      <path d="M144 107v7M150 107v7M156 107v7" stroke="${dk(c.a, .6)}" stroke-width="2"/>` },
    ridge: { name: 'Ridge', cost: 2, draw: c => `
      <path d="M139 46q6-34 30-30-10 10-11 30z" fill="${c.t}"/>
      <path d="M112 86c0-32 16-46 38-46s38 14 38 46l-4 24-18 12h-32l-18-12z" fill="${c.a}"/>
      <path d="M122 60c6-10 16-14 28-14" stroke="${lt(c.a, .35)}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M118 77h64l-5 17h-54z" fill="${dk(c.a, .5)}"/>
      ${glow('M122 80h56l-3 11h-50z', c.v)}
      <path d="M133 100h34l-4 21h-26z" fill="${c.t}"/>
      <path d="M141 106v10M150 106v10M159 106v10" stroke="${dk(c.t, .4)}" stroke-width="2.5" stroke-linecap="round"/>` },
    fox: { name: 'Fox', cost: 2, draw: c => `
      ${both(`<path d="M117 66l-8-40 30 26z" fill="${c.t}"/><path d="M118 60l-4-22 15 14z" fill="${dk(c.t, .3)}"/>`)}
      <path d="M113 72q37-36 74 0l-2 30-35 22-35-22z" fill="${c.a}"/>
      <path d="M121 77l29 18 29-18-2 14-27 18-27-18z" fill="${dk(c.a, .5)}"/>
      ${glow('M124 81l26 16 26-16-1 7-25 16-25-16z', c.v)}
      <path d="M145 113l5 4 5-4" stroke="${dk(c.a, .4)}" stroke-width="2.5" fill="none" stroke-linecap="round"/>` },
    titan: { name: 'Titan', cost: 3, draw: c => `
      <rect x="138" y="31" width="24" height="12" rx="4" fill="${c.t}"/>
      <path d="M108 62c0-14 8-22 22-22h40c14 0 22 8 22 22v46c0 10-6 16-16 16h-52c-10 0-16-6-16-16z" fill="${c.a}"/>
      <path d="M116 52h68" stroke="${lt(c.a, .3)}" stroke-width="5" stroke-linecap="round"/>
      <rect x="114" y="67" width="72" height="22" rx="8" fill="${dk(c.a, .5)}"/>
      ${glow('M124 71h52a5 5 0 015 5v4a5 5 0 01-5 5h-52a5 5 0 01-5-5v-4a5 5 0 015-5z', c.v)}
      <path d="M118 96h64v12c0 6-4 10-10 10h-44c-6 0-10-4-10-10z" fill="${c.t}"/>
      <path d="M132 101v12M142 101v12M158 101v12M168 101v12" stroke="${dk(c.t, .4)}" stroke-width="3" stroke-linecap="round"/>` },
    comet: { name: 'Comet', cost: 3, draw: c => `
      <path d="M176 56l20-34" stroke="${c.t}" stroke-width="4" stroke-linecap="round"/>
      ${glow('M196 15a7 7 0 110 14 7 7 0 010-14z', c.v)}
      ${both(`<circle cx="112" cy="86" r="11" fill="${c.t}"/><circle cx="112" cy="86" r="4" fill="${dk(c.t, .4)}"/>`)}
      <path d="M114 82c0-28 14-44 36-44s36 16 36 44c0 26-14 40-36 40s-36-14-36-40z" fill="${c.a}"/>
      <path d="M124 60c6-10 14-14 26-14" stroke="${lt(c.a, .35)}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="150" cy="86" r="20" fill="${dk(c.a, .5)}"/>
      ${glow('M150 72a14 14 0 110 28 14 14 0 010-28z', c.v)}
      <circle cx="145" cy="81" r="4.5" fill="#fff" opacity=".7"/>` }
  };
  const CHEST = {
    plate: { name: 'Plate', cost: 0, draw: c => `
      <path d="M105 128q45-10 90 0l2 44q-24 26-47 27-23-1-47-27z" fill="${c.a}"/>
      ${both(`<path d="M112 139q18-6 34-2v33q-18 2-34-10z" fill="${lt(c.a, .14)}"/>`)}
      <path d="M150 126v72" stroke="${dk(c.a, .2)}" stroke-width="3"/>
      ${both(`<path d="M116 176l18 10M124 150l14-4" stroke="${dk(c.a, .45)}" stroke-width="1.5" stroke-linecap="round"/><circle cx="118" cy="134" r="2" fill="${lt(c.a, .4)}"/>`)}
      <path d="M119 201h62l-4 42h-54z" fill="${dk(c.a, .18)}"/>
      <path d="M125 215h50M127 229h46" stroke="${dk(c.a, .38)}" stroke-width="3" stroke-linecap="round"/>` },
    vest: { name: 'Vest', cost: 0, draw: c => `
      <path d="M110 128q40-8 80 0l2 112h-84z" fill="${c.a}"/>
      <path d="M150 128v112" stroke="${dk(c.a, .2)}" stroke-width="3"/>
      <path d="M112 132l72 104" stroke="${c.t}" stroke-width="14" stroke-linecap="round"/>
      <rect x="126" y="160" width="16" height="16" rx="3" fill="${dk(c.t, .25)}"/><rect x="150" y="194" width="16" height="16" rx="3" fill="${dk(c.t, .25)}"/>
      <rect x="118" y="214" width="22" height="20" rx="4" fill="${dk(c.a, .25)}"/>` },
    core: { name: 'Power Core', cost: 2, draw: c => `
      <path d="M105 128q45-10 90 0l2 44q-24 26-47 27-23-1-47-27z" fill="${c.a}"/>
      ${both(`<path d="M150 166l-34-28M150 166l-40 6" stroke="${c.t}" stroke-width="6" stroke-linecap="round"/>`)}
      <circle cx="150" cy="166" r="19" fill="${dk(c.a, .5)}"/>
      ${glow('M150 154a12 12 0 110 24 12 12 0 010-24z', c.v)}
      <circle cx="146" cy="162" r="4" fill="#fff" opacity=".75"/>
      <path d="M119 201h62l-4 42h-54z" fill="${dk(c.a, .18)}"/>
      <path d="M125 215h50M127 229h46" stroke="${dk(c.a, .38)}" stroke-width="3" stroke-linecap="round"/>` },
    heavy: { name: 'Heavy', cost: 3, draw: c => `
      <path d="M122 118h56l6 12h-68z" fill="${c.t}"/>
      <path d="M100 128q50-12 100 0l-2 74q-48 16-96 0z" fill="${c.a}"/>
      <path d="M103 150q47-10 94 0M103 176q47-10 94 0" stroke="${dk(c.a, .28)}" stroke-width="4" fill="none"/>
      ${both(`<rect x="112" y="134" width="22" height="10" rx="3" fill="${c.t}"/>`)}
      <path d="M114 204h72l-4 40h-64z" fill="${c.t}"/>
      <path d="M122 216h56M124 230h52" stroke="${dk(c.t, .35)}" stroke-width="3" stroke-linecap="round"/>` }
  };
  const SHOULDERS = {
    round: { name: 'Round', cost: 0, draw: c => both(`
      <path d="M72 152c-4-22 10-34 32-32 12 2 16 12 14 22-8 10-28 16-46 10z" fill="${c.a}"/>
      <path d="M76 150c14 4 30 0 40-8" stroke="${c.t}" stroke-width="5" fill="none" stroke-linecap="round"/>`) },
    light: { name: 'Light', cost: 0, draw: c => both(`<circle cx="96" cy="138" r="15" fill="${c.t}"/><circle cx="96" cy="138" r="7" fill="${dk(c.t, .35)}"/>`) },
    block: { name: 'Block', cost: 1, draw: c => both(`
      <rect x="66" y="118" width="50" height="42" rx="9" fill="${c.a}"/>
      <path d="M70 152l40-30" stroke="${c.t}" stroke-width="7" stroke-linecap="round"/>`) },
    big: { name: 'Big', cost: 2, draw: c => both(`
      <path d="M64 166c8 8 34 8 52-6l-1 14c-16 12-38 12-50 4z" fill="${c.t}"/>
      <path d="M60 158c-6-32 18-48 50-42 12 4 16 16 12 30-18 14-42 20-62 12z" fill="${c.a}"/>
      <path d="M72 130c8-8 20-10 32-8" stroke="${lt(c.a, .3)}" stroke-width="5" fill="none" stroke-linecap="round"/>`) },
    fin: { name: 'Fin', cost: 2, draw: c => both(`
      <path d="M86 126l-22-36 38 30z" fill="${c.t}"/>
      <path d="M72 152c-4-22 10-34 32-32 12 2 16 12 14 22-8 10-28 16-46 10z" fill="${c.a}"/>
      <path d="M80 141c10 2 22-1 31-7" stroke="${c.v}" class="ar-glow-s" stroke-width="4" fill="none" stroke-linecap="round"/>`) }
  };
  const ARM_BASE = c => both(`
    <path d="M86 134l20 6-8 72-6 64H68l2-66z" fill="${SUIT}"/>
    <path d="M85 160h18l-4 36H82z" fill="${c.a}"/>
    <ellipse cx="80" cy="287" rx="13" ry="14" fill="${dk(c.t, .25)}"/><path d="M71 282h18" stroke="${dk(c.t, .5)}" stroke-width="2.5" stroke-linecap="round"/>`);
  const gauntlet = c => `<path d="M68 222h30l-3 52H71z" fill="${c.a}"/><path d="M73 230h20M73 236h20" stroke="${dk(c.a, .5)}" stroke-width="1.6" stroke-linecap="round"/><rect x="70" y="257" width="27" height="8" rx="2" fill="${c.t}"/><circle cx="75" cy="248" r="1.8" fill="${lt(c.a, .4)}"/><circle cx="91" cy="248" r="1.8" fill="${lt(c.a, .4)}"/>`;
  const ARMS = {
    guard: { name: 'Guard', cost: 0, draw: c => ARM_BASE(c) + both(gauntlet(c)) },
    glow: { name: 'Glow', cost: 1, draw: c => ARM_BASE(c) + both(gauntlet(c) + `<path d="M76 230v22M83 230v22M90 230v22" stroke="${c.v}" class="ar-glow-s" stroke-width="3.5" stroke-linecap="round"/>`) },
    power: { name: 'Power Fists', cost: 2, draw: c => ARM_BASE(c) + both(`
      <path d="M62 216h40l-3 60H65z" fill="${c.a}"/><rect x="64" y="226" width="36" height="8" rx="3" fill="${c.t}"/>
      <ellipse cx="80" cy="290" rx="17" ry="17" fill="${dk(c.t, .25)}"/><rect x="66" y="280" width="28" height="11" rx="4" fill="${c.t}"/>`) },
    blaster: { name: 'Blaster', cost: 2, draw: c => ARM_BASE(c) + both(gauntlet(c)) + `
      <rect x="226" y="226" width="16" height="62" rx="6" fill="${dk(c.t, .15)}"/><rect x="229" y="236" width="10" height="6" rx="2" fill="${c.a}"/>
      ${glow('M234 283a6 6 0 110 12 6 6 0 010-12z', c.v)}` },
    shield: { name: 'Energy Shield', cost: 3, draw: c => ARM_BASE(c) + both(gauntlet(c)) + `
      <path class="ar-glow" d="M230 206l32 18v38l-32 18-32-18v-38z" fill="${c.v}" opacity=".35"/>
      <path d="M230 206l32 18v38l-32 18-32-18v-38z" fill="none" stroke="${c.v}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M230 222l17 10v20l-17 10-17-10v-20z" fill="none" stroke="${lt(c.v, .5)}" stroke-width="2.5" opacity=".8"/>` }
  };
  const LEG_BASE = `${both(`<path d="M108 256h42l-2 80-2 58h-32l-2-58z" fill="${SUIT}"/>`)}`;
  const LEGS = {
    trooper: { name: 'Trooper', cost: 0, draw: c => LEG_BASE + both(`
      <path d="M110 268h36l-2 54h-30z" fill="${c.a}"/><path d="M116 282h24M118 304l20-6" stroke="${dk(c.a, .45)}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M114 326h30l-2 18h-26z" fill="${c.t}"/>
      <path d="M115 348h29l-2 40h-25z" fill="${c.a}"/><path d="M120 360h18" stroke="${dk(c.a, .45)}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M108 386h40l2 24h-46q0-14 4-24z" fill="${dk(c.a, .35)}"/>`) },
    runner: { name: 'Runner', cost: 0, draw: c => LEG_BASE + both(`
      <path d="M114 270h28l-2 50h-24z" fill="${c.a}"/><path d="M128 272v46" stroke="${c.t}" stroke-width="5"/>
      <circle cx="129" cy="336" r="11" fill="${c.t}"/>
      <path d="M117 352h25l-2 36h-21z" fill="${c.a}"/>
      <path d="M110 388h36l4 22h-44q0-12 4-22z" fill="${dk(c.a, .35)}"/><path d="M112 398h34" stroke="${c.t}" stroke-width="3"/>`) },
    heavy: { name: 'Heavy', cost: 2, draw: c => LEG_BASE + both(`
      <path d="M106 266h44l-2 58h-38z" fill="${c.a}"/><rect x="112" y="276" width="30" height="8" rx="3" fill="${c.t}"/>
      <path d="M110 326h38l-3 22h-32z" fill="${c.t}"/>
      <path d="M110 350h36l-3 32h-30z" fill="${c.a}"/>
      <path d="M100 380h52l3 32H95z" fill="${dk(c.a, .35)}"/><rect x="99" y="404" width="56" height="8" rx="3" fill="${c.t}"/>`) },
    jet: { name: 'Jet Boots', cost: 3, draw: c => LEG_BASE + both(`
      <path class="ar-flame" d="M114 410q14 30 28 0z" fill="${c.v}" opacity=".85"/>
      <path d="M110 268h36l-2 54h-30z" fill="${c.a}"/>
      <path d="M114 326h30l-2 18h-26z" fill="${c.t}"/>
      <path d="M115 348h29l-2 40h-25z" fill="${c.a}"/>
      <path d="M106 384l-10 10 10 4z" fill="${c.t}"/>
      <path d="M108 386h40l2 24h-46q0-14 4-24z" fill="${dk(c.a, .35)}"/>
      ${glow('M114 408h28v4h-28z', c.v)}`) }
  };
  const GEAR = {
    none: { name: 'None', cost: 0, back: () => '' },
    radio: { name: 'Radio Pack', cost: 0, back: c => `
      <rect x="166" y="94" width="32" height="44" rx="6" fill="${dk(c.t, .1)}"/><rect x="172" y="102" width="20" height="5" rx="2" fill="${c.a}"/>
      <path d="M192 96l14-66" stroke="${dk(c.t, .2)}" stroke-width="3.5" stroke-linecap="round"/>
      <circle class="ar-blink" cx="206" cy="29" r="5" fill="${c.v}"/>` },
    cape: { name: 'Cape', cost: 2, back: c => `
      <path d="M102 124q-50 140-38 286 86 22 172 0 12-146-38-286z" fill="${dk(c.t, .1)}"/>
      <path d="M86 230q-8 90 0 176M214 230q8 90 0 176" stroke="${dk(c.t, .3)}" stroke-width="4" fill="none" stroke-linecap="round"/>` },
    jetpack: { name: 'Jetpack', cost: 3, back: c => both(`
      <path class="ar-flame" d="M96 236q12 58 24 0z" fill="${c.v}" opacity=".85"/>
      <rect x="94" y="98" width="28" height="140" rx="13" fill="${dk(c.t, .05)}"/>
      <rect x="94" y="110" width="28" height="7" fill="${c.a}"/>
      <path d="M98 230h20l-3 10h-14z" fill="${dk(c.t, .4)}"/>`) },
    wings: { name: 'Wings', cost: 4, back: c => both(`
      <path d="M112 146L14 84l10 26-16 8 22 18-14 14 30 6-10 14 74 0z" fill="${c.t}"/>
      <path d="M30 112l78 42M34 134l74 24M44 154l64 14" stroke="${c.a}" stroke-width="4" stroke-linecap="round"/>
      <path class="ar-glow-s" d="M14 84l98 62" stroke="${c.v}" stroke-width="3" stroke-linecap="round"/>`) }
  };
  const B = (x, y) => `transform="translate(${x} ${y})"`;
  const BADGE = {
    none: { name: 'None', cost: 0, draw: () => '' },
    star: { name: 'Star', cost: 0, draw: c => `<path ${B(128, 150)} d="M0-11l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L0 5.5l-6.5 3.4 1.3-7.2-5.3-5.1 7.3-1z" fill="${c.t}" stroke="${dk(c.t, .35)}" stroke-width="1.5"/>` },
    bolt: { name: 'Bolt', cost: 1, draw: c => `<path ${B(128, 150)} d="M3-12L-7 2h6l-3 11L8-2H2z" fill="${c.v}" stroke="${dk(c.v, .45)}" stroke-width="1.5" stroke-linejoin="round"/>` },
    shield: { name: 'Shield', cost: 1, draw: c => `<path ${B(128, 150)} d="M0-11l10 4v6c0 7-5 11-10 13-5-2-10-6-10-13v-6z" fill="${c.t}" stroke="${dk(c.t, .35)}" stroke-width="1.5"/><path ${B(128, 150)} d="M0-6v14" stroke="${c.v}" stroke-width="3"/>` },
    paw: { name: 'Paw', cost: 1, draw: c => `<g ${B(128, 151)} fill="${c.t}"><ellipse cx="0" cy="4" rx="6" ry="5"/><circle cx="-7" cy="-3" r="2.6"/><circle cx="-2.5" cy="-7.5" r="2.6"/><circle cx="2.5" cy="-7.5" r="2.6"/><circle cx="7" cy="-3" r="2.6"/></g>` },
    planet: { name: 'Planet', cost: 2, draw: c => `<g ${B(128, 150)}><circle r="7" fill="${c.v}"/><ellipse rx="12" ry="4" fill="none" stroke="${c.t}" stroke-width="2.5" transform="rotate(-20)"/></g>` },
    letter: { name: 'G', cost: 2, draw: c => `<g ${B(128, 150)}><circle r="11" fill="${dk(c.a, .45)}"/><text y="5.5" text-anchor="middle" font-size="15" font-weight="900" font-family="Avenir Next, Helvetica, Arial, sans-serif" fill="${c.v}">${(App.kid && App.kid.name[0]) || 'G'}</text></g>` }
  };

  const CATS = [
    { id: 'helmet', name: 'Helmet', parts: HELMET, view: '96 4 108 128' },
    { id: 'chest', name: 'Chest', parts: CHEST, view: '88 110 124 156' },
    { id: 'shoulders', name: 'Shoulders', parts: SHOULDERS, view: '48 84 204 104' },
    { id: 'arms', name: 'Arms', parts: ARMS, view: '44 120 228 186' },
    { id: 'legs', name: 'Legs', parts: LEGS, view: '84 248 132 182' },
    { id: 'gear', name: 'Gear', parts: GEAR, view: '0 10 300 420' },
    { id: 'badge', name: 'Badge', parts: BADGE, view: '98 120 60 60' },
    { id: 'colors', name: 'Colors' }
  ];
  const DEFAULT = { helmet: 'scout', chest: 'plate', shoulders: 'round', arms: 'guard', legs: 'trooper', gear: 'none', badge: 'star', a: '#3f5170', t: '#5d6370', v: '#3fd6cc' };

  // ---------- the whole figure ----------
  function figure(s) {
    const c = { a: s.a, t: s.t, v: s.v };
    const part = (cat, id) => { const p = CATS.find(x => x.id === cat).parts; return (p[id] || p[DEFAULT[cat]]); };
    return `
      <ellipse cx="${CX}" cy="414" rx="78" ry="10" fill="#000" opacity=".22"/>
      ${part('gear', s.gear).back(c)}
      ${part('legs', s.legs).draw(c)}
      <path d="M104 124q46-8 92 0l4 46-10 82h-80l-10-82z" fill="${SUIT}"/>
      ${part('chest', s.chest).draw(c)}
      <rect x="105" y="243" width="90" height="17" rx="5" fill="${c.t}"/><rect x="139" y="241" width="22" height="21" rx="5" fill="${dk(c.t, .3)}"/>
      ${glow('M150 247a4.5 4.5 0 110 9 4.5 4.5 0 010-9z', c.v)}
      ${part('arms', s.arms).draw(c)}
      ${part('shoulders', s.shoulders).draw(c)}
      ${part('badge', s.badge).draw(c)}
      <rect x="137" y="108" width="26" height="22" rx="6" fill="${dk(SUIT, .2)}"/>
      ${part('helmet', s.helmet).draw(c)}`;
  }
  // Material pass: carbon undersuit, a per-plate light-to-shadow sheen and dark panel edges, so the flat
  // parts read as sculpted metal. Ids are unique per drawing (old iPad Safari mixes up repeated gradient ids).
  let uidN = 0;
  function shaded(s) {
    const id = 'ar' + (++uidN), raw = figure(s);
    const skip = new Set([s.v, dk(s.v, .45), lt(s.v, .5), '#fff', '#ffffff', '#000', '#000000'].map(x => x.toLowerCase()));
    const body = raw.replace(new RegExp('fill="' + SUIT + '"', 'g'), `fill="url(#cf${id})"`)
      .replace(/<(path|rect|circle|ellipse)\b([^>]*?)\bfill="(#[0-9a-fA-F]{6})"([^>]*?)\/>/g, (m, tag, a, fill, b) => {
        if (skip.has(fill.toLowerCase()) || /class="ar-/.test(a + b) || /opacity=/.test(a + b)) return m;
        const geo = (a + b).replace(/\s(stroke|stroke-width|stroke-linecap|stroke-linejoin)="[^"]*"/g, '');
        const edge = /stroke=/.test(a + b) ? '' : ' stroke="rgba(8,10,14,.55)" stroke-width="1.3" stroke-linejoin="round"';
        return `<${tag}${a}fill="${fill}"${b}${edge}/><${tag}${geo} fill="url(#sh${id})"/>`;
      });
    return `<defs><linearGradient id="sh${id}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
      <pattern id="cf${id}" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="${SUIT}"/><path d="M-1 6L6-1" stroke="#323743" stroke-width="1.6"/></pattern></defs>${body}`;
  }
  const svg = (s, view, cls) => `<svg class="${cls || ''}" viewBox="${view || `0 0 ${W} ${H}`}" xmlns="http://www.w3.org/2000/svg">${shaded(s)}</svg>`;

  // ---------- saved state ----------
  const key = () => 'armor:' + App.kid.id;
  function load() {
    const d = store.get(key(), null) || {};
    return {
      sel: Object.assign({}, DEFAULT, d.sel || {}), owned: d.owned || [], bolts: d.bolts == null ? 2 : d.bolts, missions: d.missions || 0,
      xp: d.xp || 0, medals: d.medals || [], tried: d.tried || [],
      stats: Object.assign({ drones: 0, math: 0, code: 0, boss: 0 }, d.stats || {}),
      daily: Object.assign({ last: '', streak: 0, best: 0 }, d.daily || {})
    };
  }
  const isOwned = (st, cat, id) => CATS.find(x => x.id === cat).parts[id].cost === 0 || st.owned.includes(cat + ':' + id);
  const boltIco = (n = 20) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}"><path d="M14 2L4 14h7l-2 8 10-12h-7z" fill="#f0b429" stroke="#b9841a" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

  // ---------- ranks, medals, daily bonus ----------
  const RANKS = [['Recruit', 0], ['Cadet', 80], ['Trooper', 200], ['Sergeant', 380], ['Lieutenant', 620], ['Captain', 920], ['Major', 1300], ['Commander', 1800], ['Legend', 2500]];
  const rankOf = xp => { let i = 0; RANKS.forEach((r, k) => { if (xp >= r[1]) i = k; }); return i; };
  const allParts = () => CATS.filter(c => c.parts).reduce((n, c) => n + Object.keys(c.parts).length, 0);
  const ownedCount = st => CATS.filter(c => c.parts).reduce((n, c) => n + Object.keys(c.parts).filter(id => isOwned(st, c.id, id)).length, 0);
  const MEDALS = [
    { id: 'first', name: 'First Mission', ico: '★', test: st => st.missions >= 1 },
    { id: 'zap50', name: 'Zap 50 drones', ico: '⚡', test: st => st.stats.drones >= 50 },
    { id: 'zap200', name: 'Zap 200 drones', ico: '⚡', test: st => st.stats.drones >= 200 },
    { id: 'math25', name: 'Solve 25 power sums', ico: '+', test: st => st.stats.math >= 25 },
    { id: 'math100', name: 'Solve 100 power sums', ico: '×', test: st => st.stats.math >= 100 },
    { id: 'code6', name: 'Crack a 6 light code', ico: '◆', test: st => st.stats.code >= 6 },
    { id: 'boss1', name: 'Beat the Boss Drone', ico: '♛', test: st => st.stats.boss >= 1 },
    { id: 'boss5', name: 'Beat 5 Boss Drones', ico: '♛', test: st => st.stats.boss >= 5 },
    { id: 'helmets', name: 'Try every helmet', ico: '◉', test: st => Object.keys(HELMET).every(id => st.tried.includes('helmet:' + id)) },
    { id: 'parts20', name: 'Own 20 parts', ico: '▣', test: st => ownedCount(st) >= 20 },
    { id: 'allparts', name: 'Own every part', ico: '▣', test: st => ownedCount(st) >= allParts() },
    { id: 'streak3', name: '3 day streak', ico: '☀', test: st => st.daily.best >= 3 },
    { id: 'streak7', name: '7 day streak', ico: '☀', test: st => st.daily.best >= 7 },
    { id: 'captain', name: 'Reach Captain', ico: '✦', test: st => rankOf(st.xp) >= 5 },
    { id: 'legend', name: 'Reach Legend', ico: '✦', test: st => rankOf(st.xp) >= RANKS.length - 1 }
  ];
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const yesterday = () => { const d = new Date(Date.now() - 864e5); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  // ---------- missions ----------
  const MISSIONS = [
    { id: 'drones', name: 'Drone Zap', sub: 'Zap 10 practice drones', xp: 30, bolts: 3, rank: 0, run: dronesMission },
    { id: 'math', name: 'Power Math', sub: 'Solve sums to charge your suit', xp: 40, bolts: 4, rank: 0, run: mathMission },
    { id: 'code', name: 'Code Breaker', sub: 'Copy the light pattern', xp: 40, bolts: 4, rank: 1, run: codeMission },
    { id: 'boss', name: 'Boss Drone', sub: 'Take down the giant drone', xp: 70, bolts: 7, rank: 2, run: bossMission }
  ];
  const MISSION_ART = {
    drones: '<circle cx="30" cy="32" r="13" fill="#5a6170"/><circle cx="30" cy="32" r="6" fill="#3fd6cc"/><path d="M6 20h16M38 20h16" stroke="#c9ced6" stroke-width="4" stroke-linecap="round"/>',
    math: '<rect x="8" y="10" width="44" height="40" rx="9" fill="#3f5170"/><path d="M20 30h20M30 20v20" stroke="#f0b429" stroke-width="6" stroke-linecap="round"/>',
    code: '<g fill="#3fd6cc"><rect x="8" y="8" width="20" height="20" rx="5"/><rect x="32" y="8" width="20" height="20" rx="5" opacity=".4"/><rect x="8" y="32" width="20" height="20" rx="5" opacity=".4"/><rect x="32" y="32" width="20" height="20" rx="5"/></g>',
    boss: '<path d="M8 30c0-14 10-22 22-22s22 8 22 22-10 22-22 22S8 44 8 30z" fill="#4a3f5c"/><circle cx="30" cy="30" r="10" fill="#1d1f25"/><circle cx="30" cy="30" r="6" fill="#ff5d5d"/><path d="M14 12l-6-6M46 12l6-6" stroke="#c9ced6" stroke-width="4" stroke-linecap="round"/>'
  };

  // ---------- screen ----------
  function screen() {
    const st = load();
    const save = () => store.set(key(), st);
    let cat = 'helmet';

    const figWrap = h('div', { class: 'ar-fig' });
    const stage = h('div', { class: 'ar-stage' }, h('div', { class: 'ar-floor' }), figWrap);
    const boltsEl = h('div', { class: 'ar-bolts' });
    const rankEl = h('button', { class: 'ar-rank', onclick: () => { sfx.tap(); medalWall(); } });
    const tabs = h('div', { class: 'ar-tabs' });
    const grid = h('div', { class: 'ar-grid' });
    const countEl = h('div', { class: 'ar-count' });

    function drawFig() { figWrap.innerHTML = svg(st.sel, null, 'ar-svg'); }
    function drawBolts() { boltsEl.innerHTML = boltIco(22) + '<b>' + st.bolts + '</b>'; }
    function drawRank() {
      const i = rankOf(st.xp), cur = RANKS[i], next = RANKS[i + 1];
      const pct = next ? Math.round((st.xp - cur[1]) / (next[1] - cur[1]) * 100) : 100;
      rankEl.innerHTML = `<span class="ar-rank-n">${cur[0]}</span><span class="ar-xp"><i style="width:${pct}%"></i></span>`;
    }
    function drawCount() { countEl.textContent = ownedCount(st) + ' of ' + allParts() + ' parts · ' + st.medals.length + ' of ' + MEDALS.length + ' medals'; }
    function drawTabs() {
      tabs.innerHTML = '';
      CATS.forEach(c => tabs.append(h('button', { class: 'ar-tab' + (c.id === cat ? ' sel' : ''), onclick: () => { sfx.tap(); cat = c.id; drawTabs(); drawGrid(); } }, c.name)));
    }
    function drawGrid() {
      grid.innerHTML = '';
      grid.classList.toggle('colors', cat === 'colors');
      grid.parentNode && (grid.parentNode.scrollTop = 0);
      if (cat === 'colors') return drawColors();
      const C = CATS.find(x => x.id === cat);
      for (const id in C.parts) {
        const p = C.parts[id], owned = isOwned(st, cat, id), on = st.sel[cat] === id;
        const preview = Object.assign({}, st.sel, { [cat]: id });
        grid.append(h('button', { class: 'ar-opt' + (on ? ' sel' : '') + (owned ? '' : ' locked'), onclick: () => pick(id) },
          h('div', { class: 'ar-prev', html: svg(preview, C.view) }),
          h('div', { class: 'ar-oname' }, p.name),
          owned ? null : h('div', { class: 'ar-cost', html: boltIco(16) + p.cost })));
      }
    }
    function drawColors() {
      const row = (label, list, field) => {
        const r = h('div', { class: 'ar-sw-row' });
        list.forEach(([n, hex]) => r.append(h('button', { class: 'ar-sw' + (st.sel[field] === hex ? ' sel' : ''), 'aria-label': n, style: { background: hex }, onclick: () => { sfx.pop(); st.sel[field] = hex; save(); drawFig(); drawColors(); } })));
        return h('div', { class: 'ar-sw-group' }, h('div', { class: 'ar-sw-lbl' }, label), r);
      };
      grid.innerHTML = '';
      grid.append(row('Armor', ARMOR_COLORS, 'a'), row('Trim', ARMOR_COLORS, 't'), row('Visor and lights', VISOR_COLORS, 'v'));
    }
    function snap() { figWrap.classList.remove('ar-flash'); void figWrap.offsetWidth; figWrap.classList.add('ar-flash'); }
    async function pick(id) {
      const p = CATS.find(x => x.id === cat).parts[id];
      if (!isOwned(st, cat, id)) {
        if (st.bolts < p.cost) { sfx.nope(); U.toast('You need ' + p.cost + ' bolts. Go on a mission!'); missionBtn.classList.remove('nudge'); void missionBtn.offsetWidth; missionBtn.classList.add('nudge'); return; }
        const i = await U.dialog('Unlock ' + p.name + '?', 'It costs ' + p.cost + (p.cost === 1 ? ' bolt.' : ' bolts.') + ' You have ' + st.bolts + '.', [{ label: 'Unlock it!', primary: true }, { label: 'Not now' }]);
        if (i !== 0) return;
        st.bolts -= p.cost; st.owned.push(cat + ':' + id); sfx.win(); U.speak('Upgrade unlocked!');
      } else sfx.pop();
      st.sel[cat] = id; if (!st.tried.includes(cat + ':' + id)) st.tried.push(cat + ':' + id);
      save(); drawFig(); snap(); drawGrid(); drawBolts(); drawCount();
      checkMedals();
    }
    function randomize() {
      sfx.pop();
      CATS.forEach(c => { if (!c.parts) return; const ids = Object.keys(c.parts).filter(id => isOwned(st, c.id, id)); st.sel[c.id] = ids[(Math.random() * ids.length) | 0]; });
      const pickC = l => l[(Math.random() * l.length) | 0][1];
      st.sel.a = pickC(ARMOR_COLORS); do { st.sel.t = pickC(ARMOR_COLORS); } while (st.sel.t === st.sel.a); st.sel.v = pickC(VISOR_COLORS);
      save(); drawFig(); snap(); drawGrid();
    }
    let powerT;
    function powerUp() {
      sfx.win(); U.speak('Power up!');
      stage.classList.add('powered'); clearTimeout(powerT); powerT = setTimeout(() => stage.classList.remove('powered'), 2600);
    }
    async function saveImage() {
      try {
        const size = 900, src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 0 ${W + 120} ${H}" width="${size}" height="${size * H / (W + 120)}"><rect x="-60" width="${W + 120}" height="${H}" fill="#1f232b"/>${shaded(st.sel)}</svg>`);
        const im = await U.loadImage(src);
        const cv = document.createElement('canvas'); cv.width = size; cv.height = size;
        const x = cv.getContext('2d'); x.fillStyle = '#1f232b'; x.fillRect(0, 0, size, size);
        const hh = size * H / (W + 120);
        x.drawImage(im, 0, (size - hh) / 2, size, hh);
        await U.art.add(App.kid.id, 'armor', cv.toDataURL('image/png'), 'My armor');
        sfx.ding(); U.toast('Saved to your gallery');
      } catch (e) { console.warn(e); U.toast('Could not save this one'); }
    }

    // medals: award any newly earned, 2 bolts each
    function checkMedals() {
      const fresh = MEDALS.filter(m => !st.medals.includes(m.id) && m.test(st));
      if (!fresh.length) return [];
      fresh.forEach(m => { st.medals.push(m.id); st.bolts += 2; });
      save(); drawBolts(); drawCount();
      if (fresh.length) setTimeout(() => { sfx.ding(); U.toast('Medal: ' + fresh.map(m => m.name).join(', ') + ' (+' + fresh.length * 2 + ' bolts)'); }, 400);
      return fresh;
    }
    function medalWall() {
      const bg = h('div', { class: 'sheet-bg', onclick: e => { if (e.target === bg) close(); } });
      const close = () => { bg.classList.add('out'); setTimeout(() => bg.remove(), 220); };
      const i = rankOf(st.xp), next = RANKS[i + 1];
      const head = h('div', { class: 'ar-rankcard' },
        h('img', { src: 'avatars/armor-hero.webp', alt: '' }),
        h('div', null,
          h('div', { class: 'ar-rc-rank' }, RANKS[i][0]),
          h('div', { class: 'ar-rc-sub' }, st.xp + ' XP' + (next ? ' · ' + (next[1] - st.xp) + ' more to ' + next[0] : ' · top rank!')),
          h('div', { class: 'ar-rc-sub' }, 'Daily streak: ' + st.daily.streak + (st.daily.streak === 1 ? ' day' : ' days') + ' · ' + st.missions + ' missions')));
      const wall = h('div', { class: 'ar-medals' }, MEDALS.map(m => h('div', { class: 'ar-medal' + (st.medals.includes(m.id) ? ' got' : '') }, h('div', { class: 'ar-medal-ico' }, m.ico), h('div', { class: 'ar-medal-n' }, m.name))));
      bg.append(h('div', { class: 'sheet' }, h('div', { class: 'sheet-head' }, h('h2', null, 'Rank and medals'), U.ib('close', close)), h('div', { class: 'sheet-scroll' }, head, wall)));
      document.body.append(bg);
    }
    function missionPicker() {
      const bg = h('div', { class: 'sheet-bg', onclick: e => { if (e.target === bg) close(); } });
      const close = () => { bg.classList.add('out'); setTimeout(() => bg.remove(), 220); };
      const r = rankOf(st.xp), bonus = st.daily.last !== today();
      const list = h('div', { class: 'ar-missions' }, MISSIONS.map(m => {
        const locked = r < m.rank;
        return h('button', { class: 'ar-mission' + (locked ? ' locked' : ''), onclick: () => {
          if (locked) { sfx.nope(); U.toast('Reach ' + RANKS[m.rank][0] + ' to unlock ' + m.name); return; }
          sfx.tap(); bg.remove(); m.run(stage, st, res => finish(m, res));
        } },
          h('div', { class: 'ar-m-art', html: `<svg viewBox="0 0 60 60" width="56" height="56">${MISSION_ART[m.id]}</svg>` }),
          h('div', { class: 'ar-m-txt' }, h('div', { class: 'ar-m-n' }, m.name), h('div', { class: 'ar-m-s' }, locked ? 'Unlocks at ' + RANKS[m.rank][0] : m.sub)),
          h('div', { class: 'ar-m-rw', html: locked ? U.icon('lock', 22) : `+${m.xp} XP<br>${boltIco(14)} ${bonus ? m.bolts * 2 : m.bolts}` }));
      }));
      bg.append(h('div', { class: 'sheet' }, h('div', { class: 'sheet-head' }, h('h2', null, bonus ? 'Missions · daily bonus: double bolts!' : 'Missions'), U.ib('close', close)), h('div', { class: 'sheet-scroll' }, list)));
      document.body.append(bg);
    }
    async function finish(m, res) {
      if (!res || !res.won) return;
      const before = rankOf(st.xp);
      const t = today(), first = st.daily.last !== t;
      if (first) { st.daily.streak = st.daily.last === yesterday() ? st.daily.streak + 1 : 1; st.daily.last = t; st.daily.best = Math.max(st.daily.best, st.daily.streak); }
      const bolts = (m.bolts + (res.bonus || 0)) * (first ? 2 : 1), xp = m.xp + (res.bonus ? 10 : 0);
      st.bolts += bolts; st.xp += xp; st.missions++;
      save(); drawBolts(); drawRank();
      U.speak('Mission complete!');
      await U.celebrate('Mission complete!', `+${xp} XP · +${bolts} bolts` + (first ? ' · daily bonus!' : '') + (res.note ? ' · ' + res.note : ''), [{ label: 'Back to the lab', primary: true }]);
      const after = rankOf(st.xp);
      if (after > before) await rankUp(after);
      checkMedals();
    }
    async function rankUp(i) {
      st.bolts += 5; save(); drawBolts(); drawRank();
      U.speak('Rank up! You are now ' + RANKS[i][0] + '!');
      const unlocked = MISSIONS.filter(m => m.rank === i).map(m => m.name);
      const card = h('div', { class: 'ar-rankup' },
        h('div', { class: 'ar-ru-card' },
          h('img', { src: 'avatars/armor-hero.webp', alt: '' }),
          h('div', { class: 'ar-ru-txt' }, h('div', { class: 'ar-ru-k' }, 'Rank up!'), h('div', { class: 'ar-ru-r' }, RANKS[i][0]),
            h('div', { class: 'ar-ru-s' }, '+5 bolts' + (unlocked.length ? ' · new mission: ' + unlocked.join(', ') : '')),
            h('button', { class: 'pill primary', onclick: () => card.remove() }, 'Awesome!'))));
      sfx.win(); U.confetti(); document.body.append(card);
    }

    const missionBtn = h('button', { class: 'pill primary ar-train', html: boltIco(20) + '<span>Missions</span>', onclick: () => { sfx.tap(); missionPicker(); } });
    missionBtn.addEventListener('animationend', () => missionBtn.classList.remove('nudge'));
    stage.append(h('div', { class: 'ar-tools' },
      h('button', { class: 'pill', onclick: powerUp }, 'Power up'),
      h('button', { class: 'pill', onclick: randomize }, 'Surprise me'),
      h('button', { class: 'round-btn', 'aria-label': 'save', html: U.icon('save'), onclick: saveImage })));

    drawFig(); drawBolts(); drawRank(); drawTabs(); drawGrid(); drawCount();
    return h('div', { class: 'screen armor' },
      h('div', { class: 'topbar' }, U.ib('home', () => App.home()), h('h1', null, 'Armor Lab'), rankEl, boltsEl, missionBtn),
      h('div', { class: 'ar-wrap' }, stage,
        h('div', { class: 'ar-panel' }, tabs, h('div', { class: 'ar-grid-wrap' }, grid), countEl)));
  }

  // ---------- mission shell: an overlay on the stage with a title, a progress bar and a quit button ----------
  function shell(stage, title) {
    const bar = h('i'), label = h('div', { class: 'ar-tr-lbl' }, title);
    const field = h('div', { class: 'ar-field' });
    const ov = h('div', { class: 'ar-train-ov' }, h('div', { class: 'ar-tr-top' }, label, h('div', { class: 'ar-tr-bar' }, bar), U.ib('close', () => ov.quit && ov.quit())), field);
    stage.append(ov);
    return { ov, field, label, set: f => { bar.style.width = Math.min(100, f * 100) + '%'; } };
  }

  function droneSvg(v, eye) {
    return `<svg viewBox="0 0 60 60" width="100%" height="100%"><path d="M6 22h14M40 22h14" stroke="#c9ced6" stroke-width="4" stroke-linecap="round"/><ellipse cx="13" cy="18" rx="10" ry="3" fill="#e6e9ee" class="ar-rotor"/><ellipse cx="47" cy="18" rx="10" ry="3" fill="#e6e9ee" class="ar-rotor"/><path d="M14 30c0-10 7-16 16-16s16 6 16 16-7 16-16 16-16-6-16-16z" fill="${eye ? '#4a3f5c' : '#5a6170'}"/><circle cx="30" cy="30" r="8" fill="#20232a"/><circle cx="30" cy="30" r="5" fill="${eye || v}"/><circle cx="28" cy="28" r="1.6" fill="#fff"/></svg>`;
  }

  // Drone Zap: tap 10 drones as they pop up
  function dronesMission(stage, st, done) {
    const GOAL = 10, t0 = Date.now(), S = shell(stage, 'Zap the practice drones!');
    let hits = 0, over = false, spawnT = null;
    U.speak('Zap ' + GOAL + ' drones!');
    function spawn() {
      if (over) return;
      if (S.field.querySelectorAll('.ar-drone:not(.zap)').length < 3) {
        const r = S.field.getBoundingClientRect(), sz = Math.max(70, Math.min(110, r.width / 5));
        const d = h('button', { class: 'ar-drone', html: droneSvg(st.sel.v), style: { width: sz + 'px', height: sz + 'px', left: (Math.random() * (r.width - sz)) + 'px', top: (Math.random() * (r.height - sz)) + 'px', '--dx': ((Math.random() - .5) * 80) + 'px', '--dy': ((Math.random() - .5) * 60) + 'px' } });
        const life = setTimeout(() => { d.classList.add('gone'); setTimeout(() => d.remove(), 300); }, 2600 - Math.min(hits, 8) * 80);
        d.addEventListener('pointerdown', e => {
          e.preventDefault(); if (d.classList.contains('zap') || over) return;
          clearTimeout(life); d.classList.add('zap'); sfx.pop(); hits++; st.stats.drones++;
          S.set(hits / GOAL); S.label.textContent = hits + ' of ' + GOAL + ' drones';
          setTimeout(() => d.remove(), 350);
          if (hits >= GOAL) end(true);
        });
        S.field.append(d);
      }
      spawnT = setTimeout(spawn, 650);
    }
    function end(won) {
      if (over) return; over = true; clearTimeout(spawnT); S.ov.remove();
      const secs = Math.round((Date.now() - t0) / 1000);
      done({ won, bonus: won && secs <= 20 ? 1 : 0, note: secs + ' seconds' + (secs <= 20 ? ', speed bonus' : '') });
    }
    S.ov.quit = () => end(false);
    setTimeout(spawn, 500);
  }

  // Power Math: 6 sums at Greyson's level (adding and taking away within 20, some within 50 later)
  function mathMission(stage, st, done) {
    const GOAL = 6, S = shell(stage, 'Charge your suit: solve the sums!');
    let n = 0, over = false;
    const hard = rankOf(st.xp) >= 3;
    const box = h('div', { class: 'ar-math' }); S.field.append(box);
    U.speak('Solve the sums to charge your suit!');
    function next() {
      const add = Math.random() < .55, max = hard ? 50 : 20;
      let a = 2 + ((Math.random() * (max - 4)) | 0), b = 1 + ((Math.random() * (add ? max - a : a - 1)) | 0);
      if (!add && b > a) [a, b] = [b, a];
      const ans = add ? a + b : a - b;
      const opts = new Set([ans]); while (opts.size < 3) { const o = ans + ((Math.random() * 9) | 0) - 4; if (o >= 0 && o !== ans) opts.add(o); }
      box.innerHTML = '';
      box.append(h('div', { class: 'ar-q' }, `${a} ${add ? '+' : '−'} ${b} = ?`),
        h('div', { class: 'ar-ans' }, [...opts].sort(() => Math.random() - .5).map(o => h('button', { class: 'ar-ab', onclick: e => {
          if (over) return;
          if (o === ans) { sfx.ding(); n++; st.stats.math++; S.set(n / GOAL); S.label.textContent = 'Charge ' + Math.round(n / GOAL * 100) + '%'; e.currentTarget.classList.add('ok'); setTimeout(() => n >= GOAL ? end(true) : next(), 450); }
          else { sfx.nope(); e.currentTarget.classList.add('no'); }
        } }, String(o)))));
    }
    function end(won) { if (over) return; over = true; S.ov.remove(); done({ won }); }
    S.ov.quit = () => end(false);
    next();
  }

  // Code Breaker: watch the lights, then tap them back in order; reach a 5 light code
  function codeMission(stage, st, done) {
    const GOAL = 5, S = shell(stage, 'Watch the code...');
    const COLS = ['#3fd6cc', '#ffb938', '#ff5d5d', '#b993ff'];
    const pads = COLS.map((c, i) => h('button', { class: 'ar-pad', style: { '--c': c }, onpointerdown: e => { e.preventDefault(); press(i); } }));
    const box = h('div', { class: 'ar-pads' }, pads); S.field.append(box);
    let seq = [], pos = 0, listening = false, over = false, best = 0;
    const flash = (i, ms = 380) => { pads[i].classList.add('lit'); tone(i); setTimeout(() => pads[i].classList.remove('lit'), ms); };
    const tone = i => { [sfx.tap, sfx.pop, sfx.flip, sfx.ding][i](); };
    function round() {
      seq.push((Math.random() * 4) | 0); pos = 0; listening = false;
      S.label.textContent = 'Watch the code...';
      seq.forEach((p, k) => setTimeout(() => !over && flash(p), 700 + k * 620));
      setTimeout(() => { if (over) return; listening = true; S.label.textContent = 'Your turn! ' + seq.length + (seq.length === 1 ? ' light' : ' lights'); }, 700 + seq.length * 620);
    }
    function press(i) {
      if (!listening || over) return;
      flash(i, 220);
      if (i !== seq[pos]) { listening = false; sfx.nope(); S.label.textContent = 'Oops! Watch again...'; pos = 0; seq.forEach((p, k) => setTimeout(() => !over && flash(p), 900 + k * 620)); setTimeout(() => { if (!over) { listening = true; S.label.textContent = 'Your turn! ' + seq.length + (seq.length === 1 ? ' light' : ' lights'); } }, 900 + seq.length * 620); return; }
      pos++;
      if (pos === seq.length) {
        best = seq.length; st.stats.code = Math.max(st.stats.code, best); S.set(best / GOAL);
        listening = false;
        if (best >= GOAL) { // keep going for a longer code if he wants: one extra round for the 6 light medal
          if (best >= GOAL + 1) return end(true);
          S.label.textContent = 'Code cracked! Bonus round...'; setTimeout(() => !over && round(), 900);
          setTimeout(() => {}, 0); return;
        }
        setTimeout(() => !over && round(), 700);
      }
    }
    function end(won) { if (over) return; over = true; S.ov.remove(); done({ won: won || best >= GOAL, bonus: best > GOAL ? 1 : 0, note: best + ' light code' }); }
    S.ov.quit = () => end(false);
    round();
  }

  // Boss Drone: a big drone dodges around; tap it 20 times while it has its shield down
  function bossMission(stage, st, done) {
    const HP = 20, S = shell(stage, 'Boss Drone!');
    let hp = HP, over = false;
    const boss = h('button', { class: 'ar-boss', html: droneSvg(st.sel.v, '#ff5d5d') });
    S.field.append(boss);
    U.speak('Boss drone! Tap it to knock out its armor!');
    function move() {
      if (over) return;
      const r = S.field.getBoundingClientRect(), sz = boss.offsetWidth || 160;
      boss.style.left = (Math.random() * Math.max(0, r.width - sz)) + 'px';
      boss.style.top = (Math.random() * Math.max(0, r.height - sz)) + 'px';
      setTimeout(move, 900 - (HP - hp) * 20);
    }
    boss.addEventListener('pointerdown', e => {
      e.preventDefault(); if (over) return;
      hp--; sfx.pop(); S.set((HP - hp) / HP); S.label.textContent = 'Boss armor ' + Math.round(hp / HP * 100) + '%';
      boss.classList.remove('hit'); void boss.offsetWidth; boss.classList.add('hit');
      if (hp <= 0) { st.stats.boss++; boss.classList.add('zap'); setTimeout(() => end(true), 500); }
    });
    function end(won) { if (over) return; over = true; S.ov.remove(); done({ won }); }
    S.ov.quit = () => end(false);
    setTimeout(move, 400);
  }

  return { screen, figure, svg, DEFAULT, RANKS };
})();
