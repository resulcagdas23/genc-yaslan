/* GEnC YAŞLAN – çevrimdışı önbellek. İçerik değişince sürüm numarasını artırın. */
const CACHE = "genc-yaslan-v3";
const FILES = ["./", "index.html", "css/style.css", "js/data.js", "js/app.js", "manifest.webmanifest",
  "lang/tr.js", "lang/en.js", "lang/lv.js",
  "img/genc-yaslan-logo.jpg", "img/eu-cofunded.jpg", "img/icon-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Önce internetten dene, olmazsa önbellekten ver */
self.addEventListener("fetch", e => {
  if(e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html")))
  );
});
