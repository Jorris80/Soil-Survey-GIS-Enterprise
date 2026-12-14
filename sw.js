/* Service Worker — Soil Survey GIS v1.16
 * VERSI di bawah DISTEMPEL OTOMATIS oleh GitHub Actions saat commit (lihat .github/workflows/deploy.yml).
 *
 * Tiga jenis permintaan:
 * 1. Aplikasi (index.html, ikon)  → cache VERSI, diperbarui tiap deploy.
 * 2. Pustaka CDN berversi tetap (Leaflet, pdf.js, geotiff.js, PMTiles, shpjs,
 *    sql.js) → cache PUSTAKA yang tidak dihapus saat deploy, supaya peta,
 *    impor GeoPDF/GeoTIFF/PMTiles tetap jalan tanpa sinyal.
 * 3. Ubin peta online (OSM, OpenTopoMap, satelit) → TIDAK disimpan (kebijakan
 *    penyedia ubin). Untuk peta offline gunakan PMTiles / MBTiles / GeoTIFF /
 *    GeoPDF yang disimpan aplikasi di IndexedDB.
 */
var VERSI = "__VERSI__";
var PUSTAKA = "ssgis-pustaka-v1";

var INTI = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];
// Dimuat di awal agar siap offline walau fitur belum pernah dibuka.
var LIB = [
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
  "https://cdn.jsdelivr.net/npm/pmtiles@4.3.0/dist/pmtiles.js",
  "https://cdn.jsdelivr.net/npm/protomaps-leaflet@5.0.1/dist/protomaps-leaflet.js",
  "https://cdn.jsdelivr.net/npm/geotiff@2.1.3/dist-browser/geotiff.js",
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"
];
var CDN = ["unpkg.com", "cdn.jsdelivr.net", "cdnjs.cloudflare.com"];
var UBIN = ["tile.openstreetmap.org", "tile.osm.org", "tile.opentopomap.org",
            "api.maptiler.com", "api.mapbox.com", "arcgisonline.com", "ibasemaps-api.arcgis.com"];

function adaDi(url, daftar) { for (var i = 0; i < daftar.length; i++) if (url.indexOf(daftar[i]) !== -1) return true; return false; }

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(Promise.all([
    caches.open(VERSI).then(function (c) { return c.addAll(INTI).catch(function () {}); }),
    caches.open(PUSTAKA).then(function (c) {
      return Promise.all(LIB.map(function (u) {
        return c.match(u).then(function (ada) {
          if (ada) return;
          return fetch(u, { mode: "cors" }).then(function (r) { if (r.ok) return c.put(u, r); }).catch(function () {});
        });
      }));
    })
  ]));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSI && k !== PUSTAKA; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request, url = req.url;
  if (req.method !== "GET") return;
  if (adaDi(url, UBIN)) return;
  // PMTiles online dibaca per-potongan (header Range) — jangan dicampuri.
  if (req.headers.get("range") || /\.pmtiles(\?|$)/i.test(url)) return;
  if (url.indexOf("script.google.com") !== -1 || url.indexOf("googleusercontent.com") !== -1 || url.indexOf("api.anthropic.com") !== -1) return;

  if (adaDi(url, CDN)) {
    // Pustaka berversi tetap → cache dulu, jaringan bila belum ada.
    e.respondWith(caches.open(PUSTAKA).then(function (c) {
      return c.match(req).then(function (ada) {
        if (ada) return ada;
        return fetch(req).then(function (r) {
          if (r && (r.ok || r.type === "opaque")) c.put(req, r.clone());
          return r;
        });
      });
    }));
    return;
  }
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(function (r) {
      var cp = r.clone(); caches.open(VERSI).then(function (c) { c.put("./index.html", cp); }); return r;
    }).catch(function () { return caches.match("./index.html").then(function (r) { return r || caches.match("./"); }); }));
    return;
  }
  if (url.indexOf(self.location.origin) !== 0) return;
  e.respondWith(caches.match(req).then(function (cached) {
    if (cached) return cached;
    return fetch(req).then(function (r) {
      if (r && r.status === 200) { var cp = r.clone(); caches.open(VERSI).then(function (c) { c.put(req, cp); }); }
      return r;
    });
  }));
});
