// Cache version — bump this whenever the app shell changes so the
// activate handler drops every older cache.
var CACHE_NAME = 'sketch3d-v37';

var URLS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './android-bridge.js',
  './refimg.js',
  './layers-plus.js',
  './theme-white.js',
  './vendor/three.min.js'
];

// Documents and scripts are fetched network-first so a redeploy reaches
// people who already have the app cached; everything else (fonts, icons,
// the Three.js bundle) is immutable in practice and stays cache-first.
// Both strategies fall back to the cache, so the app still runs offline.
function isAppCode(url) {
  return url.origin === self.location.origin &&
         (/\.(?:html|js)$/i.test(url.pathname) || url.pathname.endsWith('/'));
}

self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(URLS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(names) {
      return Promise.all(
        names.filter(function(n) { return n !== CACHE_NAME; })
             .map(function(n) { return caches.delete(n); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET') return;

  var url;
  try { url = new URL(e.request.url); } catch (err) { return; }

  if (isAppCode(url)) {
    // Network first: take the fresh copy when we can reach the server,
    // and refresh the cache with it; fall back to the cache when offline.
    e.respondWith(
      fetch(e.request).then(function(resp) {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          var clone = resp.clone();
          caches.open(CACHE_NAME).then(function(cache) {
            cache.put(e.request, clone);
          });
        }
        return resp;
      }).catch(function() {
        return caches.match(e.request).then(function(cached) {
          return cached || caches.match('./index.html');
        });
      })
    );
    return;
  }

  // Cache first for static assets.
  e.respondWith(
    caches.match(e.request).then(function(cached) {
      return cached || fetch(e.request).then(function(resp) {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          var clone = resp.clone();
          caches.open(CACHE_NAME).then(function(cache) {
            cache.put(e.request, clone);
          });
        }
        return resp;
      });
    })
  );
});
