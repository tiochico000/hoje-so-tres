/* Hoje Só Três — network-first: com rede, sempre a versão mais nova
   dos arquivos do app (e o cache se renova); sem rede, o cache
   segura o funcionamento offline. Só arquivos do próprio app. */
const CACHE = "hoje-so-tres-v7";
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
  if (ev.request.method !== "GET") return;
  ev.respondWith(
    fetch(ev.request).then(resposta => {
      if (resposta && resposta.ok) {
        const copia = resposta.clone();
        caches.open(CACHE).then(c => c.put(ev.request, copia));
      }
      return resposta;
    }).catch(() =>
      caches.match(ev.request).then(r => r || caches.match("index.html")))
  );
});
