/* Self-cleaning Service Worker: removes any legacy aalim-shell-v* cache
   so returning visitors immediately receive the exact 1:1 site. */
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
      await self.registration.unregister();
      if (keys.length > 0) {
        const clientsList = await self.clients.matchAll({ type: "window" });
        for (const client of clientsList) {
          try {
            client.navigate(client.url);
          } catch (_) {
            /* ignore navigation errors */
          }
        }
      }
    })()
  );
});
