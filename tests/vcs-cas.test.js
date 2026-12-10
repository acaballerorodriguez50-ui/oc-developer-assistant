import 'fake-indexeddb/auto';
import { beforeEach, afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import * as db from '../db.js';
import { newProject, commit, snaps, read, makeBackup, importZip, archiveProject, restoreProject, summaries } from '../vcs.js';

let project;
let initial;

beforeEach(async () => {
  db.use(db.TEMP + crypto.randomUUID());
  project = await newProject('CAS test');
  initial = await commit(
    project.id,
    { 'a.txt': new TextEncoder().encode('initial') },
    'Versión inicial',
    'dev',
    project.id + ':0'
  );
});

afterEach(async () => {
  await db.drop();
});

test('commit rechaza una cabeza esperada obsoleta y conserva la versión actual', async () => {
  await assert.rejects(
    commit(
      project.id,
      { 'a.txt': new TextEncoder().encode('stale') },
      'Intento obsoleto',
      'dev',
      project.id + ':0'
    ),
    /cambió mientras se preparaba/
  );

  const history = await snaps(project.id);
  assert.equal(history.length, 1);
  assert.equal(history[0].id, initial.id);
});

test('dos commits concurrentes con la misma cabeza: exactamente uno gana', async () => {
  const results = await Promise.allSettled([
    commit(
      project.id,
      { 'a.txt': new TextEncoder().encode('candidate A') },
      'Candidato A',
      'dev',
      initial.id
    ),
    commit(
      project.id,
      { 'a.txt': new TextEncoder().encode('candidate B') },
      'Candidato B',
      'dev',
      initial.id
    )
  ]);

  const fulfilled = results.filter(x => x.status === 'fulfilled');
  const rejected = results.filter(x => x.status === 'rejected');
  assert.equal(fulfilled.length, 1, 'solo una escritura debe superar el CAS');
  assert.equal(rejected.length, 1, 'la otra escritura debe detectar la cabeza obsoleta');

  const history = await snaps(project.id);
  assert.equal(history.length, 2);
  assert.equal(history[1].id, fulfilled[0].value.id);
});

test('commit rechaza una cabeza esperada perteneciente a otro proyecto', async () => {
  await assert.rejects(
    commit(
      project.id,
      { 'a.txt': new TextEncoder().encode('wrong project') },
      'Cabeza ajena',
      'dev',
      'otro-proyecto:1'
    ),
    /cambió mientras se preparaba/
  );

  assert.equal((await snaps(project.id)).length, 1);
});

test('importZip rechaza una cabeza obsoleta y conserva la versión concurrente', async () => {
  const backup = await makeBackup(initial.id);
  const bytes = new Uint8Array(await backup.blob.arrayBuffer());
  const concurrent = await commit(
    project.id,
    { 'a.txt': new TextEncoder().encode('newer concurrent state') },
    'Guardado concurrente',
    'dev',
    initial.id
  );

  await assert.rejects(
    importZip(project.id, bytes, initial.id),
    /cambió mientras se preparaba/
  );

  const history = await snaps(project.id);
  assert.equal(history.length, 2);
  assert.equal(history[1].id, concurrent.id);
  const current = await read(concurrent.id);
  assert.equal(
    new TextDecoder().decode(current['a.txt']),
    'newer concurrent state'
  );
});

test('archivar un proyecto lo oculta de la lista activa sin borrar sus versiones y permite restaurarlo', async () => {
  const before = await snaps(project.id);
  await archiveProject(project.id);

  assert.equal((await summaries()).some(item => item.id === project.id), false);
  const archived = await summaries(true);
  assert.equal(archived.find(item => item.id === project.id)?.archived, true);
  assert.equal((await snaps(project.id)).length, before.length);

  await restoreProject(project.id);
  assert.equal((await summaries()).some(item => item.id === project.id), true);
  assert.equal((await snaps(project.id)).length, before.length);
});

test('archivar o restaurar un proyecto inexistente no modifica otros proyectos', async () => {
  await assert.rejects(archiveProject('missing-project'), /no existe/);
  await assert.rejects(restoreProject('missing-project'), /no existe/);
  assert.equal((await summaries()).some(item => item.id === project.id), true);
});
