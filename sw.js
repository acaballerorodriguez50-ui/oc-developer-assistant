// Service worker de Raptor Engine v0.3.0.
// Todas las operaciones quedan limitadas al alcance de ESTA instalación.
// No consulta ni elimina cachés pertenecientes a otras aplicaciones del mismo origen.
// Incrementa rN cuando cambie cualquier recurso de F: un mismo nombre de caché nunca debe identificar contenidos distintos.
const VER='0.3.0',PFX='oc-dev-',C=PFX+VER+'-r57',OLD=['oc-v1','oc-v2'];
const S=new URL(self.registration.scope),F=['./','index.html','manifest.json','app.js','db.js','vcs.js','zip.js','selftest.js','analyzer.js','patch.js','learning.js','learning-ui.js','security.js','raptor-mark.svg','raptor.css','icon-192.png','icon-512.png'];
const inScope=u=>u.origin===S.origin&&u.pathname.startsWith(S.pathname);
const ours=async n=>{const ks=await(await caches.open(n)).keys();return ks.length>0&&ks.every(r=>inScope(new URL(r.url)))};
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const existed=await caches.has(C);
 try{const c=await caches.open(C);await c.addAll(F.map(p=>new Request(new URL(p,S),{cache:'reload'})))}
 catch(x){if(!existed)await caches.delete(C);throw x}
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==C&&(k.startsWith(PFX)||OLD.includes(k))&&await ours(k))await caches.delete(k);
 await clients.claim()
})()));
self.addEventListener('message',e=>{const d=e.data||{},port=e.ports&&e.ports[0];
 if(d.type==='SKIP_WAITING')self.skipWaiting();
 else if(d.type==='INFO'&&port)port.postMessage({ver:VER,cache:C,files:F});
 else if(d.type==='CHECK_CACHE'&&port)e.waitUntil((async()=>{
  const result={type:'CACHE_CHECK_RESULT',ver:VER,cache:C,total:F.length,found:0,missing:[],unreadable:[],entries:[]};
  try{
   const c=await caches.open(C);
   for(const path of F){
    try{
     const response=await c.match(new Request(new URL(path,S)));
     if(!response){result.missing.push(path);continue}
     const bytes=await response.clone().arrayBuffer();
     if(!response.ok)result.unreadable.push(path+' (HTTP '+response.status+')');
     else{result.found++;result.entries.push({path,bytes:bytes.byteLength})}
    }catch(error){result.unreadable.push(path+' ('+(error&&error.message||'error de lectura')+')')}
   }
  }catch(error){result.unreadable.push('No se pudo abrir la caché: '+(error&&error.message||'error'))}
  port.postMessage(result)
 })())
});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||!inScope(u))return;
 e.respondWith((async()=>{
  const c=await caches.open(C),h=await c.match(r);
  if(h)return h;
  try{return await fetch(r)}
  catch{return r.mode==='navigate'?(await c.match(new URL('index.html',S)))||Response.error():Response.error()}
 })())
});
