const CACHE_NAME = 'dylan-diemdanh-pwa-v3.0';

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/base.v3.min.css',
  './css/csm-theme.v3.min.css',
  './js/01-app-core.v3.min.js',
  './js/02-csm-fx.v3.min.js',
  './js/03-v3-pro.v3.min.js',
  './assets/icon-64.png',
  './assets/icon-180.png',
  './assets/hero-banner.webp',
  './assets/pieta-art.jpg',
  './assets/wing-dd01.webp',
  './assets/wing-dd02.webp',
  './assets/wing-dd03.webp',
  './assets/wing-dd04.webp',
  './assets/wing-dd05.webp',
  './assets/wing-dd06.webp',
  './assets/wing-dd07.webp',
  './assets/wing-dd08.webp',
  './assets/wing-dd09.webp',
  './assets/wing-dd10.webp',
  './assets/wing-dd11.webp',
  './assets/wing-dd12.webp',
  './assets/wing-dd13.webp',
  './assets/wing-dd14.webp',
  './assets/wing-dd15.webp',
  './assets/wing-dd16.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(PRECACHE_URLS.map((u) => cache.add(u).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('dylan-diemdanh-pwa-') && k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req || req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return;
  if (req.headers.has('range') || /\.(mp4|webm|ogg)$/i.test(url.pathname)) return;

  const isHtmlNav = req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/');
  if (isHtmlNav) {
    event.respondWith(
      fetch(req)
        .then((resp) => {
          if (resp && resp.ok && resp.type === 'basic') {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy)).catch(() => {});
          }
          return resp;
        })
        .catch(() => caches.match(req).then((m) => m || caches.match('./index.html')))
    );
    return;
  }

  if (
    url.pathname.includes('/assets/') ||
    url.pathname.includes('/css/') ||
    url.pathname.includes('/js/') ||
    url.pathname.endsWith('/manifest.webmanifest')
  ) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(req).then((cached) => {
          const net = fetch(req).then((resp) => {
            if (resp && resp.ok && resp.type === 'basic') {
              cache.put(req, resp.clone()).catch(() => {});
            }
            return resp;
          }).catch(() => cached);
          return cached || net;
        })
      )
    );
  }
});
