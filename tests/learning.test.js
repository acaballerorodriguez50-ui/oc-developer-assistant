import 'fake-indexeddb/auto';
import { beforeEach, afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import * as db from '../db.js';
import {
  saveLesson,
  findRelevantLessons,
  findHistoricalLessons,
  createProposal,
  listProposals
} from '../learning.js';

beforeEach(() => {
  db.use(db.TEMP + crypto.randomUUID());
});

afterEach(async () => {
  await db.drop();
});

const lesson = (projectId, status, title) => saveLesson({
  scope: 'project',
  projectId,
  status,
  title,
  summary: title,
  observations: 'Observación documentada para la prueba',
  tests: 'Prueba documentada para la prueba',
  testRun: { executed: true, result: 'passed', date: '2026-12-07', environment: 'Fixture aislado de fake-indexeddb', evidence: 'Dato sintético de prueba para validar el filtro de estados' },
  tags: ['offline']
});

test('las recomendaciones excluyen lecciones failed y superseded, pero el historial las conserva', async () => {
  const pid = 'project-learning-a';
  await lesson(pid, 'experimental', 'Experimental vigente');
  await lesson(pid, 'verified', 'Verificada vigente');
  await lesson(pid, 'failed', 'Lección fallida');
  await lesson(pid, 'superseded', 'Lección sustituida');

  const relevant = await findRelevantLessons(pid, { code: 'offline' });
  const historical = await findHistoricalLessons(pid, { code: 'offline' });

  assert.deepEqual(
    relevant.map(x => x.title).sort(),
    ['Experimental vigente', 'Verificada vigente']
  );
  assert.deepEqual(
    historical.map(x => x.title).sort(),
    ['Lección fallida', 'Lección sustituida']
  );
});

test('las lecciones de un proyecto no aparecen en las recomendaciones de otro', async () => {
  await lesson('project-A', 'verified', 'Solo proyecto A');
  await lesson('project-B', 'verified', 'Solo proyecto B');

  const a = await findRelevantLessons('project-A', { code: 'offline' });
  const b = await findRelevantLessons('project-B', { code: 'offline' });

  assert.deepEqual(a.map(x => x.title), ['Solo proyecto A']);
  assert.deepEqual(b.map(x => x.title), ['Solo proyecto B']);
});

test('las propuestas se listan únicamente dentro de su proyecto', async () => {
  const create = projectId => createProposal({
    projectId,
    title: 'Revisión de prueba',
    problem: 'Problema de prueba',
    evidence: 'Evidencia reproducible',
    recommendation: 'Revisar antes de aplicar'
  });

  await create('project-A');
  await create('project-B');

  const a = await listProposals('project-A');
  const b = await listProposals('project-B');

  assert.equal(a.length, 1);
  assert.equal(b.length, 1);
  assert.equal(a[0].projectId, 'project-A');
  assert.equal(b[0].projectId, 'project-B');
});
