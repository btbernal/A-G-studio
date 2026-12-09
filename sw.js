// Offline support: serve from cache, refresh cache in the background
importScripts('js/voice-lines.js');
const CACHE = 'kidstudio-v6';
const FILES = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/voice-lines.js', 'js/util.js', 'avatars/addy.webp', 'avatars/greyson.webp',
  'pages/ranger-1.png', 'pages/ranger-2.png', 'pages/ranger-3.png', 'pages/ranger-4.png', 'pages/robot-1.png', 'pages/robot-2.png', 'pages/robot-3.png', 'pages/robot-4.png', 'js/scenes.js', 'js/colorbynumber.js', 'js/tracing.js', 'js/memory.js', 'js/stickers.js', 'js/draw.js', 'js/math.js', 'js/gallery.js', 'js/fill.js', 'js/looks.js', 'js/app.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.concat([...(self.VOICE_CLIPS || [])].map(k => 'audio/' + k + '.mp3')))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
