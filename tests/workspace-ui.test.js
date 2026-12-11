import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const controller=readFileSync(new URL('../workspace-ui.js',import.meta.url),'utf8');
const cssFallback=readFileSync(new URL('../raptor.css',import.meta.url),'utf8');
const worker=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');

test('la pantalla de trabajo ofrece cuatro áreas y cada pestaña apunta a un panel real',()=>{
  const targets=[...html.matchAll(/data-workspace-target="([^"]+)"/g)].map(x=>x[1]);
  const panels=[...html.matchAll(/data-workspace-panel="([^"]+)"/g)].map(x=>x[1]);
  assert.deepEqual(targets,['files','analysis','changes','history']);
  assert.deepEqual(panels,['files','history','analysis','changes']);
  for(const name of targets){
    assert.match(html,new RegExp('id="workspace'+name[0].toUpperCase()+name.slice(1)+'"'));
    assert.match(html,new RegExp('aria-controls="workspace'+name[0].toUpperCase()+name.slice(1)+'"'));
  }
});

test('la navegación mantiene una sola sección abierta y admite teclado',()=>{
  assert.match(controller,/for\(const item of panels\)item\.open=item===panel/);
  assert.match(controller,/ArrowLeft.*ArrowRight.*Home.*End/);
  assert.match(controller,/aria-selected/);
  assert.match(controller,/window\.RaptorWorkspace/);
  assert.match(controller,/workspace-ready/);
  assert.match(cssFallback,/workspace-ready/);
});

test('el service worker incluye el controlador nuevo y usa una caché versionada',()=>{
  assert.match(worker,/'workspace-ui\.js'/);
  assert.match(worker,/const VER='0\.3\.3'/);
  assert.match(worker,/C=PFX\+VER\+'-r1'/);
});

test('un cambio aprobado activa el reanálisis estático de la versión guardada',()=>{
  assert.ok(app.includes('const before=await analyzeSnapshot('));
  assert.ok(app.includes('const after=await analyzeSnapshot(saved,verified)'));
  assert.ok(app.includes("window.RaptorWorkspace?.activate('analysis')"));
  assert.ok(app.includes('No ejecuta el proyecto ni demuestra que funcione correctamente.'));
});
