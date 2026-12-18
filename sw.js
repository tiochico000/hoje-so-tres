/* Cache só dos arquivos do próprio app — funciona offline, sem rede externa. */
const CACHE = "hoje-so-tres-v3";
const ARQUIVOS = ["./", "index.html", "style.css", "app.js",
                  "manifest.webmanifest", "icone-180.png",
                  "icone-192.png", "icone-512.png"];

self.addEventListener("install", ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", ev => {
  ev.waitUntil(caches.keys()
    .then(chaves => Promise.all(chaves.filter(k => k !== CACHE)
      .map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", ev => {
  ev.respondWith(caches.match(ev.request)
    .then(r => r || fetch(ev.request)));
});
