import 'fake-indexeddb/auto';
import { beforeEach, afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import * as db from '../db.js';
import { newProject, commit, snaps, read, sha } from '../vcs.js';

let project;
let initial;

beforeEach(async () => {
  db.use(db.TEMP + crypto.randomUUID());
  project = await newProject('VCS efficiency test');
  initial = await commit(
    project.id,
    { 'initial.txt': new TextEncoder().encode('initial content') },
    'Versión inicial',
    'dev',
    project.id + ':0'
  );
});

afterEach(async () => {
  await db.drop();
});

test('commit reutiliza un blob existente y conserva su contenido verificado', async () => {
  const bytes = new TextEncoder().encode('contenido compartido');
  const saved = await commit(
    project.id,
    { 'shared.txt': bytes },
    'Primera versión del contenido',
    'dev',
    initial.id
  );

  const repeated = await commit(
    project.id,
    { 'shared.txt': bytes },
    'Reutilizar contenido existente',
    'dev',
    saved.id
  );

  const history = await snaps(project.id);
  assert.equal(history.length, 3);
  const restored = await read(repeated.id);
  assert.deepEqual(restored['shared.txt'], bytes);
});

test('commit rechaza un blob existente cuyo contenido no coincide con su hash', async () => {
  const bytes = new TextEncoder().encode('contenido original');
  const hash = await sha(bytes);
  const corrupted = new TextEncoder().encode('contenido alterado').buffer;
  await db.tx(['blobs'], o => o.blobs.put(corrupted, hash));

  await assert.rejects(
    commit(
      project.id,
      { 'same-hash.txt': bytes },
      'No aceptar blob alterado',
      'dev',
      initial.id
    ),
    /Escritura no verificada/
  );

  assert.equal((await snaps(project.id)).length, 1);
  assert.deepEqual(await db.get('blobs', hash), corrupted);
});

test('fallo al escribir un blob nuevo revierte el blob y la instantánea', async () => {
  const bytes = new TextEncoder().encode('contenido nuevo para fallo');
  const hash = await sha(bytes);
  db.inject(1);

  await assert.rejects(
    commit(
      project.id,
      { 'new.txt': bytes },
      'Simular fallo de escritura',
      'dev',
      initial.id
    ),
    /Fallo de almacenamiento simulado/
  );

  assert.equal(await db.get('blobs', hash), undefined);
  assert.equal((await snaps(project.id)).length, 1);
});
