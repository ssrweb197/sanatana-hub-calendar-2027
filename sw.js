const CACHE_NAME = "sanatana-panchang-v33";
const CORE_ASSETS = ["./","./index.html","./styles.css","./app.js","./panchang-data.js","./panchang-2026-data.js","./panchang-january-2027.js","./panchang-february-2027.js","./panchang-march-december-2027.js","./manifest.webmanifest","./icon.svg","./buddha-wisdom.svg","./file_0000000037b8820abc80fbe719bfa2fc.png","./file_0000000052b88210899255a68b8d5dcb.png","./file_000000005fac820abdec653e27ea75ef.png","./file_00000000663c8210b42ab4683a4aff5b.png","./file_000000007714820aa1c8d44999fe57a4.png","./file_00000000a8908210ae07eec95f4a09ef.png","./file_00000000eff0820a95e964c8c44d2bba.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).then(response => {
    if (response && response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    }
    return response;
  }).catch(() => caches.match(event.request).then(cached => cached || caches.match("./index.html"))));
});