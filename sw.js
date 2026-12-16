// Service Worker for Компендиум
// Стратегия: cache-first с фоновым обновлением.
// Пока есть кеш — страница открывается мгновенно и работает офлайн;
// свежая версия с хостинга скачивается в фоне и ляжет в кеш для следующего запуска.
const CACHE_NAME = 'compendium-v12';
const CDN_CACHE = 'compendium-cdn-v12';

self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      // каждое имя отдельно: один битый путь не уронит всю установку
      return Promise.all(['./', './index.html'].map(function(u) {
        return cache.add(u).catch(function() {});
      }));
    }).then(function() {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.map(function(key) {
        if (key !== CACHE_NAME && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE && key !== CDN_CACHE) return caches.delete(key);
      }));
    }).then(function() {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function(e) {
    var __U = new URL(e.request.url);
    if (/cdn\.jsdelivr\.net|huggingface\.co|cdnjs\.cloudflare\.com/.test(__U.hostname)) {
      e.respondWith(
        caches.open(CDN_CACHE).then(function(c) {
          return c.match(e.request).then(function(hit) {
            var net = fetch(e.request).then(function(r) {
              if (r && r.ok) { var cl = r.clone(); c.put(e.request, cl); }
              return r;
            }).catch(function() { return hit || Response.error(); });
            return hit || net;
          });
        })
      );
      return;
    }
  if (e.request.method !== 'GET') return;
  // обрабатываем только запросы со своего origin
  if (new URL(e.request.url).origin !== self.location.origin) return;

  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function(cached) {
      var refresh = fetch(e.request).then(function(response) {
        if (response && response.status === 200 && response.type === 'basic') {
          var clone = response.clone();
          caches.open(CACHE_NAME).then(function(cache) {
            cache.put(e.request, clone);
          });
        }
        return response;
      }).catch(function() {
        // сеть недоступна — отдаём кеш, а если и его нет, честную ошибку
        return cached || Response.error();
      });
      // кеш отдаём сразу, обновление идёт в фоне
      return cached || refresh;
    })
  );
});
