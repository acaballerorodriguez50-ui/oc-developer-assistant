import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const [html,css,welcome,sw]=await Promise.all(['index.html','raptor-predator-core.css','welcome.js','sw.js'].map(read));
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
 assert.ok(sw.includes("C=PFX+VER+'-r61'"));
 for(const file of ['welcome.js','raptor-predator-core.svg','raptor-maskable.svg','raptor-predator-core-192.png','raptor-predator-core-512.png','raptor-predator-core.css'])assert.ok(sw.includes("'"+file+"'"),file);
});


test('la pantalla de proyectos usa tarjetas horizontales compactas y mantiene identidad Predator Core',()=>{
 assert.match(html,/id="cards"/);
 assert.match(html,/raptor-predator-core\.svg/);
 assert.match(css,/#cards\{display:flex/);
 assert.ok(css.includes('#cards>.project-card,#cards>.card{flex:0 0'));
 assert.match(css,/\.command-hero\{min-height:104px/);
 assert.match(html,/<svg viewBox="0 0 24 24" aria-hidden="true">/);
});

test('el carrusel obliga una sola fila horizontal y permite deslizar con el pulgar',()=>{
 assert.match(css,/#cards\{[^}]*display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important/s);
 assert.match(css,/overflow-x:auto/);
 assert.match(css,/scroll-snap-type:x mandatory/);
 assert.match(css,/#cards>\.project-card,#cards>\.card\{[^}]*flex:0 0 84%!important/s);
});
test('los iconos de navegación y el emblema de cabecera son compactos',()=>{
 assert.match(css,/\.nav-item svg\{width:17px;height:17px/);
 assert.match(css,/header h1::before\{flex-basis:26px;width:26px;height:26px/);
 assert.match(css,/\.command-hero>img\{width:36px/);
});
