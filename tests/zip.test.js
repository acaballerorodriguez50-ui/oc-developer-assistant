import test from 'node:test';
import assert from 'node:assert/strict';
import { crc, zip, unzip, checkPath, checkCollisions } from '../zip.js';

const enc = new TextEncoder();

test('CRC32 coincide con el vector estándar', () => {
  assert.equal(crc(enc.encode('123456789')), 0xcbf43926);
});

test('ZIP conserva nombres Unicode y contenido binario', async () => {
  const files = {
    'Óxido y Ceniza/diseño 🔥.md': enc.encode('# Proyecto'),
    'assets/data.bin': Uint8Array.from([0, 1, 127, 128, 255])
  };
  const archive = zip(files);
  const restored = unzip(new Uint8Array(await archive.arrayBuffer()));
  assert.deepEqual(Object.keys(restored).sort(), Object.keys(files).sort());
  for (const name of Object.keys(files)) {
    assert.deepEqual(restored[name], files[name]);
  }
});

test('ZIP truncado se rechaza', async () => {
  const archive = new Uint8Array(await zip({ 'a.txt': enc.encode('contenido') }).arrayBuffer());
  assert.throws(() => unzip(archive.slice(0, -5)), /final del archivo|demasiado pequeño/i);
});

test('ZIP con contenido alterado se rechaza por CRC32', async () => {
  const archive = new Uint8Array(await zip({ 'a.txt': enc.encode('contenido') }).arrayBuffer());
  archive[30 + enc.encode('a.txt').length] ^= 1;
  assert.throws(() => unzip(archive), /CRC32 incorrecto/i);
});

test('rechaza rutas absolutas, traversal y separadores no admitidos', () => {
  for (const path of ['/etc/passwd', '../secret', 'a/../b', 'a\\b', 'C:/file', 'a//b', './a', 'a/', '__proto__', 'x/__proto__', '']) {
    assert.throws(() => checkPath(path), undefined, path);
  }
});

test('rechaza caracteres de control y sustitutos Unicode aislados', () => {
  assert.throws(() => checkPath('a\u0000b'));
  assert.throws(() => checkPath('\ud800x'));
  assert.throws(() => checkPath('x\udc00'));
});

test('rechaza nombres que colisionan por mayúsculas o normalización Unicode', () => {
  assert.throws(() => checkCollisions(['A.txt', 'a.TXT']), /diferencian/);
  assert.throws(() => checkCollisions(['café.txt', 'cafe\u0301.txt']), /diferencian/);
  assert.doesNotThrow(() => checkCollisions(['uno.txt', 'dos.txt']));
});


test('rechaza nombres no portables en Windows y rutas con caracteres reservados', () => {
  for (const path of ['CON', 'con.txt', 'PRN.log', 'AUX', 'NUL.json', 'CONIN$', 'CONOUT$.txt', 'COM1', 'COM9.txt', 'LPT1', 'LPT9.bin', 'COM¹', 'LPT³', 'carpeta/CON.txt', 'archivo:flujo.txt', 'a<b.txt', 'a>b.txt', 'a|b.txt', 'a?b.txt', 'a*b.txt', 'a\\"b.txt', 'final.', 'final ', 'carpeta/final.']) {
    assert.throws(() => checkPath(path), undefined, path);
  }
});

test('conserva nombres portables habituales y Unicode', () => {
  for (const path of ['src/main.js', 'Óxido y Ceniza/diseño 🔥.md', 'assets/modelo-3d.glb', 'datos_2026-12.json']) {
    assert.doesNotThrow(() => checkPath(path), path);
  }
});
, 'CONOUT$.txt', 'COM1', 'COM9.txt', 'LPT1', 'LPT9.bin', 'COM¹', 'LPT³', 'carpeta/CON.txt', 'archivo:flujo.txt', 'a<b.txt', 'a>b.txt', 'a|b.txt', 'a?b.txt', 'a*b.txt', 'a\\"b.txt', 'final.', 'final ', 'carpeta/final.']) {
    assert.throws(() => checkPath(path), undefined, path);
  }
});

test('conserva nombres portables habituales y Unicode', () => {
  for (const path of ['src/main.js', 'Óxido y Ceniza/diseño 🔥.md', 'assets/modelo-3d.glb', 'datos_2026-12.json']) {
    assert.doesNotThrow(() => checkPath(path), path);
  }
});
