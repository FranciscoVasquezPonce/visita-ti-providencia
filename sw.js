// Funciona sin conexión. Sube VERSION al publicar cambios para renovar la caché.
const VERSION = "v1";
const CACHE = "visita-ti-" + VERSION;
const ARCHIVOS = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png", "./icons/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("visita-ti-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
// Con conexión usa la versión más nueva; sin conexión, la guardada.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch:true}).then(r => r || caches.match("./index.html")))
  );
});
