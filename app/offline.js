const CACHE = "mindstash-reader-v6";
const files = ["/", "/manifest.webmanifest", "/icons/mindstash-192.png", "/icons/mindstash-512.png", "/library.js", "/vendor/fsrs.js", "/vendor/pdf.min.mjs", "/vendor/pdf.worker.min.mjs", "/assets/featured-steps.png", "/assets/idea-covers.png", "/assets/rich-dad-poor-dad.webp", "/assets/atomic-habits.webp", "/assets/elements-of-computing-systems.webp"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(files)));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith("mindstash-reader-") && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== location.origin || !files.includes(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(url.pathname, response.clone());
      return response;
    } catch { return await cache.match(url.pathname) || Response.error(); }
  })());
});
