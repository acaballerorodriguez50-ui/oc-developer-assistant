import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const [html,css,welcome,sw,mainCss,app]=await Promise.all(['index.html','raptor-predator-core.css','welcome.js','sw.js','raptor.css','app.js'].map(read));
const manifest=JSON.parse(await read('manifest.json'));
test('la bienvenida es una pantalla completa con el emblema a la izquierda y el mensaje a la derecha',()=>{
 assert.match(html,/id="predatorWelcome"/);
 assert.match(html,/<img class="welcome-emblem" src="raptor-predator-core\.svg"/);
 assert.match(html,/TU TALLER DIGITAL/);
 assert.match(html,/Piensa en grande\. Trabaja con calma\. Construye algo extraordinario\./);
 assert.match(html,/Raptor mantiene tus proyectos organizados y protegidos mientras tú te concentras en crear\./);
 assert.match(css,/\.predator-welcome\{position:fixed/);
 assert.match(css,/\.welcome-stage\{[^}]*grid-template-columns:/s);
 assert.match(css,/@media\(max-width:380px\)/);
});
test('la bienvenida se puede omitir, respeta movimiento reducido y se cierra sola',()=>{
 assert.match(html,/id="welcomeSkip"/);
 assert.match(welcome,/addEventListener\('click',close/);
 assert.match(welcome,/prefers-reduced-motion: reduce/);
 assert.match(welcome,/reduced\?900:4300/);
});
test('favicon y manifiesto usan el mismo emblema Raptor',()=>{
 assert.match(html,/rel="icon" type="image\/svg\+xml" href="raptor-predator-core\.svg"/);
 assert.ok(manifest.icons.some(x=>x.src==='raptor-predator-core.svg'&&x.purpose==='any'));
 assert.ok(manifest.icons.some(x=>x.src==='raptor-maskable.svg'&&x.purpose==='maskable'));
});
test('la caché incluye los recursos visuales y la nueva bienvenida',()=>{
 assert.ok(sw.includes("C=PFX+VER+'-r59'"));
 for(const file of ['welcome.js','raptor-predator-core.svg','raptor-maskable.svg','raptor-predator-core-192.png','raptor-predator-core-512.png','raptor-predator-core.css'])assert.ok(sw.includes("'"+file+"'"),file);
});


test('la navegación principal separa Proyectos, Herramientas y Trabajo',()=>{
 const nav=html.slice(html.indexOf('<nav id="bottomNav"'),html.indexOf('</nav>'));
 assert.ok(nav.indexOf('navProjects')<nav.indexOf('navTools'));
 assert.ok(nav.indexOf('navTools')<nav.indexOf('navWork'));
 assert.match(html,/<main id="toolsScreen" hidden>/);
 assert.match(app,/\$\('toolsScreen'\)\.hidden=v!=='tools'/);
 assert.match(app,/s&&s\.v==='tools'/);
 assert.match(mainCss,/#bottomNav\s*\{/);
});

test('el autodiagnóstico permite copiar su informe completo desde el resultado',()=>{
 assert.match(html,/id="copyDiagnostic" type="button" hidden>Copiar autodiagnóstico/);
 assert.doesNotMatch(html,/id="cp"/);
 assert.match(app,/let lastDiagnostic=''/);
 assert.match(app,/navigator\.clipboard\.writeText\(lastDiagnostic\)/);
 assert.ok(app.includes('r.notChecked.join('));
 assert.ok(app.includes('),true);await refresh()'));
 assert.match(mainCss,/#copyDiagnostic\s*\{/);
});

test('la caché del service worker se incrementa sin modificar los recursos de bienvenida',()=>{
 assert.match(sw,/-r59/);
 assert.match(sw,/welcome\.js/);
});
