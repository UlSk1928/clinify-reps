// Always tries the newest version first. The saved copy is only for when there is no signal.
var NAME = 'clinify-reps-2', FILES = ['./', 'style.css?v=2', 'app.js?v=2', 'icon.png', 'icon-red.png', 'manifest.json'];
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(NAME).then(function (c) { return c.addAll(FILES); }));
});
self.addEventListener('activate', function (e) { 
  e.waitUntil(caches.keys().then(function (all) {
    return Promise.all(all.filter(function (n) { return n !== NAME; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
 });
self.addEventListener('fetch', function (e) {
  var page = e.request.mode === 'navigate';
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  var key = page ? './' : e.request;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) { var copy = r.clone(); e.waitUntil(caches.open(NAME).then(function (c) { return c.put(key, copy); })); }
    return r;
  }).catch(function () { return caches.match(key); }));
});
