// Lets the app open without a connection, to study and to practise alone. It
// asks the network first, so a new version shows up straight away, and uses
// the copy it kept when that fails or takes too long.

const APP = 'kim-hoot-v1';
const PATIENCE_MS = 3000;
const SHELL = [
  './', 'css/style.css', 'manifest.webmanifest',
  'js/app.js', 'js/game.js', 'js/net.js', 'js/mqtt.js', 'js/mosaic.js', 'js/guards.js', 'js/faces.js', 'js/pictures.js', 'js/sound.js', 'js/i18n.js',
  'data/questions.js', 'data/more.js', 'data/questions.de.js', 'data/study.js', 'data/study.de.js', 'data/photos.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable.png', 'icons/apple-touch-icon.png',
];
// Nice to have: the app still installs if one of these fails
const PHOTOS = [
  'photos/schoolway.webp', 'photos/classroom.webp', 'photos/lesson.webp', 'photos/mural.webp', 'photos/stage.webp',
  'photos/chillies.webp', 'photos/harvest.webp', 'photos/garden.webp', 'photos/village.webp', 'photos/flats.webp',
  'photos/grandfather.webp', 'photos/shop.webp', 'photos/bike.webp', 'photos/phone.webp',
  'photos/arch.webp', 'photos/border.webp', 'photos/car.webp', 'photos/chosin.webp', 'photos/dogs.webp', 'photos/hotel.webp', 'photos/kimchi.webp',
  'photos/massgames.webp', 'photos/metro.webp', 'photos/mig.webp', 'photos/monument.webp', 'photos/night.webp', 'photos/noodles.webp', 'photos/paektu.webp', 'photos/palace.webp', 'photos/pole.webp', 'photos/pueblo.webp', 'photos/reckless.webp',
  'photos/ski.webp', 'photos/ssirum.webp', 'photos/stadium.webp', 'photos/statues.webp', 'photos/tank.webp', 'photos/tower.webp'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(APP)
    .then(c => c.addAll(SHELL.map(url => new Request(url, { cache: 'no-cache' }))))
    .then(() => self.skipWaiting()));
  e.waitUntil(caches.open(APP).then(c => Promise.allSettled(PHOTOS.map(url => c.match(url).then(kept => kept || c.add(url))))));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(names => Promise.all(names.filter(n => n.startsWith('kim-hoot-') && n !== APP).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (FONT_HOSTS.includes(url.host) || url.pathname.endsWith('.webp')) e.respondWith(keptFirst(request));
  else if (url.origin === self.location.origin) e.respondWith(networkFirst(e));
});

async function keptFirst(request) {
  const app = await caches.open(APP);
  const kept = await app.match(request);
  if (kept) return kept;
  const res = await fetch(request);
  if (res.ok) app.put(request, res.clone()).catch(() => {});
  return res;
}

async function networkFirst(e) {
  const { request } = e;
  const app = await caches.open(APP);
  const name = request.mode === 'navigate' ? new URL('./', self.registration.scope).href : request;

  const fresh = fetch(request, { cache: 'no-cache' }).then(async res => {
    if (res.ok) await app.put(name, res.clone()).catch(() => {});
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));

  const kept = await app.match(name);
  if (!kept) return fresh;
  const tooLong = new Promise(resolve => setTimeout(resolve, PATIENCE_MS, kept));
  return Promise.race([fresh.catch(() => kept), tooLong]);
}
