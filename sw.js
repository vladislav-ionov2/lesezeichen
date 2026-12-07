/* Dogear · sw.js — offline use on your own site (GitHub Pages).
   The app's files are kept in the browser on the first visit, so the app opens and books (already stored in
   IndexedDB) can be read without internet. Dictionaries, fonts and the EPUB library are kept the first time
   they are used. Inside Claude service workers are not available and this file is not used.
   VERSION must match the ?v= number in index.html and the modules: a new number replaces the old copies. */
const VERSION = '28';
const CACHE = 'dogear-' + VERSION;
const MODULES = ['achievements', 'addbook', 'ai', 'app', 'backup', 'cards', 'dict', 'fonts', 'goals', 'gotopage', 'hardcore', 'library', 'main', 'parallel', 'peek', 'quiet', 'quotes', 'readcredit', 'reader', 'safety', 'speech', 'stats', 'store', 'strings', 'twobooks', 'ui', 'util'];
const SHELL = ['./', 'index.html', `style.css?v=${VERSION}`, 'manifest.webmanifest', 'icons/icon.svg', 'icons/favicon-32.png', 'icons/icon-192.png', 'icons/apple-touch-icon.png',
  ...MODULES.map(m => `js/${m}.js?v=${VERSION}`)];
/* other sites whose files may be kept: fonts and the JSZip library (checked by its integrity hash on use) */
const KEEP_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dogear-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  if (!same && !KEEP_HOSTS.includes(url.hostname)) return;       // AI, translation and your own sources: always live
  /* the page itself: fresh when online, the kept copy when offline */
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put('index.html', c)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  /* everything else: the kept copy, or fetch once and keep it */
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok && (r.type === 'basic' || r.type === 'cors')) { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)); }
    return r;
  })));
});
