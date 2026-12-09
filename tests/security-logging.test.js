import 'fake-indexeddb/auto';
import {beforeEach,afterEach,test} from 'node:test';
import assert from 'node:assert/strict';
import * as db from '../db.js';
import {log,logs} from '../vcs.js';
import {redactSecrets} from '../security.js';

let activeDb;
beforeEach(async()=>{await db.close();activeDb=db.TEMP+crypto.randomUUID().replaceAll('-','');db.use(activeDb)});
afterEach(async()=>{await db.close();await db.dropTemp(activeDb);db.use('oc-assistant')});

test('redactSecrets conserva texto normal y oculta credenciales conocidas',()=>{
 const secret='ghp_abcdefghijklmnopqrstuvwxyz1234567890';
 const result=redactSecrets('Token '+secret+'; Bearer abcdefghijklmnopqrstuvwxyz123456; api_key=AbCdEfGh1234567890');
 assert.equal(result.changed,true);
 assert.ok(!result.value.includes(secret));
 assert.ok(!result.value.includes('abcdefghijklmnopqrstuvwxyz123456'));
 assert.ok(!result.value.includes('AbCdEfGh1234567890'));
 assert.match(result.value,/REDACTADO/);
});

test('vcs.log redacta secretos antes de persistirlos en IndexedDB',async()=>{
 const github='ghp_abcdefghijklmnopqrstuvwxyz1234567890';
 const api='AbCdEfGh1234567890';
 await log('error','falló la operación: '+github+' api_key='+api+' Bearer abcdefghijklmnopqrstuvwxyz123456');
 const rows=await logs(10),message=rows.at(-1)?.m||'';
 assert.ok(message.includes('REDACTADO'));
 assert.ok(!message.includes(github));
 assert.ok(!message.includes(api));
 assert.ok(!message.includes('abcdefghijklmnopqrstuvwxyz123456'));
});
