// =============================================
// NÓMADE · sw.js — Service Worker (Siempre actualizado + Soporte Offline)
// =============================================

const CACHE_NAME = 'nomade-cache-dinamico';

const NUCLEO = [
  'revista.html',
  'manifest.webmanifest',
  'css/style.css',
  'js/agencia.js',
  'js/app.js',
  'img/logo.png',
  'img/logo-horizonte.jpg',
  'img/nomade-icono.svg',
  'img/destinos/card-estambul.jpg'
];

// Instalación: precachea cada archivo de forma independiente (no falla si alguno falta)
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(NUCLEO.map((url) => cache.add(url)))
    ).then(() => self.skipWaiting())
  );
});

// Activación: toma el control inmediato de todas las pestañas abiertas
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(
        claves.filter((c) => c !== CACHE_NAME).map((c) => caches.delete(c))
      ))
      .then(() => self.clients.claim())
  );
});

// Interceptación: siempre pide la versión nueva a la red; si no hay conexión, usa caché
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const respuestaRed = await fetch(e.request, { cache: 'no-store' });
      if (respuestaRed && respuestaRed.ok) {
        cache.put(e.request, respuestaRed.clone());
      }
      return respuestaRed;
    } catch {
      const enCache = await cache.match(e.request, { ignoreSearch: true });
      if (enCache) return enCache;
      if (e.request.mode === 'navigate') return cache.match('revista.html');
      return new Response('', { status: 408, statusText: 'Sin conexión' });
    }
  })());
});