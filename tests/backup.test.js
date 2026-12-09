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

test('comprobar el mismo ZIP descargado cierra exactamente su registro pendiente',async()=>{
 const project=await newProject('Prueba de copia exacta');
 const snapshot=await commit(project.id,{'README.txt':enc.encode('contenido v1')},'Versión inicial');
 const backup=await makeBackup(snapshot.id);
 await markDownloaded(backup.rec.id);

 await confirmBackup(project.id,new Uint8Array(await backup.blob.arrayBuffer()));
 const status=await backupStatus(project.id);

 assert.equal(status.verN,1);
 assert.equal(status.pending,0);
});

test('comprobar otro ZIP de la misma versión no declara descargada la copia anterior',async()=>{
 const project=await newProject('Prueba de copias independientes');
 const snapshot=await commit(project.id,{'README.txt':enc.encode('contenido v1')},'Versión inicial');
 const downloaded=await makeBackup(snapshot.id);
 await markDownloaded(downloaded.rec.id);

 // Cada ZIP lleva su propia fecha de creación y, por tanto, su propia huella.
 await new Promise(resolve=>setTimeout(resolve,5));
 const selected=await makeBackup(snapshot.id);
 assert.notEqual(selected.rec.id,downloaded.rec.id);

 await confirmBackup(project.id,new Uint8Array(await selected.blob.arrayBuffer()));
 const status=await backupStatus(project.id);

 assert.equal(status.verN,1);
 assert.equal(status.pending,1);
});
