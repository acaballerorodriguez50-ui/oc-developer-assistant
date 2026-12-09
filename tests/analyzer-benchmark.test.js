import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSnapshot } from '../analyzer.js';

const encode = value => new TextEncoder().encode(value);
const files = {
  'positive/debugger.js': encode('debugger;\n'),
  'positive/eval.js': encode('const result = eval("1 + 1");\n'),
  'positive/todo.js': encode('// TODO: revisar esta tarea\n'),
  'positive/invalid.json': encode('{ invalid }'),
  'positive/broken.css': encode('body { color: red;\n'),
  'positive/inline-event.html': encode('<button onclick="run()">Abrir</button>'),
  'positive/external.js': encode('fetch("https://example.test/api");\n'),
  'positive/console.js': encode('console.log("diagnóstico");\n'),
  // Caso negativo deliberado: el analizador actual confunde texto literal con código.
  'known-false-positive/string.js': encode('const help = "debugger;";\n'),
  'negative/clean.js': encode('const sum = (a, b) => a + b;\n'),
  'negative/clean.css': encode('body { color: black; }\n'),
  'negative/clean.md': encode('# Proyecto\nTexto descriptivo sin marcadores técnicos.\n'),
  // Casos cercanos a las reglas: deben permanecer limpios porque no son instrucciones/patrones completos.
  'negative/near-miss-identifiers.js': encode('const debuggerMode = true;\nconst evaluation = "ok";\nconst consoleMessage = "diagnóstico";\n'),
  'negative/near-miss-url.js': encode('const endpoint = "https://example.test/api";\n'),
  'negative/near-miss-comment.js': encode('// debugging is enabled; evaluation is documented here\n'),
  'negative/near-miss-html.html': encode('<button data-onclick="run()">Abrir</button>\n'),
  'negative/near-miss-todo.js': encode('const TODOS = ["revisar", "probar"];\n')
};

const key = issue => issue.path + '|' + issue.code;
const expectedSignals = [
  'positive/debugger.js|Depuración',
  'positive/eval.js|Eval',
  'positive/todo.js|Pendiente',
  'positive/invalid.json|JSON inválido',
  'positive/broken.css|Llaves CSS',
  'positive/inline-event.html|Evento HTML',
  'positive/external.js|Conexión externa',
  'positive/console.js|Consola'
].sort();

test('benchmark PER inicial: 8 señales conocidas, 1 falso positivo conocido y 8 casos negativos', async () => {
  const report = await analyzeSnapshot({ id: 'per-benchmark-v1', n: 1, msg: 'Benchmark fijo del analizador' }, files);
  const actual = report.issues.map(key).sort();
  const knownFalsePositive = 'known-false-positive/string.js|Depuración';

  // El benchmark fija el comportamiento actual para que futuras mejoras puedan compararse.
  assert.deepEqual(actual, [...expectedSignals, knownFalsePositive].sort());

  const detectedExpected = expectedSignals.filter(item => actual.includes(item)).length;
  const falseNegatives = expectedSignals.length - detectedExpected;
  const falsePositives = actual.filter(item => !expectedSignals.includes(item)).length;
  const cleanCases = Object.keys(files).filter(path => path.startsWith('negative/'));
  const cleanCasesWithoutSignals = cleanCases.filter(path => !report.issues.some(issue => issue.path === path)).length;

  assert.equal(detectedExpected, 8);
  assert.equal(falseNegatives, 0);
  assert.equal(falsePositives, 1);
  assert.equal(cleanCasesWithoutSignals, 8);

  assert.equal(report.limitations.length > 0, true);
});
