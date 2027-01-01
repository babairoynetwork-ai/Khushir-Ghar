const CACHE_NAME = 'khushir-ghar-pwa-v9';
const APP_SHELL = [
  './',
  './index.html',
  './video-maker.html',
  './srt.html',
  './script-writer.html',
  './image-generator.html',
  './prompt-ghor.html',
  './prompts.json',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (req.url.includes('generativelanguage.googleapis.com')) return;
  if (req.url.includes('api.github.com') || req.url.includes('raw.githubusercontent.com')) return;

  // Network-first for HTML/navigation so updates load immediately
  if (req.mode === 'navigate' || req.url.endsWith('.html') || req.url.endsWith('/')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req))
  );
});
