// Офлайн-кэш. При изменении файлов увеличьте версию.
const VERSION = "obp-feed-v0.3.0";
const FILES = [
  "./", "index.html", "manifest.webmanifest", "css/fonts.css", "css/app.css",
  "js/cases.js", "js/portrait.js", "js/app.js",
  "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "fonts/ibm-plex-mono-cyrillic-400-normal.woff2","fonts/ibm-plex-mono-cyrillic-500-normal.woff2","fonts/ibm-plex-mono-latin-400-normal.woff2","fonts/ibm-plex-mono-latin-500-normal.woff2","fonts/ibm-plex-sans-cyrillic-400-italic.woff2","fonts/ibm-plex-sans-cyrillic-400-normal.woff2","fonts/ibm-plex-sans-cyrillic-500-normal.woff2","fonts/ibm-plex-sans-cyrillic-600-normal.woff2","fonts/ibm-plex-sans-latin-400-italic.woff2","fonts/ibm-plex-sans-latin-400-normal.woff2","fonts/ibm-plex-sans-latin-500-normal.woff2","fonts/ibm-plex-sans-latin-600-normal.woff2","fonts/lora-cyrillic-400-italic.woff2","fonts/lora-cyrillic-400-normal.woff2","fonts/lora-latin-400-italic.woff2","fonts/lora-latin-400-normal.woff2","fonts/playfair-display-cyrillic-400-italic.woff2","fonts/playfair-display-cyrillic-600-italic.woff2","fonts/playfair-display-cyrillic-700-normal.woff2","fonts/playfair-display-latin-400-italic.woff2","fonts/playfair-display-latin-600-italic.woff2","fonts/playfair-display-latin-700-normal.woff2",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
    if (res.ok && new URL(e.request.url).pathname.includes("/img/")) {
      const copy = res.clone();
      caches.open(VERSION).then((c) => c.put(e.request, copy));
    }
    return res;
  })));
});
