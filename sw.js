/* AppInc Abarrotes — service worker mínimo.
   Existe por una sola razón: sin él, Chrome nunca considera la página
   "instalable" y siempre la abre como pestaña normal, con barra de
   direcciones, aunque el manifest y los íconos estén perfectos.
   Con él, "Instalar aplicación" / "Agregar a pantalla de inicio" abre la
   app en su propia ventana, sin barra de direcciones, como cualquier app.

   Solo funciona si el archivo se sirve por http:// o https://
   (incluye localhost). Abierto con doble clic (file://) esto no carga,
   y la app sigue funcionando igual, solo que como pestaña de navegador.

   Sube el número de VERSION cada vez que cambies index.html para que
   los equipos ya instalados descarguen la versión nueva. */
const VERSION = 'appinc-v2';

self.addEventListener('install', evento => {
  evento.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.add(new Request('./index.html', { cache: 'reload' })).catch(() => null);
    self.skipWaiting();
  })());
});

self.addEventListener('activate', evento => {
  evento.waitUntil((async () => {
    const llaves = await caches.keys();
    await Promise.all(llaves.filter(k => k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', evento => {
  const req = evento.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  evento.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const guardado = await cache.match(req.mode === 'navigate' ? './index.html' : req);
    const red = fetch(req).then(resp => {
      if (resp && resp.status === 200) cache.put(req.mode === 'navigate' ? './index.html' : req, resp.clone());
      return resp;
    }).catch(() => null);
    return guardado || (await red) || Response.error();
  })());
});
