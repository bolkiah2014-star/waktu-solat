/* Naikkan nombor versi setiap kali fail aplikasi dikemas kini. */
const V = 'waktu-solat-v3';
const FAIL = ['./', 'index.html', 'style.css', 'app.js', 'q-data.js', 'quran.js', 'alat.js', 'kandungan.js', 'ibadah.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'figtree.woff2', 'reemkufi.woff2', 'amiri.woff2', 'amiriquran.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FAIL.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('waktu-solat-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
/* Fail aplikasi sahaja. Data waktu solat disimpan oleh app.js. */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => w.length ? w[0].focus() : self.clients.openWindow('./')));
});
