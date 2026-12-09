import 'fake-indexeddb/auto';
import { beforeEach, afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import * as db from '../db.js';
import { newProject, commit, summaries, archiveProject, restoreProject, snaps, read } from '../vcs.js';

let project;
let snapshot;
beforeEach(async () => {
  db.use(db.TEMP + crypto.randomUUID());
  project = await newProject('Proyecto de papelera');
  snapshot = await commit(project.id, { 'README.txt': new TextEncoder().encode('datos conservados') }, 'Versión inicial');
});
afterEach(async () => { await db.drop(); });

test('archivar oculta el proyecto sin borrar versiones ni archivos', async () => {
  await archiveProject(project.id);
  assert.equal((await summaries()).some(x => x.id === project.id), false);
  const archived = (await summaries({ includeArchived: true })).find(x => x.id === project.id);
  assert.equal(archived.archived, true);
  assert.equal(archived.versions, 1);
  assert.equal((await snaps(project.id)).length, 1);
  const files = await read(snapshot.id);
  assert.equal(new TextDecoder().decode(files['README.txt']), 'datos conservados');
});

test('restaurar desde la papelera devuelve el proyecto sin cambiar su historial', async () => {
  await archiveProject(project.id);
  await restoreProject(project.id);
  const active = (await summaries()).find(x => x.id === project.id);
  assert.ok(active);
  assert.equal(active.archived, false);
  assert.equal(active.versions, 1);
  assert.equal((await snaps(project.id))[0].id, snapshot.id);
});

test('no archiva ni restaura identificadores inexistentes', async () => {
  await assert.rejects(archiveProject('no-existe'), /Proyecto no encontrado/);
  await assert.rejects(restoreProject('no-existe'), /Proyecto no encontrado/);
  assert.equal((await summaries()).length, 1);
});
