import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const swSource = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
const appSource = await readFile(new URL('../app.js', import.meta.url), 'utf8');
const learningSource = await readFile(new URL('../learning-ui.js', import.meta.url), 'utf8');

function harness({scope='https://raptor.test/app/',existing={},failPath=null}={}) {
  const store=new Map();
  for(const [name,urls] of Object.entries(existing)) {
    store.set(name,new Map(urls.map(url=>[url,new Response('previous')])));
  }
  const listeners=new Map();
  let claimed=false,skipped=false;
  const caches={
    async has(name){return store.has(name)},
    async open(name){
      if(!store.has(name))store.set(name,new Map());
      const entries=store.get(name);
      return {
        async addAll(requests){
          for(const request of requests){
            const url=new URL(request.url);
            if(url.pathname===failPath)throw new Error('simulated cache installation failure');
            entries.set(request.url,new Response('cached'));
          }
        },
        async keys(){return [...entries.keys()].map(url=>new Request(url))},
        async match(request){return entries.get(typeof request==='string'?request:request.url)||null}
      };
    },
    async delete(name){return store.delete(name)},
    async keys(){return [...store.keys()]}
  };
  const self={
    registration:{scope},
    addEventListener(name,handler){listeners.set(name,handler)},
    skipWaiting(){skipped=true;return Promise.resolve()}
  };
  const clients={claim(){claimed=true;return Promise.resolve()}};
  runInNewContext(swSource,{self,caches,clients,Request,Response,URL,fetch:async()=>new Response('network')});
  return {listeners,store,get claimed(){return claimed},get skipped(){return skipped}};
}

async function dispatch(h,name,event={}) {
  const handler=h.listeners.get(name);
  assert.equal(typeof handler,'function',`missing ${name} handler`);
  let pending;
  handler({...event,waitUntil(promise){pending=Promise.resolve(promise)}});
  if(pending)await pending;
}

test('una instalación fallida elimina una caché nueva incompleta',async()=>{
  const h=harness({failPath:'/app/manifest.json'});
  await assert.rejects(dispatch(h,'install'),/simulated cache installation failure/);
  assert.equal(h.store.has('oc-dev-0.3.0-r50'),false);
});

test('una instalación fallida no elimina una caché que ya existía',async()=>{
  const name='oc-dev-0.3.0-r50';
  const previous='https://raptor.test/app/previous-index.html';
  const h=harness({existing:{[name]:[previous]},failPath:'/app/manifest.json'});
  await assert.rejects(dispatch(h,'install'),/simulated cache installation failure/);
  assert.equal(h.store.has(name),true);
  assert.equal(h.store.get(name).has(previous),true);
});

test('la activación conserva su caché, limpia cachés antiguas propias y respeta otro ámbito',async()=>{
  const current='oc-dev-0.3.0-r50';
  const h=harness({existing:{
    [current]:['https://raptor.test/app/index.html'],
    'oc-dev-0.3.0-r49':['https://raptor.test/app/app.js'],
    'oc-dev-other-app':['https://raptor.test/other/index.html'],
    'unrelated-cache':['https://raptor.test/app/data.json']
  }});
  await dispatch(h,'activate');
  assert.equal(h.store.has(current),true);
  assert.equal(h.store.has('oc-dev-0.3.0-r49'),false);
  assert.equal(h.store.has('oc-dev-other-app'),true);
  assert.equal(h.store.has('unrelated-cache'),true);
  assert.equal(h.claimed,true);
});

test('INFO anuncia r50 y SKIP_WAITING solicita activar la actualización',()=>{
  const h=harness();
  let info;
  h.listeners.get('message')({data:{type:'INFO'},ports:[{postMessage(value){info=value}}]});
  assert.equal(info.cache,'oc-dev-0.3.0-r50');
  assert.equal(info.ver,'0.3.0');
  assert.ok(info.files.includes('index.html'));
  h.listeners.get('message')({data:{type:'SKIP_WAITING'}});
  assert.equal(h.skipped,true);
});

test('controllerchange no recarga automáticamente las pestañas',()=>{
  const start=appSource.indexOf("navigator.serviceWorker.addEventListener('controllerchange'");
  assert.notEqual(start,-1);
  const end=appSource.indexOf('});',start);
  assert.notEqual(end,-1);
  const handler=appSource.slice(start,end+3);
  assert.doesNotMatch(handler,/location\.reload\s*\(/);
  assert.match(handler,/showReloadReady\s*\(/);
});

test('la recarga manual comprueba operaciones activas y borradores',()=>{
  const start=appSource.indexOf('function requestTabReload()');
  assert.notEqual(start,-1);
  const end=appSource.indexOf('\n}',start);
  assert.notEqual(end,-1);
  const fn=appSource.slice(start,end+2);
  assert.match(fn,/busy/);
  assert.match(fn,/learningOperationActive/);
  assert.match(fn,/hasUnsavedDraft/);
  assert.match(fn,/confirm/);
  assert.match(fn,/location\.reload/);
  assert.match(appSource,/button\.disabled&&button\.textContent\.trim\(\)==='Analizando…'/);
});

test('la primera toma de control no se confunde con una actualización',()=>{
  assert.match(appSource,/let hasController=Boolean\(navigator\.serviceWorker\.controller\)/);
  assert.match(appSource,/if\(!hasController\)\{hasController=true;return\}/);
  assert.match(appSource,/reg\.addEventListener\('updatefound',watchInstalling\)/);
  assert.match(appSource,/watchInstalling\(\)/);
});

test('la interfaz no crea recursos de red o imagen dinámicos',()=>{
  const dynamic=/\bfetch\s*\(|new\s+Image\s*\(|createElement\s*\(\s*['"](?:img|link)['"]\s*\)/;
  assert.doesNotMatch(appSource,dynamic);
  assert.doesNotMatch(learningSource,dynamic);
});
