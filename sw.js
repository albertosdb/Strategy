/* Clean-up file. It replaces the service worker of the app that used to live at this address:
   it removes that app's saved copy from the browser, switches itself off and reloads the page.
   Keep it here for a few months, until every device that used the old app has visited once. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (!k.startsWith('transformers')) await caches.delete(k); // keep the caption maker's speech files
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));
