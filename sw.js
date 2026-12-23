// Tower Island service worker: works offline after the first visit
const A='ti-assets';const V='ti-v180';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(['/','/index.html','/manifest.webmanifest','/icon-192.png','/icon-512.png'])))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==A).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/.netlify/')||u.pathname.startsWith('/api/'))return;
  if(u.pathname.startsWith('/a/')){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(!res.ok)return res;const c=res.clone();caches.open(A).then(x=>x.put(e.request,c));return res})));return}
  e.respondWith(fetch(e.request).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(e.request,c));return res}).catch(()=>caches.match(e.request).then(r=>r||caches.match('/index.html'))))});
