/* Naikkan nombor versi setiap kali fail aplikasi dikemas kini. */
const V = 'waktu-solat-v10';
const FAIL = ['./', 'index.html', 'style.css', 'app.js', 'q-data.js', 'quran.js', 'alat.js', 'kandungan.js', 'harian.js', 'kuiz.js', 'lanjut.js', 'info.js', 'arbain.js', 'awan.js', 'ibadah.js', 'poster.js', 'tetapan.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'figtree.woff2', 'reemkufi.woff2', 'amiri.woff2', 'amiriquran.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FAIL.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('waktu-solat-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
/* Fail aplikasi sahaja. Data waktu solat disimpan oleh app.js. */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  /* tetapan.js: rangkaian dahulu supaya URL baharu terus berkuat kuasa */
  if (e.request.url.includes('/tetapan.js')) { e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const s = r.clone(); caches.open(V).then(c => c.put('tetapan.js', s)); } return r; }).catch(() => caches.match('tetapan.js', { ignoreSearch: true }))); return; }
  e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => w.length ? w[0].focus() : self.clients.openWindow('./')));
});
