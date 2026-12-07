/* San Rafael GPS · funciona sin señal
   Guarda la web en el teléfono la primera vez que se abre. Después, si no hay señal
   (Cañón del Atuel, Valle Grande), muestra lo último que se vio.
   Al cambiar archivos de la web, subí el número de VERSION para que los teléfonos se actualicen. */
const VERSION = "srgps-alpha6-3";
const BASE = ["./","index.html","manifest.webmanifest","css/app.css",
  "js/data.js","js/art.js","js/fotos.js","js/app.js","js/sumate.js","js/nav.js","js/panel.js","js/viaje.js",
  "lib/qrcode.js","lib/leaflet/leaflet.js","lib/leaflet/leaflet.css","lib/leaflet/leaflet.markercluster.js","lib/leaflet/MarkerCluster.css",
  "assets/excursiones-ahora.png","assets/icono-192.png","assets/icono-512.png"];
const FUENTES = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
const FOTOS = /^https:\/\/upload\.wikimedia\.org\//;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k != VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method != "GET") return;
  const u = new URL(r.url);
  /* la página: primero internet, si no hay, la guardada */
  if (r.mode == "navigate") {
    e.respondWith(fetch(r, {cache: "no-cache"}).then(res => {const c = res.clone(); caches.open(VERSION).then(x => x.put("index.html", c)); return res})
      .catch(() => caches.match("index.html")));
    return;
  }
  /* archivos propios: primero internet (así cada cambio se ve enseguida); sin señal, lo guardado */
  if (u.origin == location.origin) {
    e.respondWith(fetch(r, {cache: "no-cache"}).then(res => {if (res.ok) {const c = res.clone(); caches.open(VERSION).then(x => x.put(r, c))} return res})
      .catch(() => caches.match(r, {ignoreSearch: true})));
    return;
  }
  /* tipografías y fotos: lo guardado al instante y se actualiza por detrás */
  if (FUENTES.test(r.url) || FOTOS.test(r.url)) {
    e.respondWith(caches.open(VERSION).then(c => c.match(r).then(hit => {
      const red = fetch(r).then(res => {if (res.ok || res.type == "opaque") c.put(r, res.clone()); return res}).catch(() => hit);
      return hit || red;
    })));
  }
  /* mapa de calles, rutas y clima: siempre por internet */
});
