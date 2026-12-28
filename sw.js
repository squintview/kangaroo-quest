// Service worker: stores every app file on the iPad so it runs with no internet.
// When you change any file, bump the version here AND in js/version.js (tests check they match).
const VERSION = '1.0.0';
const CACHE = `kangaroo-quest-${VERSION}`;
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './js/main.js',
  './js/version.js',
  './js/core/rng.js',
  './js/core/sound.js',
  './js/core/speech.js',
  './js/core/util.js',
  './js/content/index.js',
  './js/content/registry.js',
  './js/content/svg.js',
  './js/content/topics.js',
  './js/content/templates/arithmetic.js',
  './js/content/templates/counting.js',
  './js/content/templates/logic.js',
  './js/content/templates/measure.js',
  './js/content/templates/numbers.js',
  './js/content/templates/patterns.js',
  './js/content/templates/puzzles.js',
  './js/content/templates/shapes.js',
  './js/content/templates/spatial.js',
  './js/content/templates/stories.js',
  './js/engine/progress.js',
  './js/engine/select.js',
  './js/engine/session.js',
  './js/engine/storage.js',
  './js/ui/parent.js',
  './js/ui/question.js',
  './js/ui/screens.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('kangaroo-quest-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Cache first (fast and offline). Page loads fall back to the cached index.html.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
    }),
  );
});
