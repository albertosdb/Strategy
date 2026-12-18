/* Lets the site be installed and open without internet. The newest version always comes from the web first;
   the saved copy is used only when there is no connection. It also clears the copy saved by the app that lived here before. */
const SAVED = 'sound-tools-v2', FILES = ['index.html', 'visualizer.html', 'captions.html', 'manifest.json', 'icon-site.svg', 'icon-visualizer.svg', 'icon-captions.svg', 'icon-site-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(SAVED).then(c => Promise.allSettled(FILES.map(f => c.add(new Request(f, { cache: 'reload' })))))); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== SAVED && !k.startsWith('transformers')) await caches.delete(k); // keep the caption maker's speech files
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range')) return;
  e.respondWith((async () => {
    const c = await caches.open(SAVED);
    try { const r = await fetch(e.request, e.request.mode === 'navigate' ? { cache: 'no-cache' } : {}); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch (x) { return await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('index.html')) || Response.error(); }
  })());
});
