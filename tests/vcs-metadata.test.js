import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inspectSnapshot, th } from '../vcs.js';

const pid = 'raptor-test-project';
const tree = { 'src/main.js': 'a'.repeat(64) };

test('acepta una instantánea coherente y calcula la huella del árbol', async () => {
  const hash = await th(tree);
  const result = await inspectSnapshot({ id: pid + ':1', pid, n: 1, tree, th: hash }, pid);
  assert.equal(result.ok, true);
  assert.equal(result.files, 1);
  assert.equal(result.th, hash);
});

test('rechaza una instantánea cuyo identificador no coincide con proyecto y número', async () => {
  const result = await inspectSnapshot({ id: pid + ':2', pid, n: 1, tree }, pid);
  assert.equal(result.ok, false);
});

test('rechaza una instantánea perteneciente a otro proyecto', async () => {
  const result = await inspectSnapshot({ id: pid + ':1', pid: 'otro-proyecto', n: 1, tree }, pid);
  assert.equal(result.ok, false);
});

test('rechaza huellas de archivo con formato incorrecto', async () => {
  const result = await inspectSnapshot({ id: pid + ':1', pid, n: 1, tree: { 'src/main.js': 'no-es-sha256' } }, pid);
  assert.equal(result.ok, false);
});

test('rechaza rutas peligrosas dentro del árbol', async () => {
  const result = await inspectSnapshot({ id: pid + ':1', pid, n: 1, tree: { '../fuera.txt': 'a'.repeat(64) } }, pid);
  assert.equal(result.ok, false);
});

test('rechaza colisiones de rutas que solo difieren en mayúsculas', async () => {
  const result = await inspectSnapshot({ id: pid + ':1', pid, n: 1, tree: { 'Assets/Logo.png': 'a'.repeat(64), 'assets/logo.png': 'b'.repeat(64) } }, pid);
  assert.equal(result.ok, false);
});

test('rechaza una huella de árbol que no coincide con el árbol real', async () => {
  const result = await inspectSnapshot({ id: pid + ':1', pid, n: 1, tree, th: 'b'.repeat(64) }, pid);
  assert.equal(result.ok, false);
});

test('mantiene compatibilidad con instantáneas antiguas sin árbol solo en modo legado', async () => {
  const legacy = { id: pid + ':1', pid, n: 1 };
  const accepted = await inspectSnapshot(legacy, pid, true);
  const rejected = await inspectSnapshot(legacy, pid, false);
  assert.equal(accepted.ok, true);
  assert.equal(accepted.legacy, true);
  assert.equal(rejected.ok, false);
});
