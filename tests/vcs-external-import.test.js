import 'fake-indexeddb/auto';
import {beforeEach,afterEach,test} from 'node:test';
import assert from 'node:assert/strict';
import * as db from '../db.js';
import {importExternalProject,summaries,snaps,read,beginGitHubImport,updateGitHubImport,heartbeatGitHubImport,finishGitHubImport,recover} from '../vcs.js';

let source;
beforeEach(()=>{
 db.use(db.TEMP+crypto.randomUUID());
 source={type:'github',owner:'sample-owner',repo:'sample-project',requestedRef:'main',commitSha:'1'.repeat(40),treeSha:'2'.repeat(40),importedAt:new Date().toISOString(),fileCount:2,totalBytes:13};
});
afterEach(async()=>{db.inject(0);await db.drop()});

test('crea proyecto y primera versión con procedencia en una sola importación',async()=>{
 const result=await importExternalProject('sample-owner/sample-project',{
  'README.md':new TextEncoder().encode('hello'),
  'src/main.js':new TextEncoder().encode('ok=true;')
 },source);
 assert.equal(result.project.seq,1);
 assert.equal(result.snapshot.id,result.project.id+':1');
 assert.equal(result.project.source.commitSha,source.commitSha);
 const list=await summaries();
 assert.equal(list.length,1);
 assert.equal(list[0].source.repo,'sample-project');
 const files=await read(result.snapshot.id);
 assert.equal(new TextDecoder().decode(files['README.md']),'hello');
 assert.equal((await snaps(result.project.id)).length,1);
});

test('si falla una escritura, no deja proyecto, versión ni blobs parciales',async()=>{
 db.inject(3);
 await assert.rejects(importExternalProject('sample-owner/sample-project',{
  'README.md':new TextEncoder().encode('hello')
 },{...source,fileCount:1,totalBytes:5}),/Fallo de almacenamiento simulado/);
 assert.equal((await db.all('projects')).length,0);
 assert.equal((await db.all('snaps')).length,0);
 assert.equal((await db.all('blobs')).length,0);
});

test('concilia una importación confirmada tras interrupción',async()=>{
 const op=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 const tracked=await updateGitHubImport(op,{commitSha:source.commitSha,treeSha:source.treeSha});
 await importExternalProject('sample project',{'README.md':new TextEncoder().encode('hello'),'src/main.js':new TextEncoder().encode('ok=true;')},{...source,idempotencyKey:op.idempotencyKey},op.projectId);
 await db.tx(['meta'],o=>o.meta.put({...tracked,boot:'previous-session',t:Date.now()-360000,heartbeatAt:Date.now()-360000}));
 assert.equal(await recover(),0);assert.equal((await db.get('meta',op.k)).st,'done');
});
test('registra como interrumpida una importación sin proyecto confirmado',async()=>{
 const op=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 await db.tx(['meta'],o=>o.meta.put({...op,boot:'previous-session',t:Date.now()-360000,heartbeatAt:Date.now()-360000}));
 assert.equal(await recover(),1);assert.equal((await db.get('meta',op.k)).st,'interrupted');
});

test('la creación del proyecto cierra el intento vigente en la misma transacción',async()=>{
 const op=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 const tracked=await updateGitHubImport(op,{commitSha:source.commitSha,treeSha:source.treeSha});
 await importExternalProject('sample project',{'README.md':new TextEncoder().encode('hello'),'src/main.js':new TextEncoder().encode('ok=true;')},{...source,idempotencyKey:op.idempotencyKey},op.projectId,tracked);
 const saved=await db.get('meta',op.k);
 assert.equal(saved.st,'done');
 assert.equal(saved.attemptId,op.attemptId);
 const duplicate=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 assert.equal(duplicate.alreadyDone,true);
 assert.equal((await db.all('projects')).length,1);
});

