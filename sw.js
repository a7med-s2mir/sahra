const CACHE='sahra-v6';
const FILES=['./','./index.html','./app.js','./data-q1.js','./data-q2.js','./data-q3.js','./audio-manifest.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-180.png','./fonts/cairo-ar.woff2','./fonts/cairo-latin.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return res;}).catch(()=>caches.match('./index.html'))));});
