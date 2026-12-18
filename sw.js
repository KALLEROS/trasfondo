/* Trasfondo: al cambiar archivos de la app, sube este número. */
const CACHE = "trasfondo-v3";
const BASE = [
  "./",
  "index.html",
  "styles.css",
  "app.js",
  "manifest.webmanifest",
  "data/mundo.json",
  "data/edicion.json",
  "assets/icono.svg",
  "assets/fonts/antonio-latin.woff2",
  "assets/fonts/antonio-latin-ext.woff2",
  "assets/fonts/figtree-latin.woff2",
  "assets/fonts/figtree-latin-ext.woff2"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;

  // La edición y lo de "Al minuto": primero la red (lo más nuevo); sin señal, lo guardado.
  if (url.pathname.endsWith("/data/edicion.json") || url.pathname.endsWith("/data/vivo.json")) {
    e.respondWith(
      fetch(e.request).then((r) => {
        const copia = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copia));
        return r;
      }).catch(() => caches.match(e.request))
    );
    return;
  }

  // Lo demás: lo guardado primero, y se actualiza en segundo plano.
  e.respondWith(
    caches.match(e.request).then((guardada) => {
      const red = fetch(e.request).then((r) => {
        if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); }
        return r;
      }).catch(() => guardada);
      return guardada || red;
    })
  );
});
