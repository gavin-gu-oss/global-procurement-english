/* Service worker v4.5.0: keeps the app usable offline after the first visit.
   Only same-origin files are cached. Requests to Gemini / Azure / any other site go straight to the network. */
const CACHE = "gpe-4.5.0-958d97db09";
const PRECACHE = [
  "./",
  "./index.html",
  "./m/",
  "./m/index.html",
  "./manifest.webmanifest",
  "./assets/ts-fsrs.umd.js",
  "./assets/dict_email.js",
  "./assets/data.js",
  "./assets/app.js",
  "./assets/v4_engine.js",
  "./assets/mobile.js",
  "./assets/app.css",
  "./assets/mobile.css",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("gpe-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("./m/index.html"))));
    return;
  }
  // Exact match first, so a new ?v=hash after a release is fetched fresh instead of served from the old copy.
  // Only when offline does it fall back to any cached copy of the same file.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: true }))));
});
