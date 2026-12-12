import 'fake-indexeddb/auto';
import { beforeEach, afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import * as db from '../db.js';
import * as V from '../vcs.js';
import { preparePatch } from '../patch.js';
import { analyzeSnapshot } from '../analyzer.js';
import { createRaptorCore } from '../raptor-core.js';
import { createProjectAnalysis } from '../project-analysis.js';
import { commitApprovedPatch } from '../repair-workflow.js';
import { inspectSecurityChanges } from '../security.js';

const enc = new TextEncoder();
let activeDb, project, base, prepared, baseFiles;

beforeEach(async () => {
  await db.close();
  activeDb = db.TEMP + randomUUID().replaceAll('-', '');
  db.use(activeDb);
  project = await V.newProject('Integración de reparación');
  base = await V.commit(project.id, {
    'src/app.js': enc.encode('const status = "old";\n'),
    'README.txt': enc.encode('Proyecto de prueba\n')
  }, 'Versión inicial', 'dev', project.id + ':0');
  baseFiles = await V.read(base.id);
  prepared = await preparePatch(base, baseFiles, {
    baseVersionId: base.id,
    changes: [{
      path: 'src/app.js',
      expectedHash: await V.sha(baseFiles['src/app.js']),
      operations: [{ find: '"old"', replace: '"new"' }]
    }]
  });
});

afterEach(async () => {
  await db.close();
  await db.dropTemp(activeDb);
  db.use('oc-assistant');
});

function makeAnalysis({ analyze = analyzeSnapshot } = {}) {
  const core = createRaptorCore();
  return createProjectAnalysis({
    getProjectId: () => project.id,
    getHead: async id => (await V.snaps(id)).reduce((latest, row) => !latest || row.n > latest.n ? row : latest, null),
    readFiles: id => V.read(id),
    analyze,
    core
  });
}

const args = (overrides = {}) => ({
  approved: true,
  projectId: project.id,
  baseVersionId: base.id,
  files: prepared.files,
  message: 'Cambio aprobado en prueba',
  vcs: V,
  analysis: makeAnalysis(),
  security: { inspectSecurityChanges },
  ...overrides
});

test('Security inspecciona solo los archivos realmente modificados antes de guardar', async () => {
  let inspected;
  const security = { inspectSecurityChanges(files) {
    inspected = Object.keys(files);
    return inspectSecurityChanges(files);
  }};
  const result = await commitApprovedPatch(args({ security }));
  assert.equal(result.verified, true);
  assert.deepEqual(inspected, ['src/app.js']);
});

test('bloquea una reparación con una credencial detectada y no crea una versión', async () => {
  const files = Object.assign(Object.create(null), prepared.files);
  files['src/app.js'] = enc.encode('const api_key = "secret-value-123456";\\n');
  const result = await commitApprovedPatch(args({ files }));
  assert.equal(result.securityBlocked, true);
  assert.ok(result.securityReport.findings.some(item => item.id === 'secret-assignment'));
  assert.equal(result.saved, null);
  assert.equal((await V.snaps(project.id)).length, 1);
  assert.ok(!JSON.stringify(result.securityReport).includes('secret-value-123456'));
});

test('bloquea una reparación cuando la inspección de seguridad queda incompleta', async () => {
  const security = { inspectSecurityChanges: () => ({
    status: 'incomplete', complete: false, findings: [],
    skipped: [{ path: 'src/app.js', reason: 'file-size-limit' }]
  })};
  const result = await commitApprovedPatch(args({ security }));
  assert.equal(result.securityBlocked, true);
  assert.equal(result.securityReport.complete, false);
  assert.equal((await V.snaps(project.id)).length, 1);
});

test('falla de forma cerrada si Security no está disponible', async () => {
  await assert.rejects(commitApprovedPatch(args({ security: null })), /inspección de seguridad no está disponible/i);
  assert.equal((await V.snaps(project.id)).length, 1);
});

test('falla de forma cerrada si la inspección de Security produce un error', async () => {
  const security = { inspectSecurityChanges: () => { throw Error('fallo de inspección'); } };
  await assert.rejects(commitApprovedPatch(args({ security })), /fallo de inspección/);
  assert.equal((await V.snaps(project.id)).length, 1);
});

test('integra parche real, guardado atómico, lectura verificada y reanálisis de la versión nueva', async () => {
  const analysis = makeAnalysis();
  const result = await commitApprovedPatch(args({ analysis }));

  assert.equal(result.verified, true);
  assert.equal(result.saved.id, project.id + ':2');
  assert.equal(new TextDecoder().decode(result.files['src/app.js']), 'const status = "new";\n');
  assert.ok(Array.isArray(result.report.issues));
  assert.equal(analysis.inspect().cached.versionId, result.saved.id);

  const history = await V.snaps(project.id);
  assert.equal(history.length, 2);
  assert.equal(history[1].id, result.saved.id);
  assert.equal(new TextDecoder().decode((await V.read(result.saved.id))['src/app.js']), 'const status = "new";\n');
});

test('rechaza una versión base obsoleta y no crea una versión de reparación', async () => {
  await V.commit(project.id, { 'src/app.js': enc.encode('intervención externa') }, 'Otra pestaña guardó', 'dev', base.id);
  await assert.rejects(commitApprovedPatch(args()), /cambió mientras se preparaba/i);
  assert.equal((await V.snaps(project.id)).length, 2);
});

test('un fallo de verificación posterior informa el fallo sin borrar ni repetir la versión guardada', async () => {
  const alteredVcs = {
    ...V,
    read: async id => {
      const files = await V.read(id);
      files['src/app.js'] = enc.encode('contenido distinto');
      return files;
    }
  };
  const result = await commitApprovedPatch(args({ vcs: alteredVcs }));

  assert.equal(result.verified, false);
  assert.match(result.verificationError.message, /no coincide/i);
  assert.equal((await V.snaps(project.id)).length, 2);
  assert.equal((await V.snaps(project.id))[1].id, result.saved.id);
  assert.equal(new TextDecoder().decode((await V.read(result.saved.id))['src/app.js']), 'const status = "new";\n');
});

test('un fallo del reanálisis no revierte la versión que ya se guardó y verificó', async () => {
  const analysis = { request: async () => { throw Error('fallo controlado del reanálisis'); } };
  const result = await commitApprovedPatch(args({ analysis }));

  assert.equal(result.verified, true);
  assert.equal(result.report, null);
  assert.match(result.reanalysisError.message, /fallo controlado/);
  assert.equal((await V.snaps(project.id)).length, 2);
  assert.equal(new TextDecoder().decode((await V.read(result.saved.id))['src/app.js']), 'const status = "new";\n');
});


test('cancelar el reanálisis posterior no revierte la versión ya guardada y verificada', async () => {
  let started;
  const analysisStarted = new Promise(resolve => { started = resolve; });
  const analysis = makeAnalysis({
    analyze: async (_snapshot, _files, { signal }) => {
      started();
      await new Promise((resolve, reject) => {
        if (signal.aborted) return reject(Error('análisis cancelado'));
        signal.addEventListener('abort', () => reject(Error('análisis cancelado')), { once: true });
      });
      return { issues: [] };
    }
  });

  const pending = commitApprovedPatch(args({ analysis }));
  await analysisStarted;
  assert.equal(analysis.cancel(), true);

  const result = await pending;
  assert.equal(result.verified, true);
  assert.equal(result.report, null);
  assert.match(result.reanalysisError.message, /cancelado/i);
  assert.equal((await V.snaps(project.id)).length, 2);
  assert.equal((await V.snaps(project.id))[1].id, result.saved.id);
  assert.equal(new TextDecoder().decode((await V.read(result.saved.id))['src/app.js']), 'const status = "new";\n');
});

test('exige aprobación explícita y no guarda cuando se rechaza', async () => {
  await assert.rejects(commitApprovedPatch(args({ approved: false })), /aprobación explícita/i);
  assert.equal((await V.snaps(project.id)).length, 1);
});
