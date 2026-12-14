/* Service worker v4.7.1: keeps the app usable offline after the first visit.
   iPhone Safari audio fix: Range requests and audio files bypass Cache API (network-only) so HTTP 206 playback & seeking never break. */
const CACHE = "gpe-4.7.1-a38ea3d870";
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
const AUDIO_RE = /\/audio\/|\.(mp3|m4a|wav|ogg|aac)(\?|$)/i;
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("gpe-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Network-first / direct bypass for Range requests and audio assets (prevents iOS Safari HTTP 206 / scrubbing failures)
  if (req.headers.has("range") || req.destination === "audio" || AUDIO_RE.test(url.pathname)) {
    return;
  }
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { if (r.status === 200) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("./m/index.html"))));
    return;
  }
  // Exact match first, so a new ?v=hash after a release is fetched fresh instead of served from the old copy.
  // Never cache HTTP 206 partial responses.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.status === 200 && r.type === "basic") { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: true }))));
});
