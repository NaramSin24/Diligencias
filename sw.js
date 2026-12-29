// Diligencias · service worker. Cambia VERSION en cada actualización para avisar a los usuarios.
const VERSION = '1.5.1';
const CACHE = 'diligencias-' + VERSION;
const SHELL = ['lib/jspdf.umd.min.js', 'lib/fonts.js', 'lib/pdfprev.js', 'lib/fonts52.js', 'lib/plv52data.js', 'lib/plv52.js', 'lib/vform.js', 'lib/pint.js', './', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('diligencias-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return res; })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html')))
  );
});
