import 'fake-indexeddb/auto';
import { beforeEach, afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import * as db from '../db.js';

let activeDb;

beforeEach(async () => {
  await db.close();
  activeDb = db.TEMP + crypto.randomUUID().replaceAll('-', '');
  db.use(activeDb);
});

afterEach(async () => {
  await db.close();
  await db.dropTemp(activeDb);
  db.use('oc-assistant');
});

function createVersionTwoDatabase(name) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 2);
    request.onupgradeneeded = () => {
      const d = request.result;
      d.createObjectStore('projects', { keyPath: 'id' });
      d.createObjectStore('snaps', { keyPath: 'id' }).createIndex('p', 'pid');
      d.createObjectStore('blobs');
      d.createObjectStore('log', { autoIncrement: true });
      d.createObjectStore('marks', { keyPath: 'id' });
      d.createObjectStore('backups', { keyPath: 'id' });
      d.createObjectStore('meta', { keyPath: 'k' });
    };
    request.onsuccess = () => {
      const connection = request.result;
      const tx = connection.transaction(
        ['projects', 'snaps', 'blobs', 'meta'],
        'readwrite'
      );
      tx.objectStore('projects').put({
        id: 'legacy-project',
        name: 'Proyecto anterior',
        created: 123,
        seq: 1
      });
      tx.objectStore('snaps').put({
        id: 'legacy-project:1',
        pid: 'legacy-project',
        n: 1,
        parent: 0,
        ts: 456,
        msg: 'Versión conservada',
        kind: 'dev',
        tree: { 'readme.txt': 'hash-demo' }
      });
      tx.objectStore('blobs').put(
        new TextEncoder().encode('contenido anterior'),
        'hash-demo'
      );
      tx.objectStore('meta').put({ k: 'legacy-meta', value: 'conservar' });
      tx.oncomplete = () => {
        connection.close();
        resolve();
      };
      tx.onerror = tx.onabort = () => {
        connection.close();
        reject(tx.error || new Error('No se pudo preparar la base v2'));
      };
    };
    request.onerror = () => reject(request.error);
  });
}

test('la migración v2→v3 conserva datos antiguos y crea los dos almacenes de aprendizaje', async () => {
  await createVersionTwoDatabase(activeDb);

  const connection = await db.open();
  assert.equal(connection.version, 3);
  assert.equal(connection.objectStoreNames.contains('lessons'), true);
  assert.equal(connection.objectStoreNames.contains('proposals'), true);

  const projects = await db.all('projects');
  const snapshots = await db.all('snaps');
  const metadata = await db.get('meta', 'legacy-meta');
  const lessons = await db.all('lessons');
  const proposals = await db.all('proposals');

  assert.equal(projects.length, 1);
  assert.equal(projects[0].name, 'Proyecto anterior');
  assert.equal(snapshots.length, 1);
  assert.equal(snapshots[0].id, 'legacy-project:1');
  assert.equal(metadata.value, 'conservar');
  assert.deepEqual(lessons, []);
  assert.deepEqual(proposals, []);
});

test('los almacenes añadidos en v3 aceptan escrituras sin alterar los registros antiguos', async () => {
  await createVersionTwoDatabase(activeDb);
  await db.open();

  await db.tx(['lessons', 'proposals'], async stores => {
    await stores.lessons.add({ id: 'lesson-1', title: 'Lección nueva' });
    await stores.proposals.add({ id: 'proposal-1', title: 'Propuesta nueva' });
  });

  assert.equal((await db.get('lessons', 'lesson-1')).title, 'Lección nueva');
  assert.equal((await db.get('proposals', 'proposal-1')).title, 'Propuesta nueva');
  assert.equal((await db.get('projects', 'legacy-project')).name, 'Proyecto anterior');
  assert.equal((await db.get('meta', 'legacy-meta')).value, 'conservar');
});
