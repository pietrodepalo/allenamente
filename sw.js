/* Allenamente — service worker, cache allenamente-v12 */
var CACHE = "allenamente-v12";
var FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png",
  "./faces/faccia-01.jpg",
  "./faces/faccia-02.jpg",
  "./faces/faccia-03.jpg",
  "./faces/faccia-04.jpg",
  "./faces/faccia-05.jpg",
  "./faces/faccia-06.jpg",
  "./faces/faccia-07.jpg",
  "./faces/faccia-08.jpg",
  "./faces/faccia-09.jpg",
  "./faces/faccia-10.jpg",
  "./faces/faccia-11.jpg",
  "./faces/faccia-12.jpg",
  "./faces/faccia-13.jpg",
  "./faces/faccia-14.jpg",
  "./faces/faccia-15.jpg",
  "./faces/faccia-16.jpg",
  "./faces/faccia-17.jpg",
  "./faces/faccia-18.jpg",
  "./faces/faccia-19.jpg",
  "./faces/faccia-20.jpg",
  "./faces/faccia-21.jpg",
  "./faces/faccia-22.jpg",
  "./faces/faccia-23.jpg",
  "./faces/faccia-24.jpg"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("message", function (e) {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var accept = e.request.headers.get("Accept") || "";
  var isNav = e.request.mode === "navigate" || accept.indexOf("text/html") !== -1;
  if (isNav) {
    /* Navigazioni: NETWORK-FIRST, così gli aggiornamenti arrivano subito.
       Se la rete fallisce (offline) si serve la copia in cache. */
    e.respondWith(
      fetch(e.request).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(e.request).then(function (hit) {
          return hit || caches.match("./index.html");
        });
      })
    );
    return;
  }
  /* Altri file stesso-origin (manifest, icone): cache-first. */
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        if (res && res.status === 200 && e.request.url.indexOf(self.location.origin) === 0) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () { return caches.match("./index.html"); });
    })
  );
});
