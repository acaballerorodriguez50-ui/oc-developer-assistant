import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const [html,css,welcome,sw]=await Promise.all(['index.html','raptor-predator-core.css','welcome.js','sw.js'].map(read));
const app=await read('app.js');
const mainCss=await read('raptor.css');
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
 assert.match(sw,/C=PFX\+VER\+'-r\d+'/);
 for(const file of ['welcome.js','raptor-predator-core.svg','raptor-maskable.svg','raptor-predator-core-192.png','raptor-predator-core-512.png','raptor-predator-core.css'])assert.ok(sw.includes("'"+file+"'"),file);
});


test('la bienvenida elimina las líneas de televisión y conserva el fondo Predator',()=>{
 assert.ok(!css.includes('repeating-linear-gradient(0deg'));
 assert.ok(css.includes('radial-gradient(ellipse at 18% 48%'));
});
test('el botón de copiar autodiagnóstico acompaña al informe y copia el texto completo',()=>{
 assert.ok(html.includes('id="copyDiagnostic" type="button" hidden>Copiar autodiagnóstico'));
 const panel=html.slice(html.indexOf('<section id="msgs"'),html.indexOf('</section>',html.indexOf('<section id="msgs"')));
 assert.ok(panel.indexOf('id="out"')<panel.indexOf('id="copyDiagnostic"'));
 assert.ok(app.includes('r.notChecked.join'));
 assert.ok(app.includes('navigator.clipboard.writeText(lastDiagnostic)'));
 assert.ok(!html.includes('id="cp"'));
});
test('la papelera permite apartar y restaurar proyectos sin destruir su historial',()=>{
 assert.ok(html.includes('id="trashPanel"'));assert.ok(html.includes('id="trashCards"'));
 assert.ok(app.includes('V.archiveProject'));assert.ok(app.includes('V.restoreProject'));
 assert.ok(mainCss.includes('button.danger'));
});
test('la navegación inferior separa Proyectos, Herramientas y Trabajo',()=>{
 const nav=html.slice(html.indexOf('<nav id="bottomNav"'),html.indexOf('</nav>'));
 assert.ok(nav.indexOf('navProjects')<nav.indexOf('navTools'));assert.ok(nav.indexOf('navTools')<nav.indexOf('navWork'));
 assert.ok(html.includes('<main id="toolsScreen" hidden>'));
 assert.ok(mainCss.includes('#bottomNav{'));
 assert.ok(app.includes("show('tools')"));assert.ok(app.includes("persistView('tools')"));
});
