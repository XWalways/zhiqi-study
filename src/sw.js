const CACHE_NAME = 'zhiqi-study-v17';

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll([
      './',
      './index.html',
      './assets/styles.css?v=site-25',
      './assets/app.js?v=site-19',
      './assets/quiz.js?v=site-25',
      './assets/fonts/classics-fallback.woff2',
      './manifest.webmanifest',
    ]).catch(() => {}))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data?.type !== 'cache-first-chapter' || !event.source?.url) return;
  const scope = self.registration.scope;
  const urls = [event.source.url, ...(Array.isArray(event.data.assets) ? event.data.assets : [])]
    .filter(url => typeof url === 'string' && url.startsWith(scope))
    .map(url => url.split('#')[0]);
  event.waitUntil(caches.open(CACHE_NAME).then(cache =>
    Promise.allSettled([...new Set(urls)].map(url => cache.add(url)))
  ));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML pages (fresh updates when online, offline fallback when disconnected);
  // Stale-while-revalidate for CSS/JS/JSON assets.
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    event.respondWith(
      fetch(req).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
        }
        return res;
      }).catch(() => caches.match(req).then(cached => cached || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => {
      const network = fetch(req).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
