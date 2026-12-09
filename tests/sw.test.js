import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import { shouldCheckLegacyCaches, isOwnedLegacyCache } from '../selftest.js';

const swSource = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
const appSource = await readFile(new URL('../app.js', import.meta.url), 'utf8');
const readFileSyncForNavigation = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const learningSource = await readFile(new URL('../learning-ui.js', import.meta.url), 'utf8');
const selftestSource = await readFile(new URL('../selftest.js', import.meta.url), 'utf8');

function harness({scope='https://raptor.test/app/',existing={},failPath=null,source=swSource}={}) {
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
  runInNewContext(source,{self,caches,clients,Request,Response,URL,fetch:async()=>new Response('network')});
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
  assert.equal(h.store.has('oc-dev-0.3.0-r60'),false);
});

test('una instalación fallida no elimina una caché que ya existía',async()=>{
  const name='oc-dev-0.3.0-r60';
  const previous='https://raptor.test/app/previous-index.html';
  const h=harness({existing:{[name]:[previous]},failPath:'/app/manifest.json'});
  await assert.rejects(dispatch(h,'install'),/simulated cache installation failure/);
  assert.equal(h.store.has(name),true);
  assert.equal(h.store.get(name).has(previous),true);
});

test('la activación conserva su caché, limpia cachés antiguas propias y respeta otro ámbito',async()=>{
  const current='oc-dev-0.3.0-r60';
  const h=harness({existing:{
    [current]:['https://raptor.test/app/index.html'],
    'oc-dev-0.3.0-r52':['https://raptor.test/app/selftest.js'],
    'oc-dev-0.3.0-r49':['https://raptor.test/app/app.js'],
    'oc-dev-other-app':['https://raptor.test/other/index.html'],
    'unrelated-cache':['https://raptor.test/app/data.json']
  }});
  await dispatch(h,'activate');
  assert.equal(h.store.has(current),true);
  assert.equal(h.store.has('oc-dev-0.3.0-r52'),false);
  assert.equal(h.store.has('oc-dev-0.3.0-r49'),false);
  assert.equal(h.store.has('oc-dev-other-app'),true);
  assert.equal(h.store.has('unrelated-cache'),true);
  assert.equal(h.claimed,true);
});

test('la activación conserva cachés vacías cuyo propietario no puede demostrarse',async()=>{
  const h=harness({existing:{
    'oc-dev-foreign-empty':[],
    'oc-v1':[],
    'oc-dev-0.3.0-r52':['https://raptor.test/app/selftest.js']
  }});
  await dispatch(h,'activate');
  assert.equal(h.store.has('oc-dev-foreign-empty'),true);
  assert.equal(h.store.has('oc-v1'),true);
  assert.equal(h.store.has('oc-dev-0.3.0-r52'),false);
});

