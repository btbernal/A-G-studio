// Offline support: serve from cache, refresh cache in the background
importScripts('js/voice-lines.js');
const CACHE = 'kidstudio-v16';
const FILES = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/voice-lines.js', 'js/util.js', 'avatars/addy.webp', 'avatars/greyson.webp', 'avatars/armor-hero.webp', 'armor/arms-glow-glow.webp', 'armor/arms-glow.webp', 'armor/arms-guard.webp', 'armor/arms-power.webp', 'armor/arms-rockets-glow.webp', 'armor/arms-rockets.webp', 'armor/arms-shield-glow.webp', 'armor/arms-shield.webp', 'armor/base.webp', 'armor/chest-core-glow.webp', 'armor/chest-core.webp', 'armor/chest-heavy.webp', 'armor/chest-plate.webp', 'armor/chest-vest.webp', 'armor/gear-cape.webp', 'armor/gear-jetpack.webp', 'armor/gear-radio-glow.webp', 'armor/gear-radio.webp', 'armor/gear-wings-glow.webp', 'armor/gear-wings.webp', 'armor/helmet-comet-glow.webp', 'armor/helmet-comet.webp', 'armor/helmet-fox-glow.webp', 'armor/helmet-fox.webp', 'armor/helmet-owl-glow.webp', 'armor/helmet-owl.webp', 'armor/helmet-raptor-glow.webp', 'armor/helmet-raptor.webp', 'armor/helmet-titan-glow.webp', 'armor/helmet-titan.webp', 'armor/helmet-vanguard-glow.webp', 'armor/helmet-vanguard.webp', 'armor/legs-heavy.webp', 'armor/legs-jet-glow.webp', 'armor/legs-jet.webp', 'armor/legs-runner-glow.webp', 'armor/legs-runner.webp', 'armor/legs-trooper.webp', 'armor/shoulders-big.webp', 'armor/shoulders-block.webp', 'armor/shoulders-fin-glow.webp', 'armor/shoulders-fin.webp', 'armor/shoulders-round.webp',
  'pages/ranger-1.png', 'pages/ranger-2.png', 'pages/ranger-3.png', 'pages/ranger-4.png', 'pages/robot-1.png', 'pages/robot-2.png', 'pages/robot-3.png', 'pages/robot-4.png', 'js/scenes.js', 'js/colorbynumber.js', 'js/tracing.js', 'js/memory.js', 'js/stickers.js', 'js/draw.js', 'js/math.js', 'js/gallery.js', 'js/fill.js', 'js/looks.js', 'js/armor.js', 'js/princess.js', 'css/princess.css', 'img/grain.png', 'js/app.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.concat([...(self.VOICE_CLIPS || [])].map(k => 'audio/' + k + '.mp3')))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Code and pages: network first so fixes arrive on the next launch; pictures and voice clips: cache first
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const media = /\.(mp3|png|webp|jpg|jpeg)$/i.test(url.pathname);
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    // Range requests (audio elements) must get a real 206 reply, so let the network answer those
    if (e.request.headers.has('range')) return fetch(e.request).catch(() => hit || Response.error());
    const net = fetch(e.request).then(r => { if (r.ok && r.status === 200) c.put(e.request, r.clone()); return r; });
    if (media && hit) return hit;
    return net.catch(() => hit || Response.error());
  }));
});
