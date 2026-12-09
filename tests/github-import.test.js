import 'fake-indexeddb/auto';
import {beforeEach,afterEach,test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as db from '../db.js';
import {fetchGitHubProject,importGitHubProject,GITHUB_IMPORT_LIMITS} from '../github-import.js';

const owner='sample-owner',repo='sample-project',commitSha='1'.repeat(40),treeSha='2'.repeat(40);
const base='https://api.github.com/repos/'+owner+'/'+repo;
beforeEach(()=>db.use(db.TEMP+crypto.randomUUID()));
afterEach(async()=>{db.inject(0);await db.drop()});
const bytes=value=>new TextEncoder().encode(value);
const gitSha=value=>createHash('sha1').update(Buffer.concat([Buffer.from('blob '+Buffer.byteLength(value)+'\0'),Buffer.from(value)])).digest('hex');
const response=(data,{status=200}={})=>({ok:status>=200&&status<300,status,json:async()=>data,arrayBuffer:async()=>Buffer.from(data).buffer});
const rawResponse=value=>({ok:true,status:200,headers:new Headers(),body:new ReadableStream({start(controller){controller.enqueue(new Uint8Array(Buffer.from(value)));controller.close()}})});
const entry=(path,value,mode='100644')=>({path,type:'blob',mode,size:bytes(value).length,sha:gitSha(value)});
const makeFetch=(files,{truncated=false,extra=[]}={})=>{
 const calls=[];
 const entries=files.map(x=>entry(x.path,x.content,x.mode));
 const fetchImpl=async(url,options={})=>{
  calls.push({url,options});
  if(url===base+'/commits/main')return response({sha:commitSha,commit:{tree:{sha:treeSha}}});
  if(url===base+'/git/trees/'+treeSha+'?recursive=1')return response({sha:treeSha,truncated,tree:[...entries,...extra]});
  const item=files.find(x=>url==='https://raw.githubusercontent.com/'+owner+'/'+repo+'/'+commitSha+'/'+x.path);
  if(item)return rawResponse(item.content);
  throw new Error('URL inesperada: '+url);
 };
 return{fetchImpl,calls,entries};
};

test('importa todos los archivos del commit fijo y conserva sus rutas',async()=>{
 const sample=[{path:'README.md',content:'Proyecto de prueba'},{path:'src/main.js',content:'export const ok=true;'},{path:'assets/empty.bin',content:''}];
 const {fetchImpl,calls}=makeFetch(sample);
 const result=await fetchGitHubProject({owner,repo,ref:'main',fetchImpl});
 assert.equal(result.commitSha,commitSha);
 assert.equal(result.treeSha,treeSha);
 assert.equal(result.fileCount,3);
 assert.deepEqual(Object.keys(result.files).sort(),['README.md','assets/empty.bin','src/main.js']);
 assert.equal(new TextDecoder().decode(result.files['src/main.js']),'export const ok=true;');
 assert.equal(calls.filter(x=>x.url.includes('/commits/')).length,1);
 assert.equal(calls.filter(x=>x.url.includes('/git/trees/')).length,1);
 assert.equal(calls.filter(x=>x.url.startsWith('https://raw.githubusercontent.com/')).length,3);
});

test('informa las fases y el avance de descarga sin alterar el resultado de importación',async()=>{
 const {fetchImpl}=makeFetch([{path:'README.md',content:'hello'},{path:'src/main.js',content:'ok'}]);
 const events=[];const result=await fetchGitHubProject({owner,repo,fetchImpl,onProgress:event=>events.push(event)});
 assert.deepEqual(events.map(event=>event.phase),['resolving','tree','downloading','downloading','downloading']);
 assert.equal(events.at(-1).completed,2);assert.equal(events.at(-1).total,2);
 assert.equal(result.fileCount,2);
});

test('rechaza árbol truncado sin descargar ni importar archivos',async()=>{
 const {fetchImpl,calls}=makeFetch([{path:'a.txt',content:'a'}],{truncated:true});
 await assert.rejects(fetchGitHubProject({owner,repo,fetchImpl}),/truncó el árbol/);
 assert.equal(calls.filter(x=>x.url.startsWith('https://raw.githubusercontent.com/')).length,0);
});

test('rechaza enlaces simbólicos y submódulos',async()=>{
 const symlink=makeFetch([{path:'link',content:'target',mode:'120000'}]);
 await assert.rejects(fetchGitHubProject({owner,repo,fetchImpl:symlink.fetchImpl}),/enlace simbólico/);
 const submodule=makeFetch([],{extra:[{path:'vendor/lib',type:'commit',mode:'160000',sha:'3'.repeat(40)}]});
 await assert.rejects(fetchGitHubProject({owner,repo,fetchImpl:submodule.fetchImpl}),/submódulos/);
});

test('rechaza rutas inseguras y colisiones de nombres',async()=>{
 const unsafe=makeFetch([{path:'../escape.txt',content:'x'}]);
 await assert.rejects(fetchGitHubProject({owner,repo,fetchImpl:unsafe.fetchImpl}),/Ruta no permitida/);
 const collision=makeFetch([{path:'Assets/logo.png',content:'a'},{path:'assets/Logo.png',content:'b'}]);
 await assert.rejects(fetchGitHubProject({owner,repo,fetchImpl:collision.fetchImpl}),/Nombres que solo se diferencian/);
});

test('rechaza tamaño excedido antes de descargar blobs',async()=>{
 const {fetchImpl,calls}=makeFetch([{path:'large.bin',content:'12345'}]);
 await assert.rejects(fetchGitHubProject({owner,repo,fetchImpl,limits:{...GITHUB_IMPORT_LIMITS,fileBytes:4}}),/supera el límite móvil/);
 assert.equal(calls.filter(x=>x.url.startsWith('https://raw.githubusercontent.com/')).length,0);
});

test('rechaza un blob cuya huella no coincide',async()=>{
 const {fetchImpl}=makeFetch([{path:'a.txt',content:'contenido' }]);
 const bad=async(url,options)=>{
  if(url.startsWith('https://raw.githubusercontent.com/'))return rawResponse('manipulado');
  return fetchImpl(url,options);
 };
 await assert.rejects(fetchGitHubProject({owner,repo,fetchImpl:bad}),/descarga supera el límite|tamaño recibido|huella Git no coincide/);
});


test('detiene una descarga que supera el tamaño anunciado sin almacenar el resto',async()=>{
 const {fetchImpl}=makeFetch([{path:'small.txt',content:'abc'}]);
 const oversized=async(url,options)=>{
  if(url.startsWith('https://raw.githubusercontent.com/'))return rawResponse('contenido-mucho-mayor');
  return fetchImpl(url,options);
 };
 await assert.rejects(fetchGitHubProject({owner,repo,fetchImpl:oversized}),/descarga supera el límite permitido/);
});

test('Content-Length comprimido no rechaza archivos vacíos, diminutos o descomprimidos',async()=>{
 const sample=[{path:'README.md',content:'hello world!!'},{path:'.gitkeep',content:''},{path:'tiny.txt',content:'x'}],{fetchImpl}=makeFetch(sample);
 const encodedLengths={'README.md':'33','.gitkeep':'20','tiny.txt':'21'};
 const withEncodedLength=async(url,options)=>{
  if(!url.startsWith('https://raw.githubusercontent.com/'))return fetchImpl(url,options);
  const path=url.split('/').pop(),item=sample.find(x=>x.path===path);
  return{ok:true,status:200,headers:new Headers({'content-length':encodedLengths[path]}),
   body:new ReadableStream({start(c){c.enqueue(bytes(item.content));c.close()}})};
 };
 const result=await fetchGitHubProject({owner,repo,fetchImpl:withEncodedLength});
 assert.equal(result.totalBytes,14);assert.equal(result.files['.gitkeep'].byteLength,0);
 assert.equal(new TextDecoder().decode(result.files['tiny.txt']),'x');
});
test('Content-Length malformado se rechaza y el límite se aplica al cuerpo real',async()=>{
 const sample=[{path:'a.txt',content:'abc'}],{fetchImpl}=makeFetch(sample);
 const malformed=async(url,options)=>url.startsWith('https://raw.githubusercontent.com/')?
  {ok:true,status:200,headers:new Headers({'content-length':'3, 3'}),body:new ReadableStream({start(c){c.enqueue(bytes('abc'));c.close()}})}:fetchImpl(url,options);
 await assert.rejects(fetchGitHubProject({owner,repo,fetchImpl:malformed}),/Content-Length no válido/);
 let cancelled=0;
 const oversized=async(url,options)=>url.startsWith('https://raw.githubusercontent.com/')?
  {ok:true,status:200,headers:new Headers({'content-length':'1'}),body:new ReadableStream({start(c){c.enqueue(bytes('abcde'))},cancel(){cancelled++}})}:fetchImpl(url,options);
 await assert.rejects(fetchGitHubProject({owner,repo,fetchImpl:oversized}),/supera el límite permitido/);
 assert.equal(cancelled,1);
});
test('cancela las lecturas restantes al fallar una descarga',async()=>{
 const sample=[{path:'a.txt',content:'a'},{path:'b.txt',content:'b'},{path:'c.txt',content:'c'}],{fetchImpl}=makeFetch(sample);
 let cancelled=0;const signals=[];
 const streaming=async(url,options)=>{
  if(!url.startsWith('https://raw.githubusercontent.com/'))return fetchImpl(url,options);
  signals.push(options.signal);const path=url.split('/').pop();
  return{ok:true,status:200,headers:new Headers(),body:new ReadableStream({start(c){c.enqueue(bytes(path==='a.txt'?'too-long':path[0]))},cancel(){cancelled++}})};
 };
 await assert.rejects(fetchGitHubProject({owner,repo,fetchImpl:streaming}),/supera el límite/);
 assert.equal(signals.length,3);assert.ok(signals.every(s=>s.aborted));assert.ok(cancelled>=1);
});

test('rechaza referencias inválidas y repositorios vacíos',async()=>{
 await assert.rejects(fetchGitHubProject({owner:'bad owner',repo,fetchImpl:async()=>{throw Error('no')}}),/válidos/);
 const empty=makeFetch([]);
 await assert.rejects(fetchGitHubProject({owner,repo,fetchImpl:empty.fetchImpl}),/no contiene archivos/);
});

test('rechaza punteros Git LFS sin importar contenido incompleto',async()=>{
 const pointer='version https://git-lfs.github.com/spec/v1\n oid sha256:'+('a'.repeat(64))+'\n size 999\n';
 const {fetchImpl}=makeFetch([{path:'large-model.bin',content:pointer}]);
 await assert.rejects(fetchGitHubProject({owner,repo,fetchImpl}),/Git LFS/);
});

test('importGitHubProject registra done y conserva el projectId e identidad idempotente',async()=>{
 const {fetchImpl}=makeFetch([{path:'README.md',content:'hello'}]);
 const result=await importGitHubProject({owner,repo,ref:'main',fetchImpl});
 assert.equal(result.project.id,result.operation.projectId);
 assert.equal(result.project.source.idempotencyKey,result.operation.idempotencyKey);
 assert.equal((await db.get('meta',result.operation.k)).st,'done');
 assert.equal((await db.all('projects')).length,1);
});
test('importGitHubProject registra failed si la descarga no termina',async()=>{
 const {fetchImpl}=makeFetch([{path:'README.md',content:'hello'}]);
 const broken=async(url,options)=>{
  if(url.startsWith('https://raw.githubusercontent.com/'))throw Error('red simulada');
  return fetchImpl(url,options);
 };
 await assert.rejects(importGitHubProject({owner,repo,ref:'main',fetchImpl:broken}),/No se pudo descargar/);
 const records=(await db.all('meta')).filter(x=>x.op==='github-import');
 assert.equal(records.length,1);assert.equal(records[0].st,'failed');
 assert.equal((await db.all('projects')).length,0);
});
test('importGitHubProject confirma el registro de forma atómica sin falso trackingWarning',async()=>{
 const {fetchImpl}=makeFetch([{path:'README.md',content:'hello'}]);
 const result=await importGitHubProject({owner,repo,ref:'main',fetchImpl});
 assert.equal(result.trackingWarning,null);
 assert.equal(result.project.id,result.operation.projectId);
 const record=await db.get('meta',result.operation.k);
 assert.equal(record.st,'done');
 assert.equal((await db.all('projects')).length,1);
 assert.equal((await db.all('snaps')).length,1);
});
test('cancelar una importación durante la descarga no crea proyecto ni versión parcial',async()=>{
 const controller=new AbortController(),{fetchImpl}=makeFetch([{path:'README.md',content:'hello'}]);
 const cancelling=async(url,options)=>{
  if(url.startsWith('https://raw.githubusercontent.com/')){controller.abort();return rawResponse('hello')}
  return fetchImpl(url,options);
 };
 await assert.rejects(importGitHubProject({owner,repo,ref:'main',fetchImpl:cancelling,signal:controller.signal}),/Importación cancelada/);
 const records=(await db.all('meta')).filter(x=>x.op==='github-import');
 assert.equal(records.length,1);assert.equal(records[0].st,'interrupted');
 assert.equal((await db.all('projects')).length,0);assert.equal((await db.all('snaps')).length,0);
});

test('reintentar una importación ya completada no crea un proyecto duplicado',async()=>{
 const {fetchImpl}=makeFetch([{path:'README.md',content:'hello'}]);
 await importGitHubProject({owner,repo,ref:'main',fetchImpl});
 await assert.rejects(importGitHubProject({owner,repo,ref:'main',fetchImpl}),/ya se importaron/);
 assert.equal((await db.all('projects')).length,1);
});
