import 'fake-indexeddb/auto';
import { beforeEach, afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import * as db from '../db.js';
import { newProject, commit, makeBackup, markDownloaded, confirmBackup, backupStatus } from '../vcs.js';

let activeDb;
const enc=new TextEncoder();

beforeEach(async()=>{
 await db.close();
 activeDb=db.TEMP+crypto.randomUUID().replaceAll('-','');
 db.use(activeDb);
});
afterEach(async()=>{
 await db.close();
 await db.dropTemp(activeDb);
 db.use('oc-assistant');
});

test('verificar una copia cierra registros pendientes duplicados de la misma instantánea',async()=>{
 const project=await newProject('Prueba de copias');
 const snapshot=await commit(project.id,{'README.txt':enc.encode('contenido v1')},'Versión inicial');
 const first=await makeBackup(snapshot.id);
 await markDownloaded(first.rec.id);
 const second=await makeBackup(snapshot.id);
 await markDownloaded(second.rec.id);

 const result=await confirmBackup(project.id,new Uint8Array(await second.blob.arrayBuffer()));
 const status=await backupStatus(project.id);

 assert.equal(result.n,1);
 assert.equal(status.verN,1);
 assert.equal(status.pending,0);
});

test('verificar una versión anterior no cierra la copia pendiente de una versión posterior',async()=>{
 const project=await newProject('Prueba de versiones');
 const firstSnapshot=await commit(project.id,{'README.txt':enc.encode('contenido v1')},'Versión inicial');
 const firstBackup=await makeBackup(firstSnapshot.id);
 await markDownloaded(firstBackup.rec.id);

 const secondSnapshot=await commit(project.id,{'README.txt':enc.encode('contenido v2')},'Segunda versión', 'dev', firstSnapshot.id);
 const secondBackup=await makeBackup(secondSnapshot.id);
 await markDownloaded(secondBackup.rec.id);

 await confirmBackup(project.id,new Uint8Array(await firstBackup.blob.arrayBuffer()));
 const status=await backupStatus(project.id);

 assert.equal(status.head,2);
 assert.equal(status.verN,1);
 assert.equal(status.pending,1);
});
