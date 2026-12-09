/* KälteCoach Service Worker: hält die App-Dateien für den Offline-Start bereit. */
const CACHE = 'kaeltecoach-v49';
const FILES = ['./', './index.html', './content.js', './content2.js', './content3.js', './content4.js', './topics.js', './content5.js', './pt.js', './app.js', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    /* Zusatzdateien (PDF-Leser, Texterkennung) nach dem ersten Laden offline bereithalten */
    if (res.ok && /\/lib\//.test(e.request.url)) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
    return res;
  })));
});
