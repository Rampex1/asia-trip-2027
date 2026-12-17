// Offline support: app files network-first (so edits show up), photos and libraries cache-first.
const CORE = 'asia27-core-v2', MEDIA = 'asia27-media-v2';
const SHELL = ['./', 'index.html', 'css/site.css', 'js/app.js', 'data/trip.js', 'data/geo.js', 'data/credits.js', 'manifest.webmanifest', 'img/icon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CORE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (![CORE, MEDIA].includes(k)) await caches.delete(k);
    await self.clients.claim();
    // Warm every photo in the background so day sheets work offline on the road.
    try {
      const r = await fetch('img/list.json', { cache: 'no-cache' });
      if (r.ok) { const c = await caches.open(MEDIA); for (const u of await r.json()) if (!(await c.match(u))) await c.add(u).catch(() => {}); }
    } catch (err) {}
  })());
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const same = u.origin === location.origin;
  const media = (same && u.pathname.includes('/img/')) || /unpkg\.com|fonts\.(googleapis|gstatic)\.com/.test(u.host);
  if (media) {
    e.respondWith(caches.open(MEDIA).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok || res.type === 'opaque') c.put(e.request, res.clone());
      return res;
    }));
  } else if (same) {
    e.respondWith(fetch(e.request).then(res => { if (res.ok) caches.open(CORE).then(c => c.put(e.request, res.clone())); return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
  }
});
