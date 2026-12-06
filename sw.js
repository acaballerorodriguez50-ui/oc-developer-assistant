// Service worker de O&C Developer Assistant.
// - Solo consulta y escribe en SU caché (oc-dev-<versión>); nunca usa caches.match global (que miraría cachés de otras apps del mismo dominio).
// - Solo borra cachés antiguas si TODO su contenido pertenece a este alcance (scope); las de otras apps se respetan.
// - Cambiar VER en cada versión: es lo que renueva la caché.
const VER='0.2.1',PFX='oc-dev-',C=PFX+VER,OLD=['oc-v1','oc-v2'];
const F=['./','index.html','manifest.json','app.js','db.js','vcs.js','zip.js','selftest.js','icon-192.png','icon-512.png'];
const ours=async n=>{const ks=await (await caches.open(n)).keys();return ks.every(r=>r.url.startsWith(self.registration.scope))};
self.addEventListener('install',e=>e.waitUntil((async()=>{try{const c=await caches.open(C);await c.addAll(F.map(u=>new Request(u,{cache:'reload'})))}
 catch(x){await caches.delete(C);throw x}})())); // si falla, no deja una caché a medias y la versión anterior sigue activa
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C&&(k.startsWith(PFX)||OLD.includes(k))&&await ours(k))await caches.delete(k);await clients.claim()})()));
self.addEventListener('message',e=>{const d=e.data||{};if(d.type==='SKIP_WAITING')self.skipWaiting();
 else if(d.type==='INFO'&&e.ports&&e.ports[0])e.ports[0].postMessage({ver:VER,cache:C,files:F})});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(C),h=await c.match(r,{ignoreSearch:true});if(h)return h;
  try{return await fetch(r)}catch{return r.mode==='navigate'?(await c.match('index.html'))||Response.error():Response.error()}})())});
