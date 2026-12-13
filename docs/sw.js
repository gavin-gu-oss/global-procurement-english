/* Service worker v3.2.0: keeps the app usable offline after the first visit.
   Only same-origin files are cached. Requests to Gemini / Azure / any other site go straight to the network. */
const CACHE = "gpe-3.2.0-3289b4b0f7";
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
  // Voice clips (audio/) go straight to the network: iOS Safari needs real byte-range replies for audio,
  // which a cached copy cannot give. Offline, the app falls back to the browser's own voice.
  if (new URL(req.url).pathname.indexOf("/audio/") !== -1) return;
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
