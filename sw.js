const CACHE='tf-v90-core-1',TILES='tf-v90-viewed-tiles-1';
const CORE=['./','index.html','core/app.js','core/state.js','core/loader.js','trips/seed.js','styles/bookshelf.css','reader/index.html','reader/kyushu.html','styles/reader.css','styles/reader-generic.css','core/reader.js','core/reader-bootstrap.js','core/kyushu-reader.js','core/kyushu-sync.js','trips/kyushu.js','manifest.webmanifest','assets/icon.svg'].map(x=>new URL(x,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('tf-v90-core-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;const u=new URL(e.request.url);
 if(u.hostname==='tile.openstreetmap.org'){e.respondWith(caches.open(TILES).then(async c=>{const hit=await c.match(e.request);if(hit)return hit;try{const r=await fetch(e.request);if(r.ok||r.type==='opaque'){try{await c.put(e.request,r.clone());const keys=await c.keys();await Promise.all(keys.slice(0,Math.max(0,keys.length-200)).map(k=>c.delete(k)))}catch{}}return r}catch{return new Response('',{status:504})}}));return}
 if(u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(e.request);if(r.ok){try{await c.put(e.request,r.clone())}catch{}}return r}catch{let r=await c.match(e.request,{ignoreSearch:true});return r||new Response('此資源尚未離線保存，請連網再試。',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}})}})());
});