test('un intento sustituido no puede guardar proyecto, versión ni blobs',async()=>{
 const op=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 const replacement={...op,attemptId:crypto.randomUUID(),boot:'replacement-tab'};
 await db.tx(['meta'],o=>o.meta.put(replacement));
 await assert.rejects(importExternalProject('sample project',{'README.md':new TextEncoder().encode('hello'),'src/main.js':new TextEncoder().encode('ok=true;')},{...source,idempotencyKey:op.idempotencyKey},op.projectId,op),/perdió su turno/);
 assert.equal((await db.all('projects')).length,0);
 assert.equal((await db.all('snaps')).length,0);
 assert.equal((await db.all('blobs')).length,0);
 assert.equal((await db.get('meta',op.k)).attemptId,replacement.attemptId);
});

test('rechaza rutas peligrosas antes de crear registros',async()=>{
 await assert.rejects(importExternalProject('sample-owner/sample-project',{
  '../outside.txt':new TextEncoder().encode('bad')
 },source),/Ruta no permitida/);
 assert.equal((await db.all('projects')).length,0);
});

test('rechaza metadatos de procedencia que no sean GitHub verificable',async()=>{
 await assert.rejects(importExternalProject('sample-owner/sample-project',{
  'a.txt':new TextEncoder().encode('a')
 },{...source,commitSha:'not-a-sha'}),/procedencia GitHub/);
 assert.equal((await db.all('projects')).length,0);
});

test('heartbeat evita que otra pestaña declare interrumpida una importación activa',async()=>{
 const op=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 await db.tx(['meta'],o=>o.meta.put({...op,boot:'previous-session',t:Date.now()-360000,heartbeatAt:Date.now()-360000}));
 await heartbeatGitHubImport(op);
 assert.equal(await recover(),0);assert.equal((await db.get('meta',op.k)).st,'start');
});
test('la misma identidad impide importaciones simultáneas y permite reintentar fallos con el mismo proyecto',async()=>{
 const first=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 await assert.rejects(beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef}),/en curso/);
 await finishGitHubImport(first,'failed',{err:'fallo de prueba'});
 const retry=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 assert.equal(retry.projectId,first.projectId);assert.equal(retry.idempotencyKey,first.idempotencyKey);
});
test('la identidad persistente se concilia con el commit exacto y evita un segundo proyecto',async()=>{
 const op=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 const provenance={...source,idempotencyKey:op.idempotencyKey};
 await importExternalProject('sample project',{'README.md':new TextEncoder().encode('hello'),'src/main.js':new TextEncoder().encode('ok=true;')},provenance,op.projectId);
 await updateGitHubImport(op,{commitSha:source.commitSha,treeSha:source.treeSha});
 await finishGitHubImport(op,'done');
 const duplicate=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 assert.equal(duplicate.alreadyDone,true);assert.equal(duplicate.projectId,op.projectId);
 assert.equal((await db.all('projects')).length,1);
});
test('un intento antiguo no puede modificar el registro tras una recuperación y reintento',async()=>{
 const first=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 await db.tx(['meta'],o=>o.meta.put({...first,boot:'previous-session',t:Date.now()-360000,heartbeatAt:Date.now()-360000}));
 const second=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 assert.equal(second.projectId,first.projectId);assert.notEqual(second.attemptId,first.attemptId);
 await assert.rejects(updateGitHubImport(first,{commitSha:source.commitSha}),/reemplazada/);
 await finishGitHubImport(first,'failed',{err:'intento antiguo'}); 
 const current=await db.get('meta',second.k);
 assert.equal(current.attemptId,second.attemptId);assert.equal(current.st,'start');
});
test('la recuperación no concilia como done si cambia el commit',async()=>{
 const op=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 const wrong={...source,commitSha:'3'.repeat(40),idempotencyKey:op.idempotencyKey};
 await importExternalProject('sample project',{'README.md':new TextEncoder().encode('hello'),'src/main.js':new TextEncoder().encode('ok=true;')},wrong,op.projectId);
 await updateGitHubImport(op,{commitSha:source.commitSha,treeSha:source.treeSha});
 await db.tx(['meta'],o=>o.meta.put({...op,boot:'previous-session',t:Date.now()-360000,heartbeatAt:Date.now()-360000,commitSha:source.commitSha,treeSha:source.treeSha}));
 assert.equal(await recover(),1);assert.equal((await db.get('meta',op.k)).st,'interrupted');
});
