import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const [html,css,welcome,sw]=await Promise.all(['index.html','raptor-predator-core.css','welcome.js','sw.js'].map(read));
const manifest=JSON.parse(await read('manifest.json'));
const app=await read('app.js');
const mainCss=await read('raptor.css');
test('la bienvenida es una pantalla completa con el emblema y el crédito del creador',()=>{
 assert.match(html,/id="predatorWelcome"/);
 assert.match(html,/<img class="welcome-emblem" src="raptor-predator-core\.svg"/);
 assert.match(html,/TU TALLER DIGITAL/);
 assert.match(html,/Piensa en grande\. Trabaja con calma\. Construye algo extraordinario\./);
 assert.match(html,/Raptor mantiene tus proyectos organizados y protegidos mientras tú te concentras en crear\./);
 assert.match(html,/CREADO POR CARLOS ALEJANDRO CABALLERO RODRÍGUES/);
 assert.match(css,/\.predator-welcome\{position:fixed/);
 assert.match(css,/\.welcome-stage\{[^}]*grid-template-columns:/s);
 assert.match(css,/@media\(max-width:380px\)/);
});
test('la bienvenida se puede omitir, respeta movimiento reducido y solo se muestra una vez',()=>{
 assert.match(html,/id="welcomeSkip"/);
 assert.match(welcome,/addEventListener\('click',close/);
 assert.match(welcome,/prefers-reduced-motion: reduce/);
 assert.match(welcome,/reduced\?300:1850/);
 assert.match(welcome,/raptor:welcome-seen/);
 assert.match(welcome,/localStorage\.getItem/);
 assert.match(welcome,/panel\.hidden=true/);
});
test('favicon y manifiesto usan el mismo emblema Raptor',()=>{
 assert.match(html,/rel="icon" type="image\/svg\+xml" href="raptor-predator-core\.svg"/);
 assert.ok(manifest.icons.some(x=>x.src==='raptor-predator-core.svg'&&x.purpose==='any'));
 assert.ok(manifest.icons.some(x=>x.src==='raptor-maskable.svg'&&x.purpose==='maskable'));
});
test('la caché incluye los recursos visuales y la nueva bienvenida',()=>{
 assert.match(sw,/C=PFX\+VER\+'-r\d+'/);
 for(const file of ['welcome.js','raptor-predator-core.svg','raptor-maskable.svg','raptor-predator-core-192.png','raptor-predator-core-512.png','raptor-predator-core.css'])assert.ok(sw.includes("'"+file+"'"),file);
});
test('Herramientas es una pantalla independiente entre Proyectos y Trabajo',()=>{
 const nav=html.match(/<nav id="bottomNav"[\\s\\S]*?<\\/nav>/)?.[0]||'';
 assert.ok(nav.indexOf('navProjects')<nav.indexOf('navTools'));
 assert.ok(nav.indexOf('navTools')<nav.indexOf('navWork'));
 assert.match(html,/<main id="toolsScreen" hidden>/);
 assert.doesNotMatch(html.slice(html.indexOf('<main id="home">'),html.indexOf('<main id="toolsScreen"')),/id="tt"/);
 assert.match(app,/show\('tools'\)/);
 assert.match(app,/persistView\('tools'\)/);
 assert.match(app,/saved\?\.v==='tools'/);
});
test('el botón de copiar autodiagnóstico acompaña al resultado y copia el informe completo',()=>{
 assert.match(html,/id="copyDiagnostic"[^>]*hidden>Copiar autodiagnóstico/);
 assert.match(html,/id="msgs"[\\s\\S]*id="out"[\\s\\S]*id="copyDiagnostic"/);
 assert.match(app,/out\([\\s\\S]*notChecked\.join\([\\s\\S]*true\);await refresh/);
 assert.match(app,/navigator\.clipboard\.writeText\(lastDiagnostic\)/);
});
test('la interfaz ofrece papelera reversible y navegación inferior',()=>{
 assert.match(html,/id="trashPanel"/);
 assert.match(html,/id="trashCards"/);
 assert.match(html,/id="bottomNav"/);
 for(const id of ['navProjects','navWork','navTools'])assert.ok(html.includes('id="'+id+'"'),id);
 assert.match(mainCss,/#bottomNav\s*\{/);
 assert.match(mainCss,/button\[aria-current="page"\]/);
 assert.match(app,/V\.archiveProject/);
 assert.match(app,/V\.restoreProject/);
});
test('la bienvenida evita el efecto de líneas de televisión y sincroniza la barra con 1.85 segundos',()=>{
 assert.match(css,/animation:raptor-progress 1\.85s linear both/);
 assert.doesNotMatch(css,/repeating-linear-gradient\(0deg/);
 assert.match(css,/transition:opacity \.28s ease/);
});
