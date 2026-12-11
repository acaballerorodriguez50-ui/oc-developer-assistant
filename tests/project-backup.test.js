import 'fake-indexeddb/auto';
import { beforeEach, afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import * as db from '../db.js';
import {
  newProject, commit, snaps, read, markStable,
  makeBackup, makeProjectBackup, markProjectBackupDownloaded, projectBackupStatus, verifyProjectBackup, confirmProjectBackup, confirmAnyBackup
} from '../vcs.js';
import { zip, unzip } from '../zip.js';
import { saveLesson, createProposal } from '../learning.js';

const enc = new TextEncoder();
let activeDb;
let project;
let first;
let second;

beforeEach(async () => {
  await db.close();
  activeDb = db.TEMP + crypto.randomUUID().replaceAll('-', '');
  db.use(activeDb);
  project = await newProject('Proyecto completo');
  first = await commit(project.id, {
    'src/main.txt': enc.encode('contenido compartido'),
    'assets/data.bin': Uint8Array.from([0, 1, 127, 128, 255])
  }, 'Primera versión', 'dev', project.id + ':0');
  await markStable(first.id);
  second = await commit(project.id, {
    'src/main.txt': enc.encode('contenido compartido'),
    'assets/data.bin': Uint8Array.from([0, 1, 127, 128, 255]),
    'docs/nota.md': enc.encode('segunda versión')
  }, 'Segunda versión', 'dev', first.id);
});

afterEach(async () => {
  await db.close();
  await db.dropTemp(activeDb);
  db.use('oc-assistant');
});


test('el comprobador unificado reconoce copias de versión y copias completas', async () => {
  const versionZip = await makeBackup(second.id);
  const versionBytes = new Uint8Array(await versionZip.blob.arrayBuffer());
  const versionResult = await confirmAnyBackup(project.id, versionBytes);
  assert.equal(versionResult.type, 'version');
  assert.equal(versionResult.record.n, second.n);

  const projectZip = await makeProjectBackup(project.id);
  const projectBytes = new Uint8Array(await projectZip.blob.arrayBuffer());
  const projectResult = await confirmAnyBackup(project.id, projectBytes);
  assert.equal(projectResult.type, 'project');
  assert.equal(projectResult.stats.versions, 2);

  const unknownZip = new Uint8Array(await zip({ 'otro.txt': enc.encode('no es una copia de Raptor') }).arrayBuffer());
  await assert.rejects(confirmAnyBackup(project.id, unknownZip), /Formato de copia desconocido/i);
});

test('crea una copia completa con todo el historial y deduplica blobs compartidos', async () => {
  const result = await makeProjectBackup(project.id);
  const bytes = new Uint8Array(await result.blob.arrayBuffer());
  const checked = await verifyProjectBackup(bytes);

  assert.equal(checked.manifest.project.id, project.id);
  assert.equal(checked.manifest.snapshots.length, 2);
  assert.equal(checked.manifest.stats.versions, 2);
  assert.equal(checked.manifest.marks.length, 1);
  assert.equal(checked.manifest.marks[0].id, first.id);
  assert.equal(checked.manifest.blobs.length, 3);
  assert.equal(checked.manifest.stats.uniqueBlobs, 3);
  assert.equal(checked.manifest.snapshots[0].tree['src/main.txt'], checked.manifest.snapshots[1].tree['src/main.txt']);
  assert.equal(checked.stats.totalBytes, enc.encode('contenido compartido').length + 5 + enc.encode('segunda versión').length);
  assert.equal(result.sha256.length, 64);
});

test('incluye solo memoria y propuestas exclusivas del proyecto', async () => {
  const local = await saveLesson({
    scope: 'project', projectId: project.id, title: 'Lección local',
    problem: 'Problema del proyecto', observations: 'Observación', tests: 'Prueba'
  });
  await saveLesson({ scope: 'reusable', title: 'Lección global' });
  await saveLesson({
    scope: 'project', projectId: 'otro-proyecto', title: 'Lección ajena',
    problem: 'Otro problema', observations: 'Otra observación', tests: 'Otra prueba'
  });
  const proposal = await createProposal({
    projectId: project.id, sourceVersionId: second.id,
    title: 'Propuesta local', problem: 'Problema', evidence: 'Evidencia',
    recommendation: 'Recomendación'
  });
  await createProposal({
    projectId: 'otro-proyecto', sourceVersionId: 'otro-proyecto:1',
    title: 'Propuesta ajena', problem: 'Otro problema', evidence: 'Otra evidencia',
    recommendation: 'Otra recomendación'
  });

  const { blob } = await makeProjectBackup(project.id);
  const checked = await verifyProjectBackup(new Uint8Array(await blob.arrayBuffer()));
  assert.deepEqual(checked.manifest.lessons.map(x => x.id), [local.id]);
  assert.deepEqual(checked.manifest.proposals.map(x => x.id), [proposal.id]);
});

test('registra generated, downloaded y verified sin afirmar que Chrome conserva el archivo', async () => {
  const generated = await makeProjectBackup(project.id);
  assert.equal((await projectBackupStatus(project.id)).latest.state, 'generated');
  await markProjectBackupDownloaded(generated.recordId);
  assert.equal((await projectBackupStatus(project.id)).latest.state, 'downloaded');
  const bytes = new Uint8Array(await generated.blob.arrayBuffer());
  const result = await confirmProjectBackup(project.id, bytes);
  assert.equal(result.manifest.project.id, project.id);
  assert.equal((await projectBackupStatus(project.id)).verified.projectSeq, 2);
  await assert.rejects(confirmProjectBackup('otro-proyecto', bytes), /pertenece a otro proyecto/i);
});

test('rechaza un blob alterado aunque el ZIP vuelva a tener CRC correcto', async () => {
  const { blob } = await makeProjectBackup(project.id);
  const entries = unzip(new Uint8Array(await blob.arrayBuffer()));
  const blobPath = Object.keys(entries).find(x => x.startsWith('blobs/'));
  entries[blobPath][0] ^= 1;
  const altered = new Uint8Array(await zip(entries).arrayBuffer());
  await assert.rejects(verifyProjectBackup(altered), /SHA-256 incorrecto/i);
});

test('rechaza metadatos manipulados sin una huella de manifiesto válida', async () => {
  const { blob } = await makeProjectBackup(project.id);
  const entries = unzip(new Uint8Array(await blob.arrayBuffer()));
  const manifest = JSON.parse(new TextDecoder().decode(entries['PROJECT.json']));
  manifest.project.name = 'Proyecto alterado';
  entries['PROJECT.json'] = enc.encode(JSON.stringify(manifest));
  const altered = new Uint8Array(await zip(entries).arrayBuffer());
  await assert.rejects(verifyProjectBackup(altered), /huella del manifiesto/i);
});

test('rechaza entradas inesperadas dentro de la copia', async () => {
  const { blob } = await makeProjectBackup(project.id);
  const entries = unzip(new Uint8Array(await blob.arrayBuffer()));
  entries['files/extra.txt'] = enc.encode('no declarado');
  const altered = new Uint8Array(await zip(entries).arrayBuffer());
  await assert.rejects(verifyProjectBackup(altered), /entrada inesperada/i);
});

test('no exporta un estado intermedio mientras hay una operación del proyecto activa', async () => {
  await db.tx(['meta'], o => o.meta.put({
    k: 'restore-in-progress', op: 'restore', pid: project.id, st: 'start', t: Date.now()
  }));
  await assert.rejects(makeProjectBackup(project.id), /operación del proyecto en curso/i);
  assert.equal((await snaps(project.id)).length, 2);
  await db.tx(['meta'], o => o.meta.del('restore-in-progress'));
});

test('un proyecto vacío también puede conservarse como copia completa', async () => {
  const empty = await newProject('Proyecto vacío');
  const { blob } = await makeProjectBackup(empty.id);
  const checked = await verifyProjectBackup(new Uint8Array(await blob.arrayBuffer()));
  assert.equal(checked.manifest.project.id, empty.id);
  assert.equal(checked.stats.versions, 0);
  assert.equal(checked.stats.uniqueBlobs, 0);
});

test('si el almacenamiento contiene un blob dañado no crea una copia ni modifica el historial', async () => {
  const tree = first.tree;
  const hash = tree['src/main.txt'];
  await db.tx(['blobs'], async o => {
    await o.blobs.put(enc.encode('contenido alterado'), hash);
  });
  await assert.rejects(makeProjectBackup(project.id), /no coincide con su huella SHA-256/i);
  const history = await snaps(project.id);
  assert.equal(history.length, 2);
  assert.equal(history[0].id, first.id);
  assert.equal(history[1].id, second.id);
  const savedProject = await db.get('projects', project.id);
  assert.equal(savedProject.seq, 2);
  assert.equal((await snaps(project.id)).length, 2);
});
