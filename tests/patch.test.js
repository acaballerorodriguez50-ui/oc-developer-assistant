import test from 'node:test';
import assert from 'node:assert/strict';
import { preparePatch } from '../patch.js';
import { sha } from '../vcs.js';

const enc = new TextEncoder();
const file = text => enc.encode(text);
const snapshot = {id:'project:2',n:2};
async function proposal(path, original, find, replace) {
  return {baseVersionId:snapshot.id,changes:[{
    path,expectedHash:await sha(original),operations:[{find,replace}]
  }]};
}

test('prepara un cambio de texto sin modificar el archivo original', async () => {
  const original=file('const title = "Old";\n');
  const prepared=await preparePatch(snapshot,{'src/app.js':original},await proposal('src/app.js',original,'Old','New'));
  assert.equal(new TextDecoder().decode(prepared.files['src/app.js']),'const title = "New";\n');
  assert.equal(new TextDecoder().decode(original),'const title = "Old";\n');
  assert.equal(prepared.requiresApproval,true);
  assert.equal(prepared.changedFiles,1);
});

test('rechaza propuestas preparadas para otra versión', async () => {
  const original=file('hello');
  const p=await proposal('a.txt',original,'hello','hi');
  p.baseVersionId='project:1';
  await assert.rejects(()=>preparePatch(snapshot,{'a.txt':original},p),/no corresponde/);
});

test('rechaza archivos modificados desde que se creó la propuesta', async () => {
  const original=file('hello');
  const p=await proposal('a.txt',original,'hello','hi');
  await assert.rejects(()=>preparePatch(snapshot,{'a.txt':file('changed')},p),/cambió/);
});

test('rechaza fragmentos inexistentes o ambiguos', async () => {
  const original=file('same same');
  await assert.rejects(()=>preparePatch(snapshot,{'a.txt':original},await proposal('a.txt',original,'missing','x')),/No se encontró/);
  await assert.rejects(()=>preparePatch(snapshot,{'a.txt':original},await proposal('a.txt',original,'same','x')),/más de una vez/);
});

test('rechaza rutas peligrosas y archivos binarios', async () => {
  const original=file('hello');
  const bad=await proposal('../secret.txt',original,'hello','hi');
  await assert.rejects(()=>preparePatch(snapshot,{'../secret.txt':original},bad));
  const binary=Uint8Array.from([0,255,0]);
  await assert.rejects(()=>preparePatch(snapshot,{'image.png':binary},await proposal('image.png',binary,'x','y')),/binario/);
});

test('rechaza propuestas duplicadas y operaciones vacías', async () => {
  const original=file('hello');
  const p=await proposal('a.txt',original,'hello','hi');
  p.changes.push(p.changes[0]);
  await assert.rejects(()=>preparePatch(snapshot,{'a.txt':original},p),/repite el archivo/);
  await assert.rejects(()=>preparePatch(snapshot,{'a.txt':original},{baseVersionId:snapshot.id,changes:[{path:'a.txt',expectedHash:await sha(original),operations:[]}]}),/Operaciones/);
});
