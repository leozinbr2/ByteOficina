const CACHE_NAME = 'byteoficina-v3.0.0';
const APP_FILES = ['./', './index.html', './styles.css', './app.js', './vendor/jszip.min.js', './vendor/three.module.js', './3d-viewer.js', './manifest.webmanifest', './icon-1024.png'];
const UPDATE_DB = 'byteoficina-update-store';

function readUpdatedAsset(name) {
  return new Promise(resolve => {
    const request = indexedDB.open(UPDATE_DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('assets');
    request.onsuccess = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('assets')) { db.close(); resolve(null); return; }
      const tx = db.transaction('assets', 'readonly');
      const get = tx.objectStore('assets').get(name);
      get.onsuccess = () => { const value = get.result || null; db.close(); resolve(value); };
      get.onerror = () => { db.close(); resolve(null); };
    };
    request.onerror = () => resolve(null);
  });
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_FILES);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('byteoficina-') && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname.split('/').pop();
  const assetKey = url.pathname.endsWith('/vendor/three.module.js') ? 'vendor/three.module.js' : path;
  const updatable = ['app.js', 'styles.css', 'index.html', 'manifest.webmanifest', '3d-viewer.js', 'three.module.js'];
  event.respondWith((async () => {
    if (updatable.includes(path)) {
      const updated = await readUpdatedAsset(assetKey);
      if (updated) return new Response(updated, { headers: { 'Content-Type': updated.type || 'application/octet-stream', 'Cache-Control': 'no-store' } });
    }
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response && response.ok) await cache.put(request, response.clone());
      return response;
    } catch (error) {
      if (request.mode === 'navigate') {
        const fallback = await cache.match('./index.html');
        if (fallback) return fallback;
      }
      return new Response('Conteúdo indisponível offline.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});
