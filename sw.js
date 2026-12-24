// The page loads from the network first and falls back to the last good copy.
// Everything a person needs in a hard moment works offline.
const V='642fee6a78',SHELL='outplay-app-'+V,MEDIA='outplay-media-1';
const core=['./','bundle.js?v='+V,'bundle.css?v='+V,'storage.js?v='+V,'experiment-worker.js','manifest.webmanifest','icon.svg','media/archivo.woff2','outplay-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(core.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^outplay-/.test(n)&&n!==SHELL&&n!==MEDIA).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range')||/\.(mp4|zip|txt)$/.test(u.pathname))return;
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{if(x.ok&&!x.redirected){const c=x.clone();e.waitUntil(caches.open(SHELL).then(k=>k.put('./',c)))}return x}).catch(async()=>await caches.match('./')||Response.error()));return}
 if(u.search==='?v='+V){e.respondWith(caches.match(r).then(x=>x||fetch(r)));return}
 if(/\/(media|art|vendor)\//.test(u.pathname)){e.respondWith(caches.open(MEDIA).then(async c=>{const hit=await c.match(r),net=fetch(r).then(x=>{if(x.status===200)void c.put(r,x.clone());return x});if(hit){net.catch(()=>{});return hit}return net}));return}
 if(core.includes(u.pathname.split('/').pop()))e.respondWith(fetch(r).catch(async()=>await caches.match(r)||Response.error()));
});
