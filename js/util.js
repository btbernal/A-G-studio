// Shared helpers
const U = (() => {
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (k === 'class') e.className = v;
      else if (k === 'style' && typeof v === 'object') { for (const p in v) p.startsWith('--') ? e.style.setProperty(p, v[p]) : (e.style[p] = v[p]); }
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'html') e.innerHTML = v;
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
    return e;
  }

  const store = {
    get(k, d) { try { const v = localStorage.getItem('ks:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('ks:' + k, JSON.stringify(v)); } catch (e) { console.warn(e); } },
    del(k) { localStorage.removeItem('ks:' + k); }
  };

  // Seeded RNG
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }

  // Sounds (tiny synth)
  // iPad: ask for the "playback" audio session so sounds still play when the iPad is on silent (Safari 17+)
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  let actx = null;
  function ac() {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
    // iOS leaves the context 'suspended' until a tap, and 'interrupted' after the app was in the background
    if (actx.state !== 'running') { try { actx.resume(); } catch {} }
    return actx;
  }
  // Unlock audio on every tap: iOS only starts audio from inside a touch, so resume the context and
  // play a silent blip there; later sounds (after timers or awaits) then play normally
  let voiceEl = null, voiceUnlocked = false;
  const SILENT = 'data:audio/wav;base64,UklGRsQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
  function unlock() {
    const a = ac(); if (!a) return;
    try { const b = a.createBuffer(1, 1, 22050), s = a.createBufferSource(); s.buffer = b; s.connect(a.destination); s.start(0); } catch {}
    if (!voiceUnlocked) {
      try {
        voiceEl = voiceEl || new Audio(); voiceEl.src = SILENT;
        const p = voiceEl.play(); if (p && p.then) p.then(() => { voiceUnlocked = true; }).catch(() => {}); else voiceUnlocked = true;
      } catch {}
    }
  }
  ['touchend', 'pointerup', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && actx && actx.state !== 'running') { try { actx.resume(); } catch {} } });
  function tone(freq, dur = 0.12, type = 'sine', vol = 0.15, when = 0) {
    if (store.get('muted', false)) return;
    const a = ac(); if (!a) return;
    const t = a.currentTime + when;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  const sfx = {
    pop() { tone(520 + Math.random() * 200, 0.09, 'triangle', 0.12); },
    tap() { tone(700, 0.05, 'sine', 0.08); },
    nope() { tone(200, 0.12, 'sine', 0.08); },
    ding() { tone(880, 0.15, 'sine', 0.12); tone(1320, 0.2, 'sine', 0.1, 0.08); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.14, i * 0.12)); },
    flip() { tone(400, 0.06, 'triangle', 0.08); }
  };

  // Spoken lines: recorded ElevenLabs clips in audio/ (listed in js/voice-lines.js), else the iPad's own voice
  const clipKey = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const clipBuf = {}, clipUrl = {}; let clipNow = null, speakId = 0;
  function stopClip() {
    try { clipNow && clipNow.stop(); } catch {}
    clipNow = null;
    try { if (voiceEl && voiceUnlocked) voiceEl.pause(); } catch {}
  }
  async function clipBytes(key) {
    const r = await fetch('audio/' + key + '.mp3');
    if (!r.ok) throw new Error('clip ' + r.status);
    return r.arrayBuffer();
  }
  // Web Audio first (decoded once, plays instantly); if Safari will not decode it, use an <audio> element
  // with a blob: URL (a blob avoids the service worker range-request problem iOS has with media elements)
  async function playClip(key, id) {
    const a = ac();
    let bytes = null;
    if (a && !clipBuf[key]) {
      try { bytes = await clipBytes(key); clipBuf[key] = await a.decodeAudioData(bytes.slice(0)); } catch (e) { clipBuf[key] = null; }
    }
    if (id !== speakId) return true; // a newer line already started
    const b = clipBuf[key];
    if (a && b && a.state === 'running') {
      stopClip();
      const src = a.createBufferSource(); src.buffer = b; src.connect(a.destination); src.start(); clipNow = src;
      return true;
    }
    if (!clipUrl[key]) clipUrl[key] = URL.createObjectURL(new Blob([bytes || await clipBytes(key)], { type: 'audio/mpeg' }));
    if (id !== speakId) return true;
    stopClip();
    voiceEl = voiceEl || new Audio();
    voiceEl.src = clipUrl[key];
    await voiceEl.play();
    return true;
  }
  function tts(text) {
    try {
      const s = window.speechSynthesis; if (!s) return;
      s.cancel();
      const u = new SpeechSynthesisUtterance(text);
      // use the nicest English voice the iPad has (Enhanced/Premium ones if downloaded in Settings)
      const vs = s.getVoices().filter(v => /^en[-_]/i.test(v.lang));
      const score = v => (/premium/i.test(v.name) ? 4 : 0) + (/enhanced/i.test(v.name) ? 3 : 0) + (/samantha|ava|allison|susan|zoe|nicky|karen|serena/i.test(v.name) ? 2 : 0) + (/en[-_]US/i.test(v.lang) ? 1 : 0);
      const best = vs.sort((a, b) => score(b) - score(a))[0];
      if (best) { u.voice = best; u.lang = best.lang; }
      u.rate = 0.9; u.pitch = 1.1;
      s.speak(u);
    } catch {}
  }
  // voice: the kid whose voice says it (Addy and Greyson each have their own); defaults to whoever is playing
  function speak(text, voice) {
    if (store.get('muted', false)) return;
    const v = voice || (typeof App !== 'undefined' && App.kid && App.kid.id) || 'addy';
    const have = self.VOICE_CLIPS || new Set(), k = v + '/' + clipKey(text), id = ++speakId, gen = v + '/amazing-you-finished-it';
    const key = have.has(k) ? k : (/\/amazing-you-finished/.test(k) && have.has(gen)) ? gen : null;
    stopClip();
    if (!key) return tts(text);
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch {}
    playClip(key, id).then(ok => { if (!ok) tts(text); }).catch(() => tts(text));
  }

  let toastT;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800);
  }

  function dialog(title, text, buttons) {
    return new Promise(res => {
      const bg = h('div', { class: 'dialog-bg' });
      const d = h('div', { class: 'dialog' }, h('h2', null, title), text ? h('div', null, text) : null,
        h('div', { class: 'acts' }, buttons.map((b, i) => h('button', { class: 'pill' + (b.primary ? ' primary' : ''), onclick: () => { bg.remove(); res(i); } }, b.label))));
      bg.append(d); document.body.append(bg);
    });
  }

  function confetti(duration = 2200) {
    const c = h('canvas', { class: 'celebrate' });
    document.body.append(c);
    const dpr = window.devicePixelRatio || 1;
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    const ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
    const cols = ['#e8593a', '#f0b429', '#2fa59a', '#3d7fbf', '#2f3445', '#a9c4d4'];
    const ps = Array.from({ length: 160 }, () => ({
      x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * 0.45,
      vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 6, r: Math.random() * 6 + 5,
      c: cols[(Math.random() * cols.length) | 0], a: Math.random() * 6, va: (Math.random() - .5) * .4
    }));
    const t0 = performance.now();
    (function f(now) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of ps) {
        p.vy += 0.45; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.a += p.va;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c;
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore();
      }
      if (now - t0 < duration) requestAnimationFrame(f); else c.remove();
    })(t0);
  }

  function celebrate(msg, sub, buttons) {
    sfx.win(); confetti();
    return new Promise(res => {
      const m = h('div', { class: 'celebrate-msg' },
        h('div', { class: 'big' }, msg), sub ? h('div', { style: { fontSize: '22px', fontWeight: 700 } }, sub) : null,
        h('div', { style: { display: 'flex', gap: '12px' } }, (buttons || [{ label: 'Yay!', primary: true }]).map((b, i) =>
          h('button', { class: 'pill' + (b.primary ? ' primary' : ''), style: { fontSize: '24px', padding: '16px 28px' }, onclick: () => { m.remove(); res(i); } }, b.label))));
      document.body.append(m);
    });
  }

  // IndexedDB: gallery art, custom pictures, key-value
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise((res, rej) => {
      const r = indexedDB.open('kidstudio', 2);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains('art')) d.createObjectStore('art', { keyPath: 'id' }).createIndex('kid', 'kid');
        if (!d.objectStoreNames.contains('pics')) d.createObjectStore('pics', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv');
      };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  function tx(store, mode, fn) {
    return db().then(d => new Promise((res, rej) => {
      const t = d.transaction(store, mode); const out = fn(t.objectStore(store));
      t.oncomplete = () => res(out && 'result' in out ? out.result : out); t.onerror = () => rej(t.error);
    }));
  }
  const uid = () => Date.now() + '-' + Math.random().toString(36).slice(2, 7);
  const art = {
    async add(kid, type, dataUrl, title) {
      const item = { id: uid(), kid, type, dataUrl, title: title || '', created: Date.now() };
      await tx('art', 'readwrite', s => s.put(item)); return item;
    },
    async list(kid) { const all = await tx('art', 'readonly', s => s.index('kid').getAll(IDBKeyRange.only(kid))); return all.sort((a, b) => b.created - a.created); },
    del(id) { return tx('art', 'readwrite', s => s.delete(id)); }
  };
  const pics = {
    async add(title, dataUrl, credit, extra) { const item = Object.assign({ id: 'p' + uid(), title, dataUrl, credit: credit || '', created: Date.now() }, extra || {}); await tx('pics', 'readwrite', s => s.put(item)); return item; },
    async list() { const all = await tx('pics', 'readonly', s => s.getAll()); return all.sort((a, b) => b.created - a.created); },
    get(id) { return tx('pics', 'readonly', s => s.get(id)); },
    del(id) { return tx('pics', 'readwrite', s => s.delete(id)); }
  };
  const kv = {
    get(k) { return tx('kv', 'readonly', s => s.get(k)).catch(() => undefined); },
    set(k, v) { return tx('kv', 'readwrite', s => s.put(v, k)).catch(() => {}); },
    del(k) { return tx('kv', 'readwrite', s => s.delete(k)).catch(() => {}); }
  };

  // Load an image file / URL and crop it to a square JPEG data URL
  function loadImage(src, cors) {
    return new Promise((res, rej) => { const im = new Image(); if (cors) im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = () => rej(new Error('image')); im.src = src; });
  }
  async function squareJpeg(src, size = 900, cors) {
    const im = await loadImage(src, cors);
    const c = document.createElement('canvas'); c.width = c.height = size;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, size, size);
    const s = Math.max(size / im.naturalWidth, size / im.naturalHeight), w = im.naturalWidth * s, hh = im.naturalHeight * s;
    x.imageSmoothingQuality = 'high'; x.drawImage(im, (size - w) / 2, (size - hh) / 2, w, hh);
    return c.toDataURL('image/jpeg', 0.86);
  }
  function pickFile() {
    return new Promise(res => {
      const inp = h('input', { type: 'file', accept: 'image/*', style: { display: 'none' } });
      inp.onchange = () => { const f = inp.files[0]; inp.remove(); res(f ? URL.createObjectURL(f) : null); };
      document.body.append(inp); inp.click();
    });
  }

  // Icons (drawn, not emoji)
  const ICONS = {
    home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', back: 'M15 5l-7 7 7 7',
    sound: 'M4 9v6h4l5 4V5L8 9H4zM16.5 9a4.5 4.5 0 010 6', mute: 'M4 9v6h4l5 4V5L8 9H4zM17 9.5l5 5M22 9.5l-5 5',
    search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4', fit: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
    save: 'M12 4v11M7 11l5 5 5-5M5 20h14', undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3',
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', plus: 'M12 5v14M5 12h14', close: 'M6 6l12 12M18 6L6 18',
    share: 'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7', eraser: 'M4 15l9-9 6 6-8 8H8l-4-5zM11 20h9',
    pencil: 'M4 20l1-5L16 4l4 4L9 19l-5 1z', image: 'M5 5h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2zM21 16l-5-5-8 8M8.5 9.5h.01',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z', swap: 'M4 8h13l-3-3M20 16H7l3 3',
    check: 'M5 12l5 5 9-10', star: 'M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8L12 3z', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3'
  };
  function icon(name, size = 26) { return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[name]}"/></svg>`; }
  function ib(name, onclick, cls) { return h('button', { class: 'round-btn ' + (cls || ''), 'aria-label': name, html: icon(name), onclick }); }

  // Hi-DPI canvas sizing
  // Pointer position inside an element, in CSS pixels. Safari's offsetX/offsetY drift on iPad
  // (rounded, and wrong inside animated or captured elements), so measure from the element's box instead
  function local(e, el) {
    const r = el.getBoundingClientRect();
    const sx = el.offsetWidth ? r.width / el.offsetWidth : 1, sy = el.offsetHeight ? r.height / el.offsetHeight : 1;
    return [(e.clientX - r.left) / (sx || 1), (e.clientY - r.top) / (sy || 1)];
  }
  function fitCanvas(c) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = c.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width * dpr)), hh = Math.max(1, Math.round(r.height * dpr));
    if (c.width !== w || c.height !== hh) { c.width = w; c.height = hh; }
    return { w: r.width, h: r.height, dpr };
  }

  function hexToRgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgbToHex(r, g, b) { return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1); }

  return { h, store, rng, sfx, speak, clipKey, toast, dialog, confetti, celebrate, art, pics, kv, loadImage, squareJpeg, pickFile, icon, ib, fitCanvas, local, hexToRgb, rgbToHex };
})();
