// Internet yo'q paytda ham ilova ochilsin: avval tarmoq, bo'lmasa saqlangan nusxa. API keshlanmaydi.
const KESH = "yemish-5", FAYL = ["./", "index.html", "uslub.css", "golos.woff2", "app.js", "umumiy.js", "qr.js", "kirill.js", "sozlama.js", "belgi.svg", "ilova.webmanifest"];
self.addEventListener("install", e => e.waitUntil(caches.open(KESH).then(c => c.addAll(FAYL)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== KESH).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith("/api")) return;
  e.respondWith((async () => {
    const c = await caches.open(KESH);
    try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch { return (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === "navigate" ? c.match("index.html") : Response.error()); }
  })());
});
