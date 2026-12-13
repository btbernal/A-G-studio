// Offline support: serve from cache, refresh cache in the background
importScripts('js/voice-lines.js');
const CACHE = 'kidstudio-v15';
const FILES = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/voice-lines.js', 'js/util.js', 'avatars/addy.webp', 'avatars/greyson.webp', 'avatars/armor-hero.webp',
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
