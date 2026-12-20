// Lets the app open without a connection, to study and to practise alone. It
// asks the network first, so a new version shows up straight away, and uses
// the copy it kept when that fails or takes too long.

const APP = 'kim-hoot-v1';
const PATIENCE_MS = 3000;
const SHELL = [
  './', 'css/style.css', 'manifest.webmanifest',
  'js/app.js', 'js/game.js', 'js/net.js', 'js/mqtt.js', 'js/mosaic.js', 'js/guards.js', 'js/faces.js', 'js/pictures.js', 'js/sound.js', 'js/i18n.js',
  'data/questions.js', 'data/questions.de.js', 'data/study.js', 'data/study.de.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable.png', 'icons/apple-touch-icon.png',
];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(APP)
    .then(c => c.addAll(SHELL.map(url => new Request(url, { cache: 'no-cache' }))))
    .then(() => self.skipWaiting()));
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
  if (FONT_HOSTS.includes(url.host)) e.respondWith(keptFirst(request));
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
