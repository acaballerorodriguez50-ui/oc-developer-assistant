import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSnapshot, classifyFile, formatBytes } from '../analyzer.js';

const bytes = value => new TextEncoder().encode(value);
const fixture = files => Object.fromEntries(Object.entries(files).map(([name,value]) => [name, bytes(value)]));

test('clasifica extensiones habituales sin distinguir mayúsculas', () => {
  assert.equal(classifyFile('src/main.JS').type, 'JavaScript');
  assert.equal(classifyFile('scene.glb').category, '3D');
  assert.equal(classifyFile('project.godot').type, 'Proyecto Godot');
  assert.equal(classifyFile('README').known, false);
});

test('rechaza una entrada de análisis incompleta', async () => {
  await assert.rejects(() => analyzeSnapshot(null, {}), /versión válida/);
  await assert.rejects(() => analyzeSnapshot({n:1}, null), /versión válida/);
});

test('resume archivos, tamaños y categorías', async () => {
  const report = await analyzeSnapshot({n:4,msg:'prueba'}, fixture({
    'src/main.js':'const ready = true;',
    'README.md':'# Demo',
    'scene.glb':'modelo'
  }));
  assert.equal(report.version, 4);
  assert.equal(report.fileCount, 3);
  assert.equal(report.textCount, 3);
  assert.equal(report.binaryCount, 0);
  assert.equal(report.byCategory['Código'], 1);
  assert.equal(report.byCategory['3D'], 1);
  assert.equal(report.totalBytes, 6 + 6 + 19);
});

test('detecta JSON inválido, debugger, eval y tareas pendientes', async () => {
  const report = await analyzeSnapshot({n:1}, fixture({
    'config.json':'{mal}',
    'src/app.js':'debugger;\nconst x = eval("1");\n// TODO: revisar'
  }));
  const codes = report.issues.map(x => x.code);
  assert.ok(codes.includes('JSON inválido'));
  assert.ok(codes.includes('Depuración'));
  assert.ok(codes.includes('Eval'));
  assert.ok(codes.includes('Pendiente'));
  assert.equal(report.issues.find(x => x.code === 'Eval').line, 2);
});

test('identifica bytes binarios y textos demasiado grandes sin analizarlos', async () => {
  const large = new Uint8Array(1024 * 1024 + 1).fill(65);
  const binary = Uint8Array.from([0x89, 0x50, 0x00, 0x01]);
  const report = await analyzeSnapshot({n:2}, {
    'large.txt': large,
    'image.png': binary
  });
  assert.equal(report.binaryCount, 1);
  assert.equal(report.skippedLargeCount, 1);
  assert.equal(report.textCount, 0);
});

test('detecta llaves CSS desbalanceadas', async () => {
  const report = await analyzeSnapshot({n:3}, fixture({'site.css':'body { color: red;'}));
  assert.ok(report.issues.some(x => x.code === 'Llaves CSS'));
});

test('formatea tamaños en unidades legibles', () => {
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.0 KB');
  assert.equal(formatBytes(1048576), '1.00 MB');
});
