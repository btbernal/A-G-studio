// Color-by-number pictures. Each scene draws in a 1000x1000 space using only its palette colors.
const SCENES = (() => {
  function kit(ctx) {
    const f = c => (ctx.fillStyle = c);
    return {
      R(x, y, w, h, c) { f(c); ctx.fillRect(x, y, w, h); },
      C(x, y, r, c) { f(c); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); },
      E(x, y, rx, ry, c, rot = 0) { f(c); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill(); },
      P(pts, c) { f(c); ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fill(); },
      RR(x, y, w, h, r, c) { f(c); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); ctx.fill(); },
      L(pts, w, c) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke(); },
      Q(pts, w, c) { // smooth curve through points
        ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length - 2; i += 2) { const mx = (pts[i] + pts[i + 2]) / 2, my = (pts[i + 1] + pts[i + 3]) / 2; ctx.quadraticCurveTo(pts[i], pts[i + 1], mx, my); }
        ctx.lineTo(pts[pts.length - 2], pts[pts.length - 1]); ctx.stroke();
      },
      star(cx, cy, r1, r2, n, c, rot = -Math.PI / 2) {
        f(c); ctx.beginPath();
        for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = rot + i * Math.PI / n; ctx[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a)); }
        ctx.closePath(); ctx.fill();
      },
      cloud(x, y, s, c) { this.C(x, y, 50 * s, c); this.C(x + 55 * s, y - 25 * s, 60 * s, c); this.C(x + 115 * s, y, 50 * s, c); this.R(x, y - 10 * s, 115 * s, 60 * s, c); this.C(x - 10 * s, y + 25 * s, 35 * s, c); this.C(x + 125 * s, y + 25 * s, 35 * s, c); this.R(x - 10, y + 10 * s, 135 * s + 10, 50 * s, c); },
      clip(fn, body) { ctx.save(); ctx.beginPath(); fn(ctx); ctx.clip(); body(); ctx.restore(); },
      ctx
    };
  }

  const list = [
    {
      id: 'sailboat', title: 'Sunny Sailboat', emoji: '⛵',
      palette: ['#8fd3ff', '#ffd23f', '#ffffff', '#1f6fd6', '#5fb8ff', '#b5562a', '#6b3d1f', '#fff1c2', '#ff5f5f', '#2b2350', '#ffa62b'],
      draw(k) {
        k.R(0, 0, 1000, 1000, '#8fd3ff');
        k.C(790, 210, 150, '#ffa62b'); k.C(790, 210, 110, '#ffd23f');
        k.cloud(140, 190, 1, '#ffffff'); k.cloud(420, 120, 0.7, '#ffffff');
        k.R(0, 640, 1000, 360, '#1f6fd6');
        for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) k.E(80 + i * 180 + (r % 2) * 90, 690 + r * 65, 70, 12, '#5fb8ff');
        k.P([230, 690, 770, 690, 680, 800, 320, 800], '#b5562a');
        k.R(260, 712, 480, 18, '#fff1c2');
        k.R(493, 280, 14, 412, '#6b3d1f');
        k.P([515, 300, 515, 670, 760, 670], '#fff1c2');
        k.P([485, 340, 485, 670, 300, 670], '#ff5f5f');
        k.P([507, 282, 507, 238, 570, 260], '#ff5f5f');
        k.L([620, 380, 645, 360, 670, 380, 695, 360, 720, 380], 9, '#2b2350');
        k.L([170, 420, 190, 405, 210, 420, 230, 405, 250, 420], 9, '#2b2350');
        k.C(880, 860, 40, '#ffffff'); k.C(120, 900, 30, '#ffffff');
      }
    },
    {
      id: 'kitty', title: 'Kitty Cat', emoji: '🐱',
      palette: ['#c9f0d8', '#9fe0b8', '#ff9f43', '#e06f12', '#ffbfd2', '#fff1e0', '#ffffff', '#3ddc97', '#2b2350', '#ff5c8a'],
      draw(k) {
        k.R(0, 0, 1000, 1000, '#c9f0d8');
        for (let y = 60; y < 1000; y += 150) for (let x = (y / 150 % 2) * 75 + 40; x < 1000; x += 150) k.C(x, y, 26, '#9fe0b8');
        k.E(500, 980, 300, 170, '#ff9f43');
        k.P([240, 420, 270, 130, 430, 320], '#ff9f43'); k.P([760, 420, 730, 130, 570, 320], '#ff9f43');
        k.P([280, 360, 295, 210, 390, 320], '#ffbfd2'); k.P([720, 360, 705, 210, 610, 320], '#ffbfd2');
        k.E(500, 560, 310, 270, '#ff9f43');
        k.P([450, 300, 470, 300, 480, 400, 440, 400], '#e06f12'); k.P([530, 300, 550, 300, 560, 400, 520, 400], '#e06f12');
        k.P([480, 296, 520, 296, 515, 380, 485, 380], '#e06f12');
        k.P([195, 520, 290, 540, 290, 570, 200, 570], '#e06f12'); k.P([805, 520, 710, 540, 710, 570, 800, 570], '#e06f12');
        k.E(500, 680, 150, 105, '#fff1e0');
        k.E(385, 520, 62, 72, '#ffffff'); k.E(615, 520, 62, 72, '#ffffff');
        k.E(390, 530, 46, 56, '#3ddc97'); k.E(610, 530, 46, 56, '#3ddc97');
        k.E(392, 535, 22, 40, '#2b2350'); k.E(608, 535, 22, 40, '#2b2350');
        k.C(405, 510, 12, '#ffffff'); k.C(621, 510, 12, '#ffffff');
        k.C(300, 660, 42, '#ffbfd2'); k.C(700, 660, 42, '#ffbfd2');
        k.P([465, 620, 535, 620, 500, 665], '#ff5c8a');
        k.L([500, 665, 500, 700, 465, 725], 9, '#2b2350'); k.L([500, 700, 535, 725], 9, '#2b2350');
        k.L([360, 670, 200, 640], 8, '#2b2350'); k.L([360, 700, 195, 715], 8, '#2b2350');
        k.L([640, 670, 800, 640], 8, '#2b2350'); k.L([640, 700, 805, 715], 8, '#2b2350');
        k.E(500, 880, 120, 60, '#fff1e0');
      }
    },
    {
      id: 'reef', title: 'Fishy Reef', emoji: '🐠',
      palette: ['#3fa9f5', '#79c8ff', '#f2d48c', '#2bb673', '#ff6f61', '#ffb020', '#ff7a00', '#ffffff', '#2b2350', '#d8f1ff', '#ff5fa2', '#8a8fa8'],
      draw(k) {
        k.R(0, 0, 1000, 1000, '#3fa9f5');
        k.P([100, 0, 220, 0, 420, 700, 360, 700], '#79c8ff'); k.P([520, 0, 600, 0, 760, 600, 720, 600], '#79c8ff');
        k.E(500, 1020, 700, 200, '#f2d48c');
        k.E(140, 870, 90, 60, '#8a8fa8'); k.E(840, 880, 110, 70, '#8a8fa8');
        const weed = (x, h) => k.Q([x, 1000, x - 30, 1000 - h * .25, x + 30, 1000 - h * .5, x - 30, 1000 - h * .75, x, 1000 - h], 34, '#2bb673');
        weed(60, 420); weed(110, 300); weed(930, 460); weed(880, 320);
        k.L([700, 950, 700, 820, 650, 760], 26, '#ff6f61'); k.L([700, 840, 760, 770], 26, '#ff6f61'); k.L([700, 880, 640, 840], 26, '#ff6f61');
        k.star(300, 920, 55, 24, 5, '#ff6f61');
        // big fish
        k.P([700, 450, 860, 330, 860, 570], '#ff7a00');
        k.P([420, 330, 520, 230, 600, 320], '#ff7a00'); k.P([430, 570, 520, 650, 560, 580], '#ff7a00');
        k.clip(c => c.ellipse(480, 450, 250, 160, 0, 0, Math.PI * 2), () => {
          k.R(200, 250, 600, 400, '#ffb020');
          k.R(330, 250, 50, 400, '#ffffff'); k.R(500, 250, 50, 400, '#ffffff'); k.R(640, 250, 40, 400, '#ffffff');
        });
        k.C(330, 420, 38, '#ffffff'); k.C(322, 418, 20, '#2b2350');
        k.L([250, 480, 280, 495], 8, '#2b2350');
        // little fish
        k.E(220, 200, 80, 45, '#ff5fa2'); k.P([290, 200, 350, 160, 350, 240], '#ff5fa2'); k.C(185, 192, 10, '#2b2350');
        k.E(780, 760, 60, 34, '#ff5fa2'); k.P([730, 760, 690, 730, 690, 790], '#ff5fa2'); k.C(810, 752, 8, '#2b2350');
        [[180, 330, 22], [160, 270, 14], [870, 170, 26], [900, 100, 16], [620, 170, 18], [650, 120, 12]].forEach(b => k.C(b[0], b[1], b[2], '#d8f1ff'));
      }
    },
    {
      id: 'house', title: 'Cozy House', emoji: '🏡',
      palette: ['#a7dcff', '#ffd23f', '#ffffff', '#4fb34a', '#7ed36f', '#ffe3b3', '#d9483b', '#a8322a', '#8b5a2b', '#7fd0ff', '#d9c3a0', '#2e9e48', '#ff6fae'],
      draw(k) {
        k.R(0, 0, 1000, 1000, '#a7dcff');
        k.C(140, 140, 80, '#ffd23f');
        k.cloud(560, 120, 0.8, '#ffffff');
        k.E(250, 760, 520, 220, '#4fb34a'); k.E(800, 800, 520, 240, '#7ed36f');
        k.R(0, 800, 1000, 200, '#7ed36f');
        k.R(560, 210, 60, 140, '#a8322a');
        k.R(300, 440, 400, 330, '#ffe3b3');
        k.P([260, 450, 500, 230, 740, 450], '#d9483b');
        k.R(445, 590, 110, 180, '#8b5a2b'); k.C(530, 680, 9, '#ffd23f');
        k.R(335, 500, 90, 90, '#7fd0ff'); k.R(575, 500, 90, 90, '#7fd0ff');
        k.R(376, 500, 8, 90, '#ffffff'); k.R(335, 541, 90, 8, '#ffffff'); k.R(616, 500, 8, 90, '#ffffff'); k.R(575, 541, 90, 8, '#ffffff');
        k.C(500, 360, 40, '#7fd0ff'); k.R(496, 320, 8, 80, '#ffffff');
        k.P([445, 770, 555, 770, 640, 1000, 360, 1000], '#d9c3a0');
        k.R(820, 520, 50, 300, '#8b5a2b');
        k.C(845, 470, 110, '#2e9e48'); k.C(780, 540, 80, '#2e9e48'); k.C(910, 540, 80, '#2e9e48');
        for (let x = 30; x < 260; x += 50) { k.R(x, 720, 30, 110, '#ffffff'); k.P([x, 720, x + 15, 700, x + 30, 720], '#ffffff'); }
        k.R(20, 750, 250, 16, '#ffffff'); k.R(20, 795, 250, 16, '#ffffff');
        [[120, 900], [230, 940], [740, 900], [880, 950]].forEach(([x, y]) => { for (let i = 0; i < 5; i++) k.C(x + 22 * Math.cos(i * 1.256), y + 22 * Math.sin(i * 1.256), 16, '#ff6fae'); k.C(x, y, 12, '#ffd23f'); });
      }
    },
    {
      id: 'rocket', title: 'Space Rocket', emoji: '🚀',
      palette: ['#1c1546', '#ffe66d', '#ff8fb1', '#ffc27a', '#d6d6e6', '#a5a5c3', '#f4f4fb', '#ff4d4d', '#5fd0ff', '#3d7cff', '#ff9f1c'],
      draw(k) {
        const c = k.ctx;
        k.R(0, 0, 1000, 1000, '#1c1546');
        [[80, 90], [300, 60], [880, 120], [120, 420], [920, 480], [60, 760], [420, 900], [940, 880], [650, 80], [260, 640]].forEach(([x, y], i) => k.star(x, y, 30 + (i % 3) * 8, 12, 5, '#ffe66d'));
        k.E(220, 260, 200, 50, '#ffc27a', -0.3); k.C(220, 260, 110, '#ff8fb1');
        k.clip(cc => cc.rect(0, 260, 1000, 400), () => k.E(220, 260, 200, 50, '#ffc27a', -0.3));
        k.E(180, 230, 70, 20, '#ffc27a', -0.3);
        k.C(820, 790, 120, '#d6d6e6'); k.C(780, 750, 28, '#a5a5c3'); k.C(860, 830, 20, '#a5a5c3'); k.C(850, 730, 14, '#a5a5c3');
        c.save(); c.translate(540, 520); c.rotate(0.55);
        k.P([-60, 220, -20, 220, 0, 380, 20, 220, 60, 220, 0, 300], '#ff9f1c');
        k.P([-30, 220, 30, 220, 0, 320], '#ffe66d');
        k.P([-90, 120, -170, 250, -90, 220], '#ff4d4d'); k.P([90, 120, 170, 250, 90, 220], '#ff4d4d');
        k.RR(-95, -150, 190, 380, 80, '#f4f4fb');
        k.clip(cc => cc.rect(-95, -400, 190, 260), () => k.E(0, -150, 95, 220, '#ff4d4d'));
        k.R(-95, 120, 190, 40, '#3d7cff');
        k.C(0, -20, 62, '#a5a5c3'); k.C(0, -20, 46, '#5fd0ff');
        k.P([-10, 160, 10, 160, 10, 240, -10, 240], '#ff4d4d');
        c.restore();
      }
    },
    {
      id: 'butterfly', title: 'Butterfly Garden', emoji: '🦋',
      palette: ['#fff2c9', '#7bd36b', '#3ca34a', '#3b2a6b', '#9b5cff', '#ff6fae', '#ffd23f', '#ff8a3d', '#ffffff', '#5fd0ff'],
      draw(k) {
        k.R(0, 0, 1000, 1000, '#fff2c9');
        k.cloud(80, 120, 0.6, '#ffffff'); k.cloud(760, 90, 0.5, '#ffffff');
        k.R(0, 850, 1000, 150, '#7bd36b');
        [[120, 700], [880, 640], [250, 800], [760, 790]].forEach(([x, y]) => {
          k.L([x, 1000, x, y], 16, '#3ca34a'); k.E(x + 30, y + 120, 40, 16, '#3ca34a', -0.5);
          for (let i = 0; i < 6; i++) k.C(x + 40 * Math.cos(i * 1.047), y + 40 * Math.sin(i * 1.047), 30, '#ff8a3d'); k.C(x, y, 26, '#ffd23f');
        });
        const wing = (sx) => {
          k.E(500 + sx * 170, 330, 175, 150, '#3b2a6b', sx * 0.5); k.E(500 + sx * 170, 330, 150, 125, '#9b5cff', sx * 0.5);
          k.E(500 + sx * 140, 560, 125, 115, '#3b2a6b', -sx * 0.4); k.E(500 + sx * 140, 560, 102, 92, '#ff6fae', -sx * 0.4);
          k.C(500 + sx * 210, 300, 45, '#ffd23f'); k.C(500 + sx * 130, 380, 28, '#5fd0ff'); k.C(500 + sx * 260, 390, 22, '#ffffff');
          k.C(500 + sx * 150, 570, 38, '#ffd23f'); k.C(500 + sx * 95, 620, 18, '#ffffff');
        };
        wing(-1); wing(1);
        k.E(500, 450, 34, 190, '#3b2a6b'); k.C(500, 245, 42, '#3b2a6b');
        k.Q([485, 220, 460, 150, 420, 110], 9, '#3b2a6b'); k.Q([515, 220, 540, 150, 580, 110], 9, '#3b2a6b');
        k.C(420, 105, 16, '#3b2a6b'); k.C(580, 105, 16, '#3b2a6b');
      }
    },
    {
      id: 'rainbow', title: 'Rainbow Hills', emoji: '🌈',
      palette: ['#bfe8ff', '#ff4d4d', '#ff9f1c', '#ffe14d', '#4cd964', '#3d9bff', '#9b5cff', '#ffffff', '#3fae55', '#8be07a', '#ff6fae'],
      draw(k) {
        k.R(0, 0, 1000, 1000, '#bfe8ff');
        const cols = ['#ff4d4d', '#ff9f1c', '#ffe14d', '#4cd964', '#3d9bff', '#9b5cff'];
        cols.forEach((c, i) => k.C(500, 700, 430 - i * 45, c)); k.C(500, 700, 160, '#bfe8ff');
        k.cloud(60, 640, 1.1, '#ffffff'); k.cloud(780, 640, 1.1, '#ffffff');
        k.E(220, 900, 420, 200, '#3fae55'); k.E(800, 930, 420, 200, '#8be07a');
        [[150, 860], [330, 900], [690, 880], [880, 900], [520, 960]].forEach(([x, y]) => { for (let i = 0; i < 5; i++) k.C(x + 18 * Math.cos(i * 1.256), y + 18 * Math.sin(i * 1.256), 14, '#ff6fae'); k.C(x, y, 10, '#ffe14d'); });
        k.C(880, 120, 70, '#ffe14d');
      }
    },
    {
      id: 'owl', title: 'Night Owl', emoji: '🦉',
      palette: ['#1f2a6b', '#fff1a8', '#152052', '#7a4a26', '#a0673a', '#e9c99b', '#c79a63', '#ffffff', '#ffb020', '#2b2350', '#3fae55'],
      draw(k) {
        k.R(0, 0, 1000, 1000, '#1f2a6b');
        k.C(800, 180, 110, '#fff1a8'); k.C(850, 150, 100, '#1f2a6b');
        [[100, 100], [300, 180], [560, 80], [180, 360], [920, 420], [80, 560]].forEach(([x, y]) => k.star(x, y, 22, 9, 5, '#fff1a8'));
        k.E(300, 1050, 600, 250, '#152052'); k.E(850, 1080, 400, 260, '#152052');
        k.P([0, 760, 1000, 720, 1000, 790, 0, 820], '#7a4a26');
        k.E(140, 740, 60, 25, '#3fae55', -0.4); k.E(870, 700, 60, 25, '#3fae55', 0.4); k.E(780, 740, 50, 20, '#3fae55', -0.3);
        k.P([330, 300, 360, 170, 430, 270], '#a0673a'); k.P([670, 300, 640, 170, 570, 270], '#a0673a');
        k.E(500, 520, 220, 260, '#a0673a');
        k.E(500, 590, 150, 180, '#e9c99b');
        for (let r = 0; r < 4; r++) for (let i = -1; i <= 1; i++) k.L([470 + i * 70 - 18, 520 + r * 55, 470 + i * 70 + 12, 540 + r * 55, 470 + i * 70 + 42, 520 + r * 55], 9, '#c79a63');
        k.C(415, 380, 85, '#e9c99b'); k.C(585, 380, 85, '#e9c99b');
        k.C(415, 380, 62, '#ffffff'); k.C(585, 380, 62, '#ffffff');
        k.C(420, 385, 40, '#ffb020'); k.C(580, 385, 40, '#ffb020');
        k.C(422, 388, 22, '#2b2350'); k.C(578, 388, 22, '#2b2350');
        k.P([470, 450, 530, 450, 500, 510], '#ffb020');
        k.E(300, 560, 60, 150, '#7a4a26', 0.25); k.E(700, 560, 60, 150, '#7a4a26', -0.25);
        k.E(440, 775, 40, 22, '#ffb020'); k.E(560, 775, 40, 22, '#ffb020');
      }
    },
    {
      id: 'icecream', title: 'Ice Cream', emoji: '🍦',
      palette: ['#ffd6e8', '#ffbcd9', '#e8a85c', '#c98a3e', '#ff8fb1', '#7a4a26', '#fff4d6', '#e8253b', '#3ca34a', '#3d9bff', '#ffd23f', '#9b5cff'],
      draw(k) {
        k.R(0, 0, 1000, 1000, '#ffd6e8');
        for (let x = -1000; x < 1000; x += 160) k.P([x, 0, x + 70, 0, x + 1070, 1000, x + 1000, 1000], '#ffbcd9');
        k.clip(c => { c.moveTo(330, 560); c.lineTo(670, 560); c.lineTo(500, 960); c.closePath(); }, () => {
          k.R(300, 540, 400, 440, '#e8a85c');
          for (let i = -6; i < 8; i++) { k.L([330 + i * 55, 560, 330 + i * 55 + 300, 960], 12, '#c98a3e'); k.L([670 - i * 55, 560, 670 - i * 55 - 300, 960], 12, '#c98a3e'); }
        });
        k.C(500, 520, 175, '#fff4d6'); k.E(420, 600, 40, 55, '#fff4d6');
        k.C(400, 380, 140, '#ff8fb1'); k.C(610, 380, 140, '#7a4a26');
        k.C(505, 250, 130, '#ff8fb1');
        k.E(560, 470, 30, 50, '#7a4a26'); k.E(330, 470, 28, 45, '#ff8fb1');
        k.L([505, 120, 540, 50], 10, '#3ca34a'); k.C(505, 125, 45, '#e8253b'); k.C(490, 110, 10, '#ffd6e8');
        const sp = ['#3d9bff', '#ffd23f', '#9b5cff', '#3ca34a', '#e8253b'];
        [[450, 240, .5], [560, 210, -.7], [520, 300, .2], [380, 360, 1], [430, 420, -.3], [330, 330, .6], [600, 330, -.4], [660, 410, .8], [560, 420, .1], [470, 560, -.6], [560, 560, .7], [450, 180, -.2]].forEach(([x, y, a], i) => {
          const c = k.ctx; c.save(); c.translate(x, y); c.rotate(a); k.RR(-24, -9, 48, 18, 9, sp[i % sp.length]); c.restore();
        });
      }
    },
    {
      id: 'balloon', title: 'Hot Air Balloon', emoji: '🎈',
      palette: ['#9ad8ff', '#ffffff', '#7d8bd6', '#5866b8', '#6ccf5f', '#ff4d4d', '#ffd23f', '#3d9bff', '#a0673a', '#7a4a26', '#2b2350'],
      draw(k) {
        k.R(0, 0, 1000, 1000, '#9ad8ff');
        k.cloud(60, 200, 0.9, '#ffffff'); k.cloud(760, 320, 0.7, '#ffffff'); k.cloud(620, 90, 0.5, '#ffffff');
        k.P([-50, 1000, 250, 620, 560, 1000], '#7d8bd6'); k.P([180, 714, 250, 620, 320, 714, 280, 690, 250, 720, 220, 690], '#ffffff');
        k.P([380, 1000, 760, 560, 1100, 1000], '#5866b8'); k.P([680, 655, 760, 560, 840, 655, 800, 630, 760, 665, 720, 630], '#ffffff');
        k.E(500, 1060, 700, 200, '#6ccf5f');
        const shape = c => { c.moveTo(500, 620); c.bezierCurveTo(330, 520, 250, 400, 250, 300); c.arc(500, 300, 250, Math.PI, 0); c.bezierCurveTo(750, 400, 670, 520, 500, 620); c.closePath(); };
        k.clip(shape, () => {
          const cols = ['#ff4d4d', '#ffd23f', '#3d9bff', '#ffd23f', '#ff4d4d', '#ffd23f', '#3d9bff'];
          for (let i = 0; i < 7; i++) { const x0 = 250 + i * 71.4; k.E(x0 + 36, 330, 40 + (3 - Math.abs(i - 3)) * 4, 330, cols[i]); }
          k.R(250, 510, 500, 120, '#ff4d4d');
        });
        k.L([440, 600, 450, 700], 6, '#2b2350'); k.L([560, 600, 550, 700], 6, '#2b2350');
        k.RR(440, 690, 120, 80, 14, '#a0673a'); k.R(440, 690, 120, 16, '#7a4a26');
        k.L([160, 470, 180, 455, 200, 470, 220, 455, 240, 470], 8, '#2b2350');
      }
    }
  ];

  function render(scene, size) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const ctx = c.getContext('2d');
    ctx.scale(size / 1000, size / 1000);
    scene.draw(kit(ctx));
    return c;
  }
  return { list, render, byId: id => list.find(s => s.id === id) };
})();
