// Network first, so updates always arrive as a matching set. Falls back to the saved copy when offline or slow.
const CACHE = 'origin-life';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css', 'fonts/gabarito.woff2', 'fonts/bangers.woff2',
  'js/engine.js', 'js/systems.js', 'js/careers.js', 'js/powers.js', 'js/time.js', 'js/villain.js', 'js/depth.js', 'js/sport.js', 'js/cues.js', 'js/store.js', 'js/sound.js', 'js/art.js', 'js/games.js', 'js/cutscenes.js', 'js/ui.js', 'data/world.js', 'data/work.js', 'data/lifestyle.js', 'data/careers.js', 'data/powers.js', 'data/villain.js', 'data/sports.js', 'data/depth.js', 'data/lines.js', 'data/scenes.js',
  'data/events/baby.js', 'data/events/childhood.js', 'data/events/teen.js',
  'data/events/adult.js', 'data/events/family.js', 'data/events/senior.js',
  'data/events/school.js', 'data/events/work.js', 'data/events/living.js', 'data/events/prison.js', 'data/events/pools.js', 'data/events/careers.js', 'data/events/powers.js', 'data/events/paths.js', 'data/events/echoes.js', 'data/events/dark.js',
  'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(e.request, { signal: AbortSignal.timeout(4000) });
      if (fresh.ok) await cache.put(e.request, fresh.clone());
      return fresh;
    } catch (err) {
      const saved = await cache.match(e.request, { ignoreSearch: true });
      if (saved) return saved;
      throw err;
    }
  })());
});
