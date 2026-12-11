/* NTC 1.0 service worker. Safe by design:
   - only this site's own files are cached (never database, login or admin data: those live on supabase.co and are not touched)
   - network first, so every visit gets the newest version; the cache is only a fallback when offline */
const VERSION = "ntc-v2.8.0-b";
const SHELL = ["/", "/index.html", "/offline.html", "/public/icons/icon-192.png", "/public/icons/mark-transparent.webp", "/public/images/maze-bg.svg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;           // database, CDNs, uploads: never cached
  if (url.pathname.startsWith("/admin") && req.mode !== "navigate") return;           // admin files: always from the network
  e.respondWith(fetch(req).then(res => {
    const cc = res.headers.get("Cache-Control") || "";
    if (res.ok && res.type === "basic" && !/no-store|private/.test(cc) && !url.pathname.startsWith("/admin")) {
      const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy));
    }
    return res;
  }).catch(async () => {
    const hit = await caches.match(req, { ignoreSearch: req.mode === "navigate" });
    if (hit) return hit;
    if (req.mode === "navigate") return (await caches.match(url.pathname.startsWith("/admin") ? "/offline.html" : "/")) || caches.match("/offline.html");
    return Response.error();
  }));
});
