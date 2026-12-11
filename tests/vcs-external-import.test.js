import 'fake-indexeddb/auto';
import {beforeEach,afterEach,test} from 'node:test';
import assert from 'node:assert/strict';
import * as db from '../db.js';
import {importExternalProject,updateExternalProject,commit,summaries,snaps,read,beginGitHubImport,updateGitHubImport,heartbeatGitHubImport,finishGitHubImport,recover,deleteProject} from '../vcs.js';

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

test('actualiza un proyecto GitHub en una sola transacción y conserva procedencia por snapshot',async()=>{
 const first=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 const initialSource={...source,fileCount:2,totalBytes:5,idempotencyKey:first.idempotencyKey};
 const initial=await importExternalProject('sample project',{'README.md':new TextEncoder().encode('v1'),'old.txt':new TextEncoder().encode('old')},initialSource,first.projectId,first);
 const next=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 const nextSource={...source,fileCount:2,totalBytes:5,commitSha:'3'.repeat(40),treeSha:'4'.repeat(40),idempotencyKey:next.idempotencyKey};
 const result=await updateExternalProject(initial.project.id,{'README.md':new TextEncoder().encode('v2'),'new.txt':new TextEncoder().encode('new')},nextSource,next);
 assert.equal(result.unchanged,false);
 assert.equal(result.project.seq,2);
 assert.equal(result.snapshot.id,initial.project.id+':2');
 assert.equal(result.snapshot.parent,1);
 assert.equal(result.snapshot.source.commitSha,'3'.repeat(40));
 assert.equal((await db.get('meta',next.k)).st,'done');
 const history=await snaps(initial.project.id);
 assert.equal(history.length,2);
 assert.equal(history[0].source.commitSha,source.commitSha);
 assert.equal(history[1].source.commitSha,'3'.repeat(40));
 const oldFiles=await read(initial.project.id+':1'),newFiles=await read(initial.project.id+':2');
 assert.equal(new TextDecoder().decode(oldFiles['README.md']),'v1');
 assert.equal(new TextDecoder().decode(oldFiles['old.txt']),'old');
 assert.equal(new TextDecoder().decode(newFiles['README.md']),'v2');
 assert.equal(new TextDecoder().decode(newFiles['new.txt']),'new');
 assert.equal(Object.hasOwn(newFiles,'old.txt'),false);
});

test('una escritura fallida al actualizar revierte blobs, snapshot, contador y procedencia',async()=>{
 const first=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 const initial=await importExternalProject('sample project',{'README.md':new TextEncoder().encode('v1')},{...source,fileCount:1,totalBytes:2,idempotencyKey:first.idempotencyKey},first.projectId,first);
 const next=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 db.inject(3);
 await assert.rejects(updateExternalProject(initial.project.id,{'README.md':new TextEncoder().encode('v2'),'new.txt':new TextEncoder().encode('new')},
  {...source,fileCount:2,totalBytes:5,commitSha:'3'.repeat(40),treeSha:'4'.repeat(40),idempotencyKey:next.idempotencyKey},next),/Fallo de almacenamiento simulado|Escritura no verificada/);
 db.inject(0);
 const project=await db.get('projects',initial.project.id);
 assert.equal(project.seq,1);
 assert.equal(project.source.commitSha,source.commitSha);
 assert.equal((await snaps(initial.project.id)).length,1);
 assert.equal((await db.all('blobs')).length,1);
 assert.equal((await db.get('meta',next.k)).st,'start');
});

test('una actualización exige autorización si ya existen cambios locales y conserva ambas versiones',async()=>{
 const first=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 const initial=await importExternalProject('sample project',{'README.md':new TextEncoder().encode('v1')},
  {...source,fileCount:1,totalBytes:2,idempotencyKey:first.idempotencyKey},first.projectId,first);
 const local=await commit(initial.project.id,{'README.md':new TextEncoder().encode('local')},'cambio local','dev',initial.snapshot.id);
 const next=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 const nextSource={...source,fileCount:1,totalBytes:6,commitSha:'3'.repeat(40),treeSha:'4'.repeat(40),idempotencyKey:next.idempotencyKey};
 await assert.rejects(updateExternalProject(initial.project.id,{'README.md':new TextEncoder().encode('remote')},nextSource,next),/cambios locales/);
 assert.equal((await db.get('projects',initial.project.id)).seq,2);
 assert.equal((await db.get('meta',next.k)).st,'start');
 const accepted=await updateExternalProject(initial.project.id,{'README.md':new TextEncoder().encode('remote')},nextSource,next,{allowLocalChanges:true});
 assert.equal(accepted.localChangesReplaced,true);
 assert.equal(accepted.snapshot.n,3);
 const history=await snaps(initial.project.id);
 assert.equal(history.length,3);
 assert.equal(history[1].id,local.id);
 assert.equal(history[1].source,undefined);
 const localFiles=await read(local.id),remoteFiles=await read(accepted.snapshot.id);
 assert.equal(new TextDecoder().decode(localFiles['README.md']),'local');
 assert.equal(new TextDecoder().decode(remoteFiles['README.md']),'remote');
});

