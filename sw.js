const CACHE = 'padel-contador-v1';
const FILES = [
  './',
  'manifest.webmanifest',
  'fonts/saira-condensed-latin-500.woff2',
  'fonts/saira-condensed-latin-600.woff2',
  'fonts/saira-condensed-latin-800.woff2',
  'fonts/saira-condensed-latin-ext-500.woff2',
  'fonts/saira-condensed-latin-ext-600.woff2',
  'fonts/saira-condensed-latin-ext-800.woff2',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
];
const HOME = new URL('./', self.location).href;
const KNOWN = new Set(FILES.map(f => new URL(f, self.location).href));

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('padel-contador-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  let key = u.origin + u.pathname;
  if (key === HOME + 'index.html') key = HOME;
  if (!KNOWN.has(key)) return;

  const update = fetch(key, { cache: 'no-cache' }).then(async res => {
    if (res.ok && !res.redirected) await (await caches.open(CACHE)).put(key, res.clone());
    return res;
  });
  e.waitUntil(update.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || update));
});
