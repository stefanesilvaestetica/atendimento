// Guarda o app no aparelho para abrir mesmo sem internet. A versão nova é baixada em segundo plano
// e passa a valer na próxima vez que o app for aberto. TROCAR O NOME DO CACHE EM TODA PUBLICAÇÃO.
const CACHE = 'atendimento-v27';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-v2-192.png', './icon-v2-512.png',
  './lib/jspdf.umd.min.js', './lib/jszip.min.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // Google (login/Drive) nunca passa pelo cache
  if (u.pathname.endsWith('/licencas.json')) return;                         // lista de códigos: sempre da rede
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