test('rechaza una actualización si otra escritura avanzó el proyecto durante la descarga',async()=>{
 const first=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 const initial=await importExternalProject('sample project',{'README.md':new TextEncoder().encode('v1')},{...source,fileCount:1,totalBytes:2,idempotencyKey:first.idempotencyKey},first.projectId,first);
 const next=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 await commit(initial.project.id,{'README.md':new TextEncoder().encode('local change')},'cambio local');
 await assert.rejects(updateExternalProject(initial.project.id,{'README.md':new TextEncoder().encode('remote v2')},
  {...source,fileCount:1,totalBytes:9,commitSha:'3'.repeat(40),treeSha:'4'.repeat(40),idempotencyKey:next.idempotencyKey},next),/cambió desde que comenzó/);
 assert.equal((await snaps(initial.project.id)).length,2);
 assert.equal((await db.get('projects',initial.project.id)).seq,2);
 assert.equal((await db.get('meta',next.k)).st,'start');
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
 const retry=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 assert.equal(retry.projectId,op.projectId);
 assert.equal(retry.baseHeadId,op.projectId+':1');
 assert.equal(retry.st,'start');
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
 const next=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 assert.equal(next.projectId,op.projectId);
 assert.equal(next.baseHeadId,op.projectId+':1');
 assert.equal(next.st,'start');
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


test('eliminar proyecto borra sus datos propios y conserva los blobs compartidos por otro proyecto',async()=>{
 const first=await importExternalProject('proyecto A',{
  'shared.txt':new TextEncoder().encode('contenido compartido'),
  'only-a.txt':new TextEncoder().encode('solo A')
 },{...source,fileCount:2,totalBytes:26});
 const second=await importExternalProject('proyecto B',{
  'shared.txt':new TextEncoder().encode('contenido compartido')
 },{...source,owner:'other-owner',repo:'other-project',fileCount:1,totalBytes:20});
 const pid=first.project.id,sid=first.snapshot.id;
 await db.tx(['marks','backups','lessons','proposals','meta'],async o=>{
  await o.marks.put({id:sid,kind:'stable'});
  await o.backups.put({id:sid+'|test',pid,sid,state:'checked'});
  await o.lessons.put({id:'lesson-project-a',scope:'project',projectId:pid,title:'Lección A'});
  await o.proposals.put({id:'proposal-project-a',projectId:pid,title:'Propuesta A'});
  await o.meta.put({k:'meta-project-a',projectId:pid});
 });
 const result=await deleteProject(pid);
 assert.equal(result.name,'proyecto A');
 assert.equal(result.versions,1);
 assert.equal(await db.get('projects',pid),undefined);
 assert.equal((await db.all('snaps')).length,1);
 assert.equal((await db.all('blobs')).length,1);
 assert.equal((await db.all('marks')).length,0);
 assert.equal((await db.all('backups')).length,0);
 assert.equal((await db.all('lessons')).length,0);
 assert.equal((await db.all('proposals')).length,0);
 assert.equal((await db.all('meta')).some(x=>x.projectId===pid),false);
 const remaining=await read(second.snapshot.id);
 assert.equal(new TextDecoder().decode(remaining['shared.txt']),'contenido compartido');
});

test('si falla una escritura al eliminar un proyecto, se revierte toda la eliminación',async()=>{
 const created=await importExternalProject('proyecto protegido',{'a.txt':new TextEncoder().encode('conservar')},{...source,fileCount:1,totalBytes:9});
 db.inject(2);
 await assert.rejects(deleteProject(created.project.id),/Fallo de almacenamiento simulado/);
 db.inject(0);
 assert.equal((await db.get('projects',created.project.id)).name,'proyecto protegido');
 assert.equal((await snaps(created.project.id)).length,1);
 assert.equal((await db.all('blobs')).length,1);
});
