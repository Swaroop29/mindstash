const prefix = "mindstash-reader-"+self.registration.scope+"-";
const CACHE = prefix+"v13";
const files = ["./", "./device-db.mjs", "./vendor/sqlite/index.mjs", "./vendor/sqlite/sqlite3.wasm", "./vendor/sqlite/sqlite3-opfs-async-proxy.js", "./manifest.webmanifest", "./icons/mindstash-192.png", "./icons/mindstash-512.png", "./library.js", "./vendor/fsrs.js", "./vendor/pdf.min.mjs", "./vendor/pdf.worker.min.mjs", "./assets/featured-steps.webp", "./assets/idea-covers.webp", "./assets/rich-dad-poor-dad.webp", "./assets/atomic-habits.webp", "./assets/elements-of-computing-systems.webp"].map(path=>new URL(path,self.registration.scope).href);
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(async cache => {
    const manifest=new URL("./covers/index.json",self.registration.scope);
    const response=await fetch(manifest);if(!response.ok) throw Error("Cover catalog unavailable");
    const keys=await response.json();
    await cache.addAll([...files,...keys.map(key=>new URL("./covers/"+key+".webp",self.registration.scope).href)]);
  }));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== location.origin) return;
  const root = self.registration.scope;
  const entry = event.request.mode === "navigate" && [root,root+"index.html",root+"mindstash-ui.html"].includes(url.origin+url.pathname);
  const key = entry ? root : url.origin+url.pathname;
  if (!files.includes(key) && !key.startsWith(root+"covers/")) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(key, response.clone());
      return response;
    } catch { return await cache.match(key) || Response.error(); }
  })());
});
