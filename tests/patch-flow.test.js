import 'fake-indexeddb/auto';
import { beforeEach, afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import * as db from '../db.js';
import { newProject, commit, snaps, read, sha, th } from '../vcs.js';
import { preparePatch } from '../patch.js';

let project;
let base;

beforeEach(async () => {
  db.use(db.TEMP + crypto.randomUUID());
  project = await newProject('Patch flow integration');
  base = await commit(
    project.id,
    {
      'src/app.js': new TextEncoder().encode('const title = "Old";\n'),
      'README.md': new TextEncoder().encode('Proyecto de prueba\n')
    },
    'Versión inicial',
    'dev',
    project.id + ':0'
  );
});

afterEach(async () => {
  await db.drop();
});

async function prepare() {
  const files = await read(base.id);
  const original = files['src/app.js'];
  const proposal = {
    baseVersionId: base.id,
    changes: [{
      path: 'src/app.js',
      expectedHash: await sha(original),
      operations: [{ find: 'Old', replace: 'New' }]
    }]
  };
  return preparePatch(base, files, proposal);
}

test('preparar y rechazar una propuesta no modifica el historial ni los archivos', async () => {
  const prepared = await prepare();
  assert.equal(prepared.requiresApproval, true);
  assert.equal((await snaps(project.id)).length, 1);

  // Rechazar equivale a descartar la propuesta preparada: no se llama a commit.
  const historyAfterReject = await snaps(project.id);
  const currentFiles = await read(historyAfterReject[0].id);

  assert.equal(historyAfterReject.length, 1);
  assert.equal(historyAfterReject[0].id, base.id);
  assert.equal(
    new TextDecoder().decode(currentFiles['src/app.js']),
    'const title = "Old";\n'
  );
});

test('flujo preparar → aceptar → guardar → releer → verificar integridad', async () => {
  const prepared = await prepare();
  assert.equal(
    new TextDecoder().decode(prepared.files['src/app.js']),
    'const title = "New";\n'
  );

  const saved = await commit(
    project.id,
    prepared.files,
    'Cambio revisado de integración',
    'dev',
    base.id
  );

  const actual = await read(saved.id);
  const expectedTree = Object.create(null);
  for (const [path, bytes] of Object.entries(prepared.files)) {
    expectedTree[path] = await sha(bytes);
  }

  assert.equal(saved.th, await th(expectedTree));
  assert.equal(saved.th, await th(saved.tree));
  assert.deepEqual(Object.keys(actual).sort(), Object.keys(expectedTree).sort());
  for (const [path, bytes] of Object.entries(actual)) {
    assert.equal(await sha(bytes), expectedTree[path], 'contenido distinto en ' + path);
  }

  const history = await snaps(project.id);
  assert.equal(history.length, 2);
  assert.equal(history[0].id, base.id);
  assert.equal(history[1].id, saved.id);
  assert.equal(
    new TextDecoder().decode(actual['src/app.js']),
    'const title = "New";\n'
  );
  assert.equal(
    new TextDecoder().decode(actual['README.md']),
    'Proyecto de prueba\n'
  );
});

test('aceptar una propuesta obsoleta se rechaza y conserva la versión concurrente', async () => {
  const prepared = await prepare();
  const concurrent = await commit(
    project.id,
    {
      'src/app.js': new TextEncoder().encode('const title = "Concurrent";\n'),
      'README.md': new TextEncoder().encode('Proyecto de prueba\n')
    },
    'Cambio concurrente',
    'dev',
    base.id
  );

  await assert.rejects(
    commit(project.id, prepared.files, 'Propuesta obsoleta', 'dev', base.id),
    /cambió mientras se preparaba/
  );

  const history = await snaps(project.id);
  assert.equal(history.length, 2);
  assert.equal(history[1].id, concurrent.id);
  const current = await read(concurrent.id);
  assert.equal(
    new TextDecoder().decode(current['src/app.js']),
    'const title = "Concurrent";\n'
  );
});
