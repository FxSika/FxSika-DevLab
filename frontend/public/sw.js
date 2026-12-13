const V = "fxsika-v2";
const SHELL = ["/index.html", "/manifest.json", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/favicon-64.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const store = (key, res) => { if (res && (res.ok || res.type === "opaque")) caches.open(V).then((c) => c.put(key, res)); };

function networkFirst(req, key, ms) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (r) => { if (!done && r) { done = true; resolve(r); } };
    const timer = setTimeout(() => caches.match(key).then(finish), ms);
    fetch(req).then((res) => {
      clearTimeout(timer);
      store(key, res.clone());
      finish(res);
    }).catch(async () => {
      clearTimeout(timer);
      finish((await caches.match(key)) || new Response(JSON.stringify({ detail: "You are offline and this has not been loaded before." }), { status: 503, headers: { "Content-Type": "application/json" } }));
    });
  });
}

async function cacheFirst(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  store(req, res.clone());
  return res;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const p = url.pathname;
  if (p.includes("hot-update") || p.startsWith("/ws") || p.includes("sockjs")) return;
  if (p.startsWith("/api/")) {
    if (/^\/api\/(jobs|ai)\//.test(p)) return;
    e.respondWith(networkFirst(req, req, 6000));
    return;
  }
  if (req.mode === "navigate") { e.respondWith(networkFirst(req, "/index.html", 4000)); return; }
  if (url.origin === self.location.origin) {
    if (/\.[0-9a-f]{8}\.(chunk\.)?(js|css)$/.test(p) || p.startsWith("/icons/")) e.respondWith(cacheFirst(req));
    else e.respondWith(networkFirst(req, req, 4000));
    return;
  }
  if (/cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com|unpkg\.com/.test(url.host)) e.respondWith(cacheFirst(req));
  else e.respondWith(networkFirst(req, req, 4000));
});
