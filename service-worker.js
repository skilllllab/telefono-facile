// Prima si prova la rete (così arrivano le correzioni), senza internet si usa la copia salvata.
const NOME = "telefono-facile-8";
const FILE = ["./", "index.html", "styles.css", "lezioni.js", "simulazioni.js", "app.js", "altre.js", "gioco.js", "parla.js", "disegni.js", "manifest.webmanifest", "icona.svg", "manifesto.svg", "icona-192.png", "icona-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(NOME).then(c => c.addAll(FILE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  // si cancellano solo le vecchie copie di questa app: sullo stesso sito ce ne possono essere altre
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("telefono-facile-") && n !== NOME).map(n => caches.delete(n))))
    .then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(NOME).then(x => x.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
