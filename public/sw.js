// Shows a friendly page when there is no internet. Everything else always comes fresh from the site.
const C = 'offline-1';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['/offline', '/icon-192.png'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('/offline'))); else if (new URL(e.request.url).pathname === '/icon-192.png') e.respondWith(fetch(e.request).catch(() => caches.match('/icon-192.png'))); });
