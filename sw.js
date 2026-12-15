/* Service worker of the shelf. Version + precache list are injected by tools/finalize.mjs.
   IMPORTANT: the shelf may live at the site root, next to /neon/ and other albums.
   The worker therefore answers ONLY for its own precached files and never touches any other URL. */
const VERSION = '5e0a492170';
const CACHE = 'shelf-' + VERSION;
const FILES = ["./","albums.json","apple-touch-icon.png","assets/caveat-cyrillic-400-normal-9cDH9rLW.woff2","assets/caveat-cyrillic-700-normal-BIyejhEL.woff2","assets/caveat-latin-400-normal-D6LQsQ_v.woff2","assets/caveat-latin-700-normal-D8_1Nw6V.woff2","assets/cormorant-garamond-cyrillic-500-italic-DVnfXoMy.woff2","assets/cormorant-garamond-cyrillic-600-normal-C2atO-64.woff2","assets/cormorant-garamond-latin-500-italic-Y14P-dkT.woff2","assets/cormorant-garamond-latin-600-normal-Co1r35X9.woff2","assets/index-DdXBODWt.js","assets/manrope-cyrillic-500-normal-C_KgmX_m.woff2","assets/manrope-cyrillic-700-normal-xxA9VfpE.woff2","assets/manrope-latin-500-normal-oWi-1Cqs.woff2","assets/manrope-latin-700-normal-Dm28137k.woff2","assets/style-DOOPjzgH.css","covers/neon-360.webp","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","index.html","manifest.webmanifest"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new URL(f, self.registration.scope).href))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('shelf-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const scope = new URL(self.registration.scope);
  const rel = url.pathname.slice(scope.pathname.length);
  const isShell = url.pathname === scope.pathname || FILES.includes(rel === '' ? './' : rel);
  if (!isShell) return; // /neon/, other albums, anything else: untouched
  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      const hit = await c.match(req, { ignoreSearch: true });
      const net = fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => undefined);
      return hit ?? (await net) ?? Response.error();
    })
  );
});
