import 'fake-indexeddb/auto';
import {beforeEach,afterEach,test} from 'node:test';
import assert from 'node:assert/strict';
import * as db from '../db.js';
import {importExternalProject,summaries,snaps,read,beginGitHubImport,updateGitHubImport,recover} from '../vcs.js';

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
 await importExternalProject('sample project',{'README.md':new TextEncoder().encode('hello'),'src/main.js':new TextEncoder().encode('ok=true;')},source,op.projectId);
 await db.tx(['meta'],o=>o.meta.put({...tracked,boot:'previous-session',t:Date.now()-60000}));
 assert.equal(await recover(),1);assert.equal((await db.get('meta',op.k)).st,'done');
});
test('registra como interrumpida una importación sin proyecto confirmado',async()=>{
 const op=await beginGitHubImport({owner:source.owner,repo:source.repo,requestedRef:source.requestedRef});
 await db.tx(['meta'],o=>o.meta.put({...op,boot:'previous-session',t:Date.now()-60000}));
 assert.equal(await recover(),1);assert.equal((await db.get('meta',op.k)).st,'interrupted');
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
