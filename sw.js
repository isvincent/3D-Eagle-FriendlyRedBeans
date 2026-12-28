// 離線快取。更新網站後，請把 VERSION 加一。
const VERSION = 'erb-v1';
const CORE = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/main.js', 'js/content.js', 'js/ui.js', 'js/audio.js', 'js/narrator.js', 'js/physics.js', 'js/map.js',
  'js/world/kit.js', 'js/world/env.js', 'js/world/models.js', 'js/world/stations.js',
  'vendor/three/three.module.min.js', 'vendor/three/addons/controls/OrbitControls.js', 'vendor/three/addons/utils/BufferGeometryUtils.js',
  'vendor/gsap/gsap.min.js', 'vendor/tone/Tone.js', 'vendor/rapier/rapier.es.js', 'vendor/maplibre/maplibre-gl.js', 'vendor/maplibre/maplibre-gl.css',
  'vendor/fonts/goround.css', 'vendor/fonts/goround-0.woff2', 'vendor/fonts/goround-1.woff2', 'vendor/fonts/goround-2.woff2', 'vendor/fonts/goround-3.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('erb-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // 地圖圖磚直接走網路
  const save = r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(VERSION).then(k => k.put(e.request, c))); } return r; };
  const fixed = /\/(vendor|icons)\//.test(u.pathname);
  e.respondWith(fixed
    ? caches.match(e.request).then(h => h || fetch(e.request).then(save)) // 函式庫：快取優先
    : fetch(e.request).then(save).catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())))); // 頁面與程式：網路優先
});
