/* Guarda el juego en el celular para poder abrirlo sin internet.
   Con internet siempre intenta traer la versión más nueva; sin internet (o si tarda
   demasiado) usa la copia guardada. */
const CACHE = 'stopx-v1';
const FILES = ['./', 'index.html'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 3500);
    try {
      const res = await fetch(req, {signal: ctl.signal});
      clearTimeout(t);
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req.mode === 'navigate' ? 'index.html' : req, copy)); }
      return res;
    } catch (err) {
      clearTimeout(t);
      return (await caches.match(req, {ignoreSearch: true})) || (await caches.match('index.html')) || Response.error();
    }
  })());
});
