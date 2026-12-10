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
 assert.match(welcome,/reduced\?1200:3100/);
 assert.match(welcome,/raptor:welcome-seen-v2/);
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
 const nav=html.slice(html.indexOf('<nav id="bottomNav"'),html.indexOf('</nav>'));
 assert.ok(nav.indexOf('navProjects')<nav.indexOf('navTools'));
 assert.ok(nav.indexOf('navTools')<nav.indexOf('navWork'));
 assert.ok(html.includes('<main id="toolsScreen" hidden>'));
 const home=html.slice(html.indexOf('<main id="home">'),html.indexOf('<main id="toolsScreen"'));
 assert.ok(!home.includes('id="tt"'));
 assert.ok(app.includes("show('tools')"));
 assert.ok(app.includes("persistView('tools')"));
 assert.ok(app.includes("saved?.v==='tools'"));
 assert.ok(app.includes("state&&state.v==='tools'"));
});
test('el botón de copiar autodiagnóstico acompaña al resultado y copia el informe completo',()=>{
 assert.ok(html.includes('id="copyDiagnostic" type="button" hidden>Copiar autodiagnóstico'));
 const result=html.slice(html.indexOf('<section id="msgs"'),html.indexOf('</section>',html.indexOf('<section id="msgs"')));
 assert.ok(result.indexOf('id="out"')<result.indexOf('id="copyDiagnostic"'));
 assert.ok(app.includes("notChecked.join('\\n- '),true)"));
 assert.ok(app.includes('navigator.clipboard.writeText(lastDiagnostic)'));
 assert.ok(!html.includes('id="cp"'));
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
test('la bienvenida evita el efecto de líneas de televisión y mantiene una duración cómoda',()=>{
 assert.match(css,/animation:raptor-progress 3\.1s linear both/);
 assert.doesNotMatch(css,/repeating-linear-gradient\(0deg/);
 assert.match(css,/transition:opacity \.7s ease,visibility 0s linear \.7s/);
});
