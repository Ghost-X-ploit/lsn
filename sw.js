// LSN service worker.
// The page itself is fetched from the network first, so new stories show as soon as they're pushed.
// The saved copy is only used when there's no connection.
const VERSION = "lsn-v13";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./logo.svg", "./icon-192.png", "./icon-512.png", "./favicon-64.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;

  // Page and manifest: network first, fall back to the saved copy offline.
  if (req.mode === "navigate" || (sameOrigin && /\/(index\.html|manifest\.webmanifest)?$/.test(url.pathname))) {
    e.respondWith(
      fetch(req.url, { cache: "no-cache" })
        .then(res => {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put(req.mode === "navigate" ? "./index.html" : req, copy));
          return res;
        })
        .catch(() => caches.match(req).then(r => r || caches.match("./index.html")))
    );
    return;
  }

  // Story pictures from other sites go straight to the network.
  if (!sameOrigin && !/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;

  // Icons and fonts: use the saved copy, refresh it in the background.
  e.respondWith(
    caches.open(VERSION).then(c =>
      c.match(req).then(hit => {
        const net = fetch(req).then(res => {
          if (res && res.ok) c.put(req, res.clone());
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    )
  );
});