test('INFO anuncia r59, incluye security.js y SKIP_WAITING solicita activar la actualización',()=>{
  const h=harness();
  let info;
  h.listeners.get('message')({data:{type:'INFO'},ports:[{postMessage(value){info=value}}]});
  assert.equal(info.cache,'oc-dev-0.3.0-r60');
  assert.equal(info.ver,'0.3.0');
  assert.ok(info.files.includes('index.html'));
  assert.ok(info.files.includes('selftest.js'));
  assert.ok(info.files.includes('security.js'));
  assert.ok(info.files.includes('welcome.js'));
  assert.ok(info.files.includes('raptor-predator-core.svg'));
  assert.ok(info.files.includes('raptor-maskable.svg'));
  assert.ok(info.files.includes('raptor-predator-core.css'));
  h.listeners.get('message')({data:{type:'SKIP_WAITING'}});
  assert.equal(h.skipped,true);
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


// Estas pruebas ejecutan las funciones y el bloque de registro reales extraídos de app.js.
// Los objetos de navegador son dobles controlados; no sustituyen una prueba en Chrome.
function reloadHarness({busy=false,controls=[],submit=null,buttons=[],confirmResult=false,mutated=false,mutatedDraft=false}={}) {
  const start=appSource.indexOf('function hasUnsavedDraft(){');
  const end=appSource.indexOf('\n\nconst fmt=',start);
  assert.ok(start>=0&&end>start,'no se encontró la lógica real de protección de recarga');
  let logic=appSource.slice(start,end);
  if(mutated)logic=logic.replace('if(busy||learningOperationActive())','if(false)');
  if(mutatedDraft)logic=logic.replace('if(hasUnsavedDraft()&&!confirm(','if(false&&hasUnsavedDraft()&&!confirm(');
  const events={reloads:0,confirms:0,messages:[]};
  const document={
    querySelectorAll(selector){
      if(selector==='input,textarea,select')return controls;
      if(selector==='#learningPanel button')return buttons;
      return [];
    },
    querySelector(selector){
      if(selector==='#learningPanel .learning-form button[type="submit"]')return submit;
      return null;
    }
  };
  const context={
    document,busy,pendingPatch:null,
    confirm(){events.confirms++;return confirmResult},
    location:{reload(){events.reloads++}},
    out(message){events.messages.push(message)}
  };
  runInNewContext(logic+'\nrequestTabReload();',context);
  return events;
}

function registrationHarness({waiting=null,installing=null,controller=true}={}) {
  const swListeners=new Map(),regListeners=new Map();
  const banner={className:'',textContent:'',children:[],replaceChildren(...nodes){
    this.children=nodes;this.textContent=nodes.map(node=>node?.textContent||'').join('');
  }};
  const reg={waiting,installing,addEventListener(name,fn){regListeners.set(name,fn)},update(){return Promise.resolve()}};
  const sw={controller:controller?{}:null,addEventListener(name,fn){swListeners.set(name,fn)},register(){return Promise.resolve(reg)}};
  const reloads={count:0};
  const context={
    navigator:{serviceWorker:sw},
    location:{reload(){reloads.count++}},
    document:{hidden:false,addEventListener(){},createTextNode(text){return{textContent:text}}},
    addEventListener(){},
    D:(tag,cls,text)=>({textContent:text,onclick:null}),
    $:()=>banner,requestTabReload(){},
    V:{log(){}}
  };
  const start=appSource.indexOf("if('serviceWorker'in navigator){");
  const end=appSource.indexOf('\nV.recover()',start);
  assert.ok(start>=0&&end>start,'no se encontró el bloque real de registro del Service Worker');
  runInNewContext(appSource.slice(start,end),context);
  return {
    swListeners,regListeners,reg,banner,reloads,
    ready:()=>new Promise(resolve=>setImmediate(resolve))
  };
}

test('controllerchange ejecuta el flujo real y muestra aviso sin recargar automáticamente',async()=>{
  const h=registrationHarness();
  await h.ready();
  h.swListeners.get('controllerchange')();
  assert.match(h.banner.textContent,/Raptor se ha actualizado/);
  assert.equal(h.reloads.count,0);
});

test('la función real impide recargar mientras hay una operación ocupada',()=>{
  const result=reloadHarness({busy:true});
  assert.equal(result.reloads,0);
  assert.equal(result.confirms,0);
});

test('la función real protege borradores y respeta la decisión de confirmación',()=>{
  const controls=[{type:'text',tagName:'INPUT',value:'editado',defaultValue:'original'}];
  const cancel=reloadHarness({controls,confirmResult:false});
  assert.equal(cancel.confirms,1);
  assert.equal(cancel.reloads,0);
  const accept=reloadHarness({controls,confirmResult:true});
  assert.equal(accept.confirms,1);
  assert.equal(accept.reloads,1);
});

test('la prueba de protección detecta una mutación que elimina la guardia busy',()=>{
  const mutated=reloadHarness({busy:true,mutated:true});
  assert.equal(mutated.reloads,1);
  assert.throws(()=>assert.equal(mutated.reloads,0),assert.AssertionError);
});

test('la prueba de protección detecta una mutación que elimina la confirmación de borradores',()=>{
  const controls=[{type:'text',tagName:'INPUT',value:'editado',defaultValue:'original'}];
  const mutated=reloadHarness({controls,confirmResult:false,mutatedDraft:true});
  assert.equal(mutated.reloads,1);
  assert.throws(()=>assert.equal(mutated.reloads,0),assert.AssertionError);
});

test('si falla una instalación nueva, se conserva el aviso del worker que ya esperaba',async()=>{
  const waiting={postMessage(){}};
  const failed={state:'redundant',addEventListener(name,fn){this.stateHandler=fn}};
  const h=registrationHarness({waiting,installing:failed});
  await h.ready();
  h.regListeners.get('updatefound')();
  assert.match(h.banner.textContent,/Hay una actualización lista/);
  assert.doesNotMatch(h.banner.textContent,/falló al instalarse/);
});

test('un worker que llega a redundant después de installed no muestra un falso fallo',async()=>{
  const worker={state:'installed',addEventListener(name,fn){this.stateHandler=fn}};
  const h=registrationHarness({installing:worker});
  await h.ready();
  assert.match(h.banner.textContent,/Hay una actualización lista/);
  worker.state='redundant';worker.stateHandler();
  assert.match(h.banner.textContent,/Hay una actualización lista/);
  assert.doesNotMatch(h.banner.textContent,/falló al instalarse/);
});

test('el autodiagnóstico aplaza la revisión de cachés mientras hay instalación o actualización pendiente',()=>{
  assert.equal(shouldCheckLegacyCaches({waiting:{}}),false);
  assert.equal(shouldCheckLegacyCaches({installing:{}}),false);
  assert.equal(shouldCheckLegacyCaches({waiting:null,installing:null}),true);
  assert.equal(shouldCheckLegacyCaches(null),true);
});

test('la protección del aprendizaje conserva el contrato con learning-ui.js',()=>{
  assert.ok(learningSource.includes("el('form','learning-form')"));
  assert.ok(learningSource.includes("suggestBtn.textContent='Analizando…'"));
  assert.ok(appSource.includes('#learningPanel .learning-form button[type="submit"]'));
  assert.ok(appSource.includes("button.textContent.trim()==='Analizando…'"));
});


test('el autodiagnóstico explica que la comprobación aplazada debe repetirse manualmente',()=>{
  assert.ok(selftestSource.includes('Hay una instalación o actualización pendiente; esta comprobación no se hizo. Vuelve a ejecutar el autodiagnóstico cuando termine.'));
  assert.ok(!selftestSource.includes('la comprobación de cachés antiguas se repetirá cuando termine'));
});


// Cachés antiguas con distintos contenidos. Ni sw.js ni el autodiagnóstico deben tratar como propia una caché vacía.
const SCOPE='https://raptor.test/app/';
const LEGACY_CASES={
  'oc-dev-0.3.0-r52':['https://raptor.test/app/selftest.js'],
  'oc-dev-empty':[],
  'oc-dev-other-app':['https://raptor.test/other/index.html'],
  'oc-dev-other-origin':['https://elsewhere.test/app/index.html'],
  'oc-dev-mixed':['https://raptor.test/app/a.js','https://raptor.test/other/b.js']
};
const asRequests=urls=>urls.map(url=>new Request(url));

test('autodiagnóstico: una caché vacía no se considera caché propia antigua',()=>{
  assert.equal(isOwnedLegacyCache([],new URL(SCOPE)),false);
});

test('autodiagnóstico: una caché propia no vacía se reconoce',()=>{
  assert.equal(isOwnedLegacyCache(asRequests(LEGACY_CASES['oc-dev-0.3.0-r52']),new URL(SCOPE)),true);
});

test('autodiagnóstico: cachés de otro ámbito, otro origen o mixtas no se consideran propias',()=>{
  const scope=new URL(SCOPE);
  assert.equal(isOwnedLegacyCache(asRequests(LEGACY_CASES['oc-dev-other-app']),scope),false);
  assert.equal(isOwnedLegacyCache(asRequests(LEGACY_CASES['oc-dev-other-origin']),scope),false);
  assert.equal(isOwnedLegacyCache(asRequests(LEGACY_CASES['oc-dev-mixed']),scope),false);
});

test('el autodiagnóstico y el Service Worker clasifican igual cada caché antigua',async()=>{
  const h=harness({scope:SCOPE,existing:LEGACY_CASES});
  await dispatch(h,'activate');
  for(const [name,urls] of Object.entries(LEGACY_CASES)){
    const owned=isOwnedLegacyCache(asRequests(urls),new URL(SCOPE));
    assert.equal(h.store.has(name),!owned,`${name}: el autodiagnóstico dice propia=${owned} pero el SW la ${h.store.has(name)?'conservó':'eliminó'}`);
  }
});

test('selftest.js usa un único criterio de propiedad de cachés antiguas',()=>{
  assert.ok(selftestSource.includes('isOwnedLegacyCache(requests,scope)'));
  assert.equal(selftestSource.split('requests.every(').length-1,1);
});

// Mutaciones: sin la condición length>0 las pruebas anteriores deben fallar.
const helperSource=selftestSource.split('\n').find(l=>l.startsWith('export const isOwnedLegacyCache='));
const buildHelper=src=>runInNewContext('('+src.replace('export const isOwnedLegacyCache=','').replace(/;\s*$/,'')+')',{URL});

test('la prueba del autodiagnóstico detecta una regresión que elimina length>0',()=>{
  assert.ok(helperSource&&helperSource.includes('requests.length>0&&'));
  assert.equal(buildHelper(helperSource)([],new URL(SCOPE)),false);
  const mutated=buildHelper(helperSource.replace('requests.length>0&&',''));
  assert.equal(mutated([],new URL(SCOPE)),true);
  assert.throws(()=>assert.equal(mutated([],new URL(SCOPE)),false),assert.AssertionError);
});

test('la prueba de coherencia detecta una regresión que elimina length>0 en sw.js',async()=>{
  assert.ok(swSource.includes('ks.length>0&&ks.every('));
  const mutatedSw=swSource.replace('ks.length>0&&','');
  assert.notEqual(mutatedSw,swSource);
  const h=harness({scope:SCOPE,existing:{'oc-dev-empty':[]},source:mutatedSw});
  await dispatch(h,'activate');
  assert.equal(h.store.has('oc-dev-empty'),false);
  assert.throws(()=>assert.equal(h.store.has('oc-dev-empty'),true),assert.AssertionError);
});


test('la navegación separa Desarrollo y Control sin mostrar importaciones no implementadas',()=>{
  const htmlSource=readFileSyncForNavigation;
  assert.ok(htmlSource.includes('id="developmentZone"'));
  assert.ok(htmlSource.includes('id="controlZone"'));
  assert.ok(htmlSource.includes('id="navDevelopment"'));
  assert.ok(htmlSource.includes('id="navControl"'));
  assert.ok(htmlSource.includes('Mis proyectos'));
  assert.ok(htmlSource.includes('Crear proyecto'));
  assert.ok(!htmlSource.includes('Importar proyecto'));
  assert.match(appSource,/const setZone=zone=>/);
  assert.match(appSource,/\$\('navDevelopment'\)\.onclick/);
  assert.match(appSource,/\$\('navControl'\)\.onclick/);
});


test('las herramientas de Control explican su efecto y esperan confirmación antes de ejecutarse',()=>{
  for(const id of ['toolIntro','toolIntroTitle','toolIntroText','toolIntroNote','toolIntroCancel','toolIntroContinue'])assert.ok(readFileSyncForNavigation.includes('id="'+id+'"'),id);
  assert.match(appSource,/function openToolIntro\(key\)/);
  assert.match(appSource,/\$\('toolIntroContinue'\)\.onclick=guard\(async\(\)=>/);
  assert.match(appSource,/\$\('toolIntroCancel'\)\.onclick=closeToolIntro/);
  for(const id of ['pe','tt','cp','lg'])assert.match(appSource,new RegExp("\\$\\('"+id+"'\\)\\.onclick=\\(\\)=>openToolIntro"));
  assert.match(appSource,/No cambia, elimina ni reescribe archivos o versiones de tus proyectos/);
  assert.match(appSource,/No se envía nada automáticamente/);
});
